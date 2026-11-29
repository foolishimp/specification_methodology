#!/usr/bin/env python3
"""Tests for the final mode of cohort_record.py: it refuses without an explicit publication decision,
and refuses any decision, plan, remote, disposition or qualification input that disagrees. It records
the owner's acceptance of the dispositions, binds the decision by path and digest, requires the
version-line selector in the ref plan, and takes the Product's commit role from the ref plan. A
passed qualification must list its evidence files, each present with its recorded digest, and name
the given disposition record by digest. Every planned ref object must be 40 lowercase hexadecimal
characters.

Run: python3 -I -B releases/3.3.0-rc.6/tools/test_cohort_record.py
"""
import contextlib
import copy
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import tempfile
import unittest

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('cohort_record', HERE / 'cohort_record.py')
cr = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cr)

COMMIT, TAG, SELECTOR = 'a' * 40, 'b' * 40, 'c' * 40
NATIVE = {'native_commit': COMMIT, 'tag_object': TAG, 'tag': 'specification_methodology/v3.3.0-rc.6'}
NATIVE_FULL = {**NATIVE, **{k: f'value of {k}' for k in cr.CUT_FIELDS if k not in NATIVE}}
MANIFEST = 'd' * 64
AWAITING = ('Writer comparison for independent assessment and Product-owner acceptance; each disposition is '
            'proposed by the build; awaiting Product-owner acceptance; no acceptance is recorded')
DISPOSITIONS_PATH, DECISION_PATH = 'records/PREDECESSOR_DISPOSITIONS.json', 'records/decision.json'


def strings(value):
    if isinstance(value, dict):
        return [s for k, v in value.items() for s in [k] + strings(v)]
    if isinstance(value, list):
        return [s for v in value for s in strings(v)]
    return [value] if isinstance(value, str) else []


def raw(value):
    return (json.dumps(value, indent=2) + '\n').encode()


def sha(data):
    return hashlib.sha256(data).hexdigest()


class Final(unittest.TestCase):

    def setUp(self):
        self.plan = {'kind': 'stdo.atomic-ref-transaction/1', 'version': cr.VERSION, 'refs': [
            {'destination': 'refs/tags/specification_methodology/v3.3.0-rc.6', 'object': TAG, 'commit': COMMIT,
             'immutable': True, 'expected_remote': ''},
            {'destination': 'refs/tags/specification_methodology/v3.3.0', 'object': SELECTOR, 'commit': COMMIT,
             'immutable': False, 'expected_remote': ''},
            {'destination': 'refs/heads/rc/specification_methodology/3.3.0', 'object': COMMIT, 'commit': COMMIT,
             'immutable': False, 'expected_remote': ''}], 'protected_predecessor_refs': {},
            'products': [{'namespace': 'specification_methodology', 'commit_role': 'native', 'commit': COMMIT}]}
        self.remote = {'kind': 'stdo.expected-remote-refs/1', 'fetched_at': 'test',
                       'refs': {r['destination']: r['expected_remote'] for r in self.plan['refs']}}
        self.dispositions = {'kind': 'stdo.successor-dispositions/1', 'standing': AWAITING, 'claims': [
            {'claim': 'C1', 'disposition': 'conserved', 'predecessor_sources': [{'sha256': 'e' * 64}]}]}
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.evidence = Path(scratch.name) / 'evidence.json'
        self.evidence.write_bytes(b'{"evidence": "qualified subject"}\n')
        self.qualification = {'kind': 'stdo.prepublication-qualified-subjects/1', 'status': cr.PASSED,
                              'native': COMMIT, 'qualified_files': [{'path': str(self.evidence),
                                                                     'sha256': sha(self.evidence.read_bytes())}]}
        self.qualify()
        self.decision = None

    def qualify(self):
        """Name the current disposition record by digest in the qualification record."""
        self.qualification['dispositions_record'] = {'path': DISPOSITIONS_PATH,
                                                     'sha256': sha(raw(self.dispositions))}

    def decide(self, **change):
        value = {'kind': 'stdo.publication-decision/1', 'decision': 'publish', 'decided_by': 'the owner',
                 'version': cr.VERSION, 'native_commit': COMMIT, 'tag_object': TAG, 'manifest_sha256': MANIFEST,
                 'ref_plan_sha256': sha(raw(self.plan)), 'expected_remote_sha256': sha(raw(self.remote)),
                 'dispositions_sha256': sha(raw(self.dispositions)),
                 'qualification_sha256': sha(raw(self.qualification)),
                 'accepts_dispositions_sha256': sha(raw(self.dispositions))}
        value.update(change)
        return value

    def run_final(self, decision):
        return cr.final_contract(NATIVE, MANIFEST, self.plan, raw(self.plan), self.remote, raw(self.remote),
                                 self.dispositions, raw(self.dispositions), self.qualification,
                                 raw(self.qualification), decision, raw(decision), DISPOSITIONS_PATH,
                                 DECISION_PATH)

    def refused(self, decision, words):
        with self.assertRaises(cr.Refusal) as caught:
            self.run_final(decision)
        self.assertIn(words, str(caught.exception))

    def test_complete_inputs_bind_the_contract(self):
        decision = self.decide()
        got = self.run_final(decision)
        self.assertEqual(got['publication_contract']['authority'], 'the owner')
        self.assertEqual(got['publication_contract']['decision_sha256'], sha(raw(decision)))
        self.assertEqual(got['publication_contract']['atomic_refs'], 3)
        self.assertEqual(len(got['ref_graph_sha256']), 64)

    def test_decision_must_bind_each_record(self):
        for key in ['native_commit', 'tag_object', 'manifest_sha256', 'ref_plan_sha256', 'expected_remote_sha256',
                    'dispositions_sha256', 'qualification_sha256']:
            with self.subTest(key=key):
                self.refused(self.decide(**{key: '0' * 64}), f'binds {key}')

    def test_decision_must_decide_and_accept(self):
        self.refused(self.decide(decision='hold'), 'does not decide to publish')
        self.refused(self.decide(decided_by=' '), 'names no deciding authority')
        self.refused(self.decide(accepts_dispositions_sha256=None), 'decision does not accept')
        self.refused(self.decide(kind='other'), 'wrong kind')

    def test_qualification_must_have_passed(self):
        self.qualification['status'] = 'identity-and-operation-checks-passed-not-qualified'
        self.refused(self.decide(), 'prepublication qualification is')

    def test_qualification_must_list_its_evidence_files(self):
        passed = copy.deepcopy(self.qualification)
        for change, words in [({'qualified_files': []}, 'names no qualified files'),
                              ({'qualified_files': None}, 'names no qualified files'),
                              ({'qualified_files': {'path': str(self.evidence)}}, 'names no qualified files'),
                              ({'qualified_files': [{'path': str(self.evidence)}]}, 'has no path and SHA-256'),
                              ({'qualified_files': [{'sha256': passed['qualified_files'][0]['sha256']}]},
                               'has no path and SHA-256'),
                              ({'qualified_files': [{'path': str(self.evidence) + '.absent',
                                                     'sha256': passed['qualified_files'][0]['sha256']}]},
                               'is missing')]:
            with self.subTest(change=change):
                self.qualification = {**copy.deepcopy(passed), **change}
                self.refused(self.decide(), words)
        with self.subTest(change='absent'):
            self.qualification = copy.deepcopy(passed)
            del self.qualification['qualified_files']
            self.refused(self.decide(), 'names no qualified files')

    def test_qualified_file_bytes_must_match(self):
        self.evidence.write_bytes(b'{"evidence": "changed after qualification"}\n')
        self.refused(self.decide(), f'qualified file {self.evidence} changed')

    def test_qualification_must_identify_the_disposition_record(self):
        passed = copy.deepcopy(self.qualification)
        del self.qualification['dispositions_record']
        self.refused(self.decide(), 'identifies no disposition record by SHA-256')
        self.qualification = copy.deepcopy(passed)
        self.qualification['dispositions_record'] = {'path': DISPOSITIONS_PATH}
        self.refused(self.decide(), 'identifies no disposition record by SHA-256')
        self.qualification = copy.deepcopy(passed)
        self.qualification['dispositions_record']['sha256'] = '0' * 64
        self.refused(self.decide(), 'not the given record ' + sha(raw(self.dispositions)))

    def test_remote_must_match_the_plan(self):
        self.remote['refs']['refs/heads/rc/specification_methodology/3.3.0'] = 'f' * 40
        self.refused(self.decide(), 'differs from the plan')
        self.remote['refs'].pop('refs/heads/rc/specification_methodology/3.3.0')
        self.refused(self.decide(), 'do not cover exactly')

    def test_plan_needs_prepared_objects_and_absent_immutable_tags(self):
        plan = copy.deepcopy(self.plan)
        self.plan['refs'][1]['object'] = None
        self.refused(self.decide(), 'has no prepared local object')
        self.plan = copy.deepcopy(plan)
        self.plan['refs'][0]['expected_remote'] = 'f' * 40
        self.remote['refs'][self.plan['refs'][0]['destination']] = 'f' * 40
        self.refused(self.decide(), 'must be bound absent')
        self.plan = copy.deepcopy(plan)
        self.plan['open_questions'] = ['which carrier']
        self.refused(self.decide(), 'open questions')

    def test_plan_objects_must_be_40_lowercase_hexadecimal_characters(self):
        for value in ('g' * 40, 'C' * 40, 'a' * 39, 'a' * 41):
            with self.subTest(value=value):
                plan = copy.deepcopy(self.plan)
                self.plan['refs'][1]['object'] = value
                self.refused(self.decide(), 'has no prepared local object')
                self.plan = plan

    def test_dispositions_need_lawful_values(self):
        self.dispositions['claims'][0]['disposition'] = 'proposed'
        self.refused(self.decide(), 'no lawful disposition')

    def test_acceptance_is_recorded_under_the_dispositions(self):
        decision = self.decide()
        got = self.run_final(decision)['successor_dispositions']
        decided = {'path': str(Path(DECISION_PATH).resolve()), 'sha256': sha(raw(decision))}
        self.assertEqual(got['acceptance'], {'decided_by': 'the owner', 'decision': decided,
                                             'accepts_dispositions_sha256': sha(raw(self.dispositions))})
        self.assertEqual(got['sha256'], sha(raw(self.dispositions)))
        self.assertEqual(got['path'], str(Path(DISPOSITIONS_PATH).resolve()))
        self.assertTrue(got['standing'].startswith('accepted by the publication decision of the owner, '
                                                   + decided['path'] + ', SHA-256 ' + decided['sha256']))

    def test_awaiting_standing_is_never_copied(self):
        got = self.run_final(self.decide())
        for text in strings(got):
            for word in cr.AWAITING:
                self.assertNotIn(word, text.lower())

    def test_awaiting_record_needs_acceptance_of_that_record_by_digest(self):
        self.refused(self.decide(accepts_dispositions_sha256='0' * 64), 'still awaits acceptance')
        self.dispositions['standing'] = 'accepted by the Product owner'
        self.qualify()
        self.refused(self.decide(accepts_dispositions_sha256='0' * 64), 'does not accept this disposition record')
        reissued = self.run_final(self.decide())['successor_dispositions']
        self.assertTrue(reissued['standing'].startswith('accepted by the publication decision of the owner'))

    def test_decision_is_bound_by_path_and_digest(self):
        decision = self.decide()
        got = self.run_final(decision)['publication_contract']
        self.assertEqual(got['decision'], {'path': str(Path(DECISION_PATH).resolve()), 'sha256': sha(raw(decision))})
        self.assertEqual(got['decision_sha256'], sha(raw(decision)))

    def test_plan_must_carry_the_version_line_selector(self):
        plan = copy.deepcopy(self.plan)
        self.assertEqual(cr.selector_ref(NATIVE), 'refs/tags/specification_methodology/v3.3.0')
        self.plan['refs'] = [r for r in plan['refs'] if r['destination'] != cr.selector_ref(NATIVE)]
        self.remote['refs'].pop(cr.selector_ref(NATIVE))
        self.refused(self.decide(), 'omits the version-line selector refs/tags/specification_methodology/v3.3.0')
        with self.assertRaises(cr.Refusal):
            cr.check_plan(self.plan, NATIVE, False)
        self.plan = copy.deepcopy(plan)
        self.remote['refs'][cr.selector_ref(NATIVE)] = ''
        self.plan['refs'][1]['object'] = COMMIT
        self.refused(self.decide(), 'names no annotated selector object')
        self.plan = copy.deepcopy(plan)
        self.plan['refs'][1]['immutable'] = True
        self.refused(self.decide(), 'mutable version-line selector')

    def test_commit_role_comes_from_the_plan(self):
        self.assertEqual(cr.plan_commit_role(self.plan, NATIVE, 'specification_methodology'), 'native')
        for change in [{'products': []}, {'products': [{'namespace': 'specification_methodology', 'commit': COMMIT}]},
                       {'products': [{'namespace': 'specification_methodology', 'commit_role': 'native',
                                      'commit': 'f' * 40}]}]:
            with self.subTest(change=change):
                with self.assertRaises(cr.Refusal):
                    cr.plan_commit_role({**self.plan, **change}, NATIVE, 'specification_methodology')

    def test_final_record_names_the_cut_native_cut(self):
        self.assertEqual(list(cr.cut_entry(NATIVE_FULL, True)), ['native_cut'])
        self.assertEqual(list(cr.cut_entry(NATIVE_FULL, False)), ['native_local_cut'])
        self.assertEqual(cr.cut_entry(NATIVE_FULL, True)['native_cut']['tag_object'], TAG)

    def test_cli_final_without_decision_refuses_and_writes_nothing(self):
        with tempfile.TemporaryDirectory() as scratch:
            out = Path(scratch) / 'out.json'
            args = ['final'] + [x for name in ['root', 'native', 'assets', 'installs', 'companions',
                                               'dispositions', 'qualification', 'plan']
                                for x in (f'--{name}', scratch)] + ['--out', str(out),
                                                                     '--expected-remote', scratch]
            printed = io.StringIO()
            with contextlib.redirect_stdout(printed):
                self.assertEqual(cr.main(args), 2)
            self.assertIn('refused: the final mode needs an explicit --decision input; none was given',
                          printed.getvalue())
            self.assertFalse(out.exists())


if __name__ == '__main__':
    unittest.main(verbosity=2)

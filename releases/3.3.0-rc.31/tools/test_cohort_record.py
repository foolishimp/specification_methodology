#!/usr/bin/env python3
"""Tests for the final mode of cohort_record.py: it refuses without an explicit publication decision,
and refuses any decision, plan, remote, disposition or qualification input that disagrees. It records
the owner's acceptance of the dispositions, binds the decision by path and digest, requires the
version-line selector in the ref plan, and takes the Product's commit role from the ref plan. A
passed qualification must list its evidence files, each present with its recorded digest, and name
the given disposition record by digest. Every planned ref object must be 40 lowercase hexadecimal
characters, must exist in the repository that holds the prepared refs, must be an annotated tag of its own
name for a tag ref and a commit for a branch ref, must peel to the planned commit, and must be what the
planned local ref resolves to. Every ref of a Product targets that Product's planned commit; the carrier
targets the plan's carrier commit. A companion archive is bound by digest with every member under its
Product directory, is pending only in the draft, and is required by the final mode. The final mode reads the
disposition record from a commit that is an ancestor of the plan's carrier and names it by that commit, its
repository path and its SHA-256, which must be the digest the qualification (naming the same commit and path) and
the decision bind; it carries the decision record itself. The qualification must be of the plan's carrier. The
decision must carry github_normal_release as JSON true, and the record then states true. A
replace ref changes neither the ancestry the final mode decides nor the record bytes it reads. The repository is a
temporary one built by setUpModule with an isolated Git configuration.

Run: python3 -I -B releases/3.3.0-rc.31/tools/test_cohort_record.py
"""
import contextlib
import copy
import hashlib
import importlib.util
import io
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
import zipfile

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('cohort_record', HERE / 'cohort_record.py')
cr = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cr)

COMMIT = TAG = SELECTOR = OTHER = REPO = None
NATIVE = NATIVE_FULL = None
REPOSITORY = None


def git(*argv, data=None):
    env = {'PATH': os.environ.get('PATH', '/usr/bin:/bin'), 'HOME': str(REPO), 'GIT_CONFIG_NOSYSTEM': '1',
           'GIT_CONFIG_GLOBAL': os.devnull, 'GIT_AUTHOR_NAME': 't', 'GIT_AUTHOR_EMAIL': 't@example.invalid',
           'GIT_COMMITTER_NAME': 't', 'GIT_COMMITTER_EMAIL': 't@example.invalid',
           'GIT_AUTHOR_DATE': '2026-12-01T00:00:00Z', 'GIT_COMMITTER_DATE': '2026-12-01T00:00:00Z'}
    return subprocess.run(['git', '-C', str(REPO), *argv], input=data, capture_output=True, text=True, env=env,
                          check=True).stdout.strip()


def annotated(name, commit, ref=True, message='message'):
    """An annotated tag object named `name` over `commit`; with ref, also the local ref refs/tags/<name>."""
    obj = git('mktag', data=f'object {commit}\ntype commit\ntag {name}\ntagger t <t@example.invalid> '
                            f'1796000000 +0000\n\n{message}\n')
    if ref:
        git('update-ref', 'refs/tags/' + name, obj)
    return obj


def setUpModule():
    global COMMIT, TAG, SELECTOR, OTHER, REPO, NATIVE, NATIVE_FULL, REPOSITORY
    REPOSITORY = tempfile.TemporaryDirectory()
    REPO = Path(REPOSITORY.name) / 'repo'
    REPO.mkdir()
    git('init', '--quiet', '--bare')
    tree = git('mktree', data='')
    COMMIT = git('commit-tree', tree, '-m', 'native')
    OTHER = git('commit-tree', tree, '-p', COMMIT, '-m', 'source B')
    TAG = annotated('specification_methodology/v3.3.0-rc.31', COMMIT)
    SELECTOR = annotated('specification_methodology/v3.3.0', COMMIT)
    git('update-ref', 'refs/heads/rc/specification_methodology/3.3.0', COMMIT)
    git('update-ref', 'refs/heads/main', OTHER)
    NATIVE = {'native_commit': COMMIT, 'tag_object': TAG, 'tag': 'specification_methodology/v3.3.0-rc.31'}
    NATIVE_FULL = {**NATIVE, **{k: f'value of {k}' for k in cr.CUT_FIELDS if k not in NATIVE}}


def tearDownModule():
    REPOSITORY.cleanup()


def commit_record(data, parent, path=None):
    """A commit over `parent` whose tree holds `data` at `path` (DISPOSITIONS_PATH), and a carrier commit over it:
    (record commit, carrier)."""
    folder, name = (path or DISPOSITIONS_PATH).rsplit('/', 1)
    blob = git('hash-object', '-w', '--stdin', data=data.decode())
    inner = git('mktree', data=f'100644 blob {blob}\t{name}\n')
    outer = git('mktree', data=f'040000 tree {inner}\t{folder}\n')
    record = git('commit-tree', outer, '-p', parent, '-m', 'records')
    return record, git('commit-tree', outer, '-p', record, '-m', 'carrier')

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
            {'destination': 'refs/tags/specification_methodology/v3.3.0-rc.31', 'object': TAG, 'commit': COMMIT,
             'immutable': True, 'expected_remote': ''},
            {'destination': 'refs/tags/specification_methodology/v3.3.0', 'object': SELECTOR, 'commit': COMMIT,
             'immutable': False, 'expected_remote': ''},
            {'destination': 'refs/heads/rc/specification_methodology/3.3.0', 'object': COMMIT, 'commit': COMMIT,
             'immutable': False, 'expected_remote': ''}], 'protected_predecessor_refs': {},
            'products': [{'namespace': 'specification_methodology', 'commit_role': 'native', 'commit': COMMIT}]}
        self.remote = {'kind': 'stdo.expected-remote-refs/1', 'fetched_at': 'test',
                       'refs': {r['destination']: r['expected_remote'] for r in self.plan['refs']}}
        self.dispositions = {'kind': 'stdo.successor-dispositions/2', 'standing': AWAITING, 'claims': [
            {'claim': 'C1', 'disposition': 'conserved', 'predecessor_sources': [{'sha256': 'e' * 64}]}],
            'conserved_by_rule': [{'key': 'K1', 'kind': 'changed section', 'disposition': 'conserved',
                                   'predecessor_sources': [{'sha256': 'd' * 64}],
                                   'successor_sources': [{'sha256': 'c' * 64}]}]}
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
        """Commit the current disposition record at DISPOSITIONS_PATH with a carrier over it, make that the plan's
        carrier and the qualification's, and name the record by commit, path and digest in the qualification
        record."""
        self.record_commit, self.plan['carrier'] = commit_record(raw(self.dispositions), OTHER)
        self.qualification['carrier'] = self.plan['carrier']
        self.qualification['dispositions_record'] = {'commit': self.record_commit, 'path': DISPOSITIONS_PATH,
                                                     'sha256': sha(raw(self.dispositions))}

    def decide(self, **change):
        value = {'kind': 'stdo.publication-decision/1', 'decision': 'publish', 'decided_by': 'the owner',
                 'version': cr.VERSION, 'native_commit': COMMIT, 'tag_object': TAG, 'manifest_sha256': MANIFEST,
                 'ref_plan_sha256': sha(raw(self.plan)), 'expected_remote_sha256': sha(raw(self.remote)),
                 'dispositions_sha256': sha(raw(self.dispositions)),
                 'qualification_sha256': sha(raw(self.qualification)),
                 'accepts_dispositions_sha256': sha(raw(self.dispositions)), 'github_normal_release': True}
        value.update(change)
        return value

    def run_final(self, decision, path=DISPOSITIONS_PATH):
        return cr.final_contract(NATIVE, MANIFEST, self.plan, raw(self.plan), self.remote, raw(self.remote),
                                 self.record_commit, path, self.qualification, raw(self.qualification), decision,
                                 raw(decision), DECISION_PATH, REPO)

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

    def test_decision_without_github_normal_release_refuses(self):
        decision = self.decide()
        del decision['github_normal_release']
        self.refused(decision, 'does not carry github_normal_release as JSON true')

    def test_decision_with_github_normal_release_other_than_true_refuses(self):
        for value in (False, 'true', 1, None):
            with self.subTest(value=value):
                self.refused(self.decide(github_normal_release=value),
                             'does not carry github_normal_release as JSON true')

    def test_record_states_github_normal_release_true(self):
        decision = self.decide()
        self.assertIn('"github_normal_release": true', raw(decision).decode())
        written = json.loads(json.dumps(self.run_final(decision)))
        self.assertIs(written['publication_contract']['github_normal_release'], True)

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
        self.qualify()
        self.refused(self.decide(), 'no lawful disposition')

    def test_dispositions_are_read_in_the_kind_the_derivation_writes(self):
        """The derivation writes stdo.successor-dispositions/2, which adds the claims conserved by rule; the
        record counts them, and each names its evidence by digest under a key no judged claim uses."""
        got = self.run_final(self.decide())['successor_dispositions']
        self.assertEqual((got['claims'], got['conserved_by_rule']), (1, 1))
        cases = [({'kind': 'stdo.successor-dispositions/1'}, 'wrong kind'),
                 ({'conserved_by_rule': [{'key': 'K1', 'disposition': 'conserved',
                                          'predecessor_sources': [{'sha256': 'short'}]}]}, 'without a digest'),
                 ({'conserved_by_rule': [{'key': 'C1', 'disposition': 'conserved', 'predecessor_sources': []}]},
                  'repeats a claim'),
                 ({'conserved_by_rule': [{'key': 'K1', 'disposition': 'superseded', 'predecessor_sources': []}]},
                  'not conserved'),
                 ({'conserved_by_rule': 'all'}, 'conserved by rule')]
        for change, words in cases:
            with self.subTest(words=words):
                saved = copy.deepcopy(self.dispositions)
                self.dispositions.update(change)
                self.qualify()
                self.refused(self.decide(), words)
                self.dispositions = saved
                self.qualify()

    def test_acceptance_is_recorded_under_the_dispositions(self):
        decision = self.decide()
        got = self.run_final(decision)['successor_dispositions']
        decided = {'path': str(Path(DECISION_PATH).resolve()), 'sha256': sha(raw(decision))}
        self.assertEqual(got['acceptance'], {'decided_by': 'the owner', 'decision': decided,
                                             'accepts_dispositions_sha256': sha(raw(self.dispositions))})
        self.assertEqual(got['sha256'], sha(raw(self.dispositions)))
        self.assertEqual((got['commit'], got['path']), (self.record_commit, DISPOSITIONS_PATH))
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

    def test_final_record_names_the_disposition_record_by_commit_and_path_and_carries_the_decision(self):
        decision = self.decide()
        got = self.run_final(decision)
        entry = got['successor_dispositions']
        self.assertEqual({k: entry[k] for k in ('commit', 'path', 'sha256')},
                         {'commit': self.record_commit, 'path': DISPOSITIONS_PATH, 'sha256': sha(raw(self.dispositions))})
        shown = subprocess.run(['git', '-C', str(REPO), 'show', f'{self.record_commit}:{DISPOSITIONS_PATH}'],
                               capture_output=True, check=True).stdout
        self.assertEqual(sha(shown), entry['sha256'])
        self.assertNotIn(str(Path(DISPOSITIONS_PATH).resolve()), json.dumps(got))
        self.assertEqual(got['publication_contract']['decision_record'], decision)

    def test_disposition_record_must_lie_in_the_carrier_history_with_the_qualified_digest(self):
        qualified = copy.deepcopy(self.qualification)
        carrier = self.plan['carrier']
        self.plan['carrier'] = OTHER  # the record commit's parent: the record is not in its history
        self.refused(self.decide(), f'{self.record_commit} is not an ancestor of the carrier {OTHER}')
        del self.plan['carrier']
        self.refused(self.decide(), 'names no carrier commit')
        self.plan['carrier'] = carrier
        with self.assertRaises(cr.Refusal) as caught:
            self.run_final(self.decide(), path='records/ABSENT.json')
        self.assertIn('records/ABSENT.json is not a file at', str(caught.exception))
        for path in ('/' + DISPOSITIONS_PATH, str(Path(DISPOSITIONS_PATH).resolve()), 'records/../x.json', ''):
            with self.subTest(path=path):
                with self.assertRaises(cr.Refusal) as caught:
                    self.run_final(self.decide(), path=path)
                self.assertIn('is not a relative repository path', str(caught.exception))
        record_commit = self.record_commit
        for value in (self.record_commit[:12], self.record_commit.upper(), 'f' * 40):
            with self.subTest(commit=value):
                self.record_commit = value
                self.refused(self.decide(), 'disposition record\'s commit')
        self.record_commit = record_commit
        # Other bytes at a commit in the carrier's history than the digest the qualification and decision bind.
        changed = dict(self.dispositions, standing='changed after qualification')
        self.record_commit, self.plan['carrier'] = commit_record(raw(changed), OTHER)
        self.qualification['dispositions_record']['commit'] = self.record_commit
        self.qualification['carrier'] = self.plan['carrier']
        self.refused(self.decide(), 'not the given record ' + sha(raw(changed)))
        # The qualification names the record by a path on the building machine, or at another commit.
        self.record_commit, self.plan['carrier'] = commit_record(raw(self.dispositions), OTHER)
        for record in ({'path': str(Path(DISPOSITIONS_PATH).resolve()), 'sha256': sha(raw(self.dispositions))},
                       {**qualified['dispositions_record'], 'commit': OTHER}):
            with self.subTest(record=record):
                self.qualification = dict(qualified, dispositions_record=record)
                self.refused(self.decide(), 'qualification names the disposition record at')
        self.qualification = qualified
        self.run_final(self.decide())

    def test_qualification_must_qualify_the_plan_carrier(self):
        """The embedded qualification is of the plan's carrier: one of another carrier, or of none, refuses although
        the decision binds its digest."""
        carrier = self.plan['carrier']
        for value in (OTHER, None):
            with self.subTest(carrier=value):
                self.qualification['carrier'] = value
                self.refused(self.decide(), f'qualifies carrier {value!r}, not the ref plan\'s carrier {carrier!r}')
        self.qualification['carrier'] = carrier
        self.run_final(self.decide())

    def test_replace_refs_change_neither_ancestry_nor_the_record_read(self):
        """A record commit replaced by another commit still gives its own bytes, and a record commit grafted into the
        carrier's ancestry (git replace --graft) is still not an ancestor. Plain git, which honours replace refs,
        sees both replacements in this repository first."""
        carrier, held = self.plan['carrier'], self.record_commit
        changed = dict(self.dispositions, standing='the bytes of a replacement commit')
        replacement, _ = commit_record(raw(changed), OTHER)
        git('replace', held, replacement)
        self.addCleanup(git, 'replace', '-d', held)
        self.assertEqual(git('show', f'{held}:{DISPOSITIONS_PATH}'), raw(changed).decode().strip())
        got = self.run_final(self.decide())['successor_dispositions']
        self.assertEqual((got['commit'], got['sha256']), (held, sha(raw(self.dispositions))))
        outside, _ = commit_record(raw(self.dispositions), COMMIT)  # off the native commit: no carrier ancestor
        git('replace', '--graft', carrier, held, outside)
        self.addCleanup(git, 'replace', '-d', carrier)
        git('merge-base', '--is-ancestor', outside, carrier)  # plain git: the graft makes it an ancestor
        self.record_commit = outside
        self.qualification['dispositions_record']['commit'] = outside
        self.refused(self.decide(), f'{outside} is not an ancestor of the carrier {carrier}')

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
            args = ['final'] + [x for name in ['root', 'native', 'assets', 'installs',
                                               'dispositions', 'qualification', 'plan']
                                for x in (f'--{name}', scratch)] + ['--out', str(out),
                                                                     '--expected-remote', scratch]
            printed = io.StringIO()
            with contextlib.redirect_stdout(printed):
                self.assertEqual(cr.main(args), 2)
            self.assertIn('refused: the final mode needs an explicit --decision input; none was given',
                          printed.getvalue())
            self.assertFalse(out.exists())

    def test_cli_final_without_repository_refuses_and_writes_nothing(self):
        with tempfile.TemporaryDirectory() as scratch:
            out = Path(scratch) / 'out.json'
            args = ['final'] + [x for name in ['root', 'native', 'assets', 'installs', 'dispositions',
                                               'qualification', 'plan', 'expected-remote', 'decision']
                                for x in (f'--{name}', scratch)] + ['--out', str(out)]
            printed = io.StringIO()
            with contextlib.redirect_stdout(printed):
                self.assertEqual(cr.main(args), 2)
            self.assertIn('needs the repository that holds the prepared refs', printed.getvalue())
            self.assertFalse(out.exists())

    def test_cli_names_the_disposition_record_by_commit_in_final_and_by_file_in_draft(self):
        with tempfile.TemporaryDirectory() as scratch:
            out = Path(scratch) / 'out.json'
            common = [x for name in ['root', 'native', 'assets', 'installs', 'qualification', 'plan']
                      for x in (f'--{name}', scratch)] + ['--out', str(out)]
            final = ['final'] + common + [x for name in ['expected-remote', 'decision', 'repository']
                                          for x in (f'--{name}', scratch)]
            by_commit = ['--dispositions-commit', COMMIT, '--dispositions-path', DISPOSITIONS_PATH]
            cases = [(final, 'names the disposition record by the commit and repository path'),
                     (final + ['--dispositions-commit', COMMIT], 'names the disposition record by the commit'),
                     (final + by_commit + ['--dispositions', scratch], 'takes no --dispositions file'),
                     (['draft'] + common, 'the draft needs the disposition record file'),
                     (['draft'] + common + ['--dispositions', scratch] + by_commit,
                      'takes the disposition record as a file')]
            for args, words in cases:
                with self.subTest(words=words):
                    printed = io.StringIO()
                    with contextlib.redirect_stdout(printed):
                        self.assertEqual(cr.main(args), 2)
                    self.assertIn(words, printed.getvalue())
                    self.assertFalse(out.exists())

    def test_plan_objects_must_exist_and_peel_in_the_repository(self):
        plan = copy.deepcopy(self.plan)
        cases = [(2, 'f' * 40, 'does not exist in'),
                 (1, OTHER, 'is a commit, not an annotated tag'),
                 (1, annotated('specification_methodology/v3.3.0', OTHER, ref=False), 'peels to ' + OTHER),
                 (1, annotated('another/v3.3.0', COMMIT, ref=False), 'names another tag'),
                 (1, annotated('specification_methodology/v3.3.0', COMMIT, ref=False, message='unprepared'),
                  'local ref'),
                 (2, SELECTOR, 'is a tag, not a commit')]
        for index, obj, words in cases:
            with self.subTest(words=words):
                self.plan = copy.deepcopy(plan)
                self.plan['refs'][index]['object'] = obj
                self.refused(self.decide(), words)
        self.plan = copy.deepcopy(plan)
        self.plan['refs'][2]['source'] = 'refs/heads/absent'
        self.refused(self.decide(), 'local ref refs/heads/absent resolves to None')
        with self.assertRaises(cr.Refusal) as caught:
            cr.check_plan_objects(plan, None)
        self.assertIn('--repository', str(caught.exception))

    def companion_plan(self):
        """The plan with Purpose Context at commit B (OTHER): its cut tag, selector and RC branch prepared."""
        cut = annotated('purpose_context/v3.3.0-rc.31', OTHER)
        selector = annotated('purpose_context/v3.3.0', OTHER)
        git('update-ref', 'refs/heads/rc/purpose_context/3.3.0', OTHER)
        self.plan['products'].append({'namespace': 'purpose_context', 'commit_role': 'source-B', 'commit': OTHER})
        self.plan['refs'] += [
            {'destination': 'refs/tags/purpose_context/v3.3.0-rc.31', 'object': cut, 'commit': OTHER,
             'immutable': True, 'expected_remote': ''},
            {'destination': 'refs/tags/purpose_context/v3.3.0', 'object': selector, 'commit': OTHER,
             'immutable': False, 'expected_remote': ''},
            {'destination': 'refs/heads/rc/purpose_context/3.3.0', 'object': OTHER, 'commit': OTHER,
             'immutable': False, 'expected_remote': ''}]
        self.remote['refs'] = {r['destination']: r['expected_remote'] for r in self.plan['refs']}

    def test_companion_refs_target_their_own_commit(self):
        self.companion_plan()
        plan = copy.deepcopy(self.plan)
        self.assertEqual(self.run_final(self.decide())['publication_contract']['atomic_refs'], 6)
        self.plan['refs'][-1]['commit'] = COMMIT
        self.refused(self.decide(), 'does not target the planned commit of purpose_context')
        self.plan = copy.deepcopy(plan)
        self.plan['refs'] = [r for r in plan['refs'] if r['destination'] != 'refs/tags/purpose_context/v3.3.0']
        self.remote['refs'].pop('refs/tags/purpose_context/v3.3.0')
        self.refused(self.decide(), 'omits the version-line selector refs/tags/purpose_context/v3.3.0')
        self.plan = copy.deepcopy(plan)
        self.plan['refs'][0]['commit'] = OTHER
        self.refused(self.decide(), 'does not target the planned commit of specification_methodology, the native')

    def test_carrier_targets_the_plan_carrier_commit(self):
        carrier = self.plan['carrier']
        git('update-ref', 'refs/heads/main', carrier)
        self.addCleanup(git, 'update-ref', 'refs/heads/main', OTHER)
        self.plan['refs'].append({'destination': 'refs/heads/main', 'object': carrier, 'commit': carrier,
                                  'immutable': False, 'expected_remote': 'e' * 40})
        self.remote['refs']['refs/heads/main'] = 'e' * 40
        plan = copy.deepcopy(self.plan)
        self.assertEqual(self.run_final(self.decide())['publication_contract']['atomic_refs'], 4)
        self.plan['refs'][-1]['commit'] = COMMIT
        self.refused(self.decide(), "does not target the plan's carrier commit")
        self.plan = copy.deepcopy(plan)
        self.plan['refs'][-1]['destination'] = 'refs/heads/other'
        self.remote['refs'] = {r['destination']: r['expected_remote'] for r in self.plan['refs']}
        self.refused(self.decide(), 'is not the carrier refs/heads/main')


class Companions(unittest.TestCase):

    def setUp(self):
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.assets = Path(scratch.name)
        self.selection = {'products': [
            {'namespace': 'specification_methodology', 'root': 'specification_methodology/v3'},
            {'namespace': 'purpose_context', 'root': 'purpose_context', 'commit_role': 'source-B',
             'asset': 'stdo-purpose-context-v3.3.0-rc.31.zip', 'archive_root': 'purpose_context/'}],
            'dependency_edges': [{'consumer': 'purpose_context', 'provider': 'specification_methodology',
                                  'relation': 'indexes'}]}
        self.plan = {'products': [{'namespace': 'specification_methodology', 'commit': COMMIT,
                                   'commit_role': 'native'},
                                  {'namespace': 'purpose_context', 'commit': OTHER, 'commit_role': 'source-B'}]}

    def archive(self, *names):
        with zipfile.ZipFile(self.assets / 'stdo-purpose-context-v3.3.0-rc.31.zip', 'w') as z:
            for name in names:
                z.writestr(name, b'member\n')

    def test_draft_records_a_missing_archive_as_pending_and_final_refuses(self):
        rows = cr.companion_rows(self.selection, self.assets, {'products': self.plan['products'][:1]}, NATIVE,
                                 False)
        self.assertTrue(rows[0]['distribution']['pending'])
        self.assertEqual(rows[0]['commit_role'], 'source-B')
        with self.assertRaises(cr.Refusal) as caught:
            cr.companion_rows(self.selection, self.assets, self.plan, NATIVE, True)
        self.assertIn('companion archive stdo-purpose-context-v3.3.0-rc.31.zip is missing', str(caught.exception))

    def test_archive_is_bound_and_its_members_lie_under_the_product_directory(self):
        self.archive('purpose_context/PUBLIC_MANIFEST.json', 'purpose_context/README.md')
        row = cr.companion_rows(self.selection, self.assets, self.plan, NATIVE, True)[0]
        data = (self.assets / 'stdo-purpose-context-v3.3.0-rc.31.zip').read_bytes()
        self.assertEqual(row['distribution']['sha256'], sha(data))
        self.assertEqual((row['commit'], row['commit_role'], row['distribution']['members']), (OTHER, 'source-B', 2))
        edges = cr.dependency_edges(self.selection, [{'namespace': 'specification_methodology', 'distribution': {}},
                                                     row], MANIFEST)
        self.assertEqual(edges[0]['selected']['manifest_sha256'], MANIFEST)
        for names in [('purpose_context/a', 'PRODUCTS.json'), ('purpose_context/../x',), ('stdo_skills/a',)]:
            with self.subTest(names=names):
                self.archive(*names)
                with self.assertRaises(cr.Refusal) as caught:
                    cr.companion_rows(self.selection, self.assets, self.plan, NATIVE, True)
                self.assertIn('outside purpose_context/', str(caught.exception))

    def test_final_needs_a_plan_row_for_each_companion(self):
        self.archive('purpose_context/a')
        with self.assertRaises(cr.Refusal) as caught:
            cr.companion_rows(self.selection, self.assets, {'products': self.plan['products'][:1]}, NATIVE, True)
        self.assertIn('names no single product row for purpose_context', str(caught.exception))


if __name__ == '__main__':
    unittest.main(verbosity=2)

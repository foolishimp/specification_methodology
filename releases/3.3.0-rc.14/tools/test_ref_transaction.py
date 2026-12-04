#!/usr/bin/env python3
"""Exercise the 3.3.0-rc.14 ref transaction against a disposable real Git remote.

Refusals before any ref mutation: a published RC of this line at this ordinal or higher, a missing
predecessor cut, a selector of the new line that names no lower RC; and a qualification record that does not
pass: another status (the record qualification_record.py writes without a decision included), a missing
subject, other subjects, no or changed qualified files, a changed or absent remote main, a carrier that does
not descend from it, malformed JSON. Each refusal exits 2 without a traceback. The fixture's passing record is
written by qualification_record.py from a fixture owner decision and passes cohort_record.py's evidence check. Then prepare and check the complete
13-ref set; refuse an incomplete graph, drift of qualified evidence, remote drift (no partial publication)
and an atomic server rejection (remote unchanged); publish atomically and read back every ref, peel and
protected predecessor. The written plan passes the final-mode ref checks of cohort_record.py against the
same repository. Git runs with an isolated configuration; nothing outside the temporary directory is read
or written.

Run: python3 -I -B releases/3.3.0-rc.14/tools/test_ref_transaction.py
"""
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

HERE = Path(__file__).resolve().parent
TOOL = HERE / 'ref_transaction.py'
spec = importlib.util.spec_from_file_location('ref_transaction', TOOL)
rt = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rt)
spec = importlib.util.spec_from_file_location('cohort_record', HERE / 'cohort_record.py')
cr = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cr)
NAMES = ['specification_methodology', 'purpose_context', 'stdo_skills']
ROOTS = {'specification_methodology': 'specification_methodology/v3', 'purpose_context': 'purpose_context',
         'stdo_skills': 'stdo_skills'}


class Transaction(unittest.TestCase):

    def setUp(self):
        scratch = tempfile.TemporaryDirectory(prefix='stdo-rc7-ref-fixture-')
        self.addCleanup(scratch.cleanup)
        self.base = Path(scratch.name).resolve()
        self.repo, self.remote = self.base / 'repo', self.base / 'remote.git'
        self.repo.mkdir()
        self.env = {'PATH': os.environ.get('PATH', '/usr/bin:/bin'), 'HOME': str(self.base),
                    'GIT_CONFIG_NOSYSTEM': '1', 'GIT_CONFIG_GLOBAL': os.devnull,
                    'GIT_AUTHOR_NAME': 'fixture', 'GIT_AUTHOR_EMAIL': 'fixture@example.invalid',
                    'GIT_COMMITTER_NAME': 'fixture', 'GIT_COMMITTER_EMAIL': 'fixture@example.invalid'}

    def git(self, *argv, where=None):
        return subprocess.run(['git', '-C', str(where or self.repo), *argv], env=self.env, capture_output=True,
                              text=True, check=True).stdout.strip()

    def remote_git(self, *argv):
        return self.git(*argv, where=self.remote)

    def remote_refs(self):
        return {line.split('\t')[1]: line.split('\t')[0] for line in self.git('ls-remote', 'origin').splitlines()}

    def cli(self, mode):
        argv = [sys.executable, '-I', '-B', str(TOOL), mode, '--root', str(self.repo), '--plan', str(self.plan),
                '--result', str(self.base / (mode + '.json'))]
        if mode == 'prepare':
            argv += ['--native', self.native, '--carrier', self.carrier, '--qualification', str(self.qualification)]
        return subprocess.run(argv, env=self.env, capture_output=True, text=True)

    def build_fixture(self):
        subprocess.run(['git', 'init', '--bare', '-q', str(self.remote)], env=self.env, check=True)
        self.git('init', '-q', '-b', 'main')
        for name in NAMES:
            (self.repo / ROOTS[name]).mkdir(parents=True)
            (self.repo / ROOTS[name] / 'README.md').write_text('predecessor fixture\n')
        self.git('add', '.')
        self.git('commit', '-q', '-m', 'fixture predecessor')
        self.old = self.git('rev-parse', 'HEAD')
        for name in NAMES:
            self.git('tag', '-a', f'{name}/v3.1.0-rc.3', '-m', 'fixture predecessor cut')
        self.git('remote', 'add', 'origin', str(self.remote))
        self.git('push', '-q', '--mirror', 'origin')
        inputs = self.repo / 'releases/3.3.0-rc.14/COHORT_INPUTS.json'
        inputs.parent.mkdir(parents=True)
        inputs.write_text(json.dumps({
            'version': '3.3.0-rc.14', 'release_profile': 'rc-native-manager-companions-v1',
            'native_predecessor': self.old, 'source_predecessor': self.old,
            'products': [{'namespace': n, 'root': ROOTS[n], 'definition_id': 'urn:fixture:' + n,
                          'commit_role': 'native-A' if n == 'specification_methodology' else 'source-B'}
                         for n in NAMES]}))
        (self.repo / 'specification_methodology/v3/README.md').write_text('native fixture\n')
        self.git('add', '.')
        self.git('commit', '-q', '-m', 'fixture native A')
        self.native = self.git('rev-parse', 'HEAD')
        self.git('tag', '-a', 'specification_methodology/v3.3.0-rc.14', self.native, '-m', 'fixture native cut')
        (self.repo / 'purpose_context/README.md').write_text('derived index fixture\n')
        self.git('add', '.')
        self.git('commit', '-q', '-m', 'fixture carrier B')
        self.carrier = self.git('rev-parse', 'HEAD')
        self.evidence = self.base / 'evidence.txt'
        self.evidence.write_text('qualified fixture only\n')
        self.qualification = self.base / 'qualification.json'
        self.write_record(self.qualification)
        self.passing = self.qualification.read_bytes()
        self.plan = self.base / 'plan.json'

    def write_record(self, out, decided=True):
        """The qualification record as qualification_record.py writes it, from a fixture owner decision."""
        scope, dispositions = self.base / 'scope.md', self.base / 'dispositions.json'
        scope.write_text('fixture scope\n')
        dispositions.write_text(json.dumps({'kind': 'stdo.successor-dispositions/2', 'claims': []}))
        argv = [sys.executable, '-I', '-B', str(HERE / 'qualification_record.py'), '--repository', str(self.repo),
                '--native', self.native, '--carrier', self.carrier, '--expected-remote-main', self.old,
                '--scope-record', str(scope), '--dispositions', str(dispositions), '--evidence', str(self.evidence),
                '--out', str(out)]
        if decided:
            decision = self.base / 'decision.json'
            decision.write_text(json.dumps({
                'kind': 'stdo.prepublication-qualification-decision/1',
                'status': 'qualified-for-declared-prepublication-claims', 'decided_by': 'fixture owner',
                'native': self.native, 'carrier': self.carrier, 'expected_remote_main': self.old,
                'evidence_sha256': [hashlib.sha256(self.evidence.read_bytes()).hexdigest()],
                'dispositions_sha256': hashlib.sha256(dispositions.read_bytes()).hexdigest()}))
            argv += ['--decision', str(decision)]
        proc = subprocess.run(argv, env=self.env, capture_output=True, text=True)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        return json.loads(out.read_text())

    def refused_before_mutation(self, mode='prepare'):
        local = self.git('for-each-ref')
        proc = self.cli(mode)
        self.assertNotEqual(proc.returncode, 0, proc.stdout)
        self.assertEqual(self.git('for-each-ref'), local)
        return proc

    def test_prepare_check_refusals_and_atomic_publication(self):
        self.build_fixture()
        initial = self.remote_refs()
        future = 'refs/tags/stdo_skills/v3.3.0-rc.15'
        self.remote_git('update-ref', future, self.old)
        self.assertIn('RC14 or higher already published', self.refused_before_mutation().stderr)
        self.remote_git('update-ref', '-d', future)
        missing = 'refs/tags/purpose_context/v3.1.0-rc.3'
        saved = initial[missing]
        self.remote_git('update-ref', '-d', missing)
        self.assertIn('Predecessor immutable identity differs', self.refused_before_mutation().stderr)
        self.remote_git('update-ref', missing, saved)
        selector = 'refs/tags/purpose_context/v3.3.0'
        self.remote_git('update-ref', selector, initial['refs/tags/purpose_context/v3.1.0-rc.3'])
        self.assertIn('Selector does not name a lower RC', self.refused_before_mutation().stderr)
        self.remote_git('update-ref', '-d', selector)
        self.assertFalse(self.plan.exists())

        for mode in ['prepare', 'check']:
            proc = self.cli(mode)
            self.assertEqual(proc.returncode, 0, proc.stderr)
        plan = json.loads(self.plan.read_text())
        self.assertEqual((len(plan['refs']), plan['carrier']), (13, self.carrier))
        self.assertEqual({p['namespace']: p['commit'] for p in plan['products']},
                         {'specification_methodology': self.native, 'purpose_context': self.carrier,
                          'stdo_skills': self.carrier})

        native = {'native_commit': self.native, 'tag': 'specification_methodology/v3.3.0-rc.14',
                  'tag_object': self.git('rev-parse', 'refs/tags/specification_methodology/v3.3.0-rc.14')}
        cr.check_plan(plan, native, True)
        cr.check_plan_objects(plan, self.repo)
        self.assertEqual([cr.plan_commit_role(plan, native, n) for n in NAMES], ['native-A', 'source-B', 'source-B'])
        assets = self.base / 'assets'
        assets.mkdir()
        selection = {'products': [{'namespace': 'specification_methodology', 'root': ROOTS[NAMES[0]]}] + [
            {'namespace': n, 'root': ROOTS[n], 'commit_role': 'source-B', 'asset': f'{n}.zip',
             'archive_root': ROOTS[n] + '/'} for n in NAMES[1:]]}
        for n in NAMES[1:]:
            subprocess.run(['git', '-C', str(self.repo), 'archive', '--format=zip', '--prefix=' + ROOTS[n] + '/',
                            '-o', str(assets / f'{n}.zip'), f'{self.carrier}:{ROOTS[n]}'], env=self.env, check=True)
        rows = cr.companion_rows(selection, assets, plan, native, True)
        self.assertEqual([(r['namespace'], r['commit'], r['commit_role'], r['distribution']['members'])
                          for r in rows], [(n, self.carrier, 'source-B', 2) for n in NAMES[1:]])  # directory entry and README.md

        saved_plan = self.plan.read_bytes()
        bad = json.loads(saved_plan)
        bad['refs'].pop()
        self.plan.write_text(json.dumps(bad))
        self.assertIn('incomplete ref graph', self.cli('check').stderr)
        self.plan.write_bytes(saved_plan)
        self.evidence.write_text('changed fixture\n')
        self.assertIn('Changed qualification input', self.cli('check').stderr)
        self.evidence.write_text('qualified fixture only\n')

        raced = 'refs/heads/rc/stdo_skills/3.3.0'
        self.remote_git('update-ref', raced, self.old)
        self.assertIn('Changed remote object', self.cli('publish').stderr)
        self.assertFalse(any(f'refs/tags/{n}/v3.3.0-rc.14' in self.remote_refs() for n in NAMES))
        self.remote_git('update-ref', '-d', raced)

        hook = self.remote / 'hooks/pre-receive'
        hook.write_text('#!/bin/sh\nwhile read old new ref; do\n  case "$ref" in '
                        'refs/tags/stdo_skills/v3.3.0-rc.14) exit 1;; esac\ndone\nexit 0\n')
        hook.chmod(0o755)
        self.assertNotEqual(self.cli('publish').returncode, 0)
        self.assertEqual(self.remote_refs(), initial)
        hook.unlink()

        proc = self.cli('publish')
        self.assertEqual(proc.returncode, 0, proc.stderr)
        self.assertTrue(json.loads((self.base / 'publish.json').read_text())['remote_readback_valid'])
        after = self.remote_refs()
        for row in plan['refs']:
            self.assertEqual(after[row['destination']], row['object'])
        for ref, obj in plan['protected_predecessor_refs'].items():
            self.assertEqual(after[ref], obj)

    def test_prepare_refuses_a_record_that_does_not_pass_cleanly_and_before_mutation(self):
        self.build_fixture()
        record = json.loads(self.passing)
        side = self.git('commit-tree', self.git('rev-parse', self.old + '^{tree}'), '-p', self.old, '-m', 'side')
        variants = [
            ('Incomplete qualification', dict(record, status='identity-and-operation-checks-passed-not-qualified')),
            ('names no carrier commit', {k: v for k, v in record.items() if k != 'carrier'}),
            ('names no expected_remote_main commit', dict(record, expected_remote_main=None)),
            ('not of kind', {k: v for k, v in record.items() if k != 'kind'}),
            ('Qualification subjects differ', dict(record, carrier=self.native)),
            ('names no qualified files', dict(record, qualified_files=[])),
            ('Remote main changed', dict(record, expected_remote_main=side)),
        ]
        for reason, value in variants:
            with self.subTest(reason=reason):
                self.qualification.write_text(json.dumps(value))
                proc = self.refused_before_mutation()
                self.assertEqual(proc.returncode, 2)
                self.assertIn(reason, proc.stderr)
                self.assertNotIn('Traceback', proc.stderr)
                self.assertFalse(self.plan.exists())
        not_decided = self.write_record(self.base / 'not-decided.json', decided=False)
        self.assertEqual(not_decided['status'], 'identity-and-operation-checks-passed-not-qualified')
        self.assertEqual((not_decided['carrier'], not_decided['expected_remote_main']), (self.carrier, self.old))
        self.qualification.write_text(json.dumps(not_decided))
        self.assertIn('Incomplete qualification', self.refused_before_mutation().stderr)
        self.qualification.write_bytes(self.passing)
        self.evidence.write_text('changed fixture\n')
        proc = self.refused_before_mutation()
        self.assertIn('Changed qualification input', proc.stderr)
        self.assertNotIn('Traceback', proc.stderr)
        self.evidence.write_text('qualified fixture only\n')
        self.qualification.write_text('{not json')
        self.assertNotIn('Traceback', self.refused_before_mutation().stderr)
        self.qualification.write_bytes(self.passing)
        self.git('push', '-q', 'origin', side + ':refs/heads/main')
        self.qualification.write_text(json.dumps(dict(record, expected_remote_main=side)))
        proc = self.refused_before_mutation()
        self.assertIn('Carrier does not descend from the remote main', proc.stderr)
        self.remote_git('update-ref', '-d', 'refs/heads/main')
        proc = self.refused_before_mutation()
        self.assertIn('Remote main absent', proc.stderr)
        self.assertNotIn('Traceback', proc.stderr)
        self.remote_git('update-ref', 'refs/heads/main', self.old)
        self.qualification.write_bytes(self.passing)
        proc = self.cli('prepare')
        self.assertEqual(proc.returncode, 0, proc.stderr)
        dispositions = (self.base / 'dispositions.json').read_bytes()
        cr.check_qualified_evidence(record, dispositions)

    def test_line_state_admits_absence_or_a_lower_rc(self):
        remote = {}
        rt.line_state(remote, 'stdo_skills')
        remote = {'refs/tags/stdo_skills/v3.3.0-rc.6': 't6', 'refs/tags/stdo_skills/v3.3.0-rc.6^{}': 'c6',
                  'refs/tags/stdo_skills/v3.3.0': 's', 'refs/tags/stdo_skills/v3.3.0^{}': 'c6',
                  'refs/heads/rc/stdo_skills/3.3.0': 'c6'}
        rt.line_state(remote, 'stdo_skills')
        for change in [{'refs/heads/release/stdo_skills/3.3.0': 'other'},
                       {'refs/tags/stdo_skills/v3.3.0^{}': 'other'}]:
            with self.subTest(change=change):
                with self.assertRaises(ValueError):
                    rt.line_state({**remote, **change}, 'stdo_skills')


if __name__ == '__main__':
    unittest.main(verbosity=2)

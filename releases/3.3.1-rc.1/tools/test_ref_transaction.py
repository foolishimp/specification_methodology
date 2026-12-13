#!/usr/bin/env python3
"""Exercise the 3.3.1-rc.1 ref transaction against a disposable real Git remote.

Refusals before any ref mutation: a published RC of this line at this ordinal or higher, a missing
predecessor cut, selector, RC or release branch of the predecessor line, a predecessor branch that names another commit, a missing earlier
published cut, a selector of the new line that names no lower RC; and a qualification record that does not
pass: another status (the record qualification_record.py writes without a decision included), a missing
subject, other subjects, no or changed qualified files, a changed or absent remote main, a carrier that does
not descend from it, malformed JSON. Each refusal exits 2 without a traceback. The fixture's passing record is
written by qualification_record.py from a fixture owner decision, names the disposition record by the carrier
commit that holds it, and passes cohort_record.py's evidence check. Then prepare and check the complete
13-ref set; refuse an incomplete graph, drift of qualified evidence, remote drift (no partial publication)
and an atomic server rejection (remote unchanged); publish atomically and read back every ref, peel and
protected predecessor (24 refs: each Product's predecessor cut, its line's selector and branches and the earlier cut; a moved selector or a plan without the earlier cut refuses check). The written plan passes the final-mode ref checks of cohort_record.py against the
same repository. Publication follows the final cohort record: the fixture writes it with cohort_record.py final
from a fixture publication decision, and the asset list with expected_assets.py final; publish refuses, before
any push and with the remote unchanged, without them, with a record that carries no decision or another
decision, plan or manifest, with a missing or altered asset, and with a list that differs from the files.
check and publish read the final record's disposition binding again: a record edited by hand to name the
disposition record by an abbreviated commit, an absolute path, another digest or a commit outside the carrier's
history, also when a replace ref grafts that commit into it, or with a decision that does not bind the record,
refuses before any push. publish pushes the planned objects: a local branch and a local tag moved after the
checks change nothing that arrives, and each tag arrives as its planned tag object.
Git runs with an isolated configuration; nothing outside the temporary directory is read or written.

Run: python3 -I -B releases/3.3.1-rc.1/tools/test_ref_transaction.py
"""
import contextlib
import hashlib
import importlib.util
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest import mock
import zipfile

HERE = Path(__file__).resolve().parent
TOOL = HERE / 'ref_transaction.py'
spec = importlib.util.spec_from_file_location('ref_transaction', TOOL)
rt = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rt)
spec = importlib.util.spec_from_file_location('cohort_record', HERE / 'cohort_record.py')
cr = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cr)
spec = importlib.util.spec_from_file_location('expected_assets', HERE / 'expected_assets.py')
ea = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ea)
NAMES = ['specification_methodology', 'purpose_context', 'stdo_skills']
ROOTS = {'specification_methodology': 'specification_methodology/v3', 'purpose_context': 'purpose_context',
         'stdo_skills': 'stdo_skills'}
V = '3.3.1-rc.1'
MANIFEST, WHEEL = f'stdo-v{V}-manifest.json', 'stdo_toolchain-3.3.1rc1-py3-none-any.whl'
CONSTRAINTS, RUNTIME = f'stdo-manager-constraints-v{V}-python313.txt', f'stdo-manager-runtime-v{V}-macos-arm64-cp313.zip'
COMPANIONS = {'purpose_context': f'stdo-purpose-context-v{V}.zip', 'stdo_skills': f'stdo-skills-v{V}.zip'}
COHORT = f'cohort-release-v{V}.json'
RECORD = 'records/dispositions.json'


def sha(data):
    return hashlib.sha256(data).hexdigest()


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

    def cli(self, mode, assets=None, expected=None):
        argv = [sys.executable, '-I', '-B', str(TOOL), mode, '--root', str(self.repo), '--plan', str(self.plan),
                '--result', str(self.base / (mode + '.json'))]
        if mode == 'prepare':
            argv += ['--native', self.native, '--carrier', self.carrier, '--qualification', str(self.qualification)]
        argv += ['--assets', str(assets)] if assets else []
        argv += ['--expected-assets', str(expected)] if expected else []
        return subprocess.run(argv, env=self.env, capture_output=True, text=True)

    def tool(self, name, *argv):
        proc = subprocess.run([sys.executable, '-I', '-B', str(HERE / name), *map(str, argv)], env=self.env,
                              capture_output=True, text=True)
        self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)
        return proc

    def build_fixture(self):
        subprocess.run(['git', 'init', '--bare', '-q', str(self.remote)], env=self.env, check=True)
        self.git('init', '-q', '-b', 'main')
        for name in NAMES:
            (self.repo / ROOTS[name]).mkdir(parents=True)
            (self.repo / ROOTS[name] / 'README.md').write_text('predecessor fixture\n')
        self.git('add', '.')
        self.git('commit', '-q', '-m', 'fixture earlier published cut')
        self.earlier = self.git('rev-parse', 'HEAD')
        for name in NAMES:
            self.git('tag', '-a', f'{name}/v3.1.0-rc.3', '-m', 'fixture earlier published cut')
        self.git('commit', '-q', '--allow-empty', '-m', 'fixture predecessor')
        self.old = self.git('rev-parse', 'HEAD')
        for name in NAMES:
            self.git('tag', '-a', f'{name}/v3.3.0-rc.31', '-m', 'fixture predecessor cut')
            self.git('tag', '-a', f'{name}/v3.3.0', '-m', 'fixture predecessor line selector')
            self.git('update-ref', f'refs/heads/rc/{name}/3.3.0', self.old)
            self.git('update-ref', f'refs/heads/release/{name}/3.3.0', self.old)
        self.git('remote', 'add', 'origin', str(self.remote))
        self.git('push', '-q', '--mirror', 'origin')
        inputs = self.repo / 'releases/3.3.1-rc.1/COHORT_INPUTS.json'
        inputs.parent.mkdir(parents=True)
        inputs.write_text(json.dumps({
            'version': V, 'public_version': '3.3.1', 'release_profile': 'rc-native-manager-companions-v1',
            'repository': 'https://example.invalid/fixture.git', 'predecessor_cohort': '3.3.0-rc.31',
            'native_predecessor': self.old, 'source_predecessor': self.old,
            'native_predecessor_cut': 'specification_methodology/v3.3.0-rc.31',
            'native_predecessor_selector': 'specification_methodology/v3.3.0',
            'manager_source': 'specification_methodology/v2', 'build_dependencies': {},
            'products': [{'namespace': n, 'root': ROOTS[n], 'definition_id': 'urn:fixture:' + n,
                          'commit_role': 'native-A' if n == 'specification_methodology' else 'source-B',
                          **({'asset': COMPANIONS[n], 'archive_root': ROOTS[n] + '/'} if n in COMPANIONS else {})}
                         for n in NAMES],
            'assets': [MANIFEST, WHEEL, CONSTRAINTS, RUNTIME, *COMPANIONS.values(), COHORT]}))
        (self.repo / 'specification_methodology/v3/README.md').write_text('native fixture\n')
        (self.repo / cr.DEFINITION).write_text(json.dumps({'constitution': {'stdo': {'basis': 'fixture basis'}}}))
        self.git('add', '.')
        self.git('commit', '-q', '-m', 'fixture native A')
        self.native = self.git('rev-parse', 'HEAD')
        self.git('tag', '-a', 'specification_methodology/v3.3.1-rc.1', self.native, '-m', 'fixture native cut')
        (self.repo / 'purpose_context/README.md').write_text('derived index fixture\n')
        (self.repo / 'records').mkdir()
        (self.repo / RECORD).write_text(json.dumps({'kind': 'stdo.successor-dispositions/2', 'standing': 'fixture',
                                                    'claims': [{'claim': 'C1', 'disposition': 'conserved'}]}))
        self.git('add', '.')
        self.git('commit', '-q', '-m', 'fixture carrier B, which holds the disposition record')
        self.carrier = self.git('rev-parse', 'HEAD')
        self.evidence = self.base / 'evidence.txt'
        self.evidence.write_text('qualified fixture only\n')
        self.qualification = self.base / 'qualification.json'
        self.write_record(self.qualification)
        self.passing = self.qualification.read_bytes()
        self.plan = self.base / 'plan.json'

    def write_record(self, out, decided=True):
        """The qualification record as qualification_record.py writes it, from a fixture owner decision; it names
        the disposition record by the carrier commit that holds it."""
        scope, dispositions = self.base / 'scope.md', self.repo / RECORD
        scope.write_text('fixture scope\n')
        argv = [sys.executable, '-I', '-B', str(HERE / 'qualification_record.py'), '--repository', str(self.repo),
                '--native', self.native, '--carrier', self.carrier, '--expected-remote-main', self.old,
                '--scope-record', str(scope), '--dispositions-commit', self.carrier, '--dispositions-path', RECORD,
                '--evidence', str(self.evidence), '--out', str(out)]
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

    def finalize(self):
        """The publication inputs after prepare: the six built assets (fixture bytes), the remote refs as fetched,
        a fixture publication decision, the final cohort record that cohort_record.py final writes into the asset
        directory, and the list expected_assets.py final writes. Sets self.assets and self.expected."""
        self.assets = self.base / 'assets'
        self.assets.mkdir()
        tag = 'refs/tags/specification_methodology/v3.3.1-rc.1'
        subtree = self.git('rev-parse', self.native + ':specification_methodology/v3')
        native = {**{k: 'fixture ' + k for k in cr.CUT_FIELDS}, 'version': V, 'native_commit': self.native,
                  'tag': tag[len('refs/tags/'):], 'tag_object': self.git('rev-parse', tag),
                  'source_commit': self.native, 'subtree_tree': subtree, 'file_count': 2}
        (self.assets / MANIFEST).write_text(json.dumps({'release': {
            'commit': self.native, 'tag_object': native['tag_object'], 'cut': 'v' + V,
            'project_subtree_tree': subtree}}))
        wheel, constraints = b'fixture wheel\n', b'fixture==1\n'
        (self.assets / WHEEL).write_bytes(wheel)
        (self.assets / CONSTRAINTS).write_bytes(constraints)
        with zipfile.ZipFile(self.assets / RUNTIME, 'w') as runtime:
            runtime.writestr('WHEELS.json', json.dumps({'members': [
                {'name': 'stdo-toolchain', 'version': '3.3.1rc1', 'sha256': sha(wheel)}]}))
            runtime.writestr('wheels/' + WHEEL, wheel)
            runtime.writestr('constraints-python313.txt', constraints)
        for n, asset in COMPANIONS.items():
            self.git('archive', '--format=zip', '--prefix=' + ROOTS[n] + '/', '-o', str(self.assets / asset),
                     f'{self.carrier}:{ROOTS[n]}')
        manifest = sha((self.assets / MANIFEST).read_bytes())
        plan = json.loads(self.plan.read_text())
        files = {'native': native,
                 'installs': {'stores': [{'verify_valid': True, 'manifest_sha256': manifest,
                                          'installed_manifest_sha256': manifest}] * 2},
                 'remote': {'kind': 'stdo.expected-remote-refs/1', 'fetched_at': 'fixture',
                            'refs': {r['destination']: r['expected_remote'] for r in plan['refs']}}}
        for name, value in files.items():
            (self.base / f'{name}.json').write_text(json.dumps(value))
        record = (self.repo / RECORD).read_bytes()
        decision = {'kind': 'stdo.publication-decision/1', 'decision': 'publish', 'decided_by': 'fixture owner',
                    'version': V, 'native_commit': self.native, 'tag_object': native['tag_object'],
                    'manifest_sha256': manifest, 'ref_plan_sha256': sha(self.plan.read_bytes()),
                    'expected_remote_sha256': sha((self.base / 'remote.json').read_bytes()),
                    'dispositions_sha256': sha(record), 'accepts_dispositions_sha256': sha(record),
                    'qualification_sha256': sha(self.qualification.read_bytes()), 'github_normal_release': True}
        (self.base / 'publication-decision.json').write_text(json.dumps(decision))
        self.tool('cohort_record.py', 'final', '--root', self.repo, '--native', self.base / 'native.json',
                  '--assets', self.assets, '--installs', self.base / 'installs.json',
                  '--qualification', self.qualification, '--plan', self.plan, '--repository', self.repo,
                  '--expected-remote', self.base / 'remote.json', '--decision', self.base / 'publication-decision.json',
                  '--dispositions-commit', self.carrier, '--dispositions-path', RECORD, '--out', self.assets / COHORT)
        self.expected = self.base / 'expected-assets.json'
        self.tool('expected_assets.py', 'final', '--root', self.repo, '--assets', self.assets, '--out', self.expected)

    def variant(self, name, cohort=None, drop=None, alter=None, relist=True):
        """A copy of the asset directory with a changed cohort record, a dropped or an altered asset, and its list
        as expected_assets.py final derives it when it can (else the passing list): (directory, list)."""
        where = self.base / name
        shutil.copytree(self.assets, where)
        if cohort:
            value = json.loads((where / COHORT).read_text())
            cohort(value)
            (where / COHORT).write_text(json.dumps(value, indent=2) + '\n')
        if drop:
            (where / drop).unlink()
        if alter:
            (where / alter).write_bytes((where / alter).read_bytes() + b'altered\n')
        listed = self.expected
        if relist:
            try:
                rows = ea.derive(json.loads((self.repo / f'releases/{V}/COHORT_INPUTS.json').read_text()), where, True)
            except ea.Refusal:
                rows = None
            if rows is not None:
                listed = self.base / (name + '.json')
                listed.write_text(json.dumps({'kind': 'stdo.expected-public-assets/1', 'version': V,
                                              'assets': rows}))
        return where, listed

    def refused_before_mutation(self, mode='prepare'):
        local = self.git('for-each-ref')
        proc = self.cli(mode)
        self.assertNotEqual(proc.returncode, 0, proc.stdout)
        self.assertEqual(self.git('for-each-ref'), local)
        return proc

    def test_prepare_check_refusals_and_atomic_publication(self):
        self.build_fixture()
        initial = self.remote_refs()
        future = 'refs/tags/stdo_skills/v3.3.1-rc.2'
        self.remote_git('update-ref', future, self.old)
        self.assertIn('RC1 or higher already published', self.refused_before_mutation().stderr)
        self.remote_git('update-ref', '-d', future)
        for missing, message in [('refs/tags/purpose_context/v3.3.0-rc.31', 'Predecessor immutable identity differs'),
                                 ('refs/tags/stdo_skills/v3.3.0', 'Predecessor line does not name the predecessor cut'),
                                 ('refs/heads/release/specification_methodology/3.3.0',
                                  'Predecessor line does not name the predecessor cut'),
                                 ('refs/tags/purpose_context/v3.1.0-rc.3', 'Earlier published cut missing')]:
            with self.subTest(missing=missing):
                saved = initial[missing]
                self.remote_git('update-ref', '-d', missing)
                self.assertIn(message, self.refused_before_mutation().stderr)
                self.remote_git('update-ref', missing, saved)
        moved = 'refs/heads/rc/stdo_skills/3.3.0'
        self.remote_git('update-ref', moved, self.earlier)
        self.assertIn('Predecessor line does not name the predecessor cut', self.refused_before_mutation().stderr)
        self.remote_git('update-ref', moved, self.old)
        self.assertEqual(self.remote_refs(), initial)
        selector = 'refs/tags/purpose_context/v3.3.1'
        self.remote_git('update-ref', selector, initial['refs/tags/purpose_context/v3.3.0-rc.31'])
        self.assertIn('Selector does not name a lower RC', self.refused_before_mutation().stderr)
        self.remote_git('update-ref', '-d', selector)
        self.assertFalse(self.plan.exists())

        for mode in ['prepare', 'check']:
            proc = self.cli(mode)
            self.assertEqual(proc.returncode, 0, proc.stderr)
        plan = json.loads(self.plan.read_text())
        self.assertEqual((len(plan['refs']), plan['carrier']), (13, self.carrier))
        protected = plan['protected_predecessor_refs']
        self.assertEqual(len(protected), 24)
        self.assertEqual(protected, {ref: initial[ref] for ref in protected})
        self.assertFalse(set(protected) & {row['destination'] for row in plan['refs']})
        for name in NAMES:
            for ref in [f'refs/tags/{name}/v3.3.0-rc.31', f'refs/tags/{name}/v3.3.0', f'refs/tags/{name}/v3.1.0-rc.3',
                        f'refs/heads/rc/{name}/3.3.0', f'refs/heads/release/{name}/3.3.0']:
                self.assertIn(ref, protected)
        selector = 'refs/tags/stdo_skills/v3.3.0'
        self.remote_git('update-ref', selector, initial['refs/tags/stdo_skills/v3.3.0-rc.31'])
        self.assertIn('Predecessor immutable ref changed: ' + selector, self.cli('check').stderr)
        self.remote_git('update-ref', selector, initial[selector])
        edited = dict(plan, protected_predecessor_refs={k: v for k, v in protected.items()
                                                        if 'v3.1.0-rc.3' not in k})
        saved_plan = self.plan.read_bytes()
        self.plan.write_text(json.dumps(edited))
        self.assertIn('Incomplete predecessor preservation graph', self.cli('check').stderr)
        self.plan.write_bytes(saved_plan)
        self.assertEqual({p['namespace']: p['commit'] for p in plan['products']},
                         {'specification_methodology': self.native, 'purpose_context': self.carrier,
                          'stdo_skills': self.carrier})

        native = {'native_commit': self.native, 'tag': 'specification_methodology/v3.3.1-rc.1',
                  'tag_object': self.git('rev-parse', 'refs/tags/specification_methodology/v3.3.1-rc.1')}
        cr.check_plan(plan, native, True)
        cr.check_plan_objects(plan, self.repo)
        self.assertEqual([cr.plan_commit_role(plan, native, n) for n in NAMES], ['native-A', 'source-B', 'source-B'])
        assets = self.base / 'companion-assets'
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

        self.finalize()
        raced = 'refs/heads/rc/stdo_skills/3.3.1'
        self.remote_git('update-ref', raced, self.old)
        self.assertIn('Changed remote object', self.cli('publish', self.assets, self.expected).stderr)
        self.assertFalse(any(f'refs/tags/{n}/v3.3.1-rc.1' in self.remote_refs() for n in NAMES))
        self.remote_git('update-ref', '-d', raced)

        hook = self.remote / 'hooks/pre-receive'
        hook.write_text('#!/bin/sh\nwhile read old new ref; do\n  case "$ref" in '
                        'refs/tags/stdo_skills/v3.3.1-rc.1) exit 1;; esac\ndone\nexit 0\n')
        hook.chmod(0o755)
        proc = self.cli('publish', self.assets, self.expected)
        self.assertNotEqual(proc.returncode, 0)
        self.assertNotIn('refused', proc.stderr)  # the server rejected the atomic push; no check refused it
        self.assertEqual(self.remote_refs(), initial)
        hook.unlink()

        proc = self.cli('publish', self.assets, self.expected)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        result = json.loads((self.base / 'publish.json').read_text())
        self.assertTrue(result['remote_readback_valid'])
        self.assertEqual(result['publication_inputs']['assets'], 7)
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
        dispositions = (self.repo / RECORD).read_bytes()
        cr.check_qualified_evidence(record, dispositions,
                                    {'commit': self.carrier, 'path': RECORD, 'sha256': sha(dispositions)})

    def test_publish_refuses_before_any_push_without_the_final_cohort_record_and_every_asset(self):
        self.build_fixture()
        self.assertEqual(self.cli('prepare').returncode, 0)
        initial = self.remote_refs()

        def refused(words, mode='publish', assets=None, expected=None):
            proc = self.cli(mode, assets, expected)
            self.assertEqual(proc.returncode, 2, proc.stdout)
            self.assertIn(words, proc.stderr)
            self.assertNotIn('Traceback', proc.stderr)
            self.assertEqual(self.remote_refs(), initial)
            self.assertFalse((self.base / 'publish.json').exists())

        refused('Publication needs the final cohort record')
        self.assertEqual(self.cli('check').returncode, 0)  # check without the publication inputs stays as it was
        self.finalize()
        refused('Publication needs the final cohort record', assets=self.assets)
        refused('Publication needs the final cohort record', mode='check', expected=self.expected)
        refused('prepare takes no --assets', mode='prepare', assets=self.assets, expected=self.expected)

        def without_decision(record):
            del record['publication_contract']['decision_record']

        def decision(**change):
            return lambda record: record['publication_contract']['decision_record'].update(change)

        def draft(record):
            record['publication_contract']['published'] = False

        def other_main(record):
            next(r for r in record['refs'] if r['destination'] == 'refs/heads/main')['commit'] = self.native

        cases = [
            ('carries no publication decision', dict(cohort=without_decision)),
            ("not 'publish'", dict(cohort=decision(decision='hold'))),
            ('names no deciding authority', dict(cohort=decision(decided_by=' '))),
            ('binds ref plan', dict(cohort=decision(ref_plan_sha256='0' * 64))),
            ('Native commit differs', dict(cohort=decision(native_commit=self.carrier))),
            ('Manifest digest differs', dict(cohort=decision(manifest_sha256='0' * 64))),
            ('binds another ref graph', dict(cohort=other_main)),
            ('is a draft cohort record', dict(cohort=draft)),
            (f'selected asset {COMPANIONS["stdo_skills"]} is missing', dict(drop=COMPANIONS['stdo_skills'])),
            (f'selected asset {COHORT} is missing', dict(drop=COHORT)),
            ('binds other asset bytes', dict(alter=WHEEL)),
            ('expected-asset list differs', dict(cohort=lambda record: record.update(note='after the list'),
                                                 relist=False)),
        ]
        for index, (words, change) in enumerate(cases):
            with self.subTest(words=words):
                assets, expected = self.variant(f'variant-{index}', **change)
                refused(words, assets=assets, expected=expected)
                refused(words, mode='check', assets=assets, expected=expected)
        listed = json.loads(self.expected.read_text())
        listed['assets'][0]['bytes'] += 1
        (self.base / 'wrong-size.json').write_text(json.dumps(listed))
        refused('expected-asset list differs', assets=self.assets, expected=self.base / 'wrong-size.json')

        proc = self.cli('check', self.assets, self.expected)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        self.assertEqual(self.remote_refs(), initial)
        proc = self.cli('publish', self.assets, self.expected)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        result = json.loads((self.base / 'publish.json').read_text())
        self.assertTrue(result['remote_readback_valid'])
        self.assertEqual(result['publication_inputs']['decided_by'], 'fixture owner')
        self.assertEqual(result['publication_inputs']['cohort_record_sha256'],
                         sha((self.assets / COHORT).read_bytes()))
        after = self.remote_refs()
        self.assertEqual(after['refs/heads/main'], self.carrier)
        shown = subprocess.run(['git', '-C', str(self.remote), 'show', f'{self.carrier}:{RECORD}'], env=self.env,
                               capture_output=True, check=True).stdout
        cohort = json.loads((self.assets / COHORT).read_text())
        self.assertEqual({k: cohort['successor_dispositions'][k] for k in ('commit', 'path', 'sha256')},
                         {'commit': self.carrier, 'path': RECORD, 'sha256': sha(shown)})

    def test_check_and_publish_read_the_disposition_binding_of_the_final_record_again(self):
        """A final record edited by hand after cohort_record.py final, its list derived again so that only the edit
        differs, is refused by check and by publish before any push; the unedited record passes check."""
        self.build_fixture()
        self.assertEqual(self.cli('prepare').returncode, 0)
        self.finalize()
        initial = self.remote_refs()
        # The carrier's tree, so the same record bytes, on a commit off the predecessor: outside the carrier's history.
        outside = self.git('commit-tree', self.git('rev-parse', self.carrier + '^{tree}'), '-p', self.old, '-m',
                           'fixture: the record outside the carrier history')
        binding = json.loads((self.assets / COHORT).read_text())['successor_dispositions']

        def refused(words, assets, expected):
            for mode in ['check', 'publish']:
                proc = self.cli(mode, assets, expected)
                self.assertEqual(proc.returncode, 2, proc.stdout)
                self.assertIn(words, proc.stderr)
                self.assertNotIn('Traceback', proc.stderr)
                self.assertEqual(self.remote_refs(), initial)
                self.assertFalse((self.base / 'publish.json').exists())

        def edit(**change):
            return lambda record: record['successor_dispositions'].update(change)

        def decision(**change):
            return lambda record: record['publication_contract']['decision_record'].update(change)

        def without(record):
            del record['successor_dispositions']

        cases = [('is not 40 lowercase hexadecimal characters', edit(commit=binding['commit'][:12])),
                 ('is not a relative repository path', edit(path=str(self.repo / RECORD))),
                 ('names disposition record SHA-256 ' + repr('0' * 64), edit(sha256='0' * 64)),
                 (f'{outside} is not an ancestor of the carrier', edit(commit=outside)),
                 ('binds dispositions_sha256', decision(dispositions_sha256='0' * 64)),
                 ('binds accepts_dispositions_sha256', decision(accepts_dispositions_sha256='0' * 64)),
                 ('names no successor disposition record', without)]
        for index, (words, change) in enumerate(cases):
            with self.subTest(words=words):
                refused(words, *self.variant(f'edited-{index}', cohort=change))
        assets, expected = self.variant('grafted', cohort=edit(commit=outside))
        parent = self.git('rev-parse', self.carrier + '^')
        self.git('replace', '--graft', self.carrier, parent, outside)
        self.git('merge-base', '--is-ancestor', outside, self.carrier)  # plain git: the graft makes it an ancestor
        refused(f'{outside} is not an ancestor of the carrier', assets, expected)
        self.git('replace', '-d', self.carrier)
        proc = self.cli('check', self.assets, self.expected)
        self.assertEqual(proc.returncode, 0, proc.stderr)

    def test_a_local_ref_moved_after_the_checks_changes_nothing_pushed(self):
        """A local branch and a local tag moved after every check passed, by a hook on publication_inputs, the last
        step before the push, change nothing that arrives: each ref arrives as its planned object and each tag as
        its planned tag object, which peels to the planned commit."""
        self.build_fixture()
        self.assertEqual(self.cli('prepare').returncode, 0)
        self.finalize()
        plan = json.loads(self.plan.read_text())
        branch, selector = 'refs/heads/rc/stdo_skills/3.3.1', 'refs/tags/stdo_skills/v3.3.1'
        other_tag = self.git('rev-parse', 'refs/tags/specification_methodology/v3.3.1-rc.1')
        checked = rt.publication_inputs

        def then_move(*argv):
            summary = checked(*argv)
            self.git('update-ref', branch, self.native)
            self.git('update-ref', selector, other_tag)
            return summary

        argv = ['publish', '--root', str(self.repo), '--plan', str(self.plan), '--result',
                str(self.base / 'publish.json'), '--assets', str(self.assets), '--expected-assets', str(self.expected)]
        stderr = io.StringIO()
        with mock.patch.object(rt, 'publication_inputs', then_move), \
                mock.patch.dict(os.environ, self.env, clear=True), \
                contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(stderr):
            try:
                rt.main(argv)
            except SystemExit as stop:
                self.fail(f'publish stopped with {stop.code}: {stderr.getvalue()}')
        self.assertEqual((self.git('rev-parse', branch), self.git('rev-parse', selector)), (self.native, other_tag))
        self.assertTrue(json.loads((self.base / 'publish.json').read_text())['remote_readback_valid'])
        after = self.remote_refs()
        for row in plan['refs']:
            with self.subTest(destination=row['destination']):
                self.assertEqual(after[row['destination']], row['object'])
                if row['destination'].startswith('refs/tags/'):
                    self.assertEqual(after[row['destination'] + '^{}'], row['commit'])
                    self.assertEqual(self.remote_git('cat-file', '-t', row['destination']), 'tag')

    @mock.patch.object(rt, 'ORDINAL', 7)
    def test_line_state_admits_absence_or_a_lower_rc(self):
        """The ordinal is patched to 7 so that the line can hold a lower RC (this cut's own ordinal is 1)."""
        remote = {}
        rt.line_state(remote, 'stdo_skills')
        remote = {'refs/tags/stdo_skills/v3.3.1-rc.6': 't6', 'refs/tags/stdo_skills/v3.3.1-rc.6^{}': 'c6',
                  'refs/tags/stdo_skills/v3.3.1': 's', 'refs/tags/stdo_skills/v3.3.1^{}': 'c6',
                  'refs/heads/rc/stdo_skills/3.3.1': 'c6'}
        rt.line_state(remote, 'stdo_skills')
        for change in [{'refs/heads/release/stdo_skills/3.3.1': 'other'},
                       {'refs/tags/stdo_skills/v3.3.1^{}': 'other'}]:
            with self.subTest(change=change):
                with self.assertRaises(ValueError):
                    rt.line_state({**remote, **change}, 'stdo_skills')


if __name__ == '__main__':
    unittest.main(verbosity=2)

#!/usr/bin/env python3
"""qualification_record.py: without a decision it writes the not-qualified status with the subjects prepare
needs; it writes the passing status only from a decision record that binds the exact evidence, dispositions and
subjects; every other input refuses and writes nothing. The disposition record is bound by file, or by a commit
that is an ancestor of the carrier and a repository path, with no path on the building machine. The records it
writes are judged by the two consumers: ref_transaction.py's qualified_subjects and cohort_record.py's
check_qualified_evidence.

Git runs with an isolated configuration in a temporary directory; no remote is read.
Run: python3 -I -B releases/3.3.0-rc.31/tools/test_qualification_record.py
"""
import argparse
import contextlib
import hashlib
import importlib.util
import io
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest

HERE = Path(__file__).resolve().parent


def load(name):
    spec = importlib.util.spec_from_file_location(name, HERE / (name + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


qr, rt, cr = load('qualification_record'), load('ref_transaction'), load('cohort_record')


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


class QualificationRecord(unittest.TestCase):

    def setUp(self):
        scratch = tempfile.TemporaryDirectory(prefix='stdo-rc7-qualification-fixture-')
        self.addCleanup(scratch.cleanup)
        self.base = Path(scratch.name).resolve()
        self.repo = self.base / 'repo'
        self.repo.mkdir()
        os.environ.update({'GIT_CONFIG_NOSYSTEM': '1', 'GIT_CONFIG_GLOBAL': os.devnull,
                           'GIT_AUTHOR_NAME': 'fixture', 'GIT_AUTHOR_EMAIL': 'fixture@example.invalid',
                           'GIT_COMMITTER_NAME': 'fixture', 'GIT_COMMITTER_EMAIL': 'fixture@example.invalid'})
        self.git('init', '-q', '-b', 'main')
        self.old = self.commit('remote main')
        self.native = self.commit('native A')
        self.git('tag', '-a', 'specification_methodology/v3.3.0-rc.31', self.native, '-m', 'fixture native cut')
        self.carrier = self.commit('carrier B')
        self.git('checkout', '-q', '-b', 'side', self.old)
        self.side = self.commit('side')
        self.scope = self.write('scope.md', 'fixture scope\n')
        self.dispositions = self.write('dispositions.json',
                                       json.dumps({'kind': 'stdo.successor-dispositions/2', 'claims': []}))
        self.evidence = [self.write('evidence-1.json', '{"checks": 1}\n'), self.write('evidence-2.txt', 'two\n')]

    def git(self, *argv):
        return subprocess.run(['git', '-C', str(self.repo), *argv], capture_output=True, text=True,
                              check=True).stdout.strip()

    def commit(self, message):
        self.git('commit', '-q', '--allow-empty', '-m', message)
        return self.git('rev-parse', 'HEAD')

    def write(self, name, text):
        path = self.base / name
        path.write_text(text)
        return path

    def decision(self, **change):
        value = {'kind': 'stdo.prepublication-qualification-decision/1',
                 'status': 'qualified-for-declared-prepublication-claims', 'decided_by': 'fixture owner',
                 'native': self.native, 'carrier': self.carrier, 'expected_remote_main': self.old,
                 'evidence_sha256': [sha(p) for p in self.evidence], 'dispositions_sha256': sha(self.dispositions)}
        value.update(change)
        self.decisions = getattr(self, 'decisions', 0) + 1
        return self.write(f'decision-{self.decisions}.json', json.dumps(value))

    def run_tool(self, out='record.json', decision=None, evidence=None, **change):
        argv = {'--repository': self.repo, '--native': self.native, '--carrier': self.carrier,
                '--expected-remote-main': self.old, '--scope-record': self.scope,
                '--dispositions': self.dispositions, '--out': self.base / out}
        argv.update(change)
        flat = [str(x) for k, v in argv.items() if v is not None for x in (k, v)]
        for path in self.evidence if evidence is None else evidence:
            flat += ['--evidence', str(path)]
        if decision is not None:
            flat += ['--decision', str(decision)]
        stderr = io.StringIO()
        with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(stderr):
            code = qr.main(flat)
        return code, self.base / out, stderr.getvalue()

    def args(self):
        return argparse.Namespace(native=self.native, carrier=self.carrier)

    def test_without_a_decision_the_record_binds_the_subjects_and_is_not_qualified(self):
        code, out, _ = self.run_tool()
        self.assertEqual(code, 0)
        record = json.loads(out.read_text())
        self.assertEqual(record['status'], qr.NOT_QUALIFIED)
        self.assertEqual((record['native'], record['carrier'], record['expected_remote_main']),
                         (self.native, self.carrier, self.old))
        self.assertEqual(record['tag_object'], self.git('rev-parse', 'refs/tags/specification_methodology/v3.3.0-rc.31'))
        self.assertEqual(record['qualified_files'], [])
        self.assertEqual([e['sha256'] for e in record['evidence']], [sha(p) for p in self.evidence])
        with self.assertRaisesRegex(ValueError, 'Incomplete qualification'):
            rt.qualified_subjects(self.repo, record, self.args(), {'refs/heads/main': self.old})
        self.assertNotEqual(record['status'], cr.PASSED)  # cohort_record.py final requires PASSED

    def test_a_matching_decision_writes_the_passing_record_both_consumers_accept(self):
        code, out, _ = self.run_tool(decision=self.decision())
        self.assertEqual(code, 0)
        record = json.loads(out.read_text())
        self.assertEqual(record['status'], qr.PASSED)
        self.assertEqual([f['sha256'] for f in record['qualified_files']],
                         [sha(p) for p in self.evidence] + [sha(self.base / 'decision-1.json')])
        rt.qualified_subjects(self.repo, record, self.args(), {'refs/heads/main': self.old})
        cr.check_qualified_evidence(record, self.dispositions.read_bytes())
        self.evidence[0].write_text('{"checks": 2}\n')
        with self.assertRaisesRegex(ValueError, 'Changed qualification input'):
            rt.qualified_subjects(self.repo, record, self.args(), {'refs/heads/main': self.old})

    def test_no_passing_status_without_the_bound_evidence(self):
        cases = [
            ('states', self.decision(status=qr.NOT_QUALIFIED), {}),
            ('no decider', self.decision(decided_by=' '), {}),
            ('exactly the evidence', self.decision(evidence_sha256=[sha(self.evidence[0])]), {}),
            ('exactly the evidence', self.decision(), {'evidence': self.evidence[:1]}),
            ('at least one evidence file', self.decision(evidence_sha256=[]), {'evidence': []}),
            ('another disposition record', self.decision(dispositions_sha256='0' * 64), {}),
            ('binds native', self.decision(native=self.carrier), {}),
            ('binds carrier', self.decision(carrier=self.native), {}),
            ('binds expected_remote_main', self.decision(expected_remote_main=self.side), {}),
            ('not of kind', self.write('decision-kindless.json', json.dumps({'status': qr.PASSED})), {}),
        ]
        for reason, decision, extra in cases:
            with self.subTest(reason=reason):
                code, out, stderr = self.run_tool(decision=decision, **extra)
                self.assertEqual(code, 2)
                self.assertIn(reason, stderr)
                self.assertFalse(out.exists())

    def record_commit(self, branch):
        """A commit on `branch` that holds the disposition record at records/dispositions.json."""
        self.git('checkout', '-q', branch)
        (self.repo / 'records').mkdir(exist_ok=True)
        (self.repo / 'records/dispositions.json').write_bytes(self.dispositions.read_bytes())
        self.git('add', 'records/dispositions.json')
        return self.commit('records on ' + branch)

    def test_the_disposition_record_by_commit_and_repository_path(self):
        path = 'records/dispositions.json'
        held = self.record_commit('main')
        self.carrier = self.commit('carrier over the records')
        by_commit = {'--dispositions': None, '--dispositions-commit': held, '--dispositions-path': path}
        code, out, stderr = self.run_tool(decision=self.decision(), **by_commit)
        self.assertEqual(code, 0, stderr)
        record = json.loads(out.read_text())
        self.assertEqual(record['status'], qr.PASSED)
        source = {'commit': held, 'path': path, 'sha256': sha(self.dispositions)}
        self.assertEqual(record['dispositions_record'], source)
        self.assertNotIn(str(self.base), json.dumps(record['dispositions_record']))
        cr.check_qualified_evidence(record, self.dispositions.read_bytes(), source)
        code, out, _ = self.run_tool(out='by-file.json', decision=self.decision())
        with self.assertRaisesRegex(cr.Refusal, 'qualification names the disposition record at'):
            cr.check_qualified_evidence(json.loads(out.read_text()), self.dispositions.read_bytes(), source)
        side = self.record_commit('side')
        cases = [('not an ancestor of the carrier', {**by_commit, '--dispositions-commit': side}),
                 ('is not a file at', {**by_commit, '--dispositions-path': 'records/absent.json'}),
                 ('not a relative repository path', {**by_commit, '--dispositions-path': str(self.dispositions)}),
                 ('not a full object name', {**by_commit, '--dispositions-commit': held[:12]}),
                 ('not both and not neither', {**by_commit, '--dispositions': self.dispositions}),
                 ('not both and not neither', {'--dispositions': None}),
                 ('needs both', {'--dispositions': None, '--dispositions-commit': held})]
        for reason, change in cases:
            with self.subTest(reason=reason):
                code, out, stderr = self.run_tool(out='refused.json', decision=self.decision(), **change)
                self.assertEqual(code, 2)
                self.assertIn(reason, stderr)
                self.assertFalse(out.exists())

    def test_wrong_subjects_and_existing_output_refuse(self):
        cases = [
            ('does not descend', {'--expected-remote-main': self.side}),
            ('peels to', {'--native': self.carrier}),
            ('not a full object name', {'--carrier': self.carrier[:12]}),
            ('wrong kind', {'--dispositions': self.write('other.json', '{"kind": "other"}')}),
            ('wrong kind', {'--dispositions': self.write(
                'first.json', '{"kind": "stdo.successor-dispositions/1", "claims": []}')}),
        ]
        for reason, change in cases:
            with self.subTest(reason=reason):
                code, out, stderr = self.run_tool(**change)
                self.assertEqual(code, 2)
                self.assertIn(reason, stderr)
                self.assertFalse(out.exists())
        self.write('record.json', 'kept\n')
        code, out, stderr = self.run_tool(decision=self.decision())
        self.assertEqual((code, out.read_text()), (2, 'kept\n'))
        self.assertIn('output exists', stderr)


if __name__ == '__main__':
    unittest.main(verbosity=2)

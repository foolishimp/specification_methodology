"""Stage C's input and run folders for a stable release, as files in scratch: the release name, the input paths,
the payload of six assets (the seventh, the cohort record, is each run's own output), run-folder isolation and the
command line's refusals before any repository is opened. Nothing here runs checks or publish against a repository or
a remote; every input file is a placeholder that no tool reads as a record."""
import contextlib
import io
import json
import os
import shutil

import support as s

rb = s.load('release_basis')
sc = s.load('stage_c')
PLACEHOLDER = b'{"fixture": "placeholder bytes; not a record"}\n'


def folder(name):
    pub = s.SCRATCH / 'stage' / name
    if pub.exists():
        shutil.rmtree(pub)
    pub.mkdir(parents=True)
    return pub


def stage_folder(name, release='3.3.2', payload=None, **changes):
    pub = folder(name)
    stage = {'kind': sc.KIND, 'release': release, 'repository': 'repo', 'payload': 'payload',
             'dispositions_commit': s.commit('dispositions'), 'dispositions_path': 'releases/3.3.2/DISPOSITIONS.json'}
    for key in sc.FILES:
        stage[key] = f'inputs/{key}.json'
        (pub / 'inputs').mkdir(exist_ok=True)
        (pub / stage[key]).write_bytes(PLACEHOLDER)
    (pub / 'repo').mkdir()
    (pub / 'payload').mkdir()
    selection = s.proposed_selection()
    for name_ in (payload if payload is not None else [a for a in selection['assets'] if 'cohort-release' not in a]):
        (pub / 'payload' / name_).write_bytes(b'fixture payload\n')
    stage.update(changes)
    (pub / 'STAGE_INPUTS.json').write_text(json.dumps(stage))
    return pub


class Inputs(s.GuardedCase):
    def test_a_stable_release_folder(self):
        pub = stage_folder('stable')
        stage, paths, _ = sc.stage_inputs(pub)
        self.assertEqual(stage['release'], '3.3.2')
        self.assertEqual(paths['payload'], pub / 'payload')

    def test_release_names(self):
        for release in ('3.3.2-final', 'v3.3.2', '03.3.2', '3.3', '../3.3.2', '3.3.2/x', None):
            pub = stage_folder('names', release=release)
            with self.subTest(release), self.assertRaises(rb.BasisRefusal):
                sc.stage_inputs(pub)

    def test_input_paths(self):
        for key, value, reason in (('plan', '/private/tmp/plan.json', 'not a relative path'),
                                   ('plan', '../plan.json', 'not a relative path'),
                                   ('decision', 'runs/checks-001/x.json', 'lies in runs/'),
                                   ('qualification', 'inputs/absent.json', 'is not a file'),
                                   ('dispositions_path', '/x.json', 'disposition record'),
                                   ('dispositions_commit', 'HEAD', 'disposition record')):
            pub = stage_folder('paths', **{key: value})
            with self.subTest(key=key, value=value), self.assertRaisesRegex(sc.StageRefusal, reason):
                sc.stage_inputs(pub)
        pub = stage_folder('symlink')
        os.symlink(pub / 'inputs' / 'plan.json', pub / 'inputs' / 'linked.json')
        stage = json.loads((pub / 'STAGE_INPUTS.json').read_text())
        (pub / 'STAGE_INPUTS.json').write_text(json.dumps({**stage, 'plan': 'inputs/linked.json'}))
        with self.assertRaisesRegex(sc.StageRefusal, 'symlink'):
            sc.stage_inputs(pub)


class Payload(s.GuardedCase):
    """input_manifest reads the selection from the carrier (here a read-only table of the proposed selection's
    bytes) and the payload folder."""

    def manifest(self, pub, selection_raw=None):
        raw = selection_raw if selection_raw is not None else s.PROPOSED.read_bytes()
        carrier = s.CARRIER_FIXTURE
        (pub / 'inputs' / 'plan.json').write_text(json.dumps({'carrier': carrier, 'qualified_files': []}))
        table = s.ObjectTable(blobs={f'{carrier}:releases/3.3.2/COHORT_INPUTS.json': raw})
        stage, paths, stage_raw = sc.stage_inputs(pub)
        return sc.input_manifest(pub, stage, paths, stage_raw, table)

    def test_six_payload_assets(self):
        value, identity, _ = self.manifest(stage_folder('payload'))
        self.assertEqual(identity.kind, 'stable')
        payload = sorted(row['path'] for row in value['inputs'] if row['role'] == 'payload')
        self.assertEqual(len(payload), 6)
        self.assertNotIn('payload/cohort-release-v3.3.2.json', payload)
        self.assertEqual(value['release'], '3.3.2')

    def test_the_cohort_record_is_never_an_input(self):
        names = [a for a in s.proposed_selection()['assets']]
        with self.assertRaisesRegex(sc.StageRefusal, 'holds cohort-release-v3.3.2.json'):
            self.manifest(stage_folder('seventh', payload=names))

    def test_other_payloads(self):
        selection = s.proposed_selection()
        six = [a for a in selection['assets'] if 'cohort-release' not in a]
        for name, payload in (('one missing', six[1:]),
                              ('an RC name', six[:-1] + ['stdo-skills-v3.3.2-rc.1.zip']),
                              ('an extra file', six + ['README.md'])):
            with self.subTest(name), self.assertRaisesRegex(sc.StageRefusal, 'not the selected payload'):
                self.manifest(stage_folder('other', payload=payload))

    def test_the_carrier_selects_the_release(self):
        pub = stage_folder('carrier')
        (pub / 'inputs' / 'plan.json').write_text(json.dumps({'carrier': s.CARRIER_FIXTURE, 'qualified_files': []}))
        stage, paths, stage_raw = sc.stage_inputs(pub)
        with self.assertRaisesRegex(rb.BasisRefusal, 'not a file at commit'):
            sc.input_manifest(pub, stage, paths, stage_raw, s.ObjectTable())
        mixed = json.loads(s.PROPOSED.read_bytes())
        mixed.pop('cut_profile')
        with self.assertRaisesRegex(rb.BasisRefusal, 'spelled stable, but the selection names no cut_profile'):
            self.manifest(stage_folder('mixed'), json.dumps(mixed).encode())


class Runs(s.GuardedCase):
    def test_every_run_has_its_own_new_folder(self):
        pub = stage_folder('runs')
        names = [sc.new_run(pub, mode).name for mode in ('checks', 'checks', 'publish', 'checks')]
        self.assertEqual(names, ['checks-001', 'checks-002', 'publish-001', 'checks-003'])
        sc.write(pub / 'runs' / 'checks-001', 'VERDICT.json', {'status': 'fixture'})
        with self.assertRaises(FileExistsError):
            sc.write(pub / 'runs' / 'checks-001', 'VERDICT.json', {'status': 'fixture'})

    def test_publish_names_a_checks_run(self):
        pub = stage_folder('after')
        identity = rb.release_identity(s.proposed_selection(), '3.3.2')
        for after, reason in (('publish-001', 'not a checks run name'), ('../checks-001', 'not a checks run name'),
                              ('checks-1', 'not a checks run name'), ('checks-009', 'does not exist')):
            with self.subTest(after), self.assertRaisesRegex(sc.StageRefusal, reason):
                sc.compare_with_checks(pub, pub / 'runs' / 'publish-001', after, identity)

    def test_the_transaction_arguments_name_the_stable_release(self):
        pub = stage_folder('args')
        identity = rb.release_identity(s.proposed_selection(), '3.3.2')
        stage, paths, _ = sc.stage_inputs(pub)
        args = sc.transaction_args('check', stage, paths, pub / 'runs' / 'checks-001', identity)
        self.assertEqual((args.release, args.result.name, args.carrier, args.native), ('3.3.2', 'CHECK.json', None,
                                                                                         None))


class CommandLine(s.GuardedCase):
    """Refusals the command line makes before it opens a repository or a remote."""

    def main(self, *argv):
        err = io.StringIO()
        with contextlib.redirect_stderr(err), contextlib.redirect_stdout(io.StringIO()):
            code = sc.main(list(argv))
        return code, json.loads(err.getvalue().strip().splitlines()[-1])

    def test_refusals(self):
        empty = folder('cli-empty')
        code, line = self.main('checks', '--pub', str(empty))
        self.assertEqual((code, line['status'], line['published']), (2, 'refused', False))
        self.assertIn('no STAGE_INPUTS.json', line['reason'])
        pub = stage_folder('cli')
        for argv, reason in ((('publish', '--pub', str(pub)), 'needs --after-checks and --confirm-decision'),
                             (('publish', '--pub', str(pub), '--after-checks', 'checks-001'), 'needs --after-checks'),
                             (('checks', '--pub', str(pub), '--after-checks', 'checks-001'), 'takes no --after-checks')):
            with self.subTest(argv):
                code, line = self.main(*argv)
                self.assertEqual((code, line['published'], line['run']), (2, False, None))
                self.assertIn(reason, line['reason'])
        self.assertFalse((pub / 'runs').exists())

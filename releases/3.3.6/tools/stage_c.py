#!/usr/bin/env python3
"""Stage C of a publication: the final records, their checks, and, as a separate act, the publication.

Staged successor of package C's stage_c.py, proposed and unaccepted: the release folder may name a stable-v1
release (<major>.<minor>.<patch>); its identity comes from the carrier's selection as every tool's does, and a
stable run's VERDICT.json carries the release identity. The checks and publish runs share no output path, as in
package C. Nothing here ran a publish run.

Successor of 3.3.1-rc.1's stageC.sh, whose checks-only run wrote the final cohort record and the expected-asset
list into the folders the publish run then wrote again, so the publish run refused on the checks run's own
outputs (T-012 row 9). Here inputs and outputs never share a path:

  <P>/STAGE_INPUTS.json  names every input by a path relative to <P>: the repository clone, the ref plan, the
                         qualification record, the expected remote refs, the publication decision, the native
                         record, the install record, the payload folder (the selected assets but the cohort
                         record) and the disposition record's commit and path. Inputs are only read.
  <P>/runs/<mode>-NNN/   one new folder for each run (checks-001, checks-002, publish-001, ...), created
                         exclusively and never reused; every output is written there and only once (O_EXCL).
                         A refused run keeps its folder with REFUSED.json, as evidence.

  checks   hashes every input (INPUTS.json), copies the payload into its own assets/ and verifies each copy,
           reads the remote listing, writes the final cohort record (cohort_record.py final) into assets/, the
           expected-asset list (expected_assets.py final) and the check with the publication inputs
           (ref_transaction.py check), then hashes the inputs again and requires them unchanged and the remote
           unchanged during the run. VERDICT.json says checks-passed and published false. It pushes nothing.
  publish  needs --after-checks <checks-NNN>, a passed checks run whose own files still match its MANIFEST.json,
           and --confirm-decision <SHA-256 of the decision file>. It makes every step of checks again in its own
           folder and refuses unless its INPUTS.json, cohort record, expected-asset list and remote listing are
           byte for byte the checks run's: inputs or remote that changed since the checks run refuse here. Then
           ref_transaction.py publish checks everything once more, from the files, and makes the one atomic push;
           OUTCOME.json and the exit code are its outcome (0 published, 2 refused, 3 rejected, 4 uncertain,
           5 published with a concurrent change).

The repository and the remote are reached through release_git.Repository and release_git.Transport only; the
command line constructs them. Every run ends with MANIFEST.json, the SHA-256 of each file the run wrote.
"""
import argparse
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import re
import shutil
import sys
import types

HERE = Path(__file__).resolve().parent


def _sibling(name):
    """A tool of this folder, loaded once per process and folder, so every tool shares one module and one
    refusal class (python3 -I puts no script folder on sys.path)."""
    key = '_stdo_release_' + hashlib.sha256(str(HERE).encode()).hexdigest()[:16] + '_' + name
    if key not in sys.modules:
        spec = importlib.util.spec_from_file_location(key, HERE / (name + '.py'))
        module = importlib.util.module_from_spec(spec)
        sys.modules[key] = module
        spec.loader.exec_module(module)
    return sys.modules[key]


rb = _sibling('release_basis')
rg = _sibling('release_git')
cr = _sibling('cohort_record')
ea = _sibling('expected_assets')
rt = _sibling('ref_transaction')
KIND = 'stdo.publication-stage-inputs/1'
FILES = ['plan', 'qualification', 'expected_remote', 'decision', 'native_record', 'installs']


class StageRefusal(Exception):
    pass


def require(condition, reason):
    if not condition:
        raise StageRefusal(reason)


def within(pub, relative, what):
    """A path below <P> named relatively, not below <P>/runs, with no symlink on the way."""
    require(isinstance(relative, str) and relative and not relative.startswith('/') and '\\' not in relative
            and all(part not in ('', '.', '..') for part in relative.split('/')),
            f'{what} {relative!r} is not a relative path below the publication folder')
    require(relative.split('/')[0] != 'runs', f'{what} lies in runs/, where only outputs are')
    path = pub / relative
    probe = pub
    for part in relative.split('/'):
        probe = probe / part
        require(not probe.is_symlink(), f'{what} passes through a symlink: {relative}')
    return path


def stage_inputs(pub):
    raw = (pub / 'STAGE_INPUTS.json').read_bytes()
    stage = json.loads(raw)
    require(isinstance(stage, dict) and stage.get('kind') == KIND, f'STAGE_INPUTS.json is not of kind {KIND}')
    rb.release_name(stage.get('release'))
    paths = {key: within(pub, stage.get(key), key) for key in FILES + ['repository', 'payload']}
    for key in FILES:
        require(paths[key].is_file(), f'{key} {stage.get(key)} is not a file')
    require(paths['payload'].is_dir() and paths['repository'].is_dir(), 'the payload or repository folder is missing')
    require(rg.is_object_name(stage.get('dispositions_commit')) and cr.is_repository_path(stage.get('dispositions_path')),
            'STAGE_INPUTS.json names no disposition record by commit and repository path')
    return stage, paths, raw


def input_manifest(pub, stage, paths, stage_raw, repository):
    """Every input by role, path below <P> and SHA-256; the payload as the carrier's selection names it; the plan's
    qualified files by name and SHA-256 (they live outside <P>)."""
    plan = json.loads(paths['plan'].read_bytes())
    require(isinstance(plan, dict) and rg.is_object_name(plan.get('carrier')), 'the ref plan names no carrier')
    selection, selection_raw, identity = rb.committed_selection(repository, plan['carrier'], stage['release'])
    payload_names = [n for n in selection['assets'] if n != identity.cohort]
    present = sorted(p.name for p in paths['payload'].iterdir())
    require(identity.cohort not in present, f'the payload folder holds {identity.cohort}: an output of an earlier '
                                            f'run or stage; runs write their own record')
    require(sorted(payload_names) == present, f'the payload folder holds {present}, not the selected payload '
                                              f'{sorted(payload_names)}')
    rows = [{'role': 'stage-inputs', 'path': 'STAGE_INPUTS.json', 'sha256': rb.sha(stage_raw)}]
    for key in FILES:
        rows.append({'role': key, 'path': stage[key], 'sha256': rb.sha(paths[key].read_bytes())})
    for name in payload_names:
        path = paths['payload'] / name
        require(path.is_file() and not path.is_symlink(), f'payload asset {name} is not a regular file')
        rows.append({'role': 'payload', 'path': f'{stage["payload"]}/{name}', 'sha256': rb.sha(path.read_bytes())})
    for item in plan.get('qualified_files', []):
        path = Path(item['path'])
        require(path.is_file(), f'qualified file {path.name} is missing')
        rows.append({'role': 'qualified-file', 'name': path.name, 'sha256': rb.sha(path.read_bytes())})
    return {'kind': 'stdo.publication-run-inputs/1', 'release': identity.version, 'carrier': plan['carrier'],
            'selection_sha256': rb.sha(selection_raw), 'dispositions_commit': stage['dispositions_commit'],
            'dispositions_path': stage['dispositions_path'], 'inputs': rows}, identity, selection


def new_run(pub, mode):
    runs = pub / 'runs'
    require(not runs.is_symlink(), 'runs/ is a symlink')
    runs.mkdir(exist_ok=True)
    taken = [int(m[1]) for d in runs.iterdir() if (m := re.fullmatch(mode + r'-(\d{3})', d.name))]
    for number in range(max(taken, default=0) + 1, 1000):
        folder = runs / f'{mode}-{number:03d}'
        try:
            os.mkdir(folder)
            return folder
        except FileExistsError:
            continue
    raise StageRefusal(f'no free run number for {mode}')


def run_manifest(folder):
    files = sorted(p for p in folder.rglob('*') if p.is_file() and p.name != 'MANIFEST.json')
    return {'kind': 'stdo.publication-run-manifest/1',
            'files': {p.relative_to(folder).as_posix(): rb.sha(p.read_bytes()) for p in files}}


def write(folder, name, value):
    data = value if isinstance(value, bytes) else rg.dump(value).encode()
    return rb.write_new(folder / name, data)


def transaction_args(mode, stage, paths, run, identity):
    return types.SimpleNamespace(
        mode=mode, release=identity.version, repository=paths['repository'], plan=paths['plan'], carrier=None,
        native=None, qualification=paths['qualification'], assets=run / 'assets',
        expected_assets=run / 'EXPECTED_ASSETS.json', native_record=paths['native_record'],
        installs=paths['installs'], expected_remote=paths['expected_remote'], decision=paths['decision'],
        dispositions_commit=stage['dispositions_commit'], dispositions_path=stage['dispositions_path'],
        result=run / ('CHECK.json' if mode == 'check' else 'PUBLISH.json'))


def checks(pub, run, repository, transport):
    """The steps both modes make; returns what publish compares."""
    stage, paths, stage_raw = stage_inputs(pub)
    manifest, identity, selection = input_manifest(pub, stage, paths, stage_raw, repository)
    write(run, 'INPUTS.json', manifest)
    (run / 'assets').mkdir()
    for row in manifest['inputs']:
        if row['role'] == 'payload':
            name = Path(row['path']).name
            data = (paths['payload'] / name).read_bytes()
            require(rb.sha(data) == row['sha256'], f'payload asset {name} changed while it was copied')
            write(run / 'assets', name, data)
    listing = transport.listing()
    write(run, 'LISTING.json', dict(sorted(listing.items())))
    inputs = cr.Inputs(identity.version, paths['repository'], paths['native_record'], run / 'assets', paths['installs'],
                       paths['qualification'], paths['plan'], None, stage['dispositions_commit'],
                       stage['dispositions_path'], paths['expected_remote'], paths['decision'])
    record = cr.final_bytes(inputs, repository)
    write(run / 'assets', identity.cohort, record)
    rows = ea.derive(selection, identity, run / 'assets', True)
    write(run, 'EXPECTED_ASSETS.json', ea.listing(identity, rows, True))
    rt.run(transaction_args('check', stage, paths, run, identity), repository, transport)
    again = input_manifest(pub, *stage_inputs(pub), repository)[0]
    require(again == manifest, 'an input changed during the run')
    require(transport.listing() == listing, 'the remote changed during the run')
    return stage, paths, identity, manifest


def compare_with_checks(pub, run, after_checks, identity):
    require(re.fullmatch(r'checks-\d{3}', str(after_checks)) is not None,
            f'--after-checks {after_checks!r} is not a checks run name (checks-NNN)')
    earlier = pub / 'runs' / after_checks
    require(earlier.is_dir() and not earlier.is_symlink(), f'checks run {after_checks} does not exist')
    require((earlier / 'MANIFEST.json').is_file() and (earlier / 'VERDICT.json').is_file(),
            f'checks run {after_checks} did not finish')
    recorded = json.loads((earlier / 'MANIFEST.json').read_bytes())
    require(recorded == run_manifest(earlier), f'checks run {after_checks} was changed after it finished')
    verdict = json.loads((earlier / 'VERDICT.json').read_bytes())
    require(verdict.get('status') == 'checks-passed', f'checks run {after_checks} did not pass')
    for name in ['INPUTS.json', 'EXPECTED_ASSETS.json', 'LISTING.json', f'assets/{identity.cohort}']:
        require((earlier / name).read_bytes() == (run / name).read_bytes(),
                f'{name} differs from checks run {after_checks}: the inputs or the remote changed since; run checks '
                f'again')
    return verdict


def main(argv=None, repository=None, transport=None):
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument('mode', choices=['checks', 'publish'])
    p.add_argument('--pub', type=Path, required=True, help='the publication folder, which holds STAGE_INPUTS.json')
    p.add_argument('--after-checks', help='publish: the passed checks run (checks-NNN) of the same inputs')
    p.add_argument('--confirm-decision', help='publish: the SHA-256 of the publication decision file')
    args = p.parse_args(argv)
    pub = args.pub.resolve()
    run = None
    try:
        require((pub / 'STAGE_INPUTS.json').is_file(), 'the publication folder holds no STAGE_INPUTS.json')
        if args.mode == 'publish':
            require(args.after_checks and args.confirm_decision, 'publish needs --after-checks and --confirm-decision')
        else:
            require(args.after_checks is None and args.confirm_decision is None,
                    'checks takes no --after-checks or --confirm-decision')
        stage, paths, _ = stage_inputs(pub)
        repository = repository or rg.Repository(paths['repository'])
        transport = transport or rg.Transport(paths['repository'])
        run = new_run(pub, args.mode)
        stage, paths, identity, manifest = checks(pub, run, repository, transport)
        if args.mode == 'checks':
            binding = {} if identity.record_binding() is None else {'release_identity': identity.record_binding()}
            write(run, 'VERDICT.json', {'status': 'checks-passed', 'published': False, 'release': identity.version,
                                        **binding,
                                        'inputs_sha256': rb.sha((run / 'INPUTS.json').read_bytes()),
                                        'record_sha256': rb.sha((run / 'assets' / identity.cohort).read_bytes()),
                                        'expected_assets_sha256': rb.sha((run / 'EXPECTED_ASSETS.json').read_bytes()),
                                        'listing_sha256': rb.sha((run / 'LISTING.json').read_bytes())})
            write(run, 'MANIFEST.json', run_manifest(run))
            print(json.dumps({'status': 'checks-passed', 'published': False, 'run': run.name}))
            return 0
        compare_with_checks(pub, run, args.after_checks, identity)
        require(rb.sha(paths['decision'].read_bytes()) == args.confirm_decision,
                '--confirm-decision is not the SHA-256 of the publication decision file')
    except (StageRefusal, rb.BasisRefusal, rg.GitRefusal, rt.Refused, OSError, ValueError, KeyError) as error:
        reason = f'{type(error).__name__}: {error}' if isinstance(error, (OSError, KeyError)) else str(error)
        if run is not None:
            try:
                write(run, 'REFUSED.json', {'status': 'refused', 'published': False, 'reason': reason})
                write(run, 'MANIFEST.json', run_manifest(run))
            except OSError:
                pass
        print(json.dumps({'status': 'refused', 'published': False, 'run': run.name if run else None,
                          'reason': reason}), file=sys.stderr)
        return rt.REFUSED
    try:
        code, summary = rt.run(transaction_args('publish', stage, paths, run, identity), repository, transport)
    except (rt.Refused, rb.BasisRefusal, rg.GitRefusal, OSError, ValueError, KeyError) as error:
        code, summary = rt.REFUSED, {'status': 'refused', 'published': False, 'reason': str(error)}
    write(run, 'OUTCOME.json', {**summary, 'exit': code, 'run': run.name})
    write(run, 'MANIFEST.json', run_manifest(run))
    print(json.dumps({**summary, 'run': run.name}), file=sys.stdout if code == 0 else sys.stderr)
    return code


if __name__ == '__main__':
    sys.exit(main())

#!/usr/bin/env python3
"""Assemble a locked manager runtime, conserving predecessor dependency bytes and adding recorded wheels.

The predecessor is the committed runtime inventory directory named by this
release's COHORT_INPUTS.json (WHEELS.json, wheels/ and
constraints-python313.txt); the additions are the committed directory that
records each third-party wheel this release adds (ADDED.json and wheels/),
here markdown-it-py and mdurl, which the reference check reads Markdown
with. Every predecessor wheel keeps its bytes; each added wheel must equal
its record; only the owned manager is rebuilt. The bundle's constraints are
the predecessor's with one exact pin per added wheel, and its
THIRD_PARTY_NOTICES.md lists every third-party wheel with its licence, read
from the wheel's own metadata.

Staged successor of releases/3.3.1-rc.1/tools/runtime_bundle.py, proposed and unaccepted: the release is the
folder this tool lies in (releases/<version>/) and its identity release_basis.release_identity of that folder's
COHORT_INPUTS.json; the version, the manager's distribution version (3.3.2 for a stable 3.3.2, no rc segment) and
the README's list of added wheels come from it and from ADDED.json, never from a constant here.
"""
import argparse
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import sys
import zipfile
from email.parser import BytesParser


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


def release_identity():
    folder = Path(__file__).resolve().parents[1]
    selection = json.loads((folder / 'COHORT_INPUTS.json').read_bytes())
    return selection, rb.release_identity(selection, rb.release_name(folder.name))


def digest(data):
    return hashlib.sha256(data).hexdigest()


def metadata(data, name):
    with zipfile.ZipFile(io.BytesIO(data)) as wheel:
        found = [p for p in wheel.namelist() if p.endswith('.dist-info/METADATA')]
        if len(found) != 1:
            raise ValueError('Ambiguous wheel metadata: ' + name)
        licences = sorted(p for p in wheel.namelist()
                          if '.dist-info/' in p and ('/licenses/' in p or p.rsplit('/', 1)[-1].upper().startswith(('LICENSE', 'LICENCE', 'COPYING', 'NOTICE'))))
        return BytesParser().parsebytes(wheel.read(found[0])), licences


def licence_of(info):
    expression = info.get('License-Expression')
    if expression:
        return expression.strip()
    classifiers = [c.split('::')[-1].strip() for c in info.get_all('Classifier') or [] if c.startswith('License ::')]
    if classifiers:
        return ', '.join(classifiers)
    field = (info.get('License') or '').strip()
    return field.splitlines()[0] if field else 'not stated in the metadata'


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('--predecessor-dir', type=Path, required=True)
    parser.add_argument('--additions-dir', type=Path, required=True)
    parser.add_argument('--wheel', type=Path, required=True)
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args()
    selection, identity = release_identity()
    VERSION, DISTRIBUTION = identity.version, identity.distribution
    args.out.mkdir(parents=True, exist_ok=False)
    source = args.predecessor_dir
    content = {}
    old_inventory = json.loads((source / 'WHEELS.json').read_bytes())
    old_by_hash = {row['sha256']: row for row in old_inventory['members']}
    for row in old_inventory['members']:
        name = row['path']
        if not (name.startswith('wheels/') and name.endswith('.whl')):
            raise ValueError('Unexpected predecessor member: ' + name)
        if name.startswith('wheels/stdo_toolchain-'):
            continue
        data = (source / name).read_bytes()
        if digest(data) not in old_by_hash or old_by_hash[digest(data)]['path'] != name:
            raise ValueError('Unrecorded predecessor dependency: ' + name)
        content[name] = data
    on_disk = {p.relative_to(source).as_posix() for p in (source / 'wheels').glob('*.whl')}
    if on_disk != {row['path'] for row in old_inventory['members']}:
        raise ValueError('Predecessor wheel directory differs from its inventory')
    added_raw = (args.additions_dir / 'ADDED.json').read_bytes()
    added = json.loads(added_raw)['members']
    if {p.relative_to(args.additions_dir).as_posix() for p in (args.additions_dir / 'wheels').glob('*.whl')} != {
            row['path'] for row in added}:
        raise ValueError('Additions wheel directory differs from its record')
    pins = []
    for row in added:
        data = (args.additions_dir / row['path']).read_bytes()
        if digest(data) != row['sha256'] or len(data) != row['bytes']:
            raise ValueError('Added wheel differs from its record: ' + row['path'])
        if row['path'] in content:
            raise ValueError('Added wheel already in the predecessor: ' + row['path'])
        info, _ = metadata(data, row['path'])
        if (info['Name'], info['Version']) != (row['name'], row['version']):
            raise ValueError('Added wheel metadata differs from its record: ' + row['path'])
        content[row['path']] = data
        pins.append(f"{row['name']}=={row['version']}")
    predecessor_constraints = (source / 'constraints-python313.txt').read_bytes()
    lines = predecessor_constraints.decode().splitlines() + pins
    content['constraints-python313.txt'] = (
        '\n'.join(sorted(lines, key=lambda line: line.split('==')[0].lower())) + '\n').encode()
    content['wheels/' + args.wheel.name] = args.wheel.read_bytes()
    rows = []
    notices = []
    for name, data in sorted(content.items()):
        if not name.endswith('.whl'):
            continue
        info, licences = metadata(data, name)
        rows.append({'name': info['Name'], 'version': info['Version'], 'path': name,
                     'bytes': len(data), 'sha256': digest(data)})
        if info['Name'] != 'stdo-toolchain':
            notices.append((info['Name'], info['Version'], name, licence_of(info), licences))
    if len(rows) != len(old_inventory['members']) + len(added):
        raise ValueError('Dependency membership changed beyond the recorded additions')
    manager = next(row for row in rows if row['name'] == 'stdo-toolchain')
    if manager['version'] != DISTRIBUTION:
        raise ValueError('Wrong manager version')
    inventory = {'kind': 'stdo.manager-runtime-artifacts/1', 'version': VERSION,
                 'python_distribution_version': DISTRIBUTION, 'platform': 'macOS arm64',
                 'python': 'CPython3.13', 'members': rows,
                 'dependency_provenance': {'predecessor_inventory_sha256': digest((source / 'WHEELS.json').read_bytes()),
                     'predecessor_constraints_sha256': digest(predecessor_constraints),
                     'additions_record_sha256': digest(added_raw),
                     'added': [row['path'] for row in added],
                     'policy': 'Every third-party wheel is byte-identical to an inventoried predecessor wheel or to '
                               'a recorded addition; only the owned manager is rebuilt.'}}
    content['WHEELS.json'] = (json.dumps(inventory, indent=2) + '\n').encode()
    content['requirements-macos-arm64-cp313.txt'] = ''.join(
        f"{row['name']}=={row['version']} --hash=sha256:{row['sha256']}\n" for row in rows).encode()
    content['THIRD_PARTY_NOTICES.md'] = (
        f'# Third-party notices of the STDO manager {VERSION} offline runtime\n\n'
        'Each third-party wheel this runtime bundles is listed with its version, its licence as its own metadata '
        'states it, and the licence files the wheel carries, which hold the licence text and copyright notice. '
        'The wheels are unmodified.\n\n'
        '| Package | Version | Licence | Licence files in the wheel |\n|---|---|---|---|\n'
        + ''.join(f"| {name} | {version} | {licence} | {', '.join(f'`{f}`' for f in files) or 'none'} |\n"
                  for name, version, _, licence, files in notices)).encode()
    additions = ' and '.join(f"{row['name']} {row['version']}" for row in added) or 'none'
    reason = (selection.get('runtime_additions') or {}).get('reason')
    content['README.md'] = f'''# STDO manager {VERSION} offline runtime

This bundle selects CPython 3.13 on macOS arm64. Third-party wheels retain their
exact predecessor bytes, and {len(added)} are added, each equal to its record:
{additions}{f" ({reason})" if reason else ""}. The manager is rebuilt as {DISTRIBUTION} (PEP 440). THIRD_PARTY_NOTICES.md
lists each third-party package with its licence.
From this extracted directory, use a new environment:

```sh
python3.13 -m venv /absolute/new/manager
/absolute/new/manager/bin/python -m pip install --no-index --find-links wheels --require-hashes --no-deps -r requirements-macos-arm64-cp313.txt
/absolute/new/manager/bin/python -m pip check
```

Use the release's native manifest with the manager's install and verify commands.
The release also ships one archive each for Purpose Context and STDO Skills;
its cohort record binds them to the cut. Installing a release does not adopt it
for existing Products. Other Python/platform selections need their own artifact and runtime
verification.
'''.encode()
    for name, data in content.items():
        target = args.out / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    archive = args.out.parent / f'stdo-manager-runtime-v{VERSION}-macos-arm64-cp313.zip'
    if archive.exists():
        raise FileExistsError(archive)
    with zipfile.ZipFile(archive, 'x', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as bundle:
        for name, data in sorted(content.items()):
            entry = zipfile.ZipInfo(name, (2026, 11, 29, 0, 0, 0))
            entry.external_attr = 0o100644 << 16
            entry.compress_type = zipfile.ZIP_DEFLATED
            bundle.writestr(entry, data)
    print(json.dumps({'archive': str(archive), 'sha256': digest(archive.read_bytes()),
                      'bytes': archive.stat().st_size, 'wheels': len(rows),
                      'third_party_wheels_conserved': len(rows) - 1 - len(added),
                      'third_party_wheels_added': len(added)}))


if __name__ == '__main__':
    main()

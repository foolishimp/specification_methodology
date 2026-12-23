#!/usr/bin/env python3
"""Write one companion Product's release archive, deterministically, from its packaged distribution.

Staged successor of releases/3.3.1-rc.1/tools/companion_archive.py, proposed and unaccepted: the release is the
folder of --inputs (releases/<version>/COHORT_INPUTS.json) and its identity release_basis.release_identity; the
version and the native URI come from it, never from a constant here. A stable-v1 identity reads the same way.

usage: companion_archive.py --inputs releases/<version>/COHORT_INPUTS.json --namespace purpose_context
           --distribution <dir>/purpose_context --native-manifest-sha256 <digest> --out <dir>/<asset>

COHORT_INPUTS.json names each companion's asset and archive root. The distribution is the directory its own
packager wrote: Purpose Context's scripts/package_release.py or STDO Skills' scripts/package.py. Before anything
is written, the distribution's files must be exactly its own inventory plus the inventory file itself
(Purpose Context: PUBLIC_MANIFEST.json; STDO Skills: INVENTORY.json), each with the SHA-256 the inventory
lists, and the inventory must name this release and the given native manifest. A symlink, an unsafe or
excluded path, an unlisted file, a missing file or changed bytes refuses. The archive holds exactly those
files under the archive root, in sorted order, each with a fixed timestamp, mode 0644 and DEFLATE level 9,
so equal distributions give equal archive bytes. The output must not exist.

RELEASE.md, Two-commit construction: the companions' archives are packaged from the carrier commit. The cohort
record binds each archive by bytes and digest; this tool does not publish or qualify anything.
"""
import argparse
import hashlib
import importlib.util
import json
from pathlib import Path, PurePosixPath
import sys
import zipfile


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
INVENTORY = {'purpose_context': 'PUBLIC_MANIFEST.json', 'stdo_skills': 'INVENTORY.json'}
EXCLUDED = {'__pycache__', '.DS_Store', '.ai-workspace', '.git', '.venv', '.lake'}
STAMP = (2026, 12, 1, 0, 0, 0)


class Refusal(Exception):
    pass


def require(condition, reason):
    if not condition:
        raise Refusal(reason)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def companion(inputs, namespace, identity):
    require(inputs.get('version') == identity.version, f'cohort inputs are for {inputs.get("version")!r}, not '
                                                       f'{identity.version}')
    rows = [p for p in inputs.get('products', []) if p.get('namespace') == namespace]
    require(len(rows) == 1 and rows[0].get('asset') and rows[0].get('archive_root'),
            f'cohort inputs select no companion archive for {namespace!r}')
    require(namespace in INVENTORY, f'no inventory rule for {namespace!r}')
    row = rows[0]
    require(row['archive_root'] == namespace + '/', f'archive root {row["archive_root"]!r} is not {namespace}/')
    return row


def distribution_files(root):
    found = {}
    for path in sorted(root.rglob('*')):
        relative = path.relative_to(root).as_posix()
        require(not path.is_symlink(), f'distribution symlink: {relative}')
        if path.is_dir():
            continue
        require(path.is_file(), f'not a regular file: {relative}')
        parts = PurePosixPath(relative).parts
        require(not any(part in EXCLUDED for part in parts) and '..' not in parts, f'excluded path: {relative}')
        found[relative] = path.read_bytes()
    return found


def checked_members(namespace, root, native_manifest_sha256, identity):
    """The distribution's files, each matched to its inventory row, or a Refusal."""
    release_identity = identity
    require(root.is_dir() and not root.is_symlink(), f'distribution {root} is not a directory')
    files = distribution_files(root)
    identity = INVENTORY[namespace]
    require(identity in files, f'distribution has no {identity}')
    inventory = json.loads(files[identity])
    release = inventory.get('release') or {}
    require(release.get('version') == release_identity.version, f'{identity} names release '
                                                                 f'{release.get("version")!r}')
    require(release.get('native_method') == {'uri': release_identity.uri, 'manifest_sha256': native_manifest_sha256},
            f'{identity} binds another native method: {release.get("native_method")!r}')
    listed = {}
    for row in inventory.get('files', []):
        require(isinstance(row, dict) and isinstance(row.get('path'), str) and row['path'] not in listed,
                f'{identity} has a malformed or duplicate row: {row!r}')
        listed[row['path']] = row
    require(identity not in listed, f'{identity} lists itself')
    unlisted = sorted(set(files) - set(listed) - {identity})
    missing = sorted(set(listed) - set(files))
    require(not unlisted, f'files not in {identity}: {unlisted[:5]}')
    require(not missing, f'files in {identity} but absent: {missing[:5]}')
    for path, row in listed.items():
        require(sha(files[path]) == row.get('sha256') and len(files[path]) == row.get('bytes', len(files[path])),
                f'{path} differs from {identity}')
    return files, identity


def write_archive(out, archive_root, files):
    with zipfile.ZipFile(out, 'x', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for path in sorted(files):
            entry = zipfile.ZipInfo(archive_root + path, STAMP)
            entry.external_attr = 0o100644 << 16
            entry.create_system = 3
            entry.compress_type = zipfile.ZIP_DEFLATED
            archive.writestr(entry, files[path], compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('--inputs', type=Path, required=True)
    parser.add_argument('--namespace', required=True)
    parser.add_argument('--distribution', type=Path, required=True)
    parser.add_argument('--native-manifest-sha256', required=True)
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args(argv)
    try:
        inputs = json.loads(args.inputs.read_text())
        release_identity = rb.release_identity(inputs, rb.release_name(args.inputs.resolve().parent.name))
        row = companion(inputs, args.namespace, release_identity)
        require(args.out.name == row['asset'], f'output is named {args.out.name}, not {row["asset"]}')
        require(not args.out.exists() and not args.out.is_symlink(), f'output exists: {args.out}')
        require(args.distribution.name == args.namespace, f'distribution directory is not named {args.namespace}')
        files, identity = checked_members(args.namespace, args.distribution, args.native_manifest_sha256,
                                          release_identity)
        write_archive(args.out, row['archive_root'], files)
    except (Refusal, rb.BasisRefusal, OSError, ValueError) as error:
        print(json.dumps({'status': 'refused', 'reason': str(error)}), file=sys.stderr)
        return 2
    data = args.out.read_bytes()
    print(json.dumps({'status': 'written', 'asset': row['asset'], 'archive_root': row['archive_root'],
                      'bytes': len(data), 'sha256': sha(data), 'members': len(files),
                      'inventory': identity, 'inventory_sha256': sha(files[identity])}))
    return 0


if __name__ == '__main__':
    sys.exit(main())

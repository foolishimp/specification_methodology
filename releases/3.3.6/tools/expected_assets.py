#!/usr/bin/env python3
"""Derive the expected public asset list of a release from the selected assets on disk.

Staged successor of package C's expected_assets.py, proposed and unaccepted: the asset names come from the
discriminated release identity (release_basis), so a stable release lists stdo-v<major>.<minor>.<patch>-manifest.json
and the rest of its selection the same way; the final cohort record must carry the identity's release binding.

Successor of releases/3.3.1-rc.1/tools/expected_assets.py, for any release folder. The asset names are those
that releases/<version>/COHORT_INPUTS.json selects as the carrier commits it (`--carrier`), in that order; never
a working-tree copy. One row per asset with its bytes and SHA-256, read from --assets. Nothing is written by hand.

  draft  an asset not yet built (a companion archive, or the cohort record) gets bytes and SHA-256 null and names
         what binds it.
  final  every selected asset must be present. The cohort record must be the final record of this version (it
         names `native_cut` and a publication contract), and its own asset rows must equal the rows this tool
         derives for the other assets, so the list and the record bind the same bytes.

A refusal prints `refused: <reason>` and exits 2 without writing; the output must not exist.
"""
from pathlib import Path
import argparse
import hashlib
import importlib.util
import json
import sys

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
KIND = 'stdo.expected-public-assets/1'
Refusal = rb.BasisRefusal
require = rb.require
sha = rb.sha


def derive(selection, identity, assets_dir, final):
    """The expected asset rows, in the selection's order, or a Refusal."""
    names = selection.get('assets')
    require(isinstance(names, list) and names and len(set(names)) == len(names),
            'the cohort inputs select no assets or repeat one')
    require(identity.cohort in names, f'the cohort inputs do not select {identity.cohort}')
    companions = {p['asset'] for p in selection.get('products', [])[1:]}
    rows = []
    for name in names:
        path = Path(assets_dir) / name
        if path.is_file() and not path.is_symlink():
            data = path.read_bytes()
            rows.append({'name': name, 'bytes': len(data), 'sha256': sha(data)})
            continue
        require(not final, f'selected asset {name} is missing from the asset directory')
        bound_by = ('cohort_record.py final, after the publication decision' if name == identity.cohort
                    else 'its packaging on the exact installed cut' if name in companions else None)
        require(bound_by is not None, f'selected asset {name} is missing; only a companion archive or the cohort '
                                      f'record may be pending in the draft')
        rows.append({'name': name, 'bytes': None, 'sha256': None, 'bound_by': bound_by})
    if final:
        try:
            record = json.loads((Path(assets_dir) / identity.cohort).read_bytes())
        except ValueError:
            raise Refusal(f'{identity.cohort} is not JSON')
        require(isinstance(record, dict) and record.get('kind') == 'stdo.release-cohort/1'
                and record.get('version') == identity.version, f'{identity.cohort} is not a cohort record of '
                                                               f'{identity.version}')
        contract = record.get('publication_contract')
        require('native_cut' in record and isinstance(contract, dict) and contract.get('published') is not False,
                f'{identity.cohort} is a draft cohort record, not the final record')
        identity.check_binding(record, identity.cohort)
        own = [r for r in rows if r['name'] != identity.cohort]
        bound = [{k: a.get(k) for k in ('name', 'bytes', 'sha256')} for a in record.get('assets', [])
                 if isinstance(a, dict)]
        require(bound == own, f'{identity.cohort} binds other asset bytes than the files in the asset directory')
    return rows


def listing(identity, rows, final):
    return {'kind': KIND, 'version': identity.version,
            'standing': ('final: every asset bound by bytes and digest; the cohort record binds the same bytes'
                         if final else 'draft; a pending asset is bound by name only until it is built'),
            'derived_by': f'releases/{identity.version}/tools/expected_assets.py {"final" if final else "draft"}',
            'assets': rows}


def main(argv=None, repository=None):
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument('mode', choices=['draft', 'final'])
    p.add_argument('--release', required=True)
    p.add_argument('--repository', type=Path, required=True)
    p.add_argument('--carrier', required=True, help='the commit whose releases/<version>/COHORT_INPUTS.json selects')
    p.add_argument('--assets', type=Path, required=True)
    p.add_argument('--out', type=Path, required=True)
    args = p.parse_args(argv)
    try:
        require(not args.out.exists() and not args.out.is_symlink(), f'{args.out.name} exists')
        repository = repository or rg.Repository(args.repository)
        selection, _, identity = rb.committed_selection(repository, args.carrier, args.release)
        final = args.mode == 'final'
        rows = derive(selection, identity, args.assets, final)
        data = rg.dump(listing(identity, rows, final)).encode()
        digest = rb.write_new(args.out, data)
    except (Refusal, rg.GitRefusal, FileExistsError) as refusal:
        print(f'refused: {refusal}')
        return 2
    print(json.dumps({'mode': args.mode, 'out': args.out.name, 'sha256': digest, 'assets': len(rows),
                      'pending': sum(1 for r in rows if r['sha256'] is None)}))
    return 0


if __name__ == '__main__':
    sys.exit(main())

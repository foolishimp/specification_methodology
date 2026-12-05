#!/usr/bin/env python3
"""Derive the expected public asset list of 3.3.0-rc.24 from the selected assets on disk.

Reads the asset names that releases/3.3.0-rc.24/COHORT_INPUTS.json selects, in that order, and writes one row
per asset with its bytes and SHA-256, read from --assets. Nothing in the list is written by hand.

  draft  an asset not yet built (a companion archive, which is packaged on the exact installed cut, or the
         cohort record, which only the final mode of cohort_record.py writes) gets bytes and SHA-256 null
         and names what binds it.
  final  every selected asset must be present. The cohort record must be the final record of this version
         (it names `native_cut` and a publication contract), and its own asset rows must equal the rows this
         tool derives for the other assets, so the list and the record bind the same bytes.

The publication readback (public_readback.py) compares the public release against the final list.
A refusal prints `refused: <reason>` and exits 2 without writing.
"""
from pathlib import Path
import argparse, hashlib, json, sys

VERSION = '3.3.0-rc.24'
COHORT = f'cohort-release-v{VERSION}.json'


class Refusal(Exception):
    pass


def require(condition, reason):
    if not condition:
        raise Refusal(reason)


def sha(data): return hashlib.sha256(data).hexdigest()


def derive(selection, assets_dir, final):
    """The expected asset rows, in the selection's order, or a Refusal."""
    require(selection.get('version') == VERSION, 'the cohort inputs select another version')
    names = selection.get('assets')
    require(isinstance(names, list) and names and len(set(names)) == len(names),
            'the cohort inputs select no assets or repeat one')
    require(COHORT in names, f'the cohort inputs do not select {COHORT}')
    companions = {p['asset'] for p in selection.get('products', [])[1:]}
    rows = []
    for name in names:
        path = Path(assets_dir) / name
        if path.is_file():
            data = path.read_bytes()
            rows.append({'name': name, 'bytes': len(data), 'sha256': sha(data)})
            continue
        require(not final, f'selected asset {name} is missing from {assets_dir}')
        bound_by = ('tools/cohort_record.py final, after the Product owner\'s publication decision'
                    if name == COHORT else 'its packaging on the exact installed cut' if name in companions
                    else None)
        require(bound_by is not None, f'selected asset {name} is missing from {assets_dir}; only a companion '
                                      f'archive or the cohort record may be pending in the draft')
        rows.append({'name': name, 'bytes': None, 'sha256': None, 'bound_by': bound_by})
    if final:
        record = json.loads((Path(assets_dir) / COHORT).read_bytes())
        require(record.get('kind') == 'stdo.release-cohort/1' and record.get('version') == VERSION,
                f'{COHORT} is not a cohort record of {VERSION}')
        require('native_cut' in record and 'publication_contract' in record
                and record.get('publication_contract', {}).get('published') is not False,
                f'{COHORT} is a draft cohort record, not the final record')
        own = [r for r in rows if r['name'] != COHORT]
        bound = [{k: a.get(k) for k in ('name', 'bytes', 'sha256')} for a in record.get('assets', [])]
        require(bound == own, f'{COHORT} binds other asset bytes than the files in {assets_dir}')
    return rows


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument('mode', choices=['draft', 'final'])
    p.add_argument('--root', type=Path, required=True, help='the repository root holding releases/')
    p.add_argument('--assets', type=Path, required=True)
    p.add_argument('--out', type=Path, required=True)
    args = p.parse_args(argv)
    try:
        require(not args.out.exists(), f'{args.out} exists')
        selection = json.loads((args.root / f'releases/{VERSION}/COHORT_INPUTS.json').read_text())
        final = args.mode == 'final'
        rows = derive(selection, args.assets, final)
    except Refusal as refusal:
        print(f'refused: {refusal}')
        return 2
    value = {'kind': 'stdo.expected-public-assets/1', 'version': VERSION,
             'standing': ('final: every asset bound by bytes and digest; the cohort record binds the same bytes'
                          if final else 'draft; a pending asset is bound by name only until it is built'),
             'derived_by': f'releases/{VERSION}/tools/expected_assets.py {args.mode}', 'assets': rows}
    args.out.write_text(json.dumps(value, indent=2) + '\n')
    print(json.dumps({'mode': args.mode, 'out': str(args.out), 'sha256': sha(args.out.read_bytes()),
                      'assets': len(rows), 'pending': sum(1 for r in rows if r['sha256'] is None)}))
    return 0


if __name__ == '__main__':
    sys.exit(main())

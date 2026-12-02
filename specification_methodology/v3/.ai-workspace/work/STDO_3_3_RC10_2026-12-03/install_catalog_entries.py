#!/usr/bin/env python3
"""Install the catalog entries that build_indexes.py wrote, and set the public manifest's release field.

usage: install_catalog_entries.py --product PURPOSE_CONTEXT_ROOT --version VERSION
                                  --method-uri URI --method-manifest-sha256 SHA [--check]

build_indexes.py writes `<index id>/CATALOG-ENTRY.json` beside each built index; Purpose Context's design calls it
"the entry a release installs", and no Product tool installs it. This script does what the release constructor
(rebuild_release_indexes.py) does for its own entries: each entry replaces the catalog entry with its id, the
entries stay sorted by id, and PUBLIC_MANIFEST.json's `release` names the version and the native method with the
constructor's standing sentence. It refuses an entry whose method is not the selected one. It leaves the manifest's
files list to rebuild_sdlc_index.py, the script that regenerates it. --check writes nothing and exits 1 when a
file would change.
"""
import argparse
import json
from pathlib import Path

INDEX_IDS = ('stdo-sdlc-workflow', 'stdo-python-pure-refactor')
STANDING = 'Release candidate; publication and qualification are externally recorded.'


def encoded(value) -> bytes:
    return (json.dumps(value, indent=2, sort_keys=True, ensure_ascii=False) + '\n').encode()


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument('--product', type=Path, required=True)
    p.add_argument('--version', required=True)
    p.add_argument('--method-uri', required=True)
    p.add_argument('--method-manifest-sha256', required=True)
    p.add_argument('--check', action='store_true')
    args = p.parse_args()
    method = {'manifest_sha256': args.method_manifest_sha256, 'uri': args.method_uri}
    indexes = args.product / 'skills/stdo-context/indexes'
    catalog_path, manifest_path = indexes / 'CATALOG.json', args.product / 'PUBLIC_MANIFEST.json'
    catalog = json.loads(catalog_path.read_text(encoding='utf-8'))
    new = [json.loads((indexes / ident / 'CATALOG-ENTRY.json').read_text(encoding='utf-8')) for ident in INDEX_IDS]
    for entry, ident in zip(new, INDEX_IDS):
        if entry['id'] != ident or entry['method'] != method:
            print(json.dumps({'status': 'refused', 'reason': f'{ident}: entry id or method differs from the selection'}))
            return 2
    catalog['entries'] = sorted([e for e in catalog['entries'] if e['id'] not in INDEX_IDS] + new, key=lambda e: e['id'])
    public = json.loads(manifest_path.read_text(encoding='utf-8'))
    public['release'] = {'version': args.version, 'native_method': method, 'standing': STANDING}
    bodies = {catalog_path: encoded(catalog), manifest_path: encoded(public)}
    changed = [str(path.relative_to(args.product)) for path, body in bodies.items() if path.read_bytes() != body]
    if not args.check:
        for path, body in bodies.items():
            path.write_bytes(body)
    print(json.dumps({'status': ('stale' if changed else 'current') if args.check else 'installed',
                      'entries': len(catalog['entries']), 'installed': list(INDEX_IDS), 'release': public['release'],
                      'changed_files': changed}, indent=2))
    return 1 if args.check and changed else 0


if __name__ == '__main__':
    raise SystemExit(main())

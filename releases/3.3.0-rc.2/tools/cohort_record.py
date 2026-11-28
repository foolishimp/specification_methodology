#!/usr/bin/env python3
"""Bind the actual 3.3.0-rc.2 native cut, manager assets and private install evidence.

Adapted from the 3.1.0-rc.3 cohort constructor. This cohort ships one Product,
the native method, with its manager assets; it ships no Product archive. The
two companions selected by T-008 decision P4 are recorded as not shipped, each
bound to the recorded refusal of its own packaging procedure. No ref plan,
publication or qualification record exists for this local candidate.
"""
from pathlib import Path
import argparse, hashlib, json, subprocess, zipfile
VERSION = '3.3.0-rc.2'
DISTRIBUTION = '3.3.0rc2'
DEFINITIONS = {'specification_methodology': 'specification_methodology/v3/stdo_3.json'}


def sha(data): return hashlib.sha256(data).hexdigest()
def read(path): return json.loads(Path(path).read_text())


def main():
    p = argparse.ArgumentParser(description=__doc__)
    for name in ['root', 'native', 'assets', 'installs', 'companions', 'out']:
        p.add_argument('--' + name, type=Path, required=True)
    args = p.parse_args()
    root = args.root.resolve()
    if args.out.exists():
        raise FileExistsError(args.out)

    def git(*argv): return subprocess.check_output(['git', '-C', str(root), *argv])

    selection_path = root / f'releases/{VERSION}/COHORT_INPUTS.json'
    selection = read(selection_path)
    native = read(args.native)
    source = native['source_commit']
    assert selection['version'] == native['version'] == VERSION
    assert git('show', source + f':releases/{VERSION}/COHORT_INPUTS.json') == selection_path.read_bytes()

    def committed(rel):
        data = git('show', source + ':' + rel)
        assert data == (root / rel).read_bytes(), rel
        return {'commit': source, 'path': rel, 'sha256': sha(data)}

    manifest_name = f'stdo-v{VERSION}-manifest.json'
    manifest_raw = (args.assets / manifest_name).read_bytes()
    manifest = json.loads(manifest_raw)
    release = manifest['release']
    assert release['commit'] == native['native_commit'] and release['tag_object'] == native['tag_object']
    assert release['cut'] == 'v' + VERSION and release['project_subtree_tree'] == native['subtree_tree']
    manifest_sha = sha(manifest_raw)

    assets = []
    for name in selection['assets']:
        if name.startswith('cohort-release-'):
            continue
        data = (args.assets / name).read_bytes()
        assets.append({'name': name, 'bytes': len(data), 'sha256': sha(data)})
    by_name = {a['name']: a for a in assets}
    wheel_name = f'stdo_toolchain-{DISTRIBUTION}-py3-none-any.whl'
    with zipfile.ZipFile(args.assets / f'stdo-manager-runtime-v{VERSION}-macos-arm64-cp313.zip') as z:
        wheels = json.loads(z.read('WHEELS.json'))
        assert z.read('wheels/' + wheel_name) == (args.assets / wheel_name).read_bytes()
        assert z.read('constraints-python313.txt') == (args.assets / f'stdo-manager-constraints-v{VERSION}-python313.txt').read_bytes()
    manager_row = next(r for r in wheels['members'] if r['name'] == 'stdo-toolchain')
    assert manager_row['sha256'] == by_name[wheel_name]['sha256'] and manager_row['version'] == DISTRIBUTION

    installs = read(args.installs)
    assert len(installs['stores']) == 2 and all(s['verify_valid'] and s['manifest_sha256'] == manifest_sha
                                               for s in installs['stores'])
    for s in installs['stores']:
        assert s['installed_manifest_sha256'] == manifest_sha

    definition = 'specification_methodology/v3/stdo_3.json'
    basis = read(root / definition)['constitution']['stdo']['basis']
    products = [{**selection['products'][0],
                 'source_commit': source,
                 'subtree_tree': native['subtree_tree'],
                 'definition': {**committed(definition), 'construction_basis': basis},
                 'distribution': {'asset': manifest_name, 'manifest_sha256': manifest_sha,
                                  'native_members': native['file_count']}}]

    companion_evidence = read(args.companions)
    not_shipped = []
    for item in selection['companions_not_shipped']:
        evidence = companion_evidence[item['namespace']]
        for row in evidence['records']:
            assert sha(Path(row['path']).read_bytes()) == row['sha256'], row['path']
        not_shipped.append({**item, 'evidence': evidence})

    value = {'kind': 'stdo.release-cohort/1', 'profile': selection['release_profile'], 'version': VERSION,
             'public_version': selection['public_version'], 'repository': selection['repository'],
             'native': release, 'native_manifest_sha256': manifest_sha,
             'native_local_cut': {k: native[k] for k in ['native_commit', 'native_tree', 'tag', 'tag_object',
                                                          'predecessor', 'source_commit', 'source_path',
                                                          'source_tree', 'subtree', 'subtree_tree', 'file_count',
                                                          'inventory_sha256', 'source_record_sha256']},
             'predecessor': {'version': selection['predecessor_cohort'], 'native_commit': selection['native_predecessor'],
                             'source_carrier': selection['source_predecessor']},
             'products': products,
             'companions_not_shipped': not_shipped,
             'dependency_edges': [],
             'manager': {'distribution_version': DISTRIBUTION, 'source': selection['manager_source'],
                         'runtime_inventory': wheels,
                         'build_dependencies': selection['build_dependencies']},
             'assets': assets,
             'asset_digest_policy': 'This asset is excluded from its own digest inventory; the expected-asset list and any later publication metadata bind its final bytes.',
             'refs': [{'ref': 'refs/tags/' + native['tag'], 'object': native['tag_object'], 'peels_to': native['native_commit'],
                       'location': 'local clone only; not in the source repository; not pushed'}],
             'private_installs': installs,
             'qualification': {'status': 'none', 'note': 'Identity and operation evidence only; cold-actor cases, the index case and the independent review are separate.'},
             'publication_contract': {'authority': 'None granted. The owner decides the cut.', 'published': False,
                                      'existing_consumers_adopted': False},
             'limits': ['Finite declared claims only; no whole-method qualification or arbitrary-query coverage.',
                        'No Product archive ships; the companions selected by decision P4 are recorded as not shipped with their packaging refusals.',
                        'Human exact-cut acceptance and consumer adoption remain separate.',
                        'Earlier immutable cuts, index assets, models and judgments retain their original subjects.']}
    args.out.write_text(json.dumps(value, indent=2) + '\n')
    print(json.dumps({'out': str(args.out), 'sha256': sha(args.out.read_bytes()), 'bytes': args.out.stat().st_size,
                      'products': len(products), 'companions_not_shipped': len(not_shipped), 'assets_bound': len(assets)}))


if __name__ == '__main__':
    main()

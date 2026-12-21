#!/usr/bin/env python3
"""Check development routing, purpose bindings and Method frame declarations and links."""
from pathlib import Path
import hashlib
import importlib.util
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]


def check_purposes(product, root, manifest_name, manifest):
    """Match the two current routes to the exact catalog selected by Skills."""
    catalog = manifest['catalog']
    if (ROOT / product['public_manifest'] != root / manifest_name
            or ROOT / product['catalog'] != root / catalog):
        raise ValueError('Purpose Context navigation differs from the selected manifest or catalog')
    pins = [row['sha256'] for row in manifest['files'] if row['path'] == catalog]
    data = (root / catalog).read_bytes()
    if pins != [hashlib.sha256(data).hexdigest()]:
        raise ValueError('Purpose Context catalog is absent from the manifest or has changed')
    native = manifest['release']['native_method']
    entries = json.loads(data)['entries']
    by_id = {entry['id']: entry for entry in entries}
    if len(by_id) != len(entries):
        raise ValueError('Duplicate Purpose Context catalog index')
    selected = {key: row['purpose_id'] for key, row in by_id.items() if row['method'] == native}
    routes = product['purposes']
    if len(selected) != 2 or len(routes) != 2 or {r['index_id'] for r in routes} != set(selected):
        raise ValueError('Expected both current Purpose Context indexes')
    for route in routes:
        ident = route['index_id']
        if (route['purpose_id'] != selected[ident] or route['source_kind'] != 'installed-release'
                or route['indexed_method'] != native):
            raise ValueError('Purpose Context route differs from the selected catalog: ' + ident)


def main():
    inventory = json.loads((ROOT / 'DEVELOPMENT_PRODUCTS.json').read_text())
    failures = []
    expected = {'Specification Methodology', 'Purpose Context', 'STDO Skills'}
    if (inventory.get('kind') != 'stdo.development-product-navigation/1'
            or len(inventory['products']) != len(expected)
            or {p['name'] for p in inventory['products']} != expected):
        failures.append('Expected the explicit three-Product development navigation')
    retired_roots = {'a_c', 'axiom_indexer', 'stdo_representation'}
    for retired in sorted(retired_roots):
        path = ROOT / retired
        if path.exists() or path.is_symlink():
            failures.append('Retired Product at workspace root: ' + retired)
        if any(retired in Path(route).parts for p in inventory['products']
               for route in p['roots'] + p['definitions']):
            failures.append('Retired Product in development navigation: ' + retired)
    for product in inventory['products']:
        # A public manifest's identity is bound once, by the Skills dependency pin checked below;
        # navigation names the manifest's path and never copies its digest.
        if 'public_manifest_sha256' in product:
            failures.append('Navigation copies a public manifest digest: ' + product['name'])
        if 'public_manifest' in product and not (ROOT / product['public_manifest']).is_file():
            failures.append('Missing navigation public manifest: ' + product['name'])
        for root in product['roots']:
            if not (ROOT / root / 'README.md').is_file():
                failures.append('Missing Product source root: ' + root)
        for definition in product['definitions']:
            try:
                value = json.loads((ROOT / definition).read_text())
                for edge in value.get('composition', []):
                    if retired_roots.intersection(Path(edge.get('product_definition', '')).parts):
                        failures.append('Retired Product in composition: ' + definition)
                if value['kind'] != 'stdo.product-definition':
                    failures.append('Invalid Product Definition: ' + definition)
            except (OSError, ValueError, KeyError):
                failures.append('Missing or malformed Product Definition: ' + definition)
    adapter = ROOT / 'stdo_skills/skills/stdo-context'
    for host in ['.agents', '.claude']:
        selected = ROOT / host / 'skills/stdo-context'
        if not selected.is_symlink() or selected.resolve() != adapter:
            failures.append('Incorrect root Skills discovery route: ' + host)
        for retired in ['stdo-representation', 'axiomatize-corpus', 'stdo-project']:
            p = ROOT / host / 'skills' / retired
            if p.exists() or p.is_symlink():
                failures.append('Retired root route remains: ' + str(p.relative_to(ROOT)))
    for retired in ['stdo_skills/skills/stdo-context/scripts/context.py',
                    'stdo_skills/skills/stdo-context/scripts/covering_index.py',
                    'stdo_skills/scripts/package_305.py',
                    'specification_methodology/v3/build_tenants/common-tools',
                    'scripts/check_stack_release.py']:
        if (ROOT / retired).exists():
            failures.append('Retired active implementation remains: ' + retired)
    method = json.loads((ROOT / 'specification_methodology/v3/stdo_3.json').read_text())
    if any('common-tools' in p for tenant in method['how']['build_tenants'] for p in tenant.get('implementation', [])):
        failures.append('Method still registers the retired constructor family')
    # Each route and bind of each frame declaration resolves and its recorded digest and size match the owner;
    # every relative link and anchor of the release tree resolves inside it, and no path lies under research/.
    frame_tools = ROOT / 'specification_methodology/v3/.ai-workspace/common-build/frame-tools'
    for tool in ['check_frames.py', 'check_links.py']:
        run = subprocess.run([sys.executable, '-I', '-B', str(frame_tools / tool)], capture_output=True, text=True)
        if run.returncode != 0:
            failures += [tool + ': ' + line for line in run.stdout.splitlines() if line.startswith('fail: ')] \
                or [tool + ' exited ' + str(run.returncode)]
    spec = importlib.util.spec_from_file_location('skills_binding', adapter / 'scripts/provider.py')
    module = importlib.util.module_from_spec(spec); spec.loader.exec_module(module)
    try:
        path, value = module.configuration()
        if 'visual' in value['components']:
            failures.append('Retired visual component remains in Skills')
        name = 'purpose_context'
        root, manifest = module.component(value, name, path)
        product, = [p for p in inventory['products'] if p['name'] == 'Purpose Context']
        check_purposes(product, root, value['components'][name]['manifest'], manifest)
        components = {name: {'product_definition_id': manifest['product_definition_id'],
                             'manifest_sha256': value['components'][name]['manifest_sha256']}}
    except (OSError, ValueError, KeyError, TypeError) as exc:
        failures.append(str(exc)); components = {}
    print(json.dumps({'status': 'checked' if not failures else 'refused',
                      'scope': 'finite current source routing, catalog selections, public dependency identity, '
                               'Method frame declarations and release links only',
                      'products': len(inventory['products']), 'components': components,
                      'failures': failures,
                      'limits': ['No semantic completeness', 'No native host pickup', 'No release qualification']}, indent=2))
    return 1 if failures else 0


if __name__ == '__main__':
    raise SystemExit(main())

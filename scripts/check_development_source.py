#!/usr/bin/env python3
"""Check current Product routing, exact public bindings, and the method's frame declarations and links;
not release qualification."""
from pathlib import Path
import importlib.util
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]


def main():
    inventory = json.loads((ROOT / 'DEVELOPMENT_PRODUCTS.json').read_text())
    failures = []
    if inventory.get('kind') != 'stdo.development-product-navigation/1' or len(inventory['products']) != 6:
        failures.append('Expected the explicit six-Product development navigation')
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
                if value['kind'] != 'stdo.product-definition':
                    failures.append('Invalid Product Definition: ' + definition)
            except (OSError, ValueError, KeyError):
                failures.append('Missing or malformed Product Definition: ' + definition)
    adapter = ROOT / 'stdo_skills/skills/stdo-context'
    for host in ['.agents', '.claude']:
        selected = ROOT / host / 'skills/stdo-context'
        if not selected.is_symlink() or selected.resolve() != adapter:
            failures.append('Incorrect root Skills discovery route: ' + host)
        for retired in ['stdo-representation', 'axiomatize-corpus']:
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
        components = {}
        for name in ['purpose_context', 'visual']:
            root, manifest = module.component(value, name, path)
            components[name] = {'product_definition_id': manifest['product_definition_id'],
                                'manifest_sha256': value['components'][name]['manifest_sha256']}
    except (OSError, ValueError, KeyError, TypeError) as exc:
        failures.append(str(exc)); components = {}
    print(json.dumps({'status': 'checked' if not failures else 'refused',
                      'scope': 'finite current source routing, public dependency identity, and the method frame '
                               'declarations and release links only',
                      'products': len(inventory['products']), 'components': components,
                      'failures': failures,
                      'limits': ['No semantic completeness', 'No native host pickup', 'No release qualification']}, indent=2))
    return 1 if failures else 0


if __name__ == '__main__':
    raise SystemExit(main())

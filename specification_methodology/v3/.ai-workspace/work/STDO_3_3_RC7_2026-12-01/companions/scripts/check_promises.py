#!/usr/bin/env python3
"""Check, literally, the payload's promises about the two companion archives against the built assets.

usage: check_promises.py <installed rc.7 root> <assets dir> <extracted products dir> <W>

Reads the payload only; writes nothing. Prints one JSON object per promise: id, the payload lines, what was
compared and the outcome (met or contradiction). Exit 1 when any promise is a contradiction.
"""
import hashlib
import json
from pathlib import Path
import re
import sys
import zipfile

ROOT, ASSETS, PRODUCTS, W = map(Path, sys.argv[1:5])
GS = ROOT / 'plugins/spec/references/GETTING_STARTED.md'
RN = ROOT / 'release/release-note.md'
DOC = ROOT / 'standards/documentation/README.md'
HTML = ROOT / 'standards/documentation/index.html'
VERSION, M = '3.3.0-rc.7', 'dd07f9fc03c3ad5cd512df51040cd2fcb0b0f4adb645db1ac1fbce5fab86a1d9'
TAG = 'specification_methodology%2Fv3.3.0-rc.7'
PC_ZIP, SK_ZIP = 'stdo-purpose-context-v3.3.0-rc.7.zip', 'stdo-skills-v3.3.0-rc.7.zip'
results = []


def lines(path, a, b):
    return '\n'.join(path.read_text().splitlines()[a - 1:b])


def sha(data):
    return hashlib.sha256(data).hexdigest()


def record(ident, where, compared, ok):
    results.append({'id': ident, 'payload': where, 'compared': compared, 'outcome': 'met' if ok else 'contradiction'})


def zip_names(name):
    with zipfile.ZipFile(ASSETS / name) as z:
        return z.namelist()


expected = json.loads((W / 'EXPECTED_ASSETS.json').read_text())
expected_names = [a['name'] for a in expected['assets']]
cohort = json.loads((W / 'COHORT_DRAFT.json').read_text())
inputs_names = json.loads((W.parents[4] /'releases/3.3.0-rc.7/COHORT_INPUTS.json').read_text())['assets']

# GS 395-406 and the recipe 411-457: the seven assets, the download loop and the verifier's name set.
loop = re.search(r'for asset in ([^;]+); do', lines(GS, 411, 457)).group(1).split()
verifier = re.findall(r"'([^']+\.(?:whl|json|zip|txt))'", lines(GS, 411, 457))
verifier = [n for n in verifier if n != 'release.json']
built = sorted(p.name for p in ASSETS.iterdir() if p.is_file())
record('GS-assets', 'GETTING_STARTED.md 395-406, recipe 411-457',
       {'loop': loop, 'verifier_names': sorted(set(verifier)), 'expected_assets': expected_names,
        'cohort_inputs': inputs_names, 'built': built},
       len(loop) == 7 and set(loop) == set(verifier) == set(expected_names) == set(inputs_names)
       and set(built) == set(expected_names) - {'cohort-release-v3.3.0-rc.7.json'})

# GS 455-456 extraction lines, GS 467-468 and doc README 18-29: one Product directory per archive, side by side.
gs = lines(GS, 411, 457)
extract = re.findall(r'-m zipfile -e "\$STDO_DOWNLOAD_DIR/([^"]+)" "\$STDO_PRODUCTS_ROOT"', gs)
roots = {n: sorted({m.split('/')[0] for m in zip_names(n)}) for n in (PC_ZIP, SK_ZIP)}
record('GS-extract-side-by-side', 'GETTING_STARTED.md 455-456, 467-468',
       {'extracted_by_recipe': extract, 'archive_top_directories': roots},
       sorted(extract) == sorted([PC_ZIP, SK_ZIP]) and roots == {PC_ZIP: ['purpose_context'], SK_ZIP: ['stdo_skills']})

# GS 278-283, 467-470, doc README 26-28: the guides the payload names exist where it says.
named = ['stdo_skills/scripts/INSTALLATION.md', 'stdo_skills/GETTING_STARTED.md']
sk_names = set(zip_names(SK_ZIP))
record('GS-guides', 'GETTING_STARTED.md 278-283, 469-471; documentation/README.md 26-27',
       {'members_named': named, 'present': [n in sk_names for n in named]}, all(n in sk_names for n in named))

# GS 453-466 and index.html 46-53: the cohort record binds each companion archive by its bytes and digest.
rows = {p['namespace']: p.get('distribution', {}) for p in cohort['products']}
actual = {ns: {'bytes': (ASSETS / a).stat().st_size, 'sha256': sha((ASSETS / a).read_bytes())}
          for ns, a in (('purpose_context', PC_ZIP), ('stdo_skills', SK_ZIP))}
record('cohort-binds-archives', 'GETTING_STARTED.md 461-463; index.html 47-48, 50-52',
       {'cohort_rows': {ns: rows[ns] for ns in actual}, 'actual': actual,
        'products': [p['namespace'] for p in cohort['products']], 'dependency_edges': len(cohort['dependency_edges'])},
       all(rows[ns].get('bytes') == v['bytes'] and rows[ns].get('sha256') == v['sha256'] for ns, v in actual.items())
       and len(cohort['products']) == 3 and len(cohort['dependency_edges']) == 3)

# GS 463-465: "Its inventories, and the public manifest in the extracted purpose_context/, bind the exact selected
# bytes." The cohort record's inventories: its asset digest inventory, the native inventory digest and the manager
# runtime inventory. Checked: the asset digest inventory names each companion archive's sha256, and every file of
# the extracted purpose_context/ is a public-manifest member with that digest, or the manifest itself.
asset_inv = {a['name']: a['sha256'] for a in cohort['assets']}
pc = PRODUCTS / 'purpose_context'
manifest = json.loads((pc / 'PUBLIC_MANIFEST.json').read_text())
members = {f['path']: f['sha256'] for f in manifest['files']}
on_disk = {p.relative_to(pc).as_posix(): sha(p.read_bytes()) for p in pc.rglob('*') if p.is_file()}
record('inventories-bind-bytes', 'GETTING_STARTED.md 463-465',
       {'cohort_asset_inventory': {n: asset_inv.get(n) for n in (PC_ZIP, SK_ZIP)},
        'cohort_inventory_kinds': ['assets (asset digest inventory)', 'native inventory_sha256',
                                   'manager runtime_inventory'],
        'cohort_companion_member_lists': 'none; each companion row holds bytes, sha256 and a member count',
        'purpose_context_files': len(on_disk), 'manifest_members': len(members),
        'unlisted': sorted(set(on_disk) - set(members) - {'PUBLIC_MANIFEST.json'}),
        'digest_mismatches': sorted(p for p in members if on_disk.get(p) != members[p])},
       asset_inv.get(PC_ZIP) == actual['purpose_context']['sha256']
       and asset_inv.get(SK_ZIP) == actual['stdo_skills']['sha256']
       and set(on_disk) == set(members) | {'PUBLIC_MANIFEST.json'} and all(on_disk[p] == members[p] for p in members))

# GS 363-366, doc README 30-33: the catalog selects sdlc-workflow/1 and python-pure-refactor/2 for this cut.
catalog = json.loads((pc / manifest['catalog']).read_text())
entries = catalog.get('indexes') or catalog.get('entries') or []
summary = [{'id': e.get('id') or e.get('index_id'), 'purpose': e.get('purpose_id'),
            'method': e.get('method') or e.get('source', {}).get('method')} for e in entries]
record('catalog-purposes', 'GETTING_STARTED.md 363-366; documentation/README.md 30-33',
       {'entries': summary},
       sorted(s['id'] for s in summary) == ['stdo-3.3.0-rc.7-python-pure-refactor-v2', 'stdo-3.3.0-rc.7-sdlc-workflow-v1']
       and all(json.dumps(s['method']).count(M) == 1 for s in summary))

# GS 278-280, 289-290: the Skills distribution binds the selected cut and its pinned Purpose Context.
inv = json.loads((PRODUCTS / 'stdo_skills/INVENTORY.json').read_text())
deps = json.loads((PRODUCTS / 'stdo_skills/specification/composition/DEPENDENCIES.json').read_text())
pin = deps['components']['purpose_context']['manifest_sha256']
record('skills-binds-cut', 'GETTING_STARTED.md 277-280, 289-291',
       {'inventory_release': inv.get('release'), 'purpose_context_pin': pin,
        'extracted_purpose_context_manifest': sha((pc / 'PUBLIC_MANIFEST.json').read_bytes())},
       inv['release'] == {'version': VERSION, 'native_method': {'uri': f'stdo://releases/v{VERSION}/', 'manifest_sha256': M}}
       and pin == sha((pc / 'PUBLIC_MANIFEST.json').read_bytes()))

# doc README 18-29, release note 255-266, index.html 46-53: links and names of this release's archives.
doc = lines(DOC, 18, 29)
links = re.findall(r'releases/download/([^/)]+)/([^)\s]+)', doc)
note = lines(RN, 255, 269)
note_names = re.findall(r'`([^`]+\.(?:json|whl|txt|zip))`', note)
html = lines(HTML, 46, 53)
record('doc-links-and-note-names', 'documentation/README.md 18-29; release-note.md 255-269; index.html 46-53',
       {'download_links': links, 'release_note_names': note_names,
        'html_names_this_release_ships': re.findall(r'<td>(Purpose Context|STDO Skills|Specification Methodology)</td>', html)},
       all(t == TAG and f in expected_names for t, f in links) and {f for _, f in links} == {PC_ZIP, SK_ZIP, 'cohort-release-v3.3.0-rc.7.json'}
       and set(note_names) == set(expected_names) and len(note_names) == 7)

for r in results:
    print(json.dumps(r))
sys.exit(1 if any(r['outcome'] != 'met' for r in results) else 0)

"""Verify from app_builder or this directory. Optional argument is a new replay results path."""
import hashlib
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

here = Path(__file__).resolve().parent
root = here.parents[4]
baseline = here.parent / '01-baseline'
study = here.parent / '01-observation'
first = study / 'results'
repeat = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else here / 'replay'
ticket = root / '.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md'


def require(ok, label):
    if not ok:
        raise ValueError(label)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def rows(lines, lookup):
    seen = set()
    for line in lines:
        value, name = line.split('  ', 1)
        require(name not in seen and lookup(name) == value, name)
        seen.add(name)
    return len(seen)


old = here / 'qa1-inputs.sha256'
require(digest(old) == '458d534ae16339b73e4acc931564fda3e3e686955a35eead92d4c97aed9d3236', 'QA1')
require(rows(old.read_text().splitlines(), lambda name: digest(root / name)) == 27, 'QA1 rows')
files = sorted(baseline.iterdir())
require(len(files) == 9 and all(f.is_file() and not f.is_symlink() for f in files), 'membership')
listing = ''.join(f'{digest(f)}  {f.name}\n' for f in files)
anchor = hashlib.sha256(listing.encode()).hexdigest()
text = ticket.read_text()
require((here / 'return.txt').read_text() in text, 'return changed')
require(re.findall(r'Frozen subject SHA-256\*\* `([a-f0-9]{64})`', text) == [anchor], 'ticket')
print('QA1 27 files matched. Ticket matches nine files', anchor)

manifest = json.loads((baseline / 'manifest.json').read_text())['files']


def pinned(name):
    return manifest['app_builder/' + name]['sha256']


lines = (first / 'sources.sha256').read_text().splitlines()
require(rows(lines, pinned) == 284, 'source count')
require(digest(first / 'sources.sha256') == digest(repeat / 'sources.sha256'), 'source list')
html = pinned('build_tenants/main/dist/index.html')
for folder in (first, first / 'replay', repeat):
    build = json.loads((folder / 'build.json').read_text())
    require(build['htmlSHA256'] == html, 'HTML')
    require(build['sourcesSHA256'] == digest(first / 'sources.sha256'), 'sources')
    require(json.loads((folder / 'observations.json').read_text())['htmlSHA256'] == html, 'probe')
print('284 unique manifest rows matched. HTML', html)
bad = lines.copy()
bad[-1] = ('1' if bad[-1][0] == '0' else '0') + bad[-1][1:]
try:
    rows(bad, pinned)
except ValueError as error:
    require(str(error) == lines[-1].split('  ', 1)[1], 'wrong rejection')
    print('Rejected changed last digest', error)
else:
    raise SystemExit('accepted mutation')

for width in (1344, 390):
    for suffix in ('storage.json', 'back.png', 'reopened.png'):
        name = f'{width}-{suffix}'
        a, b = digest(first / name), digest(repeat / name)
        require(a == b, name)
        print(name, 'original', a, 'replay', b)

command = ['node', str(study / 'compare.mjs')]
print(subprocess.check_output(command + [str(repeat)], text=True), end='')
with tempfile.TemporaryDirectory() as tmp:
    copy = Path(tmp) / 'changed'
    shutil.copytree(repeat, copy)
    path = copy / 'observations.json'
    data = json.loads(path.read_text())
    view = data['runs'][0]['visits'][0]['view']
    require(view['x'] == 0, 'original x')
    view['x'] = 17
    path.write_text(json.dumps(data))
    fail = subprocess.run(command + [str(copy)], capture_output=True, text=True)
    require(fail.returncode == 1 and 'ERR_ASSERTION' in fail.stderr and 'x: 17' in fail.stderr,
            'missing x rejection')
    print('Rejected runs[0].visits[0].view.x 0 -> 17, ERR_ASSERTION exit 1')

log = here / 'testseed.log'
require(digest(log) == 'b952b4cd3f3c0783dc18f43de49c99bc19259b9b6ed994b653fa5dd41ac4ada5', 'testseed')
for key, expected in [('tests', [48, 351, 265]), ('pass', [48, 351, 265]), ('fail', [0, 0, 0])]:
    values = [int(n) for n in re.findall(r'^ℹ ' + key + r' (\d+)', log.read_text(), re.M)]
    require(values == expected, key)
    print(key, values)

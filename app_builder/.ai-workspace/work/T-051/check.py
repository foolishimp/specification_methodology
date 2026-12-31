"""Read back the Multiverse feature inventory and the T-051 observations."""
from pathlib import Path
import csv
import hashlib
import json
import re
import subprocess
import sys
import tarfile
import tempfile

if not __debug__:
    raise SystemExit('Use assertions for this check')
work=Path(__file__).resolve().parent
app=work.parents[2]
results=work/'results'
log=results/'tests'
def digest(b): return hashlib.sha256(b).hexdigest()
def load(name):return json.loads((results/(name+'.json')).read_bytes())
def pins(path):return {row[66:]:row[:64] for row in path.read_text().splitlines()}
for name,sha in pins(work/'SHA256SUMS').items():
    assert digest((app/name).read_bytes())==sha,name
subprocess.run([sys.executable,'-IB',work/'register.py'],check=True)
records=list(csv.DictReader((app/'FEATURES.csv').open()))
assert len(records)==len({r['ID'] for r in records})==103
assert {r['Related requirement'] for r in records}==set(re.findall(r'^#{2,4} (REQ-[A-Z]+-\d+) ',
  '\n'.join(p.read_text() for p in (app/'specification/requirements').glob('*.md')),re.M))
for doc in (app/'FEATURES.md',work/'README.md',work/'SERVICES.md',work/'index.html',work/'RETURN.md'):
    for a,b in re.findall(r'\]\(([^)]+)\)|href="([^"]+)"',doc.read_text()):
        path,_,key=(a+b).partition('#')
        dst=(doc.parent/path).resolve() if path else doc
        assert dst.exists(),(doc,path)
        if key:
            text=dst.read_text()
            slugs={re.sub(r'[^\w -]','',s.lower()).replace(' ','-') for s in re.findall(r'^#{1,6} (.+)$',text,re.M)}
            assert key in slugs or ('id="'+key+'"') in text,(doc,dst,key)
print('Action IDs, requirement references and navigation links verified')
assert load('before')==load('private')
assert load('restart')['restored']==load('before')['view']
assert len(load('restart')['returns'])==3
assert load('recipient')['opened']['trail']==[]
assert len(load('shared')['views'])==1 and 'trail' not in load('shared')
route=load('route')
assert len(route['route'])==9 and 'First difference at step 6' in route['copyReceived']
assert 'private-t051-example' in route['copyReceived'] and route['draftStillOpenableAfterExports']
probe=load('handoff')
assert [r['format'] for r in probe['probes']]==['multiverse.model-project/1','multiverse.project/1','multiverse.model/1']
assert probe['originalProfilePreserved'] and probe['separateControl']['reopenedExactDownload']
counts={}
for f in log.glob('*.tap'):
    text=f.read_text()
    n=int(re.search(r'^# pass (\d+)$',text,re.M)[1])
    assert n==len(re.findall(r'^ok \d+ - ',text,re.M))
    assert all(f'# {name} 0\n' in text for name in ['skipped','todo','fail','cancelled'])
    counts[f.stem]=n
assert len(counts)==9 and sum(counts.values())==53
print('Private and shared export scopes, refusal evidence and 53 passing controls in nine suites read back')
for folder in sorted((work/'review').glob('*/')):
    receipt=json.loads((folder/'receipt.json').read_text())
    assert receipt['model']=='claude-fable-5-2' and not receipt['tools']
    for k,v in receipt['sha256'].items():
        assert digest((folder/k).read_bytes())==v,k
    packet=(folder/'assignment.md').read_bytes()+(folder/'subject.sha256').read_bytes()
    with tarfile.open(folder/'subject.tar.gz') as archive:
        files=pins(folder/'subject.sha256')
        assert sorted(m.name for m in archive if m.isfile())==sorted(files)
        for name,sha in files.items():
            b=archive.extractfile(name).read()
            assert digest(b)==sha
            packet+=('\n--- '+name+' ---\n').encode()+b
    assert digest(packet)==receipt['packet']
    print(folder.name,len(files),'review files and assignment reconstructed')
assert (work/'review/initial/receipt.json').exists() and (work/'review/recheck/receipt.json').exists()
exitlog=(results/'browser-exit.log').read_text()
assert 'journey.mjs exit 0' in exitlog and 'browse.mjs exit 0' in exitlog
for sha,name in re.findall(r'^([a-f0-9]{64})  (.+)$',exitlog,re.M):
    assert digest((app/name).read_bytes())==sha
assert load('restart')['noteWasInPreviewBeforeRestart']
if '--browser' in sys.argv:
    subprocess.run(['node',work/'browse.mjs'],check=True)
    with tempfile.TemporaryDirectory() as scratch:
        subprocess.run(['node',work/'journey.mjs',scratch],check=True)
        for name in ('before','shared','private','recipient','restart','handoff','route'):
            assert (Path(scratch)/(name+'.json')).read_bytes()==(results/(name+'.json')).read_bytes(),name
        print('Browser observation files reproduced byte for byte')

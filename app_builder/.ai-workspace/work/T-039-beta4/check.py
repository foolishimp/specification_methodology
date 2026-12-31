"""Current Multiverse comparison. Never rewrite historical digests or reviewer input."""
from hashlib import sha256
from pathlib import Path
import gzip,json,re,subprocess

if not __debug__:
    raise SystemExit('Use assertions for this check')
here=Path(__file__).resolve().parent
app=here.parents[2]
work=here.parent
def digest(data):return sha256(data).hexdigest()
def file(name):
    path=app/name
    assert path.resolve().is_relative_to(app) and path.is_file(),name
    return path.read_bytes()

def history():
    inventory=json.loads((here/'history.json').read_bytes())
    changed=inventory['changes']
    seen={}
    assert len(changed)==5 and len(inventory['manifests'])==5
    for name,pin in inventory['manifests'].items():
        raw=file(name)
        assert digest(raw)==pin,name
        records=raw.decode().splitlines()
        assert len(records)==len({r[66:] for r in records}),name
        for row in records:
            previous,path=row.split('  ',1)
            pair={'original':previous,'beta4':digest(file(path))}
            if pair['beta4']!=previous:
                assert pair==changed.get(path),path
                seen[path]=pair
    assert seen==changed
    print('Five historical manifests checked. Exactly five known changes from migration.')
    for path in sorted(changed):print(' ',path)

def packet(folder):
    meta=json.loads((folder/'receipt.json').read_bytes())
    assert meta['exit']==0 and meta['subtype']=='success'
    assert meta['tools']==meta['mcp_servers']==[]
    assert meta['model']==meta['model_requested']=='claude-fable-5-2'
    assert meta['used_models']==[meta['model']] and meta['effort_requested']=='max'
    assert digest((folder/'review.md').read_bytes())==meta['answer_sha256']
    full=gzip.decompress((folder/'packet.txt.gz').read_bytes())
    assert len(full)==meta['bytes'] and digest(full)==meta['input_sha256']
    pins=json.loads((folder/'inputs.json').read_bytes())
    sections=full.split(b'\n\n--- INPUT ')
    assert sections.pop(0)==(folder/'request.md').read_bytes()
    assert len(sections)==len(pins)
    for part,(name,pin) in zip(sections,pins.items(),strict=True):
        key,sep,raw=part.partition(b' ---\n')
        assert sep and key.decode()==name and digest(raw)==pin,name
        if folder.parent.name=='B-009-comparison' and not name.startswith('beta4/'):
            commit='26f86e6c2e510811a04b2e603507971c92eb53d8'
            archived=subprocess.check_output(['git','show',commit+':app_builder/'+name],cwd=app)
            assert raw==archived,name
    print(folder.relative_to(work),len(pins),'review inputs and answer verified')
    return meta['session']

def declarations():
    # A trace line must use the linked source's namespace. Compare its names
    # with the retained compiler report as well as the current definition.
    mapped=[]
    for line in (here/'TRACE.md').read_text().splitlines():
        if not line.startswith('| T-'):
            continue
        cell=line.split('|')[2]
        source=re.search(r'\]\(([^)]+\.lean)\)',cell)[1]
        path=(here/source).resolve()
        assert path.is_relative_to(app/'build_tenants/main/design')
        text=path.read_text()
        ns=re.search(r'^namespace Multiverse\.(\w+)',text,re.M)[1]
        symbols=re.findall(r'`(\w+)\.(\w+)`',cell)
        assert symbols,cell
        for owner,name in symbols:
            assert owner==ns and re.search(r'^theorem '+re.escape(name)+r'\b',text,re.M),name
            mapped.append('Multiverse.'+owner+'.'+name)
    report=re.findall(r"^'(Multiverse\.[\w.]+)' ",(here/'axioms.log').read_text(),re.M)
    assert sorted(mapped)==sorted(report) and len(set(mapped))==len(report)==33
    print(len(report),'declarations traced to the linked Lean sources and compiler report')

def inventory():
    manifest=here/'SHA256SUMS'
    rows=manifest.read_text().splitlines()
    seen=set()
    for row in rows:
        trusted,name=row.split('  ',1)
        assert name not in seen and digest(file(name))==trusted,name
        seen.add(name)
    assert {str(here.relative_to(app)/n) for n in ('TRACE.md','DELIVERY.md','check.py','index.html')}<=seen
    print(len(seen),'working return files matched')

def rerun():
    sources=here/'sources.sha256'
    log=(here/'final-suite.log').read_text().splitlines()
    assert log[0]=='Local comparison inputs SHA256 '+digest(sources.read_bytes())
    assert log[-2:]==['Comparison files matched before and after the run',
                      'Completed local beta.4 comparisons']
    rows=sources.read_text().splitlines()
    for row in rows:
        pin,name=row.split('  ',1)
        assert digest(file(name))==pin,name
    tenant=app/'build_tenants/main'
    evidence=tenant/'studies/world-canvas/trial/evidence-v4.0.0-beta.4.json'
    trial=json.loads(evidence.read_bytes())
    for name,pin in trial['inputs'].items():
        assert digest((evidence.parent/name).read_bytes())==pin,name
    print(len(rows),'comparison inputs matched the rerun and',len(trial['inputs']),'trial inputs matched beta.4')

if __name__=='__main__':
    history()
    declarations()
    reviews=['T-051-observe/review','T-051-observe/recheck/review','T-042-comparison/review',
             'T-042-comparison/repaired/review','T-048-capacity/review','B-009-comparison/review']
    sessions=[packet(work/rel) for rel in reviews]
    assert len(set(sessions))==len(reviews)
    rerun()
    inventory()

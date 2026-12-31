"""Read-only consistency and evidence checks for the 30 December planning snapshot."""
from collections import Counter
from pathlib import Path
import csv
import hashlib
import json
import re
import tarfile

plan = Path(__file__).resolve().parent
app = plan.parents[1]
tickets = plan.parent / 'tickets'
audit = plan.parent / 'comments/codex/20261229T021715-multiverse-poc-audit'
study = app / 'build_tenants/main/studies/observer-calculus'
assert __debug__, 'Run with assertions enabled'


def sha(data):
    return hashlib.sha256(data).hexdigest()


def pins(manifest, root, count):
    seen = set()
    for entry in manifest.read_text().splitlines():
        digest, file = entry.split('  ', 1)
        target = root / file
        assert file not in seen and sha(target.read_bytes()) == digest, target
        seen.add(file)
    assert len(seen) == count, manifest
    return seen


def table(file, sep=','):
    with file.open(newline='') as data:
        return list(csv.DictReader(data, delimiter=sep))


def unique(records, name):
    index = {row[name]: row for row in records}
    assert len(index) == len(records) and all(index)
    return index


def acyclic(edges):
    def walk(node, path):
        assert node not in path, (*path, node)
        for dep in edges.get(node, []):
            walk(dep, (*path, node))
    for key in edges:
        walk(key, ())


def text(file):
    return (plan / file).read_text()


old = pins(plan / 'previous.sha256', app, 52)
pins(audit / 'sources.sha256', app, 303)
pins(study / 'SHA256SUMS', study, 31)
pins(plan / 'evidence/tested.sha256', app, 442)
assert sha((audit / 'features.csv').read_bytes()) == 'c455099b31da60a50f7f7490566939ca57f3e68a8484d9814f42759b7f508826'
assert sha((audit / 'catalogue.json').read_bytes()) == '399f03acaa32e80dc90e24730b6cbaf628de1cd30e5a397e2e2205db496b34b6'
assert sha((app / 'contracts/stdo4/dev-l1/INPUTS.sha256').read_bytes()) == '02f98020d3fad6f01405625415caf2d24c6810982349ba3aceb3cb1b52da8c9b'
assert len(unique(table(plan / 'commits.tsv','\t'), 'commit')) == 87
files = sorted(tickets.glob('*/*.md'))
board = {p.name[:5] if p.name.startswith(('T-', 'B-')) else 'Seed': p for p in files}
assert len(board) == len(files) == 62, 'Intake changed. Recompare rather than silently regenerating.'
assert Counter(p.parent.name for p in files) == {'active': 1, 'backlog': 59, 'completed': 2}
assert all(p.name in text('BOARD.md') for p in files)
assert all(f'- {p.stem}: ' in text('evidence/board.txt') for p in files)
added = {k:p for k,p in board.items() if str(p.relative_to(app)) not in old}
assert set(added) == {f'T-{i:03}' for i in range(42,52)}
print('52 previous records intact, 10 incremental backlog tickets, 303 + 31 prior evidence pins and 442 selected inputs match')

features = unique(table(plan / 'features.csv'), 'id')
studies = [(q, k) for k, f in features.items() for q in f['studies'].split()]
home = dict(studies)
assert len(features) == 22 and len(studies) == len(home) == 85
assert set(f['layer'] for f in features.values()) == set('123456')
assert Counter(f['continuity'] for f in features.values()) == {'Separate':5, 'Split':6, 'Carried':1, 'Partial':9, 'Scoped hold':1}
acyclic({k:f['depends'].split() for k,f in features.items()})
for k,f in features.items():
    assert set(f['depends'].split()) <= features.keys() and set(f['tickets'].split()) <= board.keys(), k
rows = table(plan / 'trace.csv')
index = unique(rows, 'id')
original = unique(table(audit / 'features.csv'), 'id')
extra = unique(table(plan / 'observer.tsv','\t'), 'id')
assert len(original) == 770 and len(extra) == 11 and index.keys() == original.keys() | extra.keys()
assert {r['study'] for r in rows} == home.keys()
assert home.keys() - {r['study'] for r in rows if r['standing']=='observed'} == {'C24','D07'}
assert Counter(r['standing'] for r in rows)==dict(observed=635,refuted=61,partial=34,implemented=25,proposal=26)
binding = unique(table(study / 'bindings.tsv','\t'), 'id')
assert len(binding) == 32
assert {v for r in rows for v in (r['facets']+' '+r['patterns']).split()} == binding.keys()
for key,record in index.items():
    q = record['study']
    assert key.startswith(q+'-') and home[q]==record['feature']
    assert features[home[q]]['layer'] == record['layer']
    assert record['carry'] and record['route'] and set(record['route'].split())<=board.keys()
    src = original.get(key) or extra[key]
    assert src['feature']==record['observation'] and src.get('status','observed')==record['standing']
    for t, field in [('models','facets'),('patterns','patterns')]:
        assert src[t].replace(',','').split() == record[field].split()
    if key in extra:
        file, line = src['source'].split(':')
        assert (study/file).read_text().splitlines()[int(line)-1].strip()
    else:
        assert record['source_tickets']==src['tickets']
    for dep in record['compare'].split():
        assert dep=='-' or dep in index
bad = {r['id'] for r in rows if r['standing']=='refuted'}
challenge = text('PRESERVATION.md').split('id="challenges"')[1]
observed = [code for line in challenge.splitlines() if line.startswith('| [') for code in re.findall(r'\[([A-G]\d\d-\d\d)\]', line.split('|')[1])]
assert len(observed)==61 and set(observed)==bad
print('85 study decisions, 781 original and added evidence rows, 61 adverse cases, 22 outcomes, 13 facets and 19 patterns')

ev = text('EVOLUTION.md')
lines = {q:next(line for line in ev.splitlines() if f'id="{q}"' in line) for q in home}
rank = re.findall(r'^\| \d+ · P\d \| \[(T-\d+)\]', text('BOARD.md'), re.M)
assert len(rank)==len(added) and set(rank)==added.keys()
edges = {}
for k,p in added.items():
    body=p.read_text()
    meta=dict(re.findall(r'^\| (\w+) \| (.*?) \|$',body,re.M))
    assert meta['id']==k and meta['status']=='backlog' and meta['priority'] in {'P0','P1'}
    assert p.parent.name=='backlog' and meta['type'] in {'feature','spike'}
    assert re.findall(r'^(\d)\. ',body,re.M)==['1','2','3']
    assert set(re.findall(r'\[(MV\d\d)\]',body))=={m for m,f in features.items() if k in f['tickets'].split()}, k
    traces=set(re.findall(r'EVOLUTION.md#([A-G]\d\d)\)',body))
    assert traces=={q for q,row in lines.items() if '['+k+']' in row}, k
    assert {x['study'] for x in rows if k in x['route'].split()}<=traces,k
    edges[k]=re.findall(r'\[([BT]-\d+)\]',meta['dependencies'])
    assert all(d in board and (d not in added or rank.index(d)<rank.index(k)) for d in edges[k])
acyclic(edges)
for file in [app/'BACKLOG.md', *plan.glob('*.md'), *added.values()]:
    width=0
    for n,line in enumerate(file.read_text().splitlines(),1):
        size=line.count('|') if line.startswith('|') else 0
        assert not width or not size or width==size, (file,n)
        width=size
    for dest in re.findall(r'\]\(([^)]+)\)', file.read_text()):
        name,_,frag=dest.partition('#')
        target=(file.parent/name).resolve() if name else file
        assert target.is_file(),(file,dest)
        if frag and not re.fullmatch(r'L\d+',frag):
            assert f'id="{frag}"' in target.read_text(),(file,dest)
page=text('index.html')
db=json.loads(page.split('type="application/json">')[1].split('</script>')[0])
assert db['feat']==features and db['rows']==rows
assert all((plan/loc).resolve()==board[k] for k,loc in db['links'].items())
anchors=(audit/'audit.md').read_text()
for row in rows:
    path,code=row['link'].split('#')
    expected=plan/'EVOLUTION.md' if code.startswith('G') else audit/'audit.md'
    assert (plan/path).resolve()==expected and code==row['id']
    assert f'id="{code}"' in (ev if code.startswith('G') else anchors)
print('Layer and ticket graphs acyclic, routes reciprocal, Markdown links and explorer data verified')

for batch in ('assessment','recheck'):
    root=plan/'review'/batch
    receipt=json.loads((root/'receipt.json').read_text())
    assert receipt['model']=='claude-fable-5-2' and receipt['turns']==1 and not receipt['tools']
    assert all(sha((root/p).read_bytes())==v for p,v in receipt['sha256'].items())
    packet=(root/'assignment.md').read_bytes()+(root/'subject.sha256').read_bytes()
    with tarfile.open(root/'subject.tar.gz') as archive:
        for entry in (root/'subject.sha256').read_text().splitlines():
            digest,f=entry.split('  ',1)
            body=archive.extractfile(f).read()
            assert sha(body)==digest
            packet+=f'\n--- {f} ---\n'.encode()+body
    assert sha(packet)==receipt['packet']
assert re.findall(r'^ℹ pass (\d+)',text('evidence/tenant.log'),re.M)==['48','351','265']
assert 'ℹ pass 88' in text('evidence/navigation-and-history.log')
assert json.loads(text('evidence/history-readback.log'))['result']=='passed'
assert 'UNVERIFIED project changed specification/requirements/UX.md' in text('evidence/build-chain.log')
print('Both review packets reconstruct, offline test counts read back, B-010 remains reproduced')

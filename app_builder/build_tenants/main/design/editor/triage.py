"""Read-only T-049 comparison inside a disposable beta.4 Builder workspace.

Set the two arguments to the private CLI and a previously set up scratch
workspace containing only the three named source files and ticket copies.
No ticket, decision, run or dispatch operation is implemented here.
"""
from pathlib import Path
from hashlib import sha256
from subprocess import run
from sys import argv
import json,re

cli,folder=map(lambda item:Path(item).resolve(),argv[1:])
here=Path(__file__).resolve().parent
app=here.parents[3]
if folder.is_relative_to(app) or not (folder/'.git').is_dir():
    raise SystemExit('Use the independent comparison repository')
if (folder/'aliases.json').read_bytes()!=(here.parent/'successor/aliases.json').read_bytes():
    raise SystemExit('Changed comparison cases')
def digest(path):return sha256(path.read_bytes()).hexdigest()
def state():
    return {str(p.relative_to(folder)):digest(p) for p in sorted(folder.rglob('*'))
            if p.is_file() and '.git' not in p.relative_to(folder).parts}
def read(label,words):
    result=run([cli,'triage','.',words],cwd=folder,capture_output=True,text=True)
    lines=result.stdout+result.stderr
    subject=re.search(r'^Subject (\w+)$',lines,re.M)
    request=re.search(r'^Request (\w+)$',lines,re.M)
    if not subject or not request or 'Compare this request with the named sources and tickets.' not in lines:
        raise RuntimeError(lines)
    return {'case':label,'request':request[1],'subject':subject[1],'exit':result.returncode,
            'disposition':'held for comparison'}
cases=json.loads((folder/'aliases.json').read_text())['cases']
initial=state()
records=[]
for case in cases:
    words=case.get('words')
    if not words:
        source=here.parents[1]/'studies/self-build'/case['input']
        words=source.read_text()
    records.append(read(case['name'],words))
assert len({r['subject'] for r in records})==1
assert records[0]['request']==records[1]['request']!=records[6]['request']
assert initial==state()
print(json.dumps({'kit':digest(cli.parents[1]/'kit/SHA256SUMS'),
                  'tickets':sum(p.startswith('.ai-workspace/tickets/') for p in initial),
                  'sources':{p:initial[p] for p in ['F08.txt','back.txt','aliases.json']},
                  'changedFiles':0,'records':records},indent=2))

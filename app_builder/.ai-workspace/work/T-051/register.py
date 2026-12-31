"""Render the local feature index. Checks by default. Pass --write to regenerate it."""
from pathlib import Path
from collections import Counter, defaultdict
from io import StringIO
import csv
import json
import re
import sys

here=Path(__file__).resolve().parent
root=here.parents[2]
plan=root/'.ai-workspace/feature-plan'
req=root/'specification/requirements'
outcomes={r['id']:r for r in csv.DictReader((plan/'features.csv').open())}
traces=list(csv.DictReader((plan/'trace.csv').open()))
counts=Counter(r['feature'] for r in traces)
assert len(outcomes)==22 and counts.keys()==outcomes.keys() and len(traces)==781
layers={n:title for n,title in re.findall(r'^## (\d) · (.+)$',(plan/'FEATURES.md').read_text(),re.M)}
assert len(layers)==6
services={
 'S1':'Publish a model','S2':'Serve a mesh','S3':'Change a project',
 'S4':'Bind computation','S5':'Execute and reconcile','S6':'Observe and return'}
requirements={}
for f in sorted(req.glob('*.md')):
    for key,title in re.findall(r'^#{2,3} REQ-([A-Z]+-\d{3}) (.+)$',f.read_text(),re.M):
        assert key not in requirements
        requirements[key]=(title,'specification/requirements/'+f.name+'#req-'+key.lower()+'-'+re.sub(r'[^a-z0-9 -]','',title.lower()).replace(' ','-'))
assert len(requirements)==30
actions=[]
groups=defaultdict(list)
for row in (here/'actions.txt').read_text().splitlines():
    oid,key,boundary,text=row.split('|')
    parent=outcomes[oid]
    name=oid+'.'+str(1+len(groups[oid])).zfill(2)
    record={'ID':name,'Action':text,'Outcome':oid,'Outcome title':parent['outcome'],
        'Layer':layers[parent['layer']],'Related requirement':'REQ-'+key,
        'Requirement title':requirements[key][0],'Proposed boundary':boundary,
        'Boundary question':services[boundary],'Outcome dependencies':parent['depends'],
        'Outcome tickets':parent['tickets'],'Outcome transfer':parent['continuity'],
        'Outcome evidence rows':counts[oid],'Requirement reference':requirements[key][1],
        'Outcome reference':'.ai-workspace/feature-plan/FEATURES.md#'+oid}
    actions.append(record)
    groups[oid].append(record)
assert set(groups)==set(outcomes)
assert len({a['Action'] for a in actions})==len(actions)
assert set(a['Related requirement'][4:] for a in actions)==set(requirements)
assert set(a['Proposed boundary'] for a in actions)==set(services)
assert all(('<a id="'+oid+'">') in (plan/'FEATURES.md').read_text() for oid in groups)
table=StringIO(newline='')
writer=csv.DictWriter(table,fieldnames=actions[0].keys(),lineterminator='\r\n')
writer.writeheader()
writer.writerows(actions)
intro=f'''# Multiverse · Feature register

[Browse and filter]({here.relative_to(root)}/index.html) · [Spreadsheet CSV](FEATURES.csv) · [Service contracts]({here.relative_to(root)}/SERVICES.md) · [Handoff investigation]({here.relative_to(root)}/README.md) · [Priority order](BACKLOG.md)

**{len(actions)} actions · {len(groups)} outcomes · six layers · 30 December 2026**

This is a review list of what a person or system should be able to do. It expands the [22 outcomes](.ai-workspace/feature-plan/FEATURES.md) and connects every currently numbered interaction requirement. An action is a proposed unit for discussion. Its requirement is a related source, sometimes broader or narrower than the action. The register makes no claim that all clauses are covered or that a particular action was built.

The [781 evidence rows](.ai-workspace/feature-plan/trace.csv) include failures and proposals. Each outcome links to its own studies, dependencies, transfer limits and work. Keep the [61 adverse observations](.ai-workspace/feature-plan/PRESERVATION.md#challenges) in view. The [Phase 0 proposal](specification/proposals/formal-induction/README.md) and the later handoff checks add evidence outside those counts.

## What is missing between products?

STDO provides the world model builder, common tools and rules. Each publisher needs a way to serve a revision and its operations. A computational realisation supplies a particular way to carry out an operation. Multiverse needs project services, simulation engines, authorised bindings and a rich viewer over the mesh.

The six questions below classify the same actions by their main service boundary. These proposed responsibilities are additional design work. They are neither six new Products nor six extra delivered features. Keep the [ownership and transaction decisions]({here.relative_to(root)}/SERVICES.md) open.

| Boundary | Related actions | Decision to settle |
|---|---:|---|
'''
questions=['Who can publish an immutable revision and decide a conflict?',
 'How does a reader resolve and follow exact revisions across independent owners?',
 'What belongs to a project edit, a placement, a draft copy or a source revision?',
 'How does a declared operation select a permitted implementation and mode?',
 'Who commits a command and resolves an uncertain external effect?',
 'Which observation can a reader recover and which parts of the visit remain private?']
for (k,title),question in zip(services.items(),questions):
    n=sum(a['Proposed boundary']==k for a in actions)
    intro+=f'| {k} · {title} | {n} | {question} |\n'
intro+='\n## Feature list by layer\n\n'
for key,title in layers.items():
    members=[k for k in groups if outcomes[k]['layer']==key]
    intro+=f'### {key} · {title}\n\n'
    for oid in members:
        parent=outcomes[oid]
        intro+=f"#### [{oid}](.ai-workspace/feature-plan/FEATURES.md#{oid}) · {parent['outcome']}\n\n"
        intro+=f"Existing evidence applies to the whole outcome · {counts[oid]} rows · {parent['continuity']} · {parent['tickets']}\n\n"
        intro+='| ID | Capability to examine | Related requirement | Boundary |\n|---|---|---|---|\n'
        for a in groups[oid]:
            intro+=f"| {a['ID']} | {a['Action']} | [{a['Related requirement']}]({a['Requirement reference']}) | {a['Proposed boundary']} |\n"
        intro+='\n'
intro+='''## How to challenge the list

- Try the [seven canvas journeys](specification/requirements/CANVAS_FLOWS.md). The first comes from the owner. The remaining six are proposals.
- Run the [G7 walkthrough](specification/requirements/TRADE.md) and the [cross-domain cases](specification/requirements/USE_CASES.md) against the same contracts. Keep the [decisions and risks](specification/requirements/DECISIONS.md) attached to the affected uses.
- Check the [13 facets and 19 computational groups](.ai-workspace/feature-plan/FEATURES.md) and [candidate algorithms](specification/requirements/COMPUTATIONAL_PATTERNS.md) before proposing another primitive.
- Challenge formal coverage with the [four Phase 0 obligations](build_tenants/main/design/induction/requirements.md). A missing model declaration or cross-model obligation must remain visible.

### Scope and changes

These identifiers are local to this inventory. Existing outcome IDs, requirement IDs, ticket ownership and prioritisation remain intact. For new evidence, compare the outcome, its uses and the original failure before adding an action or ticket. Retain superseded observations. Proposed transaction boundaries require a separate decision before use as a service specification.
'''
template=(here/'browse.html').read_text()
payload={'actions':actions,'boundaries':services,'questions':questions,'layers':list(layers.values())}
page=template.replace('/*REGISTER*/',json.dumps(payload,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c'))
for path,content in [(root/'FEATURES.csv',table.getvalue()),(root/'FEATURES.md',intro),(here/'index.html',page)]:
    if sys.argv[1:]==['--write']:
        path.write_bytes(content.encode())
    else:
        assert path.read_bytes()==content.encode(),path
print(len(actions),'actions',len(outcomes),'outcomes',len(requirements),'requirement references',len(traces),'prior evidence rows')

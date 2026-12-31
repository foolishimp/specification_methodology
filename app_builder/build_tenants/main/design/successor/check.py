"""Read-only preparation for a future governed intake, with no Builder invocation."""
from hashlib import sha256
import json
from pathlib import Path

here=Path(__file__).resolve().parent
root=here.parents[3]
base=here.parents[1]/'studies/self-build'
ticket=root/'.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md'
digest=lambda f:sha256(f.read_bytes()).hexdigest()
read=lambda path:json.loads((base/path).read_bytes())

manifest=base/'reviews/qa5/inputs.sha256'
assert digest(manifest)=='7c763fc0013ce450aed80c68c1b098c4b0ab64ad918d41d3abb58ed73548d41b'
source=ticket.read_text()
assert digest(manifest) in source
pins={}
for line in manifest.read_text().splitlines():
    value,ref=line.split('  ',1)
    f=root/ref
    assert f.resolve().is_relative_to(base) and f not in pins and digest(f)==value,ref
    pins[f]=value
assert len(pins)==317
for p in ['04-spec/packet/review.json','05-intake/proof/receipt.json','05-results/raw/pair.json']:
    assert pins[base/p] in source

receipt=read('05-intake/proof/receipt.json')
attempt=receipt['attempt']
assert receipt['status']=='historical-backlog-observation'
assert attempt['basis']['method']=='stdo://releases/v3.3.6/'
grant=read('05-intake/grant.json')
assert attempt['grant']==pins[base/'05-intake/grant.json']
assert grant['scope']=='one-private-backlog-ticket/1'
assert (grant['packet'],grant['proposal'])==(attempt['packet'],attempt['proposal'])
assert 0<attempt['reserved']<grant['expires'] and receipt['replyState']=='acknowledged'
assert pins[base/'05-intake/authority.txt']==grant['authority']
assert pins[base/'05-intake/qa.txt']==grant['qa']
print('Historical one-use grant matched the reserved and acknowledged attempt.')
assert attempt['packet']==pins[base/'04-spec/packet/review.json']
assert attempt['proposal']==pins[base/'05-intake/proof/ticket.md']
assert attempt['proposal']==pins[base/'04-spec/packet/proposal.txt']
assert read('04-spec/packet/review.json')['review']['brief']['id']=='projects-back-study'
assert read('05-next/packet/review.json')['review']['brief']['id']=='show-return-place'
nextPacket=pins[base/'05-next/packet/review.json']
assert nextPacket!=attempt['packet']
assert pins[base/'05-next/packet/proposal.txt']!=attempt['proposal']
assert read('05-results/raw/pair.json')['inputs']['receipt']==pins[base/'05-intake/proof/receipt.json']
assert read('05-results/raw/pair.json')['inputs']['review']==attempt['packet']
print('317 QA5 members verified. One historical private intake receipt for projects-back-study.')
for path in ['04-spec','05-next']:
    review=read(path+'/packet/review.json')['review']
    print(review['brief']['id'],review['brief']['revision'],pins[base/path/'packet/review.json'])
assert read('04-spec/packet/review.json')['review']['brief']['request']==read('05-next/packet/review.json')['review']['brief']['request']
assert read('04-spec/packet/review.json')['review']['id']!=read('05-next/packet/review.json')['review']['id']
print('Same initiating words. Different subjects. The retained receipt does not cover F08.')

# Compare reported positions without assuming a common starting scroll.
sessions=read('05-results/raw/browser.json')['sessions']
for a,b,windows,delta in [(20,21,[0,815],5),(24,25,[0,815],5),(8,9,[0,0],0)]:
    left,right=[sessions[i]['cases'][0] for i in [a,b]]
    assert [c['before']['screen']['window'] for c in (left,right)]==windows
    assert left['after']['screen']['top']-right['after']['screen']['top']==delta
    assert [c['after']['trail'] for c in (left,right)]==[8,8]
print('Matched the recorded 5, 5 and 0 pixel differences. Original position unknown.')

# These human-readable aliases have explicit test annotations. A set comparison
# checks the intended oracle. It cannot decide equivalent natural language.
fixture=json.loads((here/'aliases.json').read_bytes())
assert fixture['proposedAgainst']==attempt['packet']
covered=set().union(*fixture['coverage'].values())
assert len({c['name'] for c in fixture['cases']})==len(fixture['cases'])==8
assert [pins[base/c['input']] for c in fixture['cases'] if c['name'] in ('original','identical')]==[attempt['proposal']]*2
for case in fixture['cases']:
    if 'input' in case:
        assert base/case['input'] in pins
    parts=list(map(set,case['parts']))
    assert parts and all(parts)
    missing=set().union(*parts)-covered
    matches=[[name for name,capability in fixture['coverage'].items()
              if part.issubset(capability)] for part in parts]
    ungrouped=[i for i,part in enumerate(parts) if not matches[i] and part<=covered]
    assert sorted(missing)==case.get('missing',[])
    assert ungrouped==case.get('ungrouped',[])
    assert case['expected']==('covered' if all(matches) else 'unresolved')
    print(case['name'],case['expected'],matches,*sorted(missing))
print('Eight annotated cases. No CLI intake, deduplication or write result inferred.')

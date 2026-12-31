"""T-042. Exercise the installed guided/2 draft checker in a fresh directory."""
from copy import deepcopy
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys

if not __debug__:
    raise SystemExit('Run with assertions')
kit, work = (Path(arg).resolve() for arg in sys.argv[1:3])
here = Path(__file__).resolve().parent
fixtures = here / 'fixtures'
guide = kit / 'builder/dist/src/method/standards/candidate/development/guided'
assert sha256((kit/'SHA256SUMS').read_bytes()).hexdigest() == 'c2bce2ce9ef12b40206dbbdd4c816c52776a4426082060a6b71125cedf1d9c45'
subprocess.run([sys.executable,'-IB','verify.py','--files'],cwd=kit,check=True,stdout=subprocess.DEVNULL)
sys.path.insert(0,str(guide))
import builder as codec

work.mkdir()
def read(p):
    return json.loads(p.read_bytes())

def write(path, obj):
    path.write_text(json.dumps(obj,sort_keys=True,ensure_ascii=False,indent=2)+'\n')

def request(body, *flags):
    write(work/'request.json',body)
    p=subprocess.run([kit/'bin/worldmodel',work,'--request','request.json',*flags],capture_output=True)
    if not p.stdout:
        raise RuntimeError(p.stderr.decode()[:400])
    return p.returncode,json.loads(p.stdout)

def draft(owner,subject,revision,label,sources):
    status,w=request(dict(action='new',owner=owner,context='receipt-return',subject=subject,
                          revision=revision,author='local-comparison',question=label))
    assert status==0 and w['format']=='stdo.guided/2'
    w['purpose'].update(beneficiary='An investigator',affected=['observer','evidence-owner'],
        outcome=label,limits=['Fixed local simulation only.'],
        defeater='A different receipt or private history is treated as equivalent.')
    aspects=read(kit/'back/work.json')['payload']['entities'][0]['surfaces']
    p=w['payload']
    p.update(standing='draft',reading='instantiated',baseline=None,assumptions=[],
             roots=[sources[0][0]],ledger=[],claims=[],entities=[],observations=[],links=[],
             gaps=['No external publisher or live grants. Prior lineage remains unknown.'],
             weakest='This test supplies its own register.',
             challenge=dict(without=sources[0][1],affected=[sources[0][2]],conclusion='Reopen the dependent claim.'))
    for entity,oid,cid,filename,value in sources:
        path=work/filename
        write(path,{'value':value})
        surfaces={key:dict(status='unknown',entry=None,detail='Outstanding '+key+' assessment.') for key in aspects}
        p['entities'].append(dict(id=entity,kind='entity',boundary=label,
          discrimination='Separate the referenced revision and owner.',state='Pinned fixture',
          transition='Read only',surfaces=surfaces))
        p['observations'].append(dict(id=oid,subject=entity,source=filename,
          revision=sha256(path.read_bytes()).hexdigest(),pointer='/value',value=value,
          observer='local-reader',asOf=1352,known=1352,authority='Local replay only'))
        # The archived files exist. The claim about the simulation still
        # awaits independent examination and is explicitly hypothetical.
        p['claims'].append(dict(id=cid,subject=entity,kind='hypothetical',statement=label,
          evidence=[oid],depends=[],contrary=[],alternative='Another receipt.',reasoning='Inspect the pinned evidence.',
          uncertainty='No independent attestation.',standing='proposal',decider='local-reviewer'))
    return w

results={}
def inspect(name,w,*,grant=True,revoked=False,peer=None,old_pin=None):
    write(work/'work.json',w)
    query={'work':'work.json'}
    flags=['--reader','local-reader','--at','1352']
    if peer:
        write(work/'peer.json',peer)
        query['peers']=['peer.json']
    if grant:
        access=[dict(observation=codec.hash_of(o),reader='local-reader',start=0,
                 until=1352 if revoked else 2000) for o in w['payload']['observations']]
        reg=dict(format='stdo.authority/1',subjectDigest=codec.subject(w),issuer='synthetic-register',
          parentRegister=None,start=0,until=2000,assignments=[],access=access,rechecked=[],ethics=None)
        write(work/'authority.json',reg)
        query['authority']='authority.json'
        flags+=['--pin',old_pin or codec.hash_of(reg)]
    try:
        status,reply=request({'action':'inspect','worldmodel':query},*flags)
    finally:
        for temporary in ('authority.json','peer.json','request.json','work.json'):
            (work/temporary).unlink(missing_ok=True)
    if status==2:
        row={'exit':2,'reason':reply.get('reason',str(reply))[:230]}
    else:
        assert status==1 and reply['standing']=='withheld'
        assert not reply['mayLaunch'] and not reply['constitutional']['permission']
        row=dict(exit=status,structure=reply['structure'],standing=reply['standing'],
            fields=reply['measured']['fields'],peerReliance=reply['measured']['peerReliance'],
            permission=reply['constitutional']['permission'],mayLaunch=reply['mayLaunch'])
    if grant:row['register']=codec.hash_of(reg)
    if status!=2 and row['fields'].get('rows')=='matched':
        row['pinnedReading']=compare_reading(work/'rows.json')
    results[name]=row
    print(name, str(row)[:223], flush=True)
    return row

witness=read(fixtures/'witness.json')
receipt=read(fixtures/'receipt.json')
pins=read(fixtures/'pins.json')
for name,pin in [('witness','relation'),('receipt','receipt')]:
    assert sha256((fixtures/(name+'.json')).read_bytes()).hexdigest()==pins[pin]
mv=draft('Multiverse','mv.record','mv.return.2','Which observation supports this finding?',
    [('finding','map','mapped','map.json',witness)])
def compare_reading(path):
    # The trusted digest covers the original fixture bytes. Independently
    # check the complete wrapped value actually offered to guided/2.
    original=(fixtures/'receipt.json').read_bytes()
    if sha256(original).hexdigest()!=pins['receipt']:
        raise ValueError('Changed independent reference')
    return read(path)=={'value':json.loads(original)} and path.read_bytes()==raw

trade=draft('Trading',receipt['question']['subject'],receipt['revision'],'Which event discloses a producer?',
    [('event','rows','selected','rows.json',receipt)])
path=work/'rows.json'
raw=path.read_bytes()
assert compare_reading(path)
for label,w,key in [('multiverse',mv,'map'),('trading',trade,'rows')]:
    positive=inspect(label,w)
    assert positive.get('fields')=={key:'matched'}
    if label=='trading':assert positive['pinnedReading']
    assert inspect(label+'-no-grant',w,grant=False)['fields']=={key:'access_withheld'}
    assert inspect(label+'-withdrawn',w,revoked=True)['fields']=={key:'access_withheld'}
    old=inspect(label+'-stale-register',w,revoked=True,old_pin=positive['register'])
    assert old['exit']==2 and 'unverified authority register' in old['reason']
    write(work/(label+'.json'),w)
path.unlink()
assert inspect('missing',trade)['fields']['rows']=='unavailable'
path.write_bytes(raw+b' ')
assert inspect('revision-only',trade)['fields']['rows']=='revision_changed'
tampered=deepcopy(receipt)
tampered['rows'][0]['producers']=['R@3']
write(path,{'value':tampered})
assert inspect('changed',trade)['fields']['rows']=='changed'
assert inspect('other-source-intact',mv)['fields']['map']=='matched'
path.write_bytes(raw)

# Never ask the checker to confer publication. This disposable peer variant
# exercises the prerequisite on a hypothetical publication only.
def relate(peer,entity):
    linked=deepcopy(mv)
    ref={k:peer['scope'][k] for k in ['owner','context','revision','subject']}
    ref.update(id='external',entity=entity,digest=codec.hash_of(peer))
    linked['payload']['peers']=[ref]
    linked['payload']['links']=[dict(id='occurrence',kind='reference',origin='finding',target='external',
        grounds='mapped',loss='No peer assessment or disclosure rights.')]
    return linked

assert 'draft peer' in inspect('trading-draft',relate(trade,'event'),peer=trade).get('reason','')
unqualified=deepcopy(trade)
unqualified['payload']['standing']='published'
assert 'empty handover' in inspect('unqualified-peer',relate(unqualified,'event'),peer=unqualified).get('reason','')
# Positive structural control only. The kit's demonstration ledger concerns its
# own inbox. Its identity cannot resolve our receipt.
peer=read(kit/'example/work.json')
peer['payload']['standing']='published'
peer['returns']=[]
linked=relate(peer,'inbox')
assert inspect('exact-peer',linked,peer=peer).get('peerReliance')=='withheld'
assert inspect('missing-peer',linked)['exit']==2
alternate=deepcopy(linked)
alternate['payload']['peers'][0]['owner']='other'
assert inspect('owner-substitution',alternate,peer=peer)['exit']==2
broken=deepcopy(linked)
broken['payload']['claims']=[]
assert inspect('missing-claim',broken,peer=peer)['exit']==2
# A locally self-consistent source can be rejected by independently held pins.
fake=deepcopy(trade)
forged=deepcopy(receipt)
forged['reading']='observed'
write(path,{'value':forged})
fake['payload']['observations'][0].update(value=forged,revision=sha256(path.read_bytes()).hexdigest())
false_label=inspect('self-consistent-false-label',fake)
assert false_label['fields']['rows']=='matched' and not false_label['pinnedReading']
path.write_bytes(raw)
assert compare_reading(path)
assert {p.name for p in work.iterdir()}=={'map.json','rows.json','multiverse.json','trading.json'}
write(work/'results.json',results)
print('Checks:',len(results),'· no permission or launch. Assessment is withheld.')

"""Run only against a new scratch directory. The two deliberate process
exits occur in this script's own test children, away from the checkout."""
from contextlib import closing
from copy import deepcopy
from itertools import product
from pathlib import Path
import json
import os
import sqlite3
import subprocess
import sys
import tempfile

if not __debug__:
    raise SystemExit('Tests require assertions')
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
import receiver as r

request=r.proposal()
event=r.approval(request)
allowed=dict(objective=True,means=True,protected=True,authenticated=True,mandated=True,grant=True,now=4)

def crash(stage,folder):
    sender,office=folder/'outbox',folder/'receiver.db'
    with sender.open('xb') as f:
        f.write(r.encode({'state':'pending','request':request,'decision':event}))
        f.flush()
        os.fsync(f.fileno())
    if stage=='before-send':
        os._exit(73)
    if stage=='lost-reply':
        assert r.accept(office,request,event)=='accepted'
        os._exit(74)
    raise AssertionError(stage)

def count(path):
    with closing(sqlite3.connect(path.resolve().as_uri()+'?mode=ro',uri=True)) as db:
        return db.execute('SELECT COUNT(*) FROM admissions').fetchone()[0]

def replay(outbox):
    record=json.loads(outbox.read_bytes())
    assert record['state']=='pending'
    return dict(request=record['request'],known='unknown',commands=[],
                duty={'owner':request['challenge'],'deadline':request['deadline']})

def check_lean(consumer,root):
    facts=[]
    answers=[]
    keys=('objective','means','protectedPeople','authenticated','mandated','grant','population','alternatives')
    for now,decision in product([2,3,5,6],['approve','absent','reject','other']):
        for bits in product([False,True],repeat=len(keys)):
            f=dict(zip(keys,bits),now=now,decision=decision)
            facts.append(f)
            candidate=deepcopy(request)
            if not f['population']:candidate['parties'].pop()
            if not f['alternatives']:candidate['alternatives'].pop()
            evidence=r.approval(candidate)
            if decision=='absent':evidence=None
            if decision=='reject':evidence['permitted']=False
            if decision=='other':evidence=r.approval(dict(candidate,scope='publish'))
            outcome=r.eligible(candidate,evidence,dict(f,protected=f['protectedPeople']))
            answers.append(outcome)
            assert (outcome=='eligible in fixture')==(all(bits) and 3<=now<6 and decision=='approve')
    source=root/'mandates.json'
    source.write_bytes(r.encode(facts))
    lean=json.loads(subprocess.check_output(['lake','env','lean','-DwarningAsError=true',
                   '--run',here/'Recourse.lean',source],cwd=consumer))
    assert answers==lean
    print('Matched',len(answers),'synthetic premise sets against Moral.mayUse and local routing.',
          {k:answers.count(k) for k in sorted(set(answers))})

def same_tick(root,tick):
    path=root/('same-'+str(tick)+'.db')
    r.create(path,request,event)
    assert r.accept(path,request,event)=='accepted'
    r.advance(path,7)
    case=r.challenge(path,request,'dispute','claimant',7,'disputed')
    r.advance(path,tick)
    def read(**args):
        return r.duty(path,request,tick,'local inspector',**args)
    before=read()
    assert before['pending']==[str(case)] and before['overdue']==(tick>=request['deadline'])
    position=r.challenge(path,request,'correct',request['challenge'],tick,case)
    assert type(position) is int and position>case
    after=read()
    assert not after['pending'] and not after['overdue'] and after['through']==position
    assert after['correctedLate']==([str(case)] if before['overdue'] else [])
    assert read(through=before['through'])==before
    assert read(through=position+1)=={'state':'unknown'}
    r.policy(path,execute=False,inspect=False)
    assert read(through=before['through'])=={'state':'unknown'}
    return {'before':before,'after':after}

def compare(root):
    histories=[]
    for stage,exitcode in [('before-send',73),('lost-reply',74)]:
        folder=root/stage
        folder.mkdir()
        path=folder/'receiver.db'
        r.create(path,request,event)
        assert subprocess.run([sys.executable,'-IB',__file__,'child',stage,folder]).returncode==exitcode
        assert count(path)==int(stage=='lost-reply')
        r.policy(path,execute=False,inspect=False)
        histories.append((folder/'outbox',path))
    (a,officeA),(b,officeB)=histories
    assert a.read_bytes()==b.read_bytes()
    # No sender or delivery routine is available to the replayer.
    assert replay(a)==replay(b)
    pending=replay(a)
    assert pending['known']=='unknown' and not pending['commands']
    fork=dict(request,branch='alternative')
    altered=dict(request,payload={'event':'start'})
    assert r.eligible(fork,event,allowed)=='withheld'
    assert r.eligible(altered,event,allowed)=='withheld'
    for outbox,path in histories:
        assert r.inspect(path,request,'local inspector',online=False)=={'state':'unknown'}
        assert r.inspect(path,request,'local inspector')=={'state':'unknown'}
        assert r.accept(path,request,event)=='withheld'
        r.policy(path,execute=False,inspect=True)
        assert r.inspect(path,request,'other')=={'state':'unknown'}
        assert r.inspect(path,altered,'local inspector')=={'state':'unknown'}
        assert replay(outbox)==pending
    get=lambda p:r.inspect(p,request,'local inspector')
    receipt=get(officeB)
    assert r.reconcile(officeA,request,receipt,'local inspector')=='unknown'
    assert r.reconcile(officeB,request,receipt,'local inspector')=='accepted once'
    assert r.reconcile(officeB,fork,receipt,'local inspector')=='unknown'
    assert r.reconcile(officeB,request,receipt,'local inspector',online=False)=='unknown'
    assert r.reconcile(officeB,request,dict(receipt,at=3),'local inspector')=='unknown'
    r.policy(officeB,execute=False,inspect=False)
    assert r.reconcile(officeB,request,receipt,'local inspector')=='unknown'
    assert [count(officeA),count(officeB)]==[0,1]
    print('Identical sender bytes',r.sha256(a.read_bytes()).hexdigest(),
          '· acceptance unknown without inspection · reconnect [unknown, accepted once] · replay commands 0')

    # Change a real copied calculation at clock 4, within the mandate period.
    # Old evidence is still an admissible subject for an independent appeal.
    copied=root/'Amount.lean'
    copied.write_bytes((here/'../calculation/Amount.lean').read_bytes())
    assert r.proposal(copied)==request
    copied.write_bytes(copied.read_bytes()+b'\n-- New comparison version\n')
    successor=r.proposal(copied)
    assert successor['calculation']!=request['calculation']
    assert r.eligible(request,event,allowed)=='eligible in fixture'
    assert r.eligible(successor,event,allowed)=='withheld'
    r.select_source(officeB,successor)
    def restart(action):
        return subprocess.check_output([sys.executable,'-IB',here/'restart.py',officeB,copied,action],
                                       text=True).strip()
    def duty(now,subject=request):
        return r.duty(officeB,subject,now,'local inspector')
    assert restart('withheld')=='withheld'
    assert duty(4)=={'state':'unknown'}
    r.policy(officeB,execute=False,inspect=True)
    assert duty(4,altered)=={'state':'unknown'}
    assert r.duty(officeB,request,4,'other')=={'state':'unknown'}
    def log(kind,actor,time,basis):
        return r.challenge(officeB,request,kind,actor,time,basis)
    r.advance(officeB,7)
    case=int(restart('dispute'))
    r.advance(officeB,8)
    assert duty(8)['pending']==[str(case)]
    assert log('protect','safeguard',8,'limit access')=='withheld'
    r.policy(officeB,execute=False,inspect=True,protect=True)
    assert isinstance(log('protect','safeguard',8,'limit access'),int)
    r.advance(officeB,9)
    assert log('correct','local writer',9,case)=='withheld'
    assert log('correct',request['challenge'],9,999)=='withheld'
    r.advance(officeB,10)
    outstanding=duty(10)
    assert outstanding['overdue'] and outstanding==duty(10,successor)
    assert log('correct',request['challenge'],6,case)=='withheld'
    assert log('correct',request['challenge'],8,case)=='withheld'
    assert duty(10)==outstanding
    r.advance(officeB,11)
    assert int(restart('correct'))>case
    assert log('correct',request['challenge'],11,case)=='withheld'
    assert duty(10)==outstanding and duty(11,successor)['correctedLate']==[str(case)]
    assert not duty(11,successor)['pending']
    # Roll back the selected calculation. Neither recorded cut can change.
    copied.write_bytes((here/'../calculation/Amount.lean').read_bytes())
    r.select_source(officeB,r.proposal(copied))
    assert duty(10)==outstanding
    assert duty(11)['disputes']==1 and not duty(11)['pending']
    assert duty(11)['correctedLate']==[str(case)]
    assert replay(b)==pending and count(officeB)==1
    control=root/'control.db'
    r.create(control,request,event)
    r.policy(control,execute=False,inspect=True)
    assert r.accept(control,request,event)=='withheld'
    r.policy(control,execute=True,inspect=True)
    assert r.accept(control,request,event)=='withheld'
    assert r.register(control,request,event)=='withheld'
    fresh=r.approval(request,epoch=3,at=4)
    assert r.register(control,request,fresh)=='registered'
    assert r.accept(control,request,event)=='withheld'
    assert r.accept(control,request,dict(fresh,event='unregistered'))=='withheld'
    assert count(control)==0
    for other in [altered,fork,successor]:
        assert r.accept(control,other,fresh)=='withheld'
    assert r.accept(control,request,None)=='withheld'
    assert r.accept(control,request,fresh)=='accepted'
    assert r.accept(control,request,fresh)=='same request'
    assert count(control)==1
    r.advance(control,6)
    try:
        r.advance(control,4)
    except ValueError:
        pass
    else:
        raise AssertionError('Receiver clock moved backwards')
    assert r.accept(control,request,fresh)=='withheld'
    assert count(control)==1
    print('Refused stale time, old approval after regrant and backdated corrections. Overdue at 10, corrected at 11.')
    cases=[same_tick(root,tick) for tick in [8,9,10]]
    print('Same-tick corrections at 8, 9 and 10 kept earlier prefixes. Fresh processes recovered the admitted case with current permission.')
    return {'senderDigest':r.sha256(a.read_bytes()).hexdigest(),'beforeSend':r.trace(officeA),
            'afterAcceptance':r.trace(officeB),'overdue':outstanding,'at11':duty(11),'sameTick':cases,
            'newGrant':r.trace(control),'calculationChange':[request['calculation'],successor['calculation']]}

if __name__=='__main__':
    if sys.argv[1]=='child':
        crash(sys.argv[2],Path(sys.argv[3]))
    else:
        with tempfile.TemporaryDirectory() as tmp:
            check_lean(Path(sys.argv[1]).resolve(),Path(tmp))
            trace=compare(Path(tmp))
            if len(sys.argv)==3:
                with Path(sys.argv[2]).open('x') as out:
                    json.dump(trace,out,indent=2)
                    out.write('\n')

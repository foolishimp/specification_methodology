"""A fresh local inspector has only the current calculation and receiver.
The sender's outbox and pre-change request are never supplied to this process."""
from pathlib import Path
import sys

if not __debug__:
    raise SystemExit('Tests require assertions')
sys.path.insert(0,str(Path(__file__).resolve().parent))
import receiver as r

office,source=map(Path,sys.argv[1:3])
action=sys.argv[3]
current=r.proposal(source)
inspector='local inspector'
assert r.recover(office,current,'other') is None
assert r.recover(office,dict(current,branch='fork'),inspector) is None
old=r.recover(office,current,inspector)
if action=='withheld':
    assert old is None
    assert r.duty(office,current,4,inspector)=={'state':'unknown'}
    print('withheld')
else:
    assert old and old['calculation']!=current['calculation']
    assert r.inspect(office,old,inspector)['subject']==r.digest(old)
    if action=='dispute':
        args=('dispute','unregistered claimant',7,'Wrong attribution')
    elif action=='correct':
        duty=r.duty(office,old,11,inspector)
        assert duty['overdue'] and len(duty['pending'])==1
        args=('correct',old['challenge'],11,int(duty['pending'][0]))
    else:
        raise ValueError('Unknown test action')
    assert r.challenge(office,current,*args)=='withheld'
    position=r.challenge(office,old,*args)
    assert type(position) is int
    print(position)

"""Exercise the same installed Builder through bin/worldmodel on temporary copies."""
from hashlib import sha256
import json
from pathlib import Path
import shutil
import subprocess
import tempfile

if not __debug__:
    raise RuntimeError("enable checks")
root = Path(__file__).resolve().parent
guide = root/'bin/worldmodel'
method = root/'builder/dist/src/method/standards'
runtime = method/'candidate/development/guided'


def call(work, *args, code=0):
    p = subprocess.run([guide,work,*args],text=True,capture_output=True,timeout=75)
    if p.returncode != code:
        raise RuntimeError((p.args,p.returncode,p.stdout[:500],p.stderr[:500]))
    answer = json.loads(p.stdout)
    if 'mayLaunch' in answer:
        assert answer['mayLaunch'] is False
    return answer


def put(p,data):
    p.write_text(json.dumps(data,indent=2)+'\n')


def read(p):
    return json.loads(p.read_bytes())


with tempfile.TemporaryDirectory(prefix='stdo beta ') as tmp:
    work = Path(tmp)/'new'
    shutil.copytree(root/'starter',work)
    catalog = call(work)
    rules = read(runtime/'rules.json')
    assert catalog['profiles']['worldmodel']['version']==rules['worldmodel']['version']
    stages = [r['stage'] for r in rules['worldmodel']['stages']]
    assert stages == ['discover','observe','interpret','construct','challenge','assure','maintain']
    assert catalog['actions'] == ['new','inspect','maintain']
    draft = call(work,'--request','start.json')
    assert draft['format']=='stdo.guided/2' and draft['payload']['standing']=='draft'
    put(work/'work.json',draft)
    inspect = ('--request','inspect.json','--reader','reader','--at','420')
    new = call(work,*inspect,code=1)
    assert new['structure']=='satisfied' and not new['assessment']['accepted']
    back = Path(tmp)/'Back'
    shutil.copytree(root/'back',back)
    evidence = back/'observation.json'
    transcription = read(evidence)
    assert transcription['counts'][0]==5 and sum(transcription['counts'])==57
    model = read(back/'work.json')
    assert model['scope']['revision'] == transcription['revision']
    seen, = model['payload']['observations']
    assert seen['revision']==sha256(evidence.read_bytes()).hexdigest()
    assert seen['value']==transcription['counts'][0] and seen['pointer']=='/counts/0'
    withheld = call(back,*inspect,code=1)
    assert withheld['standing']=='withheld' and withheld['structure']=='satisfied'
    assert withheld['measured']['fields']=={'forward':'access_withheld'}
    assert withheld['measured']['reopen']==['first-count'] and not withheld['assessment']['accepted']
    del model['payload']['entities'][0]['surfaces']['ambiguity']
    put(back/'work.json',model)
    malformed=call(back,*inspect,code=2)
    assert 'ambiguity' in json.dumps(malformed)
    model = read(root/'back/work.json')
    model['payload']['claims'][0]['evidence']=['missing']
    put(back/'work.json',model)
    broken=call(back,*inspect,code=2)
    assert 'first-count' in json.dumps(broken) or 'missing' in json.dumps(broken)
    example = Path(tmp)/'example'
    shutil.copytree(root/'example',example)
    pin = (example/'demo.pin').read_text().strip()
    ok=call(example,*inspect,'--pin',pin)
    assert set(ok['assessment']['accepted'])==set(stages)
    assert ok['constitutional']['permission'] is False and not ok['mayLaunch']
    denied=call(example,*inspect,'--pin','0'*64,code=2)
    assert 'digest' in json.dumps(denied) or 'pin' in json.dumps(denied) or 'register' in json.dumps(denied)
    expired=call(example,'--request','inspect.json','--reader','reader','--at','500','--pin',pin,code=2)
    assert 'inactive register' in expired['reason']
    before = read(example/'coverage.json')
    before['complete']=False
    put(example/'coverage.json',before)
    changed=call(example,*inspect,'--pin',pin,code=1)
    assert 'covered' in changed['measured']['reopen'] and 'hold' in changed['measured']['reopen']
    print(json.dumps(dict(stages=stages,starter=new['standing'],back=withheld['standing'],
        omittedAspect=malformed['reason'],brokenReference=broken['reason'],incorrectPin=denied['reason'],
        expired=expired['reason'],changedReopens=changed['measured']['reopen'],
        demo=ok['standing'],permission=ok['constitutional']['permission'],mayLaunch=ok['mayLaunch']),indent=2))

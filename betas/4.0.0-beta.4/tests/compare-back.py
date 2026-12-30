"""Match evaluated Lean values to exact exchange fields, independent of display order."""
from pathlib import Path
import json,sys
from copy import deepcopy

root = Path(sys.argv[1])
model = json.loads((root/'back/work.json').read_bytes())
study = json.loads((root/'back/observation.json').read_bytes())
values = json.loads(Path(sys.argv[2]).read_bytes())
ref = {k:model['scope'][k] for k in ('owner','context','revision','subject')}

def same(data):
    return (all(data[k] == ref for k in ('control','observation','scope'))
            and data['basis']==model['scope']['basis']
            and data['question']==model['purpose']['question']
            and data['sourceRevision']==study['revision']==ref['revision']
            and data['counts']==study['counts'])

if not same(values):
    raise ValueError('evaluated reference or observation mismatch')
for k in ('control','scope','observation'):
    wrong=deepcopy(values)
    r=wrong[k]
    r['owner'],r['context']=r['context'],r['owner']
    if same(wrong):
        raise ValueError('accepted swapped '+k)
wrong=deepcopy(values)
wrong['counts'][1]+=1
if same(wrong):
    raise ValueError('accepted changed visit count')
print('Three scoped references, purpose, source revision, basis and nine counts matched. Four adverse controls rejected.')

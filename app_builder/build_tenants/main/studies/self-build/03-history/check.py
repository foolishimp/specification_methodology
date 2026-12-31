"""Read retained evidence only. Optional argument names a rebuilt HTML file."""
import hashlib
import json
from pathlib import Path
import sys

if not __debug__:
    raise SystemExit("Run without -O")
base = Path(__file__).resolve().parent
def digest(data):
    return hashlib.sha256(data).hexdigest()

for line in (base/'SHA256SUMS').read_text().splitlines():
    expected, name = line.split('  ')
    assert digest((base/name).read_bytes()) == expected, name
for stage in ('expectations', 'qa1', 'qa2'):
    folder = base.parent/'reviews'/stage
    receipt = json.loads((folder/'receipt.json').read_bytes())
    for name in (['review.md'] if stage == 'expectations' else
                 ['review.md', 'inputs.sha256', 'context.sha256']):
        assert digest((folder/name).read_bytes()) == receipt['sha256'][name], (stage,name)

source = base.parent/'01-observation'
probe = (source/'observe.mjs').read_bytes()
for line in (base/'probe.diff').read_bytes().splitlines(True):
    if line.startswith(b'-'):
        old = line[1:]
        assert probe.count(old) == 1
    elif line.startswith(b'+'):
        probe = probe.replace(old,line[1:])
assert digest(probe) == '6344fa5da564749ce9d638c00926355403bb018df794ff921575be390f2970ee'
past = json.loads((base/'observations.json').read_bytes())
now = json.loads((source/'results/observations.json').read_bytes())
assert past['build'] == 'ca07ef92d546bf9c2c76353e531dc815828bdfb8'
assert now['build'] == 'ed2828d2afb4'
assert past['htmlSHA256'] == 'a545e504b6e3621cc6dd1d221bd6f76379e2636331daa22828ac6a92ae044e99'
if len(sys.argv) == 2:
    assert digest(Path(sys.argv[1]).read_bytes()) == past['htmlSHA256']
else:
    assert len(sys.argv) == 1

def outcomes(report, revision):
    result = {}
    assert len(report['runs']) == 6
    for width in (1344,390):
        for phase, first in [('Tab',4+revision),('Shift+Tab',18+revision)]:
            run, = [r for r in report['runs'] if (r['width'],r['phase']) == (width,phase)]
            assert run['writes'] == run['mutations'] == run['errors'] == []
            assert run['reopened']['current'] == f'row-["stdo-builder","{revision}","probe"]'
            assert run['counts'][0] == first
            assert len(run['visits']) == len(run['counts']) == 9
            for i,v in enumerate(run['visits']):
                assert v['trail'] == 8-i and v['disabled'] == (i == 8)
                assert v['activation'] == 'Enter' and v['stops'][-1] == 'Back'
                assert len(v['stops']) == v['count'] == run['counts'][i]
                result[width,phase,i] = (v['heading'],v['layer'],v['query'],v['trail'],v['disabled'])
    return result

assert outcomes(past,1) == outcomes(now,2)
print("Receipts and probe verified. 36 matching Back outcomes, zero traversal writes.")

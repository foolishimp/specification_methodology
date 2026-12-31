"""Verify both review packets and the local comparison without a new build."""
import hashlib
import json
from pathlib import Path
import re
import subprocess
import tarfile
from tempfile import TemporaryDirectory

if not __debug__:
    raise SystemExit('Use a Python interpreter with assertions enabled')
root = Path(__file__).resolve().parent
app = root.parents[2]
design = app/'build_tenants/main/design/induction'
host = app/'build_tenants/main/studies/project-play'


def sha(data):
    return hashlib.sha256(data).hexdigest()


def manifest(file):
    rows = [line.split('  ', 1) for line in file.read_text().splitlines()]
    pins = {name: digest for digest, name in rows}
    assert len(pins) == len(rows)
    return pins


for base, file in [(app, root/'INPUTS.sha256'), (root, root/'SHA256SUMS')]:
    for name, digest in manifest(file).items():
        assert sha((base/name).read_bytes()) == digest, name

for step in ['initial', 'recheck']:
    folder = root/'review'/step
    receipt = json.loads((folder/'receipt.json').read_bytes())
    assert receipt['model'] == 'claude-fable-5-2' and receipt['tools'] == []
    for name, digest in receipt['sha256'].items():
        assert sha((folder/name).read_bytes()) == digest, name
    pins = manifest(folder/'subject.sha256')
    packet = (folder/'assignment.md').read_bytes() + (folder/'subject.sha256').read_bytes()
    with tarfile.open(folder/'subject.tar.gz') as archive:
        files = [f.name for f in archive if f.isfile()]
        assert sorted(files) == sorted(pins)
        for name, digest in pins.items():
            data = archive.extractfile(name).read()
            assert sha(data) == digest, name
            packet += ('\n--- '+name+' ---\n').encode() + data
    assert sha(packet) == receipt['packet']
    print(step, len(pins), 'subjects, assignment and response verified')

# Check that the delivered substance matches the revised packet as well as
# verifying the packet internally. Two supporting excerpts have distinct names.
for path in [root/'INPUTS.sha256', root/'PRODUCT-addition.md', root/'product.patch',
             *[design/name for name in ['requirements.md','Return.lean','journey.mjs',
                                       'compare.mjs','model.mjs','browser.mjs','verify.sh']],
             *[root/'evidence'/name for name in ['actual.json','requests.json','lean.json',
               'cases.json','play.json','browser.json','comparison.json','axioms.txt',
               'toolchain.txt','common-build.log','lake-manifest.json','lean-toolchain']],
             root/'project/models.json',root/'project/project.json',
             host/'app.jsx', host/'visits.mjs', host/'candidate/selection.ts',
             app/'.ai-workspace/tickets/backlog/T-051-investigation-continuity.md']:
    assert sha(path.read_bytes()) == pins['subjects/'+path.name], path
assert sha((host.parent/'one-world-play/model.mjs').read_bytes()) == pins['subjects/predecessor.mjs']
assert sha((root/'review/initial/review.md').read_bytes()) == pins['subjects/earlier-assessment.md']
for doc in [root/'README.md',root/'index.html',design/'requirements.md']:
    for dest in re.findall(r'\]\(([^)]+)\)|href="([^"]+)"',doc.read_text()):
        path,_,frag = ''.join(dest).partition('#')
        target = (doc.parent/path).resolve() if path else doc
        assert target.is_file(),(doc,dest)
        if frag and target.suffix == '.md':
            headings = re.findall(r'^#{1,6} (.+)$',target.read_text(),re.M)
            assert any(re.sub(r'[^\w -]','',t.lower()).replace(' ','-')==frag for t in headings),dest
        if frag and target == doc and doc.suffix == '.html':
            assert 'id="'+frag+'"' in doc.read_text(), dest
with TemporaryDirectory() as scratch:
    subprocess.run(['node',design/'report.mjs',scratch],check=True)
    assert (Path(scratch)/'index.html').read_bytes() == (root/'index.html').read_bytes()
print('Revised subject, local links and regenerated comparison agree')

# The observations below postdate the review. Keep them out of its claims.
supplement = root/'supplement'
with TemporaryDirectory() as scratch:
    subprocess.run(['node',design/'observe.mjs',scratch],check=True)
    for file in ['assembled.sha256','missing.json','conflict.json','inspector.json','premises.json']:
        assert (Path(scratch)/file).read_bytes() == (supplement/file).read_bytes(), file
    yes, unavailable, other = json.loads((supplement/'outcomes.json').read_bytes())
    assert yes == json.loads((root/'evidence/lean.json').read_bytes())[2]
    assert unavailable == other == dict(moved=False,returned='start',selected='start',targets=[])
    import sys
    if len(sys.argv)>1:
        consumer=Path(sys.argv[1]).resolve()
        for lock in ['lean-toolchain','lake-manifest.json']:
            assert (consumer/lock).read_bytes()==(root/'evidence'/lock).read_bytes()
        observed = subprocess.check_output(['lake','env','lean','-DwarningAsError=true','--run',
            design/'Return.lean',Path(scratch)/'premises.json'],cwd=consumer)
        assert observed == (supplement/'outcomes.json').read_bytes()
        print('Replayed the two isolated Lean challenges against the positive control')
print('Additional Inspector readbacks, assembled input digests and model-only controls verified')

"""Local T-039 post-review checks. Run with Python 3.13 -IB."""
import gzip
import json
import re
import subprocess
import tempfile
import zipfile
from datetime import datetime, timezone
from hashlib import sha256
from pathlib import Path

here = Path(__file__).resolve().parent
study = here.parent
root = study.parents[3]
reviews = study / 'reviews'
offline = study / '05-offline'
prefix = 'build_tenants/main/dist/multiverse-lab/self-build/'

def log(*args):
    print(datetime.now(timezone.utc).isoformat(timespec='milliseconds'), *args, flush=True)

def digest(path):
    return sha256(path.read_bytes()).hexdigest()

def check(path, expected):
    if digest(path) != expected:
        raise ValueError(path)

def pins(path):
    rows = [line.split('  ', 1) for line in path.read_text().splitlines()]
    result = {name: value for value, name in rows}
    assert len(rows) == len(result)
    return result

def read(path):
    return json.loads(path.read_bytes())

if not __debug__:
    raise RuntimeError('Assertions required')
check(here/'reopened.txt', '14ac99dac1548916a84a87ec74c64a8366c6921906d703870a93d7a529524717')
check(here/'review-times.json', 'b1b3d96f9279988e2f2b7b7bb980d175dbcd0d478e556c5ddd617ea87695ce05')
check(reviews/'qa5/receipt.json', '726eabe1298fb1c0f166b00ddc5a85bb497acb57234d95dac00cec9e30131d8e')
rows = read(here/'review-times.json')
assert [r['subject'] for r in rows] == 'qa1 qa2 qa3 qa4 qa4r qa4s qa5'.split()
for r in rows:
    folder = reviews/r['subject']
    receipt = read(folder/'receipt.json')
    assert receipt['reviewer'] == r['model'] == 'claude-fable-5-2'
    assert receipt['kind'] == 'read-only'
    for key in ('session','duration_ms'):
        assert receipt[key] == r[key]
    for key, name in zip(('review','inputs','context'), ('review.md','inputs.sha256','context.sha256')):
        assert receipt['sha256'][name] == r[key+'_sha256']
        check(folder/name, r[key+'_sha256'])
    assert r['written_at'] <= r['review_file_created'] <= r['receipt_file_created']
    log(r['subject'], r['written_at'], 'receipt and three pins matched')
prior = pins(reviews/'qa4s/context.sha256')['PRIOR.md']
assert prior == 'cb13282720fd724159d6098bbdc2e420575d992bdff7c2e3c7d564ba87e079ee'
log('QA4s context references PRIOR.md', prior)
inputs = pins(reviews/'qa5/inputs.sha256')
def subject(name):
    path = study/name
    check(path, inputs[path.relative_to(root).as_posix()])
    return path

grant = read(subject('05-intake/grant.json'))
check(subject('05-intake/authority.txt'), grant['authority'])
ticket = subject('05-intake/proof/receipt.json')
obs = read(ticket)
check(subject('05-intake/grant.json'), obs['attempt']['grant'])
assert grant['scope'] == 'one-private-backlog-ticket/1' and obs['replyState'] == 'acknowledged'
first = json.loads(gzip.decompress(subject('05-first/pair/report.json.gz').read_bytes()))
last = read(subject('05-results/raw/pair.json'))
def utc(epoch):
    return datetime.fromtimestamp(epoch, timezone.utc).isoformat().replace('+00:00','Z')

expiry = utc(grant['expires'])
assert expiry == '2026-12-28T20:08:29Z'
assert grant['expires']-900 < obs['attempt']['reserved'] <= obs['observed']
previous = utc(obs['observed'])
log('acknowledged', previous, 'expiry', expiry)
for row, decision, report in [(rows[4],'19:57:14',first),(rows[5],'20:05:07',last)]:
    # Decision times are the Executive's account, supplied after the runs.
    time = '2026-12-28T'+decision+'.000Z'
    assert previous < row['written_at'] <= row['receipt_file_created'] < time < report['start'] < report['end'] < expiry
    assert report['inputs']['receipt'] == digest(ticket)
    assert report['inputs']['review'] == grant['packet']
    log(row['subject'], 'reported decision', time, 'assembly', report['start'], report['end'])
    previous = report['end']

context = pins(reviews/'qa5/context.sha256')
expected = {k.removeprefix(prefix):v for k,v in context.items() if k.startswith(prefix)}
assert len(expected) == 50 and not any(k.startswith(prefix) for k in inputs)
def inventory(base):
    actual = {}
    for path in base.rglob('*'):
        assert not path.is_symlink()
        if not path.is_dir():
            assert path.is_file()
            actual[path.relative_to(base).as_posix()] = digest(path)
    assert actual == expected, base
    log(base, '50/50 QA5 context matches')

inventory(root/prefix)
archive = offline/'Multiverse.zip'
check(archive, 'd826a8d781a3b528b7256c780d361686eb4e8ac5f60aa5b0a0ee5c16c57e8f1a')
check(offline/'verify.py', '2e1b6b1bd254e77c3096388cb39ac5389f7b5ab13940db881bac51274cebdc5d')
subprocess.run(['python3.13','-IB','verify.py'], cwd=offline, check=True)
with tempfile.TemporaryDirectory(dir='/private/tmp', prefix='mv-readback-') as tmp:
    with zipfile.ZipFile(archive) as z:
        assert sorted(z.namelist()) == sorted('Multiverse/'+name for name in expected)
        z.extractall(tmp)
    pair = Path(tmp)/'Multiverse'
    inventory(pair)
    tags = []
    for kit in ('seed','successor'):
        for file in ('manifest.json','proxy.mjs','index.html','embed.html'):
            path = pair/kit/file
            tag = ''
            if file.endswith('.html'):
                tag, = re.findall(r'<meta name="multiverse-build" content="([0-9a-f]+)">', path.read_text())
                tags.append(tag)
            log(kit, file, digest(path), tag)
    assert tags == ['ed2828d2afb4','35616f312337','e5845170a37c','35616f312337']
    assert expected['seed/proxy.mjs'] == expected['successor/proxy.mjs']
    assert expected['seed/embed.html'] != expected['successor/embed.html']
    (pair/'report.json').write_bytes((pair/'files/builds.json').read_bytes())
    def replay(script, *extra):
        cmd = ['node',str(subject(script)),'--pair',str(pair),*extra]
        log(*cmd)
        return subprocess.check_output(cmd, cwd=root)
    summary = replay('05-results/verify.mjs')
    assert summary == subject('05-results/summary.json').read_bytes()
    log('summary matched',sha256(summary).hexdigest())
    output = replay('05-next/recheck.mjs','--browser',str(pair/'files/comparison.json'))
    print(output.decode(),end='',flush=True)
    def events(data):
        return [line.split(' ',1)[1] for line in data.decode().splitlines()[1:]]
    assert events(output) == events((here/'reopened.txt').read_bytes())
    log('Operator events matched excluding scratch header and timestamps')

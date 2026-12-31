"""Offline only. Challenge the four-argument reader in fresh processes."""
from hashlib import sha256
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
PROOF = HERE / 'proof'
PIN = '6f81b250e6edeaedf8366bb76dac9705aab30283a9317fba43b06ad80b55ffa1'
PROPOSAL = '5f01399d6d22dcd4b63fc4c3da7b066a6533bee07ad37e002846c451f04dd539'


def digest(data):
    return sha256(data).hexdigest()


def verify(folder, code, pin=PIN, script='verify.mjs'):
    result = subprocess.run(['node', script, folder/'review.json', PROPOSAL, folder, pin],
                            cwd=HERE, capture_output=True)
    assert result.returncode == code, (script, result)
    if code:
        assert result.stderr == b'Historical match unconfirmed.\n'
    else:
        print(result.stdout.decode().strip())


subprocess.run(['./delta.sh'], cwd=HERE, check=True)
raw = (PROOF/'receipt.json').read_bytes()
r = json.loads(raw)
a = r['attempt']
grant = (PROOF/'grant.json').read_bytes()
g = json.loads(grant)
assert digest(grant) == a['grant'] and a['reserved'] <= r['observed'] < g['expires']
assert g['case'] == 'mv-intake-8S6dXKp2' and g['scope'] == 'one-private-backlog-ticket/1'
assert g['authority'] == 'T-039-synthetic' and g['qa'] is None
assert g['packet'] == a['packet'] and g['proposal'] == PROPOSAL
assert subprocess.check_output(['node', 'synthetic.mjs'], cwd=HERE) == (PROOF/'review.json').read_bytes()
assert r['replyState'] == 'acknowledged' and r['reply'].endswith('run ..\n')
assert r['reply'].encode() == (PROOF/'reply.txt').read_bytes()
event = json.loads((PROOF/'events.log').read_bytes())
assert event['event'] == 'ticket written' and event['path'] == r['path']
assert event['ticket'] == Path(r['path']).stem
verify(PROOF, 0)
old = '../03-intake/verify.mjs'
verify(PROOF, 2, PIN, old)
with TemporaryDirectory(dir=HERE) as scratch:
    folder = Path(scratch)
    for name in ('review.json', 'receipt.json', 'ticket.md', 'ticket.sha256', 'preview.json'):
        (folder/name).write_bytes((PROOF/name).read_bytes())
    verify(folder, 0)
    for file in list(folder.iterdir()):
        data = file.read_bytes()
        file.unlink()
        verify(folder, 2)
        file.write_bytes(data+b' ')
        verify(folder, 2)
        file.write_bytes(data)
    for suffix in (b'.', b'...', b'. .'):
        changed = raw.replace(b'run ..\\n', b'run '+suffix+b'\\n')
        assert changed != raw
        (folder/'receipt.json').write_bytes(changed)
        verify(folder, 2, digest(changed))
        if suffix == b'.':
            verify(folder, 0, digest(changed), old)
print('Rejected five omissions, five alterations and three re-pinned reply variants. Old reader reversed the punctuation result.')

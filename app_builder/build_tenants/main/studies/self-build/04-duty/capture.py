"""Historical T-039 synthetic read only. No arbitrary targets. Local Writer produced this observation."""
from pathlib import Path
import hashlib
import json
import runpy
import sys
import time

HERE = Path(__file__).resolve().parent
CASE = Path('/private/tmp/mv-intake-h8qpnr56')
SUBJECT = 'f3861840a3de7a8704cf8f47c8a71f981c22bc0fcd0f69078e00e796d9e1d93e'
CANDIDATE = '3ee3476d11ba3859649f5d3df4d6034d53ae287309c625923d1bef3e97ae6a66'
TICKET = '261229-060212-7c35-proposal-synthetic-colour-swatch'
LANE = '.ai-workspace/tickets/backlog/' + TICKET + '.md'
PROPOSAL = '5f01399d6d22dcd4b63fc4c3da7b066a6533bee07ad37e002846c451f04dd539'


def sha(data):
    return hashlib.sha256(data).hexdigest()


def require(ok):
    if not ok:
        raise ValueError('hold')


def check_access(key):
    require(1798486361 <= time.time() < 1798486661 and
            sha(key) == '0c6641d5a94e6c93d378771d53255f1bf68f4d24c57bc35e47cbb292a44dbdcb')


def capture(key):
    check_access(key)
    script = HERE.parent / '03-intake/intake.py'
    require(sha(script.read_bytes()) == CANDIDATE)
    a = runpy.run_path(str(script))
    read = a['read']
    attempt = CASE / 'attempt'
    root = attempt / 'app_builder'
    grant = read(CASE / 'grant.json', SUBJECT)
    require(read(CASE / 'REVOKED') == b'' and not (CASE / 'proof').exists())
    before = read(attempt / 'before.json')
    record = json.loads(before)
    require(record['grant'] == SUBJECT and record['origin']['checkout'] ==
            '1e0f0c9e39eb90b8d1b4a47bfb53d19307b169c13da831a202bc4a14e95fc20d')
    # Frozen fixture checks use read-only Git with optional locks disabled.
    frozen = a['tree'](root)
    require(a['check_board'](root, TICKET) == record['origin'])
    files = {'grant.json': grant, 'before.json': before,
             'review.json': read(CASE / 'review.json', a['SYNTHETIC']),
             'reply.txt': read(attempt / 'reply.txt'),
             'ticket.md': read(root / LANE, PROPOSAL),
             'marker': read(root / a['LOCAL'] / 'written' / TICKET),
             'events.log': read(root / a['LOCAL'] / 'events.log')}
    require(frozen == a['tree'](root))
    receipt = dict(producer='T-039 local Writer via 04-duty/capture.py', observed=int(time.time()),
                   candidate=CANDIDATE, path=LANE, boardTree=frozen, origin=record['origin'],
                   files={name: sha(raw) for name, raw in files.items()},
                   standing='synthetic historical read only', reply='adapter refused', delivery='unknown')
    files['observation.json'] = a['encode'](receipt)
    check_access(key)
    return {name: raw.decode() for name, raw in files.items()}


if __name__ == '__main__':
    try:
        print(json.dumps(capture(sys.stdin.buffer.read(33))))
    except Exception:
        sys.exit('Hold. Outcome unknown. Preserve original clock and escalate to operator.')

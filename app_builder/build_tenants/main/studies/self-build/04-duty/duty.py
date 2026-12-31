"""Read only the retained synthetic observation. The caller supplies simulated standing."""
from pathlib import Path
import hashlib
import json
import runpy

HERE = Path(__file__).resolve().parent
c = runpy.run_path(str(HERE / 'capture.py'))
sha, require = c['sha'], c['require']
PIN = 'd3aae78a671dfc8fc8cce47eb7e82f53417fe6b7e632efb5179894477855a8d2'
# Fixed simulation, seconds from the original reservation. Restart cannot extend it.
TRIGGER = 1798486331
DUE = TRIGGER + 120
SCOPE = (c['SUBJECT'], c['LANE'], PIN)
READER = ('synthetic examiner', 'local evidence only', SCOPE, 1798486361, 1798486661)


def retained(name):
    path = HERE / 'proof' / name
    require(path.resolve(strict=True) == path and path.is_file() and path.stat().st_nlink == 1)
    return path.read_bytes()


def verify(load):
    raw = load('observation.json')
    require(sha(raw) == PIN)
    obs = json.loads(raw)
    files = {}
    for name, digest in obs['files'].items():
        files[name] = load(name)
        require(sha(files[name]) == digest)
    script = HERE.parent / '03-intake/intake.py'
    require(sha(script.read_bytes()) == obs['candidate'] == c['CANDIDATE'])
    a = runpy.run_path(str(script))
    grant = json.loads(files['grant.json'])
    before = json.loads(files['before.json'])
    require(before['basis'] == a['basis']() and before['origin'] == obs['origin']
            and before['before'] == a['EMPTY'] and sha(before['registry'].encode()) == a['REGISTRY'])
    require(before['grant'] == sha(files['grant.json']) == c['SUBJECT']
            and grant['case'] == c['CASE'].name and before['reserved'] == TRIGGER
            and TRIGGER < grant['expires'] < obs['observed'])
    packet, preview = a['preview'](HERE / 'proof/review.json', c['PROPOSAL'])
    require(packet == before['packet'] == grant['packet'] == sha(files['review.json']) == a['SYNTHETIC'])
    ticket = files['ticket.md']
    require(before['proposal'] == grant['proposal'] == sha(ticket) == c['PROPOSAL']
            and ticket == preview['words'].encode())
    blob = hashlib.sha1(b'blob %d\0' % len(ticket) + ticket).hexdigest()
    require(files['marker'] == (blob + '\n').encode() and blob[:4] == c['TICKET'][14:18])
    event = json.loads(files['events.log'])
    require(event['event'] == 'ticket written' and event['ticket'] == c['TICKET']
            and event['path'] == obs['path'] == c['LANE'])
    # A diagnostic only. Reply text never substitutes for ticket bytes.
    expected = (f"The ticket {c['TICKET']} is written in the backlog, at {c['LANE']}.\n"
                "Next: start a run, stdo-builder run .\n").encode()
    require(files['reply.txt'] == expected[:-1] + b'.\n' and files['reply.txt'] != expected)
    return obs['observed']


def reconcile(now, standing, revoked, load=retained):
    result = dict(trigger=TRIGGER, due=DUE, scope=SCOPE, status='hold', current='unknown',
                  historical='unknown', reply='unverified', delivery='unknown',
                  remedy='overdue without proof' if now >= DUE else 'pending',
                  route='operator for independent examination and empowered decision')
    def admitted():
        return standing == READER and READER[3] <= now < READER[4] and revoked() is False
    try:
        if admitted():
            observed = verify(load)
            if admitted() and observed <= now:
                result.update(historical='exact backlog record', reply='mismatch', observed=observed)
    except Exception:
        pass  # No diagnostics from unavailable or withheld data cross the boundary.
    return result

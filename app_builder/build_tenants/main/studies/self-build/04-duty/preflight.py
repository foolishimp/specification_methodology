"""Read-only contract test of the later CLI. All case I/O and preview are doubles."""
from pathlib import Path
import runpy
import time

here = Path(__file__).resolve().parent
c = runpy.run_path(str(here / 'capture.py'))
script = here.parent / '03-intake/intake.py'
check, sha = c['require'], c['sha']
check(sha(script.read_bytes()) == c['CANDIDATE'])
a = runpy.run_path(str(script))
state = a['main'].__globals__
case = Path('/nonexistent/simulation')
# Opaque test bytes force the separate-record branch. No application text.
packet, proposal = sha(b'packet'), sha(b'proposal')
records = {'review.json': b'packet', 'authority.txt': b'simulated operator', 'qa.txt': b'simulated review'}
grant = dict(case=case.name, scope='one-private-backlog-ticket/1', packet=packet,
             proposal=proposal, authority=sha(records['authority.txt']), qa=sha(records['qa.txt']),
             expires=int(time.time()) + 60)


def read(path, expected=None):
    data = files[path.name]
    check(expected is None or sha(data) == expected)
    return data


def stop(*args):
    raise RuntimeError('unexpected operation')


def preview(path, expected):
    check(path == case / 'review.json' and expected == proposal)
    return packet, {}


state.update(private=lambda path: check(path == case), preview=preview, read=read,
             command=stop, installation=stop, fixture=stop, save=stop, export=stop)
for mode in ['missing QA', 'changed authority', 'same record', 'wrong revision', 'expired', 'valid shape']:
    files = records.copy()
    g = grant.copy()
    if mode == 'missing QA':
        del files['qa.txt']
    elif mode == 'changed authority':
        files['authority.txt'] += b' '
    elif mode == 'same record':
        files['qa.txt'], g['qa'] = files['authority.txt'], g['authority']
    elif mode == 'wrong revision':
        g['packet'] = sha(b'other')
    elif mode == 'expired':
        g['expires'] = 1
    files['grant.json'] = a['encode'](g)
    pin = sha(files['grant.json'])
    try:
        result = a['authorize'](case, proposal, pin)
    except (KeyError, ValueError):
        check(mode != 'valid shape')
    else:
        check(mode == 'valid shape' and result == (packet, {}))
print('Simulated separate-record authorization shape passed, five faults held')

# Intercept dispatch before any operation, even observation.
calls = []
class End(Exception):
    pass


def intercept(*args):
    calls.append(args)
    raise End


state.update(take=intercept, observe=stop)
try:
    a['main'](['take', str(case), proposal, pin])
except End:
    pass
check(calls == [(case, proposal, pin)])
print('CLI argument order reached the inert boundary once. No actual intake tested here.')

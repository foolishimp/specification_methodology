"""One real synthetic write in a fresh private case. Never pointed at an existing checkout."""
from pathlib import Path
import hashlib
import json
import os
import runpy
import subprocess
import sys
import tempfile
import time

HERE = Path(__file__).resolve().parent
SCRIPT = HERE / 'intake.py'
PYTHON = [sys.executable, '-IB']
EXPECTED = '5f01399d6d22dcd4b63fc4c3da7b066a6533bee07ad37e002846c451f04dd539'
FIXTURE = '1f2fbe195af7fa3073c4102ff8b64e7c84677db6be342809e022364d980cb4e5'


def require(ok, message):
    if not ok:
        raise SystemExit(message)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def challenge(case, pin):
    # Substitute only an observation. Leave every byte on the actual board alone.
    adapter = runpy.run_path(str(SCRIPT))
    root = case/'attempt/app_builder'
    frozen = adapter['tree'](root)
    original = adapter['read']
    for mode in ['changed', 'missing', 'basis', 'checkout', 'grant', 'duplicate', 'repeat export']:
        def fault(path, expected=None):
            raw = original(path, expected)
            if path.name == 'before.json' and mode in ('basis', 'checkout', 'grant'):
                record = json.loads(raw)
                if mode == 'basis':
                    record['basis']['method'] = 'old'
                elif mode == 'checkout':
                    record['origin']['checkout'] = '0'*64
                else:
                    record['grant'] = '0'*64
                return adapter['encode'](record)
            if path.parent.name == 'backlog' and expected == EXPECTED:
                if mode == 'missing':
                    raise FileNotFoundError
                if mode == 'changed':
                    return raw+b' '
            return raw
        state = adapter['observe'].__globals__
        state['read'] = fault
        try:
            verb = {'duplicate':'take', 'repeat export':'recover'}.get(mode,'status')
            adapter['main']([verb, str(case), EXPECTED, pin])
        except (ValueError, FileNotFoundError, FileExistsError) as e:
            print('Refused', mode, type(e).__name__)
        else:
            raise SystemExit('accepted '+mode)
        finally:
            state['read'] = original
        require(adapter['tree'](root) == frozen, 'board changed')
    print('Board bytes unchanged', frozen)


def test():
    os.umask(0o077)
    case = Path(tempfile.mkdtemp(prefix='mv-intake-', dir='/private/tmp'))
    print('Keep private case until exported and checked', case, flush=True)
    raw = subprocess.check_output(['/opt/homebrew/bin/node', HERE / 'synthetic.mjs'], env={})
    require(sha(raw) == FIXTURE, 'changed synthetic packet')
    packet = case / 'review.json'
    packet.write_bytes(raw)
    grant = dict(case=case.name, scope='one-private-backlog-ticket/1', packet=FIXTURE, proposal=EXPECTED,
                 authority='T-039-synthetic', qa=None, expires=int(time.time())+3600)
    file = case / 'grant.json'
    def bind(g):
        file.write_text(json.dumps(g)+'\n')
        return sha(file.read_bytes())
    pin = bind(grant)
    print('Grant digest', pin, flush=True)

    def call(verb, code, digest=EXPECTED, license_pin=pin, **env):
        cmd = PYTHON + [SCRIPT, verb, case, digest, license_pin]
        r = subprocess.run(cmd, capture_output=True, env={**os.environ, **env})
        require(r.returncode == code, f'{verb} got {r.returncode}. {r.stderr.decode()}')
        if code:
            require(b'No confirmation.' in r.stderr, 'unexplained refusal')
        else:
            print(r.stdout.decode().strip(), flush=True)
        return r

    call('take', 2, '0'*64)
    call('take', 2, license_pin='0'*64)
    call('take', 2, license_pin=bind({**grant, 'expires':1}))
    call('take', 2, license_pin=bind({**grant, 'scope':'run'}))
    bind(grant)
    packet.write_bytes(raw+b' ')
    call('take', 2)
    packet.write_bytes(raw.replace(b'blue square', b'pink square'))
    call('take', 2)
    packet.write_bytes(raw)
    (case / 'REVOKED').touch()
    call('take', 2)
    (case / 'REVOKED').unlink()
    call('take', 2, STDO_BUILDER_SESSION_TEST='held')
    call('take', 2, STDO_BUILDER_PREFIX=str(case))
    call('take', 2, STDO_STORE=str(case))
    require(not (case/'attempt').exists(), 'effect before admission')
    print('Ten preflight refusals. No reservation.', flush=True)
    # Terminate only the adapter after the actual CLI has returned. Never manufacture a reply.
    interrupt = """
import os,runpy,sys
m=runpy.run_path(sys.argv[1])
real=m['command']
def interrupted(root,*args):
    output=real(root,*args)
    if args[1]=='ticket':
        os._exit(75)
    return output
m['take'].__globals__['command']=interrupted
m['main'](sys.argv[2:])
"""
    r = subprocess.run(PYTHON + ['-c', interrupt, SCRIPT, 'take', case, EXPECTED, pin])
    require(r.returncode == 75 and not (case/'attempt/reply.txt').exists(), 'interruption did not occur')
    print('Exit 75 after real CLI. No saved reply.', flush=True)
    require(b'already reserved' in call('take', 2).stderr, 'duplicate guard')
    call('status', 0)
    call('recover', 0)
    call('status', 0)
    call('status', 2, '0'*64)
    require(b'already reserved' in call('take', 2).stderr, 'second duplicate guard')
    board = case/'attempt/app_builder'
    require(len(list((board/'.ai-workspace/tickets').rglob('*.md'))) == 1, 'wrong ticket count')
    require(len((board/'.stdo-builder/local/events.log').read_bytes().splitlines()) == 1, 'event count')
    challenge(case, pin)
    print('One ticket and one log line. Duplicate refused twice. Wrong status digest refused.')


if __name__ == '__main__':
    test()

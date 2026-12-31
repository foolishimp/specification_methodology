"""Offline only. No case, Builder, Git, export or ticket command."""
from pathlib import Path
import runpy
import json

d = runpy.run_path(str(Path(__file__).resolve().with_name('duty.py')))
check, reconcile, reader = d['require'], d['reconcile'], d['READER']
load = d['retained']
now = 1798486383


def held(result):
    check(result['historical'] == result['current'] == result['delivery'] == 'unknown'
          and result['status'] == 'hold' and result['trigger'] == 1798486331
          and result['due'] == 1798486451 and result['scope'] == d['SCOPE'] and result['route'])


def loop():
    reads = []
    for role in [None, 'operator', json.loads(load('grant.json')), ('proxy', *reader[1:]),
                 (reader[0], 'write', *reader[2:]), (*reader[:2], 'other', *reader[3:])]:
        held(reconcile(now, role, lambda: False, reads.append))
    for t, denial in [(reader[3]-1, False), (reader[4], False), (now, True), (now, None)]:
        held(reconcile(t, reader, lambda: denial, reads.append))
    check(not reads)
    print('No evidence reads with absent, wrong, revoked, unknown or expired standing')
    def unavailable():
        raise OSError
    held(reconcile(now, reader, unavailable, reads.append))
    check(not reads)
    state = iter([False, True])
    held(reconcile(now, reader, lambda: next(state)))
    obs = json.loads(load('observation.json'))
    for name in ['observation.json', *obs['files']]:
        for fault in ['missing', 'altered']:
            def broken(n):
                if n != name:
                    return load(n)
                if fault == 'missing':
                    raise FileNotFoundError
                return load(n) + b' '
            held(reconcile(now, reader, lambda: False, broken))
    held(reconcile(now, reader, lambda: False, lambda n: load('reply.txt')))
    print('Mid-read withdrawal, 16 missing/changed records and reply alone held')
    for t in [now, d['DUE']]:
        result = reconcile(t, reader, lambda: False)
        check(result['historical'] == 'exact backlog record' and result['reply'] == 'mismatch'
              and result['current'] == result['delivery'] == 'unknown' and result['status'] == 'hold'
              and result['remedy'] == ('pending' if t == now else 'overdue without proof'))
        print(t, result['historical'], result['reply'], result['remedy'])
    missing = reconcile(d['DUE'], reader, lambda: False, lambda n: None)
    held(missing)
    check(missing['remedy'] == 'overdue without proof')
    late = reconcile(reader[4], reader, lambda: False)
    held(late)
    check(late['remedy'] == 'overdue without proof')


if __name__ == '__main__':
    loop()

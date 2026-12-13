#!/usr/bin/env python3
"""Write MANAGER_SOURCE.json for STDO 3.3.1-rc.1, the manager source record derive_dispositions.py reads.

Port of rc.31's s10a-manager-source.py with its roots made arguments. The predecessor is the manager of the
published cut 3.3.0-rc.31: the successor its own record names (the commit its wheel was built from, 8772eee24),
checked against that record, which the source tree holds at
specification_methodology/v3/.ai-workspace/work/STDO_3_3_RC31_2026-12-10/dispositions/MANAGER_SOURCE.json. The
successor is this cut's freeze. The difference is `git diff -U0` between the two over specification_methodology/v2,
and the records of this cut's manager runs.

usage: manager_source.py --repository R --freeze COMMIT --assets DIR --records W --out FILE [--version 3.3.1-rc.1]"""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess

SCOPE = 'SHA-256 of `git ls-tree -r <commit>:specification_methodology/v2`, which lists every blob id'
PRED_RECORD = 'specification_methodology/v3/.ai-workspace/work/STDO_3_3_RC31_2026-12-10/dispositions/MANAGER_SOURCE.json'
WHERE = {'wheel_content_check': 'manager/wheel-content-check.stdout', 'runtime': 'manager/runtime.stdout',
         'manager_tests': 'manager-tests/COMMANDS.json'}


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--repository', type=Path, required=True)
    p.add_argument('--freeze', required=True)
    p.add_argument('--assets', type=Path, required=True)
    p.add_argument('--records', type=Path, required=True)
    p.add_argument('--out', type=Path, required=True)
    p.add_argument('--version', default='3.3.1-rc.1')
    a = p.parse_args()
    git = lambda *x: subprocess.run(['git', '-C', str(a.repository), *x], capture_output=True, check=True).stdout  # noqa: E731
    sha = lambda f: hashlib.sha256(Path(f).read_bytes()).hexdigest()  # noqa: E731
    freeze = git('rev-parse', a.freeze + '^{commit}').decode().strip()

    def side(commit):
        return {'commit': commit, 'tree': git('rev-parse', f'{commit}:specification_methodology/v2').decode().strip(),
                'sha256': hashlib.sha256(git('ls-tree', '-r', f'{commit}:specification_methodology/v2')).hexdigest(),
                'sha256_scope': SCOPE}

    old = json.loads(git('show', f'{freeze}:{PRED_RECORD}'))
    predecessor = side(old['successor']['commit'])
    assert predecessor == old['successor'], (predecessor, old['successor'])
    v, pv = a.version, a.version.replace('-rc.', 'rc')
    names = (f'stdo_toolchain-{pv}-py3-none-any.whl', f'stdo-manager-constraints-v{v}-python313.txt',
             f'stdo-manager-runtime-v{v}-macos-arm64-cp313.zip')
    diff = git('diff', '-U0', predecessor['commit'], freeze, '--', 'specification_methodology/v2').decode().splitlines()
    m = {'predecessor': predecessor, 'successor': side(freeze),
         'successor_standing': f'the private cut of {v} (T-012: the manager of 3.3.0-rc.31 with packages A and B and '
                               'their follow-up, and its version moved; not published)',
         'successor_assets': [{'path': str(a.assets / n), 'sha256': sha(a.assets / n)} for n in names],
         'difference': {'files': git('diff', '--name-only', predecessor['commit'], freeze, '--',
                                     'specification_methodology/v2').decode().split(),
                        'changed_lines': [x for x in diff if x[:1] in ('+', '-') and not x.startswith(('+++', '---'))]}}
    for key, rel in WHERE.items():
        f = a.records / rel
        m['difference'][key] = {'path': str(f), 'sha256': sha(f)}
        if key == 'runtime':
            runtime = json.loads(f.read_text())
            m['difference'][key]['third_party_wheels_conserved'] = runtime['third_party_wheels_conserved']
            m['difference'][key]['third_party_wheels_added'] = runtime['third_party_wheels_added']
    a.out.parent.mkdir(parents=True, exist_ok=True)
    a.out.write_text(json.dumps(m, indent=2, ensure_ascii=False) + '\n')
    print('manager source', freeze, m['successor']['tree'], 'files', len(m['difference']['files']),
          'changed lines', len(m['difference']['changed_lines']))


if __name__ == '__main__':
    main()

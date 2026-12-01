#!/usr/bin/env python3
"""CONFORMANCE's discriminators take the ids of their own family (J1 to J52), by script.

usage: discriminators.py --root DIR

The integrated-assessment table of CONFORMANCE already numbers its rows J53
to J59, continuing the discriminator table's numbers. The discriminator table's
`No.` cells 1 to 52 become J1 to J52, and every citation `discriminator N`,
`discriminators N, M and K` or `discriminators N to M` in the payload's
authored Markdown names the ids, a range written out as its members. The script
refuses a table whose numbers are not 1 to 52 in order and any line count change.
"""
import argparse
import re
from pathlib import Path

CITE = re.compile(r'\b([Dd]iscriminators?) (\d+(?:(?:, | and | to |–)\d+)*)\b')


def ids(numbers):
    parts = re.split(r'(, | and | to |–)', numbers)
    values = [int(p) for p in parts[0::2]]
    glue = parts[1::2]
    out = []
    for k, v in enumerate(values):
        if k and glue[k - 1] in (' to ', '–'):
            out.extend(range(out[-1] + 1, v + 1))
        else:
            out.append(v)
    names = [f'J{v}' for v in out]
    return names[0] if len(names) == 1 else ', '.join(names[:-1]) + ' and ' + names[-1]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', required=True, type=Path)
    root = ap.parse_args().root
    path = root / 'standards/CONFORMANCE.md'
    lines = path.read_text(encoding='utf-8').split('\n')
    header = next(i for i, l in enumerate(lines) if l.startswith('| No. | Discriminator |'))
    k, i = 0, header + 2
    while lines[i].startswith('|'):
        k += 1
        if not lines[i].startswith(f'| {k} | '):
            raise SystemExit(f'CONFORMANCE.md:{i + 1}: row {k} is not numbered {k}')
        lines[i] = f'| J{k} | ' + lines[i][len(f'| {k} | '):]
        i += 1
    if k != 52:
        raise SystemExit(f'{k} discriminators, not 52')
    path.write_text('\n'.join(lines), encoding='utf-8')
    count = 0
    for page in sorted(root.rglob('*.md')):
        if 'frames' in page.relative_to(root).parts and page.name != 'README.md':
            continue
        text = page.read_text(encoding='utf-8')
        new, n = CITE.subn(lambda m: f'{m[1]} {ids(m[2])}', text)
        if n:
            if new.count('\n') != text.count('\n'):
                raise SystemExit(f'line count changed in {page}')
            page.write_text(new, encoding='utf-8')
            count += n
            print(f'{page.relative_to(root)}: {n}')
    print(f'discriminator rows given ids: {k}; citations: {count}')


if __name__ == '__main__':
    main()

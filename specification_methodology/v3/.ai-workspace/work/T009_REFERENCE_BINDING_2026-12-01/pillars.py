#!/usr/bin/env python3
"""Pillar cells cite the contributions by id: a declared transform; decides nothing.

usage: pillars.py ROOT [--check]

In every member under ROOT/standards, each row of a family table (the header
`| Id | Premises, with standing | ... | Pillar |`) and of FOUNDATIONS' index of
families (`| ID | Family | Table | Accounts for | Pillar |`) has its last cell,
the Pillar cell, rewritten: each contribution number `n` becomes its id `PL-n`,
and a range `a–b` becomes `PL-a to PL-b`. Any other cell content is refused.
The inverse is proof.py's `--pillar-ids`. With --check, nothing is written and
the count of cells that would change is printed.
"""
import re
import sys
from pathlib import Path

FAMILY_HEADER = re.compile(r'^\| Id \| Premises, with standing \|.*\| Pillar \|$')
INDEX_HEADER = re.compile(r'^\| ID \| Family \| Table \| Accounts for \| Pillar \|$')
CELL = re.compile(r'^(?:\d+(?:–\d+)?)(?:, \d+(?:–\d+)?)*$')


def cell_ids(cell):
    if not CELL.match(cell):
        raise SystemExit(f'not a Pillar cell of numbers: {cell!r}')
    parts = []
    for item in cell.split(', '):
        a, _, b = item.partition('–')
        parts.append(f'PL-{a} to PL-{b}' if b else f'PL-{a}')
    return ', '.join(parts)


def rewrite(text):
    out, table, changed = [], False, 0
    for line in text.split('\n'):
        if FAMILY_HEADER.match(line) or INDEX_HEADER.match(line):
            table = True
            out.append(line)
            continue
        if table and line.startswith('|---'):
            out.append(line)
            continue
        if table and line.startswith('| '):
            head, sep, last = line.rstrip().rstrip('|').rpartition('|')
            new = cell_ids(last.strip())
            out.append(f'{head}| {new} |')
            changed += 1
            continue
        table = False
        out.append(line)
    return '\n'.join(out), changed


def main(root, check=False):
    total = 0
    for path in sorted(Path(root, 'standards').rglob('*.md')):
        if 'frames' in path.parts:
            continue
        text = path.read_text(encoding='utf-8')
        new, changed = rewrite(text)
        if changed:
            total += changed
            print(f'{path.relative_to(root)}: {changed} cells')
            if not check:
                path.write_text(new, encoding='utf-8')
    print('cells', total)


if __name__ == '__main__':
    main(sys.argv[1], '--check' in sys.argv[2:])

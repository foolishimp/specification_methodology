#!/usr/bin/env python3
"""Give each family-table row an id and cite it in the consumers list, by script.

usage: rows.py --root DIR [--report FILE]

DIR is a payload tree (`build_tenants/common`). A family table is a table
whose header has the column `Consequence that follows`. Its family is the
FOUNDATIONS index row whose `Table` link names the section that holds it
(F1 to F22). Each row of the table, in its current order, gets the id
`F<n>-R<k>` in a new first column `Id`; an id, once given, is never
renumbered, and a later row takes the next free one. In the consumers list
that follows the table in the same section, each item `- Row k, ...` becomes
`- F<n>-R<k>, ...`, the id of the row it named; where the consumers are an
ordered list, one entry for each row, entry k becomes `- F<n>-R<k>: ...`. The script refuses a table
it cannot place in exactly one family, a consumers list whose items do not
name the rows 1 to N in order, and any line count change. A header with no
rows under it is the format that FOUNDATIONS states, not a family table;
its Id column is written by hand with the format's text.
"""
import argparse
import json
import re
from pathlib import Path

HEADING = re.compile(r'^(#{1,6}) (.+)$')
FENCE = re.compile(r'^ {0,3}(`{3,}|~{3,})')
LINK = re.compile(r'\[(?:[^\[\]]|\[[^\]]*\])*\]\(([^)\s]*)\)')


def slug(text):
    value = re.sub(r'<[^>]*>', '', text).replace('`', '').lower()
    return re.sub(r'\s', '-', re.sub(r'[^\w\-\s]', '', value))


def headings(lines):
    out, fence = [], None
    for i, line in enumerate(lines):
        f = FENCE.match(line)
        if f:
            fence = f[1][0] if fence is None else (None if fence == f[1][0] else fence)
            continue
        h = None if fence else HEADING.match(line)
        if h:
            out.append((i, len(h[1]), h[2], slug(h[2])))
    return out


def extent(heads, k, total):
    start, level = heads[k][0], heads[k][1]
    end = next((h[0] for h in heads[k + 1:] if h[1] <= level), total)
    return start, end


def family_index(root):
    lines = (root / 'standards/FOUNDATIONS.md').read_text(encoding='utf-8').split('\n')
    index = {}
    for line in lines:
        m = re.match(r'^\| (F\d+) \| [^|]+ \| ([^|]+) \|', line)
        if not m:
            continue
        link = LINK.search(m[2])
        if not link:
            raise SystemExit(f'index row {m[1]} has no table link')
        path, _, anchor = link[1].partition('#')
        member = f'standards/{path}' if path else 'standards/FOUNDATIONS.md'
        index[m[1]] = (member, anchor)
    return index


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument('--root', required=True, type=Path)
    ap.add_argument('--report', type=Path)
    args = ap.parse_args(argv)
    root = args.root
    index = family_index(root)
    report = {'tables': [], 'items': 0}
    by_member = {}
    for family, (member, anchor) in index.items():
        by_member.setdefault(member, []).append((family, anchor))
    for member, families in sorted(by_member.items()):
        path = root / member
        lines = path.read_text(encoding='utf-8').split('\n')
        total = len(lines)
        heads = headings(lines)
        # a header with no rows is the format itself, stated in FOUNDATIONS, not a family table
        tables = [i for i, line in enumerate(lines)
                  if line.startswith('|') and 'Consequence that follows' in line
                  and i + 2 < total and lines[i + 2].startswith('|')]
        placed = {}
        for family, anchor in families:
            ks = [k for k, h in enumerate(heads) if h[3] == anchor]
            if len(ks) != 1:
                raise SystemExit(f'{family}: anchor {anchor} names {len(ks)} headings in {member}')
            start, end = extent(heads, ks[0], total)
            inside = [t for t in tables if start <= t < end]
            if len(inside) != 1:
                raise SystemExit(f'{family}: {len(inside)} family tables in {member}#{anchor}')
            placed[inside[0]] = (family, start, end)
        for t in tables:
            if t not in placed:
                raise SystemExit(f'{member}:{t + 1}: a family table no index row names')
        for t, (family, start, end) in sorted(placed.items()):
            if lines[t + 1].startswith('|---'):
                pass
            else:
                raise SystemExit(f'{member}:{t + 2}: no separator under the family table')
            lines[t] = '| Id ' + lines[t]
            lines[t + 1] = '|---' + lines[t + 1]
            k, i = 0, t + 2
            while i < total and lines[i].startswith('|'):
                k += 1
                lines[i] = f'| {family}-R{k} ' + lines[i]
                i += 1
            rows = k
            # the consumers list: after the table, within the section holding it
            section_end = next((h[0] for h in heads if h[0] > t and h[1] <= next(
                hh[1] for hh in reversed(heads) if hh[0] < t)), total)
            seen = []
            for j in range(i, section_end):
                m = re.match(r'^- Row (\d+),', lines[j])
                if m:
                    seen.append(int(m[1]))
                    lines[j] = f'- {family}-R{m[1]},' + lines[j][m.end():]
            if not seen:
                # "Consumers, one entry for each row:" then an ordered list
                opener = next((j for j in range(i, section_end)
                               if lines[j].startswith('Consumers') and 'each row' in lines[j]), None)
                j = opener + 1 if opener is not None else section_end
                while j < section_end and (not lines[j].strip() or re.match(r'^\d+\. ', lines[j])
                                           or lines[j].startswith('   ')):
                    m = re.match(r'^(\d+)\. ', lines[j])
                    if m:
                        seen.append(int(m[1]))
                        lines[j] = f'- {family}-R{m[1]}: ' + lines[j][m.end():]
                    elif lines[j].startswith('   ') and seen:
                        lines[j] = '  ' + lines[j][3:]
                    j += 1
            if seen != list(range(1, rows + 1)):
                raise SystemExit(f'{member}: {family} consumers name rows {seen}, the table has {rows}')
            report['tables'].append({'member': member, 'family': family, 'line': t + 1, 'rows': rows})
            report['items'] += len(seen)
        new = '\n'.join(lines)
        if new.count('\n') != total - 1:
            raise SystemExit(f'line count changed in {member}')
        path.write_text(new, encoding='utf-8')
    print(f"family tables: {len(report['tables'])}; rows given ids: "
          f"{sum(t['rows'] for t in report['tables'])}; consumer items: {report['items']}")
    if args.report:
        args.report.write_text(json.dumps(report, indent=1) + '\n', encoding='utf-8')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())

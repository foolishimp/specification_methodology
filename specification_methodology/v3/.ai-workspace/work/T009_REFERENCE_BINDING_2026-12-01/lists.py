#!/usr/bin/env python3
"""A cited ordered list takes ids, and citations that name the list's section cite the ids, by script.

usage: lists.py --root DIR --spec FILE

FILE is JSON: a list of {"member", "anchor", "mode", "prefix"?, "nouns"}. For each
entry, the top-level ordered list in the member's section `anchor` (its items
numbered 1 to N in order, at the left margin) is treated by its mode:

- `ids`: a set whose order means nothing becomes a bullet list whose item k
  opens with `PREFIX-k: `; continuation lines lose one space of indent so they
  stay inside the item;
- `ordered-ids`: a procedure whose order is part of its meaning stays an
  ordered list, and item k opens with `PREFIX-k: ` after its number;
- `names`: a list whose items already open with a name (`Observe.` or
  `**Standing kept.**`) is unchanged, and a citation names the item.

Then, in every authored
Markdown page and in the frame manifest, a citation of the form
`<link to that section>, NOUN k`, `NOUN k and m`, `NOUNs k, m and n` or `NOUNs k
to m` (optionally without the comma, optionally `the NOUN k`) becomes the link
followed by the ids, a range written out. Citations that do not stand next to a
link to the section are left for reading. The script refuses a list that is not
numbered 1 to N and reports each citation it rewrote.
"""
import argparse
import json
import re
from pathlib import Path

HEADING = re.compile(r'^(#{1,6}) (.+?)\s*$')
FENCE = re.compile(r'^ {0,3}(`{3,}|~{3,})')
NUMS = r'\d+(?:(?:, | and | to |–|, and )\d+)*'


def slug(text):
    value = re.sub(r'<[^>]*>', '', text).replace('`', '').lower()
    return re.sub(r'\s', '-', re.sub(r'[^\w\-\s]', '', value))


def section(lines, anchor):
    heads, fence, seen = [], None, {}
    for i, line in enumerate(lines):
        f = FENCE.match(line)
        if f:
            fence = f[1][0] if fence is None else (None if fence == f[1][0] else fence)
            continue
        h = None if fence else HEADING.match(line)
        if h:
            s = slug(h[2])
            n = seen.get(s, 0)
            seen[s] = n + 1
            heads.append((i, len(h[1]), s if n == 0 else f'{s}-{n}'))
    k = [j for j, h in enumerate(heads) if h[2] == anchor]
    if len(k) != 1:
        raise SystemExit(f'anchor {anchor}: {len(k)} headings')
    start, level = heads[k[0]][0], heads[k[0]][1]
    end = next((h[0] for h in heads[k[0] + 1:] if h[1] <= level), len(lines))
    return start, end


def cite(labels, numbers):
    parts = re.split(r'(, and |, | and | to |–)', numbers)
    values, glue, out = [int(p) for p in parts[0::2]], parts[1::2], []
    for k, v in enumerate(values):
        if k and glue[k - 1] in (' to ', '–'):
            out.extend(range(out[-1] + 1, v + 1))
        else:
            out.append(v)
    names = [labels[v - 1] for v in out]
    return names[0] if len(names) == 1 else ', '.join(names[:-1]) + ' and ' + names[-1]


NAME = re.compile(r'^\d+\. (?:\*\*([^*]+?)\.?\*\*|([A-Z][^.:;]{0,60}?)\.) ')


def convert(path, entry):
    """The list's labels, item 1 first: its ids or its names."""
    lines = path.read_text(encoding='utf-8').split('\n')
    start, end = section(lines, entry['anchor'])
    firsts = [i for i in range(start, end) if re.match(r'^1\. ', lines[i])]
    if len(firsts) != 1:
        raise SystemExit(f"{path}#{entry['anchor']}: {len(firsts)} ordered lists")
    k, i, labels, mode = 0, firsts[0], [], entry['mode']
    while i < end:
        m = re.match(r'^(\d+)\. ', lines[i])
        if m:
            k += 1
            if int(m[1]) != k:
                raise SystemExit(f'{path}:{i + 1}: item {m[1]} where {k} was expected')
            if mode == 'names':
                n = NAME.match(lines[i])
                if not n:
                    raise SystemExit(f'{path}:{i + 1}: item {k} opens with no name')
                labels.append(n[1] or n[2])
            else:
                labels.append(f"{entry['prefix']}-{k}")
                lead = '- ' if mode == 'ids' else m[0]
                lines[i] = f"{lead}{entry['prefix']}-{k}: " + lines[i][m.end():]
        elif lines[i].startswith('   '):
            if mode == 'ids':
                lines[i] = lines[i][1:]
        elif lines[i].strip():
            break
        i += 1
    path.write_text('\n'.join(lines), encoding='utf-8')
    return labels


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', required=True, type=Path)
    ap.add_argument('--spec', required=True, type=Path)
    args = ap.parse_args()
    root = args.root
    spec = json.loads(args.spec.read_text(encoding='utf-8'))
    pages = [p for p in sorted(root.rglob('*.md'))
             if not ('frames' in p.relative_to(root).parts and p.name != 'README.md')]
    pages.append(root / 'standards/frames/FRAME_INPUTS.json')
    for entry in spec:
        member = root / entry['member']
        labels = convert(member, entry)
        name = Path(entry['member']).name
        nouns = '|'.join(re.escape(x) for x in entry['nouns'])
        cited = 0
        for page in pages:
            text = page.read_text(encoding='utf-8')
            own = page == member
            target = (rf'\]\((?:#|(?:\.\./|standards/)?{re.escape(name)}#){re.escape(entry["anchor"])}\)'
                      if not own else rf'\]\((?:{re.escape(name)})?#{re.escape(entry["anchor"])}\)')
            pattern = re.compile(rf'({target})(,? (?:the )?)(?:{nouns}) ({NUMS})\b')
            new, c = pattern.subn(lambda m: f'{m[1]}, {cite(labels, m[3])}', text)
            if c:
                page.write_text(new, encoding='utf-8')
                cited += c
                print(f"  {page.relative_to(root)}: {c}")
        print(f"{entry['member']}#{entry['anchor']}: {len(labels)} items, {entry['mode']}: "
              f"{labels[0]} to {labels[-1]}; {cited} citations")


if __name__ == '__main__':
    main()

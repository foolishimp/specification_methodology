#!/usr/bin/env python3
"""Cross-check of the reading stage: each section sign the proof could not resolve
before the rewrite (a `⟦?…⟧` token on a differing line) is resolved through the
before tree's heading numbers, for the page's own member and every member the
block names, and must reach the same section, or one of its subsections, among
the after block's resolved targets. Decides nothing; prints what a reader checks.

usage: crosscheck.py COMPARE.json BEFORE_COMMON_ROOT AFTER_COMMON_ROOT
"""
import json
import re
import sys
from pathlib import Path

HEADING = re.compile(r'^(#{1,6}) (.+?)\s*$')
NUM = re.compile(r'^(\d+(?:\.\d+)*[A-Z]?)\.\s+(.*)$')
FENCE = re.compile(r'^ {0,3}(`{3,}|~{3,})')
TOK = re.compile(r'⟦([^?⟧|][^|⟧]*)\|[^⟧]*⟧')
UNR = re.compile(r'⟦\?([^⟧]*)⟧')


def slug(t):
    v = re.sub(r'<[^>]*>', '', t).replace('`', '').lower()
    return re.sub(r'\s', '-', re.sub(r'[^\w\-\s]', '', v))


def heads(text):
    out, fence = [], None
    for line in text.split('\n'):
        f = FENCE.match(line)
        if f:
            fence = f[1][0] if fence is None else (None if fence == f[1][0] else fence)
            continue
        h = None if fence else HEADING.match(line)
        if h:
            out.append((len(h[1]), h[2]))
    return out


def numbers(before, after):
    """Section number in the before tree -> heading index (equal heading lists)."""
    out, stack = {}, []
    for k, (lv, t) in enumerate(before):
        m = NUM.match(t)
        while stack and stack[-1][0] >= lv:
            stack.pop()
        if m:
            out.setdefault(m[1], k)
        stack.append((lv, m[1] if m else None))
    return out


def main():
    compare, broot, aroot = json.load(open(sys.argv[1])), Path(sys.argv[2]), Path(sys.argv[3])
    members = sorted(p.stem for p in (aroot / 'standards').glob('*.md'))
    cache = {}

    def member(m):
        if m not in cache:
            b, a = heads((broot / m).read_text()), heads((aroot / m).read_text())
            cache[m] = (numbers(b, a), [lv for lv, _ in a])
        return cache[m]

    def inside(t, a):
        m, _, i = t.partition('#')
        m2, _, j = a.partition('#')
        if m != m2 or not j:
            return False
        i, j, lv = int(i), int(j), member(m)[1]
        end = next((k for k in range(i + 1, len(lv)) if lv[k] <= lv[i]), len(lv))
        return i <= j < end

    ok = review = 0
    for block in compare['lines']:
        f = block['file']
        own = [f] if f.startswith('standards/') and f.endswith('.md') else []
        after = [t for _, line in block['after'] for t in TOK.findall(line)]
        text = ' '.join(line for _, line in block['before'])
        cands = own + [f'standards/{m}.md' for m in members if re.search(r'\b' + m + r'\b', text)]
        for n, line in block['before']:
            for u in UNR.findall(line):
                m = re.search(r'(?:§|sections?\s)(\d+(?:\.\d+)?)', u)
                if not m:
                    continue
                ts = [f'{c}#{member(c)[0][m[1]]}' for c in cands if m[1] in member(c)[0]]
                if any(inside(t, a) for t in ts for a in after):
                    ok += 1
                else:
                    review += 1
                    print(f'read: {f}:{n} {u!r} candidates {ts} after {sorted(set(after))[:6]}')
    print(f'matched {ok}; for reading {review}')


if __name__ == '__main__':
    main()

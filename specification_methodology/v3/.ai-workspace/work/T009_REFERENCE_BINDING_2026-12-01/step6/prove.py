#!/usr/bin/env python3
"""Prove, per ground, that its HEAD text equals its rc.7 text apart from the rewrite's renamings.

usage: prove.py <conv.json> <out.json>

Each ground's rc.7 text and HEAD text are compared as word and punctuation
tokens (whitespace and line breaks are not compared; a reflow is reported
separately). Every differing hunk is classed:

- renaming: the rc.7 side holds a position the reference rule replaced (a
  section sign or "section N", a numbered heading's number, a link anchor
  that starts with a digit, a numbered step/item/row/ordinal, a line range)
  and the HEAD side holds words, an id, or nothing; or the HEAD side only
  adds an id (`F2-R1`, `BS-3:`, `| J12 |`) to a row or list item;
- residual: anything else; every residual hunk is listed for reading.
"""
import json, re, sys
from difflib import SequenceMatcher
sys.path.insert(0, '/Users/jim/src/apps/specification_methodology-3.3/specification_methodology/v2/src')
from stdo_toolchain.reference_binding import _scan_segment

TOKEN = re.compile(r"\w+|[^\w\s]")
POSITION = [re.compile(p) for p in (
    r"§\s*\d", r"\b[Ss]ections?\s+\d", r"\.md#\d", r"\(#\d", r"\]\(#\d", r"^#{1,6}\s+\d",
    r"\b(?:[Ss]teps?|[Ii]tems?|[Rr]ows?|[Qq]uestions?|[Cc]riteri(?:on|a)|[Cc]onditions?|[Oo]bligations?|[Pp]aragraphs?|[Pp]oints?|[Cc]lauses?)\s+\d",
    r"^\s*\d+[.)]\s", r"^\|\s*\d+\s*\|", r"\blines?\s+\d",
)]
ID = re.compile(r"\b(?:[A-Z]{1,4}\d*-R?\d+[A-Z]?|[A-Z]{1,3}\d+|PL-\d+)\b")


LINK = re.compile(r"\[((?:[^\[\]]|\[[^\]]*\])*)\]\(([^)\s]*)\)")
BARE = re.compile(r"(?<![\w/.-])([\w./-]*\.md)#[\w-]+")
ORDINALS = r"\b(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|thirteenth|fourteenth|fifteenth|sixteenth|seventeenth|eighteenth|nineteenth|twentieth|last)\b"


def normal(text):
    """Link syntax and anchors removed on both sides: a link added or re-anchored by the rewrite is not content."""
    text = LINK.sub(lambda m: m.group(1), text)
    return BARE.sub(lambda m: m.group(1), text)


def tokens(text):
    return [(m.group(0), m.start(), m.end()) for m in TOKEN.finditer(text)]


def line_of(text, pos):
    a = text.rfind('\n', 0, pos) + 1
    b = text.find('\n', pos)
    return text[a:b if b >= 0 else len(text)]


def classify(old_text, new_text, ta, tb, op):
    tag, i1, i2, j1, j2 = op
    o_lo = ta[i1][1] if i1 < len(ta) else len(old_text)
    o_hi = ta[i2 - 1][2] if i2 > i1 else o_lo
    n_lo = tb[j1][1] if j1 < len(tb) else len(new_text)
    n_hi = tb[j2 - 1][2] if j2 > j1 else n_lo
    old = old_text[o_lo:o_hi]
    new = new_text[n_lo:n_hi]
    # context: the old hunk's own line(s) and a little around it
    ctx_old = old_text[max(0, o_lo - 16):o_hi + 4]
    lines_old = line_of(old_text, o_lo) if old_text else ''
    has_pos = (any(p.search(ctx_old) for p in POSITION) or any(p.search(lines_old) and old.strip() and re.fullmatch(r"[\d.A-Z)]+", old.strip()) for p in POSITION[5:9])
               or any(k in ('section-number', 'ordinal', 'line-range') for k, _ in _scan_segment(ctx_old)))
    if tag in ('replace', 'delete') and has_pos:
        return 'renaming', old, new
    if tag == 'insert' and re.fullmatch(r"[\s|:\-A-Z0-9]*(?:Id[\s|]*)?", new) and (ID.search(new) or re.search(r"\bId\b|[A-Z]+-$", new)):
        return 'id-added', old, new
    if tag == 'replace' and re.search(ORDINALS, ctx_old, re.I) and (ID.search(new) or new.strip()):
        return 'renaming', old, new
    if tag == 'replace' and re.fullmatch(r"\d+", old.strip()) and ID.search(new):
        return 'id-added', old, new
    return 'residual', old, new


def main(conv, out):
    d = json.load(open(conv))
    report = {}
    for ident, rules in d.items():
        seen = {}
        for r in rules:
            for g in r['grounds']:
                key = json.dumps(g['name'], sort_keys=True)
                seen.setdefault(key, {'name': g['name'], 'rules': [], 'rc7': g['rc7_text'], 'head': g['head_text'],
                                      'rc7_extent': g['rc7_extent'], 'head_extent': g['head_extent']})['rules'].append(r['id'])
        grounds = []
        for key, g in seen.items():
            a, b = normal(g['rc7']), normal(g['head'])
            ta, tb = tokens(a), tokens(b)
            sm = SequenceMatcher(None, [t[0] for t in ta], [t[0] for t in tb], autojunk=False)
            hunks = []
            for op in sm.get_opcodes():
                if op[0] == 'equal':
                    continue
                kind, old, new = classify(a, b, ta, tb, op)
                hunks.append({'kind': kind, 'old': old, 'new': new})
            status = ('byte-equal' if a == b else 'reflow-only' if not hunks else
                      'renamings-only' if all(h['kind'] != 'residual' for h in hunks) else 'residual')
            grounds.append({'name': g['name'], 'rules': g['rules'], 'status': status, 'rc7_extent': g['rc7_extent'],
                            'head_extent': g['head_extent'], 'hunks': hunks})
        from collections import Counter
        report[ident] = {'counts': dict(Counter(x['status'] for x in grounds)),
                         'hunks': dict(Counter(h['kind'] for x in grounds for h in x['hunks'])),
                         'grounds': grounds}
        print(ident, report[ident]['counts'], report[ident]['hunks'])
    json.dump(report, open(out, 'w'), indent=1, ensure_ascii=False)


if __name__ == '__main__':
    main(*sys.argv[1:3])

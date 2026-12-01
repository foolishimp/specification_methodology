#!/usr/bin/env python3
"""Key the rc.7 judgments by stable claim keys, mechanically.

usage: rekey.py --judgments FILE --keys FILE --successor DIR --predecessor DIR --out FILE --record FILE

--keys is the keyed derivation's --keys-out over the same inputs as the rc.7 derivation; its rows
come in the rc.7 order, so row n is the rc.7 claim D<n>. Each row's title must equal the title of
that judgment, or the rekey refuses. The judgment then takes the row's key, and in its text:

- a claim id D<n> becomes the claim's key in brackets;
- a section sign with a member, `MEMBER §N` or `MEMBER.md §N`, becomes `MEMBER, Heading` (with
  `.md` kept), where Heading is the title of heading N of that member without its number; where
  the words after the sign repeat the title of a heading of that member, that heading is the
  reference and its words are taken into it; the predecessor and the rc.7 successor must number
  heading N alike, or the sign is left for reading;
- a locus `MEMBER.md, N. Heading` loses the number.

--readings lists the positions a reader named by hand, each as the judgment's key, the field, the
words found and the words that replace them; each must occur exactly once. What still cites a
position afterwards is listed in --record. Dispositions are copied unchanged; nothing is accepted.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import sys

NUMBERED_HEADING = re.compile(r'^#{1,6}[ \t]+(\d+(?:\.\d+)*[A-Z]?)[.)]?\s+(.*?)[ \t]*$')
SIGN = re.compile(r'\b([A-Z][A-Z_]+)(\.md)? ?§\s*(\d+(?:\.\d+)*[A-Z]?)')
LOCUS_NUMBER = re.compile(r'(\.md, )(\d+(?:\.\d+)*[A-Z]?)\. ')
CLAIM_ID = re.compile(r'\bD(\d{2})\b')
POSITION = re.compile(r'§\s*\d+|\b[Ss]ections?\s+\d+|\b(?:[Ss]teps?|[Rr]ows?|[Ii]tems?|[Pp]arts?|[Rr]ules?)\s+\d+\b'
                      r'|\bD\d{2}\b|#\d[\w-]*|(?:^|, )\d+(?:\.\d+)*[A-Z]?\. [A-Z]')


def numbers(tree, member):
    """({number: title} of the numbered headings, [every heading title without its number])."""
    path = tree / 'standards' / f'{member}.md'
    out, titles = {}, []
    if path.is_file():
        fence = False
        for line in path.read_text().splitlines():
            if re.match(r'^[ ]{0,3}(`{3,}|~{3,})', line):
                fence = not fence
                continue
            if fence:
                continue
            m = NUMBERED_HEADING.match(line)
            if m:
                out.setdefault(m[1], m[2])
                titles.append(m[2])
            elif re.match(r'^#{1,6}[ \t]+', line):
                titles.append(re.sub(r'^#{1,6}[ \t]+', '', line).strip())
    return out, titles


def main():
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    for name in ['judgments', 'keys', 'successor', 'predecessor', 'out', 'record']:
        p.add_argument('--' + name, type=Path, required=True)
    p.add_argument('--readings', type=Path)
    args = p.parse_args()
    judgments = json.loads(args.judgments.read_text())
    rows = json.loads(args.keys.read_text())
    if len(rows) != len(judgments):
        print(f'refused: {len(rows)} derived claims, {len(judgments)} judgments')
        return 2
    keys = {}
    for n, row in enumerate(rows, 1):
        cid = f'D{n:02d}'
        if judgments[cid]['title'] != row['title']:
            print(f'refused: {cid} is "{judgments[cid]["title"]}", the derived claim is "{row["title"]}"')
            return 2
        keys[cid] = row['key']
    maps, signs, left = {}, [], []
    readings = json.loads(args.readings.read_text()) if args.readings else []

    def heading(member, number):
        if member not in maps:
            maps[member] = (numbers(args.predecessor, member), numbers(args.successor, member))
        (before, _), (after, titles) = maps[member]
        if number in after and before.get(number) in (None, after[number]):
            return after[number], titles
        return None, titles

    def convert(text, cid, field):
        text = CLAIM_ID.sub(lambda m: f'[{keys[f"D{m[1]}"]}]' if f'D{m[1]}' in keys else m[0], text)
        out, at = [], 0
        for m in SIGN.finditer(text):
            title, titles = heading(m[1], m[3])
            if title is None:
                continue
            end = m.end()
            named = sorted((t for t in titles for lead in (' ', ', ') if text.startswith(lead + t, end)),
                           key=len, reverse=True)
            if named:
                title = named[0]
                end += len((' ' if text.startswith(' ' + title, end) else ', ') + title)
            out.append(text[at:m.start()] + f'{m[1]}{m[2] or ""}, {title}')
            signs.append({'judgment': keys[cid], 'field': field, 'from': text[m.start():end],
                          'to': f'{m[1]}{m[2] or ""}, {title}'})
            at = end
        text = ''.join(out) + text[at:]
        if field == 'successor_locus':
            text = LOCUS_NUMBER.sub(r'\1', text)
        for reading in readings:
            if reading['judgment'] == keys[cid] and reading['field'] == field:
                if text.count(reading['from']) != 1:
                    raise SystemExit(f'refused: reading {reading} does not occur once')
                text = text.replace(reading['from'], reading['to'])
                reading['applied'] = True
        for m in POSITION.finditer(text):
            left.append({'judgment': keys[cid], 'field': field,
                         'context': text[max(0, m.start() - 60):m.end() + 40], 'found': m[0]})
        return text

    keyed = {}
    for cid, j in judgments.items():
        keyed[keys[cid]] = {'disposition': j['disposition'],
                            'semantic_comparison': convert(j['semantic_comparison'], cid, 'semantic_comparison'),
                            'successor_locus': convert(j['successor_locus'], cid, 'successor_locus')}
    unapplied = [r for r in readings if not r.get('applied')]
    if unapplied:
        print(f'refused: readings for no judgment field: {unapplied}')
        return 2
    args.out.write_text(json.dumps(keyed, indent=2, ensure_ascii=False) + '\n')
    record = {'judgments': str(args.judgments),
              'judgments_sha256': hashlib.sha256(args.judgments.read_bytes()).hexdigest(),
              'rc7_claim_keys': keys, 'section_signs_named': signs,
              'readings_applied': len(readings), 'positions_left': left}
    args.record.write_text(json.dumps(record, indent=1, ensure_ascii=False) + '\n')
    print(json.dumps({'judgments': len(keyed), 'signs_named': len(signs), 'readings': len(readings),
                      'positions_left': len(left)}))
    return 0


if __name__ == '__main__':
    sys.exit(main())

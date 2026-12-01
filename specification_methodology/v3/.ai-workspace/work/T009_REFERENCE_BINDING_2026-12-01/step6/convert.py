#!/usr/bin/env python3
"""Map every rc.7 rule ground (a line range in the rc.7 cut) to grounds named by heading at HEAD.

usage: convert.py <out.json>

For each range: trim trailing blank lines; find the heading units it covers
(each heading's lead: its own text before its first subheading; the member
title's lead holds the preamble). When the range starts at a unit's first
line and ends at a unit's last nonblank line it tiles exactly; otherwise the
partly covered units at either end are taken whole (widened) and the bytes
added are recorded. Covered units are compressed: a heading all of whose
units are covered becomes one section ground; a covered lead of a heading
with subheadings stays a lead ground. Each rc.7 heading maps to HEAD by the
rewrite's numbered-heading rule and the retitles record; the HEAD name must
resolve uniquely. The proof compares each ground's rc.7 text with its HEAD
text (see prove.py).
"""
import json, re, sys
from pathlib import Path
sys.path.insert(0, '/Users/jim/src/apps/specification_methodology-3.3/purpose_context/scripts')
import grounds as G

RC7 = Path('/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.7/store1/releases/v3.3.0-rc.7')
HEAD = Path('/Users/jim/src/apps/specification_methodology-3.3/specification_methodology/v3/build_tenants/common')
IDX = Path('/Users/jim/src/apps/specification_methodology-3.3/purpose_context/skills/stdo-context/indexes')
WORK = Path('/Users/jim/src/apps/specification_methodology-3.3/specification_methodology/v3/.ai-workspace/work/T009_REFERENCE_BINDING_2026-12-01')
NUMBERED = re.compile(r'^(\d+(?:\.\d+)*[A-Z]?)[.)]?\s+(.*)$')
RETITLES = json.loads((WORK / 'RETITLES.json').read_text())
INDEXES = ['stdo-3.3.0-rc.7-sdlc-workflow-v1', 'stdo-3.3.0-rc.7-python-pure-refactor-v2']


def head_title(path, title):
    n = NUMBERED.match(title)
    new = n[2] if n else title
    return RETITLES.get(path, {}).get(title, RETITLES.get(path, {}).get(new, new))


class Member:
    def __init__(self, text):
        self.text = text
        self.lines = G.lines_of(text)
        self.found = G.headings(text)
        n = len(self.lines)
        self.units = []  # per heading: first, section_last, lead_last (zero-based exclusive ends)
        for k, (i, d, t) in enumerate(self.found):
            sec = next((j for j, dd, _ in self.found[k + 1:] if dd <= d), n)
            lead = self.found[k + 1][0] if k + 1 < len(self.found) else n
            self.units.append({'k': k, 'title': t, 'level': d, 'first': i, 'sec': sec, 'lead': lead})
        assert self.found and self.found[0][0] == 0, 'member must open with its title heading'

    def trim(self, first, last):
        while last > first + 1 and not self.lines[last - 1].strip():
            last -= 1
        return last


def tile(m, s, e):
    """s, e one-based inclusive -> (covered unit ks, widened_before_bytes, widened_after_bytes, exact)."""
    first, last = s - 1, m.trim(s - 1, e)
    while first < last - 1 and not m.lines[first].strip():
        first += 1
    covered = [u for u in m.units if not (m.trim(u['first'], u['lead']) <= first or u['first'] >= last)]
    a, b = covered[0], covered[-1]
    before = len(''.join(m.lines[a['first']:first]).encode())
    after = len(''.join(m.lines[last:m.trim(b['first'], b['lead'])]).encode())
    return [u['k'] for u in covered], before, after


def compress(m, ks):
    ks = set(ks)
    out = []
    k = 0
    while k < len(m.units):
        u = m.units[k]
        subtree = [v['k'] for v in m.units if u['first'] <= v['first'] < u['sec']]
        if all(x in ks for x in subtree):
            out.append(('section', k))
            k = subtree[-1] + 1
            continue
        if k in ks:
            out.append(('lead', k))
        k += 1
    return out


def main(out):
    result = {}
    for ident in INDEXES:
        src = {f['id']: f['path'] for f in json.load(open(IDX / ident / 'SOURCES.json'))['files']}
        idx = json.load(open(IDX / ident / 'INDEX.json'))
        rc7 = {p: Member((RC7 / p).read_text()) for p in set(src.values())}
        head = {p: Member((HEAD / p).read_text()) for p in set(src.values())}
        rules = []
        for r in idx['rules']:
            grounds, ranges = [], []
            for ref in r['source_refs']:
                p = src[ref['source_id']]
                m = rc7[p]
                ks, before, after = tile(m, ref['start_line'], ref['end_line'])
                names, covered = [], ''
                for kind, k in compress(m, ks):
                    u = m.units[k]
                    name = {'source': ref['source_id'], 'heading': head_title(p, u['title'])}
                    if kind == 'lead' and u['lead'] != u['sec']:
                        name['part'] = 'lead'
                    end = u['lead'] if kind == 'lead' else u['sec']
                    old_first, old_last = u['first'], m.trim(u['first'], end)
                    rc7_text = ''.join(m.lines[old_first:old_last])
                    covered += rc7_text + '\x00'
                    names.append(name)
                    if any(g['name'] == name for g in grounds):
                        continue
                    try:
                        now = G.resolve(head[p].text, name)
                        problem = None
                    except G.Refusal as error:
                        now, problem = None, str(error)
                    grounds.append({'name': name, 'rc7_title': u['title'], 'rc7_extent': [old_first + 1, old_last],
                                    'rc7_text': rc7_text,
                                    'head_extent': now and [now['start_line'], now['end_line']],
                                    'head_text': now and now['text'], 'head_sha256': now and now['sha256'],
                                    'problem': problem})
                old_text = ''.join(m.lines[ref['start_line'] - 1:m.trim(ref['start_line'] - 1, ref['end_line'])]).strip('\n')
                a, b = m.units[ks[0]], m.units[ks[-1]]
                span = ''.join(m.lines[a['first']:m.trim(b['first'], b['lead'])])
                assert old_text in span, (r['id'], ref)
                assert all(t in span for t in covered.split('\x00') if t), (r['id'], ref)
                ranges.append({'source_id': ref['source_id'], 'range': [ref['start_line'], ref['end_line']],
                               'old_bytes': len(old_text.encode()), 'widened_bytes': [before, after],
                               'exact': before == 0 and after == 0, 'grounds': names})
            rules.append({'id': r['id'], 'grounds': grounds, 'ranges': ranges})
        result[ident] = rules
    json.dump(result, open(out, 'w'), indent=1, ensure_ascii=False)


if __name__ == '__main__':
    main(sys.argv[1])

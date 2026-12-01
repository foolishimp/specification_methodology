#!/usr/bin/env python3
"""Rewrite the payload's numbered headings and section references to stable names, by script.

usage: rewrite.py --root DIR [--retitles FILE] [--unlinked link|plain|own-plain] [--report FILE]

DIR is a payload tree (`build_tenants/common`); the rewrite is in place and
line-preserving: no line is added, removed or reflowed. From each Markdown
member's headings it builds a number-to-heading map and an old-to-new anchor
map, then:

1. drops the number from every numbered heading (`## 4. Change management`
   becomes `## Change management`; `### 11.5D Evidence and bounded decisions`
   and `### 5A. Candidate ...` likewise);
2. rewrites every link and every bare `PAGE.md#anchor` whose anchor named a
   numbered heading to the heading's new anchor;
3. rewrites the text of a link that cites by section sign
   (`[EVALUATION §6](EVALUATION.md#6-...)`) to the member and heading words
   (`[EVALUATION, Conformance of realisations](EVALUATION.md#conformance-of-realisations)`),
   or the heading words alone on the page itself, when the text holds nothing
   but the member's name, the sign and the heading's own title;
4. rewrites a section sign outside a link (`ACTIVATION §6 Resource limits`,
   `§4`, `section 2, Acquisition`, `§12 step 2`) whose member is certain to a
   link to the heading in the same form; the member is the one named before
   the sign, the one a list of signs inherits, or the page itself when no other
   member is named earlier in the sentence and no possessive points elsewhere;
   words after the sign that equal a heading in that section are taken into
   the reference. Pages under `plugins/` cite the selected basis's members,
   not a sibling tree, and a page with no link (a setup or design template a
   Product copies) cannot keep a relative link, so there the form is plain:
   the member as the page writes it, a comma and the heading words;
5. gives a heading the RETITLES file lists its new words, where dropping its
   number would leave a title another page or the frame generator also uses;
6. in the frame manifest, rewrites `anchor` and `span_until` by the owner's
   anchor map and the links and signs of its strings, with each string's own
   link base (`standards/` for common items, `standards/frames/` otherwise).

Left for reading, and listed in the report: a range of signs, a sign in code,
a sign whose member is uncertain, a number with no heading, and a link whose
text holds other words. Generated pages and regions are left to the
generator. The proof (proof.py) checks the result independently.
"""
import argparse
import json
import posixpath
import re
import unicodedata
from pathlib import Path

FENCE = re.compile(r'^ {0,3}(`{3,}|~{3,})')
HEADING_LINE = re.compile(r'^(#{1,6}) (.+?)(\s*)$')
NUMBERED = re.compile(r'^(\d+(?:\.\d+)*[A-Z]?)[.)]?\s+(.*)$')
LINK = re.compile(r'\[((?:[^\[\]]|\[[^\]]*\])*)\]\(([^)\s]*)\)')
BARE = re.compile(r'(?<![\w/.-])([\w./-]*\.md)#([\w-]+)')
CODE = re.compile(r'`[^`]*`')
SIGN = re.compile(
    r"(?:(?P<pre>`?)(?P<member>\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*)(?P<md>\.md)?(?P<post>`?),?\s+)?"
    r'(?P<sign>§\s?|\b[Ss]ection\s+)(?P<num>\d+(?:\.\d+)*[A-Z]?)(?![\w.]\d)'
    r'(?:\s+step\s+(?P<step>\d+[A-Z]?))?')
SENTENCE_END = re.compile(r'[.!?]["\')\]]*\s+(?=[A-Z\[`(])|\|')
REGIONS = (('<!-- frame-common:start -->', '<!-- frame-common:end -->'),
           ('<!-- frame-index:start -->', '<!-- frame-index:end -->'))
POSSESSIVE = re.compile(r"(?:\bits|\btheir|\bwhose|\bthat member's|\bthe member's|\bthe other's|(?<!this member)'s)\s*$")


def github_slug(text):
    value = re.sub(r'<[^>]*>', '', text).replace('`', '').lower()
    value = unicodedata.normalize('NFC', value)
    return re.sub(r'\s', '-', re.sub(r'[^\w\-\s]', '', value))


def slugs(titles):
    out, seen = [], {}
    for title in titles:
        base = github_slug(title)
        n = seen.get(base, 0)
        seen[base] = n + 1
        out.append(base if n == 0 else f'{base}-{n}')
    return out


class Page:
    def __init__(self, rel, text, retitles=None):
        self.rel = rel
        self.stem = posixpath.splitext(posixpath.basename(rel))[0]
        self.heads = []  # [line index, level, old title, number, new title]
        fence = None
        for i, line in enumerate(text.split('\n')):
            f = FENCE.match(line)
            if f:
                fence = f[1][0] if fence is None else (None if fence == f[1][0] else fence)
                continue
            if fence:
                continue
            h = HEADING_LINE.match(line)
            if h:
                n = NUMBERED.match(h[2])
                new = (retitles or {}).get(h[2], n[2] if n else h[2])
                self.heads.append([i, len(h[1]), h[2], n[1] if n else None, new, n[2] if n else h[2]])
        old = slugs([h[2] for h in self.heads])
        new = slugs([h[4] for h in self.heads])
        self.old_anchor = {}
        for k, s in enumerate(old):
            self.old_anchor.setdefault(s, k)
        self.new_anchor = new
        self.by_number = {}
        stack = []
        for k, h in enumerate(self.heads):
            while stack and self.heads[stack[-1]][1] >= h[1]:
                stack.pop()
            if h[3]:
                parent = next((self.heads[j][3] for j in reversed(stack) if self.heads[j][3]), None)
                if parent and '.' not in h[3]:
                    self.by_number.setdefault(f'{parent}/{h[3]}', k)
                else:
                    self.by_number.setdefault(h[3], k)
            stack.append(k)
        self.lines_total = len(text.split('\n'))

    def section(self, k):
        start, level = self.heads[k][0], self.heads[k][1]
        nested = [k]
        for j in range(k + 1, len(self.heads)):
            if self.heads[j][1] <= level:
                break
            nested.append(j)
        return nested


class Rewrite:
    def __init__(self, root, retitles=None, unlinked='link'):
        self.root = Path(root)
        self.retitles = retitles or {}
        self.unlinked = unlinked
        self.texts = {}
        for path in sorted(self.root.rglob('*')):
            if path.is_file() and not path.is_symlink() and '__pycache__' not in path.parts:
                try:
                    self.texts[path.relative_to(self.root).as_posix()] = path.read_text(encoding='utf-8')
                except UnicodeDecodeError:
                    pass
        self.pages = {rel: Page(rel, t, self.retitles.get(rel)) for rel, t in self.texts.items()
                      if rel.endswith('.md')}
        names = {}
        for rel in self.pages:
            names.setdefault(self.pages[rel].stem, []).append(rel)
        self.by_name = {n: r[0] for n, r in names.items() if len(r) == 1}
        manifest = json.loads(self.texts['standards/frames/FRAME_INPUTS.json'])
        self.generated = {posixpath.join('standards/frames', posixpath.basename(f['path']))
                          for f in manifest['frames']}
        self.report = {'reading': [], 'own_page_after_other': [], 'counts': {}}

    def count(self, key):
        self.report['counts'][key] = self.report['counts'].get(key, 0) + 1

    def read(self, where, text, why):
        self.report['reading'].append({'where': where, 'text': text, 'why': why})

    # destinations ---------------------------------------------------------
    def target(self, base, page_rel, dest):
        if re.match(r'^[A-Za-z][A-Za-z0-9+.-]*:', dest) or dest.startswith('/'):
            return None
        path, hash_, fragment = dest.partition('#')
        rel = posixpath.normpath(posixpath.join(base, path)) if path else page_rel
        page = self.pages.get(rel)
        if page is None or not hash_ or fragment not in page.old_anchor:
            return None
        return rel, page.old_anchor[fragment]

    def new_dest(self, dest, rel, k):
        path = dest.partition('#')[0]
        return f'{path}#{self.pages[rel].new_anchor[k]}'

    def link_to(self, base, page_rel, rel, k, plain, written_member=None):
        page = self.pages[rel]
        title = page.heads[k][4]
        if plain:
            if rel == page_rel:
                return title
            return f'{written_member or page.stem}, {title}'
        path = '' if rel == page_rel else posixpath.relpath(rel, base)
        text = title if rel == page_rel else f'{page.stem}, {title}'
        return f'[{text}]({path}#{page.new_anchor[k]})'

    def only_names(self, text, rel, k):
        """Whether a link text holds only the member's name, signs and the heading's own title."""
        page = self.pages[rel]
        rest = re.sub(r'§\s?\d+(?:\.\d+)*[A-Z]?(?:\s+step\s+\d+[A-Z]?)?', ' ', text)
        for title in (page.heads[k][4], page.heads[k][5]):
            for t in (title, re.sub(r'\s*\([^()]*\)\s*$', '', title)):
                if t:
                    rest = re.sub(re.escape(t), ' ', rest, flags=re.IGNORECASE)
        rest = re.sub(r'\b' + re.escape(page.stem) + r"\b(?:'s)?", ' ', rest)
        return not re.sub(r'[\s,]+', '', rest)

    def title_words(self, rel, k, after):
        page = self.pages[rel]
        best = None
        for j in page.section(k):
            options = set()
            for title in (page.heads[j][4], page.heads[j][5]):
                options |= {title, re.sub(r'\s*\([^()]*\)\s*$', '', title)}
            for option in options:
                if not option:
                    continue
                flags = re.IGNORECASE if j == k else 0
                m = re.match(r'(,?\s+)(' + re.escape(option) + r')(?![\w-])', after, flags)
                if m and (best is None or len(m[0]) > best[1]):
                    best = (j, len(m[0]))
        return best

    # one line ---------------------------------------------------------------
    def line(self, page_rel, base, text, where, ctx, plain):
        code = [m.span() for m in CODE.finditer(text)]

        def in_code(p):
            return any(s <= p < e for s, e in code)

        edits = []  # (start, end, new)
        events = []
        linked = []
        for m in LINK.finditer(text):
            if in_code(m.start()):
                continue
            linked.append(m.span())
            dest_path = m[2].partition('#')[0]
            rel_dest = posixpath.normpath(posixpath.join(base, dest_path)) if dest_path else page_rel
            if rel_dest != page_rel and rel_dest in self.pages:
                events.append((m.start(), 'other'))
            found = self.target(base, page_rel, m[2])
            if not found:
                continue
            rel, k = found
            new_dest = self.new_dest(m[2], rel, k)
            label = m[1]
            if re.search(r'§|\b[Ss]ections?\s+\d', label):
                if re.search(r'§\s?\d+[^\]]*?(?:\bto\b|\bthrough\b|–|-|\band\b|,)\s*§?\s?\d', label):
                    self.read(where, m[0], 'link text holds a range or several signs')
                elif self.only_names(label, rel, k):
                    page = self.pages[rel]
                    label = page.heads[k][4] if rel == page_rel else f'{page.stem}, {page.heads[k][4]}'
                    self.count('link text')
                else:
                    self.read(where, m[0], 'link text holds other words')
            if new_dest != m[2] or label != m[1]:
                if new_dest != m[2]:
                    self.count('link anchor')
                edits.append((m.start(), m.end(), f'[{label}]({new_dest})'))
        for m in BARE.finditer(text):
            if any(s <= m.start() < e for s, e in linked):
                continue
            found = self.target(base, page_rel, f'{m[1]}#{m[2]}')
            if found:
                rel, k = found
                new = self.pages[rel].new_anchor[k]
                if new != m[2]:
                    edits.append((m.start(2), m.end(2), new))
                    self.count('bare anchor')
        taken = [(s, e) for s, e in linked]
        for m in re.finditer(r'\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*\b', text):
            rel_name = self.by_name.get(m[0], '')
            if rel_name.endswith('.md') and rel_name != page_rel and not any(s <= m.start() < e for s, e in linked):
                events.append((m.start(), 'other'))
        for m in SIGN.finditer(text):
            if any(s <= m.start('sign') < e for s, e in taken):
                continue
            events.append((m.start('sign'), 'sign', m))
        for m in SENTENCE_END.finditer(text):
            events.append((m.start(), 'end'))
        events.sort(key=lambda e: (e[0], {'end': 0, 'other': 1, 'sign': 2}[e[1]]))
        last = None  # (member rel, end) of the previous sign resolved in this line
        for event in events:
            if event[1] == 'end':
                ctx['previous'] = ctx.get('other', False)
                ctx['other'] = False
                last = None
                continue
            if event[1] == 'other':
                ctx['other'] = True
                continue
            m = event[2]
            member = m['member']
            rel = None
            start = m.start('sign')
            written = None
            if member and self.by_name.get(member, '').endswith('.md'):
                rel = self.by_name[member]
                start = m.start()
                written = f"{m['pre']}{member}{m['md'] or ''}{m['post']}" if m['pre'] else member + (m['md'] or '')
            glue = text[last[1]:start] if last else None
            why = None
            if in_code(m.start('sign')):
                why = 'sign in code'
            elif re.match(r'\s*(?:to|through|–|-)\s*(?:§\s?)?\d', text[m.end():]) or (
                    glue is not None and re.fullmatch(r'\s*(?:to|through|–|-)\s*', glue)):
                why = 'range'
            elif rel is None:
                if glue is not None and re.fullmatch(r'\s*(?:,|,?\s*and|,?\s*or)\s*', glue) and last[0]:
                    rel, written = last[0], last[2]
                elif POSSESSIVE.search(text[:start]):
                    why = 'possessive'
                elif ctx.get('other'):
                    why = 'another member named earlier in the sentence'
                else:
                    rel = page_rel
                    if ctx.get('previous'):
                        self.report['own_page_after_other'].append(
                            {'where': where, 'text': text[max(0, start - 60):m.end() + 30]})
            if why is None and rel not in self.pages:
                why = 'not a member page'
            k = None
            if why is None:
                key = f"{m['num']}/{m['step']}" if m['step'] else m['num']
                k = self.pages[rel].by_number.get(key)
                if k is None:
                    why = 'no heading carries this number'
            if why:
                self.read(where, text[max(0, start - 50):m.end() + 30], why)
                last = (None, m.end(), None)
                if rel and rel != page_rel:
                    ctx['other'] = True
                continue
            end = m.end()
            words = self.title_words(rel, k, text[end:])
            if words:
                k, length = words
                end += length
            as_plain = plain or self.unlinked == 'plain' or (self.unlinked == 'own-plain' and rel == page_rel)
            edits.append((start, end, self.link_to(base, page_rel, rel, k, as_plain, written)))
            self.count('sign')
            last = (rel, end, written)
            if rel != page_rel:
                ctx['other'] = True
            taken.append((start, end))
        if re.search(r'[.!?]["\')\]]*\s*$', text):
            ctx['previous'] = ctx.get('other', False)
            ctx['other'] = False
        out, cursor = [], 0
        for s, e, new in sorted(edits):
            if s < cursor:
                raise SystemExit(f'overlapping edits at {where}')
            out += [text[cursor:s], new]
            cursor = e
        out.append(text[cursor:])
        return ''.join(out)

    # files ------------------------------------------------------------------
    def page_text(self, rel, text):
        base = posixpath.dirname(rel)
        plain = rel.startswith('plugins/') or not rel.endswith('.md') or not LINK.search(text)
        page = self.pages.get(rel)
        heading_at = {h[0]: h for h in page.heads} if page else {}
        lines = text.split('\n')
        out, region, ctx, fence = [], None, {}, None
        for i, line in enumerate(lines):
            stripped = line.strip()
            if region:
                out.append(line)
                if stripped == region:
                    region = None
                continue
            opened = next((end for start, end in REGIONS if stripped == start), None)
            if opened:
                region = opened
                out.append(line)
                continue
            if i in heading_at:
                h = heading_at[i]
                if h[4] != h[2]:
                    m = HEADING_LINE.match(line)
                    line = f'{m[1]} {h[4]}{m[3]}'
                    self.count('heading' if h[3] else 'retitle')
                out.append(line)
                ctx = {}
                continue
            if not stripped or stripped.startswith(('- ', '* ', '|')) or re.match(r'^\d+\. ', stripped):
                ctx = {}
            out.append(self.line(rel, base, line, f'{rel}:{i + 1}', ctx, plain))
        return '\n'.join(out)

    def manifest(self, rel, text):
        document = json.loads(text)

        def walk(value, path):
            if isinstance(value, dict):
                owner = value.get('owner')
                for key in list(value):
                    item = value[key]
                    if key in ('anchor', 'span_until') and isinstance(owner, str) and owner in self.pages:
                        page = self.pages[owner]
                        if item in page.old_anchor:
                            new = page.new_anchor[page.old_anchor[item]]
                            if new != item:
                                value[key] = new
                                self.count('manifest anchor')
                        continue
                    if re.search(r'sha256|bytes', key):
                        continue
                    value[key] = walk(item, f'{path}/{key}')
                return value
            if isinstance(value, list):
                return [walk(item, f'{path}/{n}') for n, item in enumerate(value)]
            if isinstance(value, str):
                base = 'standards' if path.startswith('/common/') else 'standards/frames'
                return self.line(f'{base}/__manifest__', base, value, f'{rel}:{path}', {}, False)
            return value

        walk(document, '')
        return json.dumps(document, indent=2, ensure_ascii=False) + '\n'

    def run(self):
        changed = {}
        for rel, text in self.texts.items():
            if rel in self.generated or posixpath.basename(rel).startswith('LICENSE'):
                continue
            if rel == 'standards/frames/FRAME_INPUTS.json':
                new = self.manifest(rel, text)
            elif rel.endswith(('.md', '.py', '.json', '.yaml', '.html', '.txt')):
                new = self.page_text(rel, text)
            else:
                continue
            if new != text:
                if rel != 'standards/frames/FRAME_INPUTS.json' and new.count('\n') != text.count('\n'):
                    raise SystemExit(f'line count changed in {rel}')
                changed[rel] = new
        for rel, new in changed.items():
            (self.root / rel).write_text(new, encoding='utf-8')
        self.report['changed'] = sorted(changed)
        return self.report


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument('--root', required=True, type=Path)
    ap.add_argument('--report', type=Path)
    ap.add_argument('--retitles', type=Path, help='JSON {member: {old heading: new heading}}')
    ap.add_argument('--unlinked', choices=('link', 'plain', 'own-plain'), default='link',
                    help='the form of a sign that stood outside a link (default: link, the settled form)')
    args = ap.parse_args(argv)
    retitles = json.loads(args.retitles.read_text(encoding='utf-8')) if args.retitles else {}
    report = Rewrite(args.root, retitles, args.unlinked).run()
    reasons = {}
    for item in report['reading']:
        reasons[item['why']] = reasons.get(item['why'], 0) + 1
    print(f"files changed: {len(report['changed'])}; edits: {report['counts']}; left for reading: "
          f"{len(report['reading'])} {reasons}")
    if args.report:
        args.report.write_text(json.dumps(report, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())

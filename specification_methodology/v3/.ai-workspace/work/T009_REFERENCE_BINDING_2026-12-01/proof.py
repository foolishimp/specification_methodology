#!/usr/bin/env python3
"""Proof that rewriting the payload's references keeps every target; decides nothing.

usage: proof.py record --root DIR --out FILE
       proof.py compare BEFORE AFTER [--retitles FILE] [--row-ids] [--pillar-ids] [--out FILE] [--summary FILE]

`record` reads one payload tree (`build_tenants/common`) and writes, for each
member, its headings and its lines with every reference masked by the target it
resolves to in that tree. A target is a member and the index of a heading in
that member's heading list, so it names the same section in both trees while
the heading lists pair one to one. The resolver is this file's own and shares
no code with the rewrite:

- a Markdown link (or a bare `PAGE.md#anchor`) resolves by its destination:
  the path from the page's directory and the anchor as the heading slug of that
  tree (GitHub's rule, a repeated slug taking `-1`, `-2`), or as an `<a id>` or
  `<a name>` the page writes, which resolves to the section that holds it;
- a section sign (`MEMBER §N`, `§N`, `§12 step 2`, `section N`) resolves by
  the member's number-to-heading map, which exists only while headings carry
  numbers; the member is the one named before the sign, the one a list of signs
  inherits (`EVALUATION §1, §6 and §7`), or the page itself when no other
  member's sign stands earlier in the sentence and no possessive (`its §8`)
  names another; anything else, a range, a sign in code and a number with no
  heading, is recorded unresolved, keeps its raw text in the mask and is listed
  for reading;
- words after a sign that equal the title of the section or of a heading inside
  it are part of the reference, and the reference resolves to that heading;
- `MEMBER, Title`, outside a link, resolves to that member's heading.

A link's text is kept in the mask except the target member's name, a sign and
its number and the target heading's title, so a link whose visible words lose
anything else differs. A heading line is masked as its level and its title
without a number.

`compare` pairs each member's heading lists (same count and levels; a title may
differ only by its number or as a retitle the given file lists), aligns each
member's masked lines and reports every line whose mask differs: a changed
target, a changed word, or a reference the after tree cannot resolve. For each
target some reference names, it compares the digest of the target section's
masked lines. With `--row-ids`, the after side's family-table ids (rows.py) are undone first,
a declared transform, so that change shows no difference and every other
change still does. With `--pillar-ids`, the after side's Pillar cells (pillars.py)
read their contribution numbers again: `PL-a to PL-b` is `a–b` and `PL-n` is `n`. Generated pages (the frames a frame manifest lists, the README
regions between the generator's markers) and the manifest's generated fields
are left out: the generator rewrites them and check_frames proves them.
"""
import argparse
import difflib
import hashlib
import json
import re
import sys
import unicodedata
from pathlib import Path, PurePosixPath

TEXT_SUFFIXES = {'.md', '.json', '.py', '.html', '.yaml', '.yml', '.txt', '.sh', '.toml'}
FENCE = re.compile(r'^ {0,3}(`{3,}|~{3,})')
HEADING = re.compile(r'^(#{1,6}) (.+?)\s*$')
ANCHOR_ID = re.compile(r"""<a\s+(?:id|name)\s*=\s*["']([^"']+)["']""")
NUMBER = re.compile(r'^(\d+(?:\.\d+)*[A-Z]?)[.)]?\s+(.*)$')
REGIONS = (('<!-- frame-common:start -->', '<!-- frame-common:end -->'),
           ('<!-- frame-index:start -->', '<!-- frame-index:end -->'))
GENERATED_KEYS = re.compile(r'(sha256|bytes|^size$|^rows$|^total$|^path$|common_bytes|alone|after)')
LINK = re.compile(r'\[((?:[^\[\]]|\[[^\]]*\])*)\]\(([^)\s]*)\)')
BARE_ANCHOR = re.compile(r'(?<![\w/.-])([\w./-]*\.md)#([\w-]+)')
CODE = re.compile(r'`[^`]*`')
SIGN = re.compile(
    r"(?:`?(?P<member>\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*)(?:\.md)?`?(?:'s)?,?\s+)?"
    r'(?P<sign>§\s?|\b[Ss]ection\s+)(?P<num>\d+(?:\.\d+)*[A-Z]?)(?![\w.]\d)'
    r'(?P<step>\s+step\s+(?P<stepnum>\d+[A-Z]?))?')
RANGE_AFTER = re.compile(r'^\s*(?:to|through|–|-)\s*(?:§\s?)?\d')
LIST_GLUE = re.compile(r'^\s*(?:,|,?\s*and|,?\s*or)\s*$')
POSSESSIVE = re.compile(r"(?:\bits|\btheir|\bwhose|\bthat member's|\bthe member's|\bthe other's|(?<!this member)'s)\s*$")
SENTENCE_END = re.compile(r'(?:[.!?]["\')\]]*\s+(?=[A-Z\[`(])|\|)')


def slug(text):
    value = re.sub(r'<[^>]*>', '', text).replace('`', '').lower()
    value = unicodedata.normalize('NFC', value)
    return re.sub(r'\s', '-', re.sub(r'[^\w\-\s]', '', value))


def strip_number(title):
    match = NUMBER.match(title)
    return (match[1], match[2]) if match else (None, title)


def digest(lines):
    return hashlib.sha256('\n'.join(lines).encode('utf-8')).hexdigest()


class Member:
    """A Markdown member's headings, slugs and number map in one tree."""

    def __init__(self, rel, text):
        self.rel = rel
        self.lines = text.split('\n')
        self.headings = []  # (line index, level, raw title, number, title)
        ids = {}  # an `id` or `name` attribute's anchor: the section that holds it
        fence = None
        for i, line in enumerate(self.lines):
            f = FENCE.match(line)
            if f:
                fence = f[1][0] if fence is None else (None if fence == f[1][0] else fence)
                continue
            if fence:
                continue
            h = HEADING.match(line)
            if h:
                number, title = strip_number(h[2])
                self.headings.append((i, len(h[1]), h[2], number, title))
            elif self.headings:
                for anchor in ANCHOR_ID.findall(line):
                    ids.setdefault(anchor, len(self.headings) - 1)
        self.slugs = {}
        seen = {}
        for k, (_, _, raw, _, _) in enumerate(self.headings):
            base = slug(raw)
            n = seen.get(base, 0)
            seen[base] = n + 1
            self.slugs.setdefault(base if n == 0 else f'{base}-{n}', k)
        # a link to an alias or a labelled paragraph's id resolves to the section that holds it
        for anchor, k in ids.items():
            self.slugs.setdefault(anchor, k)
        self.numbers = {}
        parents = {}
        for k, (_, level, _, number, _) in enumerate(self.headings):
            parents[level] = (k, number)
            for deeper in [x for x in parents if x > level]:
                del parents[deeper]
            if number is None:
                continue
            outer = [parents[x] for x in sorted(parents) if x < level]
            outer_number = outer[-1][1] if outer else None
            if '.' in number or outer_number is None:
                self.numbers.setdefault(number, k)
            else:
                self.numbers.setdefault(f'{outer_number} step {number}', k)

    def extent(self, k):
        start, level = self.headings[k][0], self.headings[k][1]
        end = len(self.lines)
        for i, other, *_ in self.headings[k + 1:]:
            if other <= level:
                end = i
                break
        return start, end

    def within(self, k):
        """Heading indexes of k and every heading inside its section."""
        start, end = self.extent(k)
        return [j for j, h in enumerate(self.headings) if start <= h[0] < end]

    def enclosing_numbers(self, k):
        start = self.headings[k][0]
        out = []
        for j, (i, level, _, number, _) in enumerate(self.headings):
            s, e = self.extent(j)
            if s <= start < e and number:
                out.append(number)
        return out


class Tree:
    def __init__(self, root):
        self.root = Path(root)
        self.files = {}
        for path in sorted(self.root.rglob('*')):
            if not path.is_file() or path.is_symlink() or path.suffix not in TEXT_SUFFIXES:
                continue
            if '__pycache__' in path.parts or path.name.startswith('LICENSE'):
                continue
            rel = path.relative_to(self.root).as_posix()
            try:
                self.files[rel] = path.read_text(encoding='utf-8')
            except UnicodeDecodeError:
                continue
        self.members = {rel: Member(rel, text) for rel, text in self.files.items() if rel.endswith('.md')}
        stems = {}
        for rel in self.members:
            stems.setdefault(PurePosixPath(rel).stem, []).append(rel)
        self.by_name = {name: rels[0] for name, rels in stems.items() if len(rels) == 1}
        manifest = json.loads(self.files.get('standards/frames/FRAME_INPUTS.json', '{}') or '{}')
        self.generated = {f'standards/frames/{PurePosixPath(f["path"]).name}'
                          for f in manifest.get('frames', []) if isinstance(f, dict) and f.get('path')}

    def target_id(self, rel, k):
        return f'{rel}#{k}'


class Resolver:
    def __init__(self, tree):
        self.tree = tree
        self.unresolved = []
        self.inconsistent = []
        self.targets = {}

    def note(self, where, target):
        self.targets.setdefault(target, []).append(where)

    # --- links ---------------------------------------------------------------
    def resolve_dest(self, base_dir, page_rel, dest):
        if re.match(r'^[A-Za-z][A-Za-z0-9+.-]*:', dest) or dest.startswith('/'):
            return None
        path, _, fragment = dest.partition('#')
        if path:
            joined = PurePosixPath(base_dir) / path
            parts = []
            for p in joined.parts:
                if p == '..':
                    if not parts:
                        return None
                    parts.pop()
                elif p != '.':
                    parts.append(p)
            rel = '/'.join(parts)
        else:
            rel = page_rel
        if rel not in self.tree.members:
            return ('file', rel) if rel in self.tree.files else None
        if not fragment:
            return ('member', rel)
        member = self.tree.members[rel]
        if fragment in member.slugs:
            return ('heading', rel, member.slugs[fragment])
        return ('broken', rel, fragment)

    def link_residue(self, text, target):
        if target[0] != 'heading':
            return text
        member = self.tree.members[target[1]]
        residue = text
        title = member.headings[target[2]][4]
        variants = [title, re.sub(r'\s*\([^()]*\)\s*$', '', title)]
        for v in variants:
            if v:
                residue = re.sub(re.escape(v), ' ', residue, flags=re.IGNORECASE)
        residue = re.sub(r'§\s?\d+(?:\.\d+)*[A-Z]?(?:\s+step\s+\d+[A-Z]?)?', ' ', residue)
        stem = PurePosixPath(target[1]).stem
        residue = re.sub(r'\b' + re.escape(stem) + r"\b(?:'s)?", ' ', residue)
        residue = re.sub(r'[\s,]+', ' ', residue).strip()
        return residue

    def link_consistency(self, where, text, target):
        if target[0] != 'heading':
            return
        signs = re.findall(r'§\s?(\d+(?:\.\d+)*[A-Z]?)', text)
        if not signs:
            return
        enclosing = self.tree.members[target[1]].enclosing_numbers(target[2])
        for s in signs:
            if s not in enclosing:
                self.inconsistent.append({'where': where, 'text': text, 'sign': s,
                                          'target': self.describe(target), 'enclosing': enclosing})

    def describe(self, target):
        if target is None:
            return None
        if target[0] == 'heading':
            return f'{target[1]} :: {self.tree.members[target[1]].headings[target[2]][4]}'
        return f'{target[0]} {target[1]}'

    @staticmethod
    def token(target, residue=''):
        if target is None:
            return None
        kind = target[0]
        if kind == 'heading':
            core = f'{target[1]}#{target[2]}'
        elif kind == 'broken':
            core = f'BROKEN {target[1]}#{target[2]}'
        else:
            core = target[1]
        return f'⟦{core}|{residue}⟧'

    # --- signs ---------------------------------------------------------------
    def title_after(self, member, k, after):
        """(heading index, consumed length) for words after a sign naming a heading in k's section."""
        best = None
        for j in member.within(k):
            title = member.headings[j][4]
            for candidate in {title, re.sub(r'\s*\([^()]*\)\s*$', '', title)}:
                if not candidate:
                    continue
                flags = re.IGNORECASE if j == k else 0
                m = re.match(r'(,?\s+)(' + re.escape(candidate) + r')(?![\w-])', after, flags)
                if m and (best is None or len(m[0]) > best[1]):
                    best = (j, len(m[0]))
        return best

    def sign_target(self, member_rel, num, step):
        member = self.tree.members.get(member_rel)
        if member is None:
            return None
        key = f'{num} step {step}' if step else num
        k = member.numbers.get(key)
        return None if k is None else k


def protected_spans(line):
    spans = [m.span() for m in CODE.finditer(line)]
    return spans


def inside(pos, spans):
    return any(s <= pos < e for s, e in spans)


def mask_text(resolver, page_rel, base_dir, text, where, context):
    """Mask one line (or JSON string) of a page; `context` carries the sentence state across lines.

    context['qualified'] is the member another member's sign or link named
    earlier in the sentence; a sentence end, a table cell or a list item resets it.
    """
    tree = resolver.tree
    code = protected_spans(text)
    pieces = []  # (start, end, replacement, target)
    events = []  # (position, kind, payload)
    links = []
    for m in LINK.finditer(text):
        if inside(m.start(), code):
            continue
        target = resolver.resolve_dest(base_dir, page_rel, m[2])
        if target is None:
            continue
        links.append(m.span())
        residue = resolver.link_residue(m[1], target)
        resolver.link_consistency(where, m[1], target)
        if target[0] == 'heading':
            resolver.note(where, f'{target[1]}#{target[2]}')
        if target[0] == 'broken':
            resolver.unresolved.append({'where': where, 'text': m[0], 'reason': 'link anchor names no heading'})
        pieces.append((m.start(), m.end(), Resolver.token(target, residue), target))
        events.append((m.start(), 'link', target))
    for m in BARE_ANCHOR.finditer(text):
        if any(s <= m.start() < e for s, e in links):
            continue
        target = resolver.resolve_dest(base_dir, page_rel, f'{m[1]}#{m[2]}')
        if target is None:
            continue
        if target[0] == 'heading':
            resolver.note(where, f'{target[1]}#{target[2]}')
        pieces.append((m.start(), m.end(), Resolver.token(target, 'bare'), target))
        events.append((m.start(), 'link', target))
    taken = [(s, e) for s, e, *_ in pieces]
    for m in re.finditer(r'\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*\b', text):
        rel_name = tree.by_name.get(m[0], '')
        if rel_name in tree.members and not any(s <= m.start() < e for s, e in links):
            events.append((m.start(), 'link', ('member', rel_name)))
    for m in SIGN.finditer(text):
        if any(s <= m.start('sign') < e for s, e in taken):
            continue
        events.append((m.start('sign'), 'sign', m))
    for m in SENTENCE_END.finditer(text):
        events.append((m.start(), 'end', None))
    events.sort(key=lambda x: (x[0], {'end': 0, 'link': 1, 'sign': 2}[x[1]]))
    prev = None  # (member_rel or None, end position) of the last sign in this line
    for position, kind, payload in events:
        if kind == 'end':
            context['qualified'] = None
            prev = None
            continue
        if kind == 'link':
            target = payload
            if target and target[0] in ('heading', 'member', 'broken') and target[1] != page_rel:
                context['qualified'] = target[1]
            continue
        m = payload
        sign_at = m.start('sign')
        named = m['member']
        start = m.start() if named else sign_at
        member_rel = None
        reason = None
        if named and tree.by_name.get(named, '').endswith('.md'):
            member_rel = tree.by_name[named]
        elif named:
            start, named = sign_at, None
        glue = text[prev[1]:start] if prev else None
        if inside(sign_at, code):
            reason = 'sign inside code'
        elif RANGE_AFTER.match(text[m.end():]) or (glue is not None and re.match(r'^\s*(?:to|through|–|-)\s*$', glue)):
            reason = 'range'
        elif member_rel is None:
            if glue is not None and LIST_GLUE.match(glue) and prev[0]:
                member_rel = prev[0]
            elif POSSESSIVE.search(text[:start]):
                reason = 'possessive names another member'
            elif context.get('qualified') and context['qualified'] != page_rel:
                reason = 'another member is named earlier in the sentence'
            else:
                member_rel = page_rel
        target = None
        consumed_end = m.end()
        if reason is None:
            if member_rel not in tree.members:
                reason = 'member is not a Markdown member of the payload'
            else:
                k = resolver.sign_target(member_rel, m['num'], m['stepnum'])
                if k is None:
                    reason = 'no heading carries this number'
                else:
                    after = resolver.title_after(tree.members[member_rel], k, text[m.end():])
                    if after:
                        k, length = after
                        consumed_end = m.end() + length
                    target = ('heading', member_rel, k)
        raw = text[start:m.end()]
        if target is None:
            resolver.unresolved.append({'where': where, 'text': raw, 'reason': reason,
                                        'context': text[max(0, start - 70):m.end() + 40]})
            pieces.append((start, m.end(), f'⟦?{raw}⟧', None))
            prev = (None, m.end())
        else:
            resolver.note(where, f'{target[1]}#{target[2]}')
            pieces.append((start, consumed_end, Resolver.token(target, ''), target))
            prev = (member_rel, consumed_end)
        if member_rel and member_rel != page_rel:
            context['qualified'] = member_rel
        taken.append((start, consumed_end))
    if re.search(r'[.!?]["\')\]]*\s*$', text):
        context['qualified'] = None
    # `MEMBER, Title` outside links
    for m in re.finditer(r"(`?)\b([A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+|[A-Z]{3,})(?:\.md)?\1(?:'s)?, ", text):
        if any(s <= m.start() < e for s, e in taken) or (inside(m.start(), code) and not m[1]):
            continue
        rel = tree.by_name.get(m[2])
        if not rel or rel not in tree.members:
            continue
        member = tree.members[rel]
        rest = text[m.end():]
        best = None
        for j, h in enumerate(member.headings):
            if h[1] < 2:
                continue
            if rest.startswith(h[4]) and not re.match(r'[\w-]', rest[len(h[4]):len(h[4]) + 1] or ' '):
                if best is None or len(h[4]) > best[1]:
                    best = (j, len(h[4]))
        if best:
            target = ('heading', rel, best[0])
            resolver.note(where, f'{rel}#{best[0]}')
            pieces.append((m.start(), m.end() + best[1], Resolver.token(target, ''), target))
            taken.append((m.start(), m.end() + best[1]))
    pieces.sort(key=lambda x: (x[0], x[1]))
    out, cursor = [], 0
    for s, e, rep, _ in pieces:
        if s < cursor:
            continue
        out.append(text[cursor:s])
        out.append(rep)
        cursor = e
    out.append(text[cursor:])
    return ''.join(out)


def record_tree(root):
    tree = Tree(root)
    resolver = Resolver(tree)
    files = {}
    for rel, text in tree.files.items():
        if rel in tree.generated:
            continue
        if rel == 'standards/frames/FRAME_INPUTS.json':
            files[rel] = record_manifest(resolver, rel, text)
            continue
        base_dir = str(PurePosixPath(rel).parent)
        masked = []
        lines = text.split('\n')
        member = tree.members.get(rel)
        heading_at = {h[0]: h for h in member.headings} if member else {}
        region = None
        context = {}
        fence = None
        for i, line in enumerate(lines):
            stripped = line.strip()
            if region is None:
                for start, end in REGIONS:
                    if stripped == start:
                        region = end
                        masked.append((i + 1, '⟦generated region⟧'))
                        break
                if region is not None:
                    continue
            else:
                if stripped == region:
                    region = None
                continue
            if rel.endswith('.md'):
                f = FENCE.match(line)
                if f:
                    fence = f[1][0] if fence is None else (None if fence == f[1][0] else fence)
            if i in heading_at:
                h = heading_at[i]
                masked.append((i + 1, f'H{h[1]}:{h[4]}'))
                context = {}
                continue
            if not stripped or stripped.startswith(('- ', '* ', '|')) or re.match(r'^\d+\. ', stripped):
                context = {}
            masked.append((i + 1, mask_text(resolver, rel, base_dir, line, f'{rel}:{i + 1}', context)))
        files[rel] = masked
    sections = {}
    for target in resolver.targets:
        rel, k = target.rsplit('#', 1)
        member = tree.members[rel]
        s, e = member.extent(int(k))
        masked = {n: t for n, t in files.get(rel, [])}
        sections[target] = {
            'title': member.headings[int(k)][4],
            'digest': digest([masked.get(n, '') for n in range(s + 2, e + 1)]),
            'references': len(resolver.targets[target]),
        }
    return {
        'kind': 'stdo.t009-reference-proof-record',
        'root': str(root),
        'headings': {rel: [[h[1], h[2], h[4]] for h in m.headings] for rel, m in tree.members.items()},
        'files': files,
        'targets': sections,
        'unresolved': resolver.unresolved,
        'inconsistent': resolver.inconsistent,
        'reference_count': sum(len(v) for v in resolver.targets.values()),
    }


def record_manifest(resolver, rel, text):
    """The manifest's authored strings by JSON path, masked; owner/anchor pairs as targets."""
    document = json.loads(text)
    out = []

    def walk(value, path):
        if isinstance(value, dict):
            owner = value.get('owner')
            for key, item in value.items():
                sub = f'{path}/{key}'
                if GENERATED_KEYS.search(key) and key not in ('acquire',):
                    continue
                if key in ('anchor', 'span_until') and isinstance(owner, str) and isinstance(item, str):
                    target = resolver.resolve_dest('', rel, f'{owner}#{item}')
                    if target and target[0] == 'heading':
                        resolver.note(f'{rel}:{sub}', f'{target[1]}#{target[2]}')
                    elif target is None or target[0] == 'broken':
                        resolver.unresolved.append({'where': f'{rel}:{sub}', 'text': f'{owner}#{item}',
                                                    'reason': 'manifest anchor names no heading'})
                    out.append((sub, Resolver.token(target, 'anchor') or f'⟦?{owner}#{item}⟧'))
                    continue
                walk(item, sub)
        elif isinstance(value, list):
            for n, item in enumerate(value):
                walk(item, f'{path}/{n}')
        elif isinstance(value, str):
            base = 'standards' if path.startswith(('/common/', '/common_routes/', '/preamble')) else 'standards/frames'
            if path.startswith('/preamble'):
                base = 'standards/frames'
            out.append((path, mask_text(resolver, f'{base}/__manifest__', base, value, f'{rel}:{path}', {})))
    walk(document, '')
    return out


ROW_HEADER = re.compile(r'^\| Id (\| Premises, with standing \|.*)$')
ROW_CELL = re.compile(r'^\| F\d+-R\d+ (\|.*)$')
ROW_ITEM = re.compile(r'^- F\d+-R(\d+),')
ROW_ENTRY = re.compile(r'^- F\d+-R(\d+): ')


def undo_row_ids(lines):
    """The inverse of rows.py on one file's masked lines: a declared transform, not a resolution.

    A family table's `Id` header cell, its separator's extra cell and each row's
    `F<n>-R<k>` cell are removed; a consumers item `- F<n>-R<k>,` reads `- Row k,`
    again, and an entry `- F<n>-R<k>: ` of an ordered consumers list reads `k. `,
    its continuation lines indented by three spaces again."""
    out, header, entry = [], False, False
    for n, t in lines:
        m = ROW_HEADER.match(t)
        if m:
            out.append((n, m[1]))
            header = True
            continue
        if header and t.startswith('|---|'):
            out.append((n, t[4:]))
            header = False
            continue
        header = False
        m = ROW_CELL.match(t)
        if m:
            out.append((n, m[1]))
            continue
        m = ROW_ITEM.match(t)
        if m:
            out.append((n, f'- Row {m[1]},' + t[m.end():]))
            entry = False
            continue
        m = ROW_ENTRY.match(t)
        if m:
            out.append((n, f'{m[1]}. ' + t[m.end():]))
            entry = True
            continue
        if entry and t.startswith('  ') and not t.startswith('   '):
            out.append((n, ' ' + t))
            continue
        entry = entry and not t.strip()
        out.append((n, t))
    return out


PILLAR_ROW = re.compile(r'^\| F\d+(?:-R\d+)? \|')


def undo_pillar_ids(lines):
    """The inverse of pillars.py on one file's masked lines: a declared transform, not a resolution.

    In a family-table or index row, the last cell's `PL-a to PL-b` reads `a–b`
    and each `PL-n` reads `n` again."""
    out = []
    for n, t in lines:
        if PILLAR_ROW.match(t):
            head, sep, last = t.rpartition('| ')
            if sep and last.endswith(' |'):
                last = re.sub(r'PL-(\d+) to PL-(\d+)', r'\1–\2', last)
                t = head + sep + re.sub(r'PL-(\d+)', r'\1', last)
        out.append((n, t))
    return out


def undo(lines, row_ids, pillar_ids):
    if row_ids:
        lines = undo_row_ids(lines)
    if pillar_ids:
        lines = undo_pillar_ids(lines)
    return lines


def compare(before, after, retitles, row_ids=False, pillar_ids=False):
    report = {'headings': [], 'lines': [], 'sections': [], 'files': []}
    for rel, old in before['headings'].items():
        new = after['headings'].get(rel)
        if new is None:
            report['headings'].append({'member': rel, 'problem': 'member missing after'})
            continue
        if len(old) != len(new) or any(a[0] != b[0] for a, b in zip(old, new)):
            report['headings'].append({'member': rel, 'problem': 'heading lists do not pair',
                                       'before': len(old), 'after': len(new)})
            continue
        for k, (a, b) in enumerate(zip(old, new)):
            if a[2] != b[2] and retitles.get(rel, {}).get(a[1]) != b[1]:
                report['headings'].append({'member': rel, 'index': k, 'before': a[1], 'after': b[1]})
    for rel, old in before['files'].items():
        new = after['files'].get(rel)
        if new is None:
            report['files'].append(rel)
            continue
        for raw, title in retitles.get(rel, {}).items():
            pattern = re.compile(r'^(H\d):' + re.escape(strip_number(raw)[1]) + '$')
            old = [(n, pattern.sub(lambda m: f'{m[1]}:{title}', t)) for n, t in old]
        new = undo(new, row_ids, pillar_ids)
        old_text = [t for _, t in old]
        new_text = [t for _, t in new]
        if old_text == new_text:
            continue
        matcher = difflib.SequenceMatcher(None, old_text, new_text, autojunk=False)
        for tag, i1, i2, j1, j2 in matcher.get_opcodes():
            if tag == 'equal':
                continue
            report['lines'].append({
                'file': rel, 'tag': tag,
                'before': [list(x) for x in old[i1:i2]],
                'after': [list(x) for x in new[j1:j2]],
            })
    for target, info in before['targets'].items():
        other = after['targets'].get(target)
        if other is None:
            continue
        if (row_ids or pillar_ids) and info['digest'] != other['digest']:
            rel, k = target.rsplit('#', 1)
            o = dict(before['files'].get(rel, []))
            a = dict(undo(after['files'].get(rel, []), row_ids, pillar_ids))
            s, e = section_lines(before, rel, int(k))
            s2, e2 = section_lines(after, rel, int(k))
            if [o.get(n, '') for n in range(s, e)] == [a.get(n, '') for n in range(s2, e2)]:
                continue
        if info['digest'] != other['digest']:
            report['sections'].append({'target': target, 'title': info['title']})
    return report


def section_lines(record, rel, k):
    """The 1-based line numbers of heading k's body, from a record's masked heading lines."""
    heads = [(n, t) for n, t in record['files'][rel] if re.match(r'^H\d:', t)]
    level = int(heads[k][1][1])
    start = heads[k][0] + 1
    end = next((n for n, t in heads[k + 1:] if int(t[1]) <= level), max(n for n, _ in record['files'][rel]) + 1)
    return start, end


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = ap.add_subparsers(dest='command', required=True)
    rec = sub.add_parser('record')
    rec.add_argument('--root', required=True, type=Path)
    rec.add_argument('--out', required=True, type=Path)
    cmp_ = sub.add_parser('compare')
    cmp_.add_argument('before', type=Path)
    cmp_.add_argument('after', type=Path)
    cmp_.add_argument('--retitles', type=Path)
    cmp_.add_argument('--row-ids', action='store_true',
                      help="undo rows.py's family-table ids on the after side before comparing")
    cmp_.add_argument('--pillar-ids', action='store_true',
                      help="undo pillars.py's Pillar ids on the after side before comparing")
    cmp_.add_argument('--out', type=Path)
    cmp_.add_argument('--summary', type=Path, help='a compact record: counts, differences, unresolved after')
    args = ap.parse_args(argv)
    if args.command == 'record':
        record = record_tree(args.root)
        args.out.write_text(json.dumps(record, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
        reasons = {}
        for item in record['unresolved']:
            reasons[item['reason']] = reasons.get(item['reason'], 0) + 1
        print(f"references resolved: {record['reference_count']}; targets: {len(record['targets'])}; "
              f"unresolved: {len(record['unresolved'])} {reasons}; "
              f"link text naming another section than its destination: {len(record['inconsistent'])}")
        return 0
    before = json.loads(args.before.read_text(encoding='utf-8'))
    after = json.loads(args.after.read_text(encoding='utf-8'))
    retitles = json.loads(args.retitles.read_text(encoding='utf-8')) if args.retitles else {}
    report = compare(before, after, retitles, args.row_ids, args.pillar_ids)
    if args.summary:
        summary = {
            'kind': 'stdo.t009-reference-proof',
            'standing': 'proof of no change of target; decides nothing',
            'before': {'references': before['reference_count'], 'targets': len(before['targets']),
                       'unresolved': len(before['unresolved'])},
            'after': {'references': after['reference_count'], 'targets': len(after['targets']),
                      'unresolved': len(after['unresolved'])},
            'retitles': retitles,
            'heading_problems': report['headings'],
            'members_missing': report['files'],
            'lines_differing': report['lines'],
            'target_sections_differing': report['sections'],
            'unresolved_after': [{k: v for k, v in item.items() if k != 'context'} | {'context': item.get('context', '')}
                                 for item in after['unresolved']],
            'link_text_naming_another_section_before': before['inconsistent'],
        }
        args.summary.write_text(json.dumps(summary, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
    if args.out:
        args.out.write_text(json.dumps(report, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
    changed = sum(len(x['before']) for x in report['lines'])
    kept = sum(len(v['references']) if isinstance(v['references'], list) else v['references']
               for v in before['targets'].values())
    print(f"before: {before['reference_count']} references to {len(before['targets'])} targets, "
          f"{len(before['unresolved'])} unresolved; after: {after['reference_count']} references, "
          f"{len(after['unresolved'])} unresolved")
    print(f"heading problems: {len(report['headings'])}; members missing: {len(report['files'])}; "
          f"line blocks differing: {len(report['lines'])} ({changed} lines before); "
          f"target sections whose masked text differs: {len(report['sections'])}")
    return 0 if not (report['headings'] or report['files'] or report['lines'] or report['sections']) else 1


if __name__ == '__main__':
    raise SystemExit(main())

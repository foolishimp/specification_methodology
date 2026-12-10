#!/usr/bin/env python3
"""Test every byte claim of a disposition record's statements against the predecessor and successor bytes.

usage: byte_claims.py --record FILE --predecessor DIR --successor DIR [--manager FILE --predecessor-assets DIR]

A byte claim is a sentence of a claim's semantic_comparison that says bytes, lines, text, fields or files are the
same in the predecessor and the successor, or in two named files. A sentence is a byte claim candidate where any of
WORDINGS matches it; each candidate must match one of CLASSES, the first that matches deciding:

- a tested class compares the bytes the sentence names and says whether the sentence holds;
- a declared class says why the sentence asserts no identity of these bytes, or why the trees cannot test it; what
  is left of the sentence once the declared phrase is taken out must match no wording, or the sentence fails;
- the class "untestable" holds a wording that names its lines or part only in prose ("every other line", "the rest
  of the section", "the lead paragraph is byte-identical"), which no comparison can test as written: it fails, and the
  statement is to say "N of the section's M predecessor lines are byte-identical in the successor, in the same
  order" (tested by the longest common subsequence of the two line lists), or quote the part;
- a candidate no class matches fails, so a new wording of identity cannot pass untested;
- the class "cited element text" fails a sentence that states the text of an element or part a citation names
  ("the cited elements and their text are unchanged", "the cited text is the same" or "is unchanged", "the cited
  elements are the same elements", "their text differs by the ids they gained"): that text lies outside the citing
  claim's ranges and this tool does not read it. A statement says what happened to the citation, and that what
  changed in a cited element or part is stated by the claim of the section that holds it, which that claim's own
  statement and ranges carry (the review of 3.3.0-rc.30, finding A3).

Lines are the lines of a claim's predecessor range and of its successor ranges, in order; a section claim without a
range is read whole. derive_dispositions.py runs check() on the claims it derives, before it writes the record, and
refuses where a byte claim fails; run alone, this tool reads a written record and exits 1 where one fails.

--manager is the manager source record derive_dispositions.py reads (successor commit and built assets);
--predecessor-assets holds the predecessor's wheel, constraints and runtime. Without them a manager claim fails."""
import argparse
import ast
import collections
import difflib
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import zipfile

SENTENCE = re.compile(r'(?<=[.;])\s+(?=[A-Z"(`\[a-z])')

WORDINGS = [  # (name, regex): a sentence that matches any is a byte claim candidate
    ('byte, bytes', r'\bbytes?\b|\bbyte-'),
    ('identical', r'\bidentical\b'),
    ('verbatim', r'\bverbatim\b'),
    ('equal, equals', r'\bequals?\b'),
    ('the same text', r'\bthe same text\b|\btext (?:is|are) the same\b'),
    ('text unchanged or kept', r'\btext\b[^.;]{0,60}\b(?:unchanged|kept)\b'),
    ('the rest of', r'\b[Tt]he rest of the\b'),
    ('every or each line, row or field', r'\b(?:[Ee]very|[Ee]ach) (?:other )?(?:predecessor )?(?:line|row|field)s?\b'
                                         r'[^.;]*\b(?:byte|identical|unchanged|kept|same)'),
    ('only subheadings', r'\b[Oo]nly subheadings\b'),
    ('a quotation or sentence kept', r'"[^"]+" (?:is|are) kept\b|\bsentence (?:is|are) kept\b'),
    ("in the predecessor's words", r"\bin the predecessor's words\b"),
    ('a predecessor frame copies', r'^The predecessor frame copies\b'),
    ('cited element or part', r'\bcited (?:elements?|text|parts?)\b|\btheir text differs\b'),
]

COUNT = re.compile(r"(\d+) of (?:the |its |the section's |the block's )?(\d+) predecessor lines (?:is|are) "
                   r"byte-identical in the successor, in the same order")
FRAME = re.compile(r'^The predecessor frame copies (\d+) owning sections?\b(.*)$', re.S)
MANAGER = re.compile(r"^The wheel's (?P<files>\d+) package files equal the committed source, the runtime conserves "
                     r"the (?P<third>\d+) third-party wheels(?: of 3\.1\.0-rc\.3 and adds (?P<add1>\S+ [\d.]+) and "
                     r"(?P<add2>\S+ [\d.]+))?, and the constraints (?:(?P<same>are byte-identical)|file keeps each line "
                     r"of 3\.1\.0-rc\.3's, in order, and adds `(?P<line1>[^`]+)` and `(?P<line2>[^`]+)`)\.?$")


def sha(data):
    return hashlib.sha256(data).hexdigest()


def lines_of(root, sources):
    out = []
    for s in sources:
        if not s.get('path') or not (root / s['path']).is_file():
            continue
        text = (root / s['path']).read_text(encoding='utf-8').splitlines()
        out += text[s['start_line'] - 1:s['end_line']] if s.get('start_line') else text
    return out


def lcs(a, b):
    """The longest common subsequence of two line lists: the matched (i, j) pairs, in order."""
    m = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a) - 1, -1, -1):
        for j in range(len(b) - 1, -1, -1):
            m[i][j] = m[i + 1][j + 1] + 1 if a[i] == b[j] else max(m[i + 1][j], m[i][j + 1])
    i = j = 0
    pairs = []
    while i < len(a) and j < len(b):
        if a[i] == b[j]:
            pairs.append((i, j))
            i, j = i + 1, j + 1
        elif m[i + 1][j] >= m[i][j + 1]:
            i += 1
        else:
            j += 1
    return pairs


def flat(lines):
    return ' '.join(' '.join(x.split()) for x in lines)


def _sides(ctx, claim):
    return lines_of(ctx['pred'], claim.get('predecessor_sources', [])), \
        lines_of(ctx['succ'], claim.get('successor_sources', []))


def t_all_lines(ctx, claim, sentence, m):
    a, b = _sides(ctx, claim)
    n = len(lcs(a, b))
    return n == len(a) and a != [], f'{n} of {len(a)} predecessor lines are byte-identical in the successor, in order'


def t_only_subheadings(ctx, claim, sentence, m):
    a, b = _sides(ctx, claim)
    pairs = lcs(a, b)
    kept = {j for _, j in pairs}
    added = [x for j, x in enumerate(b) if j not in kept and x.strip() and not re.match(r'#{1,6} ', x)]
    ok = len(pairs) == len(a) and not added
    return ok, (f'{len(pairs)} of {len(a)} predecessor lines kept in order; {len(added)} added successor lines are '
                f'neither a heading nor blank')


def t_count(ctx, claim, sentence, m):
    a, b = _sides(ctx, claim)
    n = len(lcs(a, b))
    said, total = int(m[1]), int(m[2])
    ok = n == said and len(a) == total
    return ok, f'{n} of {len(a)} predecessor lines are byte-identical in the successor, in order (said {said} of {total})'


def t_quoted_line(ctx, claim, sentence, m):
    a, b = _sides(ctx, claim)
    opening = m[1]
    pa = [x for x in a if x.startswith(opening)]
    sb = [x for x in b if x.startswith(opening)]
    ok = len(pa) == 1 and len(sb) == 1 and pa[0] == sb[0]
    return ok, f'predecessor lines opening so: {len(pa)}, successor: {len(sb)}, equal: {pa == sb}'


def t_quotes(ctx, claim, sentence, m):
    quotes = re.findall(r'"([^"]+)"', m[0])
    a, b = _sides(ctx, claim)
    if not a and not b:  # a frame task claim holds its two task sentences in its sources
        a = [s['text'] for s in claim.get('predecessor_sources', []) if s.get('text')]
        b = [s['text'] for s in claim.get('successor_sources', []) if s.get('text')]
    fa, fb = flat(a), flat(b)
    missing = [q for q in quotes if ' '.join(q.split()) not in fa or ' '.join(q.split()) not in fb]
    return bool(quotes) and not missing, f'{len(quotes)} quoted, not in both sides: {missing}'


def t_members(ctx, claim, sentence, m):
    paths = [s['path'] for s in claim.get('predecessor_sources', [])]
    bad = [p for p in paths if not (ctx['pred'] / p).is_file() or not (ctx['succ'] / p).is_file()
           or (ctx['pred'] / p).read_bytes() != (ctx['succ'] / p).read_bytes()]
    ok = bool(paths) and not bad and (m[1] is None or int(m[1]) == len(paths))
    return ok, f'{len(paths)} members, {len(bad)} differ{": " + ", ".join(bad) if bad else ""}'


def t_adr_templates(ctx, claim, sentence, m):
    found = sorted(p.relative_to(ctx['pred']).as_posix()
                   for p in (ctx['pred'] / 'standards/templates').rglob('*') if p.is_file() and 'ADR' in p.name)
    differ = [p for p in found if (ctx['succ'] / p).is_file()
              and (ctx['pred'] / p).read_bytes() != (ctx['succ'] / p).read_bytes()]
    listed = {s['path'] for s in claim.get('predecessor_sources', [])}
    ok = len(found) == 2 and differ == found and not listed & set(found)
    return ok, f'ADR templates {found}, differing {len(differ)}, among the byte-equal members {sorted(listed & set(found))}'


def t_json_fields(ctx, claim, sentence, m):
    path = claim['predecessor_sources'][0]['path']
    raw_a, raw_b = (ctx['pred'] / path).read_text(), (ctx['succ'] / path).read_text()
    ja, jb = json.loads(raw_a), json.loads(raw_b)
    changed = sorted(k for k in set(ja) | set(jb) if ja.get(k) != jb.get(k))
    statement = claim['semantic_comparison']
    unnamed = [k for k in changed if not isinstance(ja.get(k), str) or not isinstance(jb.get(k), str)
               or k not in statement or ja[k] not in statement or jb[k] not in statement]
    rebuilt = raw_a
    for k in changed:
        if k not in unnamed:
            rebuilt = rebuilt.replace(json.dumps(ja[k]), json.dumps(jb[k]))
    ok = not unnamed and rebuilt == raw_b
    return ok, f'fields that differ: {changed}; not named with both values: {unnamed}; rest byte-identical: {rebuilt == raw_b}'


HEADING = re.compile(r'^(#{1,6})\s+(.*?)\s*$')


def _slug(title):
    return re.sub(r'[^\w\- ]', '', title.strip().lower()).replace(' ', '-')


def _owning_section(root, member, anchor):
    lines = (root / 'standards' / member).read_text().splitlines()
    fence = False
    for i, line in enumerate(lines):
        if line.startswith('```'):
            fence = not fence
            continue
        h = HEADING.match(line)
        if h and not fence and _slug(h[2]) == anchor:
            j, inner = i + 1, False
            while j < len(lines):
                if lines[j].startswith('```'):
                    inner = not inner
                k = HEADING.match(lines[j])
                if k and not inner and len(k[1]) <= len(h[1]):
                    break
                j += 1
            out = lines[i:j]
            while out and not out[-1].strip():
                out.pop()
            return out
    return None


def frame_excerpts(root, rel):
    """Each excerpt of a predecessor frame: 'byte for byte', 'links rebased' (equal once each link the frame rebased,
    `](../` and `](MEMBER.md#` for a link within the member, reads as the member wrote it) or 'rows' (a Source line
    with rows=, each copied line in order among the owning section's); otherwise 'differs' or 'no owner'."""
    lines = (root / rel).read_text().splitlines()
    starts = [i for i, x in enumerate(lines) if x.startswith('Source: ')]
    kinds = []
    for k, i in enumerate(starts):
        src = re.match(r'^Source: (\S+?)#(\S+) sha256=[0-9a-f]{64}(.*)$', lines[i])
        copy = lines[i + 1:starts[k + 1] if k + 1 < len(starts) else len(lines)]
        while copy and not copy[0].strip():
            copy.pop(0)
        while copy and not copy[-1].strip():
            copy.pop()
        own = _owning_section(root, src[1], src[2]) if src else None
        if own is None:
            kinds.append('no owner')
            continue
        undone = [re.sub(r'\]\(' + re.escape(src[1]) + '#', '](#', x.replace('](../', '](')) for x in copy]
        if copy == own:
            kinds.append('byte for byte')
        elif undone == own:
            kinds.append('links rebased')
        elif 'rows=' in src[3] and len(lcs(undone, own)) == len(undone):
            kinds.append('rows')
        else:
            kinds.append('differs')
    return kinds


def t_frame(ctx, claim, sentence, m):
    kinds = collections.Counter(frame_excerpts(ctx['pred'], claim['predecessor_sources'][0]['path']))
    total, rest = int(m[1]), m[2]
    if re.match(r'^ byte for byte\.?$', rest):
        said = {'byte for byte': total}
    else:
        said = {}
        for kind, pattern in (('byte for byte', r'(\d+) byte for byte'),
                              ('links rebased', r'(\d+) with (?:its|their) links rebased'),
                              ('rows', r'(\d+) in part')):
            found = re.search(pattern, rest)
            said[kind] = int(found[1]) if found else 0
    actual = {k: kinds.get(k, 0) for k in ('byte for byte', 'links rebased', 'rows')}
    ok = (total == sum(kinds.values()) and not kinds.get('differs') and not kinds.get('no owner')
          and all(said.get(k, 0) == v for k, v in actual.items()))
    return ok, f'{sum(kinds.values())} excerpts: {dict(kinds)}; said {total}: {said}'


def t_standards_except(ctx, claim, sentence, m):
    """Every differing line of a predecessor file under standards/ lies in a range a record entry names for that path,
    or the entry names the whole file; every inserted successor line likewise."""
    entries = list(ctx['claims']) + list(ctx.get('conserved') or [])
    cover = {'before': collections.defaultdict(list), 'after': collections.defaultdict(list)}
    for e in entries:
        for side, key in (('before', 'predecessor_sources'), ('after', 'successor_sources')):
            for s in e.get(key) or []:
                if s.get('path'):
                    cover[side][s['path']].append((s['start_line'], s['end_line']) if s.get('start_line') else None)

    def covered(side, path, n):
        return any(r is None or r[0] <= n <= r[1] for r in cover[side].get(path, []))
    bad, files = [], 0
    for p in sorted((ctx['pred'] / 'standards').rglob('*')):
        rel = p.relative_to(ctx['pred']).as_posix()
        q = ctx['succ'] / rel
        if not p.is_file():
            continue
        if not q.is_file():
            if not cover['before'].get(rel):
                bad.append(f'{rel}: removed, no entry')
            continue
        before, after = p.read_bytes(), q.read_bytes()
        if before == after:
            continue
        files += 1
        try:
            a, b = before.decode().splitlines(), after.decode().splitlines()
        except UnicodeDecodeError:
            if not (cover['before'].get(rel) and None in cover['before'][rel]):
                bad.append(f'{rel}: binary, no whole-file entry')
            continue
        for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
            if op == 'equal':
                continue
            out = [n for n in range(i1 + 1, i2 + 1) if not covered('before', rel, n)]
            out += [n for n in range(j1 + 1, j2 + 1) if not covered('after', rel, n)]
            if out:
                bad.append(f'{rel}: lines {out[:4]} in no entry')
    return not bad, f'{files} differing files under standards/; outside every entry: {bad[:6]}'


def _git(repo, *args):
    return subprocess.run(['git', '-C', str(repo), *args], capture_output=True, check=True).stdout


def _assets(ctx):
    manager, pa = ctx.get('manager'), ctx.get('predecessor_assets')
    if not manager or not pa:
        raise ValueError('no --manager or --predecessor-assets')
    succ = {Path(a['path']).name: Path(a['path']) for a in manager['successor_assets']}

    def one(names, pattern):
        found = [p for n, p in names.items() if re.fullmatch(pattern, n)]
        if len(found) != 1:
            raise ValueError(f'{len(found)} files match {pattern}')
        return found[0]
    pred = {p.name: p for p in Path(pa).iterdir() if p.is_file()}
    return {side: {kind: one(names, pattern) for kind, pattern in
                   (('wheel', r'stdo_toolchain-.+\.whl'), ('constraints', r'stdo-manager-constraints-.+\.txt'),
                    ('runtime', r'stdo-manager-runtime-.+\.zip'))}
            for side, names in (('before', pred), ('after', succ))}


def _constant(wheel, name):
    with zipfile.ZipFile(wheel) as z:
        tree = ast.parse(z.read('stdo_toolchain/constants.py').decode())
    for node in tree.body:
        if isinstance(node, ast.Assign) and any(isinstance(t, ast.Name) and t.id == name for t in node.targets):
            return ast.literal_eval(node.value)
    raise ValueError(f'{name} is not a literal of {wheel.name}')


def t_fallback(ctx, claim, sentence, m):
    assets = _assets(ctx)
    a = _constant(assets['before']['wheel'], 'BOOTSTRAP_TEXT')
    b = _constant(assets['after']['wheel'], 'FALLBACK_BOOTSTRAP_TEXT')
    return a.encode() == b.encode(), f'BOOTSTRAP_TEXT {sha(a.encode())[:12]}, FALLBACK_BOOTSTRAP_TEXT {sha(b.encode())[:12]}'


def _wheels(runtime):
    with zipfile.ZipFile(runtime) as z:
        return {Path(n).name: sha(z.read(n)) for n in z.namelist() if n.endswith('.whl')}


def t_manager(ctx, claim, sentence, m):
    assets = _assets(ctx)
    repo = ctx.get('repo') or Path(_git(Path(__file__).resolve().parent, 'rev-parse', '--show-toplevel').decode().strip())
    commit = ctx['manager']['successor']['commit']
    tree = {}
    for row in _git(repo, 'ls-tree', '-r', commit, '--', 'specification_methodology/v2/src/stdo_toolchain').decode().splitlines():
        meta, path = row.split('\t', 1)
        tree[path.split('specification_methodology/v2/src/', 1)[1]] = meta.split()[2]
    with zipfile.ZipFile(assets['after']['wheel']) as z:
        package = {n: z.read(n) for n in z.namelist() if '.dist-info/' not in n and not n.endswith('/')}
    blob = {n: hashlib.sha1(b'blob %d\0' % len(d) + d).hexdigest() for n, d in package.items()}
    wheel_ok = len(package) == int(m['files']) and blob == tree
    before, after = _wheels(assets['before']['runtime']), _wheels(assets['after']['runtime'])
    third = {n: d for n, d in before.items() if not n.startswith('stdo_toolchain-')}
    runtime_ok = len(third) == int(m['third']) and all(after.get(n) == d for n, d in third.items())
    added = sorted(n for n in after if n not in before and not n.startswith('stdo_toolchain-'))
    if m['add1']:
        named = [x.split(' ', 1) for x in (m['add1'], m['add2'])]
        runtime_ok = runtime_ok and len(added) == 2 and all(
            any(n.startswith(f'{pkg.replace("-", "_")}-{ver}-') for n in added) for pkg, ver in named)
    ca = assets['before']['constraints'].read_text().splitlines()
    cb = assets['after']['constraints'].read_text().splitlines()
    kept = len(lcs(ca, cb)) == len(ca)
    new = sorted(x for x in cb if x not in ca)
    constraints_ok = ca == cb if m['same'] else kept and new == sorted([m['line1'], m['line2']])
    return wheel_ok and runtime_ok and constraints_ok, (
        f'wheel package files {len(package)} equal to {commit[:9]}: {blob == tree}; third-party wheels of the '
        f'predecessor {len(third)}, conserved and the added named: {runtime_ok} (added {added}); constraints '
        f'byte-identical: {ca == cb}, keep each predecessor line: {kept}, add {new}')


def t_cited_text(ctx, claim, sentence, m):
    return False, ('states the text of a cited element or part, which lies outside this claim\'s ranges: say what '
                   'happened to the citation, and that what changed in a cited element is stated by the claim of the '
                   'section that holds it')


def t_task_kept(ctx, claim, sentence, m):
    frame = claim['predecessor_sources'][0].get('frame')
    old = claim['predecessor_sources'][0].get('text')
    manifest = json.loads((ctx['succ'] / 'standards/frames/FRAME_INPUTS.json').read_text())
    kept = {f['id']: f for f in manifest['frames']}.get(frame, {}).get('qualification_task')
    equal = kept == old
    ok = equal if not m['except'] else (not equal and kept is not None)
    return ok, f'qualification_task equals the predecessor sentence: {equal}; the sentence says ' + \
        ('it does' if not m['except'] else 'it does except as stated')


CLASSES = [  # (name, regex, test or None, reason when declared); the first match decides
    ('cited element text', r'\bcited (?:elements and their text are unchanged|text is unchanged|text is the same|'
                           r'elements are the same elements)\b|\b[Tt]he cited text is the same\b|'
                           r'\btheir text differs by the ids they gained\b', t_cited_text, None),
    ('all lines', r'^Every predecessor line of the (?:section|block) is byte-identical in the successor, in the same '
                  r'order\b', t_all_lines, None),
    ('only subheadings', r'^Only subheadings are inserted\b', t_only_subheadings, None),
    ('line count', COUNT.pattern, t_count, None),
    ('quoted line', r'^The (?:row|line) that opens "([^"]+)"[^.;]* byte-identical\b', t_quoted_line, None),
    ('quotations', r'^(?:The (?:clause|sentence|words) )?"[^"]+"(?:,? and "[^"]+")* (?:is|are) kept\.?$|'
                   r'"[^"]+",? in the predecessor\'s words',
     t_quotes, None),
    ('members', r'^Each (?:of the (\d+) )?members? is byte-identical\b', t_members, None),
    ('ADR templates differ', r'^The two ADR templates \(common and variant\) are no longer byte-identical\b',
     t_adr_templates, None),
    ('JSON fields', r'^Every other field is byte-identical\.?$', t_json_fields, None),
    ('frame copies', FRAME.pattern, t_frame, None),
    ('standards except dispositioned', r'owning standards, which are byte-identical except for the sections '
                                       r'dispositioned in this record', t_standards_except, None),
    ('manager fallback block', r'FALLBACK_BOOTSTRAP_TEXT, byte-identical to the 3\.1\.0-rc\.3 BOOTSTRAP_TEXT\.?$',
     t_fallback, None),
    ('manager assets', MANAGER.pattern, t_manager, None),
    ('task kept', r"^The predecessor sentence is kept as the declaration's qualification_task(?P<except>, except .*)?\.?$",
     t_task_kept, None),
    ('declared: a past successor', r'^At the close-up the section was byte-identical to the predecessor\.?$', None,
     'states the close-up successor, an earlier tree than this successor'),
    ('declared: run evidence', r'[^.;:]*\b(?:equal|bytes?)\b[^.;:]*\((?:bootstrap|repairs)/[\w*-]+\)', None,
     'states what a named manager run did to a Product\'s files; that run\'s record is its evidence, not the two trees'),
    ('declared: size or binding', r'byte limits|\bbytes? (?:to adopt|for a read-first)|\d+ bytes\b|bytes returned|'
                                  r'by bytes and digest|canonical bytes|verified bytes', None,
     'names bytes as a size, a digest\'s input or a binding, and asserts no identity'),
    ('declared: kind of frame', r'\bverbatim frames?\b', None, 'names the predecessor\'s kind of frame'),
    ('declared: matching rule', r'heading text equals the requested words', None,
     'states what a reader matches, not an identity of the two trees'),
    ('declared: citation form', r'(?:[Tt]he rest of the section )?differs in the form of its citations only', None,
     'claims a difference bounded to the form of citations, not an identity of bytes'),
    ('declared: citation referent', r'is now "[^"]+": the same text\b', None,
     'says the new words cite the same text the old words cited, a claim of reference'),
    ('declared: cited element left to its section', r'\b[Ww]hat changed in (?:a|the) cited (?:element|part) is '
                                                    r'stated by the claim of the section that holds it\b', None,
     'states no identity of a cited element or part; what changed in it is stated by the claim of the section that '
     'holds it'),
    ('untestable', r'\b[Ee]very other (?:predecessor )?(?:line|row|field)|\b[Ee]very predecessor row\b|\b[Tt]he rest of '
                   r'the\b|\bother [\w ]+ (?:rules|lines) (?:is|are) byte-identical|\b(?:paragraph|sentence|'
                   r'prohibitions?|row|text)\b[^.;]* (?:is|are) (?:byte-identical|unchanged|kept)\b|\btext unchanged\b'
                   r"|\bin the predecessor's words\b|\bconstraints are byte-identical\b", None,
     'names its lines or part in prose, which no comparison can test as written'),
]
_CLASSES = [(name, re.compile(pattern, re.S), test, reason) for name, pattern, test, reason in CLASSES]
_WORDINGS = [(name, re.compile(pattern)) for name, pattern in WORDINGS]


def check(claims, pred, succ, manager=None, predecessor_assets=None, conserved=(), repo=None):
    """{'rows': one per byte claim candidate, 'failures': the rows that fail, 'wordings': candidates per wording}."""
    ctx = {'pred': Path(pred), 'succ': Path(succ), 'manager': manager, 'predecessor_assets': predecessor_assets,
           'claims': claims, 'conserved': conserved, 'repo': repo}
    rows, wordings = [], collections.Counter()
    for claim in claims:
        for sentence in SENTENCE.split(claim.get('semantic_comparison') or ''):
            hits = [name for name, rx in _WORDINGS if rx.search(sentence)]
            if not hits:
                continue
            wordings.update(hits)
            row = {'claim': claim['claim'], 'sentence': sentence, 'wordings': hits, 'class': 'unclassified',
                   'result': 'fails', 'detail': 'matches no class'}
            for name, rx, test, reason in _CLASSES:
                found = rx.search(sentence)
                if not found:
                    continue
                row['class'] = name
                if test is not None:
                    try:
                        ok, detail = test(ctx, claim, sentence, found)
                    except (OSError, ValueError, KeyError, IndexError, subprocess.CalledProcessError,
                            zipfile.BadZipFile) as e:
                        ok, detail = False, f'cannot test: {type(e).__name__}: {e}'
                    row['result'], row['detail'] = ('holds' if ok else 'fails'), detail
                elif name == 'untestable':
                    row['result'], row['detail'] = 'fails', reason
                else:
                    residue = [w for w, wx in _WORDINGS if wx.search(rx.sub(' ', sentence))]
                    row['result'], row['detail'] = ('fails', f'a further identity wording beside the declared '
                                                    f'phrase ({", ".join(residue)}): state it apart') if residue \
                        else ('declared', reason)
                break
            rows.append(row)
    return {'rows': rows, 'failures': [r for r in rows if r['result'] == 'fails'], 'wordings': dict(wordings)}


def report(result):
    """The table of wordings and classes, then each failure."""
    out = ['wording | byte claim candidates']
    out += [f'{name} | {result["wordings"].get(name, 0)}' for name, _ in WORDINGS]
    by = collections.Counter((r['class'], r['result']) for r in result['rows'])
    out.append('class | sentences | result')
    out += [f'{name} | {n} | {res}' for (name, res), n in sorted(by.items())]
    claims = {r['claim'] for r in result['rows']}
    failing = {r['claim'] for r in result['failures']}
    out.append(f'byte claim candidates: {len(result["rows"])} sentences in {len(claims)} claims; tested '
               f'{sum(1 for r in result["rows"] if r["result"] in ("holds", "fails") and r["class"] != "untestable")}, '
               f'declared {sum(1 for r in result["rows"] if r["result"] == "declared")}; failing '
               f'{len(result["failures"])} sentences in {len(failing)} claims')
    for r in result['failures']:
        out.append(f'FAILS [{r["class"]}] {r["claim"]}: {r["sentence"][:160]} -- {r["detail"]}')
    return '\n'.join(out)


def main():
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    for name in ('record', 'predecessor', 'successor'):
        p.add_argument('--' + name, type=Path, required=True)
    p.add_argument('--manager', type=Path)
    p.add_argument('--predecessor-assets', type=Path)
    p.add_argument('--json', type=Path, help='write every row as JSON')
    args = p.parse_args()
    record = json.loads(args.record.read_text())
    manager = json.loads(args.manager.read_text()) if args.manager else None
    result = check(record['claims'], args.predecessor, args.successor, manager, args.predecessor_assets,
                   record.get('conserved_by_rule') or [])
    print(report(result))
    if args.json:
        args.json.write_text(json.dumps(result, indent=1, ensure_ascii=False) + '\n')
    return 1 if result['failures'] else 0


if __name__ == '__main__':
    sys.exit(main())

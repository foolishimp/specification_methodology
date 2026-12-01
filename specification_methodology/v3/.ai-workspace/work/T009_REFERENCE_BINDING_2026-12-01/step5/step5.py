#!/usr/bin/env python3
"""T-009 step 5: apply the source project's reference edits as data, and prove them.

usage: step5.py apply GROUP...     write each file of the groups from BASE plus its edits
       step5.py prove GROUP... [--against REV]   re-derive and check every edit's proof

An edit is {f, old, new, why, proof}: `old` occurs exactly once in the file as the
earlier edits leave it, and is replaced by `new`. Files start from BASE.
Proof items (each must hold):
  ('heading', TREE, MEMBER, REF, WORDS)  REF (`#anchor`, `§N`, `N`) resolves in TREE's
      MEMBER to a heading whose title without its number equals WORDS (case and
      punctuation folded). TREE: b304 (released basis export), b251 (reconstruction
      predecessor export), b303, base (this source project at BASE, MEMBER relative
      to the v3 root), payload (build_tenants/common at BASE).
  ('held', PATH, VALUE)  the file PATH (relative to the v3 root, or to the repository root after `//`, at BASE) contains VALUE.
  ('basis', VALUE)  VALUE is the version, URI or digest bound at stdo_3.json's basis.
  ('id', ID, PATH)  PATH (relative to the page) names a file at BASE whose name starts ID.
  ('member', TREE, MEMBER)  MEMBER exists in TREE.
  ('note', TEXT)  read by hand; listed.
"""
import importlib.util, json, re, subprocess, sys, unicodedata
from pathlib import Path

REPO = Path('/Users/jim/src/apps/specification_methodology-3.3')
V3 = REPO / 'specification_methodology/v3'
S = Path('/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.8-work/step5')
BASE = '6017dab04'
TREES = {'b304': S / 'b304/specification_methodology/v3',
         'b251': S / 'b251/specification_methodology/specification',
         'b303': S / 'b303/specification_methodology/v3'}
HEADING = re.compile(r'^(#{1,6}) (.+?)\s*$')
FENCE = re.compile(r'^ {0,3}(`{3,}|~{3,})')
NUMBER = re.compile(r'^(\d+(?:\.\d+)*[A-Z]?)[.)]?\s+(.*)$')


def git_show(rev, rel):
    out = subprocess.run(['git', '-C', str(REPO), 'show', f'{rev}:specification_methodology/v3/{rel}'],
                         capture_output=True)
    if out.returncode:
        raise SystemExit(f'git show {rev}:{rel} failed')
    return out.stdout.decode()


def load(group):
    spec = importlib.util.spec_from_file_location(group, S / 'edits' / f'{group}.py')
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.EDITS


def derive(edits):
    files = {}
    for i, e in enumerate(edits):
        text = files.get(e['f'])
        if text is None:
            text = git_show(BASE, e['f'])
        n = text.count(e['old'])
        if n != 1:
            raise SystemExit(f"edit {i} {e['f']}: old occurs {n} times: {e['old'][:80]!r}")
        files[e['f']] = text.replace(e['old'], e['new'])
    return files


def slug(text):
    value = re.sub(r'<[^>]*>', '', text).replace('`', '').lower()
    return re.sub(r'\s', '-', re.sub(r'[^\w\-\s]', '', value))


def headings(text):
    out, fence, seen = [], None, {}
    for line in text.splitlines():
        m = FENCE.match(line)
        if m:
            fence = None if fence and m.group(1)[0] == fence else (fence or m.group(1)[0])
            continue
        if fence:
            continue
        h = HEADING.match(line)
        if h:
            title = h.group(2)
            s = slug(title)
            k = seen.get(s, 0)
            seen[s] = k + 1
            out.append((s if k == 0 else f'{s}-{k}', title))
    return out


def fold(text):
    text = unicodedata.normalize('NFKC', text).replace('`', '').lower()
    return re.sub(r'[^a-z0-9]+', ' ', text).strip()


def tree_text(tree, member):
    if tree == 'base':
        return git_show(BASE, member)
    if tree == 'payload':
        return git_show(BASE, 'build_tenants/common/' + member)
    return (TREES[tree] / member).read_text()


def resolve(tree, member, ref):
    hs = headings(tree_text(tree, member))
    if ref.startswith('#'):
        for s, title in hs:
            if s == ref[1:]:
                return title
        return None
    num = ref.lstrip('§').strip()
    for s, title in hs:
        m = NUMBER.match(title)
        if m and m.group(1) == num:
            return title
    return None


def strip_number(title):
    m = NUMBER.match(title)
    return m.group(2) if m else title


def check(e, item, notes):
    kind = item[0]
    if kind == 'heading':
        _, tree, member, ref, words = item
        title = resolve(tree, member, ref)
        if title is None:
            return f'{tree}:{member}{ref} does not resolve'
        if fold(strip_number(title)) != fold(words):
            return f'{tree}:{member}{ref} is {title!r}, not {words!r}'
        if tree in ('b304', 'b303') and member.startswith('standards/'):
            pay = [fold(strip_number(t)) for _, t in headings(git_show(BASE, 'build_tenants/common/' + member))] \
                if subprocess.run(['git', '-C', str(REPO), 'cat-file', '-e', f'{BASE}:specification_methodology/v3/build_tenants/common/{member}']).returncode == 0 else []
            if fold(words) not in pay:
                notes.append(f"heading {member}, {words!r}: in {tree}, not a heading of the payload at BASE")
        return None
    if kind == 'held':
        _, path, value = item
        if '.ai-workspace/comments/codex' in path:
            return 'refused: a codex comment path'
        rel = path[2:] if path.startswith('//') else 'specification_methodology/v3/' + path
        out = subprocess.run(['git', '-C', str(REPO), 'show', f'{BASE}:{rel}'], capture_output=True)
        if out.returncode:
            return f'{path}: cannot read at BASE'
        text = out.stdout.decode()
        return None if value in text else f'{path} does not hold {value!r}'
    if kind == 'basis':
        basis = json.loads(git_show(BASE, 'stdo_3.json'))['constitution']['stdo']['basis']
        vals = {basis['uri'], basis['manifest_sha256'], basis['uri'].split('/v')[-1].rstrip('/')}
        return None if item[1] in vals else f'{item[1]} is not the basis'
    if kind == 'id':
        _, ident, path = item
        target = (Path(e['f']).parent / path)
        parts = []
        for p in target.parts:
            if p == '..':
                parts.pop()
            else:
                parts.append(p)
        rel = '/'.join(parts)
        ok = subprocess.run(['git', '-C', str(REPO), 'cat-file', '-e', f'{BASE}:specification_methodology/v3/{rel}']).returncode == 0
        if not ok:
            return f'{rel} does not exist at BASE'
        return None if Path(rel).name.startswith(ident) else f'{rel} is not {ident}'
    if kind == 'member':
        _, tree, member = item
        try:
            tree_text(tree, member)
        except Exception:
            return f'{tree}:{member} does not exist'
        return None
    if kind == 'note':
        notes.append(f"{e['f']}: {item[1]}")
        return None
    return f'unknown proof kind {kind}'


def main():
    cmd, groups = sys.argv[1], [g for g in sys.argv[2:] if not g.startswith('--')]
    edits = [e for g in groups for e in load(g)]
    files = derive(edits)
    if cmd == 'table':
        rows, cur = [], {}
        for e in edits:
            before = git_show(BASE, e['f'])
            line = before[:before.index(e['old'])].count('\n') + 1
            cell = lambda t: t.replace('|', '\\|').replace('\n', ' ')
            rows.append(f"| {e['f']}:{line} | {cell(e['old'])} | {cell(e['new'])} | {e['why']} |")
        print('| Line (at BASE) | Before | After | Why |\n|---|---|---|---|')
        print('\n'.join(rows))
        return
    if cmd == 'apply':
        for rel, text in files.items():
            (V3 / rel).write_text(text)
            print('wrote', rel)
        return
    bad, notes = 0, []
    for rel, text in files.items():
        if (V3 / rel).read_text() != text:
            print('DIFFERS from derivation:', rel)
            bad += 1
    for i, e in enumerate(edits):
        if not e.get('proof'):
            print(f"edit {i} {e['f']}: no proof")
            bad += 1
        for item in e.get('proof', []):
            err = check(e, item, notes)
            if err:
                print(f"edit {i} {e['f']}: {err}")
                bad += 1
    print(f'{len(edits)} edits in {len(files)} files; failures {bad}; notes {len(notes)}')
    if '--notes' in sys.argv:
        for n in notes:
            print('  note', n)
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()

"""Every link target an edit's new text introduces resolves from the page's directory at HEAD."""
import importlib.util, os, posixpath, re, subprocess, sys
REPO = '/Users/jim/src/apps/specification_methodology-3.3'
V3 = 'specification_methodology/v3'
LINK = re.compile(r'\]\(([^)\s]+)\)')
def load(g):
    s = importlib.util.spec_from_file_location(g, f'edits/{g}.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m.EDITS
def show(path):
    r = subprocess.run(['git', '-C', REPO, 'show', f'HEAD:{path}'], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else None
def kind(path):
    return subprocess.run(['git', '-C', REPO, 'cat-file', '-t', f'HEAD:{path}'], capture_output=True, text=True).stdout.strip()
def slug(t):
    t = re.sub(r'[`*_]', '', t.strip().lower()); t = re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', t)
    return re.sub(r'\s', '-', re.sub(r'[^\w\- ]', '', t))
seen = set(); ok = skipped = 0; bad = []
for g in sys.argv[1:]:
    for e in load(g):
        old = set(LINK.findall(e['old']))
        for t in LINK.findall(e['new']):
            if t in old or (e['f'], t) in seen: continue
            seen.add((e['f'], t))
            if re.match(r'[a-z]+:', t) or 'comments/codex' in t: skipped += 1; continue
            p, _, frag = t.partition('#')
            page = posixpath.join(V3, e['f'])
            target = posixpath.normpath(posixpath.join(posixpath.dirname(page), p)) if p else page
            k = kind(target)
            if not k: bad.append((e['f'], t, 'missing')); continue
            if frag:
                text = show(target) or ''
                slugs = {slug(h) for h in re.findall(r'^#+\s+(.*)$', text, re.M)}
                if frag not in slugs: bad.append((e['f'], t, 'no anchor')); continue
            ok += 1
print('new link targets resolved', ok, 'skipped (codex comments or URI)', skipped, 'unresolved', len(bad))
for b in bad: print(' ', b)

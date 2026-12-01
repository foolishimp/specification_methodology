import json, sys
sys.path.insert(0, 'tools')
import prove as P
from difflib import SequenceMatcher
d = json.load(open('conv.json'))
out = []
for ident, rules in d.items():
    seen = {}
    for r in rules:
        for g in r['grounds']:
            k = json.dumps(g['name'], sort_keys=True)
            seen.setdefault(k, (g, []))[1].append(r['id'])
    for k, (g, rids) in seen.items():
        a, b = P.normal(g['rc7_text']), P.normal(g['head_text'])
        ta, tb = P.tokens(a), P.tokens(b)
        sm = SequenceMatcher(None, [t[0] for t in ta], [t[0] for t in tb], autojunk=False)
        for op in sm.get_opcodes():
            if op[0] == 'equal': continue
            kind, old, new = P.classify(a, b, ta, tb, op)
            if kind != 'residual': continue
            tag, i1, i2, j1, j2 = op
            o = ta[i1][1] if i1 < len(ta) else len(a); n = tb[j1][1] if j1 < len(tb) else len(b)
            n2 = tb[j2-1][2] if j2 > j1 else n
            o2 = ta[i2-1][2] if i2 > i1 else o
            out.append({'index': ident.split('-')[-3] if 'sdlc' in ident else 'python', 'ground': P_name(g['name']) if False else g['name']['source'].split('/')[-1] + ', ' + g['name']['heading'] + (', lead' if g['name'].get('part') else ''),
                        'rules': rids, 'old': ' '.join(a[max(0,o-120):o2+60].split()), 'new': ' '.join(b[max(0,n-120):n2+60].split())})
json.dump(out, open('residuals.json', 'w'), indent=1, ensure_ascii=False)
for i, x in enumerate(out):
    print(i, x['index'], '|', x['ground'], '|', ','.join(x['rules'][:6]))
    print('   OLD:', x['old'][:330]); print('   NEW:', x['new'][:400])

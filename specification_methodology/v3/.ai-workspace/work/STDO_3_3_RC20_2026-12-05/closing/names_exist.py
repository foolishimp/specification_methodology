"""Every code unit and test a design page names in backticks exists: module.function in the manager's
source or the plugin's scripts, Class or Class.test_method in the manager's tests. Prints what is missing.
usage: names_exist.py <repo root> <page>..."""
import ast, re, sys
from pathlib import Path
R = Path(sys.argv[1]); V2 = R / 'specification_methodology/v2'
mods = {}
for p in list((V2 / 'src/stdo_toolchain').glob('*.py')) + list((R / 'specification_methodology/v3/build_tenants/common/plugins/spec/scripts').glob('*.py')):
    t = ast.parse(p.read_text())
    names = set()
    for n in ast.walk(t):
        if isinstance(n, (ast.FunctionDef, ast.ClassDef, ast.AsyncFunctionDef)): names.add(n.name)
        if isinstance(n, ast.Assign):
            for tg in n.targets:
                if isinstance(tg, ast.Name): names.add(tg.id)
        if isinstance(n, ast.AnnAssign) and isinstance(n.target, ast.Name): names.add(n.target.id)
    mods[p.stem] = names
classes = {}
for p in (V2 / 'tests').glob('test_*.py'):
    for n in ast.parse(p.read_text()).body:
        if isinstance(n, ast.ClassDef):
            classes.setdefault(n.name, set()).update(m.name for m in n.body if isinstance(m, ast.FunctionDef))
for page in sys.argv[2:]:
    text = Path(page).read_text(); missing = []; checked = 0
    for tok in sorted(set(re.findall(r'`([A-Za-z_][\w.]*)`', text))):
        head, _, rest = tok.partition('.')
        if head in mods and rest:
            checked += 1
            if rest.split('.')[0] not in mods[head]: missing.append(tok)
        elif head in classes:
            checked += 1
            if rest and rest not in classes[head]: missing.append(tok)
    # bare units after a module.function in the same cell: `_x` names
    bare = [t for t in set(re.findall(r'`(_[a-z]\w*)`', text)) if not any(t in s for s in mods.values())]
    print(Path(page).name, 'checked', checked, 'missing', missing, 'bare underscore names in no module', sorted(bare))

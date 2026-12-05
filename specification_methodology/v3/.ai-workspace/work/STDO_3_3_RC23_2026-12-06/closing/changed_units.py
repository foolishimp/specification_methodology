"""The manager's code units (module-level functions, classes and their methods) whose source changed, was added or was
removed between two commits, by ast. usage: changed_units.py <repository> <old commit> <new commit>"""
import ast
import subprocess
import sys

repo, old, new = sys.argv[1:4]
SRC = 'specification_methodology/v2/src/stdo_toolchain'


def show(commit, path):
    r = subprocess.run(['git', '-C', repo, 'show', f'{commit}:{path}'], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else None


def units(text):
    out = {}
    if text is None:
        return out
    tree = ast.parse(text)
    lines = text.splitlines()
    for node in tree.body:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            out[node.name] = '\n'.join(lines[node.lineno - 1:node.end_lineno])
            if isinstance(node, ast.ClassDef):
                for sub in node.body:
                    if isinstance(sub, (ast.FunctionDef, ast.AsyncFunctionDef)):
                        out[f'{node.name}.{sub.name}'] = '\n'.join(lines[sub.lineno - 1:sub.end_lineno])
        elif isinstance(node, (ast.Assign, ast.AnnAssign)):
            names = [t.id for t in getattr(node, 'targets', [getattr(node, 'target', None)]) if isinstance(t, ast.Name)]
            for name in names:
                out[name] = '\n'.join(lines[node.lineno - 1:node.end_lineno])
    return out


files = subprocess.run(['git', '-C', repo, 'diff', '--name-only', old, new, '--', SRC], capture_output=True,
                       text=True).stdout.split()
for path in files:
    if not path.endswith('.py'):
        continue
    a, b = units(show(old, path)), units(show(new, path))
    mod = path.rsplit('/', 1)[1][:-3]
    changed = sorted(n for n in a.keys() & b.keys() if a[n] != b[n])
    added = sorted(b.keys() - a.keys())
    removed = sorted(a.keys() - b.keys())
    print(f'{mod}: changed {len(changed)}: {", ".join(changed)}')
    print(f'{mod}: added {len(added)}: {", ".join(added)}')
    print(f'{mod}: removed {len(removed)}: {", ".join(removed)}')

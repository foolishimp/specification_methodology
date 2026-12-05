"""The manager suite's test ids (module.Class.test_method, by ast over v2/tests/test_*.py) at two commits, and their
difference. usage: test_ids.py <repository> <old commit> <new commit>"""
import ast
import subprocess
import sys

repo, old, new = sys.argv[1:4]
T = 'specification_methodology/v2/tests'


def ids(commit):
    names = subprocess.run(['git', '-C', repo, 'ls-tree', '--name-only', f'{commit}:{T}'], capture_output=True,
                           text=True).stdout.split()
    out = set()
    for name in names:
        if not (name.startswith('test_') and name.endswith('.py')):
            continue
        tree = ast.parse(subprocess.run(['git', '-C', repo, 'show', f'{commit}:{T}/{name}'], capture_output=True,
                                        text=True).stdout)
        for node in tree.body:
            if isinstance(node, ast.ClassDef):
                for sub in node.body:
                    if isinstance(sub, ast.FunctionDef) and sub.name.startswith('test'):
                        out.add(f'{name[:-3]}.{node.name}.{sub.name}')
    return out


a, b = ids(old), ids(new)
print(f'{old}: {len(a)}; {new}: {len(b)}')
for t in sorted(b - a):
    print('added', t)
for t in sorted(a - b):
    print('removed', t)

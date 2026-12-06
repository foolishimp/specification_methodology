"""rc.24 work: the test methods (and module-level functions and classes' other members) of the two reference test
modules whose source changed, was added or was removed between two commits, by ast, each as Class.method.
usage: changed_tests.py <repository> <old commit> <new commit>"""
import ast, subprocess, sys
repo, old, new = sys.argv[1:4]
T = 'specification_methodology/v2/tests'


def units(commit, name):
    src = subprocess.run(['git', '-C', repo, 'show', f'{commit}:{T}/{name}'], capture_output=True, text=True,
                         check=True).stdout
    out = {}
    for node in ast.parse(src).body:
        if isinstance(node, ast.ClassDef):
            out[node.name] = ast.get_source_segment(src, node)
            for m in node.body:
                if isinstance(m, (ast.FunctionDef, ast.AsyncFunctionDef)):
                    seg = ast.get_source_segment(src, m)
                    deco = ''.join(ast.get_source_segment(src, d) or '' for d in m.decorator_list)
                    out[f'{node.name}.{m.name}'] = deco + '\n' + seg
                elif isinstance(m, (ast.Assign, ast.AnnAssign)):
                    for tg in (m.targets if isinstance(m, ast.Assign) else [m.target]):
                        if isinstance(tg, ast.Name):
                            out[f'{node.name}.{tg.id}'] = ast.get_source_segment(src, m)
        elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            out[node.name] = ast.get_source_segment(src, node)
        elif isinstance(node, (ast.Assign, ast.AnnAssign)):
            for tg in (node.targets if isinstance(node, ast.Assign) else [node.target]):
                if isinstance(tg, ast.Name):
                    out[tg.id] = ast.get_source_segment(src, node)
    return out


for name in ('test_reference_scope.py', 'test_reference_binding.py'):
    a, b = units(old, name), units(new, name)
    changed = sorted(k for k in a.keys() & b.keys() if a[k] != b[k] and '.' in k)
    whole_classes = sorted(k for k in a.keys() & b.keys() if a[k] != b[k] and '.' not in k)
    print(f'{name}: changed {len(changed)}: {", ".join(changed)}')
    print(f'{name}: added {", ".join(sorted(b.keys() - a.keys()))}')
    print(f'{name}: removed {", ".join(sorted(a.keys() - b.keys()))}')
    print(f'{name}: classes or module names whose source changed: {", ".join(whole_classes)}')

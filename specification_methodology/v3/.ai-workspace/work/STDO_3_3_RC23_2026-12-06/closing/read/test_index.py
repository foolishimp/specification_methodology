"""rc.23 work: every test method of the two reference test modules, with its class and the first sentence of its
docstring, one per line, for the statement read. usage: test_index.py <tests dir> <out>"""
import ast, sys
from pathlib import Path
out = []
for name in ("test_reference_scope.py", "test_reference_binding.py"):
    tree = ast.parse((Path(sys.argv[1]) / name).read_text())
    for node in tree.body:
        if isinstance(node, ast.ClassDef):
            cdoc = (ast.get_docstring(node) or "").split("\n\n")[0].replace("\n", " ")
            out.append(f"{name[:-3]}.{node.name}: {cdoc[:200]}")
            for item in node.body:
                if isinstance(item, ast.FunctionDef) and item.name.startswith("test"):
                    doc = (ast.get_docstring(item) or "").split("\n\n")[0].replace("\n", " ")
                    out.append(f"  {node.name}.{item.name}: {doc[:300]}")
Path(sys.argv[2]).write_text("\n".join(out) + "\n")
print(sum(1 for l in out if l.startswith("  ")), "tests")

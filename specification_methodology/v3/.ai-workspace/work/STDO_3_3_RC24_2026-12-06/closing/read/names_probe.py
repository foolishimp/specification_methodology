"""rc.23 work, the statement read's name probe: every code unit `module.name` (a bare `_name` after one in the same
statement is that module's) and every test `Class` or `Class.test_name` the design page and the Reference check section
name, anywhere in a statement, looked up in the worktree's source and the two reference test modules.
usage: names_probe.py <skeleton.json> <v2 dir> <out.json>"""
import ast, importlib, json, re, sys
from pathlib import Path

skeleton, v2, out = json.load(open(sys.argv[1])), Path(sys.argv[2]), Path(sys.argv[3])
sys.path[:0] = [str(v2 / "src")]
tests = {}
for name in ("test_reference_scope.py", "test_reference_binding.py"):
    for node in ast.parse((v2 / "tests" / name).read_text()).body:
        if isinstance(node, ast.ClassDef):
            tests[node.name] = {i.name for i in node.body if isinstance(i, ast.FunctionDef)}
MODULES = {"reference_binding", "retarget", "commonmark", "util", "cli"}
found = []
for part in ("design", "standard"):
    for s in skeleton[part]:
        owner = None
        for name in re.findall(r"`([A-Za-z_][\w.]*)`", s["text"]):
            first, *rest = name.split(".")
            kind, ok = None, None
            if first in tests:
                kind = "test"
                ok = not rest or rest[0] in tests[first]
            elif first in MODULES and rest:
                owner = importlib.import_module(f"stdo_toolchain.{first}")
                value = owner
                for p in rest:
                    value = getattr(value, p, None)
                kind, ok = "code", value is not None
            elif first.startswith("_") and not rest and owner is not None:
                kind, ok = "code", getattr(owner, first, None) is not None
            elif first.startswith(("test_",)):
                kind, ok = "test", any(first in m for m in tests.values())
            if kind:
                found.append({"id": s["id"], "name": name, "kind": kind, "exists": ok})
out.write_text(json.dumps(found, indent=1) + "\n")
print(len(found), "names;", sum(1 for f in found if not f["exists"]), "missing")
for f in found:
    if not f["exists"]:
        print("MISSING", f)

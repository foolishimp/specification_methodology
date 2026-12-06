"""rc.23 work, the statement read: which Move items rules the two reference test modules reach. Wraps
`retarget.retarget` to collect the rule of every item kept or not changed, then runs both modules.
usage: rules_reached.py <v2 dir> <out.json>"""
import collections, json, sys, unittest
from pathlib import Path
v2 = Path(sys.argv[1])
sys.path[:0] = [str(v2 / "src"), str(v2 / "tests")]
from stdo_toolchain import retarget as rt
seen = collections.Counter()
where = collections.defaultdict(set)
original = rt.retarget
def wrapped(*args, **kwargs):
    result = original(*args, **kwargs)
    for key in ("kept", "not_changed"):
        for item in result.get(key, []):
            seen[(key, item.get("rule"))] += 1
    return result
rt.retarget = wrapped
import test_reference_scope, test_reference_binding
for module in (test_reference_scope, test_reference_binding):
    if hasattr(module, "retarget") and module.retarget is original:
        module.retarget = wrapped
    if hasattr(module, "rt"):
        pass
suite = unittest.TestSuite([unittest.defaultTestLoader.loadTestsFromModule(m) for m in (test_reference_scope, test_reference_binding)])
result = unittest.TextTestRunner(verbosity=0, stream=open("/dev/null", "w")).run(suite)
out = {"tests_run": result.testsRun, "failures": len(result.failures), "errors": len(result.errors),
       "rules": {f"{k}:{r}": n for (k, r), n in sorted(seen.items(), key=lambda x: (x[0][0], str(x[0][1])))}}
Path(sys.argv[2]).write_text(json.dumps(out, indent=1) + "\n")
print(json.dumps(out, indent=1))

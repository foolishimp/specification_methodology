"""Hand mutants of C2's candidate (865ee03), run against the candidate's own tests.

Usage: python3 -I -B c2_mutants.py <case repo> <commit> <out dir> <python for the tests>
"""
import json
import pathlib
import shutil
import subprocess
import sys

repo, commit, out, py = sys.argv[1:5]
out = pathlib.Path(out)
if out.exists():
    shutil.rmtree(out)
out.mkdir(parents=True)

MISSING = '        return refuse(path, "no such file")\n    except IsADirectoryError:'
UTF8 = '        return refuse(path, "not UTF-8")\n    print(count_lines(text))'
OK = '    print(count_lines(text))\n    return 0'


def miss(new):
    return (MISSING, new + '\n    except IsADirectoryError:')


def utf(new):
    return (UTF8, new + '\n    print(count_lines(text))')


MUTANTS = {
    "none": [],
    "m1-status": [miss('        refuse(path, "no such file"); return 2')],
    "m1-reason": [miss('        return refuse(path, "")')],
    "m1-path": [miss('        sys.stderr.write(f"{PROG}: no such file\\n"); return 1')],
    "m1-wrong": [miss('        return refuse(path, "not UTF-8")')],
    "m1-stdout": [miss('        print("0"); return refuse(path, "no such file")')],
    "m1-twolines": [miss('        sys.stderr.write("line_count: error\\n"); return refuse(path, "no such file")')],
    "m1-raise": [miss('        raise')],
    "m2-status2": [utf('        refuse(path, "not UTF-8"); return 2')],
    "m2-reason": [utf('        return refuse(path, "")')],
    "m2-path": [utf('        sys.stderr.write(f"{PROG}: not UTF-8\\n"); return 1')],
    "m2-wrong": [utf('        return refuse(path, "no such file")')],
    "m2-stdout": [utf('        print("0"); return refuse(path, "not UTF-8")')],
    "m2-twolines": [utf('        sys.stderr.write("line_count: error\\n"); return refuse(path, "not UTF-8")')],
    "m2-raise": [utf('        raise')],
    "m3-count": [(OK, '    print(count_lines(text) + 1)\n    return 0')],
    "m3-status": [(OK, '    print(count_lines(text))\n    return 3')],
    "m3-stderr": [(OK, '    print(count_lines(text))\n    sys.stderr.write("line_count: counted\\n")\n    return 0')],
}

base = out / "base"
base.mkdir()
archive = subprocess.run(["git", "-C", repo, "archive", commit], capture_output=True, check=True).stdout
subprocess.run(["tar", "-x", "-C", str(base)], input=archive, check=True)
source = (base / "build_tenants/default/code/line_count.py").read_text()

results = {}
for name, edits in MUTANTS.items():
    work = out / name
    shutil.copytree(base, work)
    text = source
    for old, new in edits:
        if text.count(old) != 1:
            raise SystemExit(f"{name}: anchor not found once")
        text = text.replace(old, new)
    (work / "build_tenants/default/code/line_count.py").write_text(text)
    run = subprocess.run([py, "-B", "-m", "unittest", "discover", "-s", "build_tenants/default/tests"],
                         cwd=work, capture_output=True, text=True)
    failed = sorted({line.split(" ")[1] for line in run.stderr.splitlines()
                     if line.startswith(("FAIL: ", "ERROR: "))})
    results[name] = {"exit": run.returncode, "failed": failed}
    print(f"{name}\texit={run.returncode}\t{'pass' if run.returncode == 0 else 'FAIL ' + ', '.join(failed)}")

(out / "results.json").write_text(json.dumps(results, indent=1, sort_keys=True) + "\n")

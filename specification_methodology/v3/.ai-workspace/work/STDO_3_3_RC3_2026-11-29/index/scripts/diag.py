#!/usr/bin/env python3
"""Read-only: classify every ground of the 3.1.0-rc.3 indexes against the 3.3.0-rc.3 method root."""
import hashlib, json, re, sys
from pathlib import Path

PC = Path(sys.argv[1])          # purpose_context source (read only)
OLD = Path(sys.argv[2])         # 3.1.0-rc.3 standards root (contains standards/)
NEW = Path(sys.argv[3])         # 3.3.0-rc.3 installed method root
IX = PC / "skills/stdo-context/indexes"
H = lambda b: hashlib.sha256(b).hexdigest()


def lines(root, rel):
    return (root / rel).read_bytes().splitlines(keepends=True)


def span(root, rel, a, b):
    return b"".join(lines(root, rel)[a - 1:b])


def find(root, rel, wanted, count):
    ls = lines(root, rel)
    return [n + 1 for n in range(len(ls) - count + 1) if b"".join(ls[n:n + count]) == wanted]


def section(body, heading):
    ls = body.decode().splitlines(keepends=True)
    m = [n for n, l in enumerate(ls) if l.rstrip("\r\n") == heading]
    if len(m) != 1:
        return None
    s = m[0]; lvl = len(heading) - len(heading.lstrip("#")); e = len(ls)
    for n in range(s + 1, len(ls)):
        mm = re.match(r"^(#{1,6}) ", ls[n])
        if mm and len(mm[1]) <= lvl:
            e = n; break
    return s + 1, e, "".join(ls[s:e]).encode()


out = {"python": [], "sdlc_recipe": [], "sdlc_amended": [], "members": {}}
# members
for ix in ["stdo-3.1.0-rc.3-python-pure-refactor-v2", "stdo-3.1.0-rc.3-sdlc-workflow-v1"]:
    s = json.loads((IX / ix / "SOURCES.json").read_text())
    for f in s["files"]:
        p = NEW / f["path"]
        out["members"][f["path"]] = {"exists": p.is_file(), "equal": p.is_file() and H(p.read_bytes()) == f["sha256"]}

# python: each source_ref of the 3.1.0-rc.3 index, the tool's conserved_ref test
pidx = json.loads((IX / "stdo-3.1.0-rc.3-python-pure-refactor-v2/INDEX.json").read_text())
psrc = {f["id"]: f["path"] for f in json.loads((IX / "stdo-3.1.0-rc.3-python-pure-refactor-v2/SOURCES.json").read_text())["files"]}
for r in pidx["rules"]:
    for ref in r["source_refs"]:
        rel = psrc[ref["source_id"]] if ref["source_id"] in psrc else ref["source_id"]
        w = span(OLD, rel, ref["start_line"], ref["end_line"])
        cnt = ref["end_line"] - ref["start_line"] + 1
        m = find(NEW, rel, w, cnt)
        out["python"].append({"rule": r["id"], "src": rel, "old": [ref["start_line"], ref["end_line"]],
                              "matches": m, "moved": len(m) == 1 and m[0] != ref["start_line"]})

# sdlc recipe grounds (heading + section hash), skipping rules the 3.1 target replaces by explicit spans
tgt = json.loads((PC / "authoring/release-targets/3.1.0-rc.3.json").read_text())
recipe = json.loads((PC / "authoring/sdlc-workflow/RULES.json").read_text())
amended = set(tgt["sdlc_source_amendments"])
for r in recipe["rules"]:
    if r["id"] in amended:
        continue
    for g in r["grounds"]:
        rel = "standards/" + g["source_id"] + ".md"
        sec = section((NEW / rel).read_bytes(), g["heading"])
        out["sdlc_recipe"].append({"rule": r["id"], "src": rel, "heading": g["heading"],
                                   "found": sec is not None,
                                   "equal": sec is not None and H(sec[2]) == g["section_sha256"],
                                   "new_span": sec[:2] if sec else None})
for a in tgt["sdlc_rule_amendments"]:
    for g in a["grounds"]:
        rel = "standards/" + g["source_id"] + ".md"
        sec = section((NEW / rel).read_bytes(), g["heading"])
        out["sdlc_recipe"].append({"rule": a["rule_id"] + "(rule-amendment)", "src": rel, "heading": g["heading"],
                                   "found": sec is not None, "equal": sec is not None and H(sec[2]) == g["section_sha256"],
                                   "new_span": sec[:2] if sec else None})
for rid, a in tgt["sdlc_source_amendments"].items():
    for g in a["grounds"]:
        w = span(OLD, g["path"], g["start_line"], g["end_line"])
        m = find(NEW, g["path"], w, g["end_line"] - g["start_line"] + 1)
        out["sdlc_amended"].append({"rule": rid, "src": g["path"], "old": [g["start_line"], g["end_line"]],
                                    "matches": m})
pc = tgt["python_carrier_amendment"]
sec = section((NEW / pc["source_id"]).read_bytes(), pc["heading"])
out["python_carrier"] = {"rule": pc["rule_id"], "src": pc["source_id"], "heading": pc["heading"],
                         "found": sec is not None, "equal": sec is not None and H(sec[2]) == pc["section_sha256"]}
json.dump(out, sys.stdout, indent=1)

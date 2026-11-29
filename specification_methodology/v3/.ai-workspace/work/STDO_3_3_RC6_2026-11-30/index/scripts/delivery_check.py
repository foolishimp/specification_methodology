#!/usr/bin/env python3
"""Find the deciding sentences in the 1P trial delivery and their absence from the 1L delivery (text search only).

This is a mechanical presence check of delivered text. It is not a semantic assessment.
"""
import hashlib, json, re, sys
from pathlib import Path

NEW = Path(sys.argv[1])   # rc.6 trial CONTEXT.md
OLD = Path(sys.argv[2])   # 1L rc.3 served CONTEXT.md (predecessor control)
H = lambda b: hashlib.sha256(b).hexdigest()
PHRASES = [
    "`candidate_ready` only when an exact candidate and its transition evidence are available",
    "the changed realisation paths",
    "the authority paths added or removed",
    "the retained and open seams",
    "the focused proof, any required integration proof",
    "the explicit non-changes",
    "read ACTIVATION, Construction availability and ACTIVATION, Transition evidence",
    "the cause of the stop selects the value",
]
SOURCES = ["Source: ACTIVATION:1018-1064", "Source: ACTIVATION:1770-1789"]


def blocks(text):
    out = {}
    for part in re.split(r"\n(?=## W\d\d )", text):
        m = re.match(r"## (W\d\d) ", part)
        if m:
            out[m[1]] = part
    return out


new_text, old_text = NEW.read_text(), OLD.read_text()
nb, ob = blocks(new_text), blocks(old_text)
result = {"profile": "package-1p.delivery-text-check/1",
          "new": {"path": str(NEW), "sha256": H(NEW.read_bytes()), "rules": sorted(nb)},
          "old": {"path": str(OLD), "sha256": H(OLD.read_bytes()), "rules": sorted(ob)},
          "phrases": [], "sources": []}
for p in PHRASES:
    result["phrases"].append({"phrase": p, "new_rules": [r for r, b in nb.items() if p in b],
                              "old_rules": [r for r, b in ob.items() if p in b]})
for s in SOURCES:
    result["sources"].append({"line": s, "new_rules": [r for r, b in nb.items() if s + "\n" in b + "\n"],
                              "old_rules": [r for r, b in ob.items() if s + "\n" in b + "\n"]})
w39 = nb["W39"]
result["w39_applicability_line"] = w39.splitlines()[1]
result["w39_delivered_text"] = w39.splitlines()[2]
result["all_new_in_w39_only"] = all(x["new_rules"] == ["W39"] for x in result["phrases"] + result["sources"])
result["none_in_old"] = all(x["old_rules"] == [] for x in result["phrases"] + result["sources"])
print(json.dumps(result, indent=2, ensure_ascii=False))

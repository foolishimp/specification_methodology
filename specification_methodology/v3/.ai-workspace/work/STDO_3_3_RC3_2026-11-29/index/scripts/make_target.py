#!/usr/bin/env python3
"""Write authoring/release-targets/3.3.0-rc.3.json and its re-anchor evidence.

Mechanical only, except the one declared W30 text amendment below. Every
re-anchored span is checked: the new span minus inserted lines equals the old
span byte for byte, and every inserted line is blank or a Markdown heading.
"""
import copy, difflib, hashlib, json, re, sys
from pathlib import Path

PC = Path(sys.argv[1])        # purpose_context source
OLD = Path(sys.argv[2])       # 3.1.0-rc.3 standards root (contains standards/)
NEW = Path(sys.argv[3])       # 3.3.0-rc.3 installed method root
OUT_TARGET = Path(sys.argv[4])
OUT_EVIDENCE = Path(sys.argv[5])
H = lambda b: hashlib.sha256(b).hexdigest()
IX = PC / "skills/stdo-context/indexes"
INSERTABLE = re.compile(rb"^(?:#{1,6} .*)?\r?\n?$")


def lines(root, rel):
    return (root / rel).read_bytes().splitlines(keepends=True)


def line_map(rel):
    """Old 1-based line -> new 1-based line, the new lines that are pure insertions, and the
    old lines replaced or deleted. A span is re-anchored only when none of its old lines is
    replaced or deleted and every line inserted inside it is blank or a heading."""
    a, b = lines(OLD, rel), lines(NEW, rel)
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    mapping, inserted, touched_old = {}, set(), set()
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                mapping[i1 + k + 1] = j1 + k + 1
        elif tag == "insert":
            inserted.update(range(j1 + 1, j2 + 1))
        else:
            touched_old.update(range(i1 + 1, i2 + 1))
            inserted.update(range(j1 + 1, j2 + 1))  # replacement lines: refused below if inside a span
    return mapping, inserted, touched_old


MAPS = {}


def conserved_span(rel, start, end):
    mapping, inserted, touched = MAPS.setdefault(rel, line_map(rel))
    return all(n in mapping for n in range(start, end + 1)) and not any(n in touched for n in range(start, end + 1))


def reanchor(rel, start, end):
    """Return new (start, end, sha256, evidence) for an old span whose text is conserved."""
    mapping, inserted, touched = MAPS.setdefault(rel, line_map(rel))
    if not conserved_span(rel, start, end):
        raise SystemExit("span text changed, needs judgment: %s %d-%d" % (rel, start, end))
    ns, ne = mapping[start], mapping[end]
    new = lines(NEW, rel)
    span = new[ns - 1:ne]
    added = [n for n in range(ns, ne + 1) if n in inserted]
    kept = b"".join(new[n - 1] for n in range(ns, ne + 1) if n not in inserted)
    old = b"".join(lines(OLD, rel)[start - 1:end])
    assert kept == old, (rel, start, end)
    if not all(INSERTABLE.match(new[n - 1]) for n in added):
        raise SystemExit("non-heading insertion inside span, needs judgment: %s %d-%d" % (rel, start, end))
    body = b"".join(span)
    return ns, ne, H(body), {"path": rel, "old": [start, end], "new": [ns, ne], "old_sha256": H(old),
                             "new_sha256": H(body), "inserted_lines": [[n, new[n - 1].decode().rstrip("\n")] for n in added],
                             "old_equals_new_minus_inserted": True}


def section(rel, heading):
    ls = lines(NEW, rel)
    m = [n for n, l in enumerate(ls) if l.decode().rstrip("\r\n") == heading]
    assert len(m) == 1, heading
    s = m[0]; lvl = len(heading) - len(heading.lstrip("#")); e = len(ls)
    for n in range(s + 1, len(ls)):
        mm = re.match(rb"^(#{1,6}) ", ls[n])
        if mm and len(mm[1]) <= lvl:
            e = n; break
    return s + 1, e, b"".join(ls[s:e])


def old_section(rel, heading):
    ls = lines(OLD, rel)
    m = [n for n, l in enumerate(ls) if l.decode().rstrip("\r\n") == heading]
    assert len(m) == 1, heading
    s = m[0]; lvl = len(heading) - len(heading.lstrip("#")); e = len(ls)
    for n in range(s + 1, len(ls)):
        mm = re.match(rb"^(#{1,6}) ", ls[n])
        if mm and len(mm[1]) <= lvl:
            e = n; break
    return s + 1, e


t31 = json.loads((PC / "authoring/release-targets/3.1.0-rc.3.json").read_text())
recipe = {r["id"]: r for r in json.loads((PC / "authoring/sdlc-workflow/RULES.json").read_text())["rules"]}
pidx = {r["id"]: r for r in json.loads((IX / "stdo-3.1.0-rc.3-python-pure-refactor-v2/INDEX.json").read_text())["rules"]}
evidence = {"profile": "package-1l.reanchor-evidence/1", "python": {}, "sdlc_carried": {}, "sdlc_new": {}}

# Python: only rules with a ground the constructor cannot conserve uniquely
PY_RULES = ["C01", "C06", "C09", "C10"]
py_amend = {}
for rid in PY_RULES:
    rule = pidx[rid]
    grounds, ev = [], []
    for ref in rule["source_refs"]:
        rel = ref["source_id"]
        ns, ne, sha, e = reanchor(rel, ref["start_line"], ref["end_line"])
        grounds.append({"source_id": rel, "path": rel, "start_line": ns, "end_line": ne, "sha256": sha})
        ev.append(e)
    py_amend[rid] = {
        "disposition": "Re-anchored at the 3.3.0-rc.3 cut: the text of every ground is conserved; only subheadings with their blank lines were inserted inside a span, so the span moved and its bytes changed. Rule text unchanged. No prior assessment transferred.",
        "expected_text": rule["text"], "replacement_text": rule["text"], "grounds": grounds}
    evidence["python"][rid] = ev

carrier = copy.deepcopy(t31["python_carrier_amendment"])
assert pidx[carrier["rule_id"]]["text"] == carrier["expected_text"]
s, e, body = section(carrier["source_id"], carrier["heading"])
assert H(body) == carrier["section_sha256"]
carrier["disposition"] = "Conserved carrier rule from 3.1.0-rc.3; its section is byte-equal at the 3.3.0-rc.3 cut. No prior assessment transferred."

# SDLC: carry the 3.1.0-rc.3 span declarations to their 3.3.0-rc.3 locations
sd_amend = {}
for rid, a in t31["sdlc_source_amendments"].items():
    assert a["expected_text"] == recipe[rid]["text"]
    grounds, ev = [], []
    for g in a["grounds"]:
        ns, ne, sha, e = reanchor(g["path"], g["start_line"], g["end_line"])
        grounds.append({**g, "start_line": ns, "end_line": ne, "sha256": sha})
        ev.append(e)
    sd_amend[rid] = {"disposition": a["disposition"] + " Re-anchored at the 3.3.0-rc.3 cut: ground text conserved; inserted subheadings and blank lines only.",
                     "expected_text": a["expected_text"], "replacement_text": a["replacement_text"], "grounds": grounds}
    evidence["sdlc_carried"][rid] = ev

W30_TEXT = ("A derived context/index/default surface names every deciding source identity and source whose change can alter it. "
            "Any mismatch makes it stale, as does a route or bind that no longer resolves in a frame declaration that a released cut or installation carries; do not use it as current. "
            "Regenerate from selected sources or explicitly re-accept with new identities and a supported fidelity finding; until then acquire deciding owner sections. "
            "Matching digests establish derivation identity, never semantic fidelity/sufficiency. "
            "Rebuild affected source, purpose, rule grounds, index and consumer bindings; exact-subject assessments cannot be relabeled.")
assert recipe["W30"]["text"].replace("Any mismatch makes it stale; do not use it as current.",
    "Any mismatch makes it stale, as does a route or bind that no longer resolves in a frame declaration that a released cut or installation carries; do not use it as current.") == W30_TEXT

NEW_SDLC = {
    "W01": ("Re-entered PRODUCT_DEFINITION section 11 at the 3.3.0-rc.3 cut. The changed paragraph adds frame declarations under frames/ and their section-digest manifest to the derived surfaces that become stale, and adds an unresolved route or bind as a staleness cause; W01's binding, adoption and no-partial-constitution claims rest on paragraphs that are byte-equal. Rule text unchanged; the source-role amendment applies after. No prior assessment transferred.", None),
    "W12": ("Re-anchored at the 3.3.0-rc.3 cut: ACTIVATION section 4 gained two subheadings with blank lines and no changed sentence. Rule text unchanged. No prior assessment transferred.", None),
    "W18": ("Re-anchored at the 3.3.0-rc.3 cut: ACTIVATION section 4 gained two subheadings with blank lines and no changed sentence. Rule text unchanged. No prior assessment transferred.", None),
    "W33": ("Re-anchored at the 3.3.0-rc.3 cut: ACTIVATION section 4 gained two subheadings with blank lines and no changed sentence. Rule text unchanged. No prior assessment transferred.", None),
    "W30": ("Re-entered PRODUCT_DEFINITION section 11 at the 3.3.0-rc.3 cut, read in full with ACTIVATION section 2 'Staleness of derived surfaces' (byte-equal). Section 11 now also makes stale a carried derived surface with a route or bind that no longer resolves, and names frame declarations under frames/ among those surfaces. Added only that staleness cause; the rest of the rule is byte-equal. Authored amendment; unassessed.", W30_TEXT),
}
for rid, (disp, repl) in NEW_SDLC.items():
    rule = recipe[rid]
    grounds, ev = [], []
    for g in rule["grounds"]:
        rel = "standards/" + g["source_id"] + ".md"
        s, e, body = section(rel, g["heading"])
        os_, oe = old_section(rel, g["heading"])
        item = {"heading": g["heading"], "path": rel, "old": [os_, oe], "new": [s, e], "new_sha256": H(body),
                "recipe_section_sha256": g["section_sha256"], "section_equal": H(body) == g["section_sha256"]}
        if not item["section_equal"]:
            MAPS.setdefault(rel, line_map(rel))
            if conserved_span(rel, os_, oe):
                ns, ne, sha, e2 = reanchor(rel, os_, oe)
                assert (ns, ne, sha) == (s, e, H(body)), (rid, g["heading"])
                item["reanchor"] = e2
            else:
                item["reanchor"] = None
                item["judgment"] = "text changed; re-entered by reading the new section"
        grounds.append({"source_id": g["source_id"], "path": rel, "start_line": s, "end_line": e, "sha256": H(body)})
        ev.append(item)
    sd_amend[rid] = {"disposition": disp, "expected_text": rule["text"],
                     "replacement_text": rule["text"] if repl is None else repl, "grounds": grounds}
    evidence["sdlc_new"][rid] = ev

target = {
    "profile": t31["profile"],
    "target_version": "3.3.0-rc.3",
    "standing": "Private T-008 package 1L authoring input for the unpublished 3.3.0-rc.3 candidate; not an owner-approved release target; no native cut identity or semantic assessment is supplied.",
    "python_predecessor_index": "stdo-3.1.0-rc.3-python-pure-refactor-v2",
    "sdlc_predecessor_index": "stdo-3.1.0-rc.3-sdlc-workflow-v1",
    "python_carrier_amendment": carrier,
    "python_source_amendments": {k: py_amend[k] for k in sorted(py_amend)},
    "sdlc_source_role_amendment": copy.deepcopy(t31["sdlc_source_role_amendment"]),
    "sdlc_rule_amendments": copy.deepcopy(t31["sdlc_rule_amendments"]),
    "sdlc_source_amendments": {k: sd_amend[k] for k in sorted(sd_amend)},
}
OUT_TARGET.write_text(json.dumps(target, indent=2, sort_keys=True, ensure_ascii=False) + "\n")
OUT_EVIDENCE.write_text(json.dumps(evidence, indent=2, sort_keys=True, ensure_ascii=False) + "\n")
print(json.dumps({"python_amended": sorted(py_amend), "sdlc_amended": sorted(sd_amend),
                  "files_with_replaced_lines": {k: sorted(v[2]) for k, v in MAPS.items() if v[2]}}, indent=1))

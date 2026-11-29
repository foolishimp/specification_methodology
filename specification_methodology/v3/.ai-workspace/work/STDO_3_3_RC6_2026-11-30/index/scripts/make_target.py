#!/usr/bin/env python3
"""Write authoring/release-targets/3.3.0-rc.6.json and its re-anchor evidence (T-008 package 1P).

Mechanical carry of every 3.3.0-rc.3 declaration to the 3.3.0-rc.6 cut, plus the one
authored W39 amendment below. A carried span is moved only when its complete old bytes
(hash equal to the declared sha256) occur exactly once in the rc.6 member.
"""
import copy, hashlib, json, re, sys
from pathlib import Path

PC = Path(sys.argv[1])        # purpose_context source
OLD = Path(sys.argv[2])       # installed 3.3.0-rc.3 method root (read only)
NEW = Path(sys.argv[3])       # installed 3.3.0-rc.6 method root (read only)
OUT_TARGET = Path(sys.argv[4])
OUT_EVIDENCE = Path(sys.argv[5])
H = lambda b: hashlib.sha256(b).hexdigest()


def lines(root, rel):
    return (root / rel).read_bytes().splitlines(keepends=True)


def carry(rel, start, end, sha):
    old = lines(OLD, rel)
    body = b"".join(old[start - 1:end])
    assert H(body) == sha, ("declared span differs at rc.3", rel, start, end)
    new = lines(NEW, rel)
    count = end - start + 1
    hits = [n for n in range(len(new) - count + 1) if b"".join(new[n:n + count]) == body]
    if len(hits) != 1:
        raise SystemExit("span not uniquely conserved, needs judgment: %s %d-%d (%d matches)" % (rel, start, end, len(hits)))
    ns, ne = hits[0] + 1, hits[0] + count
    return ns, ne, {"path": rel, "old": [start, end], "new": [ns, ne], "sha256": sha,
                    "matches": 1, "moved": [start, end] != [ns, ne]}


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


t3 = json.loads((PC / "authoring/release-targets/3.3.0-rc.3.json").read_text())
recipe = {r["id"]: r for r in json.loads((PC / "authoring/sdlc-workflow/RULES.json").read_text())["rules"]}
evidence = {"profile": "package-1p.reanchor-evidence/1", "old_root": str(OLD), "new_root": str(NEW),
            "sdlc_carried": {}, "python_carrier": {}, "w39": {}}

# Python: the predecessor is the 3.3.0-rc.3 index; its sixteen members are byte-equal at rc.6,
# so the constructor conserves every ground unaided and no source amendment is declared.
carrier = copy.deepcopy(t3["python_carrier_amendment"])
s, e, body = section(carrier["source_id"], carrier["heading"])
assert H(body) == carrier["section_sha256"]
carrier["disposition"] = "Conserved carrier rule from 3.3.0-rc.3; its section is byte-equal at the 3.3.0-rc.6 cut. No prior assessment transferred."
evidence["python_carrier"] = {"heading": carrier["heading"], "new": [s, e], "section_sha256": H(body), "equal": True}

# SDLC: carry every 3.3.0-rc.3 span declaration to its rc.6 location.
sd_amend = {}
for rid, a in t3["sdlc_source_amendments"].items():
    assert a["expected_text"] == recipe[rid]["text"], rid
    grounds, ev = [], []
    for g in a["grounds"]:
        ns, ne, item = carry(g["path"], g["start_line"], g["end_line"], g["sha256"])
        grounds.append({**g, "start_line": ns, "end_line": ne})
        ev.append(item)
    moved = any(item["moved"] for item in ev)
    note = (" Carried to the 3.3.0-rc.6 cut: SDLC_DEFAULTS gained two subheadings with blank lines before the span, which moved 4 lines; span bytes equal."
            if moved else " Carried to the 3.3.0-rc.6 cut: span bytes and lines equal.")
    sd_amend[rid] = {"disposition": a["disposition"] + note, "expected_text": a["expected_text"],
                     "replacement_text": a["replacement_text"], "grounds": grounds}
    evidence["sdlc_carried"][rid] = ev

# W39: the one authored amendment of this package.
W39 = recipe["W39"]
APPENDED = (" Report construction availability `candidate_ready` only when an exact candidate and its transition evidence are available."
            " A reviewable transition identifies the exact candidate, the affected relations, the changed realisation paths,"
            " the authority paths added or removed, the retained and open seams, the focused proof, any required integration proof,"
            " the explicit non-changes, and, where an assessor was activated, the assessor's recommended disposition,"
            " with the decision owner's disposition beside it once one is made. Consumers choose the representation."
            " Where an exact candidate or its transition evidence is not available, read ACTIVATION, Construction availability"
            " and ACTIVATION, Transition evidence before returning a value: the cause of the stop selects the value,"
            " and payload wording, stop timing or actor preference cannot select another.")
assert W39["when"] == {"all": [], "any": []}
recipe_grounds = {g["heading"]: g for g in W39["grounds"]}
order = [("ACTIVATION", "### Admission"), ("ACTIVATION", "### Construction availability"),
         ("ACTIVATION", "### The workspace and an actor's account"), ("ACTIVATION", "### Transition evidence"),
         ("TICKETS", "### Carrier selection"), ("TICKETS", "### Recorded judgment and owner-ruling continuity")]
w39_grounds, w39_ev = [], []
for sid, heading in order:
    rel = "standards/" + sid + ".md"
    s, e, body = section(rel, heading)
    existing = heading in recipe_grounds
    if existing:
        assert recipe_grounds[heading]["source_id"] == sid and H(body) == recipe_grounds[heading]["section_sha256"], heading
    w39_grounds.append({"source_id": sid, "path": rel, "start_line": s, "end_line": e, "sha256": H(body)})
    w39_ev.append({"heading": heading, "path": rel, "lines": [s, e], "sha256": H(body),
                   "ground": "existing recipe ground, section hash equal" if existing else "added by this amendment"})
assert len(recipe_grounds) == 4 and all(h in dict((x[1], 1) for x in order) for h in recipe_grounds)
sd_amend["W39"] = {
    "disposition": ("Re-entered ACTIVATION section 3 'Construction availability' and section 7 'Transition evidence' at the 3.3.0-rc.6 cut, "
                    "read in full, after an independent assessment of a private rc.6 reproduction found that no selected rule states that "
                    "candidate_ready needs both an exact candidate and its transition evidence, or routes a first-time Worker to what that "
                    "evidence identifies. Appended three passages quoted from those sections: the candidate_ready ground, the reviewable-"
                    "transition list with 'Consumers choose the representation', and the value-selection clause, with a direction to read "
                    "both sections where the candidate or evidence is not available. Added both sections as grounds, in document order "
                    "among the ACTIVATION grounds; the four existing grounds and the existing text are byte-equal. Guard, dependencies and "
                    "the other fields are unchanged. Authored amendment; unassessed."),
    "expected_text": W39["text"], "replacement_text": W39["text"] + APPENDED, "grounds": w39_grounds}
evidence["w39"] = {"expected_text_sha256": H(W39["text"].encode()), "replacement_starts_with_expected": True,
                   "appended": APPENDED, "grounds": w39_ev}

target = {
    "profile": t3["profile"],
    "target_version": "3.3.0-rc.6",
    "standing": "Private T-008 package 1P authoring input for the unpublished 3.3.0-rc.6 candidate; not an owner-approved release target; no native cut identity or semantic assessment is supplied.",
    "python_predecessor_index": "stdo-3.3.0-rc.3-python-pure-refactor-v2",
    "sdlc_predecessor_index": "stdo-3.3.0-rc.3-sdlc-workflow-v1",
    "python_carrier_amendment": carrier,
    "python_source_amendments": {},
    "sdlc_source_role_amendment": copy.deepcopy(t3["sdlc_source_role_amendment"]),
    "sdlc_rule_amendments": copy.deepcopy(t3["sdlc_rule_amendments"]),
    "sdlc_source_amendments": {k: sd_amend[k] for k in sorted(sd_amend)},
}
OUT_TARGET.write_text(json.dumps(target, indent=2, sort_keys=True, ensure_ascii=False) + "\n")
OUT_EVIDENCE.write_text(json.dumps(evidence, indent=2, sort_keys=True, ensure_ascii=False) + "\n")
print(json.dumps({"sdlc_amended": sorted(sd_amend),
                  "moved": {rid: [(i["path"], i["old"], i["new"]) for i in ev if i["moved"]]
                            for rid, ev in evidence["sdlc_carried"].items() if any(i["moved"] for i in ev)},
                  "w39_grounds": [(g["source_id"], g["start_line"], g["end_line"]) for g in w39_grounds]}, indent=1))

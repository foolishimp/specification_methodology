#!/usr/bin/env python3
"""Write authoring/release-targets/3.3.0-rc.7.json and its re-anchor evidence (T-008 package B8).

Carries every 3.3.0-rc.6 declaration to the 3.3.0-rc.7 cut and adds the authored re-entries below.
A carried span moves only when its complete rc.6 bytes (hash equal to the declared sha256) occur exactly
once in the rc.7 member. A re-entered ground is the owning section that the Product's own section()
resolves by heading in the rc.7 member, or, for a Python span, the rc.7 lines that the line alignment of
the member maps the rc.6 span's first and last lines to. Read-only on both installed roots.

usage: make_target.py <purpose_context> <rc.6 method root> <rc.7 method root> <recipe-pin root> \
                      <3.1.0-rc.3 method root> <out target> <out evidence>
"""
import copy, difflib, hashlib, json, sys
from pathlib import Path

PC, OLD, NEW, DEV, R310, OUT_TARGET, OUT_EVIDENCE = map(Path, sys.argv[1:8])
sys.path.insert(0, str(PC / "scripts"))
import rebuild_sdlc_index as dev  # the Product's own section resolver

H = lambda b: hashlib.sha256(b).hexdigest()


def lines(root, rel):
    return (root / rel).read_bytes().splitlines(keepends=True)


def section(root, sid, heading):
    s, e, body = dev.section((root / ("standards/" + sid + ".md")).read_bytes(), heading)
    return s, e, body


def carry(rel, start, end, sha):
    old = lines(OLD, rel)
    body = b"".join(old[start - 1:end])
    assert H(body) == sha, ("declared span differs at rc.6", rel, start, end)
    new = lines(NEW, rel)
    count = end - start + 1
    hits = [n for n in range(len(new) - count + 1) if b"".join(new[n:n + count]) == body]
    if len(hits) != 1:
        raise SystemExit("span not uniquely conserved, needs re-entry: %s %d-%d (%d matches)" % (rel, start, end, len(hits)))
    ns, ne = hits[0] + 1, hits[0] + count
    return ns, ne, {"path": rel, "old": [start, end], "new": [ns, ne], "sha256": sha, "matches": 1,
                    "moved": [start, end] != [ns, ne]}


def align(rel, line):
    """Map an rc.6 line number to rc.7 through the equal blocks of the member's line alignment."""
    a, b = lines(OLD, rel), lines(NEW, rel)
    for i, j, n in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        if i < line <= i + n:
            return j + (line - i)
    raise SystemExit("line %d of %s lies in a changed block" % (line, rel))


def unified(a, b, name):
    return "".join(difflib.unified_diff(a.decode().splitlines(keepends=True), b.decode().splitlines(keepends=True),
                                        name + " (before)", name + " (after)", n=0))


t6 = json.loads((PC / "authoring/release-targets/3.3.0-rc.6.json").read_text())
recipe = {r["id"]: r for r in json.loads((PC / "authoring/sdlc-workflow/RULES.json").read_text())["rules"]}
py6 = {r["id"]: r for r in json.loads((PC / "skills/stdo-context/indexes/stdo-3.3.0-rc.6-python-pure-refactor-v2/INDEX.json").read_text())["rules"]}
evidence = {"profile": "package-b8.reanchor-evidence/1", "old_root": str(OLD), "new_root": str(NEW),
            "recipe_pin_root": str(DEV), "r310_root": str(R310),
            "sdlc_carried": {}, "sdlc_reentered": {}, "python_reentered": {}, "python_carrier": {}}

# ---------------------------------------------------------------- Python carrier rule C04 (TICKETS unchanged)
carrier = copy.deepcopy(t6["python_carrier_amendment"])
s, e, body = section(NEW, "TICKETS", carrier["heading"])
assert H(body) == carrier["section_sha256"]
carrier["disposition"] = ("Conserved carrier rule from 3.3.0-rc.6; its section is byte-equal at the 3.3.0-rc.7 cut. "
                          "No prior assessment transferred.")
evidence["python_carrier"] = {"heading": carrier["heading"], "new": [s, e], "section_sha256": H(body), "equal": True}

# ---------------------------------------------------------------- SDLC: carry the unchanged declarations
CARRIED = ["W01", "W05", "W11", "W12", "W18", "W30", "W33"]
sd = {}
for rid in CARRIED:
    a = t6["sdlc_source_amendments"][rid]
    assert a["expected_text"] == recipe[rid]["text"], rid
    grounds, ev = [], []
    for g in a["grounds"]:
        ns, ne, item = carry(g["path"], g["start_line"], g["end_line"], g["sha256"])
        grounds.append({**g, "start_line": ns, "end_line": ne})
        ev.append(item)
    moved = sorted({i["path"] for i in ev if i["moved"]})
    note = (" Carried to the 3.3.0-rc.7 cut: span bytes equal; the spans in " + " and ".join(moved) +
            " moved with lines added earlier in the member." if moved
            else " Carried to the 3.3.0-rc.7 cut: span bytes and lines equal.")
    sd[rid] = {"disposition": a["disposition"] + note, "expected_text": a["expected_text"],
               "replacement_text": a["replacement_text"], "grounds": grounds}
    evidence["sdlc_carried"][rid] = ev

# ---------------------------------------------------------------- SDLC: re-entered rules
def grounds_for(rid, pairs):
    out, ev = [], []
    for sid, heading in pairs:
        s, e, body = section(NEW, sid, heading)
        out.append({"source_id": sid, "path": "standards/" + sid + ".md", "start_line": s, "end_line": e, "sha256": H(body)})
        pin = next((g["section_sha256"] for g in recipe[rid]["grounds"] if g["heading"] == heading and g["source_id"] == sid), None)
        row = {"heading": heading, "path": "standards/" + sid + ".md", "lines": [s, e], "sha256": H(body),
               "recipe_section_sha256": pin, "equal_to_recipe_pin": pin == H(body)}
        if pin is not None and pin != H(body):
            try:
                _, _, dev_body = section(DEV, sid, heading)
                assert H(dev_body) == pin
                row["diff_from_recipe_pin"] = unified(dev_body, body, sid + " " + heading)
            except (AssertionError, Exception) as err:  # noqa: BLE001 - recorded, never silenced
                row["diff_from_recipe_pin"] = "unavailable: " + str(err)
        ev.append(row)
    return out, ev


def reenter(rid, pairs, replacement, disposition, extra=None):
    grounds, ev = grounds_for(rid, pairs)
    sd[rid] = {"disposition": disposition, "expected_text": recipe[rid]["text"], "replacement_text": replacement,
               "grounds": grounds}
    evidence["sdlc_reentered"][rid] = {"text_changed": replacement != recipe[rid]["text"],
                                       "before": recipe[rid]["text"], "after": replacement, "grounds": ev, **(extra or {})}


def insert(text, anchor, addition, rid):
    assert text.count(anchor) == 1, (rid, anchor)
    return text.replace(anchor, anchor + addition)


# W14: EVALUATION section 3 now names where the assessor records its expectations.
w14_text = insert(recipe["W14"]["text"], "The assessor derives expectations from governing source",
                  " and records them on the durable result and evidence surface of its admitted contract", "W14")
reenter("W14", [("EVALUATION", "## 3. Independent assessment"), ("SDLC_DEFAULTS", "## Verification and stopping")],
        w14_text,
        "Re-entered EVALUATION section 3 at the 3.3.0-rc.7 cut, read in full. Its Protocol paragraph now says the assessor "
        "records its expectations from the governing source on the durable result and evidence surface of its admitted "
        "contract (ACTIVATION section 1 Admission) before opening the candidate. The rule said only that the assessor derives "
        "them, so a reviewer following it could keep them off that surface: the rule now says where they are recorded. "
        "The authorship and adoption paragraphs of the section are byte-equal to 3.3.0-rc.6. SDLC_DEFAULTS 'Verification "
        "and stopping' is byte-equal to the recipe pin. The recipe's EVALUATION pin no longer matches, so both grounds are "
        "declared here as exact spans. Authored amendment; unassessed.")

# W29: section 7 changed only in Transition evidence, which this rule does not state.
reenter("W29", [("ACTIVATION", "## 7. Closed result and reuse")], recipe["W29"]["text"],
        "Re-entered ACTIVATION section 7 at the 3.3.0-rc.7 cut, read in full. Its only change from the recipe pin is the "
        "first sentence of 'Transition evidence' (the candidate's authors with adopted contributions, and any assessor's "
        "recommended disposition). The rule states the content, applicability check, invalidators and judgment reuse of a "
        "closed result, which are byte-equal; it states nothing about transition evidence. Rule text unchanged. The "
        "recipe pin no longer matches, so the ground is declared here as an exact span. No prior assessment transferred.")

# W37: Acquisition states the extent of an owning section, the shipped reader and the failed-basis read limit.
w37_text = insert(recipe["W37"]["text"], "a candidate or selector cannot replace the selected operative basis.",
                  " An owning section runs from its heading to the next heading at its own level or shallower, or to"
                  " the end of its member; a line inside a fenced code block is never a heading. The installed `spec`"
                  " plugin's reader, `plugins/spec/scripts/read_basis.py`, returns one section of a verified basis by"
                  " that rule and refuses a basis that fails verification. Where the named basis fails verification,"
                  " read the members installed under its URI only to word that refusal; they do not become the basis"
                  " and decide nothing else.", "W37")
reenter("W37", [("ACTIVATION", "## 2. Context construction under an envelope")], w37_text,
        "Re-entered ACTIVATION section 2 at the 3.3.0-rc.7 cut, read in full against the recipe's pinned section "
        "(development snapshot, 693-937). Since that pin the section changed in four ways, none named by an earlier "
        "declaration: (1) at 3.1.0-rc.3 the Prompt construction specialisation link to ODD 11.5D changed its anchor and "
        "dropped 'A5'; the rule names no specialisation, so its meaning is unaffected; (2) at 3.3.0-rc.3 eight subheadings "
        "were inserted with blank lines; (3) at 3.3.0-rc.7 step 3 records the fit measurement on the durable result and "
        "evidence surface, counts lookup output and puts the fit judgment beside a fit claim: rule W38 states the "
        "capacity duties, so this rule is unchanged for them; (4) at 3.3.0-rc.7 Acquisition states the extent of an owning "
        "section (fenced code is never a heading), names the spec plugin's reader, and limits reading a failed basis to "
        "wording the refusal. The rule sent the reader to deciding source owners without their extent and said nothing "
        "of a basis that fails verification, so a reader could take part of a section or decide from a failed basis: "
        "three sentences carry (4). The 3.1.0-rc.3 to 3.3.0-rc.6 declarations kept the recipe text under a generic "
        "re-entry disposition and a subheadings-only re-anchor; this declaration replaces them and accounts for every "
        "delta individually. Authored amendment; unassessed.")

# W38: step 3 names the recording surface, counts lookup output and needs the fit judgment beside a fit claim.
w38_text = recipe["W38"]["text"]
w38_text = w38_text.replace("record size, capacity and comparison.",
                            "record size, capacity and comparison before the read, on the durable result and evidence"
                            " surface the admitted contract names. Output read to locate material, such as a heading"
                            " listing or a search result, counts toward the measured boundary at the bytes returned"
                            " unless that boundary excludes it.", 1)
w38_text = insert(w38_text, "otherwise retain indeterminate unless evidence such as measured excess falsifies it.",
                  " A result that states a fit claim for a measured boundary states the step's fit judgment beside it.",
                  "W38")
assert w38_text.count("before the read, on the durable result") == 1
reenter("W38", [("ACTIVATION", "## 2. Context construction under an envelope"), ("ACTIVATION", "### Resource limits")],
        w38_text,
        "Re-entered ACTIVATION section 2 step 3 at the 3.3.0-rc.7 cut, read in full with section 6 'Resource limits' "
        "(byte-equal to the recipe pin). Step 3 now records the measurement, the capacity and the comparison before the "
        "read on the durable result and evidence surface the admitted contract names, counts output read to locate "
        "material toward the measured boundary at the bytes returned, and requires a result that states a fit claim for "
        "a measured boundary to state the step's fit judgment beside it. The rule said 'record size, capacity and "
        "comparison' with no surface or time, did not count lookups and allowed a fit claim without the judgment, so a "
        "reader following it could act against each of the three: the rule now states them in the section's words. "
        "The other deltas of section 2 since the recipe pin are those listed for W37 and leave this rule's statement "
        "unchanged. Authored amendment; unassessed.")

# W39: carry the 1P amendment; its quotation of Transition evidence is the released sentence exactly.
TRANSITION = ("A reviewable transition identifies the exact candidate and its authors, adopted contributions included"
              " (EVALUATION §3), the affected relations, the changed realisation paths, the authority paths added or"
              " removed, the retained and open seams, the focused proof, any required integration proof, the explicit"
              " non-changes, and any assessor's recommended disposition, with the decision owner's beside it once one is"
              " made (§3). Consumers choose the representation.")
APPENDED = (" Report construction availability `candidate_ready` only when an exact candidate and its transition evidence"
            " are available. " + TRANSITION +
            " Where an exact candidate or its transition evidence is not available, read ACTIVATION, Construction"
            " availability and ACTIVATION, Transition evidence before returning a value: the cause of the stop selects the"
            " value, and payload wording, stop timing or actor preference cannot select another.")
w39_rc6 = t6["sdlc_source_amendments"]["W39"]["replacement_text"]
assert w39_rc6.startswith(recipe["W39"]["text"])
flat = lambda b: " ".join(b.decode().split())
_, _, te = section(NEW, "ACTIVATION", "### Transition evidence")
_, _, ca = section(NEW, "ACTIVATION", "### Construction availability")
assert TRANSITION in flat(te), "Transition evidence quotation is not the released text"
assert "the cause of the stop selects the value, and payload wording, stop timing or actor preference cannot select another." in flat(ca)
assert "an exact candidate and its transition evidence are available" in flat(ca)
reenter("W39", [("ACTIVATION", "### Admission"), ("ACTIVATION", "### Construction availability"),
                ("ACTIVATION", "### The workspace and an actor's account"), ("ACTIVATION", "### Transition evidence"),
                ("TICKETS", "### Carrier selection"), ("TICKETS", "### Recorded judgment and owner-ruling continuity")],
        recipe["W39"]["text"] + APPENDED,
        "Re-entered ACTIVATION section 7 'Transition evidence' at the 3.3.0-rc.7 cut, read in full with section 3 "
        "'Construction availability' (byte-equal to 3.3.0-rc.6) and EVALUATION section 3. Carries the 3.3.0-rc.6 "
        "amendment: the recipe text is kept byte for byte as a prefix, followed by the candidate_ready ground, the "
        "reviewable-transition sentence and the value-selection clause. The transition sentence now names the candidate's "
        "authors with adopted contributions and any assessor's recommended disposition; the rule quotes the released "
        "sentence exactly, cross-references included: '(EVALUATION §3)' and '(§3)', which is ACTIVATION section 3. The "
        "rc.6 rule quoted the earlier sentence without its '(§3)'. EVALUATION section 3 owns authorship and adopted "
        "contributions; the quoted cross-reference names it, and it is not added as a ground of this rule because the SDLC "
        "constructor carries the predecessor's source-coverage ledger unchanged and refuses a ground in a member that the "
        "ledger does not list for the rule. The six grounds keep their headings; guard, dependencies and kind are "
        "unchanged. Authored amendment; unassessed.",
        {"rc6_replacement_text": w39_rc6})

# W40: section 7 changed only in Transition evidence; section 5 differs from the recipe pin only in an ODD citation row.
reenter("W40", [("ACTIVATION", "## 5. Work state and restart"), ("ACTIVATION", "### Effects"),
                ("ACTIVATION", "## 7. Closed result and reuse"), ("TICKETS", "### Carrier selection")],
        recipe["W40"]["text"],
        "Re-entered ACTIVATION sections 5 and 7 at the 3.3.0-rc.7 cut. Section 7 changed only in the first sentence of "
        "'Transition evidence' (authors with adopted contributions, any assessor's disposition), which the rule does not "
        "state. Section 5 is byte-equal to 3.3.0-rc.6 and differs from the recipe pin only in its row 1 citation of the "
        "ODD family table (since 3.1.0-rc.3), which the rule does not cite. 'Effects' and TICKETS 'Carrier selection' are "
        "byte-equal. Rule text unchanged; every ground is declared as an exact span. No prior assessment transferred.")

# ---------------------------------------------------------------- Python: E03 and C10 re-entered
def py_ground(rel, start, end, old_start, old_end, changed):
    body = b"".join(lines(NEW, rel)[start - 1:end])
    old = b"".join(lines(OLD, rel)[old_start - 1:old_end])
    row = {"path": rel, "old": [old_start, old_end], "new": [start, end], "sha256": H(body),
           "old_sha256": H(old), "bytes_equal": body == old}
    if changed:
        row["diff"] = unified(old, body, rel)
    return {"source_id": rel, "path": rel, "start_line": start, "end_line": end, "sha256": H(body)}, row


def py_reenter(rid, replacement, disposition):
    grounds, ev = [], []
    for ref in py6[rid]["source_refs"]:
        rel, s0, e0 = ref["source_id"], ref["start_line"], ref["end_line"]
        old_b = b"".join(lines(OLD, rel)[s0 - 1:e0])
        if (OLD / rel).read_bytes() == (NEW / rel).read_bytes():
            g, row = py_ground(rel, s0, e0, s0, e0, False)
        else:
            s1, e1 = align(rel, s0), align(rel, e0)
            g, row = py_ground(rel, s1, e1, s0, e0, b"".join(lines(NEW, rel)[s1 - 1:e1]) != old_b)
        grounds.append(g); ev.append(row)
    py[rid] = {"disposition": disposition, "expected_text": py6[rid]["text"], "replacement_text": replacement,
               "grounds": grounds}
    evidence["python_reentered"][rid] = {"text_changed": replacement != py6[rid]["text"], "before": py6[rid]["text"],
                                         "after": replacement, "grounds": ev}


py = {}
e03 = insert(py6["E03"]["text"], "derive source expectations",
             " and record them on the durable result and evidence surface of the admitted contract", "E03")
py_reenter("E03", e03,
           "Re-entered EVALUATION section 3 at the 3.3.0-rc.7 cut, read in full. The Protocol paragraph now says the "
           "assessor records its expectations on the durable result and evidence surface of its admitted contract before "
           "opening the candidate. The rule said only that the assessor derives them, so it now says where they are "
           "recorded. The span keeps its extent, from the section heading to the default-independence sentence, at "
           "190-262. Authored amendment; unassessed.")
C10_OLD = "Where fit is claimed, measure the declared complete body in the actor's budget unit before receipt."
C10_NEW = ("Where the envelope declares a context capacity, measure the selected context before reading it, in the declared"
           " unit over the boundary the execution binding states, and record the measurement, the capacity and the"
           " comparison before the read on the durable result and evidence surface the admitted contract names; output"
           " read to locate material, such as a heading listing or a search result, counts toward that boundary at the"
           " bytes returned unless the boundary excludes it. A fit holds only for the measured boundary, and a result that"
           " states a fit claim for it states the step's fit judgment beside it.")
assert py6["C10"]["text"].count(C10_OLD) == 1
py_reenter("C10", py6["C10"]["text"].replace(C10_OLD, C10_NEW),
           "Re-entered ACTIVATION section 2 step 3 at the 3.3.0-rc.7 cut, read in full. Step 3 measures wherever the "
           "envelope declares a context capacity, over the boundary the execution binding states, records the "
           "measurement, capacity and comparison before the read on the durable result and evidence surface the admitted "
           "contract names, counts lookup output toward that boundary, and requires the fit judgment beside a fit claim. "
           "The rule measured only 'where fit is claimed' and only 'the declared complete body', which a reader could take "
           "to exclude lookup output and an unclaimed fit under a declared capacity: its measurement sentence now states "
           "the step's condition and duties. The ACTIVATION span keeps its extent, from the section heading to the line "
           "that ends with 'Silent', which is 780 at 3.3.0-rc.6 and 786 here; the three other grounds are byte-equal. "
           "Authored amendment; unassessed.")

# ---------------------------------------------------------------- W37/W38 recipe-pin history, recorded
hist = {}
for name, root in [("recipe_pin", DEV), ("3.1.0-rc.3", R310), ("3.3.0-rc.6", OLD), ("3.3.0-rc.7", NEW)]:
    s, e, body = section(root, "ACTIVATION", "## 2. Context construction under an envelope")
    hist[name] = {"lines": [s, e], "sha256": H(body), "body": body}
evidence["w37_w38_section_2_history"] = {
    "recipe_pin_sha256": recipe["W37"]["grounds"][0]["section_sha256"],
    "states": {k: {"lines": v["lines"], "sha256": v["sha256"]} for k, v in hist.items()},
    "diff_recipe_pin_to_3.1.0-rc.3": unified(hist["recipe_pin"]["body"], hist["3.1.0-rc.3"]["body"], "ACTIVATION section 2"),
    "diff_3.1.0-rc.3_to_3.3.0-rc.6": unified(hist["3.1.0-rc.3"]["body"], hist["3.3.0-rc.6"]["body"], "ACTIVATION section 2"),
    "diff_3.3.0-rc.6_to_3.3.0-rc.7": unified(hist["3.3.0-rc.6"]["body"], hist["3.3.0-rc.7"]["body"], "ACTIVATION section 2"),
    "earlier_dispositions": {v: json.loads((PC / ("authoring/release-targets/" + v + ".json")).read_text())
                             ["sdlc_source_amendments"][rid]["disposition"]
                             for v in ["3.1.0-rc.3", "3.3.0-rc.3", "3.3.0-rc.6"] for rid in ["W37"]},
}

target = {
    "profile": t6["profile"],
    "target_version": "3.3.0-rc.7",
    "standing": ("T-008 package B8 authoring input for the 3.3.0-rc.7 cut, native commit "
                 "6a81893c4b271b90d4242634ea38a77f6d0823f7; no semantic assessment is supplied."),
    "python_predecessor_index": "stdo-3.3.0-rc.6-python-pure-refactor-v2",
    "sdlc_predecessor_index": "stdo-3.3.0-rc.6-sdlc-workflow-v1",
    "python_carrier_amendment": carrier,
    "python_source_amendments": {k: py[k] for k in sorted(py)},
    "sdlc_source_role_amendment": copy.deepcopy(t6["sdlc_source_role_amendment"]),
    "sdlc_rule_amendments": copy.deepcopy(t6["sdlc_rule_amendments"]),
    "sdlc_source_amendments": {k: sd[k] for k in sorted(sd)},
}
OUT_TARGET.write_text(json.dumps(target, indent=2, sort_keys=True, ensure_ascii=False) + "\n")
OUT_EVIDENCE.write_text(json.dumps(evidence, indent=2, sort_keys=True, ensure_ascii=False) + "\n")
print(json.dumps({"sdlc_declared": sorted(sd), "sdlc_text_amended": sorted(k for k, v in evidence["sdlc_reentered"].items() if v["text_changed"]),
                  "python_declared": sorted(py),
                  "moved": {rid: [(i["path"], i["old"], i["new"]) for i in ev if i["moved"]]
                            for rid, ev in evidence["sdlc_carried"].items() if any(i["moved"] for i in ev)},
                  "reentered_grounds": {rid: [(g["path"], g["lines"]) for g in v["grounds"]] for rid, v in evidence["sdlc_reentered"].items()},
                  "python_grounds": {rid: [(g["path"], g["new"], g["bytes_equal"]) for g in v["grounds"]] for rid, v in evidence["python_reentered"].items()}},
                 indent=1))

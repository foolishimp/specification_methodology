"""rc.23 work: the statement read's table. The maps (map-design-1..4, map-standard, then map-refine over them) were
written against skeleton.json, read from the design page at 68d28c439 (item 1's design). The page at the freeze is
read again into skeleton-2.json; each statement whose section and text are unchanged keeps its mapping, and the
statements the U3 repair added or changed (3b57baa16, ffa305e60) are mapped here by hand. The U3 statements are held
after the repair (9e66fb739). The read then found U3's rule (D418) not held for a section moved within its folder
(read-probes-11-same-folder.txt); outcome row 80 states the case (990864717), its test came first (c3a554eae) and the
code after (fd8485084), and the page is read again into skeleton-3.json, which this table reads. usage: table.py <out.md>
<out.json>"""
import difflib
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
CODE80 = "fd8485084"
OLD, NEW = (json.loads((HERE / n).read_text()) for n in ("skeleton.json", "skeleton-3.json"))
MAPS = ["map-design-1.txt", "map-design-2.txt", "map-design-3.txt", "map-design-4.txt", "map-standard.txt"]


def ids(spec):
    a, _, b = spec.partition("-")
    if not b:
        return [a]
    p = a[0]
    return [f"{p}{n:03d}" for n in range(int(a[1:]), int(b[1:]) + 1)]


def read_map(name):
    out = {}
    for line in (HERE / name).read_text().splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        parts = [p.strip() for p in line.split("|")]
        spec, cls, held = parts[0], parts[1], parts[2]
        note = parts[3] if len(parts) > 3 else ""
        for i in ids(spec):
            out[i] = (cls, held, note)
    return out


mapping = {}
for m in MAPS:
    mapping.update(read_map(m))
mapping.update(read_map("map-refine.txt"))

ENOUGH = "RetargetLaws.test_retarget_rewrites_enough_over_every_move"
ROW = "ScopeTable.test_each_row_on_real_files"
U3_HELD = (f"{ROW} (outcome rows 73 to 80), {ENOUGH}; probes own_link_to_old_page and own_link_same_folder "
           f"(read-probes-12-at-{CODE80}.txt)",
           "U3, repaired in this increment (design 3b57baa16, tests b0c8af8f4, code 9e66fb739; within the section's "
           f"folder, design 990864717, tests c3a554eae, code {CODE80}): unheld on rc.22 and on 93219a4f7; the tests "
           "failed first on b0c8af8f4's and c3a554eae's archives (tf/tests-first-archive-b0c8af8f4-*.log, "
           "tf/tests-first-archive-c3a554eae-*.log)")
U3_OLD = {"D223", "D276", "D306", "D416", "P126"}


def classify_generated(item):
    where = item["where"]
    col = where.rsplit(", ", 1)[1]
    if where.startswith("Outcome table, row"):
        row = re.match(r"Outcome table, row (\d+)", where).group(1)
        if col == "Form → target":
            return ("nonclaim", "", f"the case outcome row {row} builds (ScopeTable's row_{row}); a case, not a "
                                     "behaviour of the code")
        return ("test", f"{ROW}, outcome row {row}, this cell asserted", "outcome-table cell")
    if where.startswith("Traceability, row"):
        if col == "Code unit":
            return ("test", "DesignCodeUnits.test_every_code_unit_a_design_page_names_exists", "")
        if col == "Test":
            return ("probe", "names_probe.py (names-probe.json: 411 names; the 6 not found are a file name, `reference_binding.py`, and the "
                                     "two test modules' names read as classes, no unit or test missing)", "")
        return ("nonclaim", "", "names a design element stated and read above")
    raise SystemExit(f"unmapped generated statement {item['id']}")


# old id -> new id by text, section by section
def key(s):
    return (s["where"].split(", paragraph")[0].split(", row")[0], s["text"])


rows = []
for part in ("design", "standard"):
    old, new = OLD[part], NEW[part]
    sm = difflib.SequenceMatcher(a=[key(s) for s in old], b=[key(s) for s in new], autojunk=False)
    carried = {}
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal":
            for k in range(i2 - i1):
                carried[new[j1 + k]["id"]] = old[i1 + k]["id"]
    for item in new:
        nid = item["id"]
        oid = carried.get(nid)
        if oid is None:
            entry = {
                "D418": ("test", f"{ROW}, outcome rows 79 and 80; {ENOUGH}; probes own_link_to_old_page and "
                                 f"own_link_same_folder (read-probes-12-at-{CODE80}.txt)",
                         "U3's rule, added in this increment; not held at 9e66fb739 for a section moved within its "
                         "folder (read-probes-11-same-folder.txt: the link to the carried sub-heading stayed naming "
                         f"the old page, dead); repaired by outcome row 80 (design 990864717, tests c3a554eae, code "
                         f"{CODE80})"),
                "D438": ("probe", "names_probe.py: each test the sentence names exists; " + ROW + " rows 73 to 80", ""),
                "D1039": ("probe", "names_probe.py: each test the cell names exists", ""),
            }.get(nid)
            if entry is None:
                entry = classify_generated(item)
            src = "added or changed in this increment"
        else:
            cls, held, note = mapping[oid]
            if cls == "generated":
                cls, held, note = classify_generated(item)
            if oid in U3_OLD:
                cls, held, note = "test", U3_HELD[0], U3_HELD[1]
            entry = (cls, held, note)
            src = oid if oid != nid else ""
        cls, held, note = entry
        if cls == "generated":
            cls, held, note = classify_generated(item)
        rows.append({"id": nid, "where": item["where"], "text": item["text"], "class": cls, "held": held,
                     "note": note, "read_as": src})

# an id range a map wrote against the first reading, given in this reading's ids
_none = [s["id"] for s in NEW["design"] if s["where"].startswith("Traceability, row none")]
for r in rows:
    if "(D1008 to D1058)" in r["held"]:
        r["held"] = r["held"].replace("(D1008 to D1058)", f"({_none[0]} to {_none[-1]})")

# the four statements first held by reading the source, each now held by a probe run on the head, and U2's evidence
P13 = f"read-probes-13-at-{CODE80}.txt"
RUN = {
    "D003": f"traceability_none ({P13}): 13 of the traceability table's 25 rows read none, among them those whose "
            "design element opens with cited, names record, retarget and message",
    "D015": f"one_parser ({P13}): pyproject.toml's dependencies name markdown-it-py; commonmark imports markdown_it, no "
            "other module of the four operations imports a parser, and markdown_it alone is loaded after a run",
    "D024": f"no_network ({P13}): record-names --write, the check, --cited and retarget --write run with every socket "
            "connection refused and counted, 0 attempted; of a network package the modules import urllib.parse alone, "
            "which parses URL text",
    "D403": f"region_not_compared ({P13}): a frame generator's region in its writer's place and a bootstrap block, each "
            "holding text its writer would not write, give no breach and no note, while each file's other text is "
            "read; ScopeFindings.test_a_marker_opens_a_generated_region_only_in_its_writers_place_and_form",
}
U2_RUN = (f"core_values_absent ({P13}): no key or string value of the JSON output of the check, --cited, record-names "
          "and retarget names a core value, and the two modules' source names none")
for r in rows:
    if r["id"] in RUN:
        assert r["class"] == "probe" and r["held"].startswith("read:"), r
        r["held"] = RUN[r["id"]]
    elif r["held"].startswith("read: no report of the four operations carries a core value"):
        r["held"] = U2_RUN

unheld_tag = {}
for r in rows:
    if r["class"] == "unheld":
        tag = re.match(r"(U\d)", r["note"] or "")
        tag = tag.group(1) if tag else ("U2" if r["held"].startswith("as D232") else "?")
        unheld_tag[r["id"]] = tag
        r["note"] = r["note"] or tag

counts = {c: sum(1 for r in rows if r["class"] == c) for c in ("test", "probe", "nonclaim", "unheld")}
assert sum(counts.values()) == len(rows), counts
by_part = {p: {c: sum(1 for r in rows if r["class"] == c and r["id"][0] == p[0].upper()) for c in counts}
           for p in ("design", "product")}
cells = sum(1 for r in rows if r["note"] == "outcome-table cell")
reads = sum(1 for r in rows if r["class"] == "probe" and r["held"].startswith("read:"))
u3 = [r["id"] for r in rows if r["held"] == U3_HELD[0] or r["id"] == "D418"]
groups = {}
for i, t in unheld_tag.items():
    groups.setdefault(t, []).append(i)


def result(r):
    c = r["class"]
    if c == "test":
        return f"holds: the named test passes (whole suite on {CODE80}, 595 tests, OK; its code and tests equal the freeze's)"
    if c == "probe":
        if r["held"].startswith("read:"):
            return "holds by reading the source; not run"
        return f"holds: the probe's output agrees (run on {CODE80}, whose source equals the freeze's)"
    if c == "nonclaim":
        return "no behaviour of the code stated"
    return f"not held: {unheld_tag[r['id']]}, listed in OPEN_FOR_OWNER.md"


def cell(text, n=320):
    text = text.replace("|", "\\|")
    return text if len(text) <= n else text[:n] + "…"


out_md, out_json = Path(sys.argv[1]), Path(sys.argv[2])
lines = [
    "# The statement read of rc.23",
    "",
    "Every statement of the reference tooling design page "
    "(`build_tenants/common-design/reference-tooling.md`) and every sentence of PRODUCT_DEFINITION, Reference check "
    "(`build_tenants/common/standards/PRODUCT_DEFINITION.md`, from `### Reference check` to the next section), read "
    "against the code at the freeze. A statement is a prose sentence, a list item's sentence, a quoted message, or "
    "a table cell (a totality cell split at its semicolons); D numbers the design page's, P the standard's, in page "
    "order. Each is held by a test method of `tests/test_reference_scope.py` or `tests/test_reference_binding.py`, "
    "by a probe run on the source (`rc.23-work/read/probes/`, outputs listed below), or by reading the source where "
    "the row says so; or it states no behaviour of the code (status, lineage, history, a lead-in, a case a test "
    "builds); or it is not held.",
    "",
    f"Counts: {len(rows)} statements ({len(NEW['design'])} of the design page, {len(NEW['standard'])} of the "
    f"standard). Held by a test: {counts['test']}, of which {cells} are cells of the outcome table that "
    f"`ScopeTable.test_each_row_on_real_files` asserts one by one. Held by a probe: {counts['probe']}, each run; "
    f"{reads} are held by reading the source alone. No behaviour of the code stated: {counts['nonclaim']}. Not held: "
    f"{counts['unheld']}. The four sum to the total.",
    "",
    "By page: " + "; ".join(f"{name}: " + ", ".join(f"{c} {n}" for c, n in by_part[k].items())
                            for k, name in (("design", "the design page"), ("product", "the standard"))) + ".",
    "",
    "Not held, each listed in `OPEN_FOR_OWNER.md` with its size: "
    + "; ".join(f"{t}: {', '.join(sorted(v))}" for t, v in sorted(groups.items())) + ".",
    "",
    f"Repaired in this increment (U3), held now and unheld on rc.22's code and on item 1's code: {', '.join(u3)}. "
    f"D418 was also not held at 9e66fb739 for a section moved within its folder; outcome row 80 repairs it.",
    "",
    "Probe outputs: `read-probes-1.txt` to `read-probes-8b.txt` on the source at item 1's code (93219a4f7); "
    "`read-probes-9-at-9e66fb739.txt`, the U3 and U4 cases again on the repaired source; "
    "`read-probes-10-at-d542cd17b.txt`, every case again on the source of the release tools commit: each output "
    "equals its first run but `own_link_to_old_page`, which U3's repair changes, and a timing; "
    "`read-probes-11-same-folder.txt`, the same-folder case on that source, where U3's rule was not held; "
    f"`read-probes-12-at-{CODE80}.txt`, every case and the same-folder case again on the source of the row 80 code "
    "commit, which equals the freeze's: each of the fifteen cases equals `read-probes-10`'s but a timing, and the "
    "same-folder case now names the page the section went to for the carried sub-heading; "
    f"`{P13}`, five probes on the same source for the four statements first held by reading the source alone "
    "(D003, D015, D024, D403) and for U2's evidence from the operations' own output; "
    "`rules-reached.json`, the "
    "Move items rules the two modules' 351 tests reach; `names-probe.json`, every test and code name the page "
    "names. Statement texts longer than 320 characters are cut with an ellipsis; `where` gives each one's line. "
    "\"Read as\" in the Note column gives the statement's id in the first reading (`skeleton.json`, the page at "
    "68d28c439), whose mapping it keeps; an id there can name another statement here, the rows added since standing "
    "between.",
    "",
    "| Id | Statement | Where | Held by | Result | Note |",
    "|---|---|---|---|---|---|",
]
for r in rows:
    lines.append(f"| {r['id']} | {cell(r['text'])} | {cell(r['where'], 200)} | {cell(r['held'], 400) or '—'} | "
                 f"{result(r)} | {cell((r['note'] + ('; read as ' + r['read_as'] if r['read_as'] else '')).strip('; '), 400) or '—'} |")
out_md.parent.mkdir(parents=True, exist_ok=True)
out_md.write_text("\n".join(lines) + "\n", encoding="utf-8")
out_json.write_text(json.dumps({"counts": counts, "outcome_table_cells": cells, "probe_by_reading": reads,
                                "unheld": groups, "repaired_u3": u3, "by_page": by_part, "rows": rows},
                               indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
print(json.dumps({"total": len(rows), **counts, "outcome_table_cells": cells, "probe_by_reading": reads,
                  "unheld": {k: len(v) for k, v in groups.items()}, "u3": u3, "by_page": by_part}))

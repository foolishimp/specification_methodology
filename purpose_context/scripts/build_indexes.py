#!/usr/bin/env python3
"""Build the purpose indexes whose authored rules name their grounds by member and heading.

An authored index source is `authoring/<index id>/`: `PURPOSE.json`,
`RULES.json` and the generated `GROUNDS.lock.json`. A rule names each ground
(see grounds.py) and may list `quotes`, source sentences it carries verbatim.
No authored file holds a line, a digest or a release.

At build the tool resolves every ground in the selected method source, checks
each quote against the text of the rule's resolved grounds, and compares the
SHA-256 of each ground's text with the lock. A rule whose ground texts all
equal the lock stands; lines moved by an edit elsewhere change nothing. A
rule with a changed ground text is marked for review: the build refuses
until the author re-enters that rule and accepts it (`--accept RULE`), which
writes its new ground digests to the lock. A missing or ambiguous ground,
a quote not in its grounds, or an authored position refuses.

The generated index carries the resolved line intervals the unchanged core
validates and renders; `GROUNDS.json` beside it records each ground's name,
extent and digest. The release lives only in the selected method binding:
the index ID, its corpus and its purpose name no release.

usage:
  build_indexes.py (--method-root DIR --method-manifest-sha256 SHA |
                    --development-root DIR --development-uri URI
                    --predecessor-uri URI --predecessor-manifest-sha256 SHA)
                   [--index ID ...] [--predecessor-index ID]
                   [--check | --output DIR [--accept RULE ...]]

Each built index is written to DIR/<index id>/, which must be new.
"""
from __future__ import annotations

import argparse
import copy
import json
from pathlib import Path
import re
import shutil
import sys

PRODUCT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PRODUCT / "skills/stdo-context/scripts"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import context_catalog as catalog  # noqa: E402
import context_core as core  # noqa: E402
import grounds as G  # noqa: E402

AUTHORING = PRODUCT / "authoring"
INDEXES = Path("skills/stdo-context/indexes")
INDEX_IDS = ("stdo-sdlc-workflow", "stdo-python-pure-refactor")
RULES_PROFILE = "purpose-context.authored-rules/1"
LOCK_PROFILE = "purpose-context.grounds-lock/1"
GROUNDS_PROFILE = "purpose-context.grounds/1"
AUTHORED_RULE_FIELDS = (core.RULE_FIELDS - {"source_refs"}) | {"grounds"}
_LINK = re.compile(r"\[((?:[^\[\]]|\[[^\]]*\])*)\]\([^)\s]*\)")


def encoded(value) -> bytes:
    return (json.dumps(value, indent=2, sort_keys=True, ensure_ascii=False) + "\n").encode()


def plain(text: str) -> str:
    """Link syntax removed and whitespace collapsed, as a reader quotes a sentence."""
    return " ".join(_LINK.sub(lambda m: m.group(1), text).split())


def authored(ident: str) -> dict:
    """The authored source of one index, refused when it carries a position or a digest."""
    directory = AUTHORING / ident
    rules = core.read_json(directory / "RULES.json")
    purpose = core.read_json(directory / "PURPOSE.json")
    core._object(rules, {"profile", "index_id", "subject_id", "description", "members", "family_guard",
                         "rules", "source_coverage", "unresolved"}, "authored rules")
    core.need(rules["profile"] == RULES_PROFILE and rules["index_id"] == ident, "authored rules profile or index differs")
    core.validate_purpose(purpose)
    core._guard(rules["family_guard"], "family guard")
    ids = [row["id"] for row in rules["members"]]
    for row in rules["members"]:
        core._object(row, {"id", "path"}, "closure member")
    core.need(len(set(ids)) == len(ids) and bool(ids), "closure members must be unique and nonempty")
    seen = set()
    for rule in rules["rules"]:
        core.need(isinstance(rule, dict) and set(rule) - {"quotes"} == AUTHORED_RULE_FIELDS,
                  "authored rule fields differ (a rule names grounds, never source_refs): " + str(rule.get("id")))
        core.need(rule["id"] not in seen, "duplicate authored rule: " + rule["id"])
        seen.add(rule["id"])
        core.need(isinstance(rule["grounds"], list) and bool(rule["grounds"]), "rule needs a named ground: " + rule["id"])
        for ground in rule["grounds"]:
            G.check_name(ground, set(ids))
        core.need(len({json.dumps(g, sort_keys=True) for g in rule["grounds"]}) == len(rule["grounds"]),
                  "duplicate ground: " + rule["id"])
        if "quotes" in rule:
            core._strings(rule["quotes"], "rule.quotes")
    for row in rules["source_coverage"]:
        core._object(row, {"source_id", "status", "reason"}, "authored source coverage")
    core.need([row["source_id"] for row in rules["source_coverage"]] == ids, "source coverage must follow the closure")
    for row in rules["unresolved"]:
        core._object(row, {"text", "material"}, "authored unresolved")
    lock_path = directory / "GROUNDS.lock.json"
    lock = core.read_json(lock_path) if lock_path.exists() else None
    if lock is not None:
        core._object(lock, {"profile", "index_id", "standing", "rules"}, "grounds lock")
        core.need(lock["profile"] == LOCK_PROFILE and lock["index_id"] == ident, "grounds lock profile or index differs")
    return {"ident": ident, "rules": rules, "purpose": purpose, "lock": lock, "lock_path": lock_path}


def method_source(args, ident: str, members: list[dict], output: Path | None) -> dict:
    """The selected method root and binding: an installed cut, or a development snapshot of the closure."""
    if args.method_root:
        root = args.method_root.absolute()
        raw = catalog.local_file(root, "manifest.json").read_bytes()
        core.need(core.raw_digest(raw) == args.method_manifest_sha256, "actual method manifest differs from the selected digest")
        native = json.loads(raw)
        core.need(native.get("kind") == "stdo.installed-release-manifest", "not an installed method release manifest")
        method = {"uri": "stdo://releases/" + native["release"]["cut"] + "/", "manifest_sha256": args.method_manifest_sha256}
        return {"root": root, "method": method, "kind": "installed-method-root"}
    source = args.development_root.absolute() / "standards"
    root = (output / ident / "source") if output else None
    rows = []
    for row in members:
        name = row["path"].removeprefix("standards/")
        body = catalog.local_file(source, name).read_bytes()
        rows.append({"path": name, "sha256": core.raw_digest(body), "body": body})
    candidate = {"profile": "purpose-context.development-method-manifest/1", "method_uri": args.development_uri,
                 "standing": "development-source; unpublished; unqualified",
                 "predecessor": {"uri": args.predecessor_uri, "manifest_sha256": args.predecessor_manifest_sha256},
                 "standards": {"installed_root": "standards", "members": [{"path": r["path"], "sha256": r["sha256"]} for r in rows]}}
    method = {"uri": args.development_uri, "manifest_sha256": core.raw_digest(encoded(candidate))}
    files = {Path("standards") / r["path"]: r["body"] for r in rows}
    files[Path("manifest.json")] = encoded(candidate)
    return {"root": root, "source": source, "method": method, "kind": "development-method-root", "snapshot": files}


def resolve(source: dict, spec: dict) -> dict:
    """Every rule's grounds resolved in the selected texts; refusals collected, never guessed."""
    paths = {row["id"]: row["path"] for row in spec["rules"]["members"]}
    texts = {}
    for ident, path in paths.items():
        if source["kind"] == "installed-method-root":
            texts[ident] = catalog.local_file(source["root"], path).read_bytes().decode("utf-8")
        else:
            texts[ident] = source["snapshot"][Path(path)].decode("utf-8")
    resolved, refusals = {}, []
    for rule in spec["rules"]["rules"]:
        rows = []
        for ground in rule["grounds"]:
            try:
                found = G.resolve(texts[ground["source"]], ground)
            except G.Refusal as error:
                refusals.append({"rule": rule["id"], "ground": G.name_of(ground), "reason": str(error)})
                continue
            rows.append({**ground, "start_line": found["start_line"], "end_line": found["end_line"],
                         "sha256": found["sha256"], "text": found["text"]})
        resolved[rule["id"]] = rows
        if "quotes" in rule and len(rows) == len(rule["grounds"]):
            body = plain("".join(row["text"] for row in rows))
            for quote in rule["quotes"]:
                if plain(quote) not in body:
                    refusals.append({"rule": rule["id"], "ground": "quote", "reason": "quotation is not in the rule's grounds: " + quote[:80]})
    return {"rules": resolved, "refusals": refusals, "texts": texts}


def lock_rows(rows: list[dict]) -> list[dict]:
    return [{k: v for k, v in row.items() if k not in {"start_line", "end_line", "text"}} for row in rows]


def standing(spec: dict, found: dict) -> dict:
    """Per rule: stands when every named ground's text digest equals the lock; otherwise marked for review."""
    locked = (spec["lock"] or {}).get("rules", {})
    marked = {}
    for rule in spec["rules"]["rules"]:
        rows = found["rules"].get(rule["id"], [])
        if len(rows) != len(rule["grounds"]):
            continue
        now = lock_rows(rows)
        before = locked.get(rule["id"])
        if before == now:
            continue
        old = {json.dumps({k: v for k, v in row.items() if k != "sha256"}, sort_keys=True): row["sha256"] for row in before or []}
        marked[rule["id"]] = [G.name_of(row) for row in now
                              if old.get(json.dumps({k: v for k, v in row.items() if k != "sha256"}, sort_keys=True)) != row["sha256"]] or ["ground set changed"]
    stale = sorted(set(locked) - {rule["id"] for rule in spec["rules"]["rules"]})
    return {"marked": marked, "removed": stale}


def index_value(spec: dict, found: dict, source: dict, out_root: Path) -> tuple[dict, dict, dict, dict]:
    rules_doc = spec["rules"]
    sources = {"profile": "purpose-context.sources/1", "subject_id": rules_doc["subject_id"], "method": source["method"],
               "source_root_kind": source["kind"], "method_manifest_path": "manifest.json",
               "files": [{"id": row["id"], "path": row["path"],
                          "sha256": core.raw_digest(found["texts"][row["id"]].encode("utf-8"))} for row in rules_doc["members"]]}
    root = out_root if source["kind"] == "development-method-root" else source["root"]
    manifest = catalog.source_binding({"sources": sources}, root, source["method"])
    view = core.corpus_view(manifest)
    purpose = spec["purpose"]
    rules = []
    for rule in rules_doc["rules"]:
        value = {k: copy.deepcopy(v) for k, v in rule.items() if k not in {"grounds", "quotes"}}
        refs = []
        for row in found["rules"][rule["id"]]:
            ref = {"source_id": row["source"], "start_line": row["start_line"], "end_line": row["end_line"]}
            if ref not in refs:
                refs.append(ref)
        value["source_refs"] = refs
        rules.append(value)
    coverage = []
    for row in rules_doc["source_coverage"]:
        ids = [rule["id"] for rule in rules if any(ref["source_id"] == row["source_id"] for ref in rule["source_refs"])]
        coverage.append({"source_id": row["source_id"], "status": row["status"], "rule_ids": ids, "reason": row["reason"]})
    index = {"profile": core.INDEX_PROFILE, "purpose_id": purpose["id"], "purpose_sha256": core.digest(purpose),
             "corpus_sha256": view["corpus_sha256"], "input_view_sha256": view["view_sha256"], "rules": rules,
             "source_coverage": coverage,
             "unresolved": [{"text": row["text"], "material": row["material"], "source_refs": []} for row in rules_doc["unresolved"]]}
    checked = core.validate_index(index, manifest, purpose, view)
    return index, sources, view, checked


def build_one(args, ident: str, output: Path | None) -> dict:
    spec = authored(ident)
    source = method_source(args, ident, spec["rules"]["members"], output)
    found = resolve(source, spec)
    state = standing(spec, found)
    own = {rule["id"] for rule in spec["rules"]["rules"]}
    accepted = sorted(set(args.accept or []) & set(state["marked"]))
    unknown = sorted((set(args.accept or []) & own) - set(state["marked"]))
    report = {"index_id": ident, "method": source["method"], "rules": len(spec["rules"]["rules"]),
              "grounds": sum(len(r["grounds"]) for r in spec["rules"]["rules"]),
              "refusals": found["refusals"], "marked_for_review": state["marked"], "lock_entries_without_rule": state["removed"],
              "accepted": accepted}
    if unknown:
        report["refusals"] = report["refusals"] + [{"rule": r, "ground": "accept", "reason": "rule is not marked for review"} for r in unknown]
    if output is None or report["refusals"] or state["removed"] or set(state["marked"]) - set(accepted):
        report["status"] = ("refused" if report["refusals"] or state["removed"] else
                            "review" if state["marked"] and set(state["marked"]) - set(accepted) else "current")
        return report
    if source["kind"] == "development-method-root":
        for relative, body in source["snapshot"].items():
            target = output / ident / "source" / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(body)
    index, sources, view, checked = index_value(spec, found, source, output / ident / "source")
    grounds_record = {"profile": GROUNDS_PROFILE, "index_id": ident, "method": source["method"],
                      "standing": "Generated record of each rule's named grounds, their resolved extents and text digests; regenerated at every build.",
                      "rules": {rule_id: [{k: v for k, v in row.items() if k != "text"} for row in rows]
                                for rule_id, rows in found["rules"].items()}}
    relative = INDEXES / ident
    inputs = [f"authoring/{ident}/RULES.json", f"authoring/{ident}/PURPOSE.json", f"authoring/{ident}/GROUNDS.lock.json",
              "scripts/build_indexes.py", "scripts/grounds.py"]
    if accepted:
        lock = spec["lock"] or {"profile": LOCK_PROFILE, "index_id": ident,
                                "standing": "Generated: the ground text digests at each rule's last review. Written only by an accepted re-entry.",
                                "rules": {}}
        for rule_id in accepted:
            lock["rules"][rule_id] = lock_rows(found["rules"][rule_id])
        lock["rules"] = dict(sorted(lock["rules"].items()))
        spec["lock_path"].write_bytes(encoded(lock))
    values = {"INDEX.json": index, "PURPOSE.json": spec["purpose"], "SOURCES.json": sources, "GROUNDS.json": grounds_record}
    if args.predecessor_index:
        previous = core.read_json(PRODUCT / INDEXES / args.predecessor_index / "INDEX.json")
        old = {rule["id"]: rule for rule in previous["rules"]}
        values["SOURCE-DELTA.json"] = {
            "profile": "purpose-context.grounded-source-delta/1", "predecessor_index": args.predecessor_index,
            "rule_changes": [{"id": rule["id"], "changed_fields": sorted(k for k in rule if old.get(rule["id"], {}).get(k) != rule[k]),
                              "before_sha256": core.digest(old[rule["id"]]) if rule["id"] in old else None,
                              "after_sha256": core.digest(rule)} for rule in index["rules"]],
            "rules_added": sorted(set(r["id"] for r in index["rules"]) - set(old)),
            "rules_removed": sorted(set(old) - set(r["id"] for r in index["rules"])),
            "standing": "Generated impact record; no semantic judgment or transferred assessment."}
    provenance = {"profile": "purpose-context.grounded-provenance/1", "index_id": ident, "method": source["method"],
                  "construction_basis": core.read_json(PRODUCT / "stdo_purpose_context.json")["constitution"]["stdo"]["basis"],
                  "inputs": [{"path": name, "sha256": core.raw_digest((PRODUCT / name).read_bytes())} for name in inputs],
                  "generated": {name: core.raw_digest(encoded(value)) for name, value in values.items()},
                  "mechanical_validation": checked,
                  "semantic_coverage": "unassessed", "covered": False,
                  "limits": ["Ground digests decide a rule's standing for its author; any member edit still changes the corpus and index identity an exact assessment binds.",
                             "Constraint coverage does not prove task admission, implementation correctness or acceptance.",
                             "No implicit adoption, global installation or all-method compatibility is supplied."]}
    values["PROVENANCE.json"] = provenance
    for name, value in values.items():
        (output / ident).mkdir(parents=True, exist_ok=True)
        (output / ident / name).write_bytes(encoded(value))
    entry = {"id": ident, "description": spec["rules"]["description"], "subject_id": sources["subject_id"],
             "method": source["method"], "purpose_id": spec["purpose"]["id"], "purpose_sha256": core.digest(spec["purpose"]),
             "corpus_sha256": view["corpus_sha256"], "view_sha256": view["view_sha256"],
             "source_members": [{"id": row["id"], "sha256": row["sha256"]} for row in sources["files"]],
             "family_guard": spec["rules"]["family_guard"],
             "artifacts": {key: {"path": str(relative / name), "sha256": core.raw_digest((output / ident / name).read_bytes())}
                           for key, name in (("index", "INDEX.json"), ("purpose", "PURPOSE.json"),
                                             ("sources", "SOURCES.json"), ("provenance", "PROVENANCE.json"))},
             "standing": "Constraint index over the selected method source; external exact-query assessment required for covered standing."}
    (output / ident / "CATALOG-ENTRY.json").write_bytes(encoded(entry))
    report.update(status="built", index_sha256=checked["index_sha256"], corpus_sha256=checked["corpus_sha256"],
                  output=str(output / ident))
    return report


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--method-root", type=Path)
    parser.add_argument("--method-manifest-sha256")
    parser.add_argument("--development-root", type=Path)
    parser.add_argument("--development-uri")
    parser.add_argument("--predecessor-uri")
    parser.add_argument("--predecessor-manifest-sha256")
    parser.add_argument("--index", action="append", choices=INDEX_IDS)
    parser.add_argument("--predecessor-index")
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--check", action="store_true", help="report each rule's standing; write nothing")
    mode.add_argument("--output", type=Path, help="a new directory for the built index files")
    parser.add_argument("--accept", action="append", metavar="RULE", help="accept a re-entered rule's changed grounds into the lock")
    args = parser.parse_args(argv)
    try:
        installed = bool(args.method_root and args.method_manifest_sha256)
        development = bool(args.development_root and args.development_uri and args.predecessor_uri and args.predecessor_manifest_sha256)
        core.need(installed != development, "select exactly one method source: an installed cut or a development root")
        if development:
            core.need(args.development_uri.startswith("urn:stdo:development-source:") and args.predecessor_uri.startswith("stdo://releases/"),
                      "development source needs a development URI and an exact predecessor release")
            core._sha(args.predecessor_manifest_sha256, "predecessor manifest")
        core.need(not args.accept or args.output is not None, "--accept needs --output")
        output = None
        if args.output is not None:
            output = args.output.absolute()
            for ident in args.index or INDEX_IDS:
                core.need(not (output / ident).exists(), "an index's output directory must be new: " + str(output / ident))
            output.mkdir(parents=True, exist_ok=True)
        selected = args.index or INDEX_IDS
        known = {rule["id"] for ident in selected for rule in authored(ident)["rules"]["rules"]}
        core.need(set(args.accept or []) <= known, "--accept names no rule of a selected index")
        reports = [build_one(args, ident, output) for ident in selected]
    except (core.Refusal, G.Refusal, OSError, ValueError, KeyError) as error:
        print(json.dumps({"status": "refused", "reason": str(error)}), file=sys.stderr)
        return 2
    print(json.dumps(reports, indent=2, ensure_ascii=False))
    if any(r["status"] == "refused" for r in reports):
        return 2
    return 1 if any(r["status"] == "review" for r in reports) else 0


if __name__ == "__main__":
    raise SystemExit(main())

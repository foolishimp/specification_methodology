#!/usr/bin/env python3
"""A scoped claim: what one exact query's answer rests on in one grounded index.

A whole-index assessment binds the index, corpus and query digests, so an
edit to any closure member replaces it. A scoped claim binds instead:

- the authored index ID, the closure's member IDs and paths, the purpose
  digest and the exact query;
- the selection: the rules the core selects for the query, in order, and its
  gaps;
- each selected rule's content without `source_refs` and the text digest of
  each of its grounds by name;
- for each covered member, the digest of its ungrounded remainder: its
  non-blank lines, in order and without line numbers, that lie in no ground
  of any rule of the index.

The covered members default to the members holding a selected rule's ground.
The claim is complete only when it covers every closure member; otherwise it
shows nothing about text outside its grounds in a member it does not cover.
It carries no judgment: an external judgment binds it by its digest, and a
delivery's `covered` still reads only a whole-index assessment.

`bind` and `verify` run the build's check on the selected method source. A
rule marked for review makes the claim pending re-entry. Otherwise the index
is built into a temporary directory; `verify` recomputes the claim with its
own query and covered members and reports `stands` when every bound value is
unchanged, or `void` with each changed rule, ground, covered member or the
selection named. A claim whose rules differ from its selection, a selected
rule without its evidence or evidence of a rule it does not select, is not a
scoped claim: `verify` refuses it, naming each such rule.

usage:
  scoped_claim.py bind METHOD-SOURCE --index ID --query FILE [--member ID ...] --out FILE
  scoped_claim.py verify METHOD-SOURCE --claim FILE

METHOD-SOURCE is build_indexes.py's: --method-root DIR --method-manifest-sha256 SHA,
or --development-root DIR --development-uri URI --predecessor-uri URI
--predecessor-manifest-sha256 SHA. Exit 0: bound or standing; 1: pending
re-entry or void; 2: refused.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import sys
import tempfile

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_indexes as build  # noqa: E402
import grounds as G  # noqa: E402

core = build.core
catalog = build.catalog
PROFILE = "purpose-context.scoped-claim/1"
LIMITS = ["Complete only when the covered members are every closure member; text outside the grounds of an uncovered member is not bound.",
          "A subject for an external judgment, not a judgment; it neither replaces nor converts a whole-index assessment.",
          "Unselected rules' grounds are not bound: an edit there marks its own rule for the author's re-entry and leaves this claim standing once accepted."]


def remainder(text: str, extents: list[tuple[int, int]]) -> list[str]:
    """The member's non-blank lines, in order, outside every ground extent (lines numbered from 1, inclusive)."""
    inside = {n for start, end in extents for n in range(start, end + 1)}
    return [line.rstrip("\r\n") for n, line in enumerate(G.lines_of(text), 1) if n not in inside and line.strip()]


def subject(index_dir: Path, root: Path, query: dict, members: list[str] | None = None) -> dict:
    """The scoped claim one built index gives for one query and its covered members."""
    index, purpose, sources, grounds = (core.read_json(index_dir / name)
                                        for name in ("INDEX.json", "PURPOSE.json", "SOURCES.json", "GROUNDS.json"))
    manifest = catalog.source_binding({"sources": sources}, root, sources["method"])
    payload = core.compile_context(index, query, manifest, purpose)["payload"]
    selected = [item["rule"]["id"] for item in payload["selected"]]
    rules = {rule["id"]: rule for rule in index["rules"]}
    ids = [row["id"] for row in sources["files"]]
    held = {row["source"] for ident in selected for row in grounds["rules"][ident]}
    covered = [ident for ident in ids if ident in held] if members is None else list(members)
    core.need(bool(covered) and len(set(covered)) == len(covered) and set(covered) <= set(ids),
              "covered members must be distinct closure members: " + ", ".join(sorted(set(covered) - set(ids))))
    extents: dict[str, list[tuple[int, int]]] = {}
    for rows in grounds["rules"].values():
        for row in rows:
            extents.setdefault(row["source"], []).append((row["start_line"], row["end_line"]))
    paths = {row["id"]: row["path"] for row in sources["files"]}
    texts = {ident: catalog.local_file(root, paths[ident]).read_bytes().decode("utf-8") for ident in covered}
    return {"profile": PROFILE, "index_id": grounds["index_id"],
            "closure": [{"id": row["id"], "path": row["path"]} for row in sources["files"]],
            "purpose_sha256": core.digest(purpose), "query": query, "query_sha256": core.digest(query),
            "selection": {"selected": selected, "gaps": payload["gaps"]},
            "rules": {ident: {"content_sha256": core.digest({k: v for k, v in rules[ident].items() if k != "source_refs"}),
                              "grounds": {G.name_of(row): row["sha256"] for row in grounds["rules"][ident]}}
                      for ident in selected},
            "covered_members": covered,
            "remainders": {ident: core.digest(remainder(texts[ident], extents.get(ident, []))) for ident in covered},
            "complete": set(covered) == set(ids), "limits": LIMITS}


def compare(claim: dict, now: dict) -> list[dict]:
    """Every bound value of the claim that differs in the current subject, named."""
    changes = [{"what": field} for field in ("index_id", "closure", "purpose_sha256") if claim[field] != now[field]]
    if claim["selection"] != now["selection"]:
        changes.append({"what": "selection",
                        "added": [r for r in now["selection"]["selected"] if r not in claim["selection"]["selected"]],
                        "removed": [r for r in claim["selection"]["selected"] if r not in now["selection"]["selected"]],
                        "gaps_changed": claim["selection"]["gaps"] != now["selection"]["gaps"]})
    for ident, before in claim["rules"].items():
        after = now["rules"].get(ident)
        if after is None:
            continue
        if before["content_sha256"] != after["content_sha256"]:
            changes.append({"what": "rule", "rule": ident})
        for name in sorted(set(before["grounds"]) | set(after["grounds"])):
            if before["grounds"].get(name) != after["grounds"].get(name):
                changes.append({"what": "ground", "rule": ident, "ground": name})
    for ident in claim["covered_members"]:
        if claim["remainders"][ident] != now["remainders"][ident]:
            changes.append({"what": "remainder", "member": ident})
    return changes


def checked_claim(claim: dict) -> dict:
    core._object(claim, {"profile", "index_id", "closure", "purpose_sha256", "query", "query_sha256", "selection",
                         "rules", "covered_members", "remainders", "complete", "limits"}, "scoped claim")
    core.need(claim["profile"] == PROFILE, "not a scoped claim")
    core.need(core.digest(claim["query"]) == claim["query_sha256"], "scoped claim query differs from its digest")
    core.need(set(claim["remainders"]) == set(claim["covered_members"]), "scoped claim remainders differ from its covered members")
    # Every rule the claim selects has its evidence in the record, and no other rule does (PC-G06).
    core.need(isinstance(claim["selection"], dict) and isinstance(claim["selection"].get("selected"), list)
              and isinstance(claim["rules"], dict), "scoped claim selection or rules are malformed")
    selected = claim["selection"]["selected"]
    missing = [ident for ident in selected if ident not in claim["rules"]]
    core.need(not missing, "scoped claim lacks the evidence of rules it selects: " + ", ".join(missing))
    extra = [ident for ident in claim["rules"] if ident not in selected]
    core.need(not extra, "scoped claim holds the evidence of rules it does not select: " + ", ".join(extra))
    return claim


def current(args: argparse.Namespace, ident: str, work: Path) -> tuple[dict, tuple[Path, Path] | None]:
    """The build's check of the current source; when it stands, the index built into `work`."""
    options = argparse.Namespace(**{**vars(args), "accept": None, "predecessor_index": None})
    report = build.build_one(options, ident, None)
    if report["status"] != "current":
        return report, None
    report = build.build_one(options, ident, work)
    core.need(report["status"] == "built", "index build did not complete: " + report["status"])
    root = work / ident / "source" if args.development_root else args.method_root.absolute()
    return report, (work / ident, root)


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("command", choices=("bind", "verify"))
    parser.add_argument("--method-root", type=Path)
    parser.add_argument("--method-manifest-sha256")
    parser.add_argument("--development-root", type=Path)
    parser.add_argument("--development-uri")
    parser.add_argument("--predecessor-uri")
    parser.add_argument("--predecessor-manifest-sha256")
    parser.add_argument("--index", choices=build.INDEX_IDS)
    parser.add_argument("--query", type=Path)
    parser.add_argument("--member", action="append")
    parser.add_argument("--out", type=Path)
    parser.add_argument("--claim", type=Path)
    args = parser.parse_args(argv)
    try:
        installed = bool(args.method_root and args.method_manifest_sha256)
        development = bool(args.development_root and args.development_uri and args.predecessor_uri and args.predecessor_manifest_sha256)
        core.need(installed != development, "select exactly one method source: an installed cut or a development root")
        if args.command == "bind":
            core.need(bool(args.index and args.query and args.out) and args.claim is None, "bind needs --index, --query and --out")
            core.need(not args.out.exists(), "the claim file must be new: " + str(args.out))
            ident, query, members = args.index, core.read_json(args.query), args.member
        else:
            core.need(args.claim is not None and not (args.index or args.query or args.member or args.out),
                      "verify needs --claim only")
            claim = checked_claim(core.read_json(args.claim))
            ident, query, members = claim["index_id"], claim["query"], claim["covered_members"]
            core.need(ident in build.INDEX_IDS, "scoped claim names no grounded index: " + str(ident))
        with tempfile.TemporaryDirectory(prefix="scoped-claim-") as temporary:
            report, built = current(args, ident, Path(temporary))
            if built is None:
                result = {"status": "refused" if report["status"] == "refused" else "pending re-entry", "index_id": ident,
                          "marked_for_review": report["marked_for_review"], "refusals": report["refusals"]}
            else:
                now = subject(*built, query, members)
                if args.command == "bind":
                    args.out.write_bytes(build.encoded(now))
                    result = {"status": "bound", "index_id": ident, "claim": str(args.out), "claim_sha256": core.digest(now),
                              "covered_members": now["covered_members"], "complete": now["complete"]}
                else:
                    changes = compare(claim, now)
                    result = {"status": "void" if changes else "stands", "index_id": ident,
                              "claim_sha256": core.digest(claim), "changes": changes, "complete": now["complete"]}
    except (core.Refusal, G.Refusal, OSError, ValueError, KeyError) as error:
        print(json.dumps({"status": "refused", "reason": str(error)}), file=sys.stderr)
        return 2
    print(json.dumps(result, indent=2, ensure_ascii=False))
    return {"bound": 0, "stands": 0, "refused": 2}.get(result["status"], 1)


if __name__ == "__main__":
    raise SystemExit(main())

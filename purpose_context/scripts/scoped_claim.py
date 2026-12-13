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

The covered members default to the members holding a selected rule's ground,
and `--all-members` covers every closure member. The claim is complete only
when it covers every closure member; otherwise it shows nothing about text
outside its grounds in a member it does not cover. It carries no judgment: an
external judgment binds it by its digest, and delivery reads that judgment
only while the claim stands against the delivered index, recording whether
it is complete (PC-G10). The claim's values are computed by the runtime core
(`context_core.scoped_subject`), the one owner delivery also uses.

`bind` and `verify` run the build's check on the selected method source. A
rule marked for review makes the claim pending re-entry. Otherwise the index
is built into a temporary directory; `verify` recomputes the claim with its
own query and covered members and reports `stands` when every bound value is
unchanged, or `void` with each changed rule, ground, covered member or the
selection named. A claim whose rules differ from its selection, a selected
rule without its evidence or evidence of a rule it does not select, is not a
scoped claim: `verify` refuses it, naming each such rule.

usage:
  scoped_claim.py bind METHOD-SOURCE --index ID --query FILE [--member ID ... | --all-members] --out FILE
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
PROFILE = core.SCOPED_CLAIM_PROFILE
LIMITS = core.SCOPED_CLAIM_LIMITS
remainder = core.ungrounded_remainder
compare = core.scoped_changes
checked_claim = core.checked_scoped_claim


def subject(index_dir: Path, root: Path, query: dict, members: list[str] | None = None) -> dict:
    """The scoped claim one built index gives for one query and its covered members."""
    index, purpose, sources, grounds = (core.read_json(index_dir / name)
                                        for name in ("INDEX.json", "PURPOSE.json", "SOURCES.json", "GROUNDS.json"))
    manifest = catalog.source_binding({"sources": sources}, root, sources["method"])
    payload = core.compile_context(index, query, manifest, purpose)["payload"]
    selected = [item["rule"]["id"] for item in payload["selected"]]
    texts = {row["id"]: catalog.local_file(root, row["path"]).read_bytes().decode("utf-8") for row in sources["files"]}
    return core.scoped_subject(index, grounds, sources["files"], texts, purpose, query, selected, payload["gaps"], members)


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
    parser.add_argument("--all-members", action="store_true", help="cover every closure member, so the claim is complete")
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
            core.need(not (args.member and args.all_members), "give --member or --all-members, not both")
            ident, query, members = args.index, core.read_json(args.query), args.member
        else:
            core.need(args.claim is not None and not (args.index or args.query or args.member or args.all_members or args.out),
                      "verify needs --claim only")
            claim = checked_claim(core.read_json(args.claim))
            ident, query, members = claim["index_id"], claim["query"], claim["covered_members"]
            core.need(ident in build.INDEX_IDS, "scoped claim names no grounded index: " + str(ident))
        with tempfile.TemporaryDirectory(prefix="scoped-claim-") as temporary:
            # The tool's own build directory is resolved: a host temporary root may lie under a
            # symlink (macOS /var -> /private/var). The selected method source is never resolved,
            # so a symlink in its path still refuses.
            report, built = current(args, ident, Path(temporary).resolve())
            if built is None:
                result = {"status": "refused" if report["status"] == "refused" else "pending re-entry", "index_id": ident,
                          "marked_for_review": report["marked_for_review"], "refusals": report["refusals"]}
            else:
                if args.command == "bind" and args.all_members:
                    members = [row["id"] for row in core.read_json(built[0] / "SOURCES.json")["files"]]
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

"""Command-line entrypoint for the STDO toolchain manager."""

from __future__ import annotations

import argparse
import json
import sys
import traceback
from pathlib import Path
from typing import Any

from . import __version__
from .constants import OFFICIAL_REPOSITORY
from .cohort_update import cohort_update
from .composition import verify_fleet_composition
from .errors import StdoError
from .git_source import GitSnapshot
from .manifest import build_manifest, manifest_sha256
from .reference_binding import (
    check_references,
    cited_by,
    exit_status,
    record_names,
    render_citations,
    render_names,
    render_text,
)
from .product_definition import (
    adopt_definition,
    basis_cut,
    definition_status,
    discover_definitions,
    install_bootstrap,
    load_binding,
    sync_definition,
)
from .retarget import exit_status as retarget_status
from .retarget import render as render_retarget
from .retarget import retarget
from .store import Store, default_store_path
from .util import canonical_json_bytes, sha256_bytes


def _print(value: Any) -> None:
    print(json.dumps(value, indent=2, sort_keys=True, default=str))


def _parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="stdo",
        description="Install, resolve, verify, and adopt immutable STDO releases",
        epilog=(
            "Documentation: an installed release's entry page is standards/README.md, and "
            "plugins/spec/references/GETTING_STARTED.md is its guide to installing and using it; "
            "`stdo resolve stdo://releases/<cut>/standards/README.md` prints where it is. "
            "standards/SPEC_METHOD.md, Citing and checking, states how a Product's pages cite places and "
            "what to run: before a rename or move, "
            "`stdo check-references --definition <definition> --cited <target>` lists the citers; after "
            "editing pages, `stdo record-names --definition <definition> --write`, then "
            "`stdo check-references --definition <definition>`."
        ),
    )
    parser.add_argument(
        "--store",
        type=Path,
        default=None,
        help=f"Shared installation store (default: {default_store_path()})",
    )
    parser.add_argument(
        "--version", action="version", version=f"%(prog)s {__version__}"
    )
    subparsers = parser.add_subparsers(dest="command", required=True)

    install = subparsers.add_parser("install", help="Install one immutable STDO release cut")
    install.add_argument("cut")
    install.add_argument("--repository", default=OFFICIAL_REPOSITORY)
    install.add_argument("--manifest-sha256")

    list_parser = subparsers.add_parser(
        "list", help="List installed immutable STDO cuts"
    )
    list_parser.set_defaults(command="list")

    resolve = subparsers.add_parser("resolve", help="Resolve an installed stdo URI")
    resolve.add_argument("uri")

    verify = subparsers.add_parser(
        "verify", help="Verify an installed immutable STDO cut"
    )
    verify.add_argument(
        "cut",
        help="the cut, such as v3.3.0, or its release URI stdo://releases/<cut>/",
    )
    verify.add_argument("--manifest-sha256")
    verify.add_argument(
        "--manifest",
        action="store_true",
        help="also print the installed manifest, each standards member's path and digest included",
    )

    manifest = subparsers.add_parser(
        "manifest",
        help="Construct the deterministic installed-release manifest for a cut",
    )
    manifest.add_argument("cut")
    manifest.add_argument("--repository", default=OFFICIAL_REPOSITORY)

    status = subparsers.add_parser("status", help="Report one Product Definition basis")
    status.add_argument("--definition", type=Path, required=True)
    status.add_argument("--verify", action="store_true")
    status.add_argument(
        "--members",
        action="store_true",
        help="with --verify, list each standards member's path and digest",
    )

    sync = subparsers.add_parser(
        "sync",
        help="Install and verify the exact basis selected by a Product Definition",
    )
    sync.add_argument("--definition", type=Path, required=True)
    sync.add_argument("--dry-run", action="store_true")

    adopt = subparsers.add_parser(
        "adopt",
        help="Resolve a Product Definition selector and adopt its exact immutable cut",
    )
    adopt.add_argument("--definition", type=Path, required=True)
    adopt_mode = adopt.add_mutually_exclusive_group()
    adopt_mode.add_argument("--dry-run", action="store_true")
    adopt_mode.add_argument(
        "--accept-plan-sha256",
        help="Digest emitted by a prior adoption dry-run",
    )

    cohort = subparsers.add_parser(
        "cohort-update", help="Plan or apply an explicitly selected complete consumer cohort"
    )
    cohort.add_argument("--definition", type=Path, required=True)
    cohort.add_argument("--selection", type=Path, required=True)
    cohort_mode = cohort.add_mutually_exclusive_group(required=True)
    cohort_mode.add_argument("--dry-run", action="store_true")
    cohort_mode.add_argument("--accept-plan-sha256")

    bootstrap = subparsers.add_parser(
        "bootstrap",
        help="Install or refresh stable STDO markers in declared agent files",
    )
    bootstrap.add_argument("--definition", type=Path, required=True)
    bootstrap_mode = bootstrap.add_mutually_exclusive_group()
    bootstrap_mode.add_argument("--dry-run", action="store_true")
    bootstrap_mode.add_argument(
        "--check", action="store_true",
        help="Read only. Exit 1 if any declared agent file needs its pinned block.",
    )

    check = subparsers.add_parser(
        "check-references",
        help="Report each copied release, digest or position in a Product's authored pages",
        description=(
            "Report each breach of the reference rule in a Product's authored pages, found in what the "
            "Product declares: a citation that resolves to nothing, an id declared twice, a numbered "
            "heading, and a link, field or alias to a numbered anchor. Apart from them it lists as notes, "
            "which never fail the check, what it reads in the text: a copied release or digest, a versioned "
            "name, a section number, a line or a position. How a page cites, and what "
            "to run before a rename and before close: standards/SPEC_METHOD.md, Citing and checking, in "
            "the basis the Product Definition binds."
        ),
    )
    check.add_argument("--definition", type=Path, required=True)
    check.add_argument(
        "--json", action="store_true", help="Print the machine-readable report"
    )
    check.add_argument(
        "--cited",
        metavar="TARGET",
        help="List what cites a heading or declared id (<path>#<anchor or heading>) or an id",
    )
    check.add_argument(
        "paths",
        nargs="*",
        type=Path,
        help="Check, or with --cited list the citers in, only the pages under these paths",
    )

    names = subparsers.add_parser(
        "record-names",
        help="Record the names a Product's pages hold, the history check-references judges renames by",
        description=(
            "Write the names record beside the Product Definition: every heading anchor, alias and id "
            "attribute of the Product's pages and every id they declare. A name the record lists that the "
            "pages no longer hold is kept, and check-references reports it, until an alias restores it or "
            "--drop names it. An id that leaves the record is withdrawn, never to be declared again; it "
            "exits 1 where a page declares a withdrawn id. Without --write it reports what it would write."
        ),
    )
    names.add_argument("--definition", type=Path, required=True)
    names.add_argument("--write", action="store_true", help="Write the record; without it, a dry run")
    names.add_argument(
        "--drop",
        action="append",
        default=[],
        metavar="NAME",
        help="Drop a name the pages no longer hold and nothing outside a record cites: <page>#<anchor>, <page> or an id",
    )
    names.add_argument(
        "--restore",
        action="append",
        default=[],
        metavar="ID",
        help="Take an id the record lists as withdrawn back into its ids, as for an id dropped by mistake",
    )
    names.add_argument(
        "--rebuild-without-withdrawn",
        action="store_true",
        help="Write over a names record that cannot be read, as a first record, forgetting every id it withdrew; "
        "restore the record from version control instead where an earlier one exists",
    )
    names.add_argument(
        "--receipt",
        action="append",
        default=[],
        metavar="PAGE",
        help="With --write, print the value retarget --from-record takes for this page, read at its place before "
        "the move by hand",
    )
    names.add_argument("--json", action="store_true", help="Print the machine-readable result")

    move = subparsers.add_parser(
        "retarget",
        help="Rewrite every citation of a moved page, section or id's heading to where it is now",
        description=(
            "Rewrite, after a move, every citation check-references reads of the old place: links, "
            "reference definitions, autolinks, the Product Definition's fields and the plain form's member "
            "name, a moved page's own relative links included. OLD is a page or a page#heading, as a path "
            "from the Product's root, or an id whose heading moved; NEW, the page or page#heading it moved "
            "to, keeps a page's fragments, and without it each citation goes to the one other page that "
            "holds its anchor now. Records, generated regions and other Products' trees are not written. "
            "It lists what it could not change and exits 1 while any remains. Without --write, a dry run. "
            "Conflicting targets or an unproved companion move hold the whole plan (exit 2). "
            "If a partial restore erased an uncommitted link edit and its target was deleted, the "
            "committed relationship can be restored instead. Inspect the listed rewrites."
        ),
    )
    move.add_argument("--definition", type=Path, required=True)
    move.add_argument("old", metavar="OLD", help="The old place: <page>, <page>#<anchor or heading words> or an id")
    move.add_argument("new", metavar="NEW", nargs="?", help="The new place: <page> or <page>#<anchor or heading words>")
    move.add_argument("--write", action="store_true", help="Rewrite the citations; without it, a dry run")
    move.add_argument(
        "--from-record",
        metavar="VALUE",
        help="Optional check against the old page's record-names --write --receipt value. "
        "A match cannot resolve conflicting targets",
    )
    move.add_argument("--json", action="store_true", help="Print the machine-readable result")

    fleet = subparsers.add_parser(
        "fleet", help="Operate on discovered Product Definitions"
    )
    fleet_subparsers = fleet.add_subparsers(dest="fleet_command", required=True)

    for name in ("status", "verify"):
        fleet_status = fleet_subparsers.add_parser(name)
        fleet_status.add_argument("--root", type=Path, required=True)
        if name == "verify":
            fleet_status.add_argument(
                "--resolver-root", type=Path,
                help="Explicit local acquisition boundary for declared composition dependencies; defaults to root directory or selected file's parent",
            )

    fleet_adopt = fleet_subparsers.add_parser("adopt")
    fleet_adopt.add_argument("--root", type=Path, required=True)
    fleet_adopt.add_argument("--all", action="store_true")
    fleet_adopt_mode = fleet_adopt.add_mutually_exclusive_group()
    fleet_adopt_mode.add_argument("--dry-run", action="store_true")
    fleet_adopt_mode.add_argument(
        "--accept-plan-sha256",
        help="Fleet-plan digest emitted by a prior fleet adoption dry-run",
    )

    fleet_sync = fleet_subparsers.add_parser("sync")
    fleet_sync.add_argument("--root", type=Path, required=True)
    fleet_sync.add_argument("--all", action="store_true")
    fleet_sync.add_argument("--dry-run", action="store_true")

    fleet_bootstrap = fleet_subparsers.add_parser("bootstrap")
    fleet_bootstrap.add_argument("--root", type=Path, required=True)
    fleet_bootstrap.add_argument("--all", action="store_true")
    fleet_bootstrap.add_argument("--dry-run", action="store_true")

    return parser


def _run_fleet(arguments: argparse.Namespace, store: Store) -> tuple[Any, int]:
    if arguments.fleet_command == "verify":
        report = verify_fleet_composition(arguments.root, store, resolver_root=arguments.resolver_root)
        return report, 0 if report["valid"] else 1
    fleet_root = arguments.root.resolve()
    authorized_root = fleet_root if fleet_root.is_dir() else fleet_root.parent
    definitions = discover_definitions(arguments.root)
    if not definitions:
        raise StdoError(
            f"No stdo_<label>.json definitions found under {arguments.root}"
        )
    identities: dict[str, Path] = {}
    for path in definitions:
        binding = load_binding(path)
        identity = binding.document.get("product", {}).get("definition_id")
        if not isinstance(identity, str) or not identity:
            raise StdoError(f"Product Definition has no definition identity: {path}")
        prior = identities.get(identity)
        if prior is not None:
            raise StdoError(
                f"Duplicate Product-Definition Identity {identity!r}: {prior} and {path}"
            )
        identities[identity] = path
    if arguments.fleet_command in {"adopt", "sync", "bootstrap"} and not arguments.all:
        raise StdoError("Fleet writes require explicit --all")

    if arguments.fleet_command in {"status", "verify"}:
        values = [
            definition_status(
                path,
                store,
                verify=arguments.fleet_command == "verify",
            )
            for path in definitions
        ]
        valid = all(value["valid"] for value in values)
        return {
            "root": str(fleet_root),
            "definitions": values,
        }, 0 if valid else 1

    if arguments.fleet_command == "bootstrap":
        plans = [
            install_bootstrap(
                path,
                store,
                dry_run=True,
                authorized_root=authorized_root,
            )
            for path in definitions
        ]
        if arguments.dry_run:
            return {"root": str(fleet_root), "plans": plans}, 0
        values = [
            install_bootstrap(
                path,
                store,
                dry_run=False,
                authorized_root=authorized_root,
            )
            for path in definitions
        ]
        return {
            "root": str(fleet_root),
            "plans": plans,
            "applied": values,
        }, 0

    if arguments.fleet_command == "sync":
        values = [
            sync_definition(path, store, dry_run=arguments.dry_run)
            for path in definitions
        ]
        return {"root": str(fleet_root), "definitions": values}, 0

    plans = [adopt_definition(path, store, dry_run=True) for path in definitions]
    fleet_acceptance = {
        "kind": "stdo.fleet-adoption-plan",
        "schema_version": 1,
        "root": str(fleet_root),
        "definitions": [
            {
                "definition": str(path.resolve().relative_to(authorized_root)),
                "definition_id": plan["definition_id"],
                "plan_sha256": plan["plan_sha256"],
            }
            for path, plan in zip(definitions, plans, strict=True)
        ],
    }
    fleet_plan_sha256 = sha256_bytes(canonical_json_bytes(fleet_acceptance))
    if arguments.dry_run:
        return {
            "root": str(fleet_root),
            "plan_sha256": fleet_plan_sha256,
            "plans": plans,
        }, 0
    if arguments.accept_plan_sha256 is None:
        raise StdoError(
            "Mutating fleet adoption requires --accept-plan-sha256 from a prior dry-run"
        )
    if arguments.accept_plan_sha256 != fleet_plan_sha256:
        raise StdoError(
            "Fleet adoption plan differs from the explicitly accepted plan "
            f"(accepted {arguments.accept_plan_sha256}, current {fleet_plan_sha256})"
        )
    applied = [
        adopt_definition(
            path,
            store,
            dry_run=False,
            accepted_plan_sha256=plan["plan_sha256"],
        )
        for path, plan in zip(definitions, plans, strict=True)
    ]
    return {
        "root": str(fleet_root),
        "accepted_plan_sha256": fleet_plan_sha256,
        "plans": plans,
        "applied": applied,
    }, 0


def run(arguments: argparse.Namespace) -> tuple[Any, int]:
    if arguments.command == "check-references":
        reader = Store(arguments.store)
        if arguments.cited is not None:
            listing = cited_by(arguments.definition, arguments.cited, store=reader, paths=arguments.paths)
            return listing, 2 if listing["invalid"] else 0
        report = check_references(arguments.definition, arguments.paths, store=reader)
        return report, exit_status(report)
    if arguments.command == "retarget":
        result = retarget(arguments.definition, arguments.old, arguments.new, arguments.write, store=Store(arguments.store),
                          from_record=arguments.from_record)
        return result, retarget_status(result)
    if arguments.command == "record-names":
        result = record_names(arguments.definition, arguments.write, arguments.drop, store=Store(arguments.store),
                              restore=arguments.restore, rebuild=arguments.rebuild_without_withdrawn,
                              receipts=arguments.receipt)
        return result, 1 if result["refused"] or result["reused"] else 0
    store = Store(arguments.store)
    if arguments.command == "install":
        installed = store.install(
            arguments.repository,
            arguments.cut,
            expected_manifest_sha256=arguments.manifest_sha256,
        )
        return {
            "cut": installed.cut,
            "uri": installed.uri,
            "path": str(installed.path),
            "manifest_sha256": installed.manifest_sha256,
            "status": installed.status,
            "release": installed.manifest["release"],
            "standards": {
                "member_count": installed.manifest["standards"]["member_count"],
                "member_set_sha256": installed.manifest["standards"][
                    "member_set_sha256"
                ],
            },
        }, 0
    if arguments.command == "list":
        return {"store": str(store.root), "releases": store.list_releases()}, 0
    if arguments.command == "resolve":
        return {"uri": arguments.uri, "path": str(store.resolve(arguments.uri))}, 0
    if arguments.command == "verify":
        cut = arguments.cut
        if cut.startswith("stdo:"):
            cut = basis_cut(cut)
        report = store.verify(
            cut,
            expected_manifest_sha256=arguments.manifest_sha256,
        )
        valid = report["valid"]
        if not arguments.manifest:
            # the summary: the cut's identity and validity, as install prints it
            manifest = report.pop("manifest", None) or {}
            standards = manifest.get("standards", {}) if isinstance(manifest, dict) else {}
            report["release"] = manifest.get("release") if isinstance(manifest, dict) else None
            report["standards"] = {
                "member_count": standards.get("member_count"),
                "member_set_sha256": standards.get("member_set_sha256"),
            }
        else:
            manifest = report.get("manifest") or {}
            report["release"] = manifest.get("release") if isinstance(manifest, dict) else None
        return report, 0 if valid else 1
    if arguments.command == "manifest":
        with GitSnapshot(arguments.repository, arguments.cut) as snapshot:
            manifest = build_manifest(snapshot)
        return {
            "manifest_sha256": manifest_sha256(manifest),
            "manifest": manifest,
        }, 0
    if arguments.command == "status":
        report = definition_status(
            arguments.definition, store, verify=arguments.verify, members=arguments.members
        )
        return report, 0 if report["valid"] else 1
    if arguments.command == "sync":
        return (
            sync_definition(
                arguments.definition,
                store,
                dry_run=arguments.dry_run,
            ),
            0,
        )
    if arguments.command == "adopt":
        return (
            adopt_definition(
                arguments.definition,
                store,
                dry_run=arguments.dry_run,
                accepted_plan_sha256=arguments.accept_plan_sha256,
            ),
            0,
        )
    if arguments.command == "cohort-update":
        report = cohort_update(
            arguments.definition, store, arguments.selection,
            dry_run=arguments.dry_run,
            accepted_plan_sha256=arguments.accept_plan_sha256,
        )
        return report, 0 if report["ready"] else 1
    if arguments.command == "bootstrap":
        report = install_bootstrap(
            arguments.definition, store, dry_run=arguments.dry_run or arguments.check,
        )
        if arguments.check:
            # Inspect the exact plan that apply would use. A pin alone says
            # nothing about the content of the declared files.
            targets = report["targets"]
            report["current"] = bool(targets) and all(
                target["action"] == "unchanged" for target in targets
            )
            return report, 0 if report["current"] else 1
        return report, 0
    if arguments.command == "fleet":
        return _run_fleet(arguments, store)
    raise StdoError(f"Unsupported command: {arguments.command}")


# The reference commands, whose exit 1 means a breach found: any error inside them is an invalid
# result, exit 2, never 1.
REFERENCE_COMMANDS = frozenset({"check-references", "retarget", "record-names"})


def main(argv: list[str] | None = None) -> None:
    parser = _parser()
    arguments = parser.parse_args(argv)
    try:
        result, exit_code = run(arguments)
        if arguments.command == "check-references" and not arguments.json:
            print(render_citations(result) if arguments.cited is not None else render_text(result))
        elif arguments.command == "record-names" and not arguments.json:
            print(render_names(result))
        elif arguments.command == "retarget" and not arguments.json:
            print(render_retarget(result))
        else:
            _print(result)
    except StdoError as exc:
        # a failed write lists what the command did: each file restored, left rewritten or not written
        _print({"error": str(exc), **getattr(exc, "listing", {})})
        exit_code = 2
    except Exception as exc:
        if arguments.command not in REFERENCE_COMMANDS:
            raise
        # an error that is not the manager's own is a defect of the manager: the result is
        # invalid, never a breach found, and the traceback goes to standard error for its report
        traceback.print_exc(file=sys.stderr)
        _print({"error": f"a defect of the manager, not of the Product, so nothing is judged: "
                         f"{type(exc).__name__}: {exc}; the traceback is on standard error"})
        exit_code = 2
    raise SystemExit(exit_code)


if __name__ == "__main__":
    main()

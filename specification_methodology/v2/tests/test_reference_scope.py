"""The scope of the reference tooling, as a test.

The reference tooling's design page (`v3/build_tenants/common-design/reference-tooling.md`)
states, in its outcome table, for each form a destination is written in and each kind of target,
what the four reference operations do: the check, `--cited`, `stdo retarget` and `stdo
record-names`. The rc.13 scope record's findings F1 to F13, and the design page's laws that had
no test, are reproduced here first (`ScopeFindings`). `ScopeTable` reads its rows from the design
page's table, the one source of it, runs each row on real files and compares each cell's outcome
with the row's. `ScopeProperties` holds the two invariants: every destination the parser yields
is classified exactly once, and every line of a page has one outcome across all readers; and a
rewrite changes only what it is asked to change.
"""

from __future__ import annotations

import contextlib
import contextvars
import errno
import importlib
import io
import itertools
import json
import os
import pkgutil
import re
import shlex
import shutil
import stat
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock
from urllib.parse import unquote, urlsplit

from stdo_toolchain import commonmark
from stdo_toolchain import page as page_model
from stdo_toolchain import reference_binding as rb
from stdo_toolchain import retarget as rt
from stdo_toolchain.errors import StdoError
from stdo_toolchain.reference_binding import check_references as check_as_found
from stdo_toolchain.reference_binding import cited_by, render_text
from stdo_toolchain.retarget import exit_status

from test_toolchain import run_git
# `record_names` and `retarget` with the receipt an author takes before each move by hand (T-013 package 1b; the
# note above `take_receipts` in test_reference_binding); the commands as found where a test gives the value itself
from test_reference_binding import (
    PNG,
    REQUIREMENTS,
    SOURCE,
    keep_names_current,
    product,
    receipt_of,
    record_adoption,
    record_names,
    record_names_as_found,
    repair_from,
    retarget,
    run_as_author,
    run_printed,
    carry_receipts,
    retarget_as_found,
    run_main_as_found,
    take_receipts,
    with_tenant,
    write,
)

RULE_PAGE = SOURCE / "standards/PRODUCT_DEFINITION.md"
# the reference tooling's design page, whose outcome table is the source of `ScopeTable`'s rows
DESIGN_PAGE = SOURCE.parent / "common-design/reference-tooling.md"

WATER = (
    "# Water\n\n## Pond water\n\nStill.\n\n## Search and replace with regular expressions\n\nFind.\n"
)


def report_of(definition: Path) -> dict:
    return check_as_found(definition)


def at(items: list[dict], path: str, line: int) -> list[dict]:
    return [item for item in items if item["path"] == path and item["line"] == line]


def breaches_at(report: dict, path: str) -> list[int]:
    return sorted(item["line"] for item in report["breaches"] if item["path"] == path)


def unresolved_at(report: dict, path: str) -> list[int]:
    return sorted(item["line"] for item in report.get("citations_unresolved", []) if item["path"] == path)


def unchecked_at(report: dict, path: str) -> list[int]:
    return sorted(item["line"] for item in report.get("destinations_not_checked", []) if item["path"] == path)


def listed(definition: Path, target: str) -> list[tuple[str, int]]:
    return [(item["path"], item["line"]) for item in cited_by(definition, target)["citations"]]


def resolving(definition: Path) -> set[tuple[str, int, str]]:
    """(path, line, text) of each citation the check reads that resolves, on every page it reads."""
    bound = rb.definition_surfaces(definition)
    pages = rb._read_pages(bound)
    targets = rb._Targets()
    member = rb._members(pages.labels, None, bound.root, bound)
    found = set()
    for path in pages.texts:
        if pages.place_of[path] in rb.SKIPPED_PLACES:
            continue
        citations, _ = rb._citations(bound, pages, path, None, member, targets)
        found |= {(rb._shown(path, bound.root), citation.line, citation.text) for citation in citations
                  if not citation.rooted and not citation.listed and targets.resolves(citation)}
    return found


def advice_at(report: dict, path: str, line: int) -> str:
    found = at(report["breaches"], path, line)
    if len(found) != 1:
        raise AssertionError(f"one breach at {path}:{line}, not {len(found)}: {render_text(report)}")
    return found[0]["instead"]


def run_named(definition: Path, advice: str, **substitutions: str) -> tuple[int, str]:
    """The command a message names, run as the message writes it (`run_printed`): no value, no retry; where it holds
    for want of a value, the message says so, and its printed line is then run with the value taken before the move
    (T-013 closing review, CR-2)."""
    command = repair_from(advice, **substitutions)
    return run_printed(advice, *command[:1], "--definition", str(definition), *command[3:])


class ScopeFindings(unittest.TestCase):
    """Findings F1 to F13 of the rc.13 scope record, each as its reproduction, and the two repairs
    that read a rewrite back before writing it."""

    maxDiff = None

    def setUp(self) -> None:
        self.temporary = tempfile.TemporaryDirectory()
        self.root = Path(self.temporary.name) / "product"
        self.root.mkdir()
        self.definition = product(self.root)
        record_adoption(self.definition)
        write(self.root / REQUIREMENTS / "water.md", WATER)

    def tearDown(self) -> None:
        self.temporary.cleanup()

    def page(self, name: str, text: str) -> str:
        write(self.root / REQUIREMENTS / name, text)
        return f"{REQUIREMENTS}/{name}"

    def test_f1_a_placeholder_is_a_whole_path_or_a_whole_fragment(self) -> None:
        """A placeholder is recognised only as the whole path or the whole fragment: a marker
        inside a heading's anchor, and a `{…}` in a query, are ordinary destinations."""
        page = self.page("p03.md", (
            "# P03\n\nSee [d](water.md#search-and-replace-with-regex).\n\n"
            "See [b](gone.md?team={team}).\n\n"
            "See [h](water.md#search-and-replace-with-regular-expressions).\n\n"
            "See [t](water.md#replace-with-term) and [u]({page}).\n"
        ))
        record_names(self.definition, write=True)
        report = report_of(self.definition)
        self.assertEqual(breaches_at(report, page), [3, 5], render_text(report))
        self.assertEqual(unresolved_at(report, page), [9, 9], render_text(report))
        self.assertEqual(listed(self.definition, f"{REQUIREMENTS}/water.md#search-and-replace-with-regular-expressions"),
                         [(page, 7)])
        self.assertEqual(listed(self.definition, f"{REQUIREMENTS}/water.md"), [(page, 3), (page, 7), (page, 9)])
        (self.root / REQUIREMENTS / "water.md").rename(self.root / REQUIREMENTS / "ponds.md")
        retarget(self.definition, f"{REQUIREMENTS}/water.md", f"{REQUIREMENTS}/ponds.md", write=True)
        text = (self.root / page).read_text()
        self.assertIn("[h](ponds.md#search-and-replace-with-regular-expressions)", text)
        self.assertIn("[t](ponds.md#replace-with-term)", text)

    def test_f2_a_fragment_opening_a_slash_is_checked_on_a_page(self) -> None:
        write(self.root / REQUIREMENTS / "report.html", '<html><body><p id="top">Top</p></body></html>\n')
        page = self.page("p05.md", (
            "# P05\n\nSee [a](water.md#/nothing).\n\nSee [b](#/nope).\n\nSee [c](report.html#/nope).\n"
        ))
        record_names(self.definition, write=True)
        report = report_of(self.definition)
        self.assertEqual(breaches_at(report, page), [3, 5, 7], render_text(report))

    def test_f3_retarget_rewrites_only_the_moved_texts_own_links(self) -> None:
        folder = self.root / REQUIREMENTS
        write(folder / "a/x.md", "# X\n\n## Tide windows\n\nSee [the notes](notes.txt).\n")
        write(folder / "a/notes.txt", "Notes.\n")
        write(folder / "a/glossary.md", "# Glossary\n\nTerms.\n")
        write(folder / "b/y.md", "# Y\n\nSee [the glossary](glossary.md).\n")
        write(folder / "c.md", "# C\n\nSee [tides](a/x.md#tide-windows).\n")
        record_names(self.definition, write=True)
        before = report_of(self.definition)
        self.assertEqual(breaches_at(before, f"{REQUIREMENTS}/b/y.md"), [3])
        write(folder / "a/x.md", "# X\n")
        write(folder / "b/y.md", "# Y\n\nSee [the glossary](glossary.md).\n\n## Tide windows\n\nSee [the notes](notes.txt).\n")
        record_names(self.definition, write=True)
        result = retarget(self.definition, f"{REQUIREMENTS}/a/x.md#tide-windows", write=True)
        self.assertEqual((folder / "b/y.md").read_text(),
                         "# Y\n\nSee [the glossary](glossary.md).\n\n## Tide windows\n\nSee [the notes](../a/notes.txt).\n",
                         rt.render(result))
        self.assertEqual((folder / "c.md").read_text(), "# C\n\nSee [tides](b/y.md#tide-windows).\n")
        keep_names_current(self.definition)
        after = report_of(self.definition)
        self.assertEqual([(item["path"], item["line"]) for item in after["breaches"]], [(f"{REQUIREMENTS}/b/y.md", 3)])

    def test_f3_a_moved_pages_dead_link_stays_dead_and_reported(self) -> None:
        """Ruling 5 as the Executive amended it (C1): a moved page's own relative link that was dead
        before the move is re-based like a live one, so it keeps naming the same missing target and
        stays reported; no link of the moved text comes to resolve to another page because the page
        moved. The printed-remedy law, stated against the state before the move, holds here:
        `lost.md`, a page the names record never listed, was dead before the move, resolves after
        the hand move only by an accident of it, to `b/lost.md`, and is dead again after the command
        the message names, as before the move."""
        folder = self.root / REQUIREMENTS
        write(folder / "a/x.md", "# X\n\nSee [the notes](notes.txt) and [the lost](lost.md).\n\nSee [the terms](terms.md).\n")
        write(folder / "a/notes.txt", "Notes.\n")
        write(folder / "a/terms.md", "# Terms\n\nWords.\n")
        write(folder / "b/lost.md", "# Lost\n\nFound here.\n")
        write(folder / "b/terms.md", "# Other terms\n\nOther words.\n")
        write(folder / "c.md", "# C\n\nSee [x](a/x.md).\n")
        record_names(self.definition, write=True)
        self.assertEqual(breaches_at(report_of(self.definition), f"{REQUIREMENTS}/a/x.md"), [3])
        (folder / "a/x.md").rename(folder / "b/x.md")
        self.assertIn((f"{REQUIREMENTS}/b/x.md", 3, "lost.md"), resolving(self.definition))
        retarget(self.definition, f"{REQUIREMENTS}/a/x.md", f"{REQUIREMENTS}/b/x.md", write=True)
        # lost.md named a/lost.md, which never existed: it names that missing file still, not b/lost.md
        self.assertEqual((folder / "b/x.md").read_text(),
                         "# X\n\nSee [the notes](../a/notes.txt) and [the lost](../a/lost.md).\n\n"
                         "See [the terms](../a/terms.md).\n")
        self.assertEqual((folder / "c.md").read_text(), "# C\n\nSee [x](b/x.md).\n")
        keep_names_current(self.definition)
        after = report_of(self.definition)
        self.assertEqual([(item["path"], item["line"], item["text"]) for item in after["breaches"]],
                         [(f"{REQUIREMENTS}/b/x.md", 3, "../a/lost.md")], render_text(after))

    def test_f4_a_path_from_the_root_is_a_breach_and_moves_with_its_target(self) -> None:
        page = self.page("p02.md", (
            "# P02\n\nSee [a](/specification/requirements/gone.md).\n\nSee ![b](/gone.png).\n\n"
            'See <a href="/gone.html">c</a>.\n\nSee [d].\n\n[d]: /specification/requirements/gone-too.md\n\n'
            "See [the pond](/specification/requirements/water.md#pond-water).\n"
        ))
        record_names(self.definition, write=True)
        report = report_of(self.definition)
        self.assertEqual(breaches_at(report, page), [3, 5, 7, 11, 13], render_text(report))
        self.assertIn("[the pond](water.md#pond-water)", advice_at(report, page, 13))
        self.assertEqual(listed(self.definition, f"{REQUIREMENTS}/water.md#pond-water"), [(page, 13)])
        (self.root / REQUIREMENTS / "water.md").rename(self.root / REQUIREMENTS / "ponds.md")
        result = retarget(self.definition, f"{REQUIREMENTS}/water.md", f"{REQUIREMENTS}/ponds.md", write=True)
        self.assertEqual(exit_status(result), 0, rt.render(result))
        self.assertIn("See [the pond](ponds.md#pond-water).\n", (self.root / page).read_text())
        keep_names_current(self.definition)
        self.assertEqual(breaches_at(report_of(self.definition), page), [3, 5, 7, 11])

    def test_f3_a_fragment_dead_before_a_move_names_no_command(self) -> None:
        """Ruling 6 after a page move: a citation whose fragment named nothing the page held
        when the names record was written is not repaired by `stdo retarget`, so its message
        names no such command; the citation that was live is moved by the command named."""
        page = self.page("p03c.md", "# P03c\n\nSee [c](water.md#pond-weed).\n\nSee [d](water.md#pond-water).\n")
        record_names(self.definition, write=True)
        (self.root / REQUIREMENTS / "water.md").rename(self.root / REQUIREMENTS / "ponds.md")
        report = report_of(self.definition)
        self.assertNotIn("stdo retarget", advice_at(report, page, 3))
        self.assertIn("by hand", advice_at(report, page, 3))
        self.assertIn("stdo retarget", advice_at(report, page, 5))
        result = retarget(self.definition, f"{REQUIREMENTS}/water.md", f"{REQUIREMENTS}/ponds.md", write=True)
        self.assertEqual(exit_status(result), 1, rt.render(result))
        self.assertEqual((self.root / page).read_text(),
                         "# P03c\n\nSee [c](water.md#pond-weed).\n\nSee [d](ponds.md#pond-water).\n")
        keep_names_current(self.definition)
        after = report_of(self.definition)
        self.assertNotIn("stdo retarget", advice_at(after, page, 3))

    def test_f3_the_message_and_retarget_decide_by_the_same_pages(self) -> None:
        """Ruling 6, one predicate: a gone page's citation whose fragment two other pages hold
        names `stdo retarget`, which rewrites it to the page given, though the names record never
        listed the fragment for the gone page."""
        water = self.root / REQUIREMENTS / "water.md"
        page = self.page("p03d.md", "# P03d\n\nSee [e](water.md#pond-moss).\n")
        record_names(self.definition, write=True)
        water.write_text(water.read_text() + "\n## Pond moss\n\nMoss.\n")
        self.page("lake.md", "# Lake\n\n## Pond moss\n\nMoss too.\n")
        water.rename(self.root / REQUIREMENTS / "ponds.md")
        report = report_of(self.definition)
        self.assertIn("stdo retarget", advice_at(report, page, 3))
        self.assertNotIn("by hand", advice_at(report, page, 3))
        result = retarget(self.definition, f"{REQUIREMENTS}/water.md", f"{REQUIREMENTS}/ponds.md", write=True)
        self.assertIn("See [e](ponds.md#pond-moss).\n", (self.root / page).read_text(), rt.render(result))

    def test_a_half_moved_citation_names_no_command_and_its_correction_by_hand_repairs_it(self) -> None:
        """Recheck-2 R5. Another run of a move completes it while this run, stopped, restores the citer it
        wrote: the names record lists the moved page's new place and never its old, the page's own links are
        already re-based, and a citer names the old place. The message there named `stdo retarget`, whose bare
        rerun re-based the own links a second time and turned both dead. It names no command now, for a link
        with a fragment or without and for a field of the definition, in text and in --json alike, and its
        correction by hand, the citation written to the page meant, repairs it and changes no other file. A
        genuine first move, whose old place the record lists, keeps the command, which repairs it; so does a
        Product with no names record, where the rerun leaves an own link that resolves from the new place as
        written."""
        old, new, citer = f"{REQUIREMENTS}/fees.md", "build_tenants/main/design/fees.md", "build_tenants/main/design/citer.md"
        fees = "# Fees\n\nSee [the intent](../INTENT.md) and [the water](water.md).\n\n## Night fees\n\nAt night.\n"
        moved_once = ("# Fees\n\nSee [the intent](../../../specification/INTENT.md) and "
                      f"[the water](../../../{REQUIREMENTS}/water.md).\n\n## Night fees\n\nAt night.\n")
        for state in ("half", "first", "half, no record"):
            for fragment, field in (("#night-fees", False), ("", False), ("", True)):
                with self.subTest(state=state, fragment=fragment, field=field), tempfile.TemporaryDirectory() as temporary:
                    root = Path(temporary) / "product"
                    root.mkdir()
                    definition = product(root)
                    record_adoption(definition)
                    write(root / REQUIREMENTS / "water.md", WATER)
                    write(root / old, fees)
                    # the field's variant: the definition's field the one citer
                    write(root / citer, "# Citer\n\nNone.\n" if field else
                          f"# Citer\n\nAt [night fees](../../../{old}{fragment}).\n")
                    document = json.loads(definition.read_text(encoding="utf-8"))
                    if field:
                        document["constitution"]["additional_authorities"] = ["./" + old]
                        write(definition, json.dumps(document, indent=2) + "\n")
                    if "no record" not in state:
                        record_names(definition, write=True)
                    before = {rel: (root / rel).read_bytes() for rel in (citer, definition.name)}
                    (root / new).parent.mkdir(parents=True, exist_ok=True)
                    (root / old).rename(root / new)
                    if state == "half, no record":
                        # T-013: with no names record nothing shows where the page's links are written from, so
                        # the run holds and writes nothing; the other run's completed move is written as it leaves it
                        with self.assertRaises(StdoError) as held:
                            retarget(definition, old, new, write=True)
                        self.assertEqual(held.exception.listing["hold"], "missing", str(held.exception))
                        write(root / new, moved_once)
                    elif state.startswith("half"):
                        result = retarget(definition, old, new, write=True)
                        self.assertEqual((root / new).read_text(), moved_once, rt.render(result))
                        for rel, data in before.items():
                            (root / rel).write_bytes(data)  # the stopped run's restore of what it wrote
                    where = (definition.name, 0) if field else (citer, 3)
                    code, text = run_main_as_found("check-references", "--definition", str(definition))
                    json_code, listing = run_main_as_found("check-references", "--definition", str(definition), "--json")
                    items = [item for item in json.loads(listing)["breaches"]
                             if item["path"] == where[0] and item["kind"] == "dead-citation"
                             and (not where[1] or item["line"] == where[1])]
                    self.assertEqual(len(items), 1, text)
                    advice = items[0]["instead"]
                    self.assertEqual(code, json_code)
                    self.assertIn(f"{items[0]['path']}:{items[0]['line']}: dead-citation: {items[0]['text']}: {advice}",
                                  text.splitlines())
                    files = lambda: {path.relative_to(root).as_posix(): path.read_bytes()
                                     for path in sorted(root.rglob("*")) if path.is_file()}
                    if state == "half":
                        self.assertNotIn("stdo retarget", advice)
                        self.assertTrue(advice.startswith("correct the path to the page meant, or remove the citation"),
                                        advice)
                        self.assertIn("the names record does not list it, so no move of it is known", advice)
                        # the correction by hand: the citation written to the page meant
                        earlier = files()
                        if field:
                            document["constitution"]["additional_authorities"] = ["./" + new]
                            write(definition, json.dumps(document, indent=2) + "\n")
                        else:
                            write(root / citer, f"# Citer\n\nAt [night fees](fees.md{fragment}).\n")
                        later = files()
                        self.assertEqual(sorted(rel for rel in later if later[rel] != earlier.get(rel)),
                                         [definition.name if field else citer])
                    else:
                        self.assertIn("stdo retarget", advice)
                        code, output = run_named(definition, advice, new_page=new)
                        self.assertEqual(code, 0, output)
                    self.assertEqual((root / new).read_text(), moved_once)
                    after = report_of(definition)
                    self.assertEqual(after["breaches"], [], render_text(after))

    def test_an_unlisted_page_has_one_correction_by_hand_in_the_check_and_in_retarget(self) -> None:
        """Recheck-2 R5, its second route. At the half-moved citation, whose old page the names record read does
        not list, `stdo retarget <old>` naming no new place said the record "never listed" the page, which the
        completed move makes false, and named `stdo retarget <old> <new page> --write`, whose run re-based the
        moved page's own links a second time and turned both dead. One function now writes the correction there
        for the check and for `retarget` (`reference_binding._no_move_known`): each citation of the old page is
        not changed, under `no-move`, exit 1, its reason the check's message at it, which names no command, in
        text and in --json, for the page and for its heading, for a link with a fragment or without and for a
        field. A stale record, which does not list the page either, gives the same. The correction by hand
        changes only the citer and repairs it. The controls keep their command: a first move, whose old page the
        record lists, and a Product with no names record."""
        old, new, citer = f"{REQUIREMENTS}/fees.md", "build_tenants/main/design/fees.md", "build_tenants/main/design/citer.md"
        fees = "# Fees\n\nSee [the intent](../INTENT.md) and [the water](water.md).\n\n## Night fees\n\nAt night.\n"
        moved_once = ("# Fees\n\nSee [the intent](../../../specification/INTENT.md) and "
                      f"[the water](../../../{REQUIREMENTS}/water.md).\n\n## Night fees\n\nAt night.\n")
        for state in ("half", "stale", "first", "half, no record"):
            for fragment, field in (("#night-fees", False), ("", False), ("", True)):
                with tempfile.TemporaryDirectory() as temporary:
                    root = Path(temporary) / "product"
                    root.mkdir()
                    definition = product(root)
                    record_adoption(definition)
                    write(root / REQUIREMENTS / "water.md", WATER)
                    if state == "stale":
                        record_names(definition, write=True)  # the record written before the page was
                    write(root / old, fees)
                    cited = "./" + old if field else f"../../../{old}{fragment}"
                    write(root / citer, "# Citer\n\nNone.\n" if field else f"# Citer\n\nAt [night fees]({cited}).\n")
                    document = json.loads(definition.read_text(encoding="utf-8"))
                    if field:
                        document["constitution"]["additional_authorities"] = [cited]
                        write(definition, json.dumps(document, indent=2) + "\n")
                    if state in ("half", "first"):
                        record_names(definition, write=True)
                    before = {rel: (root / rel).read_bytes() for rel in (citer, definition.name)}
                    (root / new).parent.mkdir(parents=True, exist_ok=True)
                    (root / old).rename(root / new)
                    if state == "half, no record":
                        # T-013: with no names record the run holds; the other run's completed move written by hand
                        with self.assertRaises(StdoError) as held:
                            retarget(definition, old, new, write=True)
                        self.assertEqual(held.exception.listing["hold"], "missing", str(held.exception))
                        write(root / new, moved_once)
                    elif state.startswith("half"):
                        retarget(definition, old, new, write=True)
                        for rel, data in before.items():
                            (root / rel).write_bytes(data)  # the stopped run's restore of what it wrote
                    where = definition.name if field else citer
                    report = report_of(definition)
                    found = [item for item in report["breaches"]
                             if item["kind"] == "dead-citation" and (item["path"], item["text"]) == (where, cited)]
                    self.assertEqual(len(found), 1, render_text(report))
                    advice = found[0]["instead"]
                    unlisted = state in ("half", "stale")
                    with self.subTest(state=state, fragment=fragment, field=field, route="check-references"):
                        self.assertEqual("stdo retarget" in advice, not unlisted, advice)
                    files = lambda: {path.relative_to(root).as_posix(): path.read_bytes()
                                     for path in sorted(root.rglob("*")) if path.is_file()}
                    earlier = files()
                    for named in (old, old + fragment) if fragment else (old,):
                        with self.subTest(state=state, fragment=fragment, field=field, route="retarget", named=named):
                            code, text = run_as_author("retarget", "--definition", str(definition), named)
                            json_code, listing = run_as_author("retarget", "--definition", str(definition), named,
                                                                   "--json")
                            result = json.loads(listing)
                            self.assertEqual(files(), earlier)  # a dry run writes nothing
                            items = [item for item in result["not_changed"] if (item["path"], item["text"]) == (where, cited)]
                            if unlisted:
                                self.assertEqual((code, json_code, result["changes"]), (1, 1, []), text)
                                self.assertEqual([(item["rule"], item["reason"]) for item in items], [("no-move", advice)])
                                self.assertIn(f"not changed: {where}:{items[0]['line']}: {cited}: {advice}",
                                              text.splitlines())
                                for item in result["not_changed"]:
                                    self.assertNotIn("stdo retarget", item["reason"])
                                    self.assertNotIn("<new page>", item["reason"])
                                    self.assertNotIn("never listed", item["reason"])
                            elif state == "first" and fragment:
                                # the one other page that holds the fragment is where it went: rewritten, and the
                                # moved page's own links re-based once
                                self.assertEqual(code, 0, text)
                                self.assertEqual([(item["path"], item["to"]) for item in result["changes"]
                                                  if item["path"] == where], [(where, f"fees.md{fragment}")])
                            else:
                                self.assertEqual([item["rule"] for item in items], ["no-move"], text)
                                self.assertIn("stdo retarget", items[0]["reason"])
                                if state == "half, no record":
                                    self.assertIn("no names record is read to list", items[0]["reason"])
                    if state == "half":
                        # the correction by hand: the citation written to the page meant, only the citer changed
                        if field:
                            document["constitution"]["additional_authorities"] = ["./" + new]
                            write(definition, json.dumps(document, indent=2) + "\n")
                        else:
                            write(root / citer, f"# Citer\n\nAt [night fees](fees.md{fragment}).\n")
                        later = files()
                        self.assertEqual(sorted(rel for rel in later if later[rel] != earlier.get(rel)), [where])
                        self.assertEqual((root / new).read_text(), moved_once)
                        after = report_of(definition)
                        self.assertEqual(after["breaches"], [], render_text(after))
        # the plain form: a standard of the Product's own method tree, moved in its folder, the move completed and
        # the citer restored; `retarget` reads the plain citation, and its reason names no command
        with self.subTest(state="half", form="plain", route="retarget"), tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary) / "product"
            root.mkdir()
            definition = product(root)
            record_adoption(definition)
            document = json.loads(definition.read_text(encoding="utf-8"))
            document["how"]["common"] = ["./method/"]
            write(definition, json.dumps(document, indent=2) + "\n")
            write(root / "method/standards/SPEC_METHOD.md", "# Spec Method\n\nThe method.\n")
            write(root / "method/standards/FEES.md", "# Fees\n\n## Night fees\n\nAt night.\n")
            write(root / citer, "# Citer\n\nThe design follows FEES, Night fees.\n")
            record_names(definition, write=True)
            before = (root / citer).read_bytes()
            (root / "method/standards/FEES.md").rename(root / "method/standards/TARIFFS.md")
            retarget(definition, "method/standards/FEES.md", "method/standards/TARIFFS.md", write=True)
            self.assertIn("TARIFFS, Night fees", (root / citer).read_text())  # the completed move
            (root / citer).write_bytes(before)  # the stopped run's restore
            code, text = run_main_as_found("retarget", "--definition", str(definition), "method/standards/FEES.md")
            self.assertEqual(code, 1, text)
            self.assertIn(f"not changed: {citer}:3: FEES, Night fees: correct the member's name to the standard meant, "
                          "or remove the citation: method/standards/FEES.md, the method's standard of that name, does "
                          "not exist and the names record does not list it, so no move of it is known", text.splitlines())
            self.assertNotIn("stdo retarget", text)

    def test_retarget_naming_no_new_place_of_an_unlisted_page_rebases_no_own_link(self) -> None:
        """T-013/P-R, a repeated move. `retarget <old>#<anchor>` naming no new place, its old page gone and the
        names record read not listing it, listed each citation of it as not changed, "no move of it is known",
        and still re-based the own links of the section another page holds the anchor of. After a clean move
        that `retarget <old> <new> --write` completed, one writer and no citer restored, it exited 0 and turned
        the section's working link dead. One predicate now decides the citations and the moved text
        (`retarget._Move.no_move_known`): the plan changes nothing, dry run or write, in heading form and page
        form, cited or not, after a completed move, in a half-moved Product and under a stale record. The
        controls re-base the section's link once, as before: a first move whose old page the record lists, and
        a Product with no names record."""
        old, new, citer = f"{REQUIREMENTS}/fees.md", "build_tenants/main/design/fees.md", "build_tenants/main/design/citer.md"
        fees = ("# Fees\n\nSee [the intent](../INTENT.md) and [the water](water.md).\n\n## Night fees\n\n"
                "At night, see [the intent](../INTENT.md).\n")
        moved_once = "At night, see [the intent](../../../specification/INTENT.md)."
        for state in ("repeat", "repeat, cited", "half", "stale", "stale, cited", "first", "no record"):
            with tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary) / "product"
                root.mkdir()
                definition = product(root)
                record_adoption(definition)
                write(root / REQUIREMENTS / "water.md", WATER)
                if state.startswith("stale"):
                    record_names(definition, write=True)  # the record written before the page was
                write(root / old, fees)
                cited = state not in ("repeat", "stale")
                write(root / citer, f"# Citer\n\nAt [night fees](../../../{old}#night-fees).\n" if cited
                      else "# Citer\n\nNone.\n")
                if state in ("repeat", "repeat, cited", "half", "first"):
                    record_names(definition, write=True)
                before = (root / citer).read_bytes()
                (root / new).parent.mkdir(parents=True, exist_ok=True)
                (root / old).rename(root / new)
                if state in ("repeat", "repeat, cited", "half"):
                    done = retarget(definition, old, new, write=True)  # the first run, completed
                    self.assertEqual(exit_status(done), 0, rt.render(done))
                    self.assertEqual(report_of(definition)["breaches"], [])
                    self.assertIn(moved_once, (root / new).read_text().splitlines())
                if state == "half":
                    (root / citer).write_bytes(before)  # the stopped run's restore of what it wrote
                files = lambda: {path.relative_to(root).as_posix(): path.read_bytes()
                                 for path in sorted(root.rglob("*")) if path.is_file()}
                earlier = files()
                unlisted = state not in ("first", "no record")
                still_cited = state in ("half", "stale, cited", "first", "no record")
                for named in (old + "#night-fees", old):
                    with self.subTest(state=state, named=named):
                        code, text = run_as_author("retarget", "--definition", str(definition), named)
                        json_code, listing = run_as_author("retarget", "--definition", str(definition), named,
                                                               "--json")
                        result = json.loads(listing)
                        self.assertEqual(files(), earlier)  # a dry run writes nothing
                        if not unlisted:
                            if "#" in named and state == "no record":
                                # T-013: with no names record nothing shows where the section's link is written
                                # from, so the control holds, exit 2, and writes nothing, as M2N's absent repeat does
                                self.assertEqual((code, json_code, result["hold"]), (2, 2, "missing"), text)
                                self.assertEqual([(item["path"], item["line"], item["to"]) for item in result["rebase"]],
                                                 [(new, 7, "../../../specification/INTENT.md")], text)
                            elif "#" in named:
                                # the controls: the section found at the one other page that holds its anchor, its
                                # own link re-based once
                                self.assertIn((new, 7, "../../../specification/INTENT.md"),
                                              [(item["path"], item["line"], item["to"]) for item in result["changes"]],
                                              text)
                            continue
                        self.assertEqual((result["changes"], result["kept"]), ([], []), text)
                        self.assertEqual((code, json_code), (1, 1) if still_cited else (0, 0), text)
                        self.assertEqual([item["rule"] for item in result["not_changed"]],
                                         ["no-move"] if still_cited else [], text)
                        self.assertEqual(text.splitlines()[-1], "nothing to rewrite")
                        write_code, written = run_as_author("retarget", "--definition", str(definition), named,
                                                                "--write")
                        self.assertEqual(write_code, code, written)
                        self.assertEqual(files(), earlier)  # and the write writes nothing
                        if state.startswith("repeat"):
                            self.assertIn(moved_once, (root / new).read_text().splitlines())
                            self.assertEqual(report_of(definition)["breaches"], [])

    def test_a_heading_the_names_record_lists_at_its_new_page_names_no_command(self) -> None:
        """T-013/P-H. A section moved to another page while its old page stands, the move completed by
        `retarget <old>#<anchor> <new>#<anchor> --write`, then a citer put back: the names record lists the anchor
        under the new page and not under the old. The check's message there gave the link to write and named
        `stdo retarget <old> --write`, which, run as written, re-based the section's working link a second time and
        turned it dead. It names no command now and gives the link to write alone, in text and in --json, for a
        link, a link whose label opens with the old page's name, a bare path from the root, a field, and a move in
        the old page's folder. The correction by hand, applied as written, changes only the citer and leaves the
        check clean. A first move made after an earlier record placed the heading at the new page reads the same
        and gets the same. The controls keep their command, which re-bases the section's link once: a first move,
        whose record lists the anchor under the old page; a stale record, which lists it under neither; and no
        record."""
        old, citer = f"{REQUIREMENTS}/fees.md", "build_tenants/main/design/citer.md"
        fees = "# Fees\n\nSee [the intent](../INTENT.md).\n"
        section = "\n## Night fees\n\nAt night, see [the intent](../INTENT.md).\n"
        night = "# Night\n\nThe night page.\n"
        cases = (("link", "half"), ("label", "half"), ("root path", "half"), ("field", "half"), ("same folder", "half"),
                 ("link", "look-alike"), ("field", "look-alike"), ("link", "first"), ("root path", "first"),
                 ("field", "first"), ("same folder", "first"), ("link", "stale"), ("link", "no record"))
        for form, state in cases:
            new = f"{REQUIREMENTS}/night.md" if form == "same folder" else "build_tenants/main/design/night.md"
            rel = os.path.relpath(old, os.path.dirname(citer)) + "#night-fees"
            now = os.path.relpath(new, os.path.dirname(citer)) + "#night-fees"
            # the citation as written, its text as the report gives it, the citation the message writes, and the
            # words for its form
            cited, reported, written, words = {
                "link": (f"[night fees]({rel})", rel, f"[night fees]({now})", "the link's path"),
                "same folder": (f"[night fees]({rel})", rel, f"[night fees]({now})", "the link's path"),
                "label": (f"[fees, Night fees]({rel})", rel, f"[night, Night fees]({now})", "the link's path"),
                "root path": (f"{old}#night-fees", f"{old}#night-fees", f"{new}#night-fees", "the bare path"),
                "field": (f'"./{old}#night-fees"', f"./{old}#night-fees", f'"./{new}#night-fees"', "the field's path"),
            }[form]
            # a first move made after an earlier record placed the heading at the new page: its own link, written
            # as a completed move leaves it, named nothing from the old page
            moved = section.replace("../INTENT.md", "../../../specification/INTENT.md") if state == "look-alike" else section
            with self.subTest(form=form, state=state), tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary) / "product"
                root.mkdir()
                definition = product(root)
                record_adoption(definition)
                where = definition.name if form == "field" else citer
                document = json.loads(definition.read_text(encoding="utf-8"))
                if form == "field":
                    document["constitution"]["additional_authorities"] = [reported]
                    write(definition, json.dumps(document, indent=2) + "\n")
                    write(root / citer, "# Citer\n\nNone.\n")
                else:
                    write(root / citer, f"# Citer\n\nAt {cited}.\n")
                write(root / old, fees)
                write(root / new, night + ("\n## Night fees\n\nEarlier night.\n" if state == "look-alike" else ""))
                if state in ("stale", "look-alike"):
                    record_names(definition, write=True)  # the record written before the section was at the old page
                write(root / new, night)
                write(root / old, fees + moved)
                if state in ("half", "first"):
                    record_names(definition, write=True)
                before = {rel: (root / rel).read_bytes() for rel in (citer, definition.name)}
                write(root / old, fees)  # the hand move: the section cut from the old page ...
                write(root / new, night + moved)  # ... and put at the new one
                if state == "half":
                    done = retarget(definition, f"{old}#night-fees", f"{new}#night-fees", write=True)
                    self.assertEqual(exit_status(done), 0, rt.render(done))
                    self.assertEqual(report_of(definition)["breaches"], [])
                    for rel, data in before.items():
                        (root / rel).write_bytes(data)  # the citer put back
                code, text = run_main_as_found("check-references", "--definition", str(definition))
                json_code, listing = run_main_as_found("check-references", "--definition", str(definition), "--json")
                self.assertEqual(code, json_code)
                items = [item for item in json.loads(listing)["breaches"] if item["path"] == where]
                self.assertEqual([(item["kind"], item["text"]) for item in items], [("dead-citation", reported)], text)
                advice = items[0]["instead"]
                self.assertIn(f"{where}:{items[0]['line']}: dead-citation: {items[0]['text']}: {advice}", text.splitlines())
                files = lambda: {path.relative_to(root).as_posix(): path.read_bytes()
                                 for path in sorted(root.rglob("*")) if path.is_file()}
                if state in ("half", "look-alike"):
                    self.assertEqual(advice, f"write {written}: night-fees is now in {new}; resolved against {old}, the "
                                     f"page {words} names, which holds no heading, alias or id night-fees")
                    # the correction by hand, applied as written: only the citer changes, and the check is clean
                    earlier = files()
                    page = root / where
                    self.assertEqual(page.read_text(encoding="utf-8").count(cited), 1)
                    write(page, page.read_text(encoding="utf-8").replace(cited, written))
                    later = files()
                    self.assertEqual(sorted(rel for rel in later if later[rel] != earlier.get(rel)), [where])
                    after = report_of(definition)
                    self.assertEqual(after["breaches"], [], render_text(after))
                elif state in ("stale", "no record"):
                    # T-013: the message names the command, which holds, exit 2, and writes nothing: no record, or one
                    # written before the section stood at the old page, shows where its link is written from
                    self.assertIn(f"`stdo retarget --definition {definition.name} {old} --write`", advice)
                    earlier = files()
                    code, output = run_named(definition, advice)
                    self.assertEqual((code, json.loads(output)["hold"]), (2, "obsolete" if state == "stale" else
                                                                          "missing"), output)
                    self.assertEqual(files(), earlier)
                    continue
                else:
                    self.assertIn(f"`stdo retarget --definition {definition.name} {old} --write`", advice)
                    code, output = run_named(definition, advice)
                    self.assertEqual(code, 0, output)
                # the section's own link names what it named from the old page, re-based once by the completed move
                # or by the command a control's message names; the look-alike's, written so, as the hand move left it
                self.assertIn("At night, see [the intent](../INTENT.md)." if form == "same folder" else
                              "At night, see [the intent](../../../specification/INTENT.md).",
                              (root / new).read_text().splitlines())

    def test_f4_a_dead_path_from_the_root_names_no_dead_link(self) -> None:
        """Ruling 6 on a link from `/` whose target is gone: the message names no link to the
        missing target, and the link it names resolves where pasted."""
        page = self.page("p21b.md", "# P21b\n\nSee [a](/specification/requirements/gone.md).\n\n"
                                    "See [the pond](/specification/requirements/water.md#pond-water).\n")
        record_names(self.definition, write=True)
        (self.root / REQUIREMENTS / "water.md").rename(self.root / REQUIREMENTS / "ponds.md")
        report = report_of(self.definition)
        self.assertNotIn("[a](gone.md)", advice_at(report, page, 3))
        self.assertNotIn("](water.md", advice_at(report, page, 5))
        self.assertIn("[the pond](ponds.md#pond-water)", advice_at(report, page, 5))
        pasted = self.page("p21c.md", "# P21c\n\nSee [the pond](ponds.md#pond-water).\n")
        keep_names_current(self.definition)
        self.assertEqual(breaches_at(report_of(self.definition), pasted), [])

    def test_f4_retarget_keeps_a_name_a_mention_still_names(self) -> None:
        page = self.page("p21.md", "# P21\n\nSee [the pond](water.md#pond-water) and `water.md` in code.\n")
        record_names(self.definition, write=True)
        (self.root / REQUIREMENTS / "water.md").rename(self.root / REQUIREMENTS / "ponds.md")
        result = retarget(self.definition, f"{REQUIREMENTS}/water.md", f"{REQUIREMENTS}/ponds.md", write=True)
        self.assertEqual(exit_status(result), 1, rt.render(result))
        self.assertEqual([item["name"] for item in result["names_record"].get("kept", [])], [f"{REQUIREMENTS}/water.md"])
        self.assertIn(f"{page}:3", result["names_record"]["kept"][0]["reason"])
        names = json.loads(rb.names_path(self.definition).read_text())
        self.assertIn(f"{REQUIREMENTS}/water.md", names["pages"])
        # the check keeps reporting the gone page, and its message names the mention to rewrite
        report = report_of(self.definition)
        [gone] = [item for item in report["breaches"] if item["text"] == f"{REQUIREMENTS}/water.md"]
        self.assertIn(f"{page}:3", gone["instead"])

    def test_f5_a_placeholder_is_listed_in_every_form(self) -> None:
        page = self.page("p03b.md", (
            '# P03b\n\nSee <a href="gone-{lang}.html">a</a>.\n\nSee <img src="gone-{size}.png" alt="b">.\n\n'
            'See <a href="{page}">c</a> and <img src="{image}" alt="d">.\n\n'
            'See <a href="water.md#{anchor}">e</a>.\n\nSee [f](?{x}).\n'
        ))
        html = self.page("p03.html", '<html><body>\n<p><a href="gone-{x}.html">x</a></p>\n<p><a href="{y}">y</a></p>\n'
                                     "</body></html>\n")
        record_names(self.definition, write=True)
        report = report_of(self.definition)
        self.assertEqual(breaches_at(report, page), [3, 5], render_text(report))
        self.assertEqual(unresolved_at(report, page), [7, 7, 9], render_text(report))
        self.assertEqual(breaches_at(report, html), [2], render_text(report))
        self.assertEqual(unresolved_at(report, html), [3], render_text(report))
        self.assertIn((page, 9), listed(self.definition, f"{REQUIREMENTS}/water.md"))
        # a query is never a placeholder: `?{x}` cites the page it stands in
        self.assertIn((page, 11), listed(self.definition, page))

    def test_f5_a_bare_paths_placeholder_fragment_is_listed(self) -> None:
        page = self.page("p09.md", "# P09\n\nSee water.md#{anchor} here.\n\nSee water.md#replace-with-term here.\n")
        record_names(self.definition, write=True)
        report = report_of(self.definition)
        self.assertEqual(breaches_at(report, page), [], render_text(report))
        self.assertEqual(unresolved_at(report, page), [3, 5], render_text(report))

    def test_f4_retarget_drops_a_name_only_where_nothing_names_it(self) -> None:
        """Ruling 5: the names record drops the old page only where no citation, mention or listed
        destination names it. A destination listed as not resolved that names the page is a
        citation of the page with a placeholder fragment, which is rewritten with the page; one
        listed as not checked has a scheme or a host, and names no page of the Product."""
        page = self.page("p21c.md", (
            "# P21c\n\nSee [b](water.md#{anchor}).\n\nSee <a href=\"water.md#replace-with-term\">c</a>.\n\n"
            "See [h](https://example.com/specification/requirements/water.md).\n"
        ))
        record_names(self.definition, write=True)
        before = report_of(self.definition)
        self.assertEqual(unresolved_at(before, page), [3, 5], render_text(before))
        self.assertEqual(unchecked_at(before, page), [7], render_text(before))
        (self.root / REQUIREMENTS / "water.md").rename(self.root / REQUIREMENTS / "ponds.md")
        result = retarget(self.definition, f"{REQUIREMENTS}/water.md", f"{REQUIREMENTS}/ponds.md", write=True)
        self.assertEqual(exit_status(result), 0, rt.render(result))
        self.assertEqual(result["names_record"].get("dropped"), [f"{REQUIREMENTS}/water.md"], rt.render(result))
        text = (self.root / page).read_text()
        self.assertIn("[b](ponds.md#{anchor})", text)
        self.assertIn('href="ponds.md#replace-with-term"', text)
        keep_names_current(self.definition)
        after = report_of(self.definition)
        self.assertEqual(breaches_at(after, page), [], render_text(after))
        self.assertEqual(unresolved_at(after, page), [3, 5], render_text(after))

    def test_f6_the_command_a_message_names_runs_for_a_root_name_without_a_suffix(self) -> None:
        write(self.root / "ROADMAP", "Plans.\n")
        write(self.root / "assets/logo.txt", "Logo.\n")
        page = self.page("p15.md", "# P15\n\nSee [the roadmap](../../ROADMAP).\n\nSee [the assets](../../assets/).\n")
        record_names(self.definition, write=True)
        (self.root / "docs").mkdir()
        (self.root / "ROADMAP").rename(self.root / "docs/ROADMAP")
        (self.root / "assets").rename(self.root / "media")
        for line, new in ((3, "docs/ROADMAP"), (5, "media")):
            with self.subTest(new=new):
                advice = advice_at(report_of(self.definition), page, line)
                code, text = run_named(self.definition, advice, new_page=new)
                self.assertEqual(code, 0, advice + "\n" + text)
        self.assertEqual(breaches_at(report_of(self.definition), page), [])

    def test_f7_a_link_a_message_writes_resolves_where_the_name_holds_a_question_mark(self) -> None:
        page = self.page("c.md", "# C\n\nSee [the pond](water.md#pond-water).\n")
        record_names(self.definition, write=True)
        write(self.root / REQUIREMENTS / "what?.md", "# What\n\n## Pond water\n\nStill.\n")
        write(self.root / REQUIREMENTS / "water.md", "# Water\n\n## Search and replace with regular expressions\n\nFind.\n")
        keep_names_current(self.definition)
        advice = advice_at(report_of(self.definition), page, 3)
        self.assertIn("[the pond](what%3F.md#pond-water)", advice)
        code, text = run_named(self.definition, advice)
        self.assertEqual(code, 0, advice + "\n" + text)
        self.assertEqual((self.root / page).read_text(), "# C\n\nSee [the pond](what%3F.md#pond-water).\n")
        keep_names_current(self.definition)
        self.assertEqual(breaches_at(report_of(self.definition), page), [])

    def test_f8_a_message_writes_the_remedy_in_the_form_of_the_place(self) -> None:
        page = self.page("p20.md", "# P20\n\nSee [r].\n\n[r]: water.md#pond-water\n")
        html = self.page("p20.html", '<html><body>\n<p><a href="water.md#pond-water">r</a></p>\n</body></html>\n')
        write(self.root / REQUIREMENTS / "ponds.md", "# Ponds\n\n## Pond water\n\nStill.\n")
        record_names(self.definition, write=True)
        write(self.root / REQUIREMENTS / "water.md", "# Water\n\n## Search and replace with regular expressions\n\nFind.\n")
        keep_names_current(self.definition)
        report = report_of(self.definition)
        self.assertIn("write [r]: ponds.md#pond-water:", advice_at(report, page, 5))
        self.assertIn('write href="ponds.md#pond-water":', advice_at(report, html, 2))

    def test_f9_a_page_suffix_in_capitals_is_a_markdown_page(self) -> None:
        write(self.root / REQUIREMENTS / "NOTES.MD", "# Notes\n\n## Intro\n\nHello.\n")
        page = self.page("p13.md", "# P13\n\nSee [a](NOTES.MD#intro).\n")
        record_names(self.definition, write=True)
        report = report_of(self.definition)
        self.assertEqual(breaches_at(report, page), [], render_text(report))
        self.assertEqual(listed(self.definition, f"{REQUIREMENTS}/NOTES.MD#intro"), [(page, 3)])
        names = json.loads(rb.names_path(self.definition).read_text())
        self.assertIn("intro", names["pages"][f"{REQUIREMENTS}/NOTES.MD"])

    def test_f9_a_name_in_other_letter_case_is_dead(self) -> None:
        write(self.root / REQUIREMENTS / "Notes.md", "# Notes\n\n## Intro\n\nHello.\n")
        page = self.page("p13.md", "# P13\n\nSee [a](notes.md#intro).\n")
        record_names(self.definition, write=True)
        advice = advice_at(report_of(self.definition), page, 3)
        self.assertIn("write the name as the file system holds it, [a](Notes.md#intro)", advice)
        self.page("p13.md", "# P13\n\nSee [a](Notes.md#intro).\n")
        self.assertEqual(breaches_at(report_of(self.definition), page), [])

    def test_f10_a_target_outside_the_root_names_no_command(self) -> None:
        outside = self.root.parent / "outside.json"
        write(outside, "{}\n")
        page = self.page("p13.md", "# P13\n\nSee [f](../../../outside.json).\n")
        record_names(self.definition, write=True)
        self.assertEqual(breaches_at(report_of(self.definition), page), [])
        outside.unlink()
        advice = advice_at(report_of(self.definition), page, 3)
        self.assertNotIn("`stdo", advice)
        self.assertIn("outside the Product's root", advice)

    def test_f11_the_exit_status_and_the_rule_sentence_agree(self) -> None:
        design = self.root / "build_tenants/main/design"
        write(design / "adrs/ADR-001-ponds.md", (
            "# ADR-001 Ponds\n\n| Field | Value |\n|-------|-------|\n| `Status:` | `superseded` |\n\n"
            "## Decision\n\nSee [the pond](../../../../specification/requirements/water.md#pond-water).\n"
        ))
        record_names(self.definition, write=True)
        (self.root / REQUIREMENTS / "water.md").rename(self.root / REQUIREMENTS / "ponds.md")
        result = retarget(self.definition, f"{REQUIREMENTS}/water.md", f"{REQUIREMENTS}/ponds.md", write=True)
        self.assertEqual(len(result["kept"]), 1, rt.render(result))
        self.assertEqual(exit_status(result), 0)
        rule = " ".join(RULE_PAGE.read_text().split())
        self.assertIn("exits 1 while any is not changed", rule)
        self.assertNotIn("exits 1 while any is listed", rule)

    def test_f12_an_htm_page_is_read_as_html(self) -> None:
        page = self.page("p11.htm", '<html><body>\n<p><a href="gone-htm.html">x</a></p>\n</body></html>\n')
        record_names(self.definition, write=True)
        self.assertEqual(breaches_at(report_of(self.definition), page), [2])

    def test_f13_a_definition_field_naming_a_file_of_any_kind_must_exist(self) -> None:
        document = json.loads(self.definition.read_text())
        document["constitution"]["additional_authorities"] = [
            "./specification/gone-authority.json", "./specification/gone-authority.md",
            "./specification/GOALS.md#/x", "#/constitution/stdo/basis", "urn:example:authority",
        ]
        document["product"]["bounded_context"] = {"definition": "./specification/gone-context.htm#a"}
        write(self.definition, json.dumps(document, indent=2) + "\n")
        record_names(self.definition, write=True)
        report = report_of(self.definition)
        dead = sorted(item["text"] for item in report["breaches"] if item["path"] == "stdo_default.json")
        self.assertEqual(dead, ["./specification/GOALS.md#/x", "./specification/gone-authority.json",
                                "./specification/gone-authority.md", "./specification/gone-context.htm#a"],
                         render_text(report))
        self.assertIn("urn:example:authority", [item["text"] for item in report.get("destinations_not_checked", [])])

    def test_the_plain_forms_member_name_edit_is_read_back(self) -> None:
        """The member-name edit of the plain form is read back before it is written: where the new
        standard binds the citation's words to another heading, nothing is written."""
        with_tenant(self.definition, implementation=["./build_tenants/main/src/#code", "./build_tenants/main/payload/"])
        standards = self.root / "build_tenants/main/payload/standards"
        write(standards / "SPEC_METHOD.md", "# Spec Method\n\n## Reference binding\n\nThe rule.\n")
        write(standards / "FEES.md", "# Fee standard\n\n## Fees\n\nThe fees.\n\n## Waivers\n\nNone.\n")
        write(standards / "CHARGES.md", "# Charge standard\n\n## Fees and charges\n\nBoth.\n")
        page = self.page("p24.md", "# P24\n\nUnder FEES, Fees and charges apply.\n")
        record_names(self.definition, write=True)
        self.assertEqual(listed(self.definition, "build_tenants/main/payload/standards/FEES.md#fees"), [(page, 3)])
        # the section Fees moves to CHARGES, which holds Fees and charges too
        write(standards / "FEES.md", "# Fee standard\n\n## Waivers\n\nNone.\n")
        write(standards / "CHARGES.md", "# Charge standard\n\n## Fees and charges\n\nBoth.\n\n## Fees\n\nThe fees.\n")
        before = (self.root / page).read_bytes()
        with self.assertRaisesRegex(StdoError, "would not read back"):
            retarget(self.definition, "build_tenants/main/payload/standards/FEES.md#fees",
                     "build_tenants/main/payload/standards/CHARGES.md#fees", write=True)
        self.assertEqual((self.root / page).read_bytes(), before)

    def test_verify_refuses_a_rewrite_that_changes_more_than_its_path(self) -> None:
        page = self.root / REQUIREMENTS / "v.md"
        citation = rb.Citation(page, 3, "link", "water.md?v=1#pond-water", self.root / REQUIREMENTS / "water.md",
                               ("pond-water",), syntax="markdown")
        decode = rt._decoder(citation)
        ponds = self.root / REQUIREMENTS / "ponds.md"
        rt._verify(citation, decode, "water.md?v=1#pond-water", "ponds.md?v=1#pond-water", ponds, "pond-water", self.root)
        for wrong in ("ponds.md#pond-water", "ponds.md?v=2#pond-water", "lakes.md?v=1#pond-water",
                      "ponds.md?v=1#still"):
            with self.subTest(wrong=wrong), self.assertRaisesRegex(StdoError, "would change more than its path"):
                rt._verify(citation, decode, "water.md?v=1#pond-water", wrong, ponds, "pond-water", self.root)

    def test_cited_lists_an_id_only_where_the_check_reads_it(self) -> None:
        """`--cited` lists an id where the check reads it as one: in the prose of a Markdown page,
        never in a code span, a code block, an HTML comment, a generated region or a code file
        (B1). A target held only there names nothing the check reads, an error. The generated
        region is the frame generator's, in its README (rc.16, item 1); frame markers copied to a
        requirements page open none, and the id between them is read (line 10)."""
        write(self.root / REQUIREMENTS / "reqs.md", "# Reqs\n\n## REQ-001 Water\n\nStill.\n")
        page = self.page("citer.md", (
            "# Citer\n\nProse cites REQ-001 here.\n\nA span `REQ-001` here.\n\n"
            "<!-- a comment REQ-001 -->\n\n<!-- frame-index:start -->\nCopied markers REQ-001.\n<!-- frame-index:end -->\n\n"
            "```\nblock REQ-001\n```\n\nOnly in code: `REQ-777`.\n"
        ))
        write(self.root / "build_tenants/main/src/standards/frames/FRAME_INPUTS.json", "{}\n")
        write(self.root / "build_tenants/main/src/standards/README.md",
              "# Standards\n\n<!-- frame-index:start -->\nGenerated REQ-001.\n<!-- frame-index:end -->\n")
        write(self.root / "build_tenants/main/src/main.py", "# REQ-001 in code\nprint('hello')\n")
        record_names(self.definition, write=True)
        self.assertEqual(breaches_at(report_of(self.definition), page), [])
        self.assertEqual(listed(self.definition, "REQ-001"), [(page, 3), (page, 10)])
        self.assertEqual(listed(self.definition, f"{REQUIREMENTS}/reqs.md#req-001-water"), [(page, 3), (page, 10)])
        self.assertEqual(listed(self.definition, f"{REQUIREMENTS}/reqs.md"), [(page, 3), (page, 10)])
        with self.assertRaisesRegex(StdoError, "no page declares or holds REQ-777"):
            cited_by(self.definition, "REQ-777")

    def test_a_declared_page_moved_by_hand_with_a_fragment_it_never_held_names_no_command(self) -> None:
        """A page the definition declares, moved by hand: a citation of it with a fragment no page
        holds and the names record never listed under it names no command, and `stdo retarget`
        leaves it as the message says (B4, B6)."""
        page = self.page("q.md", "# Q\n\nSee [the product](../PRODUCT.md#nope).\n")
        record_names(self.definition, write=True)
        (self.root / "specification/PRODUCT.md").rename(self.root / "specification/PRODUCT-moved.md")
        advice = advice_at(report_of(self.definition), page, 3)
        self.assertNotIn("stdo retarget", advice)
        self.assertIn("by hand", advice)
        result = retarget(self.definition, "specification/PRODUCT.md", "specification/PRODUCT-moved.md", write=True)
        self.assertEqual([(item["path"], item["line"]) for item in result["not_changed"]], [(page, 3)], rt.render(result))
        self.assertEqual((self.root / page).read_text(), "# Q\n\nSee [the product](../PRODUCT.md#nope).\n")

    def test_a_declared_page_moved_by_hand_with_a_recorded_fragment_names_retarget_which_rewrites_its_path(self) -> None:
        """A page the definition declares, moved by hand, its heading renamed: a citation of it with
        a fragment the names record lists under it names `stdo retarget`, which, run as written,
        rewrites the citation's path alone, lists the fragment the new page does not hold and exits
        0; the check then gives the fragment's own remedy (B5, B6)."""
        page = self.page("q.md", "# Q\n\nSee [the frames](../PRODUCT.md#frames).\n")
        record_names(self.definition, write=True)
        (self.root / "specification/PRODUCT-moved.md").write_text("# Product\n\n## Views\n\nThe frames.\n")
        (self.root / "specification/PRODUCT.md").unlink()
        advice = advice_at(report_of(self.definition), page, 3)
        self.assertIn("stdo retarget", advice)
        code, text = run_named(self.definition, advice, new_page="specification/PRODUCT-moved.md")
        self.assertEqual(code, 0, advice + "\n" + text)
        self.assertEqual((self.root / page).read_text(), "# Q\n\nSee [the frames](../PRODUCT-moved.md#frames).\n")
        self.assertIn("holds no heading, alias or id frames", text)
        keep_names_current(self.definition)
        self.assertIn('<a id="frames"></a>', advice_at(report_of(self.definition), page, 3))

    def test_an_error_other_than_the_managers_own_exits_2(self) -> None:
        """An error inside a reference command that is not the manager's own is a defect of the
        manager: the command reports it and exits 2, the invalid report's status, never 1, which
        means a breach (B12)."""
        from unittest import mock
        record_names(self.definition, write=True)
        for name, arguments in (
            ("check_references", ("check-references", "--definition", str(self.definition))),
            ("cited_by", ("check-references", "--definition", str(self.definition), "--cited", "specification/PRODUCT.md")),
            ("retarget", ("retarget", "--definition", str(self.definition), "specification/PRODUCT.md")),
            ("record_names", ("record-names", "--definition", str(self.definition))),
        ):
            with self.subTest(name=name), mock.patch(f"stdo_toolchain.cli.{name}", side_effect=KeyError("boom")), \
                    contextlib.redirect_stderr(io.StringIO()):
                code, text = run_main_as_found(*arguments)
                self.assertEqual(code, 2, text)
                self.assertIn("a defect of the manager", json.loads(text)["error"])

    def test_a_marker_opens_a_generated_region_only_in_its_writers_place_and_form(self) -> None:
        """The marker contract (rc.16, item 1): a pair of marker lines opens a generated region
        only where its writer places it and as its writer writes it. The frame generator's pairs
        count in the standards README beside `frames/FRAME_INPUTS.json`, each marker alone on its
        line, one start line then one end line; the bootstrap block in a declared bootstrap
        target, each marker once and alone on its line. rc.15's aside first: on a requirements
        page, dead links between exact frame markers and between indented ones passed."""
        regions = self.page("regions.md", (
            "# Regions\n\n<!-- frame-index:start -->\nExact markers: [x](gone-a.md).\n<!-- frame-index:end -->\n\n"
            "   <!-- frame-index:start -->\nIndented markers: [y](gone-b.md).\n   <!-- frame-index:end -->\n\n"
            "<!-- frame-common:start -->\nStart with no end: [z](gone-c.md).\n"
        ))
        readme = "build_tenants/main/src/standards/README.md"
        write(self.root / "build_tenants/main/src/standards/frames/FRAME_INPUTS.json", "{}\n")
        write(self.root / readme, (
            "# Standards\n\n<!-- frame-common:start -->\nGenerated: [g](gone-g.md).\n<!-- frame-common:end -->\n\n"
            "<!-- frame-index:start --> \nTrailing space: [t](gone-t.md).\n<!-- frame-index:end -->\n"
        ))
        twice = "build_tenants/main/design/twice/standards/README.md"
        write(self.root / "build_tenants/main/design/twice/standards/frames/FRAME_INPUTS.json", "{}\n")
        write(self.root / twice, (
            "# Twice\n\n<!-- frame-common:start -->\nFirst pair: [f](gone-f.md).\n<!-- frame-common:end -->\n\n"
            "<!-- frame-common:start -->\nSecond pair: [s](gone-s.md).\n<!-- frame-common:end -->\n"
        ))
        bare = "build_tenants/main/design/bare/README.md"
        write(self.root / bare, "# Bare\n\n<!-- frame-common:start -->\nNo inputs beside it: [b](gone-b.md).\n"
                                "<!-- frame-common:end -->\n")
        write(self.root / "AGENTS.md", "# Agents\n\nOwned text.\n\n<!-- STDO_BOOTSTRAP_START -->\n"
                                       "Block: [k](gone-k.md).\n<!-- STDO_BOOTSTRAP_END -->\n")
        write(self.root / "CLAUDE.md", "# Claude\n\nQuoted: `<!-- STDO_BOOTSTRAP_START -->`.\n\n"
                                       "<!-- STDO_BOOTSTRAP_START -->\nBlock: [q](gone-q.md).\n<!-- STDO_BOOTSTRAP_END -->\n")
        template = "build_tenants/main/design/AGENTS_TEMPLATE.md"
        write(self.root / template, "<!-- STDO_BOOTSTRAP_START -->\nTemplate: [p](gone-p.md).\n<!-- STDO_BOOTSTRAP_END -->\n")
        record_names(self.definition, write=True)
        report = report_of(self.definition)
        self.assertEqual(breaches_at(report, regions), [4, 8, 12], render_text(report))
        # the lawful region in the README is not read; a marker with a space after it opens none
        self.assertEqual(breaches_at(report, readme), [8], render_text(report))
        # a second pair: the generator refuses the page, and the check reads both pairs
        self.assertEqual(breaches_at(report, twice), [4, 8], render_text(report))
        # a README with no frame inputs beside it is no generator's README
        self.assertEqual(breaches_at(report, bare), [4], render_text(report))
        # the block in a declared target is the command's; a target whose text holds the start
        # marker twice is one the command refuses, and a template is no declared target
        self.assertEqual(breaches_at(report, "AGENTS.md"), [], render_text(report))
        self.assertEqual(breaches_at(report, "CLAUDE.md"), [6], render_text(report))
        self.assertEqual(breaches_at(report, template), [2], render_text(report))
        # what the check reads, `--cited` lists and `stdo retarget` rewrites
        write(self.root / REQUIREMENTS / "gone-a.md", "# Gone a\n")
        keep_names_current(self.definition)
        self.assertEqual(listed(self.definition, f"{REQUIREMENTS}/gone-a.md"), [(regions, 4)])
        (self.root / REQUIREMENTS / "gone-a.md").rename(self.root / REQUIREMENTS / "found-a.md")
        result = retarget(self.definition, f"{REQUIREMENTS}/gone-a.md", f"{REQUIREMENTS}/found-a.md", write=True)
        self.assertIn("Exact markers: [x](found-a.md).", (self.root / regions).read_text(), rt.render(result))

    def test_cited_lists_the_dead_citations_of_a_target_that_does_not_exist(self) -> None:
        """`--cited` of a target that does not exist lists the citations of it the check reads,
        each dead, and exits 0; it is an error only where nothing the check reads names it
        (rc.16, item 2). rc.15's aside first: a dead link to a gone file that is no page was
        reported by the check, and `--cited` of it exited 2."""
        folder = self.root / REQUIREMENTS
        write(folder / "notes.txt", "Notes.\n")
        write(self.root / "ROADMAP", "Plans.\n")
        page = self.page("delivery.md", (
            "# Delivery\n\nSee [the pond](water.md#pond-water).\n\nSee [the notes](notes.txt).\n\n"
            "See [the plan](../../ROADMAP).\n\nSee [the gone](gone.md) and [the heading](water.md#gone-heading).\n"
        ))
        record_names(self.definition, write=True)
        (folder / "notes.txt").unlink()
        (self.root / "ROADMAP").unlink()
        report = report_of(self.definition)
        self.assertEqual(breaches_at(report, page), [5, 7, 9, 9], render_text(report))
        for target, line in ((f"{REQUIREMENTS}/notes.txt", 5), ("ROADMAP", 7), (f"{REQUIREMENTS}/gone.md", 9),
                             (f"{REQUIREMENTS}/water.md#gone-heading", 9)):
            with self.subTest(target=target):
                code, text = run_main_as_found("check-references", "--definition", str(self.definition),
                                               "--cited", target)
                self.assertEqual(code, 0, text)
                self.assertEqual(listed(self.definition, target), [(page, line)])
        # a path from the root that leaves it names a target outside the root, as the check reads the link
        outside = self.page("outside.md", "# Outside\n\nSee [out](../../../outside.json).\n")
        self.assertEqual(breaches_at(report_of(self.definition), outside), [3])
        self.assertEqual(listed(self.definition, "../outside.json"), [(outside, 3)])
        for target, words in (
            # a name alone names a page that is there; a target not there is named from the root
            ("../nothing.json", "names no page"),
            ("notes.txt", "names no page"),
            (f"{REQUIREMENTS}/nothing.md", "names no page"),
            (f"{REQUIREMENTS}/water.md#no-such-heading", "names no heading, alias or id"),
            ("NOPE-1", "no page declares or holds NOPE-1"),
            (f"{REQUIREMENTS}/notes.txt#x", "no Markdown or HTML page"),
        ):
            with self.subTest(target=target):
                code, text = run_main_as_found("check-references", "--definition", str(self.definition),
                                               "--cited", target)
                self.assertEqual(code, 2, text)
                self.assertIn(words, text)

    def test_a_page_and_a_file_moved_together_by_hand_keep_their_link(self) -> None:
        """No command a message names turns a citation that resolves into a dead one (rc.16, item
        3). rc.15's aside first: `x.md` and `notes.txt` moved together by hand, and `stdo
        retarget` of the page, which the message named, re-based the page's link to the file's
        old place, where it was dead. A page the names record lists, moved with it, is kept the
        same way."""
        folder = self.root / REQUIREMENTS
        write(folder / "a/x.md", "# X\n\nSee [the notes](notes.txt).\n\nSee [the terms](terms.md#words).\n")
        write(folder / "a/notes.txt", "Notes.\n")
        write(folder / "a/terms.md", "# Terms\n\n## Words\n\nWords.\n")
        c = self.page("c.md", "# C\n\nSee [x](a/x.md).\n")
        record_names(self.definition, write=True)
        for name in ("x.md", "notes.txt", "terms.md"):
            (folder / "b").mkdir(exist_ok=True)
            (folder / "a" / name).rename(folder / "b" / name)
        before = report_of(self.definition)
        moved = f"{REQUIREMENTS}/b/x.md"
        self.assertEqual((breaches_at(before, c), breaches_at(before, moved)), ([3], []), render_text(before))
        code, text = run_named(self.definition, advice_at(before, c, 3), new_page=moved)
        self.assertEqual(code, 0, text)
        self.assertEqual((folder / "b/x.md").read_text(),
                         "# X\n\nSee [the notes](notes.txt).\n\nSee [the terms](terms.md#words).\n", text)
        self.assertIn(f"kept: {REQUIREMENTS}/b/x.md:3: notes.txt", text)
        self.assertIn(f"{REQUIREMENTS}/a/notes.txt", text)
        self.assertIn(f"kept: {REQUIREMENTS}/b/x.md:5: terms.md#words", text)
        keep_names_current(self.definition)
        after = report_of(self.definition)
        # the record still lists the page terms.md moved from, at its own line, until its own move is
        # repaired; no citation of a page is dead
        self.assertEqual([item["path"] for item in after["breaches"]], ["stdo_default.names.json"], render_text(after))


# --- The table -------------------------------------------------------------------------------

REQ = REQUIREMENTS
OPERATIONS = ("check-references", "--cited", "retarget", "record-names")
# the second way the reason a names record is not current gives, for an id or a page's name removed by mistake
WRITTEN_BACK = re.compile(r", or, where (?:it|one|the id|the name) was removed by mistake, writing its line back as "
                          r"the page's history holds it keeps it\Z")
# why `record-names` drops a name unasked
LEFT = "its page no longer holds it, and nothing outside a record cites it"


def same(*values: str) -> str:
    """One outcome where every case gives it, else each case's."""
    return values[0] if len(set(values)) == 1 else " / ".join(values)


class Bench:
    """One Product to run one row on: a page per case, and the four operations, each giving the
    outcome at a line in the table's words."""

    def __init__(self, root: Path) -> None:
        self.root = root / "product"
        self.root.mkdir()
        self.definition = product(self.root)
        record_adoption(self.definition)
        write(self.root / REQ / "water.md", WATER)
        self.store = None

    def page(self, name: str, text: str, folder: str = REQ) -> str:
        write(self.root / folder / name, text)
        return f"{folder}/{name}" if folder else name

    def file(self, name: str, data: bytes = b"Data.\n") -> None:
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)

    def remove(self, name: str) -> None:
        path = self.root / name
        shutil.rmtree(path) if path.is_dir() else path.unlink()

    def names(self) -> None:
        record_names(self.definition, write=True, store=self.store)

    def citations(self, path: str, line: int) -> tuple[list[rb.Citation], rb._Targets]:
        bound = rb.definition_surfaces(self.definition)
        pages = rb._read_pages(bound)
        targets = rb._Targets()
        if self.root / path not in pages.texts:
            return [], targets
        basis_root, _ = rb._basis_root(bound, self.store)
        member = rb._members(pages.labels, basis_root, bound.root, bound)
        found, _ = rb._citations(bound, pages, self.root / path, basis_root, member, targets)
        return [citation for citation in found if citation.line == line], targets

    def check(self, path: str, line: int) -> str:
        """What the check does with the destinations a line writes: `breach`, `listed unresolved`,
        `listed not checked`, `resolves`, `dead, not reported` where a record keeps it, or `no
        destination` where the check reads none there."""
        report = check_as_found(self.definition, store=self.store)
        kinds = []
        if at(report["breaches"], path, line):
            kinds.append("breach")
        if at(report.get("citations_unresolved", []), path, line):
            kinds.append("listed unresolved")
        if at(report.get("destinations_not_checked", []), path, line):
            kinds.append("listed not checked")
        if not kinds:
            found, targets = self.citations(path, line)
            if not found and path == self.definition.name and any(
                    json.dumps(value) in self.definition.read_text().splitlines()[line - 1]
                    for value in rb._definition_ids(json.loads(self.definition.read_text()))):
                kinds.append("resolves, as an id the definition declares")
            elif not found:
                kinds.append("no destination")
            elif all(targets.resolves(citation) for citation in found):
                kinds.append("resolves")
            else:
                kinds.append("dead, not reported")
        return " and ".join(kinds)

    def judged(self, path: str, line: int) -> str:
        """For a form the check judges outside its citations, an id or a label: `breach` or
        `resolves`."""
        report = check_as_found(self.definition, store=self.store)
        return "breach" if at(report["breaches"], path, line) else "resolves"

    def cited(self, target: str, path: str, line: int) -> str:
        try:
            listing = cited_by(self.definition, target, store=self.store)["citations"]
        except StdoError:
            return "refused, exit 2"
        return "listed" if [item for item in listing if (item["path"], item["line"]) == (path, line)] else "not listed"

    def move(self, old: str, new: str) -> None:
        (self.root / new).parent.mkdir(parents=True, exist_ok=True)
        (self.root / old).rename(self.root / new)

    def retarget(self, old: str, new: str | None) -> dict | str:
        try:
            return retarget(self.definition, old, new, write=True, store=self.store)
        except StdoError:
            return "refused, exit 2"

    @staticmethod
    def outcome(result: dict | str, path: str, line: int) -> str:
        """What `retarget` did with a line: `rewritten`, `mention` (listed, not changed), `not
        changed`, `kept` (a record's) or `untouched`."""
        if isinstance(result, str):
            return result
        mine = lambda key: [item for item in result[key] if (item["path"], item["line"]) == (path, line)]
        if mine("changes"):
            return "rewritten"
        if [item for item in mine("not_changed") if item["form"] == "mention"]:
            return "mention"
        if mine("not_changed"):
            return "not changed"
        if mine("kept"):
            return "kept"
        return "untouched"

    @staticmethod
    def status(result: dict | str) -> str:
        if isinstance(result, str):
            return ""
        kept = result["names_record"].get("kept", [])
        # a page kept for a mention, and a name a moved section carried that the page it went to holds under
        # another anchor (rc.24, U4)
        words = "; the names record keeps the old page" if any("#" not in item["name"] for item in kept) else ""
        words += "; the names record keeps the name" if any("#" in item["name"] for item in kept) else ""
        return f", exit {exit_status(result)}{words}"

    def after(self, path: str, line: int) -> str:
        keep_names_current(self.definition, self.store)
        return self.check(path, line)

    def record_reasons(self) -> list[str]:
        record = rb.names_path(self.definition).name
        return [item["reason"] for item in check_as_found(self.definition, store=self.store)["invalid"]
                if item["path"] == record]

    def stale(self) -> str:
        """How the check reads the names record, in the table's words: `the record not current, its reason
        naming `record-names --write``, with `and the line written back` where the reason gives that way too."""
        reasons = self.record_reasons()
        if len(reasons) == 1 and reasons[0].startswith("the names record is not current: ") and re.search(
                r"; `stdo record-names --definition \S+ --write` [^`;]*\Z", reasons[0]):
            return ("the record not current, its reason naming `record-names --write`"
                    + (" and the line written back" if WRITTEN_BACK.search(reasons[0]) else ""))
        return f"reasons {reasons}"

    def recorded(self, page: str) -> str:
        record = json.loads(rb.names_path(self.definition).read_text())
        if page not in record.get("pages", {}):
            return "not recorded"
        return "names recorded" if record["pages"][page] else "page listed, no names"

    def json_line(self, text: str) -> int:
        lines = self.definition.read_text().splitlines()
        return next(number for number, line in enumerate(lines, 1) if json.dumps(text) in line)

    def amend(self, change) -> None:
        document = json.loads(self.definition.read_text())
        change(document)
        write(self.definition, json.dumps(document, indent=2) + "\n")


def page_move(b: Bench, path: str, line: int, old: str = f"{REQ}/water.md", new: str = f"{REQ}/ponds.md",
              where: str | None = None) -> str:
    """Move a target, run `stdo retarget <old> <new> --write`, and say what happened at the line
    and what the check says of it after."""
    b.move(old, new)
    result = b.retarget(old, new)
    where = where or path
    return f"{b.outcome(result, path, line)}{b.status(result)}; then {b.after(where, line)}"


def row_1(b: Bench) -> dict:
    live = b.page("r.md", "# R\n\nSee [w](water.md).\n")
    dead = b.page("d.md", "# D\n\nSee [g](gone.md).\n")
    b.names()
    out = {"check-references": f"live: {b.check(live, 3)}; dead: {b.check(dead, 3)}",
           "--cited": f"live: {b.cited(f'{REQ}/water.md', live, 3)}; dead: {b.cited(f'{REQ}/gone.md', dead, 3)}",
           "record-names": b.recorded(f"{REQ}/water.md")}
    b.remove(dead)
    out["retarget"] = page_move(b, live, 3)
    return out


def row_2(b: Bench) -> dict:
    live = b.page("r.md", "# R\n\nSee [p](water.md#pond-water).\n")
    dead = b.page("d.md", "# D\n\nSee [q](water.md#gone-heading).\n")
    b.names()
    out = {"check-references": f"live: {b.check(live, 3)}; dead: {b.check(dead, 3)}",
           "--cited": (f"live: {b.cited(f'{REQ}/water.md#pond-water', live, 3)}; "
                       f"dead: {b.cited(f'{REQ}/water.md#gone-heading', dead, 3)}"),
           "record-names": b.recorded(f"{REQ}/water.md")}
    b.remove(dead)
    out["retarget"] = page_move(b, live, 3)
    return out


def row_3(b: Bench) -> dict:
    b.page("deep.md", '# Deep\n\n<a id="/pond"></a>\n\n## Pond\n\nStill.\n')
    live = b.page("r.md", "# R\n\nSee [a](deep.md#/pond).\n")
    dead = b.page("d.md", "# D\n\nSee [b](water.md#/nothing).\n\nSee [c](#/nope).\n")
    b.names()
    out = {"check-references": f"live: {b.check(live, 3)}; dead: {same(b.check(dead, 3), b.check(dead, 5))}",
           "--cited": b.cited(f"{REQ}/deep.md", live, 3), "record-names": b.recorded(f"{REQ}/deep.md")}
    b.remove(dead)
    out["retarget"] = page_move(b, live, 3, f"{REQ}/deep.md", f"{REQ}/abyss.md")
    return out


def row_4(b: Bench) -> dict:
    b.file(f"{REQ}/notes.txt")
    b.file(f"{REQ}/assets/logo.txt")
    live = b.page("r.md", "# R\n\nSee [n](notes.txt).\n\nSee [a](assets/).\n")
    dead = b.page("d.md", "# D\n\nSee [m](missing.json).\n")
    b.names()
    out = {"check-references": f"live: {same(b.check(live, 3), b.check(live, 5))}; dead: {b.check(dead, 3)}",
           "--cited": (f"live: {same(b.cited(f'{REQ}/notes.txt', live, 3), b.cited(f'{REQ}/assets', live, 5))}; "
                       f"dead: {b.cited(f'{REQ}/missing.json', dead, 3)}"),
           "record-names": b.recorded(f"{REQ}/notes.txt")}
    b.remove(dead)
    out["retarget"] = page_move(b, live, 3, f"{REQ}/notes.txt", f"{REQ}/texts/notes.txt")
    return out


def row_5(b: Bench) -> dict:
    b.file("ROADMAP")
    live = b.page("r.md", "# R\n\nSee [r](../../ROADMAP).\n")
    b.names()
    out = {"check-references": f"live: {b.check(live, 3)}", "--cited": f"live: {b.cited('ROADMAP', live, 3)}",
           "record-names": b.recorded("ROADMAP")}
    b.move("ROADMAP", "docs/ROADMAP")
    out["check-references"] += f"; dead: {b.check(live, 3)}"
    out["--cited"] += f"; dead: {b.cited('ROADMAP', live, 3)}"
    advice = advice_at(check_as_found(b.definition), live, 3)
    code, _ = run_named(b.definition, advice, new_page="docs/ROADMAP")
    rewritten = "rewritten" if "docs/ROADMAP" in (b.root / live).read_text() else "untouched"
    out["retarget"] = f"by the command the message names: {rewritten}, exit {code}; then {b.after(live, 3)}"
    return out


def row_6(b: Bench) -> dict:
    outside = b.root.parent / "outside.json"
    write(outside, "{}\n")
    live = b.page("r.md", "# R\n\nSee [f](../../../outside.json).\n")
    b.names()
    out = {"check-references": f"live: {b.check(live, 3)}", "--cited": b.cited("../outside.json", live, 3),
           "record-names": b.recorded("../outside.json")}
    outside.rename(b.root.parent / "moved.json")
    advice = advice_at(check_as_found(b.definition), live, 3)
    out["check-references"] += f"; dead: {b.check(live, 3)}"
    named = "the message names a command" if "`stdo" in advice else "the message names no command"
    out["retarget"] = f"{named}; {b.outcome(b.retarget('../outside.json', '../moved.json'), live, 3)}"
    return out


def row_7(b: Bench) -> dict:
    b.page("NOTES.MD", "# Notes\n\n## Intro\n\nHello.\n")
    live = b.page("r.md", "# R\n\nSee [a](NOTES.MD#intro).\n")
    dead = b.page("d.md", "# D\n\nSee [b](NOTES.MD#nope).\n")
    b.names()
    out = {"check-references": f"live: {b.check(live, 3)}; dead: {b.check(dead, 3)}",
           "--cited": b.cited(f"{REQ}/NOTES.MD#intro", live, 3), "record-names": b.recorded(f"{REQ}/NOTES.MD")}
    b.remove(dead)
    out["retarget"] = page_move(b, live, 3, f"{REQ}/NOTES.MD", f"{REQ}/MEMO.MD")
    return out


def row_8(b: Bench) -> dict:
    b.page("Notes.md", "# Notes\n\n## Intro\n\nHello.\n")
    live = b.page("r.md", "# R\n\nSee [a](Notes.md#intro).\n")
    other = b.page("o.md", "# O\n\nSee [a](notes.md#intro).\n")
    b.names()
    out = {"check-references": f"live: {b.check(live, 3)}; other letter case: {b.check(other, 3)}",
           "--cited": f"live: {b.cited(f'{REQ}/Notes.md#intro', live, 3)}; "
                      f"other letter case: {b.cited(f'{REQ}/Notes.md#intro', other, 3)}",
           "record-names": b.recorded(f"{REQ}/Notes.md")}
    advice = advice_at(check_as_found(b.definition), other, 3)
    fixed = "[a](Notes.md#intro)"
    b.page("o.md", f"# O\n\nSee {fixed}.\n")
    out["retarget"] = (f"no move: the message writes {'the name as the file system holds it' if fixed in advice else advice}"
                       f"; written so, {b.check(other, 3)}")
    return out


def row_9(b: Bench) -> dict:
    live = b.page("r.md", "# R\n\nSee [p](/specification/requirements/water.md#pond-water).\n")
    dead = b.page("d.md", "# D\n\nSee [g](/specification/requirements/gone.md).\n")
    b.names()
    out = {"check-references": f"live: {b.check(live, 3)}; dead: {b.check(dead, 3)}",
           "--cited": b.cited(f"{REQ}/water.md#pond-water", live, 3), "record-names": b.recorded(f"{REQ}/water.md")}
    b.remove(dead)
    out["retarget"] = page_move(b, live, 3)
    return out


def row_10(b: Bench) -> dict:
    page = b.page("r.md", "# R\n\nSee [h](https://example.com/water.md).\n\nSee <mailto:a@example.com>.\n\n"
                          "See [f](file:///tmp/water.md).\n\nSee [s](//host/water.md).\n\nSee [n](notes:2024.md).\n")
    b.names()
    out = {"check-references": same(*(b.check(page, line) for line in (3, 5, 7, 9, 11))),
           "--cited": same(*(b.cited(f"{REQ}/water.md", page, line) for line in (3, 7, 9))), "record-names": "n/a"}
    out["retarget"] = page_move(b, page, 3)
    return out


def row_11(b: Bench) -> dict:
    page = b.page("r.md", "# R\n\nSee [a]().\n\nSee [b](#).\n\nSee [c](?q=1).\n\nSee [d](<>).\n")
    b.names()
    out = {"check-references": same(*(b.check(page, line) for line in (3, 5, 7, 9))),
           "--cited": same(*(b.cited(page, page, line) for line in (3, 5, 7, 9))), "record-names": "n/a"}
    out["retarget"] = page_move(b, page, 3, page, f"{REQ}/s.md", where=f"{REQ}/s.md")
    return out


PLACEHOLDERS = {
    "markdown": ["[a]({page})", "[b](water.md#{anchor})", "[c](gone.md#{anchor})", "[d](gone-{lang}.md)",
                 "[e](gone.md?team={team})", "[h](water.md#search-and-replace-with-regular-expressions)"],
    "html": ['<a href="{page}">a</a>', '<img src="water.md#{anchor}" alt="b">', '<a href="gone.md#{anchor}">c</a>',
             '<img src="gone-{size}.png" alt="d">', '<a href="gone.md?team={team}">e</a>',
             '<a href="water.md#search-and-replace-with-regular-expressions">h</a>'],
}


def placeholder_row(b: Bench, kind: str) -> dict:
    page = b.page("r.md", "# R\n\n" + "\n\n".join(f"See {link}." for link in PLACEHOLDERS[kind]) + "\n")
    b.names()
    c = {line: b.check(page, line) for line in (3, 5, 7, 9, 11, 13)}
    out = {
        "check-references": (f"whole path: {c[3]}; whole fragment: {c[5]}, or {c[7]} where the path is dead; "
                             f"inside a name or a query: {same(c[9], c[11])} where dead, {c[13]} where live"),
        "--cited": f"whole fragment: {b.cited(f'{REQ}/water.md', page, 5)} under its page",
        "record-names": "n/a",
    }
    b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
    result = b.retarget(f"{REQ}/water.md", f"{REQ}/ponds.md")
    out["retarget"] = (f"whole fragment: path {b.outcome(result, page, 5)}; whole path: {b.outcome(result, page, 3)}"
                       f"{b.status(result)}")
    return out


def row_12(b: Bench) -> dict:
    return placeholder_row(b, "markdown")


def row_13(b: Bench) -> dict:
    return placeholder_row(b, "html")


def row_14(b: Bench) -> dict:
    page = b.page("r.md", "# R\n\nSee [a][r], [r][] and [r].\n\n[r]: water.md#pond-water\n")
    b.names()
    listing = [item["line"] for item in cited_by(b.definition, f"{REQ}/water.md#pond-water")["citations"]
               if item["path"] == page]
    out = {"check-references": f"definition: {b.check(page, 5)}; use: {b.check(page, 3)}",
           "--cited": "listed once, at the definition" if listing == [5] else f"listed at lines {listing}",
           "record-names": b.recorded(f"{REQ}/water.md")}
    out["retarget"] = f"the definition {page_move(b, page, 5)}"
    return out


def row_15(b: Bench) -> dict:
    b.file(f"{REQ}/diagram.png", PNG)
    b.file(f"{REQ}/notes.txt")
    b.file(f"{REQ}/clip.mp4")
    b.page("frame.html", "<html><body><p>Frame</p></body></html>\n")
    live = b.page("r.md", '# R\n\nSee <a href="water.md#pond-water">a</a>.\n\nSee <img src="diagram.png" alt="b">.\n\n'
                          'See <link href="notes.txt">.\n\nSee <video src="clip.mp4"></video>.\n\n'
                          'See <iframe src="frame.html"></iframe>.\n')
    html = b.page("r.html", '<html><body>\n<p><a href="water.md#pond-water">a</a></p>\n</body></html>\n')
    dead = b.page("d.md", '# D\n\nSee <a href="gone.md">a</a>.\n\nSee <audio src="gone.mp3"></audio>.\n')
    b.names()
    out = {"check-references": (f"live: {same(*(b.check(live, line) for line in (3, 5, 7, 9, 11)), b.check(html, 2))}; "
                                f"dead: {same(b.check(dead, 3), b.check(dead, 5))}"),
           "--cited": same(b.cited(f"{REQ}/notes.txt", live, 7), b.cited(f"{REQ}/water.md#pond-water", html, 2)),
           "record-names": b.recorded(f"{REQ}/water.md")}
    b.remove(dead)
    out["retarget"] = page_move(b, live, 7, f"{REQ}/notes.txt", f"{REQ}/texts/notes.txt")
    return out


def row_16(b: Bench) -> dict:
    for name in ("small.png", "large.png", "poster.png"):
        b.file(f"{REQ}/{name}", PNG)
    b.file(f"{REQ}/doc.pdf")
    live = b.page("r.md", '# R\n\nSee <img srcset="small.png 1x, large.png 2x" alt="a">.\n\n'
                          'See <object data="doc.pdf"></object>.\n\nSee <video poster="poster.png"></video>.\n')
    dead = b.page("d.md", '# D\n\nSee <img srcset="gone.png 1x" alt="a">.\n\nSee <object data="gone.pdf"></object>.\n')
    b.names()
    out = {"check-references": (f"live: {same(*(b.check(live, line) for line in (3, 5, 7)))}; "
                                f"dead: {same(b.check(dead, 3), b.check(dead, 5))}"),
           "--cited": same(b.cited(f"{REQ}/large.png", live, 3), b.cited(f"{REQ}/doc.pdf", live, 5)),
           "record-names": "n/a"}
    b.remove(dead)
    out["retarget"] = page_move(b, live, 3, f"{REQ}/large.png", f"{REQ}/img/large.png")
    return out


def row_17(b: Bench) -> dict:
    b.page("my page.md", "# My page\n\n## Part\n\nText.\n")
    b.file(f"{REQ}/my data.json", b"{}\n")
    page = b.page("r.md", "# R\n\nSee [a](my page.md#part).\n\nSee [b](my data.json).\n")
    b.names()
    out = {"check-references": same(b.check(page, 3), b.check(page, 5)),
           "--cited": same(b.cited(f"{REQ}/my page.md", page, 3), b.cited(f"{REQ}/my data.json", page, 5)),
           "record-names": b.recorded(f"{REQ}/my page.md")}
    out["retarget"] = page_move(b, page, 5, f"{REQ}/my data.json", f"{REQ}/our data.json")
    return out


def row_18(b: Bench) -> dict:
    page = b.page("r.md", "# R\n\nSee \\[d](water.md).\n")
    b.names()
    found, _ = b.citations(page, 3)
    out = {"check-references": f"{b.check(page, 3)}, as a bare path" if [c.form for c in found] == ["path"]
           else b.check(page, 3),
           "--cited": b.cited(f"{REQ}/water.md", page, 3), "record-names": b.recorded(f"{REQ}/water.md")}
    out["retarget"] = page_move(b, page, 3)
    return out


def row_19(b: Bench) -> dict:
    b.file(f"{REQ}/notes.txt")
    b.file(f"{REQ}/data.json", b"{}\n")
    live = b.page("r.md", "# R\n\nSee <water.md#pond-water>.\n\nSee <notes.txt>.\n\nSee <data.json>.\n")
    dead = b.page("d.md", "# D\n\nSee <gone.json>.\n")
    b.names()
    out = {"check-references": f"live: {same(*(b.check(live, line) for line in (3, 5, 7)))}; dead: {b.check(dead, 3)}",
           "--cited": same(b.cited(f"{REQ}/data.json", live, 7), b.cited(f"{REQ}/water.md#pond-water", live, 3)),
           "record-names": b.recorded(f"{REQ}/water.md")}
    b.remove(dead)
    out["retarget"] = page_move(b, live, 7, f"{REQ}/data.json", f"{REQ}/json/data.json")
    return out


def row_20(b: Bench) -> dict:
    b.file("docs/ROADMAP")
    page = b.page("r.md", "# R\n\nSee <docs/ROADMAP>.\n")
    b.names()
    out = {"check-references": b.check(page, 3), "--cited": b.cited("docs/ROADMAP", page, 3), "record-names": "n/a"}
    out["retarget"] = page_move(b, page, 3, "docs/ROADMAP", "plans/ROADMAP")
    return out


def row_21(b: Bench) -> dict:
    live = b.page("r.md", "# R\n\nSee water.md#pond-water for it.\n\nSee specification/requirements/water.md too.\n")
    dead = b.page("d.md", "# D\n\nSee water.md#nope for it.\n")
    b.names()
    out = {"check-references": f"live: {same(b.check(live, 3), b.check(live, 5))}; dead: {b.check(dead, 3)}",
           "--cited": same(b.cited(f"{REQ}/water.md#pond-water", live, 3), b.cited(f"{REQ}/water.md", live, 5)),
           "record-names": b.recorded(f"{REQ}/water.md")}
    b.remove(dead)
    out["retarget"] = page_move(b, live, 3)
    return out


def row_22(b: Bench) -> dict:
    b.page("gone.md", "# Gone\n\n## Part\n\nText.\n")
    page = b.page("r.md", "# R\n\nSee gone.md for it.\n")
    b.names()
    b.remove(f"{REQ}/gone.md")
    b.names()
    out = {"check-references": b.check(page, 3), "--cited": b.cited(f"{REQ}/gone.md", page, 3),
           "record-names": "the gone page kept" if b.recorded(f"{REQ}/gone.md") != "not recorded" else "dropped"}
    b.page("ponds.md", "# Ponds\n\n## Part\n\nText.\n")
    b.names()
    result = b.retarget(f"{REQ}/gone.md", f"{REQ}/ponds.md")
    out["retarget"] = f"{b.outcome(result, page, 3)}{b.status(result)}; then {b.after(page, 3)}"
    return out


def row_23(b: Bench) -> dict:
    b.file(f"{REQ}/notes.txt")
    page = b.page("r.md", "# R\n\nSee notes.txt here.\n\nSee nowhere.md here.\n")
    b.names()
    out = {"check-references": same(b.check(page, 3), b.check(page, 5)),
           "--cited": b.cited(f"{REQ}/notes.txt", page, 3), "record-names": "n/a"}
    out["retarget"] = page_move(b, page, 3, f"{REQ}/notes.txt", f"{REQ}/texts/notes.txt")
    return out


def method_source(b: Bench) -> Path:
    with_tenant(b.definition, implementation=["./build_tenants/main/src/#code", "./build_tenants/main/payload/"])
    standards = b.root / "build_tenants/main/payload/standards"
    write(standards / "SPEC_METHOD.md", "# Spec Method\n\n## Reference binding\n\nThe rule.\n")
    write(standards / "GLOSSARY.md", "# Glossary\n\n## Defined terms\n\nWords.\n")
    return standards


def row_24(b: Bench) -> dict:
    method_source(b)
    live = b.page("r.md", "# R\n\nUnder GLOSSARY, Defined terms apply.\n")
    dead = b.page("d.md", "# D\n\nUnder GLOSSARY, Nothing Here apply.\n")
    b.names()
    glossary = "build_tenants/main/payload/standards/GLOSSARY.md"
    out = {"check-references": f"live: {b.check(live, 3)}; dead: {b.check(dead, 3)}",
           "--cited": b.cited(f"{glossary}#defined-terms", live, 3), "record-names": b.recorded(glossary)}
    b.remove(dead)
    out["retarget"] = page_move(b, live, 3, glossary, "build_tenants/main/payload/standards/LEXICON.md")
    return out


def row_25(b: Bench) -> dict:
    standards = method_source(b)
    write(standards / "GLOSSARY_TERMS.md", "# Glossary terms\n\n## Defined terms\n\nWords.\n")
    page = b.page("r.md", "# R\n\nUnder GLOSSARY_TERMS, defined terms apply.\n\nUnder glossary_terms, Defined terms apply.\n")
    b.names()
    glossary = "build_tenants/main/payload/standards/GLOSSARY_TERMS.md"
    out = {"check-references": same(b.check(page, 3), b.check(page, 5)),
           "--cited": same(b.cited(f"{glossary}#defined-terms", page, 3), b.cited(f"{glossary}#defined-terms", page, 5)),
           "record-names": "n/a"}
    b.move(glossary, "build_tenants/main/payload/standards/LEXICON.md")
    result = b.retarget(glossary, "build_tenants/main/payload/standards/LEXICON.md")
    out["retarget"] = f"member name {same(b.outcome(result, page, 3), b.outcome(result, page, 5))}{b.status(result)}"
    return out


def row_26(b: Bench) -> dict:
    b.page("fees.md", "# Fees\n\n## REQ-001 Fees\n\nPay.\n")
    page = b.page("r.md", "# R\n\nUnder REQ-001 the fee applies.\n\nSee [x](fees.md#req-001-fees).\n")
    dead = b.page("d.md", "# D\n\nUnder REQ-999 nothing.\n")
    b.names()
    out = {"check-references": f"live: {b.judged(page, 3)}; dead: {b.judged(dead, 3)}",
           "--cited": b.cited("REQ-001", page, 3)}
    record = json.loads(rb.names_path(b.definition).read_text())
    out["record-names"] = "ids recorded" if "REQ-001" in json.dumps(record.get("ids", {})) else "ids not recorded"
    b.remove(dead)
    b.page("fees.md", "# Fees\n\nNone.\n")
    b.page("charges.md", "# Charges\n\n## REQ-001 Fees\n\nPay.\n")
    result = b.retarget("REQ-001", None)
    out["retarget"] = (f"`retarget REQ-001`: a link to its heading {b.outcome(result, page, 5)}, the id itself "
                       f"{b.outcome(result, page, 3)}{b.status(result)}")
    return out


def row_27(b: Bench) -> dict:
    page = b.page("r.md", "# R\n\n## Family\n\nIts premises are: (a) one outcome; (b) work.\n\nThe premise (a) holds.\n")
    dead = b.page("d.md", "# D\n\n## Family\n\nIts premises are: (a) one outcome; (b) work.\n\nThe premise (c) holds.\n")
    b.names()
    record = json.loads(rb.names_path(b.definition).read_text())
    labels = [name for name in record["pages"].get(page, []) if "(" in name]
    return {"check-references": f"live: {b.judged(page, 7)}; dead: {b.judged(dead, 7)}",
            "--cited": "n/a", "retarget": "n/a", "record-names": "labels recorded" if labels else "labels not recorded"}


def mention_row(b: Bench, page: str, lines: tuple[int, ...]) -> dict:
    b.names()
    out = {"check-references": same(*(b.check(page, line) for line in lines)),
           "--cited": same(*(b.cited(f"{REQ}/water.md", page, line) for line in lines)), "record-names": "n/a"}
    b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
    result = b.retarget(f"{REQ}/water.md", f"{REQ}/ponds.md")
    out["retarget"] = f"{same(*(b.outcome(result, page, line) for line in lines))}{b.status(result)}"
    return out


def row_28(b: Bench) -> dict:
    page = b.page("r.md", "# R\n\nSee `water.md` in code.\n\n```\n[x](water.md)\n```\n\n<!-- [y](water.md) -->\n")
    return mention_row(b, page, (3, 6, 9))


def row_29(b: Bench) -> dict:
    pages = [b.page("notes.txt", "See water.md.\n"), b.page("tool.py", "PATH = 'water.md'\n"),
             b.page("conf.yaml", "see: water.md\n"), b.page("data.json", '{"see": "water.md"}\n')]
    b.names()
    out = {"check-references": same(*(b.check(page, 1) for page in pages)),
           "--cited": same(*(b.cited(f"{REQ}/water.md", page, 1) for page in pages)), "record-names": "n/a"}
    b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
    result = b.retarget(f"{REQ}/water.md", f"{REQ}/ponds.md")
    out["retarget"] = f"{same(*(b.outcome(result, page, 1) for page in pages))}{b.status(result)}"
    return out


def row_30(b: Bench) -> dict:
    b.amend(lambda document: document["constitution"].update(additional_authorities=["./specification/gone.md"]))
    b.names()
    goals = b.json_line("./specification/GOALS.md")
    out = {"check-references": (f"live: {b.check('stdo_default.json', goals)}; "
                                f"dead: {b.check('stdo_default.json', b.json_line('./specification/gone.md'))}"),
           "--cited": b.cited("specification/GOALS.md", "stdo_default.json", goals),
           "record-names": b.recorded("specification/GOALS.md")}
    b.amend(lambda document: document["constitution"].update(additional_authorities=[]))
    out["retarget"] = page_move(b, "stdo_default.json", b.json_line("./specification/GOALS.md"),
                                "specification/GOALS.md", "specification/AIMS.md")
    return out


def row_31(b: Bench) -> dict:
    b.file("specification/auth.json", b"{}\n")
    own = json.loads(b.definition.read_text())["product"]["definition_id"]
    values = ["./specification/auth.json", "./specification/gone.json", "./specification/PRODUCT.md#frames",
              "./specification/PRODUCT.md#nope", "#/constitution/stdo/basis", "urn:example:authority",
              "./specification/requirements/", own]
    b.amend(lambda document: document["constitution"].update(additional_authorities=values))
    b.names()
    c = {value: b.check("stdo_default.json", b.json_line(value)) for value in values}
    out = {"check-references": (f"a file: {c[values[0]]}, or {c[values[1]]} where it is missing; a page with a "
                                f"fragment: {c[values[2]]}, or {c[values[3]]} where the page holds no such anchor; "
                                f"a fragment alone: {c[values[4]]}; a URI with a scheme: {c[values[5]]}; "
                                f"the definition's own id: {c[values[7]]}; a folder: {c[values[6]]}"),
           "--cited": b.cited("specification/auth.json", "stdo_default.json", b.json_line(values[0])),
           "record-names": "n/a"}
    line = b.json_line(values[0])
    b.amend(lambda document: document["constitution"].update(
        additional_authorities=[value for value in values if value != "./specification/PRODUCT.md#nope"]))
    out["retarget"] = page_move(b, "stdo_default.json", line, "specification/auth.json", "specification/rules/auth.json")
    return out


def row_32(b: Bench) -> dict:
    values = {"see": f"{REQ}/water.md#pond-water", "gone": f"{REQ}/water.md#nope", "slash": f"{REQ}/water.md#/x"}
    b.amend(lambda document: document["product"].update(notes=values))
    b.names()
    lines = {key: b.json_line(value) for key, value in values.items()}
    out = {"check-references": (f"live: {b.check('stdo_default.json', lines['see'])}; dead: "
                                f"{same(b.check('stdo_default.json', lines['gone']), b.check('stdo_default.json', lines['slash']))}"),
           "--cited": b.cited(f"{REQ}/water.md#pond-water", "stdo_default.json", lines["see"]), "record-names": "n/a"}
    b.amend(lambda document: document["product"].update(notes={"see": values["see"]}))
    out["retarget"] = page_move(b, "stdo_default.json", b.json_line(values["see"]))
    return out


def row_33(b: Bench) -> dict:
    from test_reference_binding import BASIS_STANDARDS, lawful_templates, new_project
    (b.root.parent / "basis").mkdir()
    _, definition, store = new_project(b.root.parent / "basis", lawful_templates(), BASIS_STANDARDS)
    b.definition, b.root, b.store = definition, definition.parent, store
    b.amend(lambda document: document["constitution"].update(entrypoints=[
        {"basis": "#/constitution/stdo/basis", "uri": "standards/SPEC_METHOD.md#reference-binding"},
        {"basis": "#/constitution/stdo/basis", "uri": "standards/NO_SUCH.md"}]))
    live = b.json_line("standards/SPEC_METHOD.md#reference-binding")
    out = {"check-references": (f"live: {b.check('stdo_default.json', live)}; "
                                f"dead: {b.check('stdo_default.json', b.json_line('standards/NO_SUCH.md'))}"),
           "--cited": b.cited("standards/SPEC_METHOD.md#reference-binding", "stdo_default.json", live),
           "retarget": "n/a", "record-names": "n/a"}
    return out


def row_34(b: Bench) -> dict:
    adr = b.page("ADR-001-ponds.md", (
        "# ADR-001 Ponds\n\n| Field | Value |\n|-------|-------|\n| `Status:` | `superseded` |\n"
        "| `Superseded by:` | ADR-002 |\n\n## Decision\n\nSee [the pond](../../../../specification/requirements/water.md#pond-water)"
        " and [the gone](../../../../specification/requirements/gone.md).\n"
    ), folder="build_tenants/main/design/adrs")
    b.names()
    found, targets = b.citations(adr, 10)
    live = [citation for citation in found if targets.resolves(citation)]
    out = {"check-references": f"live: {'resolves' if live else 'no destination'}; dead: {b.check(adr, 10)}",
           "--cited": b.cited(f"{REQ}/water.md#pond-water", adr, 10), "record-names": b.recorded(adr)}
    b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
    result = b.retarget(f"{REQ}/water.md", f"{REQ}/ponds.md")
    out["retarget"] = f"{b.outcome(result, adr, 10)}{b.status(result)}"
    return out


def row_35(b: Bench) -> dict:
    # the frame generator's README, beside its inputs: its marked regions are generated
    b.file("build_tenants/main/src/standards/frames/FRAME_INPUTS.json", b"{}\n")
    page = b.page("README.md", "# R\n\n<!-- frame-common:start -->\n"
                               "See [g](../../../../specification/requirements/gone.md) and "
                               "[w](../../../../specification/requirements/water.md).\n"
                               "<!-- frame-common:end -->\n", folder="build_tenants/main/src/standards")
    b.names()
    out = {"check-references": b.check(page, 4), "--cited": b.cited(f"{REQ}/water.md", page, 4), "record-names": "n/a"}
    b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
    result = b.retarget(f"{REQ}/water.md", f"{REQ}/ponds.md")
    out["retarget"] = f"{b.outcome(result, page, 4)}{b.status(result)}"
    return out


def row_36(b: Bench) -> dict:
    # a frame pair copied to a requirements page, a pair indented in the generator's README, and the
    # bootstrap block in a template that is no declared target: none opens a region
    b.file("build_tenants/main/src/standards/frames/FRAME_INPUTS.json", b"{}\n")
    copied = b.page("r.md", "# R\n\n<!-- frame-common:start -->\n## Kept heading\n\nSee [w](water.md).\n\n"
                            "See [g](gone.md).\n<!-- frame-common:end -->\n")
    indented = b.page("README.md", "# S\n\n  <!-- frame-index:start -->\n"
                                   "See [w](../../../../specification/requirements/water.md).\n\n"
                                   "See [g](../../../../specification/requirements/gone.md).\n"
                                   "  <!-- frame-index:end -->\n", folder="build_tenants/main/src/standards")
    template = b.page("AGENTS_TEMPLATE.md", "<!-- STDO_BOOTSTRAP_START -->\nSee [w](../../../specification/requirements/"
                                            "water.md).\n\nSee [g](../../../specification/requirements/gone.md).\n"
                                            "<!-- STDO_BOOTSTRAP_END -->\n", folder="build_tenants/main/design")
    b.names()
    record = json.loads(rb.names_path(b.definition).read_text())
    out = {"check-references": (f"live: {same(b.check(copied, 6), b.check(indented, 4), b.check(template, 2))}; "
                                f"dead: {same(b.check(copied, 8), b.check(indented, 6), b.check(template, 4))}"),
           "--cited": same(*(b.cited(f"{REQ}/water.md", page, line)
                             for page, line in ((copied, 6), (indented, 4), (template, 2)))),
           "record-names": "names recorded" if "kept-heading" in record["pages"].get(copied, []) else "not recorded"}
    b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
    result = b.retarget(f"{REQ}/water.md", f"{REQ}/ponds.md")
    outcomes = same(*(b.outcome(result, page, line) for page, line in ((copied, 6), (indented, 4), (template, 2))))
    after = same(b.after(copied, 6), b.check(indented, 4), b.check(template, 2))
    out["retarget"] = f"{outcomes}{b.status(result)}; then {after}"
    return out


LOANS = "# Loans\n\n## REQ-LOAN-001 Fees\n\nFees.\n"


def withdrawn(b: Bench, ident: str = "REQ-LOAN-002") -> str:
    """A page that declared `ident` at a heading, its element removed on purpose and the id and
    heading dropped, so the names record lists the id as withdrawn."""
    loans = b.page("loans.md", LOANS + f"\n## {ident} Terms\n\nTerms.\n")
    b.names()
    b.page("loans.md", LOANS)
    result = record_names(b.definition, write=True, drop=[ident, f"{loans}#{ident.lower()}-terms"], store=b.store)
    assert result["refused"] == [], result["refused"]
    return loans


def kept_withdrawn(b: Bench, ident: str) -> bool:
    record = json.loads(rb.names_path(b.definition).read_text())
    return ident in record.get("withdrawn", []) and ident not in record["ids"]


def row_37(b: Bench) -> dict:
    withdrawn(b)
    page = b.page("r.md", "# R\n\nUnder REQ-LOAN-002 the terms applied.\n")
    advice = " ".join(item["instead"] for item in at(check_as_found(b.definition)["breaches"], page, 3))
    says = "says it was withdrawn" if "REQ-LOAN-002 was withdrawn" in advice else "does not say it was withdrawn"
    names = "names no command" if "`stdo" not in advice and "declare this one" not in advice else "names a command"
    return {"check-references": f"{b.judged(page, 3)}; the message {says} and {names}",
            "--cited": b.cited("REQ-LOAN-002", page, 3),
            "retarget": b.outcome(b.retarget("REQ-LOAN-002", None), page, 3),
            "record-names": "kept withdrawn" if kept_withdrawn(b, "REQ-LOAN-002") else "not kept withdrawn"}


def row_38(b: Bench) -> dict:
    loans = withdrawn(b)
    # declared again at a row of an Id column, then at a list item, then at a heading
    cases = ((f"{REQ}/rows.md", "# Rows\n\n| Id | Rule |\n|----|------|\n| REQ-LOAN-002 | A row. |\n", 5),
             (f"{REQ}/items.md", "# Items\n\n- REQ-LOAN-002: a list item.\n", 3),
             (loans, LOANS + "\n## REQ-LOAN-002 Penalties\n\nOther.\n", 7))
    judged = []
    for path, text, line in cases:
        b.page(Path(path).name, text)
        judged.append(b.judged(path, line))
        if path != loans:
            b.remove(path)
    code, output = run_main_as_found("record-names", "--definition", str(b.definition), "--write")
    listed = "listed as declared again" if f"declared again though withdrawn: REQ-LOAN-002 at {loans}:7" in output else "not listed"
    names = f"{'kept withdrawn' if kept_withdrawn(b, 'REQ-LOAN-002') else 'not kept withdrawn'} and {listed}, exit {code}"
    restored = record_names(b.definition, write=True, restore=["REQ-LOAN-002"], store=b.store)
    record = json.loads(rb.names_path(b.definition).read_text())
    names += "; with `--restore`, " + ("ids recorded" if "REQ-LOAN-002" in record["ids"] and restored["restored"]
                                       else "ids not recorded")
    return {"check-references": f"{same(*judged)}; after `--restore`, {b.judged(loans, 7)}", "--cited": "n/a",
            "retarget": "n/a", "record-names": names}


def row_39(b: Bench) -> dict:
    withdrawn(b, "OPS-001")
    page = b.page("r.md", "# R\n\nUnder OPS-007 the rule applies.\n")
    return {"check-references": b.judged(page, 3), "--cited": b.cited("OPS-007", page, 3), "retarget": "n/a",
            "record-names": "n/a"}


def kept_label(b: Bench, page: str, line: int, result: dict | str, citer: str) -> str:
    """What `retarget` did with a link in a heading's words whose label opens with the moved place's
    name, and what the check says after of the link and of the citation of the heading's anchor."""
    kept = [item for item in (result["kept"] if isinstance(result, dict) else [])
            if (item["path"], item["line"], item["form"]) == (page, line, "label")]
    return (f"{b.outcome(result, page, line)}{', its label kept as written and listed' if kept else ''}"
            f"{b.status(result)}; then {b.after(page, line)}, and the heading's citer {b.check(citer, 3)}")


# The heading's remedy, as the design page writes it: the alias that keeps the heading's anchor, then
# the correction by hand.
HEADING_REMEDY = re.compile(
    r"first keep the heading's anchor: write (<a id=\"([^\"]+)\"></a>) on the line directly after the heading, "
    r"beside any alias already there, since the citation stands in its words and no command rewrites it; then (.+)\Z",
    re.S)


def naming(b: Bench, page: str, line: int) -> str:
    advice = advice_at(check_as_found(b.definition, store=b.store), page, line)
    kept = "keeping the heading's anchor and " if HEADING_REMEDY.match(advice) else ""
    return f"its message {kept}naming {'no command' if '`stdo' not in advice else 'a command'}"


def named(b: Bench, page: str, lines: tuple[int, ...], new: str) -> str:
    """`retarget` as the message at each line names it, the new place given, run once where every line
    names the same command; what it did at each line, and what the check says after."""
    report = check_as_found(b.definition, store=b.store)
    commands = {tuple(repair_from(advice_at(report, page, line), new_page=new)) for line in lines}
    if len(commands) != 1:
        return f"{len(commands)} commands"
    words = [word for word in next(iter(commands))[3:] if not word.startswith("--")]
    result = b.retarget(words[0], words[1])
    return (f"by the command the message names: {same(*(b.outcome(result, page, line) for line in lines))}"
            f"{b.status(result)}; then {same(*(b.after(page, line) for line in lines))}")


def row_40(b: Bench) -> dict:
    other = b.page("h.md", "# H\n\n## [water.md](water.md)\n\nText.\n")
    citer = b.page("c.md", "# C\n\nSee [the heading](h.md#watermd).\n")
    pool = b.page("pool.md", "# Pool\n\n## [pool.md](pool.md)\n\nText.\n")
    pool_citer = b.page("p.md", "# P\n\nSee [the heading](pool.md#poolmd).\n")
    dead = b.page("d.md", "# D\n\n## [gone.md](gone.md)\n\nText.\n")
    b.names()
    out = {"check-references": f"live: {same(b.check(other, 3), b.check(pool, 3))}; dead: {b.check(dead, 3)}",
           "--cited": same(b.cited(f"{REQ}/water.md", other, 3), b.cited(pool, pool, 3)),
           "record-names": same(b.recorded(f"{REQ}/water.md"), b.recorded(pool))}
    b.remove(dead)
    b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
    first = kept_label(b, other, 3, b.retarget(f"{REQ}/water.md", f"{REQ}/ponds.md"), citer)
    b.move(pool, f"{REQ}/lake.md")
    second = kept_label(b, f"{REQ}/lake.md", 3, b.retarget(pool, f"{REQ}/lake.md"), pool_citer)
    out["retarget"] = same(first, second)
    return out


def row_41(b: Bench) -> dict:
    bare = b.page("h.md", "# H\n\n## Notes on water.md\n\nText.\n")
    angle = b.page("g.md", '# G\n\n## See <water.md>\n<a id="older-see"></a>\n\nText.\n')
    fragment = b.page("f.md", "# F\n\n## Notes on water.md#pond-water\n\nText.\n")
    pages = (bare, angle, fragment)
    citer = b.page("c.md", "# C\n\nSee [b](h.md#notes-on-watermd), [a](g.md#see-watermd), [o](g.md#older-see) and "
                           "[f](f.md#notes-on-watermdpond-water).\n")
    b.names()
    out = {"check-references": f"live: {same(*(b.check(page, 3) for page in pages))}; after the move by hand: ",
           "--cited": same(*(b.cited(f"{REQ}/water.md", page, 3) for page in pages)),
           "record-names": b.recorded(f"{REQ}/water.md")}
    b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
    out["check-references"] += same(*(f"{b.check(page, 3)}, {naming(b, page, 3)}" for page in pages))
    result = b.retarget(f"{REQ}/water.md", f"{REQ}/ponds.md")
    out["retarget"] = (f"{same(*(b.outcome(result, page, 3) for page in pages))}{b.status(result)}; then "
                       f"{same(b.after(bare, 3), b.check(angle, 3), b.check(fragment, 3))}, and the heading's citer "
                       f"{b.check(citer, 3)}")
    return out


def row_42(b: Bench) -> dict:
    method_source(b)
    page = b.page("h.md", "# H\n\n## Under GLOSSARY, Defined terms\n\nText.\n")
    citer = b.page("c.md", "# C\n\nSee [h](h.md#under-glossary-defined-terms).\n")
    b.names()
    glossary = "build_tenants/main/payload/standards/GLOSSARY.md"
    lexicon = "build_tenants/main/payload/standards/LEXICON.md"
    out = {"check-references": f"live: {b.check(page, 3)}; after the move by hand: ",
           "--cited": b.cited(f"{glossary}#defined-terms", page, 3), "record-names": b.recorded(glossary)}
    b.move(glossary, lexicon)
    out["check-references"] += f"{b.check(page, 3)}, {naming(b, page, 3)}"
    result = b.retarget(glossary, lexicon)
    out["retarget"] = (f"{b.outcome(result, page, 3)}{b.status(result)}; then {b.after(page, 3)}, and the heading's "
                       f"citer {b.check(citer, 3)}")
    return out


def row_43(b: Bench) -> dict:
    b.file(f"{REQ}/a/notes.txt")
    b.page("terms.md", "# Terms\n\nTerms.\n", folder=f"{REQ}/a")
    page = b.page("x.md", "# X\n\n## [the notes](notes.txt)\n\nNotes.\n\n## See <terms.md>\n\nTerms.\n", folder=f"{REQ}/a")
    citer = b.page("c.md", "# C\n\nSee [n](a/x.md#the-notes) and [t](a/x.md#see-termsmd).\n")
    b.names()
    out = {"check-references": f"live: {same(b.check(page, 3), b.check(page, 7))}; after the move by hand: ",
           "--cited": same(b.cited(f"{REQ}/a/notes.txt", page, 3), b.cited(f"{REQ}/a/terms.md", page, 7)),
           "record-names": b.recorded(page)}
    moved = f"{REQ}/b/x.md"
    b.move(page, moved)
    out["check-references"] += same(b.check(moved, 3), b.check(moved, 7))
    result = b.retarget(page, moved)
    out["retarget"] = (f"the Markdown link {b.outcome(result, moved, 3)}, the path in angle brackets "
                       f"{b.outcome(result, moved, 7)}{b.status(result)}; then the Markdown link {b.after(moved, 3)}, "
                       f"the path in angle brackets is a {b.check(moved, 7)}, and each heading's citer {b.check(citer, 3)}")
    return out


def row_44(b: Bench) -> dict:
    b.file(f"{REQ}/assets/logo.txt")
    page = b.page("h.md", "# H\n\n## [assets, the folder](assets/)\n\nText.\n")
    citer = b.page("c.md", "# C\n\nSee [h](h.md#assets-the-folder).\n")
    dead = b.page("d.md", "# D\n\n## [gone, the folder](gone/)\n\nText.\n")
    b.names()
    out = {"check-references": f"live: {b.check(page, 3)}; dead: {b.check(dead, 3)}",
           "--cited": b.cited(f"{REQ}/assets", page, 3), "record-names": b.recorded(f"{REQ}/assets")}
    b.remove(dead)
    b.move(f"{REQ}/assets", f"{REQ}/media")
    out["retarget"] = kept_label(b, page, 3, b.retarget(f"{REQ}/assets", f"{REQ}/media"), citer)
    return out


def row_45(b: Bench) -> dict:
    rules = b.page("h.md", "# H\n\n## Pond rules\n\nText.\n")
    page = b.page("n.md", "# N\n\n## See [the rules](h.md#pond-rules)\n\nText.\n\n## On h.md#pond-rules\n\nText.\n")
    citer = b.page("c.md", "# C\n\nSee [l](n.md#see-the-rules) and [b](n.md#on-hmdpond-rules).\n")
    b.names()
    out = {"check-references": f"live: {same(b.check(page, 3), b.check(page, 7))}; after the rename by hand: ",
           "--cited": same(b.cited(f"{rules}#pond-rules", page, 3), b.cited(f"{rules}#pond-rules", page, 7)),
           "record-names": b.recorded(rules)}
    b.page("h.md", "# H\n\n## Lake rules\n\nText.\n")
    out["check-references"] += same(b.check(page, 3), b.check(page, 7))
    result = b.retarget(f"{rules}#pond-rules", f"{rules}#lake-rules")
    out["retarget"] = (f"the Markdown link {b.outcome(result, page, 3)}, the bare path {b.outcome(result, page, 7)}"
                       f"{b.status(result)}; then the Markdown link {b.after(page, 3)}, the bare path is a "
                       f"{b.check(page, 7)}, and each heading's citer {b.check(citer, 3)}")
    return out


def row_46(b: Bench) -> dict:
    pond = b.page("my pond.md", "# My pond\n\nStill.\n")
    page = b.page("h.md", "# H\n\n## See [p](my pond.md)\n\nText.\n")
    citer = b.page("c.md", "# C\n\nSee [h](h.md#see-pmy-pondmd).\n")
    b.names()
    out = {"check-references": f"page there: {b.check(page, 3)}, {naming(b, page, 3)}; after the move by hand: ",
           "--cited": b.cited(pond, page, 3), "record-names": b.recorded(pond)}
    b.move(pond, f"{REQ}/ponds2.md")
    out["check-references"] += f"{b.check(page, 3)}, {naming(b, page, 3)}"
    result = b.retarget(pond, f"{REQ}/ponds2.md")
    out["retarget"] = (f"{b.outcome(result, page, 3)}{b.status(result)}; then {b.after(page, 3)}, and the heading's "
                       f"citer {b.check(citer, 3)}")
    return out


def row_47(b: Bench) -> dict:
    b.page("fees.md", "# Fees\n\n## REQ-001 Fees\n\nPay.\n")
    page = b.page("h.md", "# H\n\n## Under REQ-001 rules\n\nText.\n\n## By premise (a)\n\n"
                          "Its premises are: (a) one outcome.\n")
    dead = b.page("d.md", "# D\n\n## Under REQ-999 rules\n\nText.\n\n## By premise (c)\n\n"
                          "Its premises are: (a) one outcome.\n")
    b.page("c.md", "# C\n\nSee [i](d.md#under-req-999-rules) and [l](d.md#by-premise-c).\n")
    b.names()
    return {"check-references": (f"live: {same(b.judged(page, 3), b.judged(page, 7))}; dead: "
                                 f"{same(b.judged(dead, 3), b.judged(dead, 7))}, "
                                 f"{same(naming(b, dead, 3), naming(b, dead, 7))}"),
            "--cited": b.cited("REQ-001", page, 3), "retarget": "n/a", "record-names": "n/a"}


def row_48(b: Bench) -> dict:
    page = b.page("h.md", "# H\n\n## [water.md](water.md#pond-water)\n\nText.\n")
    citer = b.page("c.md", "# C\n\nSee [h](h.md#watermd).\n")
    b.names()
    out = {"check-references": f"live: {b.check(page, 3)}; after the move by hand: ",
           "--cited": b.cited(f"{REQ}/water.md#pond-water", page, 3), "record-names": b.recorded(f"{REQ}/water.md")}
    b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
    advice = advice_at(check_as_found(b.definition, store=b.store), page, 3)
    printed = re.match(r"write \[([^\]]*)\]\(", advice)
    out["check-references"] += (f"{b.check(page, 3)}, the link its message writes "
                                f"{'keeping the label as written' if printed and printed[1] == 'water.md' else 'relabelled'}")
    out["retarget"] = kept_label(b, page, 3, b.retarget(f"{REQ}/water.md", f"{REQ}/ponds.md"), citer)
    return out


def row_49(b: Bench) -> dict:
    page = b.page("h.md", "# H\n\n## Notes on `water.md`\n\nText.\n")
    citer = b.page("c.md", "# C\n\nSee [h](h.md#notes-on-watermd).\n")
    b.names()
    out = {"check-references": f"{b.check(page, 3)}; after the move by hand, ",
           "--cited": b.cited(f"{REQ}/water.md", page, 3), "record-names": "n/a"}
    b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
    report = check_as_found(b.definition, store=b.store)
    record = rb.names_path(b.definition).name
    gone = advice_at(report, record, next(item["line"] for item in report["breaches"] if item["text"] == f"{REQ}/water.md"))
    headings = re.search(r"each place that names it in the words of a heading, (.*?), after writing that heading's "
                         r"anchor as an alias", gone)
    out["check-references"] += ("listed by the gone page's message with the heading's alias"
                                if headings and f"{page}:3" in headings[1].split(", ") else "listed as a mention")
    result = b.retarget(f"{REQ}/water.md", f"{REQ}/ponds.md")
    out["retarget"] = f"{b.outcome(result, page, 3)}{b.status(result)}, and the heading's citer {b.check(citer, 3)}"
    return out


def row_50(b: Bench) -> dict:
    method_source(b)
    glossary = "build_tenants/main/payload/standards/GLOSSARY.md"
    lexicon = "build_tenants/main/payload/standards/LEXICON.md"
    page = b.page("r.md", "# R\n\nUnder GLOSSARY, Defined terms apply.\n\n"
                          "See [the terms](../../build_tenants/main/payload/standards/GLOSSARY.md#defined-terms).\n")
    b.names()
    out = {"check-references": f"live: {same(b.check(page, 3), b.check(page, 5))}; after the move by hand: ",
           "--cited": same(b.cited(f"{glossary}#defined-terms", page, 3), b.cited(f"{glossary}#defined-terms", page, 5)),
           "record-names": b.recorded(glossary)}
    b.move(glossary, lexicon)
    out["check-references"] += same(*(f"{b.check(page, line)}, {naming(b, page, line)}" for line in (3, 5)))
    out["retarget"] = named(b, page, (3, 5), lexicon)
    return out


def row_51(b: Bench) -> dict:
    pond = b.page("my pond.md", "# My pond\n\nStill.\n")
    page = b.page("r.md", "# R\n\nSee [p](my pond.md) here.\n")
    b.names()
    out = {"check-references": f"page there: {b.check(page, 3)}, {naming(b, page, 3)}; after the move by hand: ",
           "--cited": b.cited(pond, page, 3), "record-names": b.recorded(pond)}
    b.move(pond, f"{REQ}/ponds2.md")
    out["check-references"] += f"{b.check(page, 3)}, {naming(b, page, 3)}"
    out["retarget"] = named(b, page, (3,), f"{REQ}/ponds2.md")
    return out


# --- rc.20's review: the address a remedy proposes ------------------------------------------------

# An `id` or `name` value of any element, read on lines no heading's alias line is.
_ID_VALUE = re.compile(r"""<[A-Za-z][^<>]*?\s(?:id|name)\s*=\s*["']([^"']+)["']""")


def page_addresses(text: str) -> dict[str, frozenset[tuple[str, int]]]:
    """Each address a page holds, with the elements that answer to it, as the design page's Proposed
    addresses reads them: a heading by its place among the page's headings, with its aliases; any other
    element with an `id` or `name`, by its place among those. Headings and aliases are read as the check
    reads them (`_heading_names`)."""
    read = page_model.of(text)
    lines = list(read.lines)
    held: dict[str, set[tuple[str, int]]] = {}
    alias_lines = set()
    for index, (line, anchor, aliases) in enumerate(rb._heading_names(read)):
        held.setdefault(anchor, set()).add(("heading", index))
        for alias in aliases:
            held.setdefault(alias, set()).add(("heading", index))
        if aliases:
            alias_lines.add(line + 1)
    others = 0
    for number, line in enumerate(lines, 1):
        if number in alias_lines:
            continue
        for match in _ID_VALUE.finditer(line):
            held.setdefault(match[1], set()).add(("element", others))
            others += 1
    return {address: frozenset(elements) for address, elements in held.items()}


def product_addresses(root: Path) -> dict[str, dict[str, frozenset[tuple[str, int]]]]:
    return {path.relative_to(root).as_posix(): page_addresses(path.read_text(encoding="utf-8"))
            for path in sorted(root.rglob("*.md")) if path.is_file()}


def doubled(before: dict, after: dict) -> list[str]:
    """Each address a page holds for two elements after, but not before."""
    return sorted(f"{page}#{address}" for page, held in after.items() for address, elements in held.items()
                  if len(elements) > 1 and len(before.get(page, {}).get(address, ())) <= 1)


def moved_addresses(before: dict, after: dict) -> list[str]:
    """Each address that named one element before and names another after."""
    return sorted(f"{page}#{address}" for page, held in before.items() for address, elements in held.items()
                  if len(elements) == 1 and address in after.get(page, {}) and after[page][address] != elements)


def resolved_elements(definition: Path) -> dict[tuple[str, int, str], tuple[str, frozenset | None]]:
    """(path, line, text) of each citation the check reads that resolves, on every page it reads, with the
    page it resolves into and the element its anchor names there, None where it names no anchor."""
    bound = rb.definition_surfaces(definition)
    pages = rb._read_pages(bound)
    targets = rb._Targets()
    member = rb._members(pages.labels, None, bound.root, bound)
    found = {}
    for path in pages.texts:
        if pages.place_of[path] in rb.SKIPPED_PLACES:
            continue
        citations, _ = rb._citations(bound, pages, path, None, member, targets)
        for citation in citations:
            if citation.rooted or citation.listed or not targets.resolves(citation):
                continue
            anchor = targets.bound(citation)
            element = None
            if anchor and citation.target.suffix.lower() in (".md", ".markdown") and citation.target.is_file():
                element = page_addresses(citation.target.read_text(encoding="utf-8")).get(anchor)
            found[(rb._shown(path, bound.root), citation.line, citation.text)] = (
                rb._shown(citation.target, bound.root), element)
    return found


# `retarget`'s instruction to rename a heading in whose words a rewrite was not made, with the words it
# proposes; and the instruction without words, as rc.20 wrote it
RENAME = re.compile(r"rewrite the heading's line to read (.+?), whose anchor is then (\S+), and write the earlier anchor "
                    r"as an alias, (<a id=\"[^\"]+\"></a>)")
RENAME_UNWORDED = re.compile(r"to rename it, edit the heading by hand, then write the earlier anchor as an alias, "
                             r"(<a id=\"[^\"]+\"></a>)")
COLLISION = " would name "


def renamed_as_written(root: Path, page: str, line: int, heading: str, alias: str) -> tuple[list[str], list[str]]:
    """The heading at `line` of `page` rewritten to `heading` and its earlier anchor written as `alias`,
    beside any alias already there: the addresses each page holds for two elements after, and those
    that name another element after."""
    before = product_addresses(root)
    path = root / page
    lines = path.read_text(encoding="utf-8").split("\n")
    lines[line - 1] = heading
    if line < len(lines) and rb._ALIAS_LINE.match(lines[line]):
        lines[line] = lines[line].rstrip() + " " + alias
    else:
        lines.insert(line, alias)
    path.write_text("\n".join(lines), encoding="utf-8")
    after = product_addresses(root)
    return doubled(before, after), moved_addresses(before, after)


def rename_proposed(b: Bench, result: dict | str, page: str, line: int, form: str, relabel: str = "") -> str:
    """What `retarget` proposes for an item in a heading's words: a rename, applied as written on a copy
    (rc.20's instruction, which names no words, applied with the label `relabel` would be written as),
    and whether it keeps every address; or no rename, and whether it names the collision."""
    if isinstance(result, str):
        return result
    items = [item for item in result["kept"] + result["not_changed"]
             if (item["path"], item["line"], item["form"] == "label") == (page, line, form == "label")]
    if len(items) != 1:
        return f"{len(items)} items"
    reason = items[0]["reason"]
    worded, unworded = RENAME.search(reason), RENAME_UNWORDED.search(reason)
    if not worded and not unworded:
        return "with no rename, the collision named" if COLLISION in reason else "with no rename"
    with tempfile.TemporaryDirectory() as temporary:
        copy = Path(temporary) / "product"
        shutil.copytree(b.root, copy)
        lines = (copy / page).read_text(encoding="utf-8").split("\n")
        heading = worded[1] if worded else lines[line - 1].replace(items[0]["text"], relabel, 1)
        twice, moved = renamed_as_written(copy, page, line, heading, (worded or unworded)[3 if worded else 1])
    return "with a rename that keeps every address" if not twice and not moved else "with a rename that moves an address"


def kept_unrenamed(b: Bench, page: str, line: int, result: dict | str, citers: tuple[str, ...], relabel: str) -> str:
    return (f"{b.outcome(result, page, line)}, its label kept as written and listed "
            f"{rename_proposed(b, result, page, line, 'label', relabel)}{b.status(result)}; then {b.after(page, line)}, "
            f"and each heading's citer {same(*(b.check(citer, 3) for citer in citers))}")


def correcting(b: Bench, page: str, line: int) -> str:
    """The check's message at a citation in a heading's words: the heading's remedy, or the correction by
    hand naming the collision."""
    advice = advice_at(check_as_found(b.definition, store=b.store), page, line)
    if HEADING_REMEDY.match(advice):
        return "its message keeping the heading's anchor and naming " + ("no command" if "`stdo" not in advice else "a command")
    if advice.startswith("correct it by hand") and COLLISION in advice:
        return "its message correcting by hand, naming the collision and " + ("no command" if "`stdo" not in advice else "a command")
    return f"its message: {advice}"


TWO_POLICIES = ("# H\n\n## Travel\n\n### Approval in {words}\n<a id=\"travel-approval\"></a>\n\nBoard approval is "
                "required.\n\n## Expenses\n\n### Approval in {words}\n<a id=\"expense-approval\"></a>\n\nAccounting "
                "approval is sufficient.\n")
BY_ALIASES = "# C\n\nSee [t](h.md#travel-approval) and [e](h.md#expense-approval).\n"


def row_52(b: Bench) -> dict:
    page = b.page("h.md", TWO_POLICIES.format(words="[water.md](water.md)"))
    citer = b.page("c.md", BY_ALIASES)
    b.names()
    out = {"check-references": f"live: {same(b.check(page, 5), b.check(page, 12))}",
           "--cited": same(b.cited(f"{REQ}/water.md", page, 5), b.cited(f"{REQ}/water.md", page, 12)),
           "record-names": b.recorded(f"{REQ}/water.md")}
    b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
    result = b.retarget(f"{REQ}/water.md", f"{REQ}/ponds.md")
    out["retarget"] = kept_unrenamed(b, page, 5, result, (citer,), "ponds.md")
    return out


def row_53(b: Bench) -> dict:
    b.page("travel policy.md", "# Travel policy\n\nTrips.\n")
    page = b.page("h.md", "# H\n\n## Approval [policy](travel policy.md)\n<a id=\"travel-approval\"></a>\n\nBoard "
                          "approval is required.\n\n## Approval policy\n\nAccounting approval is sufficient.\n")
    b.page("c.md", "# C\n\nSee [t](h.md#travel-approval) and [e](h.md#approval-policy).\n")
    b.names()
    return {"check-references": f"page there: {b.check(page, 3)}, {correcting(b, page, 3)}",
            "--cited": b.cited(f"{REQ}/travel policy.md", page, 3), "retarget": "n/a", "record-names": "n/a"}


def row_54(b: Bench) -> dict:
    page = b.page("h.md", TWO_POLICIES.format(words="water.md"))
    citer = b.page("c.md", BY_ALIASES)
    b.names()
    out = {"check-references": f"live: {same(b.check(page, 5), b.check(page, 12))}; after the move by hand: ",
           "--cited": same(b.cited(f"{REQ}/water.md", page, 5), b.cited(f"{REQ}/water.md", page, 12)),
           "record-names": b.recorded(f"{REQ}/water.md")}
    b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
    out["check-references"] += f"{b.check(page, 5)}, {correcting(b, page, 5)}"
    result = b.retarget(f"{REQ}/water.md", f"{REQ}/ponds.md")
    reason = [item["reason"] for item in (result["not_changed"] if isinstance(result, dict) else [])
              if (item["path"], item["line"]) == (page, 5)]
    named_collision = ", its reason naming the collision" if reason and COLLISION in reason[0] else ""
    out["retarget"] = (f"{b.outcome(result, page, 5)}{b.status(result)}{named_collision}; then {b.after(page, 5)}, and each "
                       f"heading's citer {b.check(citer, 3)}")
    return out


def row_55(b: Bench) -> dict:
    page = b.page("h.md", "# H\n\n## 2. Approval\n\nBoard approval is required.\n\n## Approval\n\n"
                          "Accounting approval is sufficient.\n")
    b.page("c.md", "# C\n\nSee [e](h.md#approval).\n")
    b.names()
    judged = b.judged(page, 3)
    found = [item for item in check_as_found(b.definition, store=b.store)["breaches"]
             if (item["path"], item["line"], item["kind"]) == (page, 3, "numbered-heading")]
    advice = found[0]["instead"] if found else ""
    return {"check-references": f"{judged}, its advice " + ("naming the heading that holds the words"
                                                            if COLLISION in advice else f"as written: {advice}"),
            "--cited": "n/a", "retarget": "n/a", "record-names": "n/a"}


def row_56(b: Bench) -> dict:
    page = b.page("h.md", TWO_POLICIES.format(words="policy"))
    b.page("c.md", BY_ALIASES)
    b.names()
    b.page("h.md", TWO_POLICIES.format(words="policy").replace("### Approval in policy\n<a id=\"travel",
                                                                   "### Approval of travel\n<a id=\"travel"))
    report = check_as_found(b.definition, store=b.store)
    record = rb.names_path(b.definition).relative_to(b.root).as_posix()
    name = f"{page}#approval-in-policy-1"
    gone = [item for item in report["breaches"] if item["path"] == record and item["text"] == name]
    if gone:
        b.check(record, gone[0]["line"])
    shown = f"{'breach' if gone else 'no breach'} at the record, {b.stale()}"
    code, output = run_main_as_found("record-names", "--definition", str(b.definition), "--write")
    names = json.loads(rb.names_path(b.definition).read_text())["pages"][page]
    dropped = ("dropped and listed, without `--drop`" if code == 0 and f"drop, no longer kept: {name}: {LEFT}" in output
               and "approval-in-policy-1" not in names else f"exit {code}: {output}")
    return {"check-references": f"after the rename by hand: {shown}", "--cited": "n/a", "retarget": "n/a",
            "record-names": dropped}


def row_57(b: Bench) -> dict:
    page = b.page("h.md", "# H\n\n## Travel\n\n### Approval in [water.md](water.md)\n\nBoard approval is required.\n\n"
                          "## Expenses\n\n### Approval in `ponds.md`\n\nAccounting approval is sufficient.\n")
    citer = b.page("c.md", "# C\n\nSee [t](h.md#approval-in-watermd) and [e](h.md#approval-in-pondsmd).\n")
    b.names()
    out = {"check-references": f"live: {b.check(page, 5)}", "--cited": b.cited(f"{REQ}/water.md", page, 5),
           "record-names": b.recorded(f"{REQ}/water.md")}
    b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
    result = b.retarget(f"{REQ}/water.md", f"{REQ}/ponds.md")
    out["retarget"] = kept_unrenamed(b, page, 5, result, (citer,), "ponds.md")
    return out


def row_58(b: Bench) -> dict:
    page = b.page("h.md", TWO_POLICIES.format(words="`water.md`"))
    citer = b.page("c.md", BY_ALIASES)
    b.names()
    out = {"check-references": f"{b.check(page, 5)}; after the move by hand, ",
           "--cited": b.cited(f"{REQ}/water.md", page, 5), "record-names": "n/a"}
    b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
    report = check_as_found(b.definition, store=b.store)
    record = rb.names_path(b.definition).name
    gone = advice_at(report, record, next(item["line"] for item in report["breaches"] if item["text"] == f"{REQ}/water.md"))
    headings = re.search(r"each place that names it in the words of a heading, (.*?), after writing that heading's "
                         r"anchor as an alias", gone)
    if headings and f"{page}:5" in headings[1].split(", "):
        out["check-references"] += "listed by the gone page's message with the heading's alias"
    elif f"{page}:5" in gone and COLLISION in gone:
        out["check-references"] += "listed by the gone page's message apart, naming the collision"
    else:
        out["check-references"] += "listed as a mention"
    result = b.retarget(f"{REQ}/water.md", f"{REQ}/ponds.md")
    reason = [item["reason"] for item in (result["not_changed"] if isinstance(result, dict) else [])
              if (item["path"], item["line"]) == (page, 5)]
    named_collision = ", its reason naming the collision" if reason and COLLISION in reason[0] else ""
    kept = "; the names record keeps the old page" if isinstance(result, dict) and result["names_record"].get("kept") else ""
    status = f", exit {exit_status(result)}" if isinstance(result, dict) else ""
    out["retarget"] = (f"{b.outcome(result, page, 5)}{status}{named_collision}{kept}, and each heading's citer "
                       f"{b.check(citer, 3)}")
    return out



# rc.21, ruling C's reverse direction: a citation in a heading's words whose correction writes words the check
# does not know, the path to where the page is now, where another heading's words are those words with the new
# path in them. With the later heading holding them, the correction moves its address to the corrected heading; with
# the earlier holding them, its address becomes the anchor of one of two headings of the same words.
LATER_HOLDS = ("# H\n\n## Travel\n\n### Approval in water.md\n\nBoard approval is required.\n\n## Expenses\n\n"
               "### Approval in `ponds.md`\n\nAccounting approval is sufficient.\n")
EARLIER_HOLDS = ("# H\n\n## Expenses\n\n### Approval in `ponds.md`\n\nAccounting approval is sufficient.\n\n"
                 "## Travel\n\n### Approval in water.md\n\nBoard approval is required.\n")
BY_WORDS = "# C\n\nSee [t](h.md#approval-in-watermd) and [e](h.md#approval-in-pondsmd).\n"


def words_taken(b: Bench, text: str, line: int) -> dict:
    page = b.page("h.md", text)
    citer = b.page("c.md", BY_WORDS)
    b.names()
    out = {"check-references": f"live: {b.check(page, line)}; after the move by hand: ",
           "--cited": b.cited(f"{REQ}/water.md", page, line), "record-names": b.recorded(f"{REQ}/water.md")}
    b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
    out["check-references"] += f"{b.check(page, line)}, {correcting(b, page, line)}"
    result = b.retarget(f"{REQ}/water.md", f"{REQ}/ponds.md")
    reason = [item["reason"] for item in (result["not_changed"] if isinstance(result, dict) else [])
              if (item["path"], item["line"]) == (page, line)]
    named_collision = ", its reason naming the collision" if reason and COLLISION in reason[0] else ""
    out["retarget"] = (f"{b.outcome(result, page, line)}{b.status(result)}{named_collision}; then {b.after(page, line)}, "
                       f"and each heading's citer {b.check(citer, 3)}")
    return out


def row_59(b: Bench) -> dict:
    return words_taken(b, LATER_HOLDS, 5)


def row_60(b: Bench) -> dict:
    return words_taken(b, EARLIER_HOLDS, 11)


def row_61(b: Bench) -> dict:
    page = b.page("h.md", "# H\n\n## Approval\n\nAccounting approval is sufficient.\n\n## 2. Approval\n\n"
                          "Board approval is required.\n")
    b.page("c.md", "# C\n\nSee [e](h.md#approval).\n")
    b.names()
    judged = b.judged(page, 7)
    found = [item for item in check_as_found(b.definition, store=b.store)["breaches"]
             if (item["path"], item["line"], item["kind"]) == (page, 7, "numbered-heading")]
    advice = found[0]["instead"] if found else ""
    return {"check-references": f"{judged}, its advice " + ("naming the heading that holds the words"
                                                            if COLLISION in advice else f"as written: {advice}"),
            "--cited": "n/a", "retarget": "n/a", "record-names": "n/a"}


def removed_id(b: Bench, cited: bool) -> tuple[str, str]:
    """A page declaring REQ-LOAN-001 and REQ-LOAN-002 at list items, and a page citing the first, and, where
    `cited`, the second; the names record written; then the second's declaration removed."""
    loans = b.page("loans.md", "# Loans\n\n- REQ-LOAN-001: fees.\n- REQ-LOAN-002: rates.\n")
    page = b.page("r.md", "# R\n\nFees follow REQ-LOAN-001." + (" Rates follow REQ-LOAN-002." if cited else "") + "\n")
    b.names()
    b.page("loans.md", "# Loans\n\n- REQ-LOAN-001: fees.\n")
    return loans, page


def withdrawn_after(b: Bench, ident: str, result: dict) -> str:
    return ("withdrawn and listed" if kept_withdrawn(b, ident) and ident in result["withdrawn"]
            else f"not withdrawn: {result['withdrawn']}")


def row_62(b: Bench) -> dict:
    _, page = removed_id(b, cited=True)
    record = rb.names_path(b.definition).relative_to(b.root).as_posix()
    at_record = [item for item in check_as_found(b.definition)["breaches"]
                 if item["path"] == record and item["text"] == "REQ-LOAN-002"]
    judged = f"{b.judged(page, 3)}, at the citation" + (" and at the record's line" if at_record else "")
    cited = b.cited("REQ-LOAN-002", page, 3)
    first = record_names(b.definition, write=True, store=b.store)
    ids = json.loads(rb.names_path(b.definition).read_text())["ids"]
    kept = "kept" if "REQ-LOAN-002" in ids and first["withdrawn"] == [] else f"not kept: {first['withdrawn']}"
    b.page("r.md", "# R\n\nFees follow REQ-LOAN-001.\n")
    second = record_names(b.definition, write=True, store=b.store)
    return {"check-references": judged, "--cited": cited, "retarget": "n/a",
            "record-names": f"{kept}; after the citation is removed, {withdrawn_after(b, 'REQ-LOAN-002', second)}"}


def row_63(b: Bench) -> dict:
    removed_id(b, cited=False)
    path = rb.names_path(b.definition)
    before = path.read_bytes()
    report = check_as_found(b.definition, store=b.store)
    at_record = [item for item in report["breaches"] if item["text"] == "REQ-LOAN-002"]
    stale = b.stale() if not at_record else f"breaches at the record {at_record}"
    dry = record_names(b.definition, store=b.store)
    listed = ("listed and nothing written" if dry["withdrawn"] == ["REQ-LOAN-002"] and path.read_bytes() == before
              else f"{dry['withdrawn']}, the record {'unchanged' if path.read_bytes() == before else 'written'}")
    code, output = run_main_as_found("record-names", "--definition", str(b.definition), "--write")
    names = ("withdrawn and listed, without `--drop`"
             if code == 0 and "withdraw, never declared again: REQ-LOAN-002" in output and kept_withdrawn(b, "REQ-LOAN-002")
             else f"exit {code}: {output}")
    after = check_as_found(b.definition, store=b.store)
    clean = "no breach" if after["valid"] and after["breaches"] == [] and after["invalid"] == [] else render_text(after)
    return {"check-references": f"{stale}; after the write, {clean}", "--cited": "n/a", "retarget": "n/a",
            "record-names": f"{names}; without `--write`, {listed}"}


SUPERSEDED_ADR = ("# ADR-001 Event ledger\n\n| Field | Value |\n|-------|-------|\n| `Status:` | `{status}` |\n\n"
                  "## Decision\n\nThe ledger holds events.\n\n- DEC-001: one ledger.\n")


def row_64(b: Bench) -> dict:
    folder = "build_tenants/main/design/adrs"
    b.page("ADR-001-event-ledger.md", SUPERSEDED_ADR.format(status="active"), folder=folder)
    page = b.page("r.md", "# R\n\nThe ledger follows DEC-001.\n")
    b.names()
    b.page("ADR-001-event-ledger.md", SUPERSEDED_ADR.format(status="superseded"), folder=folder)
    first = record_names(b.definition, write=True, store=b.store)
    ids = json.loads(rb.names_path(b.definition).read_text())["ids"]
    kept = "kept while cited" if "DEC-001" in ids and "DEC-001" not in first["withdrawn"] else f"not kept: {first['withdrawn']}"
    out = {"check-references": b.judged(page, 3), "--cited": b.cited("DEC-001", page, 3), "retarget": "n/a"}
    b.page("r.md", "# R\n\nThe ledger.\n")
    second = record_names(b.definition, write=True, store=b.store)
    out["record-names"] = f"{kept}; after the citation is removed, {withdrawn_after(b, 'DEC-001', second)}"
    return out


def stale_then_written(b: Bench) -> tuple[str, int, str]:
    """The check's reading of the names record, then `record-names --write` run as the check names it: the
    reading in the table's words, ending `after the write, no breach` where the check then passes clean."""
    stale = b.stale()
    code, output = run_main_as_found("record-names", "--definition", str(b.definition), "--write")
    after = check_as_found(b.definition, store=b.store)
    clean = "no breach" if after["valid"] and after["breaches"] == [] and after["invalid"] == [] else render_text(after)
    return f"{stale}; after the write, {clean}", code, output


def dropped_in(output: str, *names: str) -> bool:
    return all(f"drop, no longer kept: {name}: {LEFT}" in output for name in names)


def row_65(b: Bench) -> dict:
    loans = b.page("loans.md", "# Loans\n\n## REQ-LOAN-001 Fees\n\nFees.\n\n## REQ-LOAN-002 Rates\n\nRates.\n")
    b.page("r.md", "# R\n\nFees follow REQ-LOAN-001.\n")
    b.names()
    b.page("loans.md", "# Loans\n\n## REQ-LOAN-001 Fees\n\nFees.\n")
    path = rb.names_path(b.definition)
    before = path.read_bytes()
    dry = record_names(b.definition, store=b.store)
    anchor = f"{loans}#req-loan-002-rates"
    listed = ("listed and nothing written" if dry["withdrawn"] == ["REQ-LOAN-002"] and path.read_bytes() == before
              and [item["name"] for item in dry["released"] if item["reason"] == LEFT] == [anchor]
              else f"{dry['withdrawn']}, {dry['released']}, the record {'unchanged' if path.read_bytes() == before else 'written'}")
    check, code, output = stale_then_written(b)
    names = ("the id withdrawn and the anchor dropped, listed, without `--drop`"
             if code == 0 and "withdraw, never declared again: REQ-LOAN-002" in output and dropped_in(output, anchor)
             and kept_withdrawn(b, "REQ-LOAN-002") else f"exit {code}: {output}")
    return {"check-references": check, "--cited": "n/a", "retarget": "n/a",
            "record-names": f"{names}; without `--write`, {listed}"}


TRAVEL_EXPENSES = "# H\n\n## Travel\n\nTrips.\n\n## Expenses\n\nReceipts.\n"


def row_66(b: Bench) -> dict:
    page = b.page("h.md", TRAVEL_EXPENSES)
    citer = b.page("c.md", "# C\n\nSee [t](h.md#travel).\n")
    b.names()
    b.page("h.md", "# H\n\n## Expenses\n\nReceipts.\n")
    name = f"{page}#travel"
    record = rb.names_path(b.definition).relative_to(b.root).as_posix()
    at_record = [item for item in check_as_found(b.definition, store=b.store)["breaches"]
                 if item["path"] == record and item["text"] == name]
    judged = f"{b.judged(citer, 3)}, at the citation" + (" and at the record's line" if at_record else "")
    cited = b.cited(name, citer, 3)
    first = record_names(b.definition, write=True, store=b.store)
    kept = "kept" if name in first["kept"] and "travel" in json.loads(rb.names_path(b.definition).read_text())["pages"][page] \
        else f"not kept: {first['kept']}"
    b.page("c.md", "# C\n\nNone.\n")
    second = record_names(b.definition, write=True, store=b.store)
    dropped = ("dropped and listed" if [item["name"] for item in second["released"] if item["reason"] == LEFT] == [name]
               and "travel" not in json.loads(rb.names_path(b.definition).read_text())["pages"][page]
               else f"not dropped: {second['released']}")
    return {"check-references": judged, "--cited": cited, "retarget": "n/a",
            "record-names": f"{kept}; after the citation is removed, {dropped}"}


def row_67(b: Bench) -> dict:
    page = b.page("h.md", "# H\n\n## Travel\n<a id=\"trips\"></a>\n\nTrips.\n")
    b.names()
    b.page("h.md", "# H\n\n## Journeys\n\nTrips.\n")
    check, code, output = stale_then_written(b)
    names = ("the new anchor recorded, the earlier anchor and the alias dropped and listed, without `--drop`"
             if code == 0 and f"add: {page}#journeys" in output and dropped_in(output, f"{page}#travel", f"{page}#trips")
             and json.loads(rb.names_path(b.definition).read_text())["pages"][page] == ["h", "journeys"]
             else f"exit {code}: {output}")
    return {"check-references": check, "--cited": "n/a", "retarget": "n/a", "record-names": names}


def row_68(b: Bench) -> dict:
    page = b.page("h.md", TRAVEL_EXPENSES)
    citer = b.page("c.md", "# C\n\nSee [t](h.md#travel).\n")
    b.names()
    b.page("h.md", TRAVEL_EXPENSES.replace("## Travel", "## Journeys"))
    name = f"{page}#travel"
    report = check_as_found(b.definition, store=b.store)
    record = rb.names_path(b.definition).relative_to(b.root).as_posix()
    at_record = [item for item in report["breaches"] if item["path"] == record and item["text"] == name]
    alias = [item for item in at(report["breaches"], citer, 3) if '<a id="travel"></a>' in item["instead"]]
    judged = (f"{b.judged(citer, 3)}, at the citation" + (" and at the record's line" if at_record else "")
              + (", its message giving the alias" if alias else ""))
    cited = b.cited(name, citer, 3)
    result = record_names(b.definition, write=True, store=b.store)
    kept = "kept" if name in result["kept"] else f"not kept: {result['kept']}"
    return {"check-references": judged, "--cited": cited, "retarget": "n/a", "record-names": kept}


def row_69(b: Bench) -> dict:
    page = b.page("h.md", TRAVEL_EXPENSES)
    citer = b.page("c.md", "# C\n\nThe policy was at `h.md#travel`.\n")
    b.names()
    b.page("h.md", "# H\n\n## Expenses\n\nReceipts.\n")
    cited = b.cited(f"{page}#travel", citer, 3)
    check, code, output = stale_then_written(b)
    names = ("dropped and listed, without `--drop`" if code == 0 and dropped_in(output, f"{page}#travel")
             else f"exit {code}: {output}")
    return {"check-references": check, "--cited": cited, "retarget": "n/a", "record-names": names}


def row_70(b: Bench) -> dict:
    loans = b.page("loans.md", "# Loans\n\nThe rates.\n\n- REQ-LOAN-009: rates.\n")
    b.page("r.md", "# R\n\nNone.\n")
    b.names()
    b.remove(loans)
    record = rb.names_path(b.definition).relative_to(b.root).as_posix()

    def at_record() -> bool:
        return any(item["path"] == record and item["text"] == loans
                   for item in check_as_found(b.definition, store=b.store)["breaches"])

    before = at_record()
    stale = b.stale()
    reasons = b.record_reasons()
    for_id = (", the record not current for its id" if stale.startswith("the record not current")
              and reasons and "REQ-LOAN-009" in reasons[0] else f", {stale}")
    result = record_names(b.definition, write=True, store=b.store)
    after = at_record() and b.record_reasons() == []
    pages = json.loads(rb.names_path(b.definition).read_text())["pages"]
    kept = ("the page kept until a drop names it; its id withdrawn" if loans in result["kept"] and loans in pages
            and result["withdrawn"] == ["REQ-LOAN-009"] and kept_withdrawn(b, "REQ-LOAN-009")
            else f"kept {result['kept']}, withdrawn {result['withdrawn']}")
    here = "breach at the record's line"
    return {"check-references": f"{here if before else 'no breach'}{for_id}; after the write, "
                                f"{here if after else render_text(check_as_found(b.definition, store=b.store))}",
            "--cited": "n/a", "retarget": "n/a", "record-names": kept}


def row_71(b: Bench) -> dict:
    """Two pages moved by hand together, the second (A) cited only by the first's (B) own link: A's entry
    stays, so `retarget` of B keeps B's own link as written, live from the new place."""
    docs, guide = f"{REQ}/docs", f"{REQ}/guide"
    b.page("A.md", "# A\n\n## Annex\n\nText.\n", folder=docs)
    b.page("B.md", "# B\n\n## Scope\n\nSee [the annex](A.md).\n", folder=docs)
    b.page("c.md", "# C\n\nSee [the scope](docs/B.md#scope).\n")
    b.names()
    b.move(f"{docs}/A.md", f"{guide}/A.md")
    b.move(f"{docs}/B.md", f"{guide}/B.md")
    own = f"{guide}/B.md"
    out = {"check-references": b.check(own, 5), "--cited": b.cited(f"{docs}/A.md", own, 5)}
    result = record_names(b.definition, write=True, store=b.store)
    pages = json.loads(rb.names_path(b.definition).read_text())["pages"]
    out["record-names"] = ("the second page kept until `retarget` or a drop names it"
                           if f"{docs}/A.md" in result["kept"] and f"{docs}/A.md" in pages else f"kept {result['kept']}")
    text = (b.root / own).read_text(encoding="utf-8")
    moved = b.retarget(f"{docs}/B.md", own)
    kept = ("the own link kept as written" if (b.root / own).read_text(encoding="utf-8") == text
            else f"the own link rewritten: {(b.root / own).read_text(encoding='utf-8')!r}")
    out["retarget"] = f"{kept}{b.status(moved)}; then {b.after(own, 5)}"
    return out


# a page the check reads and then reports: its anchor line stands a blank line below its heading
ANCHOR_OUT_OF_PLACE = '# Other\n\n## Topic\n\n<a id="subject"></a>\n\nText.\n'


def row_72(b: Bench) -> dict:
    """Row 65's removal beside a page the check reads and then reports: the check lists citers over the pages as
    `record-names` reads them, so the record is not current for the id and the anchor, on the whole Product and
    on the two pages named, with no breach at the record's line, and one write takes both out."""
    loans = b.page("loans.md", "# Loans\n\n## REQ-LOAN-001 Fees\n\nFees.\n\n## REQ-LOAN-002 Rates\n\nRates.\n")
    other = b.page("other.md", ANCHOR_OUT_OF_PLACE)
    b.page("r.md", "# R\n\nFees follow REQ-LOAN-001.\n")
    b.names()
    b.page("loans.md", "# Loans\n\n## REQ-LOAN-001 Fees\n\nFees.\n")
    record = rb.names_path(b.definition).relative_to(b.root).as_posix()
    anchor = f"{loans}#req-loan-002-rates"
    stale = b.stale()
    whole = check_as_found(b.definition, store=b.store)
    named = check_as_found(b.definition, [b.root / loans, b.root / other], store=b.store)
    at_record = [item["text"] for report in (whole, named) for item in report["breaches"] if item["path"] == record]
    reasons = [[item["reason"] for item in report["invalid"] if item["path"] == record] for report in (whole, named)]
    reported = [sorted(item["path"] for item in report["invalid"] if item["path"] != record) for report in (whole, named)]
    both = (all(len(found) == 1 and anchor in found[0] and WRITTEN_BACK.search(found[0]) for found in reasons)
            and "REQ-LOAN-002" in reasons[0][0] and reported == [[other], [other]])
    check = (stale + (", with no breach at the record's line" if not at_record else f", at the record {at_record}")
             + (", on the whole Product and on the two pages named" if both else f", reasons {reasons}, reported {reported}"))
    code, output = run_main_as_found("record-names", "--definition", str(b.definition), "--write")
    after = check_as_found(b.definition, store=b.store)
    only = ("only the other page reported" if after["breaches"] == [] and [item["path"] for item in after["invalid"]] == [other]
            else render_text(after))
    names = ("the id withdrawn and the anchor dropped, listed, without `--drop`"
             if code == 0 and "withdraw, never declared again: REQ-LOAN-002" in output and dropped_in(output, anchor)
             and kept_withdrawn(b, "REQ-LOAN-002") else f"exit {code}: {output}")
    return {"check-references": f"{check}; after the write, {only}", "--cited": "n/a", "retarget": "n/a",
            "record-names": names}


# rc.23, item 1: a moved text's own links, the text cited by nothing. A section `## Sec` holding a link to a page of
# another folder, moved by hand from a/P.md to b/deep/Q.md, as rc.22's closing read found it.
SECTION = "## Sec\n\nSee [x](../other/x.md).\n"


def own_link_row(b: Bench, moving) -> dict:
    """A row whose moved text holds one own link to other/x.md: `moving(b)` makes the page and moves its text by
    hand, returning the page as it stood, a check of the link where it stands after the move by hand, and the
    `retarget` runs with the place the link then stands at."""
    out: dict = {}
    page, line, before_move, run = moving(b)
    target = f"{REQ}/other/x.md"
    out["check-references"] = f"live: {before_move[0]}; after the move by hand: "
    out["--cited"] = f"live: {before_move[1]}; after the move by hand: "
    out["record-names"] = before_move[2]
    out["check-references"] += b.check(page, line)
    out["--cited"] += b.cited(target, page, line)
    out["retarget"] = run()
    return out


def row_73(b: Bench) -> dict:
    def moving(b: Bench):
        b.page("x.md", "# X\n\nText.\n", folder=f"{REQ}/other")
        old = b.page("P.md", f"# P\n\n{SECTION}\n## Keep\n\nKept.\n", folder=f"{REQ}/a")
        new = b.page("Q.md", "# Q\n\nQ text.\n", folder=f"{REQ}/b/deep")
        b.names()
        before = (b.check(old, 5), b.cited(f"{REQ}/other/x.md", old, 5), b.recorded(old))
        b.page("P.md", "# P\n\n## Keep\n\nKept.\n", folder=f"{REQ}/a")
        b.page("Q.md", f"# Q\n\nQ text.\n\n{SECTION}", folder=f"{REQ}/b/deep")

        def run() -> str:
            result = b.retarget(f"{old}#sec", f"{new}#sec")
            return f"{b.outcome(result, new, 7)}{b.status(result)}; then {b.after(new, 7)}"
        return new, 7, before, run
    return own_link_row(b, moving)


def row_74(b: Bench) -> dict:
    b.page("x.md", "# X\n\nText.\n", folder=f"{REQ}/other")
    b.file(f"{REQ}/a/notes.txt")
    words = "## Sec\n\nSee [g](gone.md).\n\nSee [n](notes.txt).\n\n### See <../other/x.md>\n\nT.\n"
    old = b.page("P.md", f"# P\n\n{words}\n## Keep\n\nKept.\n", folder=f"{REQ}/a")
    new = b.page("Q.md", "# Q\n\nQ text.\n", folder=f"{REQ}/b/deep")
    b.names()
    out = {"check-references": f"live: {same(b.check(old, 7), b.check(old, 9))}; dead: {b.check(old, 5)}",
           "--cited": same(b.cited(f"{REQ}/a/gone.md", old, 5), b.cited(f"{REQ}/a/notes.txt", old, 7),
                           b.cited(f"{REQ}/other/x.md", old, 9)),
           "record-names": b.recorded(old)}
    b.page("P.md", "# P\n\n## Keep\n\nKept.\n", folder=f"{REQ}/a")
    b.remove(f"{REQ}/a/notes.txt")
    b.file(f"{REQ}/b/deep/notes.txt")
    b.page("Q.md", f"# Q\n\nQ text.\n\n{words}", folder=f"{REQ}/b/deep")
    result = b.retarget(f"{old}#sec", f"{new}#sec")
    out["retarget"] = (f"the dead link {b.outcome(result, new, 7)}, the file's link {b.outcome(result, new, 9)}, "
                       f"the path in angle brackets {b.outcome(result, new, 11)}{b.status(result)}; then the dead link "
                       f"is a {b.after(new, 7)}, the file's link {b.check(new, 9)}, and the path in angle brackets is a "
                       f"{b.check(new, 11)}")
    return out


def row_75(b: Bench) -> dict:
    def moving(b: Bench):
        b.page("x.md", "# X\n\nText.\n", folder=f"{REQ}/other")
        old = b.page("P.md", "# P\n\nSee [x](../other/x.md).\n", folder=f"{REQ}/a")
        b.names()
        before = (b.check(old, 3), b.cited(f"{REQ}/other/x.md", old, 3), b.recorded(old))
        new = f"{REQ}/b/deep/P.md"
        b.move(old, new)

        def run() -> str:
            result = b.retarget(old, new)
            return f"{b.outcome(result, new, 3)}{b.status(result)}; then {b.after(new, 3)}"
        return new, 3, before, run
    return own_link_row(b, moving)


def row_76(b: Bench) -> dict:
    def moving(b: Bench):
        b.page("x.md", "# X\n\nText.\n", folder=f"{REQ}/other")
        old = b.page("P.md", "# P\n\nSee [x](../other/x.md).\n", folder=f"{REQ}/a")
        b.names()
        before = (b.check(old, 3), b.cited(f"{REQ}/other/x.md", old, 3), b.recorded(old))
        new = f"{REQ}/b/deep/a/P.md"
        b.move(f"{REQ}/a", f"{REQ}/b/deep/a")

        def run() -> str:
            folder = b.retarget(f"{REQ}/a", f"{REQ}/b/deep/a")
            record = rb.names_path(b.definition).name
            gone = [item for item in check_as_found(b.definition, store=b.store)["breaches"]
                    if item["path"] == record and item["text"] == old]
            named = COMMAND.search(gone[0]["instead"]) if len(gone) == 1 else None
            words = shlex.split(named[1]) if named else []
            by = ("by the command the names record's line names" if words[1:2] == ["retarget"] and old in words
                  and "<new page>" in named[1] else f"the record's line names {gone}")
            result = b.retarget(old, new)
            return (f"the folder's move: {b.outcome(folder, new, 3)}{b.status(folder)}; the page's own move, {by}: "
                    f"{b.outcome(result, new, 3)}{b.status(result)}; then {b.after(new, 3)}")
        return new, 3, before, run
    return own_link_row(b, moving)


def row_77(b: Bench) -> dict:
    b.page("x.md", "# X\n\nText.\n", folder=f"{REQ}/other")
    old = b.page("P.md", f"# P\n\n{SECTION}\n## Keep\n\nKept.\n", folder=f"{REQ}/a")
    new = b.page("Q.md", "# Q\n\nQ text.\n", folder=f"{REQ}/a")
    b.names()
    target = f"{REQ}/other/x.md"
    out = {"check-references": f"live: {b.check(old, 5)}; after the move by hand: ", "--cited": b.cited(target, old, 5),
           "record-names": b.recorded(old)}
    b.page("P.md", "# P\n\n## Keep\n\nKept.\n", folder=f"{REQ}/a")
    b.page("Q.md", f"# Q\n\nQ text.\n\n{SECTION}", folder=f"{REQ}/a")
    out["check-references"] += b.check(new, 7)
    out["--cited"] = same(out["--cited"], b.cited(target, new, 7))
    result = b.retarget(f"{old}#sec", f"{new}#sec")
    out["retarget"] = f"{b.outcome(result, new, 7)}{b.status(result)}; then {b.after(new, 7)}"
    return out


def row_78(b: Bench) -> dict:
    """Two moves naming no new place, each of a text nothing cites: the section by its anchor, and a page split
    by hand, its one section moved to another folder and the page removed."""
    b.page("x.md", "# X\n\nText.\n", folder=f"{REQ}/other")
    old = b.page("P.md", f"# P\n\n{SECTION}\n## Keep\n\nKept.\n", folder=f"{REQ}/a")
    split = b.page("S.md", "# S\n\n## Part\n\nSee [x](../other/x.md).\n", folder=f"{REQ}/a")
    new = b.page("Q.md", "# Q\n\nQ text.\n", folder=f"{REQ}/b/deep")
    parts = b.page("T.md", "# T\n\nT text.\n", folder=f"{REQ}/b/deep")
    b.names()
    target = f"{REQ}/other/x.md"
    out = {"check-references": f"live: {same(b.check(old, 5), b.check(split, 5))}; after the move by hand: ",
           "--cited": f"live: {same(b.cited(target, old, 5), b.cited(target, split, 5))}; after the move by hand: ",
           "record-names": same(b.recorded(old), b.recorded(split))}
    b.page("P.md", "# P\n\n## Keep\n\nKept.\n", folder=f"{REQ}/a")
    b.page("Q.md", f"# Q\n\nQ text.\n\n{SECTION}", folder=f"{REQ}/b/deep")
    b.remove(split)
    b.page("T.md", "# T\n\nT text.\n\n## Part\n\nSee [x](../other/x.md).\n", folder=f"{REQ}/b/deep")
    out["check-references"] += same(b.check(new, 7), b.check(parts, 7))
    out["--cited"] += same(b.cited(target, new, 7), b.cited(target, parts, 7))
    runs = []
    for moved, at in ((f"{old}#sec", new), (split, parts)):
        result = b.retarget(moved, None)
        runs.append(f"{b.outcome(result, at, 7)}{b.status(result)}; then {b.after(at, 7)}")
    out["retarget"] = same(*runs)
    return out


# a section's own links to its own page: another heading there, the page whole, the section's heading and a
# heading inside the section, each on a line of its own
OWN_PAGE_SECTION = ("## Sec\n\nSee [k](P.md#keep).\n\nSee [w](P.md).\n\nSee [s](P.md#sec).\n\n### Part\n\n"
                    "See [p](P.md#part).\n")


def names_now(b: Bench, path: str, line: int) -> str:
    """The page each link at a line names now, from the Product's root."""
    found, _ = b.citations(path, line)
    return same(*(Path(os.path.relpath(citation.target, b.root)).as_posix() for citation in found))


def row_79(b: Bench) -> dict:
    old = b.page("P.md", f"# P\n\n{OWN_PAGE_SECTION}\n## Keep\n\nKept.\n", folder=f"{REQ}/a")
    new = b.page("Q.md", "# Q\n\nQ text.\n", folder=f"{REQ}/b/deep")
    b.names()
    out = {"check-references": f"live: {same(*(b.check(old, line) for line in (5, 7, 9, 13)))}; after the move by hand: ",
           "--cited": f"live: {same(*(b.cited(old, old, line) for line in (5, 7, 9, 13)))}; after the move by hand: ",
           "record-names": b.recorded(old)}
    b.page("P.md", "# P\n\n## Keep\n\nKept.\n", folder=f"{REQ}/a")
    b.page("Q.md", f"# Q\n\nQ text.\n\n{OWN_PAGE_SECTION}", folder=f"{REQ}/b/deep")
    lines = (7, 9, 11, 15)
    out["check-references"] += same(*(b.check(new, line) for line in lines))
    out["--cited"] += same(*(b.cited(old, new, line) for line in lines))
    result = b.retarget(f"{old}#sec", f"{new}#sec")
    to_old = same(*(names_now(b, new, line) for line in lines[:2]))
    to_new = same(*(names_now(b, new, line) for line in lines[2:]))
    out["retarget"] = (f"{same(*(b.outcome(result, new, line) for line in lines))}{b.status(result)}; then "
                       f"{same(*(b.after(new, line) for line in lines))}, the links to the other heading and to the page "
                       f"naming {'the old page' if to_old == old else to_old}, and those to the section's heading and to "
                       f"the heading inside it {'the new page' if to_new == new else to_new}")
    return out


def row_80(b: Bench) -> dict:
    """Row 79's section, moved by hand to another page of its own folder: the links to the other heading and to the
    page name the old page as written; those to the section's heading and to the heading inside it are rewritten."""
    old = b.page("P.md", f"# P\n\n{OWN_PAGE_SECTION}\n## Keep\n\nKept.\n", folder=f"{REQ}/a")
    new = b.page("Q.md", "# Q\n\nQ text.\n", folder=f"{REQ}/a")
    b.names()
    out = {"check-references": f"live: {same(*(b.check(old, line) for line in (5, 7, 9, 13)))}; after the move by hand: ",
           "--cited": f"live: {same(*(b.cited(old, old, line) for line in (5, 7, 9, 13)))}; after the move by hand: ",
           "record-names": b.recorded(old)}
    b.page("P.md", "# P\n\n## Keep\n\nKept.\n", folder=f"{REQ}/a")
    b.page("Q.md", f"# Q\n\nQ text.\n\n{OWN_PAGE_SECTION}", folder=f"{REQ}/a")
    lines = (7, 9, 11, 15)
    out["check-references"] += (f"{same(*(b.check(new, line) for line in lines[:2]))}, the links to the other heading and "
                                f"to the page; {same(*(b.check(new, line) for line in lines[2:]))}, those to the "
                                "section's heading and to the heading inside it")
    out["--cited"] += same(*(b.cited(old, new, line) for line in lines))
    result = b.retarget(f"{old}#sec", f"{new}#sec")
    to_old = same(*(names_now(b, new, line) for line in lines[:2]))
    to_new = same(*(names_now(b, new, line) for line in lines[2:]))
    out["retarget"] = (f"{same(*(b.outcome(result, new, line) for line in lines[:2]))}, the links to the other heading "
                       f"and to the page, which name {'the old page' if to_old == old else to_old}; "
                       f"{same(*(b.outcome(result, new, line) for line in lines[2:]))}{b.status(result)}, those to the "
                       "section's heading and to the heading inside it, which name "
                       f"{'the new page' if to_new == new else to_new}; then {same(*(b.after(new, line) for line in lines))}")
    return out


# rc.24, U4: a section moved to another page takes its sub-headings with it. A section holding two headings, the
# first cited from another page, the second by nothing.
SUB_SECTION = "## Sec\n\nT.\n\n### Part\n\nU.\n\n### Rest\n\nV.\n"


def record_now(b: Bench) -> str:
    """How the check reads the names record now, with no `record-names` written after the command."""
    record = rb.names_path(b.definition).name
    report = check_as_found(b.definition, store=b.store)
    reasons = [item["reason"] for item in report["invalid"] if item["path"] == record]
    lines = [item["text"] for item in report["breaches"] if item["path"] == record]
    if not reasons and not lines:
        return "the names record is current with no `record-names` after the command"
    return f"the names record: reasons {reasons}, breaches at it {lines}"


def at_record(b: Bench, name: str) -> str:
    record = rb.names_path(b.definition).name
    lines = [item["text"] for item in check_as_found(b.definition, store=b.store)["breaches"] if item["path"] == record]
    return "at the record's line" if lines == [name] else f"at the record's lines {lines}"


def sub_heading_moves(b: Bench, moves: list[tuple[str, str, str, bool]]) -> dict:
    """Each move: the old page, the new page, the page citing the heading inside the section, and whether the new
    place is named. The pages are written and the names record with them; then each section is moved by hand and
    `retarget` run, one move after the other, with no `record-names` between."""
    for old, new, citer, _ in moves:
        b.page(Path(old).name, f"# P\n\n{SUB_SECTION}\n## Keep\n\nKept.\n", folder=str(Path(old).parent))
        b.page(Path(new).name, "# Q\n\nQ text.\n", folder=str(Path(new).parent))
        b.page(citer, f"# C\n\nSee [p]({os.path.relpath(old, REQ)}#part).\n")
    b.names()
    live = [b.check(f"{REQ}/{citer}", 3) for _, _, citer, _ in moves]
    cited = [b.cited(f"{old}#part", f"{REQ}/{citer}", 3) for old, _, citer, _ in moves]
    recorded = [b.recorded(old) for old, _, _, _ in moves]
    moved, runs = [], []
    for old, new, citer, named in moves:
        b.page(Path(old).name, "# P\n\n## Keep\n\nKept.\n", folder=str(Path(old).parent))
        b.page(Path(new).name, f"# Q\n\nQ text.\n\n{SUB_SECTION}", folder=str(Path(new).parent))
        moved.append(b.check(f"{REQ}/{citer}", 3))
        cited.append(b.cited(f"{old}#part", f"{REQ}/{citer}", 3))
        result = b.retarget(f"{old}#sec", f"{new}#sec" if named else None)
        runs.append(f"{b.outcome(result, f'{REQ}/{citer}', 3)}{b.status(result)}; then {b.check(f'{REQ}/{citer}', 3)}, "
                    f"and {record_now(b)}")
    return {"check-references": f"live: {same(*live)}; after the move by hand: {same(*moved)}", "--cited": same(*cited),
            "retarget": same(*runs), "record-names": same(*recorded)}


def row_81(b: Bench) -> dict:
    return sub_heading_moves(b, [(f"{REQ}/a/P.md", f"{REQ}/b/deep/Q.md", "c.md", True),
                                 (f"{REQ}/s/P.md", f"{REQ}/s/Q.md", "d.md", True)])


def row_82(b: Bench) -> dict:
    """The page the section goes to holds a heading of the words of the heading inside it, before it: the moved
    heading's anchor there is `part-1`, so `part` there names the page's own heading."""
    section = "## Sec\n\nSee [the part](P.md#part).\n\n### Part\n\nU.\n"
    old = b.page("P.md", f"# P\n\n{section}\n## Keep\n\nKept.\n", folder=f"{REQ}/a")
    new = b.page("Q.md", "# Q\n\n## Part\n\nQ's own part.\n", folder=f"{REQ}/b/deep")
    citer = b.page("c.md", "# C\n\nSee [p](a/P.md#part).\n")
    b.names()
    out = {"check-references": f"live: {same(b.check(citer, 3), b.check(old, 5))}; after the move by hand: ",
           "--cited": b.cited(f"{old}#part", citer, 3), "record-names": b.recorded(old)}
    b.page("P.md", "# P\n\n## Keep\n\nKept.\n", folder=f"{REQ}/a")
    b.page("Q.md", f"# Q\n\n## Part\n\nQ's own part.\n\n{section}", folder=f"{REQ}/b/deep")
    out["check-references"] += same(b.check(citer, 3), b.check(new, 9))
    out["--cited"] = same(out["--cited"], b.cited(f"{old}#part", citer, 3))
    result = b.retarget(f"{old}#sec", f"{new}#sec")
    out["retarget"] = (f"{same(b.outcome(result, citer, 3), b.outcome(result, new, 9))}{b.status(result)}; then "
                       f"{same(b.check(citer, 3), b.check(new, 9))}, at each citation and {at_record(b, f'{old}#part')}")
    return out


def row_83(b: Bench) -> dict:
    """The heading inside the section is `### See [x](../other/x.md)`, whose anchor is `see-x`."""
    b.page("x.md", "# X\n\nText.\n", folder=f"{REQ}/other")
    section = "## Sec\n\nT.\n\n### See [x](../other/x.md)\n\nU.\n"
    old = b.page("P.md", f"# P\n\n{section}\n## Keep\n\nKept.\n", folder=f"{REQ}/a")
    new = b.page("Q.md", "# Q\n\nQ text.\n", folder=f"{REQ}/b/deep")
    citer = b.page("c.md", "# C\n\nSee [p](a/P.md#see-x).\n")
    b.names()
    out = {"check-references": f"live: {b.check(citer, 3)}; after the move by hand: ",
           "--cited": b.cited(f"{old}#see-x", citer, 3), "record-names": b.recorded(old)}
    b.page("P.md", "# P\n\n## Keep\n\nKept.\n", folder=f"{REQ}/a")
    b.page("Q.md", f"# Q\n\nQ text.\n\n{section}", folder=f"{REQ}/b/deep")
    out["check-references"] += b.check(citer, 3)
    out["--cited"] = same(out["--cited"], b.cited(f"{old}#see-x", citer, 3))
    result = b.retarget(f"{old}#sec", f"{new}#sec")
    heading = b.outcome(result, new, 9)
    out["retarget"] = (f"{b.outcome(result, citer, 3)}{b.status(result)}, the link in the heading's words "
                       f"{'re-based' if heading == 'rewritten' else heading}; then {b.check(citer, 3)}, the heading's "
                       f"link {b.check(new, 9)}, and {record_now(b)}")
    return out


def row_84(b: Bench) -> dict:
    return sub_heading_moves(b, [(f"{REQ}/a/P.md", f"{REQ}/b/deep/Q.md", "c.md", False)])


def row_85(b: Bench) -> dict:
    """A third page holds `## Sec` before the move, so after it two other pages hold the moved anchor."""
    b.page("X.md", "# X\n\n## Sec\n\nX's own.\n", folder=f"{REQ}/x")
    old = b.page("P.md", f"# P\n\n{SUB_SECTION}\n## Keep\n\nKept.\n", folder=f"{REQ}/a")
    new = b.page("Q.md", "# Q\n\nQ text.\n", folder=f"{REQ}/b/deep")
    citer = b.page("c.md", "# C\n\nSee [s](a/P.md#sec).\n\nSee [p](a/P.md#part).\n")
    b.names()
    out = {"check-references": f"live: {same(b.check(citer, 3), b.check(citer, 5))}; after the move by hand: ",
           "--cited": same(b.cited(f"{old}#sec", citer, 3), b.cited(f"{old}#part", citer, 5)),
           "record-names": b.recorded(old)}
    b.page("P.md", "# P\n\n## Keep\n\nKept.\n", folder=f"{REQ}/a")
    b.page("Q.md", f"# Q\n\nQ text.\n\n{SUB_SECTION}", folder=f"{REQ}/b/deep")
    out["check-references"] += same(b.check(citer, 3), b.check(citer, 5))
    out["--cited"] = same(out["--cited"], b.cited(f"{old}#sec", citer, 3), b.cited(f"{old}#part", citer, 5))
    result = b.retarget(f"{old}#sec", None)
    out["retarget"] = (f"the link to the section's heading {b.outcome(result, citer, 3)}, the link to the heading inside "
                       f"it {b.outcome(result, citer, 5)}{b.status(result)}; then each a "
                       f"{same(b.check(citer, 3), b.check(citer, 5))}")
    return out


def observe(number: int) -> dict:
    with tempfile.TemporaryDirectory() as temporary:
        return globals()[f"row_{number}"](Bench(Path(temporary)))


def design_rows(page: Path | None = None) -> list[tuple]:
    """The rows of the outcome table of the reference tooling's design page, the one source of the
    table: each row's number, its form and target, and each operation's outcome as the page writes
    it, in the words `Bench` gives them. "n/a" marks an operation the row's destination has no part
    in."""
    text = (page or DESIGN_PAGE).read_text(encoding="utf-8")
    table = text.split("\n## Outcome table\n", 1)[1].split("\n## ", 1)[0]
    rows = []
    for line in table.splitlines():
        if re.match(r"\| \d+ \|", line):
            cells = [cell.strip() for cell in line.strip().strip("|").split(" | ")]
            rows.append((int(cells[0]), *cells[1:]))
    return rows


ROWS = design_rows()


class ScopeTable(unittest.TestCase):
    """Each row of the table run on real files: every cell the row has a part in is asserted."""

    maxDiff = None

    def test_each_row_on_real_files(self) -> None:
        cells = 0
        for number, form, *expected in ROWS:
            observed = observe(number)
            for operation, want in zip(OPERATIONS, expected):
                with self.subTest(row=number, operation=operation):
                    self.assertEqual(observed[operation], want, form)
                cells += want != "n/a"
        self.assertEqual(cells, CELLS)

    def test_the_design_page_is_the_tables_one_source(self) -> None:
        """The outcome table has one source, the design page: the rows run here are read from it,
        each with its six cells, and this module writes none of them."""
        self.assertEqual([row[0] for row in ROWS], list(range(1, 86)))
        self.assertTrue(all(len(row) == 6 for row in ROWS), ROWS)
        source = Path(__file__).read_text(encoding="utf-8")
        self.assertEqual([form for _, form, *_ in ROWS if form in source], [])


CELLS = sum(cell != "n/a" for _, _, *row in ROWS for cell in row)


class ScopeProperties(unittest.TestCase):
    """The two invariants. (a) Every destination the parser yields is classified exactly once:
    resolved, reported, or listed as not resolved or not checked with its reason; one that cannot
    be classified is an error, never a pass. (b) A rewrite changes only what it is asked to: the
    path of each citation of the moved place, nothing else. And each command a message names runs
    as written."""

    maxDiff = None

    # each form, one destination a line, of each class
    FORMS = [
        "[a](water.md#pond-water)", "![b](diagram.png)", "[c](gone.md)", "[d](https://example.com/x)",
        "<mailto:a@example.com>", "[e]({page})", "[f](water.md#{anchor})", "[g](#/x)", "[h]()",
        "[i](/specification/requirements/water.md)", '<a href="notes.txt">j</a>', '<img src="gone.png" alt="k">',
        '<img srcset="diagram.png 1x" alt="l">', '<object data="gone.pdf"></object>', "<notes.txt>",
        "[m](my page.md)", "[n]: water.md", "water.md#pond-water", "[o](//host/x.md)", "[p](urn:x:y)",
    ]

    def test_a_every_destination_is_classified_exactly_once(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.file(f"{REQ}/diagram.png", PNG)
            b.file(f"{REQ}/notes.txt")
            page = b.page("all.md", "# All\n\n" + "\n\n".join(self.FORMS) + "\n")
            b.names()
            lines = [3 + 2 * index for index in range(len(self.FORMS))]
            bound = rb.definition_surfaces(b.definition)
            pages = rb._read_pages(bound)
            targets = rb._Targets()
            member = rb._members(pages.labels, None, bound.root, bound)
            citations, listed_items = rb._citations(bound, pages, b.root / page, None, member, targets)
            # one outcome per destination: a citation, or an item listed with its reason
            self.assertEqual(sorted([citation.line for citation in citations] + [item["line"] for item in listed_items]),
                             lines)
            self.assertTrue(all(item["reason"] for item in listed_items))
            report = check_as_found(b.definition)
            for line, form in zip(lines, self.FORMS):
                with self.subTest(form=form):
                    outcome = b.check(page, line)
                    self.assertIn(outcome, {"breach", "resolves", "listed unresolved", "listed not checked"})
            self.assertEqual(unchecked_at(report, page), [lines[3], lines[4], lines[18], lines[19]])

    def test_a_a_destination_no_reading_classifies_is_an_error(self) -> None:
        page = Path("/product/specification/requirements/p.md")
        root = Path("/product")
        for destination in ("", "#", "?", "%zz", "a b", "//", "///x", "/", "#/", "?{x}", "{x}#{y}", "x.md#{y}",
                            "replace-with-page", "a/replace-with-x.md", "C:/x.md", "data:text/plain,hi"):
            with self.subTest(destination=destination):
                result = rb._classify(page, 1, destination, "", root, "inline")
                self.assertTrue(isinstance(result, rb.Citation) or result.get("reason"), result)
        with self.assertRaises(StdoError):
            rb._classify(page, 1, "http://[::1", "", root, "inline")

    # One page, one paragraph each: every form a reader takes, and every region, each with the one
    # outcome all readers together give it, the citer listing of the id among them; None where no
    # reader reads a destination there.
    LINES = [
        ("# All", None), ("## REQ-001 Fees", None), ("## Family", None),
        ("Its premises are: (a) one outcome; (b) work.", None),
        ("See [a](water.md#pond-water).", "resolves"),
        ("See ![b](diagram.png).", "resolves"),
        ("See [c](gone.md).", "breach"),
        ("See [r].", None),
        ("[r]: water.md#pond-water", "resolves"),
        ('See <a href="notes.txt">d</a>.', "resolves"),
        ('See <img srcset="diagram.png 1x" alt="e">.', "resolves"),
        ('See <object data="gone.pdf"></object>.', "breach"),
        ('See <video poster="diagram.png"></video>.', "resolves"),
        ("See <https://example.com/x>.", "listed not checked"),
        ("See <notes.txt>.", "resolves"),
        ("See [f](my page.md).", "breach"),
        ("See [g]({page}).", "listed unresolved"),
        ("See water.md#pond-water here.", "resolves"),
        ("Under GLOSSARY, Defined terms apply.", "resolves"),
        ("Under REQ-001 the fee applies.", "resolves"),
        ("Under REQ-099 nothing applies.", "breach"),
        ("The premise (a) holds.", "resolves"),
        ("A span `[h](water.md) REQ-001 (a)` here.", None),
        ("```\n[i](water.md) REQ-001\n```", None),
        ("<!-- [j](water.md) REQ-001 -->", None),
        # frame markers copied to a page that is not the generator's README open no region
        ("<!-- frame-common:start -->", None),
        ("See [k](gone.md) between copied markers.", "breach"),
        ("<!-- frame-common:end -->", None),
    ]
    # the generated region, in the frame generator's README beside its inputs: no line has an outcome
    REGION = ("# Standards\n\n<!-- frame-common:start -->\n[k](gone.md) REQ-001 and (c)\n"
              "Under GLOSSARY, Nothing Here applies.\n<!-- frame-common:end -->\n")

    def test_a_every_line_has_one_outcome_across_all_readers(self) -> None:
        """The classification law across every reader: on one page holding each form and each
        region, each line of a form has exactly one outcome among all the check's readers and the
        citer listing of the id, and a line in code, a comment or a generated region has none."""
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            standards = method_source(b)
            write(standards / "frames/FRAME_INPUTS.json", "{}\n")
            readme = b.page("README.md", self.REGION, folder="build_tenants/main/payload/standards")
            b.file(f"{REQ}/diagram.png", PNG)
            b.file(f"{REQ}/notes.txt")
            text = "\n\n".join(entry for entry, _ in self.LINES) + "\n"
            page = b.page("all.md", text)
            b.names()
            region_report = check_as_found(b.definition)
            for number in range(1, self.REGION.count("\n") + 1):
                found, targets = b.citations(readme, number)
                with self.subTest(region_line=number):
                    self.assertEqual((found, at(region_report["breaches"], readme, number)), ([], []))
            self.assertNotIn(readme, [path for path, _ in listed(b.definition, "REQ-001")])
            expected: dict[int, str] = {}
            number = 1
            for entry, outcome in self.LINES:
                if outcome is not None:
                    expected[number] = outcome
                number += entry.count("\n") + 2
            report = check_as_found(b.definition)
            ids = [line for path, line in listed(b.definition, "REQ-001") if path == page]
            for number, line in enumerate(text.splitlines(), 1):
                found, targets = b.citations(page, number)
                outcomes = (
                    ["breach"] * len(at(report["breaches"], page, number))
                    + ["listed unresolved"] * len(at(report["citations_unresolved"], page, number))
                    + ["listed not checked"] * len(at(report["destinations_not_checked"], page, number))
                    + ["resolves" for citation in found
                       if not citation.rooted and not citation.listed and targets.resolves(citation)]
                    + ["resolves"] * ids.count(number)
                )
                with self.subTest(line=number, text=line):
                    self.assertEqual(outcomes, [expected[number]] if number in expected else [])

    def test_b_a_rewrite_changes_only_the_path(self) -> None:
        links = [
            "[a](water.md)", "[b](water.md?team=sales#pond-water)", '[c](water.md#pond-water "Title")',
            "[d](<water.md>)", "[e](./water.md#pond-water)", "[f](water&#46;md)", '<a href="water.md?x=1&amp;y=2">g</a>',
            "<water.md#pond-water>", "[h](gone.md)", "[i](notes.txt?v=1)", "water.md#pond-water",
        ]
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.file(f"{REQ}/notes.txt")
            text = "# Links\n\n" + "\n\n".join(links) + "\n"
            page = b.page("links.md", text)
            b.names()
            b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
            result = b.retarget(f"{REQ}/water.md", f"{REQ}/ponds.md")
            self.assertIsInstance(result, dict, result)
            expected = text.replace("water.md", "ponds.md").replace("water&#46;md", "ponds.md")
            self.assertEqual((b.root / page).read_text(), expected, rt.render(result))
            self.assertEqual(exit_status(result), 0, rt.render(result))

    def test_b_the_reviewers_query_and_fragment_are_kept(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            page = b.page("report.md", "# Report\n\nSee [the dashboard](water.md?team=sales#summary).\n")
            b.page("water.md", "# Water\n\n## Summary\n\nAll.\n")
            b.names()
            b.move(f"{REQ}/water.md", f"{REQ}/lake/water.md")
            b.retarget(f"{REQ}/water.md", f"{REQ}/lake/water.md")
            self.assertEqual((b.root / page).read_text(),
                             "# Report\n\nSee [the dashboard](lake/water.md?team=sales#summary).\n")

    # each move a message advises on, with the link that cites the moved place
    MOVES = [
        ("ROADMAP", "docs/ROADMAP", "[r](../../ROADMAP)"),
        ("assets", "media", "[a](../../assets/)"),
        (f"{REQ}/notes.txt", f"{REQ}/texts/notes.txt", "[n](notes.txt)"),
        (f"{REQ}/water.md", f"{REQ}/what?.md", "[w](water.md#pond-water)"),
        (f"{REQ}/water.md", f"{REQ}/my ponds.md", "<a href=\"water.md#pond-water\">w</a>"),
        (f"{REQ}/water.md", f"{REQ}/ponds.md", "[w]: water.md#pond-water"),
    ]

    def test_no_command_a_message_names_turns_a_live_citation_dead(self) -> None:
        """The printed-remedy law for a command, against the state before the move as the names record witnesses
        it: after the move by hand and each command a message names, run as written, no citation
        that resolved before the move is dead, each read at its page's new place, and the count of
        dead citations on the Product's pages is no higher than before the move; a page moved by hand
        that no command followed is reported at the names record, by its own law. Each move of `MOVES`, and a page moved by
        hand together with a file and a page its links name, the case rc.15's aside found; the page
        moved holds, too, a link dead before the move to a page the record never listed, which a page
        of that name beside the new place makes resolve after the hand move. And rc.18's review: a
        heading whose words hold a link to the moved page, its label the page's name, cited by its
        anchor, on another page and on the moved page itself; the message is read at the heading's
        link."""
        moves = [(old, new, link, (), {}, None) for old, new, link in self.MOVES] + [
            (f"{REQ}/a/x.md", f"{REQ}/b/x.md", "[x](a/x.md)", (f"{REQ}/a/notes.txt", f"{REQ}/a/terms.md"), {}, None),
            (f"{REQ}/water.md", f"{REQ}/ponds.md", "[h](h.md#watermd)", (),
             {"h.md": "# H\n\n## [water.md](water.md)\n\nText.\n"}, (f"{REQ}/h.md", 3)),
            (f"{REQ}/pool.md", f"{REQ}/lake.md", "[p](pool.md#poolmd)", (),
             {"pool.md": "# Pool\n\n## [pool.md](pool.md)\n\nText.\n"}, (f"{REQ}/lake.md", 3)),
        ]
        for old, new, link, together, pages, read_at in moves:
            with self.subTest(old=old, new=new, read_at=read_at), tempfile.TemporaryDirectory() as temporary:
                b = Bench(Path(temporary))
                b.file("ROADMAP")
                b.file("assets/logo.txt")
                b.file(f"{REQ}/notes.txt")
                b.page("a/x.md", "# X\n\nSee [the notes](notes.txt).\n\nSee [the terms](terms.md#words).\n\n"
                                 "See [the lost](lost.md).\n")
                b.file(f"{REQ}/a/notes.txt")
                b.page("a/terms.md", "# Terms\n\n## Words\n\nWords.\n")
                b.page("b/lost.md", "# Lost\n\nAnother page of that name.\n")
                for name, text in pages.items():
                    b.page(name, text)
                page = b.page("m.md", f"# M\n\nSee {link}.\n" if not link.startswith("[w]:") else
                              f"# M\n\nSee [w].\n\n{link}\n")
                line = 5 if link.startswith("[w]:") else 3
                b.names()
                before = check_as_found(b.definition)
                moved = {old: new, **{each: each.replace("/a/", "/b/") for each in together}}
                place = lambda path: moved.get(path, path)
                live = {(place(path), number) for path, number, _ in resolving(b.definition)}
                record = rb.names_path(b.definition).name
                dead_before = [item for item in before["breaches"]
                               if item["kind"] == "dead-citation" and item["path"] != record]
                self.assertIn((f"{REQ}/a/x.md", 7), [(item["path"], item["line"]) for item in dead_before])
                b.move(old, new)
                for each in together:
                    b.move(each, moved[each])
                keep_names_current(b.definition)
                advice = advice_at(check_as_found(b.definition), *(read_at or (page, line)))
                code, text = run_named(b.definition, advice, new_page=new)
                keep_names_current(b.definition)
                after = check_as_found(b.definition)
                dead_after = [(item["path"], item["line"]) for item in after["breaches"]
                              if item["kind"] == "dead-citation" and item["path"] != record]
                self.assertEqual(live & set(dead_after), set(), text + "\n" + render_text(after))
                self.assertLessEqual(len(dead_after), len(dead_before), text + "\n" + render_text(after))

    def test_each_command_a_message_names_runs_as_written(self) -> None:
        """Each move a message advises on: the command it names, run as written with the new place
        given, rewrites the citation, and the check passes it after."""
        for old, new, link in self.MOVES:
            with self.subTest(old=old, new=new), tempfile.TemporaryDirectory() as temporary:
                b = Bench(Path(temporary))
                b.file("ROADMAP")
                b.file("assets/logo.txt")
                b.file(f"{REQ}/notes.txt")
                page = b.page("m.md", f"# M\n\nSee {link}.\n" if not link.startswith("[w]:") else
                              f"# M\n\nSee [w].\n\n{link}\n")
                line = 5 if link.startswith("[w]:") else 3
                b.names()
                b.move(old, new)
                advice = advice_at(check_as_found(b.definition), page, line)
                code, text = run_named(b.definition, advice, new_page=new)
                self.assertEqual(code, 0, advice + "\n" + text)
                self.assertEqual(b.after(page, line), "resolves")


# A decision record that declares two ids, active: the names record keeps its names and ids until it
# is superseded, when no page whose names the record keeps declares them (install check 5's r6).
ADR = "# ADR-077 Catalogue store\n\n| Field | Value |\n|---|---|\n| `Status:` | `active` |\n\n## Decision\n\n- DEC-077: one store.\n"
ADR_PAGE = "build_tenants/main/design/adrs/ADR-077.md"


def record_text(b: Bench) -> str:
    return rb.names_path(b.definition).read_text(encoding="utf-8")


def record_values(b: Bench) -> "rb._Names":
    return rb._read_names(rb.definition_surfaces(b.definition))


def moved_pages(result: dict, old: str, new: str | None) -> set[str]:
    """The pages whose own-link witness `retarget --write` takes again where it writes the record, read from its
    result and arguments: each page a change stands in, the old and the new page, and each page a name went to; none
    where it changes no name, which leaves the record as it is."""
    names = result["names_record"]
    if not (names.get("dropped") or names.get("recorded")):
        return set()
    return ({item["path"] for item in result["changes"]} | {place.partition("#")[0] for place in (old, new) if place}
            | {key.partition("#")[0] for key in names.get("recorded", [])})


def witnesses_now(b: Bench, pages: dict, record: "rb._Names", taken: set[str] | None = None) -> dict | None:
    """The own-link witness a record holds for `pages`, where `record` held one: each page of `taken` the Product
    reads, every page where `taken` is None, from its text as it stands; any other as `record` held it."""
    if record.links is None:
        return None
    bound = rb.definition_surfaces(b.definition)
    read = rb._read_pages(bound)
    member = rb._members(read.labels, None, bound.root, bound, rb._Targets())
    found = {}
    for page in pages:
        path = Path(os.path.normpath(bound.root / page))
        if path in read.texts and rb._markdown(path) and (taken is None or page in taken):
            found[page] = rb._link_witness(read.texts[path],
                                           rb._citations_through(bound, read, path, None, member, rb._Targets())[0])
        elif page in record.links:
            found[page] = dict(record.links[page])
    return {page: units for page, units in found.items() if units}


def rendered(b: Bench, pages: dict, record: "rb._Names", taken: set[str] | None = None) -> str:
    """The record as `record-names` writes it, with these pages and the ids, withdrawn ids and basis
    names of `record` as read, and, where `record` held a witness, each page's own-link witness:
    taken again from the page as it stands for each page of `taken` (`moved_pages`), and otherwise as
    `record` held it (`witnesses_now`)."""
    return rb._names_document(b.definition.name, pages, record.ids, record.basis, record.withdrawn,
                              witnesses_now(b, pages, record, taken))


def with_changes(record: "rb._Names", names: dict) -> dict:
    """The record's pages with the changes `retarget`'s result lists, and no other."""
    pages = {page: set(listed) for page, listed in record.pages.items()}
    for key in names.get("dropped", []):
        page, hashed, name = key.partition("#")
        if hashed:
            pages[page].discard(name)
        else:
            pages.pop(page)
    for key in names.get("recorded", []):
        page, hashed, name = key.partition("#")
        pages.setdefault(page, set())
        if hashed:
            pages[page].add(name)
    return pages


class RetargetNamesRecord(unittest.TestCase):
    """The law on the names record, for `stdo retarget --write`: it changes the entries of the pages
    the move names and no other. The old page's entry loses each name the move carried, or leaves
    whole where the old page is gone; each page those names went to then lists every name it holds
    now. Every other page's entry, the ids, the withdrawn ids and the basis's names stay byte-equal,
    so it withdraws and restores no id. It lists each change, and a dry run lists the same and writes
    nothing; a record not as `record-names` writes it is left as it is; where there is none, none is
    written."""

    maxDiff = None

    def fees(self, b: Bench) -> str:
        """fees.md and the page that cites its heading, before the names record is written."""
        b.page("fees.md", "# Fees\n\n## Scope\n\nFees.\n")
        return b.page("cite.md", "# Cite\n\nSee [fees](fees.md#scope).\n")

    def move_fees(self, b: Bench) -> dict:
        b.move(f"{REQ}/fees.md", f"{REQ}/moved/fees.md")
        result = b.retarget(f"{REQ}/fees.md", f"{REQ}/moved/fees.md")
        self.assertIsInstance(result, dict, result)
        return result

    def test_an_unrelated_page_with_unrecorded_names_is_left_as_the_record_had_it(self) -> None:
        """rc.17's closing read: `retarget --write` wrote the record whole and recorded the names of a
        page the move did not name."""
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            self.fees(b)
            b.page("other.md", "# Other\n\nText.\n")
            b.names()
            b.page("other.md", "# Other\n\n## Fresh heading\n\nText.\n")
            b.page("unrelated.md", "# Unrelated\n\n## Fresh\n\nText.\n")
            before = record_values(b)
            result = self.move_fees(b)
            pages = {page: set(names) for page, names in before.pages.items()}
            pages[f"{REQ}/moved/fees.md"] = pages.pop(f"{REQ}/fees.md")
            self.assertEqual(record_text(b), rendered(b, pages, before, moved_pages(
                result, f"{REQ}/fees.md", f"{REQ}/moved/fees.md")), rt.render(result))
            self.assertEqual(exit_status(result), 0, rt.render(result))
            # the record is not current for the unrelated names, as it was not before the move
            reason = check_as_found(b.definition)["names_record"].get("reason", "")
            self.assertIn("3 names the pages hold are not recorded, such as specification/requirements/other.md#fresh-heading",
                          reason)

    def test_an_id_that_left_the_kept_pages_is_not_withdrawn(self) -> None:
        """A decision record superseded after the record was written: no page whose names the record
        keeps declares its ids now. `record-names --write` would withdraw them; `retarget` does not."""
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            self.fees(b)
            write(b.root / ADR_PAGE, ADR)
            b.names()
            write(b.root / ADR_PAGE, ADR.replace("`active`", "`superseded`"))
            before = record_values(b)
            self.assertEqual((before.ids, before.withdrawn), (("ADR-077", "DEC-077"), ()))
            result = self.move_fees(b)
            after = record_values(b)
            self.assertEqual((after.ids, after.withdrawn), (("ADR-077", "DEC-077"), ()), rt.render(result))
            self.assertIn(ADR_PAGE, after.pages)
            self.assertNotIn("withdrawn", json.loads(record_text(b)))

    def test_the_withdrawn_set_is_byte_equal(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            withdrawn(b)
            self.fees(b)
            write(b.root / ADR_PAGE, ADR)
            b.names()
            write(b.root / ADR_PAGE, ADR.replace("`active`", "`superseded`"))
            block = lambda text: text.split('  "withdrawn": [', 1)[1].split("  ],", 1)[0]
            before = record_text(b)
            self.assertEqual(json.loads(before)["withdrawn"], ["REQ-LOAN-002"])
            result = self.move_fees(b)
            self.assertEqual(block(record_text(b)), block(before), rt.render(result))

    def test_a_record_with_an_id_declared_again_is_not_rewritten_elsewhere(self) -> None:
        """REQ-LOAN-002 withdrawn and declared again at another element, which `record-names` lists
        and refuses to restore: `retarget` changes only the moved page's entries, and the check and
        `record-names` still report the declaration."""
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            loans = withdrawn(b)
            self.fees(b)
            b.names()
            b.page("loans.md", LOANS + "\n## REQ-LOAN-002 Penalties\n\nOther.\n")
            before = record_values(b)
            result = self.move_fees(b)
            pages = {page: set(names) for page, names in before.pages.items()}
            pages[f"{REQ}/moved/fees.md"] = pages.pop(f"{REQ}/fees.md")
            self.assertEqual(record_text(b), rendered(b, pages, before, moved_pages(
                result, f"{REQ}/fees.md", f"{REQ}/moved/fees.md")), rt.render(result))
            self.assertEqual(exit_status(result), 0, rt.render(result))
            code, output = run_main_as_found("record-names", "--definition", str(b.definition))
            self.assertEqual(code, 1, output)
            self.assertIn(f"declared again though withdrawn: REQ-LOAN-002 at {loans}:7", output)
            self.assertEqual(b.judged(loans, 7), "breach")

    def test_each_change_is_listed_and_a_dry_run_lists_the_same(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            self.fees(b)
            b.names()
            b.move(f"{REQ}/fees.md", f"{REQ}/moved/fees.md")
            # the moved page gained a heading on the way, which the new page's entry records as it stands
            b.page("fees.md", "# Fees\n\n## Scope\n\nFees.\n\n## Bands\n\nBands.\n", folder=f"{REQ}/moved")
            before_text, before = record_text(b), record_values(b)
            dry = retarget(b.definition, f"{REQ}/fees.md", f"{REQ}/moved/fees.md")
            self.assertEqual(record_text(b), before_text)
            moved = f"{REQ}/moved/fees.md"
            recorded = [moved, f"{moved}#bands", f"{moved}#fees", f"{moved}#scope"]
            self.assertEqual(dry["names_record"],
                             {"would_drop": [f"{REQ}/fees.md"], "would_record": recorded, "refused": []})
            self.assertIn(f"names record: would record {', '.join(recorded)}", rt.render(dry))
            done = retarget(b.definition, f"{REQ}/fees.md", f"{REQ}/moved/fees.md", write=True)
            self.assertEqual(done["names_record"], {"dropped": [f"{REQ}/fees.md"], "recorded": recorded, "refused": []})
            self.assertIn(f"names record: recorded {', '.join(recorded)}", rt.render(done))
            # the record holds exactly the listed changes
            self.assertEqual(record_text(b), rendered(b, with_changes(before, done["names_record"]), before,
                                                      moved_pages(done, f"{REQ}/fees.md", f"{REQ}/moved/fees.md")))

    def test_where_there_is_no_names_record_none_is_written(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            self.fees(b)
            b.names()
            rb.names_path(b.definition).unlink()
            result = self.move_fees(b)
            self.assertEqual((result["names_record"], rb.names_path(b.definition).exists()), ({}, False))

    def test_a_record_not_as_record_names_writes_it_is_left_as_it_is(self) -> None:
        """Its entries cannot be kept byte-equal while others change, so none is changed: the command
        lists why and exits 1, and `record-names` writes it again."""
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            self.fees(b)
            b.names()
            path = rb.names_path(b.definition)
            path.write_text(json.dumps(json.loads(path.read_text()), indent=4) + "\n", encoding="utf-8")
            before = path.read_bytes()
            result = self.move_fees(b)
            self.assertEqual(path.read_bytes(), before, rt.render(result))
            [refused] = result["names_record"]["refused"]
            self.assertIn("is not as stdo record-names writes it", refused)
            self.assertIn("`stdo record-names --definition stdo_default.json --write`", refused)
            self.assertEqual(exit_status(result), 1)

    def test_the_named_command_leaves_the_record_current_for_the_moved_names(self) -> None:
        """With the record current before the move, the command the check's message names, run as
        written and with no `record-names` after it, leaves no report that the record is not current:
        the moved page is recorded as it stands, a renamed heading included."""
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            page = self.fees(b)
            b.names()
            self.assertTrue(check_as_found(b.definition)["valid"])
            b.move(f"{REQ}/fees.md", f"{REQ}/moved/fees.md")
            b.page("fees.md", "# Fees\n\n## Scope\n\nFees.\n\n## Renamed bands\n\nBands.\n", folder=f"{REQ}/moved")
            code, text = run_named(b.definition, advice_at(check_as_found(b.definition), page, 3),
                                   new_page=f"{REQ}/moved/fees.md")
            self.assertEqual(code, 0, text)
            report = check_as_found(b.definition)
            self.assertEqual((report["names_record"].get("reason"), report["invalid"], report["valid"]),
                             (None, [], True), render_text(report))

    def test_the_law_over_every_move_the_outcome_table_runs(self) -> None:
        """Each row of the outcome table whose retarget runs on a names record, run as `ScopeTable`
        runs it, with, at each `retarget --write`, a page the move does not name added unrecorded, a
        decision record become superseded, whose ids left the kept pages, and a withdrawn id: the dry
        run writes nothing and lists the changes the write lists, and the record after is the record
        before with exactly those changes, byte for byte."""
        watched = []
        for number, form, *expected in ROWS:
            if expected[OPERATIONS.index("retarget")] == "n/a":
                continue
            with self.subTest(row=number), tempfile.TemporaryDirectory() as temporary:
                b = WatchedBench(Path(temporary), self)
                globals()[f"row_{number}"](b)
                watched.extend([number] * b.seen)
        # every row whose retarget writes on a names record: all but rows 5, 6, 8 and 37, which refuse or run
        # the command a message names
        self.assertGreaterEqual(len(set(watched)), 37, watched)


class WatchedBench(Bench):
    """A bench whose `retarget` holds the law on the names record at every move it writes."""

    def __init__(self, root: Path, test: unittest.TestCase) -> None:
        super().__init__(root)
        self.test = test
        self.seen = self.calls = 0
        write(self.root / ADR_PAGE, ADR)

    def retarget(self, old: str, new: str | None) -> dict | str:
        path = rb.names_path(self.definition)
        record = record_values(self) if path.is_file() else None
        if record is None or record.problem:
            return super().retarget(old, new)
        self.calls += 1
        unrelated = f"{REQ}/zz-unrelated-{self.calls}.md"
        write(self.root / unrelated, "# Zz unrelated\n\n## Zz unrelated heading\n\nText.\n")
        write(self.root / ADR_PAGE, ADR.replace("`active`", "`superseded`"))
        text = rb._names_document(self.definition.name, record.pages, record.ids, record.basis,
                                  set(record.withdrawn) | {"ZZW-077"}, record.links)
        path.write_text(text, encoding="utf-8")
        before = record_values(self)
        try:
            dry = retarget(self.definition, old, new, store=self.store)
        except StdoError:
            dry = None
        self.test.assertEqual(path.read_text(encoding="utf-8"), text)
        result = super().retarget(old, new)
        if isinstance(result, str):
            self.test.assertIsNone(dry)
            self.test.assertEqual(path.read_text(encoding="utf-8"), text)
            return result
        self.test.assertIsNotNone(dry)
        names, would = result["names_record"], dry["names_record"]
        self.test.assertEqual(
            (would.get("would_drop", []), would.get("would_record", []), would.get("refused", [])),
            (names.get("dropped", []), names.get("recorded", []), names.get("refused", [])), rt.render(result))
        self.test.assertEqual(path.read_text(encoding="utf-8"),
                              rendered(self, with_changes(before, names), before, moved_pages(result, old, new)),
                              rt.render(result))
        self.test.assertNotIn(unrelated, record_values(self).pages)
        self.seen += 1
        return result


# --- rc.18's review: a rewrite inside a heading's words -----------------------------------------

def listing(result: dict) -> dict:
    """What `retarget` lists, the same for a dry run and a write: each change, each place not changed
    or kept, each names-record change, the count of files and the exit."""
    names = result["names_record"]
    return {"changes": result["changes"], "not_changed": result["not_changed"], "kept": result["kept"],
            "files": result["files"], "exit": exit_status(result),
            "names": {"dropped": names.get("dropped", names.get("would_drop", [])),
                      "recorded": names.get("recorded", names.get("would_record", [])),
                      "refused": names.get("refused", []), "kept": names.get("kept", [])}}


class LawBench(Bench):
    """A bench whose every `retarget` runs first as a dry run, which must write nothing, then with
    `--write`, and holds one of two laws at it: `anchors`, `retarget` changes no anchor (every
    Markdown or HTML page holds the same anchors after as before); or `dry run`, the dry run predicts
    the write (the two list the same, and the write changes exactly the pages and lines the changes
    list and the names record by exactly the listed changes)."""

    PAGES = {".md", ".markdown", ".html", ".htm"}

    def __init__(self, root: Path, test: unittest.TestCase, law: str) -> None:
        super().__init__(root)
        self.test, self.law, self.seen, self.own_seen = test, law, 0, 0

    def files(self) -> dict[str, bytes]:
        return {path.relative_to(self.root).as_posix(): path.read_bytes()
                for path in sorted(self.root.rglob("*")) if path.is_file()}

    def anchors(self) -> dict[str, frozenset[str] | None]:
        targets = rb._Targets()
        return {name: targets.anchors(self.root / name) for name in self.files()
                if Path(name).suffix.lower() in self.PAGES}

    def retarget(self, old: str, new: str | None) -> dict | str:
        if self.law == "enough":
            return self.enough(old, new)
        before, anchors = self.files(), self.anchors()
        record = rb.names_path(self.definition).relative_to(self.root).as_posix()
        values = record_values(self) if record in before else None
        try:
            dry = retarget(self.definition, old, new, store=self.store)
        except StdoError:
            dry = None
        self.test.assertEqual(self.files(), before, "the dry run wrote")
        result = super().retarget(old, new)
        self.seen += 1
        shown = rt.render(result) if isinstance(result, dict) else result
        if self.law == "anchors":
            self.test.assertEqual(self.anchors(), anchors, shown)
            return result
        if isinstance(result, str):
            self.test.assertIsNone(dry, shown)
            self.test.assertEqual(self.files(), before, shown)
            return result
        self.test.assertIsNotNone(dry, shown)
        self.test.assertEqual(listing(dry), listing(result), shown)
        after = self.files()
        lines: dict[str, set[int]] = {}
        for item in result["changes"]:
            lines.setdefault(item["path"], set()).add(item["line"])
        changed = {name for name in set(before) | set(after) if before.get(name) != after.get(name)} - {record}
        self.test.assertEqual(changed, set(lines), shown)
        for name in changed:
            old_lines, new_lines = before[name].decode().split("\n"), after[name].decode().split("\n")
            self.test.assertEqual(len(old_lines), len(new_lines), shown)
            self.test.assertEqual({number for number, (one, other) in enumerate(zip(old_lines, new_lines), 1)
                                   if one != other}, lines[name], shown)
        names = result["names_record"]
        if values is None or values.problem or not (names.get("dropped") or names.get("recorded")):
            self.test.assertEqual(after.get(record), before.get(record), shown)
        else:
            self.test.assertEqual(after[record].decode(), rendered(self, with_changes(values, names), values,
                                                                   moved_pages(result, old, new)), shown)
        return result


    def moved_text(self, old: str, new: str | None) -> list[tuple[str, set[int] | None]]:
        """Where the moved text stands now, read from the move's arguments and the pages, not from `retarget`'s
        plan: each page with the lines of the moved section, or None for the page whole. A move of a folder,
        another file or an id moves no page's text of its own."""
        old_page, hashed, anchor = old.partition("#")
        if not rb._markdown(self.root / old_page):
            return []
        pages = [path.relative_to(self.root).as_posix() for path in sorted(self.root.rglob("*.md"))]
        targets = rb._Targets()

        def holders(name: str) -> list[str]:
            return [page for page in pages if page != old_page and name in (targets.anchors(self.root / page) or ())]

        if new is not None:
            new_page, new_hashed, new_anchor = new.partition("#")
            placed = [(new_page, rb._anchor_slug(new_anchor) if new_hashed else None)]
        elif hashed:
            if anchor in (targets.anchors(self.root / old_page) or ()):
                return []  # the old page still holds it: no move is known
            placed = [(page, anchor) for page in holders(anchor)][:1] if len(holders(anchor)) == 1 else []
        else:
            if (self.root / old_page).exists():
                return []
            record = json.loads(rb.names_path(self.definition).read_text(encoding="utf-8")) if rb.names_path(
                self.definition).is_file() else {}
            placed = [(holders(name)[0], name) for name in record.get("pages", {}).get(old_page, ())
                      if len(holders(name)) == 1]
        found = []
        for page, name in placed:
            if not rb._markdown(self.root / page) or not (self.root / page).is_file():
                continue
            text = (self.root / page).read_text(encoding="utf-8")
            found.append((page, None if name is None else page_model.of(text).sections({name})))
        return found

    def carried(self, old: str, new: str | None) -> tuple[str, set[str], set[str]]:
        """The names a moved section carried, read from the move's arguments, the names record and the pages, not from
        `retarget`'s plan, as the design page's Names a moved section carries declares them (rc.24, U4): the page the
        section went to; the names the record lists under the old page, which the old page no longer holds, that an
        element of the section holds there (held); and those a heading under the moved heading makes by its words,
        the words' anchor or it with a number after it, while holding another anchor there (held under another
        anchor). Nothing for a move of a page, a file, a folder or an id, where no record is read, or where no one
        other page holds the moved anchor."""
        nothing: tuple[str, set[str], set[str]] = ("", set(), set())
        old_page, hashed, written = old.partition("#")
        record = rb.names_path(self.definition)
        if not hashed or not rb._markdown(self.root / old_page) or not record.is_file():
            return nothing
        try:
            listed = set(json.loads(record.read_text(encoding="utf-8"))["pages"].get(old_page, ()))
        except (ValueError, KeyError, TypeError, AttributeError):
            return nothing

        def anchor_of(fragment: str) -> str:
            return fragment if re.fullmatch(r"[\w-]+", fragment) and fragment == fragment.lower() else rb._anchor_slug(fragment)

        anchor = anchor_of(written)
        targets = rb._Targets()
        gone = listed - set(targets.anchors(self.root / old_page) or ())
        if new is not None:
            page, _, at = new.partition("#")
            at = anchor_of(at) if at else anchor
        else:
            if anchor not in gone:
                return nothing
            pages = [path.relative_to(self.root).as_posix() for path in sorted(self.root.rglob("*.md"))]
            holders = [one for one in pages if one != old_page and anchor in (targets.anchors(self.root / one) or ())]
            if len(holders) != 1:
                return nothing
            page, at = holders[0], anchor
        if page == old_page or not (self.root / page).is_file():
            return nothing
        text = "\n".join((self.root / page).read_text(encoding="utf-8").splitlines())
        parsed = commonmark.parse(text)
        heads, seen = [], {}
        for heading in parsed.headings:
            base = commonmark.slug(commonmark.plain(heading.title))
            count = seen.get(base, 0)
            seen[base] = count + 1
            heads.append((heading.line, heading.level, base if count == 0 else f"{base}-{count}", base))
        start = next((index for index, head in enumerate(heads) if head[2] == at), None)
        if start is None:
            return nothing
        first, level = heads[start][0], heads[start][1]
        end = next((head[0] for head in heads[start + 1:] if head[1] <= level), len(text.splitlines()) + 1)
        elements = {element.name for element in parsed.anchors if first <= element.line < end}
        held = ({head[2] for head in heads if first <= head[0] < end} | elements) & gone - {anchor}
        other = set()
        for line, _, holds, base in heads:
            if first < line < end:
                other |= {name for name in gone - held - {anchor} - elements
                          if name != holds and (name == base or re.fullmatch(re.escape(base) + r"-\d+", name))}
        return page, held, other

    def own_links(self, old: str, new: str | None) -> dict[tuple[str, int], str | None]:
        """Each relative link of the moved text, by its page and line, with the page or file it named from the old
        place: the moved page itself where it named that, otherwise its path read from the old page's folder; None
        for a link to a name the section carried that the page it went to holds under another anchor, which
        `retarget` lists (rc.24, U4)."""
        old_page = old.partition("#")[0]
        section_page, held, other = self.carried(old, new)
        own: dict[tuple[str, int], str | None] = {}
        for page, lines in self.moved_text(old, new):
            bound = rb.definition_surfaces(self.definition)
            if self.root / page not in rb._read_pages(bound).texts:
                # a page the definition declares, read where its rewritten fields will declare it
                bound = rb.definition_surfaces(self.definition, moved=(self.root / old_page, self.root / page))
            read = rb._read_pages(bound)
            if self.root / page not in read.texts:
                continue
            basis_root, _ = rb._basis_root(bound, self.store)
            member = rb._members(read.labels, basis_root, bound.root, bound)
            found, _ = rb._citations(bound, read, self.root / page, basis_root, member, rb._Targets())
            for citation in found:
                if citation.form != "link" or citation.rooted or citation.target == self.root / page:
                    continue
                if lines is not None and citation.line not in lines:
                    continue
                path = unquote(urlsplit(citation.text.strip("<>")).path)
                if not path:
                    continue
                named = os.path.normpath(Path(old_page).parent / path)
                fragment = unquote(urlsplit(citation.text.strip("<>")).fragment)
                if named == old_page and old_page == old and not (self.root / old_page).exists():
                    named = new.partition("#")[0] if new else page
                elif named == old_page and old_page != old and fragment and (
                        fragment == old.partition("#")[2] or (page == section_page and fragment in held)):
                    named = page  # the moved heading, or a name its section carried: where the section stands now
                elif named == old_page and old_page != old and page == section_page and fragment in other:
                    own[(page, citation.line)] = None  # carried, and held there under another anchor: listed
                    continue
                own[(page, citation.line)] = Path(named).as_posix()
        return own

    def enough(self, old: str, new: str | None) -> dict | str:
        """`retarget` rewrites enough: each citation of the old place the check reads before the
        command, as `--cited` of the old place lists it, names after the write the new place, or, where
        none is named, resolves; and each relative link of the moved page or section, cited or not, names
        after the write from the new place what it named from the old (`own_links`, read from the move and the
        pages before the command); unless the command lists it as kept or not changed under a rule the
        design page's Move items declare. Each item kept or not changed carries such a rule."""
        try:
            citers = {(item["path"], item["line"]) for item in cited_by(self.definition, old, store=self.store)["citations"]}
        except StdoError:
            citers = set()
        own = self.own_links(old, new)
        # rc.24, U4: the citations of each name a moved section carried, as `--cited` of the old page with it lists them
        section_page, held, other = self.carried(old, new)
        carried_citers: dict[tuple[str, int], str] = {}
        for name in sorted(held | other):
            try:
                found = cited_by(self.definition, f"{old.partition('#')[0]}#{name}", store=self.store)["citations"]
            except StdoError:
                found = []
            for item in found:
                carried_citers[(item["path"], item["line"])] = name
        result = super().retarget(old, new)
        self.seen += 1
        if isinstance(result, str):
            return result
        shown = rt.render(result)
        rules = MOVE_RULES
        listed = set()
        for item in result["kept"] + result["not_changed"]:
            self.test.assertIn(item.get("rule"), rules, f"{item}\n{shown}")
            listed.add((item["path"], item["line"]))

        def at_new(path: str) -> str:
            # a citer on the moved page, or under a moved folder, is read at its new place
            return new + path[len(old):] if new and (path == old or path.startswith(old.rstrip("/") + "/")) else path

        if new is not None:
            try:
                naming = {(item["path"], item["line"]) for item in cited_by(self.definition, new, store=self.store)["citations"]}
            except StdoError:
                naming = set()
        report = check_as_found(self.definition, store=self.store)
        dead = {(item["path"], item["line"]) for item in report["breaches"] if item["kind"] == "dead-citation"}
        for path, line in sorted(citers):
            place = (at_new(path), line)
            if (path, line) in listed or place in listed:
                continue
            if new is not None:
                self.test.assertIn(place, naming, f"{path}:{line} names no new place\n{shown}")
            else:
                self.test.assertNotIn(place, dead, f"{path}:{line} is dead\n{shown}")
        for (path, line), name in sorted(carried_citers.items()):
            if name in other:
                self.test.assertIn((path, line), listed, f"{path}:{line} cites {name}, which the section carried and "
                                   f"{section_page} holds under another anchor, and is not listed\n{shown}")
                continue
            if (path, line) in listed:
                continue
            naming_it = {(item["path"], item["line"])
                         for item in cited_by(self.definition, f"{section_page}#{name}", store=self.store)["citations"]}
            self.test.assertIn((path, line), naming_it, f"{path}:{line} does not name {section_page}#{name}\n{shown}")
        for (path, line), named in sorted(own.items(), key=lambda item: item[0]):
            if (path, line) in listed:
                continue
            self.test.assertIsNotNone(named, f"the own link at {path}:{line} names a name the section carried that "
                                      f"{section_page} holds under another anchor, and is not listed\n{shown}")
            found, _ = self.citations(path, line)
            self.test.assertIn(self.root / named, {citation.target for citation in found if citation.form == "link"},
                               f"the own link at {path}:{line} names from the new place another target than {named}"
                               f"\n{shown}")
        self.own_seen += len(own)
        return result


def move_rules(page: Path | None = None) -> set[str]:
    """The rules the design page's Move items declare for an item kept or not changed."""
    text = (page or DESIGN_PAGE).read_text(encoding="utf-8")
    table = text.split("\n### Move items\n", 1)[1].split("\n## ", 1)[0]
    return {match[1] for match in re.finditer(r"^\|[^|\n]*\| `([a-z-]+)` \| (?:kept|not changed)", table, re.M)}


MOVE_RULES = move_rules()


class SectionMoves(unittest.TestCase):
    """rc.24, U4: a section moved to another page carries its sub-headings, by the declared carrier the design page's
    Names a moved section carries states. A property over section moves: two headings inside the section, one cited
    from another page and one cited by nothing; the section moved to another folder or within its own; the new place
    named, found as the one other page holding the moved heading, or ambiguous, two other pages holding it; the page
    it went to holding the headings' anchors, numbering them after headings of the same words, or the old page having
    numbered them; the cited heading's words plain or holding a link."""

    def test_a_section_move_carries_its_sub_headings(self) -> None:
        for case in itertools.product(("other folder", "same folder"), ("named", "found", "two holders"),
                                      ("holds", "numbers them", "old numbered them"), ("plain", "a link")):
            with self.subTest(case=case), tempfile.TemporaryDirectory() as temporary:
                self.one_move(Bench(Path(temporary)), *case)

    def one_move(self, b: Bench, folder: str, receiver: str, numbering: str, words: str) -> None:
        new_folder = f"{REQ}/b/deep" if folder == "other folder" else f"{REQ}/a"
        b.page("x.md", "# X\n\nText.\n", folder=f"{REQ}/other")
        if receiver == "two holders":
            b.page("H.md", "# H\n\n## Sec\n\nH's own.\n", folder=f"{REQ}/h")
        title = "See [x](../other/x.md)" if words == "a link" else "Part"
        base = "see-x" if words == "a link" else "part"
        same_words = f"## {title}\n\nOwn.\n\n## Rest\n\nOwn rest.\n\n"
        before_old = same_words if numbering == "old numbered them" else ""
        before_new = same_words.replace("../other/", os.path.relpath(f"{REQ}/other", new_folder) + "/") if (
            numbering == "numbers them") else ""
        section = f"## Sec\n\nT.\n\n### {title}\n\nU.\n\n### Rest\n\nV.\n"
        old = b.page("P.md", f"# P\n\n{before_old}{section}\n## Keep\n\nKept.\n", folder=f"{REQ}/a")
        new = b.page("Q.md", f"# Q\n\n{before_new}Q text.\n", folder=new_folder)
        cited_name = f"{base}-1" if numbering == "old numbered them" else base
        rest_name = "rest-1" if numbering == "old numbered them" else "rest"
        citer = b.page("c.md", f"# C\n\nSee [a](a/P.md#{cited_name}).\n")
        b.names()
        # a link to the numbered anchor of a heading whose words another heading of its page shares is a breach before
        # any move, as the check reads it: the old page's numbering is then the names record's case alone
        self.assertEqual(b.check(citer, 3), "breach" if numbering == "old numbered them" else "resolves")
        b.page("P.md", f"# P\n\n{before_old}## Keep\n\nKept.\n", folder=f"{REQ}/a")
        b.page("Q.md", f"# Q\n\n{before_new}Q text.\n\n{section}", folder=new_folder)  # moved by hand, as written
        result = b.retarget(f"{old}#sec", f"{new}#sec" if receiver == "named" else None)
        self.assertIsInstance(result, dict, result)
        shown = rt.render(result)
        listed = json.loads(rb.names_path(b.definition).read_text(encoding="utf-8"))["pages"]
        names_q = rb._Targets().anchors(b.root / new) or ()
        if receiver == "two holders":
            # nothing is carried: the citation of the heading inside the section is untouched, and the old page's
            # entry keeps the headings' names
            self.assertEqual(b.outcome(result, citer, 3), "untouched", shown)
            self.assertTrue({cited_name, rest_name} <= set(listed[old]), (listed[old], shown))
            self.assertEqual(b.check(citer, 3), "breach", shown)
            return
        if words == "a link":
            # the link in the heading's words names what it named, so the anchor stands
            heading_line = next(number for number, line in enumerate((b.root / new).read_text().splitlines(), 1)
                                if line.startswith("### See"))
            self.assertEqual(b.check(new, heading_line), "resolves", shown)
            self.assertIn(base if numbering != "numbers them" else f"{base}-1", names_q, shown)
        if numbering == "holds":
            # carried and held there: each citation rewritten there, the old page's entry losing the names, and the
            # check after the command reads the record as current
            self.assertEqual(b.outcome(result, citer, 3), "rewritten", shown)
            self.assertEqual(names_now(b, citer, 3), new, shown)
            self.assertEqual(b.check(citer, 3), "resolves", shown)
            self.assertEqual(set(listed.get(old, ())) & {"sec", cited_name, rest_name}, set(), (listed.get(old), shown))
            self.assertEqual(record_now(b), "the names record is current with no `record-names` after the command",
                             shown)
            self.assertEqual(exit_status(result), 0, shown)
            return
        # carried and held there under another anchor: the citation not changed under `anchor`, the record keeping
        # each such name, listed as kept, and the command exiting 1
        items = [item for item in result["not_changed"] if (item["path"], item["line"]) == (citer, 3)]
        self.assertEqual([item["rule"] for item in items], ["anchor"], shown)
        kept = {item["name"] for item in result["names_record"].get("kept", [])}
        self.assertEqual(kept, {f"{old}#{cited_name}", f"{old}#{rest_name}"}, shown)
        self.assertTrue({cited_name, rest_name} <= set(listed[old]), (listed[old], shown))
        self.assertNotIn("sec", listed[old], shown)
        self.assertEqual(exit_status(result), 1, shown)
        self.assertEqual(b.check(citer, 3), "breach", shown)
        # the check after it: the record's line dead where the name left is cited, the record not current where not
        record = rb.names_path(b.definition).name
        report = check_as_found(b.definition, store=b.store)
        self.assertEqual([item["text"] for item in report["breaches"] if item["path"] == record],
                         [f"{old}#{cited_name}"], shown)
        reasons = [item["reason"] for item in report["invalid"] if item["path"] == record]
        self.assertEqual(len(reasons), 1, reasons)
        self.assertTrue(reasons[0].startswith("the names record is not current: ") and f"{old}#{rest_name}" in reasons[0]
                        and f"{old}#{cited_name}" not in reasons[0], reasons)


# --- rc.24, U2: the core-value mapping, total over the code's declared outcomes ------------------

CORE_VALUES = ("satisfied", "falsified", "indeterminate", "out_of_frame", "invalid_basis")


def core_value_rows(page: Path | None = None) -> list[tuple[str, str, str]]:
    """The rows of the design page's core-value mapping, its one source: each operation, the outcome as the code
    names it, and the value, as the page writes them."""
    text = (page or DESIGN_PAGE).read_text(encoding="utf-8")
    table = text.split("\n### Core values\n", 1)[1].split("\n## ", 1)[0]
    rows = []
    for line in table.splitlines():
        if line.startswith("| ") and not line.startswith("| Operation |"):
            cells = [cell.strip() for cell in line.strip().strip("|").split(" | ")]
            outcome = re.fullmatch(r"`([^`]+)`", cells[1])
            rows.append((cells[0], outcome[1] if outcome else cells[1], cells[2]))
    return rows


def listed_at(result: dict, outcome: str) -> object:
    """The list a result holds for an item outcome: `changes`, or `names_record.dropped`; None where it holds none."""
    where, _, inner = outcome.split(",")[0].partition(".")
    value = result.get(where)
    return value.get(inner) if inner and isinstance(value, dict) else None if inner else value


class CoreValues(unittest.TestCase):
    """rc.24, U2: the design page maps the domain outcomes of the four operations into FOUNDATIONS, Results once, as a
    total function a consumer applies; no result carries a core value."""

    def test_the_mapping_is_total_over_the_declared_outcomes(self) -> None:
        declared = {**rb.OUTCOMES, "retarget": rt.OUTCOMES}
        rows = core_value_rows()
        # every outcome the code declares has exactly one row, and no row names one it does not declare
        named = [(operation, outcome) for operation, outcome, _ in rows]
        self.assertEqual(len(named), len(set(named)), named)
        self.assertEqual(sorted(named), sorted((operation, outcome) for operation, outcomes in declared.items()
                                               for outcome in outcomes))
        # each row's value is one core value, written as code: the function is total onto the core
        for operation, outcome, value in rows:
            self.assertRegex(value, r"^`[a-z_]+`$", (operation, outcome))
            self.assertIn(value.strip("`"), CORE_VALUES, (operation, outcome))
        # each item outcome is a list the operation's result holds as the code emits it, and no result names a value
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.page("lake.md", "# Lake\n\nStill.\n")
            b.page("c.md", "# C\n\nSee [w](water.md#pond-water) and [g](gone.md).\n\nSee [l](lake.md).\n\n"
                           "Copied from `specification/requirements/lake.md`.\n")
            b.names()
            results = {"check-references": [check_as_found(b.definition, store=b.store)],
                       "--cited": [cited_by(b.definition, f"{REQ}/water.md", store=b.store)],
                       "record-names": [record_names(b.definition, write=False, store=b.store)]}
            # names to drop and record, a dry run and a write; then a page a mention keeps
            b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
            results["retarget"] = [retarget(b.definition, f"{REQ}/water.md", f"{REQ}/ponds.md", write=written,
                                            store=b.store) for written in (False, True)]
            b.move(f"{REQ}/lake.md", f"{REQ}/lakes.md")
            results["retarget"].append(retarget(b.definition, f"{REQ}/lake.md", f"{REQ}/lakes.md", write=True,
                                                store=b.store))
            # a record not as `record-names` writes it: a drop refused
            record = rb.names_path(b.definition)
            write(record, record.read_text(encoding="utf-8").replace("\n", "\n\n", 1))
            b.move(f"{REQ}/ponds.md", f"{REQ}/pools.md")
            results["retarget"].append(retarget(b.definition, f"{REQ}/ponds.md", f"{REQ}/pools.md", store=b.store))
        for operation, outcomes in declared.items():
            for outcome in outcomes:
                if outcome.startswith("exit "):
                    continue  # a run's outcome: its exit status, and the field named beside it
                held = [listed_at(result, outcome) for result in results[operation]]
                held = [value for value in held if value is not None]
                self.assertTrue(held and all(isinstance(value, list) for value in held), (operation, outcome))
        for operation, found in results.items():
            for result in found:
                words = set(re.findall(r"[a-z_]+", json.dumps(result)))
                self.assertEqual(words & set(CORE_VALUES), set(), operation)


class RetargetLaws(unittest.TestCase):
    """rc.18's review: `retarget` rewrote a link's label inside a heading's words, so the heading's
    anchor changed and its citation, live before the command, turned dead; and with the heading on
    the moved page, the dry run listed one anchor for the names record and the write recorded
    another. The two laws, `retarget` changes no anchor and the dry run predicts the write, over every
    move of the outcome table; the two reproductions; and the one decision the check's message and
    `retarget` share for a citation an anchor is made from."""

    maxDiff = None

    def over_every_move(self, law: str) -> None:
        seen = []
        own = set()
        for number, form, *expected in ROWS:
            if expected[OPERATIONS.index("retarget")] == "n/a":
                continue
            with self.subTest(row=number, law=law), tempfile.TemporaryDirectory() as temporary:
                b = LawBench(Path(temporary), self, law)
                globals()[f"row_{number}"](b)
                seen.extend([number] * b.seen)
                if b.own_seen:
                    own.add(number)
        if law == "enough":
            # rc.23, item 1: the moves whose moved text holds an own link, the six of rc.23 cited by nothing; rc.24,
            # U4: a section's own link to a heading it carried that the page it went to holds under another anchor (82),
            # and a link in the words of a heading inside the section (83)
            self.assertTrue({43, 71, 73, 74, 75, 76, 77, 78, 79, 80, 82, 83} <= own, sorted(own))
        # every row that runs `retarget` but rows 5 and 8, which run the command a message names
        self.assertEqual(sorted(set(seen)), [number for number, _, *expected in ROWS
                                              if expected[OPERATIONS.index("retarget")] != "n/a"
                                              and number not in (5, 8)])

    def test_retarget_changes_no_anchor_over_every_move(self) -> None:
        self.over_every_move("anchors")

    def test_retarget_rewrites_enough_over_every_move(self) -> None:
        self.assertTrue(MOVE_RULES)
        self.over_every_move("enough")

    def test_the_dry_run_predicts_the_write_over_every_move(self) -> None:
        self.over_every_move("dry run")

    def test_the_reviewers_heading_link_on_another_page(self) -> None:
        """The heading `## [policy.md](policy.md)` on a handbook page, cited by its anchor from a
        dispatch page; policy.md renamed by hand. The command the check names at the heading's link,
        run as written, rewrites the link's destination and keeps its label, so the dispatch link stays
        live, and the check passes with the record as the command leaves it."""
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.page("policy.md", "# Policy\n\nRules.\n")
            handbook = b.page("handbook.md", "# Handbook\n\n## [policy.md](policy.md)\n\nThe policy.\n")
            dispatch = b.page("dispatch.md", "# Dispatch\n\nSee [the policy heading](handbook.md#policymd).\n")
            b.names()
            b.move(f"{REQ}/policy.md", f"{REQ}/governance.md")
            self.assertEqual(b.check(dispatch, 3), "resolves")
            advice = advice_at(check_as_found(b.definition), handbook, 3)
            self.assertIn("`stdo retarget", advice)
            code, text = run_named(b.definition, advice, new_page=f"{REQ}/governance.md")
            self.assertEqual(code, 0, text)
            self.assertEqual((b.root / handbook).read_text(),
                             "# Handbook\n\n## [policy.md](governance.md)\n\nThe policy.\n", text)
            self.assertIn(f"kept: {handbook}:3: policy.md: ", text)
            self.assertNotIn("not changed", text)
            report = check_as_found(b.definition)
            self.assertEqual((report["valid"], report["breaches"]), (True, []), render_text(report))
            keep_names_current(b.definition)
            self.assertEqual(b.check(dispatch, 3), "resolves")

    def test_the_reviewers_heading_link_on_the_moved_page(self) -> None:
        """The heading `## [policy.md](policy.md)` on policy.md itself, cited by its anchor from a
        dispatch page; policy.md renamed by hand. The dry run lists the names the write records, the
        heading's anchor among them, and the dispatch link resolves after the write."""
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.page("policy.md", "# Policy\n\n## [policy.md](policy.md)\n\nRules.\n")
            dispatch = b.page("dispatch.md", "# Dispatch\n\nSee [the policy heading](policy.md#policymd).\n")
            b.names()
            b.move(f"{REQ}/policy.md", f"{REQ}/governance.md")
            old, new = f"{REQ}/policy.md", f"{REQ}/governance.md"
            dry = retarget(b.definition, old, new)
            done = retarget(b.definition, old, new, write=True)
            self.assertEqual(listing(dry), listing(done), rt.render(done))
            self.assertEqual(done["names_record"]["recorded"], [new, f"{new}#policy", f"{new}#policymd"], rt.render(done))
            self.assertEqual((b.root / new).read_text(), "# Policy\n\n## [policy.md](governance.md)\n\nRules.\n")
            self.assertEqual(exit_status(done), 0, rt.render(done))
            report = check_as_found(b.definition)
            self.assertEqual((report["valid"], report["breaches"]), (True, []), render_text(report))
            self.assertEqual(b.check(dispatch, 3), "resolves")

    def test_a_citation_an_anchor_is_made_from_names_no_command(self) -> None:
        """A bare path, a path in angle brackets and text written as a link, each in a heading's words:
        after the page they cite is moved by hand, the check's message at each names no command and
        gives the heading's remedy, the alias first, the gone page's message lists each among the
        places to rewrite by hand,
        and `retarget` lists each as not changed and changes no anchor; the same path in a paragraph is
        named `retarget` and rewritten. One decision, `reference_binding._anchor_reads`, for both."""
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.page("my pond.md", "# My pond\n\nStill.\n")
            page = b.page("h.md", "# H\n\n## Notes on water.md\n\nText.\n\n## See <water.md>\n\nText.\n\n"
                                  "## See [p](my pond.md)\n\nText.\n\nSee water.md here.\n")
            b.names()
            anchors = rb._Targets().anchors(b.root / page)
            b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
            b.move(f"{REQ}/my pond.md", f"{REQ}/ponds2.md")
            report = check_as_found(b.definition)
            for line, anchor in ((3, "notes-on-watermd"), (7, "see-watermd"), (11, "see-pmy-pondmd")):
                with self.subTest(line=line):
                    advice = advice_at(report, page, line)
                    self.assertNotIn("`stdo", advice)
                    self.assertRegex(advice, f'^first keep the heading\'s anchor: write <a id="{anchor}"></a>')
            self.assertIn("`stdo retarget", advice_at(report, page, 15))
            gone = advice_at(report, rb.names_path(b.definition).name,
                             next(item["line"] for item in report["breaches"] if item["text"] == f"{REQ}/water.md"))
            self.assertIn(f"{page}:3, {page}:7", gone)
            result = b.retarget(f"{REQ}/water.md", f"{REQ}/ponds.md")
            self.assertEqual([(item["line"], item["form"]) for item in result["not_changed"]],
                             [(3, "path"), (7, "link")], rt.render(result))
            self.assertEqual([item["line"] for item in result["changes"]], [15], rt.render(result))
            written = b.retarget(f"{REQ}/my pond.md", f"{REQ}/ponds2.md")
            self.assertEqual([item["line"] for item in written["not_changed"]], [11], rt.render(written))
            self.assertEqual(exit_status(written), 1)
            self.assertEqual(rb._Targets().anchors(b.root / page), anchors)

    def test_a_label_that_opens_with_the_pages_name_is_no_mention(self) -> None:
        """A link's label that opens with the cited page's name belongs to its citation: the gone page's
        message lists it as no mention to rewrite by hand, and `retarget` relabels it in a paragraph,
        keeps it in a heading's words, and lists neither as a mention."""
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.page("policy.md", "# Policy\n\nRules.\n")
            page = b.page("r.md", "# R\n\n## [policy.md](policy.md)\n\nSee [policy.md](policy.md).\n")
            b.names()
            b.move(f"{REQ}/policy.md", f"{REQ}/governance.md")
            report = check_as_found(b.definition)
            record = rb.names_path(b.definition).name
            gone = [item for item in report["breaches"] if item["path"] == record]
            self.assertEqual(len(gone), 1, render_text(report))
            self.assertNotIn("in a form the check does not read", gone[0]["instead"])
            result = b.retarget(f"{REQ}/policy.md", f"{REQ}/governance.md")
            self.assertEqual((result["not_changed"], exit_status(result)), ([], 0), rt.render(result))
            self.assertEqual((b.root / page).read_text(),
                             "# R\n\n## [policy.md](governance.md)\n\nSee [governance.md](governance.md).\n")
            self.assertEqual([(item["line"], item["form"]) for item in result["kept"]], [(3, "label")])


# Pages written so that each condition of `reference_binding._letter_keeps_anchors`, left out, lets it say a letter
# keeps every anchor where the page with the letter, read in full, holds other anchors.
LETTER_PAGES = {
    # a letter after `(`, `)`, a quotation mark, `!`, a backslash, between `]` and `(` or two backticks, or after white
    # space cuts a link or an image from its destination, or opens a code span, so `(x)` is read as code or as text
    "links.md": "# Links\n\nOpen [k]( l`). (a) `m` here.\n\nClose [a](b`c (tt)). (b) `d` here.\n\n"
                "Double [a](b`c \"tt\"). (c) `d` here.\n\nSingle [a](b`c 'tt'). (d) `d` here.\n\n"
                "Bang ![a [b](c)](d`e). (e) `f` here.\n\nSlash \\`. (f) `x` here.\n\n"
                "Bracket [a](b`c). (g) `d` here.\n\nTicks ``x`. (i) `y`` here.\n",
    # a letter in a line of a `---` that is no front matter makes it front matter
    "front.md": "---\na: b: c. (b)\n...\n\nText.\n",
    # a letter in a label names a definition no more, so a link reads its destination
    "definition.md": "# Def\n\n[bar]: /u\n\n[foo][bar](b`c). (a) `d` here.\n",
    # a letter makes a paragraph a definition, which another paragraph's label then names
    "defines.md": "# Para\n\n[]: /u\n\n[foo][z](b`c). (a) `d` here.\n",
    # a heading's words, an `id` in a paragraph, a fence, a table row whose text opens after code, a label's letter
    "places.md": "# Places\n\n## Notes on fees.md\n\nInline <span id=\"s1\">x</span> and [a](fees.md).\n\n"
                 "```\nfees.md\n```\n\n`y`| By Y and (f) |\n\nLabels (a) and (b) here, fees.md.\n",
    # a letter that splits a run of backticks pairs the paragraph's backticks anew, lines away
    "code.md": "# Code\n\n`a``b` and `` c `d` `` and ```e``` and `f` `g`.\n| `x` | By X and (a) |\n"
               "`y`| By Y and (b) |\n`z` text (c) after.\nText `p`q`r` and \\`s` and `t\\`.\n",
}


class RetargetCost(unittest.TestCase):
    """T-013 item 4: `retarget` decided whether an anchor is made from each citation's text by writing a letter at
    its end and reading the whole citing page again, so moving the method's most-cited standard parsed 1,355
    lettered pages, 46 times the Product's text: 39 s and 1.2 GB where the check takes 8 s and 160 MB. The page's
    own parse decides a letter in a paragraph (`reference_binding._letter_keeps_anchors`), and the page with the
    letter is read only where it cannot."""

    def parses(self, citations: int) -> int:
        """The texts the dry run of a move parses, the moved page cited `citations` times over as many paragraphs:
        by a link, by a link to a heading, by a label that names the page and in code."""
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.page("fees.md", "# Fees\n\n## Night fees\n\nAt night.\n")
            b.page("c.md", "# C\n\n" + "".join(
                f"Rule {n} reads [the fees](fees.md), [night fees](fees.md#night-fees) and [fees.md](fees.md); "
                f"see `fees.md`.\n\n" for n in range(citations)))
            b.names()
            b.move(f"{REQ}/fees.md", f"{REQ}/charges.md")
            parsed: list[str] = []
            read = commonmark._Reader.read

            def counted(reader: commonmark._Reader, text: str) -> list:
                parsed.append(text)
                return read(reader, text)

            commonmark.parse.cache_clear()
            with mock.patch.object(commonmark._Reader, "read", counted):
                result = retarget(b.definition, f"{REQ}/fees.md", f"{REQ}/charges.md", store=b.store)
            commonmark.parse.cache_clear()
        self.assertEqual((len(result["changes"]), len(result["not_changed"])), (3 * citations, citations),
                         rt.render(result))
        return len(parsed)

    def read_back(self, citations: int) -> tuple[dict[str, int], int, list[str], list[str], list[str]]:
        """The dry runs of two moves, each page cited `citations` times in forms whose rewrite is read back as it
        would leave its page, a text no file holds: in a paragraph that holds HTML and in an HTML page, where the
        page's own parse decides nothing; in a heading's words, by a link and by a bare path, whose remedy is checked;
        and by a standard's member name. Returns the texts each cache of the manager holds after them, the texts
        parsed inside a reading apart (`page.apart`), each cache asked inside one, each value computed twice in one,
        and each file of the Products a dry run read more than once."""
        caches = {f"{module.__name__}.{name}": value
                  for module in (importlib.import_module(f"stdo_toolchain.{found.name}")
                                 for found in pkgutil.iter_modules(page_model.__spec__.submodule_search_locations
                                                                   or [str(Path(page_model.__file__).parent)]))
                  for name, value in vars(module).items()
                  if hasattr(value, "cache_info") and getattr(value, "__module__", None) == module.__name__}
        asked: list[str] = []
        apart: list[str] = []
        read = commonmark._Reader.read
        # whether a text read now may be kept: every text, where no reading is apart
        kept = getattr(page_model, "kept", lambda: True)

        def counted(reader: commonmark._Reader, text: str) -> list:
            if not kept():
                apart.append(text)
            return read(reader, text)

        files: list[Path] = []
        twice: set[str] = set()
        read_bytes = Path.read_bytes

        def opened(path: Path) -> bytes:
            files.append(path.resolve())
            return read_bytes(path)

        computed: list[tuple] = []

        def recorded(name: str, cache):
            def ask(*args, **kwargs):
                if not kept():
                    asked.append(name)
                return cache(*args, **kwargs)

            def compute(*args, **kwargs):
                if not kept():
                    computed.append((page_model._READ.get(), name, args))
                return cache.__wrapped__(*args, **kwargs)
            ask.__wrapped__, ask.cache_info, ask.cache_clear = compute, cache.cache_info, cache.cache_clear
            return ask

        for cache in caches.values():
            cache.cache_clear()
        with tempfile.TemporaryDirectory() as temporary, contextlib.ExitStack() as patches:
            patches.enter_context(mock.patch.object(commonmark._Reader, "read", counted))
            patches.enter_context(mock.patch.object(Path, "read_bytes", opened))
            from stdo_toolchain import util
            classified = util.classified_bytes

            def opened_classified(path: Path):
                # the page model's one read point, which takes a path's kind before it opens it
                files.append(Path(path).resolve())
                return classified(path)

            patches.enter_context(mock.patch.object(util, "classified_bytes", opened_classified))
            for name, cache in caches.items():
                module, attribute = name.rsplit(".", 1)
                patches.enter_context(mock.patch.object(sys.modules[module], attribute, recorded(name, cache)))
            (Path(temporary) / "a").mkdir()
            b = Bench(Path(temporary) / "a")
            b.page("fees.md", "# Fees\n\nAt night.\n")
            b.page("c.md", "# C\n\nRules (a) and (b).\n\n" + "".join(
                f"## Fees {n} in [fees.md](fees.md) and fees.md\n\nRule {n} reads <em>the</em> [fees](fees.md).\n\n"
                for n in range(citations)))
            b.page("c.html", "<h1 id=\"c\">C</h1>\n" + "".join(
                f"<p>Rule {n} reads <a href=\"fees.md\">fees</a>.</p>\n" for n in range(citations)))
            b.names()
            b.move(f"{REQ}/fees.md", f"{REQ}/charges.md")
            files.clear()
            result = retarget(b.definition, f"{REQ}/fees.md", f"{REQ}/charges.md", store=b.store)
            twice |= {str(path) for path in files if files.count(path) > 1 and b.root.resolve() in path.parents}
            self.assertEqual([len(result[key]) for key in ("changes", "kept", "not_changed")],
                             [3 * citations, citations, citations], rt.render(result))
            (Path(temporary) / "b").mkdir()
            b = Bench(Path(temporary) / "b")
            method_source(b)
            b.page("r.md", "# R\n\n" + "".join(f"Rule {n}: under GLOSSARY, Defined terms apply.\n\n"
                                                for n in range(citations)))
            b.names()
            glossary = "build_tenants/main/payload/standards/GLOSSARY.md"
            b.move(glossary, "build_tenants/main/payload/standards/LEXICON.md")
            files.clear()
            result = retarget(b.definition, glossary, "build_tenants/main/payload/standards/LEXICON.md", store=b.store)
            twice |= {str(path) for path in files if files.count(path) > 1 and b.root.resolve() in path.parents}
            self.assertEqual(len(result["changes"]), citations, rt.render(result))
        held = {name: cache.cache_info().currsize for name, cache in caches.items()}
        for cache in caches.values():
            cache.cache_clear()
        again = sorted({name for at, (reading, name, args) in enumerate(computed)
                        if any(other[0] is reading and other[1:] == (name, args) for other in computed[:at])})
        return held, len(apart), asked, again, sorted(twice)

    def test_a_text_read_back_is_kept_by_no_cache(self) -> None:
        """Each page read back as a rewrite or a remedy would leave it is read apart and dropped: no cache is asked
        while it is read, so none keeps it, and the caches that hold a page's text hold as many texts for twenty
        citations as for two; what is read of it is computed once while it is read; a file asked for while it is
        read is read by the command's reading, once."""
        (two, apart_two, *_), (twenty, apart_twenty, asked, again, twice) = self.read_back(2), self.read_back(20)
        texts = [name for name in two if name.rsplit(".", 1)[1] in ("parse", "html_page", "_starts", "_visible",
                                                                     "_visible_text")]
        self.assertEqual({name: twenty[name] for name in texts}, {name: two[name] for name in texts})
        self.assertEqual(sorted(set(asked)), [])
        self.assertGreaterEqual(apart_twenty - apart_two, 5 * 18)
        self.assertEqual(again, [])
        self.assertEqual(twice, [])

    def test_a_move_parses_no_page_again_for_each_citation(self) -> None:
        """Forty citations in paragraphs and their mentions, decided without reading a page with a letter written in
        it: the dry run parses the texts it parses for two."""
        self.assertEqual(self.parses(40), self.parses(2))

    def test_the_page_decides_a_letter_only_where_the_page_with_it_agrees(self) -> None:
        """At every offset of pages written against each condition of `_letter_keeps_anchors`, where it says a letter
        keeps every anchor, the page with the letter, read in full by the check's own anchor function, holds the
        page's anchors. And it says so at a link's destination and at a path in a paragraph."""
        for name, text in LETTER_PAGES.items():
            page = Path("/product") / name
            anchors = rb._text_anchors(page, text)
            for offset in range(1, len(text) + 1):
                if rb._letter_keeps_anchors(page, text, offset):
                    near = f"{text[max(0, offset - 20):offset]}|{text[offset:offset + 8]}"
                    with self.subTest(page=name, at=offset, near=near):
                        lettered = text[:offset] + "z" + text[offset:]
                        self.assertEqual(rb._Targets(texts={page: lettered}).anchors(page), anchors)
        text = "# P\n\nSee [the fees](fees.md#night-fees), and fees.md here.\n"
        for end in (text.index("#night-fees") + 11, text.index("fees.md here") + 7):
            self.assertTrue(rb._letter_keeps_anchors(Path("/product/p.md"), text, end))
        commonmark.parse.cache_clear()


class RemedyInAHeading(unittest.TestCase):
    """The remedies the check and `retarget` give for a citation in a heading's words, each followed
    as written: the hand edit with the alias on the line directly after the heading, or the
    heading's own move. Every citer of the heading resolves after each step, and the check passes at
    the end."""

    ALIAS = '<a id="notes-on-watermd"></a>'

    def gone_page_command(self, b: Bench) -> None:
        """The command the gone page's message names, run as written, then the names record written."""
        report = check_as_found(b.definition)
        record = rb.names_path(b.definition).name
        line = next(item["line"] for item in report["breaches"] if item["text"] == f"{REQ}/water.md")
        code, text = run_named(b.definition, advice_at(report, record, line), new_page=f"{REQ}/ponds.md")
        self.assertEqual(code, 0, text)
        keep_names_current(b.definition)

    def test_the_alias_the_check_gives(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            page = b.page("h.md", "# H\n\n## Notes on water.md\n\nText.\n")
            citer = b.page("c.md", "# C\n\nSee [the notes](h.md#notes-on-watermd).\n")
            b.names()
            b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
            advice = advice_at(check_as_found(b.definition), page, 3)
            self.assertIn(f"first keep the heading's anchor: write {self.ALIAS} on the line directly after the "
                          "heading, beside any alias already there", advice)
            b.page("h.md", f"# H\n\n## Notes on ponds.md\n{self.ALIAS}\n\nText.\n")
            self.assertEqual(b.check(citer, 3), "resolves")
            self.gone_page_command(b)
            report = check_as_found(b.definition)
            self.assertEqual((report["valid"], report["breaches"]), (True, []), render_text(report))
            self.assertEqual(b.check(citer, 3), "resolves")

    def test_the_headings_own_move_retarget_gives(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            page = b.page("h.md", "# H\n\n## Notes on water.md\n\nText.\n")
            citer = b.page("c.md", "# C\n\nSee [the notes](h.md#notes-on-watermd).\n")
            b.names()
            b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
            result = b.retarget(f"{REQ}/water.md", f"{REQ}/ponds.md")
            [item] = result["not_changed"]
            self.assertEqual((item["path"], item["line"]), (page, 3), rt.render(result))
            # rc.20's review: the rename it proposes names the words the move's rewrite would leave, and their anchor
            self.assertIn("to rewrite it, rewrite the heading's line to read ## Notes on ponds.md, whose anchor is then "
                          f"notes-on-pondsmd, and write the earlier anchor as an alias, {self.ALIAS}, on the line directly "
                          "after the heading, beside any alias already there, or run `stdo retarget", item["reason"])
            b.page("h.md", "# H\n\n## Notes on ponds.md\n\nText.\n")
            code, text = run_named(b.definition, item["reason"], new_anchor="notes-on-pondsmd")
            self.assertEqual(code, 0, text)
            self.assertEqual((b.root / citer).read_text(), "# C\n\nSee [the notes](h.md#notes-on-pondsmd).\n", text)
            self.assertEqual(b.check(citer, 3), "resolves")
            self.gone_page_command(b)
            report = check_as_found(b.definition)
            self.assertEqual((report["valid"], report["breaches"]), (True, []), render_text(report))
            self.assertEqual(b.check(citer, 3), "resolves")

    def test_a_path_in_an_id_value_is_a_mention(self) -> None:
        """No citation stands in an `id` or `name` value, which the check blanks; a path written there is
        a mention, which an anchor is made from but no heading's words hold: the gone page's message
        and `retarget` list it as any other mention, with no heading's alias."""
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            page = b.page("h.md", '# H\n\n## Notes\n<a id="water.md"></a>\n\nText.\n')
            b.names()
            b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
            report = check_as_found(b.definition)
            gone = advice_at(report, rb.names_path(b.definition).name,
                             next(item["line"] for item in report["breaches"] if item["text"] == f"{REQ}/water.md"))
            self.assertIn(f"each place that names it in a form the check does not read, {page}:4", gone)
            self.assertNotIn("in the words of a heading", gone)
            result = b.retarget(f"{REQ}/water.md", f"{REQ}/ponds.md")
            [item] = result["not_changed"]
            self.assertEqual((item["line"], item["form"], item["rule"]), (4, "mention", "mention"), rt.render(result))
            self.assertNotIn("words of a heading", item["reason"])

    def test_a_kept_labels_alias(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.page("policy.md", "# Policy\n\nRules.\n")
            b.page("handbook.md", "# Handbook\n\n## [policy.md](policy.md)\n\nThe policy.\n")
            dispatch = b.page("dispatch.md", "# Dispatch\n\nSee [the policy heading](handbook.md#policymd).\n")
            b.names()
            b.move(f"{REQ}/policy.md", f"{REQ}/governance.md")
            result = b.retarget(f"{REQ}/policy.md", f"{REQ}/governance.md")
            [item] = result["kept"]
            alias = '<a id="policymd"></a>'
            # the rename it proposes names the words, as the move's rewrite would leave them, and their anchor
            self.assertIn(f"to rename it, rewrite the heading's line to read ## [governance.md](governance.md), whose "
                          f"anchor is then governancemd, and write the earlier anchor as an alias, {alias}, "
                          "on the line directly after the heading", item["reason"])
            b.page("handbook.md", f"# Handbook\n\n## [governance.md](governance.md)\n{alias}\n\nThe policy.\n")
            self.assertEqual(b.check(dispatch, 3), "resolves")
            keep_names_current(b.definition)
            report = check_as_found(b.definition)
            self.assertEqual((report["valid"], report["breaches"]), (True, []), render_text(report))
            self.assertEqual(b.check(dispatch, 3), "resolves")


# --- rc.19's review: every printed remedy, applied as written ------------------------------------

COMMAND = re.compile(r"`(stdo (?:retarget|record-names) [^`]*)`")
# The remedy shapes the check prints, each matched from the remedy's opening; a remedy no shape
# matches fails the test. Each is applied as written: an edit at the place, an alias at a heading or a
# command; or it names none to apply, and is listed by name with why (`RemedyLaw.NOT_MECHANICAL`).
EDITS = (
    ("moved heading", re.compile(r"write (.+?): \S+ is now in \S+")),
    ("letter case", re.compile(r"write the name as the file system holds it, (.+?): \S.* names, does not exist as written")),
    ("path from this page", re.compile(r"write the path from this page, (.+?): a path that opens with /")),
    ("angle brackets", re.compile(r"write the destination in angle brackets, (.+?): as written it is no link")),
    ("plain form's words as written", re.compile(r"write the (?:member's name|heading's words)[^,]*(?:, capitals "
                                                 r"included)?, (.+?): the plain form names")),
)
# A correction by hand that names no destination, which the row's own move fills: the place the
# row moved the target to, as the author knows it.
FILLED = (
    ("path corrected to where the row moved it", re.compile(
        r"correct the path to where the (?:page|file|folder) is now, or remove the citation: (.+?), which the "
        r"(?:link's|bare|field's) path names")),
    ("member's name corrected to the standard the row moved it to", re.compile(
        r"correct the member's name to the standard that holds the heading now, or remove the citation: (.+?), the "
        r"method's standard")),
)
RENAMED = re.compile(r"where the heading was renamed, write its earlier anchor as an alias, (<a id=\"([^\"]+)\"></a>), "
                     r"on the line directly after it in (\S+?)(?:, beside any alias already there)?, and every citer "
                     r"resolves")
BY_HAND = (
    ("rooted, no file", re.compile(r"write the path from this page, not from /: ")),
    ("never listed", re.compile(r"correct the path to the page meant, or remove the citation: .*the names record does "
                                r"not list it, so no move of it is known")),
    ("correct by hand", re.compile(r"correct ")),
    ("choice of what a page holds", re.compile(r"cite |link the anchor of the heading meant|give each label |"
                                               r"name a file the basis holds")),
    ("list item", re.compile(r"write the list item as ")),
    ("gone page named in other forms", re.compile(r"rewrite by hand ")),
    ("citers to repair", re.compile(r"repair the citers |where its declaration was deleted by mistake")),
)
CAUSED = (
    ("moved", re.compile(r"where the (?:page|file|folder|standard) (?:moved|was renamed in its folder), `")),
    ("mistyped or moved", re.compile(r"where the definition's path to it is mistyped, correct it; where the page moved, `")),
    ("named move", re.compile(r"`stdo retarget [^`]*` rewrites its citers and drops it here")),
)


class RemedyBench(Bench):
    """A bench that, at each line a row checks, applies each remedy the check prints there and at the
    names record, as written, each on its own copy of the Product, and holds the printed-remedy law:
    no citation live before turns dead, the report stays valid, and the citation the remedy stands at
    is live after, or the remedy says in words that it cannot. The bench knows what the row did by
    hand: each move, each removal and each heading renamed, which fill a command's `<new page>` and
    `<new anchor>` and place an alias at a renamed heading."""

    def __init__(self, root: Path, test: unittest.TestCase, number: int) -> None:
        super().__init__(root)
        self.test, self.number = test, number
        self.moves: dict[str, str] = {}
        self.renamed: dict[str, dict[str, tuple[int, str]]] = {}
        self.done: set[tuple[str, int, str]] = set()
        self.applied = 0
        self.by_hand: set[tuple[int, str]] = set()
        # each page's addresses when the names record was last written, which a name it keeps names
        self.at_record: dict = {}
        # each page's text when the names record was last written: the page's history a line is written back from
        self.texts: dict[str, str] = {}

    def move(self, old: str, new: str) -> None:
        super().move(old, new)
        self.moves[old] = new

    def names(self) -> None:
        super().names()
        self.at_record = product_addresses(self.root)
        self.texts = {path.relative_to(self.root).as_posix(): path.read_text(encoding="utf-8")
                      for path in self.root.rglob("*.md")}

    def stale(self) -> str:
        outcome = super().stale()
        self.both_ways()
        return outcome

    def both_ways(self) -> None:
        """Item 2 of rc.22: the reason a names record is not current for an id to withdraw or a name to drop
        gives two ways, each applied as written on its own copy. The write it names leaves the record current;
        the page written back as its history holds it, when the record was written, keeps each id and name that
        was to leave, and the record is then current. Neither turns a live citation dead."""
        reasons = self.record_reasons()
        if len(reasons) != 1 or not WRITTEN_BACK.search(reasons[0]) or ("reason", 0, reasons[0]) in self.done:
            return
        self.done.add(("reason", 0, reasons[0]))
        shown = f"row {self.number}: {reasons[0]}"
        dry = record_names(self.definition, store=self.store)
        leaving = set(dry["withdrawn"]) | {item["name"] for item in dry["released"] if item["reason"] == LEFT}
        self.test.assertTrue(leaving, shown)
        live = {(each, number) for each, number, _ in resolving(self.definition)}
        command = self.command(COMMAND.search(reasons[0])[1])
        self.test.assertEqual(command[0][0], "command", shown)
        pages = {name.partition("#")[0] for name in leaving if "#" in name} | {
            page for page, text in self.texts.items() for ident in leaving if "#" not in ident
            and re.search(rf"(?<![\w-]){re.escape(ident)}(?![\w-])", text)}
        self.test.assertTrue(pages <= set(self.texts), f"{shown}\nno history of {sorted(pages - set(self.texts))}")
        for way in ("the write", "the line written back"):
            with tempfile.TemporaryDirectory() as temporary:
                copy = Path(temporary) / "product"
                shutil.copytree(self.root, copy)
                definition = copy / self.definition.relative_to(self.root)
                carry_receipts(self.definition, definition)
                if way == "the write":
                    words = command[0][1]
                    code, output = run_printed(reasons[0], words[0], "--definition", str(definition), *words[3:])
                    self.test.assertEqual(code, 0, f"{shown}\n{output}")
                else:
                    for page in pages:
                        write(copy / page, self.texts[page])
                    again = record_names(definition, store=self.store)
                    still = set(again["withdrawn"]) | {item["name"] for item in again["released"] if item["reason"] == LEFT}
                    self.test.assertEqual(leaving & still, set(), f"{shown}\n{way}: {rb.render_names(again)}")
                after = check_as_found(definition, store=self.store)
                record = rb.names_path(definition).name
                self.test.assertEqual([item["reason"] for item in after["invalid"] if item["path"] == record], [],
                                      f"{shown}\n{way}")
                self.test.assertTrue(record_names(definition, store=self.store)["current"], f"{shown}\n{way}")
                dead = {(each["path"], each["line"]) for each in after["breaches"]
                        if each["kind"] == "dead-citation" and each["path"] != record}
                self.test.assertEqual(live & dead, set(), f"{shown}\n{way}\n{render_text(after)}")
                self.applied += 1

    def retarget(self, old: str, new: str | None) -> dict | str:
        """`retarget`, and each rename it proposes in a heading's words, applied as written on a copy: it makes
        no address name two elements and moves none."""
        result = super().retarget(old, new)
        for item in (result["kept"] + result["not_changed"]) if isinstance(result, dict) else []:
            worded = RENAME.search(item["reason"])
            if not worded:
                continue
            with tempfile.TemporaryDirectory() as temporary:
                copy = Path(temporary) / "product"
                shutil.copytree(self.root, copy)
                twice, moved = renamed_as_written(copy, item["path"], item["line"], worded[1], worded[3])
            self.test.assertEqual((twice, moved), ([], []), f"row {self.number}: retarget's rename at "
                                                            f"{item['path']}:{item['line']}: {item['reason']}")
            self.applied += 1
        return result

    def page(self, name: str, text: str, folder: str = REQ) -> str:
        path = self.root / folder / name
        before = path.read_text(encoding="utf-8") if path.is_file() else None
        shown = super().page(name, text, folder)
        if before is not None:
            old, new = self.headings(before), self.headings(text)
            if len(old) == len(new):
                for (_, title), (line, now) in zip(old, new):
                    if title != now:
                        self.renamed.setdefault(shown, {})[rb._anchor_slug(title)] = (line, rb._anchor_slug(now))
        return shown

    @staticmethod
    def headings(text: str) -> list[tuple[int, str]]:
        return [(number, match[1]) for number, line in enumerate(text.splitlines(), 1)
                if (match := re.match(r"#{1,6} (.+?)\s*$", line))]

    def check(self, path: str, line: int) -> str:
        outcome = super().check(path, line)
        self.remedies(path, line)
        return outcome

    def judged(self, path: str, line: int) -> str:
        outcome = super().judged(path, line)
        self.remedies(path, line)
        return outcome

    def remedies(self, path: str, line: int) -> None:
        report = check_as_found(self.definition, store=self.store)
        record = rb.names_path(self.definition).relative_to(self.root).as_posix()
        found = [item for item in report["breaches"] if item["kind"] == "dead-citation"
                 and ((item["path"], item["line"]) == (path, line) or item["path"] == record)]
        found += [item for item in report["breaches"] if item["kind"] == "numbered-heading"
                  and (item["path"], item["line"]) == (path, line)]
        if not found:
            return
        live = {(each, number) for each, number, _ in resolving(self.definition)}
        for item in found:
            key = (item["path"], item["line"], item["instead"])
            if key in self.done:
                continue
            self.done.add(key)
            for shape, steps in self.plans(item["instead"], item["path"], item["line"]):
                self.apply(shape, steps, item, live, report, record)

    def plans(self, advice: str, path: str, line: int) -> list[tuple[str, list[tuple]]]:
        """Each way the remedy is applied as written, by its shape: a list of steps, the last of them
        `("by hand", why)` where the remedy names nothing to apply."""
        if advice == rb.KINDS["numbered-heading"]:
            return [("numbered heading", [("rename", path, line)])]
        if advice.startswith(rb.KINDS["numbered-heading"] + ", "):
            return [("numbered heading, its words by hand",
                     [("by hand", "the advice names the heading that holds the words, and the words are the author's")])]
        heading = HEADING_REMEDY.match(advice)
        if heading:
            return [(f"in a heading's words, then {shape}", [("alias", path, line, heading[1])] + steps)
                    for shape, steps in self.plans(heading[3], path, line)]
        for shape, pattern in EDITS:
            match = pattern.match(advice)
            if match:
                plans = [(shape, [("edit", path, line, match[1])])]
                command = COMMAND.search(advice)
                if shape == "moved heading" and command:
                    plans.append(("moved heading, its command", self.command(command[1])))
                return plans
        for shape, pattern in FILLED:
            match = pattern.match(advice)
            if match:
                if match[1] not in self.moves:
                    return [(shape, [("by hand", f"no move of {match[1]} is known: the place meant is the author's")])]
                return [(shape, [("correct", path, line, match[1], self.moves[match[1]])])]
        renamed = RENAMED.match(advice)
        if renamed:
            self.test.assertTrue((self.root / renamed[3]).is_file(), f"the alias names a page not there: {advice}")
            at = self.renamed.get(renamed[3], {}).get(renamed[2])
            base = re.sub(r"-\d+$", "", renamed[2])
            group = [value for key, value in self.renamed.get(renamed[3], {}).items() if key == base]
            if at is None and base != renamed[2] and len(group) == 1:
                # a repeated heading's numbered anchor, gone where an earlier heading of its words was renamed:
                # the author writes it at the heading they renamed, as the message says
                at = group[0]
            if at is None:
                return [("alias at a renamed heading", [("by hand", "the message cannot know which heading was renamed")])]
            return [("alias at a renamed heading", [("alias", renamed[3], at[0], renamed[1])])]
        for shape, pattern in CAUSED:
            if pattern.match(advice):
                plans = [(shape, self.command(COMMAND.search(advice)[1]))]
                if shape == "mistyped or moved" or "where it was removed on purpose" in advice or "otherwise" in advice:
                    plans.append((f"{shape}, its other branch", [("by hand", "the branch names no edit to apply")]))
                return plans
        for shape, pattern in BY_HAND:
            if pattern.match(advice):
                if shape == "never listed":
                    # no command at a page the names record never listed (recheck-2 R5)
                    self.test.assertIsNone(COMMAND.search(advice), advice)
                return [(shape, [("by hand", "the remedy names the correction, not its text")])]
        self.test.fail(f"row {self.number}: a remedy of no declared shape: {advice}")

    def command(self, written: str) -> list[tuple]:
        """The command as written, its placeholders filled by what the row did by hand; or why it
        cannot be run as written."""
        old = re.match(r"stdo \S+ --definition \S+ ('[^']*'|\S+)", written)
        place = shlex.split(old[1])[0].removeprefix("./") if old else ""
        page, _, anchor = place.partition("#")
        values = {}
        if "<new page>" in written:
            # a page in a folder the row moved moved with it (rc.23)
            moved = self.moves.get(page) or next((into + page[len(folder):] for folder, into in self.moves.items()
                                                  if page.startswith(folder.rstrip("/") + "/")), None)
            if moved is None:
                return [("by hand", f"no move of {page} is known: the new place is the author's")]
            values["new_page"] = moved
        if "<new anchor>" in written:
            if anchor not in self.renamed.get(page, {}):
                return [("by hand", f"no rename of {place} is known: the new anchor is the author's")]
            values["new_anchor"] = self.renamed[page][anchor][1]
        return [("command", repair_from(f"`{written}`", **values))]

    def apply(self, shape: str, steps: list[tuple], item: dict, live: set, report: dict, record: str) -> None:
        if steps[0][0] == "by hand":
            self.by_hand.add((self.number, shape))
            return
        with tempfile.TemporaryDirectory() as temporary:
            copy = Path(temporary) / "product"
            shutil.copytree(self.root, copy)
            definition = copy / self.definition.relative_to(self.root)
            carry_receipts(self.definition, definition)
            inserted: dict[str, int] = {}

            def placed(page: str, number: int) -> int:
                return number + (page in inserted and number > inserted[page])

            addresses = product_addresses(copy)
            elements = resolved_elements(definition)
            complete = True
            for step in steps:
                if step[0] == "alias":
                    _, page, heading, alias = step
                    lines = (copy / page).read_text(encoding="utf-8").split("\n")
                    at = placed(page, heading)
                    if at < len(lines) and rb._ALIAS_LINE.match(lines[at]):
                        lines[at] = lines[at].rstrip() + alias
                    else:
                        lines.insert(at, alias)
                        inserted[page] = heading
                    (copy / page).write_text("\n".join(lines), encoding="utf-8")
                elif step[0] == "edit":
                    _, page, number, value = step
                    lines = (copy / page).read_text(encoding="utf-8").split("\n")
                    at = placed(page, number) - 1
                    lines[at] = self.edited(lines[at], item["text"], value)
                    (copy / page).write_text("\n".join(lines), encoding="utf-8")
                elif step[0] == "correct":
                    # the citation's path, or the plain form's member name, as the row moved its target
                    _, page, number, old, new = step
                    lines = (copy / page).read_text(encoding="utf-8").split("\n")
                    at = placed(page, number) - 1
                    cited = item["text"]
                    if cited.split("#")[0].split("?")[0].endswith(Path(old).name):
                        written = cited.split("#")[0].split("?")[0]
                        relative = os.path.relpath(copy / new, (copy / page).parent).replace(os.sep, "/")
                        value = relative + cited[len(written):]
                    else:
                        value = cited.replace(Path(old).stem, Path(new).stem, 1)
                    lines[at] = self.edited(lines[at], cited, value)
                    (copy / page).write_text("\n".join(lines), encoding="utf-8")
                elif step[0] == "rename":
                    # the numbered heading named by its words alone, without its number
                    _, page, number = step
                    lines = (copy / page).read_text(encoding="utf-8").split("\n")
                    lines[number - 1] = re.sub(r"^(#{1,6}[ \t]+)\d{1,3}[A-Za-z]?[.)]?[ \t]+", r"\1", lines[number - 1])
                    (copy / page).write_text("\n".join(lines), encoding="utf-8")
                elif step[0] == "command":
                    words = step[1]
                    self.test.assertEqual(words[1], "--definition", words)
                    run_printed(item["instead"], words[0], "--definition", str(definition), *words[3:])
                else:
                    complete = False
                    self.by_hand.add((self.number, shape))
            shown = f"row {self.number}, {shape}: {item['path']}:{item['line']}: {item['instead']}"
            # rc.20's review: no address names two elements after, none moves to another element, no live citation
            # resolves to another element, and a name the names record keeps names the element it named when written
            now = product_addresses(copy)
            self.test.assertEqual((doubled(addresses, now), moved_addresses(addresses, now)), ([], []), shown)
            resolved = resolved_elements(definition)
            for (page, number, text), (target, element) in elements.items():
                later = resolved.get((page, placed(page, number), text))
                if element is not None and later is not None and later[0] == target:
                    self.test.assertEqual(later[1], element, f"{shown}\nthe live citation {page}:{number} {text} "
                                                              "resolves to another element")
            if item["path"] == record and "#" in item["text"]:
                page, _, name = item["text"].partition("#")
                was, held = self.at_record.get(page, {}).get(name), now.get(page, {}).get(name)
                if was is not None and held is not None:
                    self.test.assertEqual(held, was, f"{shown}\n{name} names another element than when recorded")
            keep_names_current(definition, self.store)
            after = check_as_found(definition, store=self.store)
            shown = f"{shown}\n{render_text(after)}"
            self.test.assertEqual(after["invalid"], [], shown)
            dead = [(each["path"], each["line"]) for each in after["breaches"]
                    if each["kind"] == "dead-citation" and each["path"] != record]
            self.test.assertEqual({(page, placed(page, number)) for page, number in live} & set(dead), set(), shown)
            # rc.21: nor does a live citation come to cite the anchor of one of two headings of the same words, a
            # `numbered-anchor` breach, as a heading's new words that an earlier heading holds make it
            numbered = {(each["path"], each["line"]) for each in report["breaches"] if each["kind"] == "numbered-anchor"}
            repeated = [(each["path"], each["line"]) for each in after["breaches"]
                        if each["kind"] == "numbered-anchor" and each["path"] != record]
            self.test.assertEqual({(page, placed(page, number)) for page, number in live if (page, number) not in numbered}
                                  & set(repeated), set(), shown)
            if complete and item["kind"] == "numbered-heading":
                self.test.assertEqual([each for each in after["breaches"] if each["kind"] == "numbered-heading"
                                       and (each["path"], each["line"]) == (item["path"], item["line"])], [], shown)
            elif complete:
                if item["path"] == record:
                    self.test.assertNotIn(item["text"], [each["text"] for each in after["breaches"]
                                                         if each["path"] == record], shown)
                else:
                    before = sum(1 for each in report["breaches"] if each["kind"] == "dead-citation"
                                 and (each["path"], each["line"]) == (item["path"], item["line"]))
                    self.test.assertLess(dead.count((item["path"], placed(item["path"], item["line"]))), before, shown)
            self.applied += 1

    def edited(self, line: str, cited: str, value: str) -> str:
        """The line with the citation as written replaced by the remedy's text, in its form."""
        if re.match(r"!?\[[^\]]*\]\(", value):
            pattern = r"!?\[[^\]]*\]\([^)\n]*\)"
        elif re.match(r"\[[^\]]+\]: ", value):
            pattern = r"\[[^\]]+\]:[ \t]*\S+"
        elif value.startswith("<"):
            pattern = r"<[^<>\n]+>"
        elif re.match(r"[\w-]+=\"", value):
            pattern = r"[\w-]+=\"[^\"]*\""
        else:
            pattern = re.escape(cited)
        spans = [match.span() for match in re.finditer(pattern, line) if cited in match[0]]
        self.test.assertEqual(len(spans), 1, f"row {self.number}: {cited} placed {len(spans)} times in {line!r}")
        start, end = spans[0]
        return line[:start] + value + line[end:]


class RemedyLaw(unittest.TestCase):
    """The printed-remedy law over every row of the outcome table: at each line a row checks, each
    remedy the check prints there and at the names record, applied exactly as written, turns no live
    citation dead and leaves the citation it stands at live, or says in words that it cannot. A remedy
    that names nothing to apply as written is listed here by its row and shape, with why, and the list
    is asserted exactly."""

    maxDiff = None

    # Each remedy shape the test cannot apply as written: the rows that print it, and why.
    NOT_MECHANICAL: dict[str, tuple[tuple[int, ...], str]] = {
        "alias at a renamed heading": (
            (2, 3, 7, 21, 24, 31, 32, 66, 81, 85),
            "the cited heading was never on the page, or was removed, so no renamed heading is known to write the "
            "alias after; the message gives the alias only where the heading was renamed"),
        "choice of what a page holds": (
            (26, 27, 33, 37, 39, 62),
            "the remedy is a choice among the ids, labels, headings or files a page holds, which the author makes"),
        "citers to repair": (
            (62,),
            "an id whose declaration is gone and which a page still cites: restoring it or repairing its citers is the "
            "author's choice"),
        "correct by hand": (
            (6, 53, 54, 59, 60),
            "a path outside the Product's root: the file meant is the author's; in a heading's words, the alias or "
            "the new words would give an address to two elements or move one, so the correction is the author's"),
        "gone page named in other forms": (
            (41, 42, 46, 49, 54, 58, 59, 60),
            "the gone page's message names the places to rewrite by hand, each citation and mention in a heading's "
            "words among them, before its command"),
        "in a heading's words, then choice of what a page holds": (
            (47,), "the heading's alias is applied; the id or label meant is the author's choice"),
        "in a heading's words, then path corrected to where the row moved it": (
            (43, 74),
            "the heading's alias is applied; the moved page's or section's own path in angle brackets names, from the new "
            "place, a page that was never there, so no move fills the correction: the page meant is the one it named from the "
            "old place"),
        "mistyped or moved": (
            (1, 2, 3, 4, 7, 9, 15, 16, 19, 21, 22, 24, 40, 44, 78),
            "the row removed the page rather than moving it, so the branch for a moved page has no new place"),
        "mistyped or moved, its other branch": (
            (1, 2, 3, 4, 7, 9, 15, 16, 19, 21, 22, 24, 40, 43, 44, 48, 50, 51, 71, 75, 76, 78),
            "the branch for a mistyped path or a page removed on purpose names the citers to repair by hand"),
        "moved": (
            (4, 13, 15, 16, 19, 22, 31, 43, 44),
            "the file, page or folder was never there or was removed, so no new place is known"),
        "moved, its other branch": (
            (31, 50),
            "the branch for a target removed on purpose, or a standard moved out of its folder, names the correction "
            "by hand"),
        "numbered heading, its words by hand": (
            (55, 61), "the words without the number are another heading's, so the section's words are the author's"),
        "never listed": (
            (1, 12, 13, 15, 30, 36, 40, 73, 74, 75, 76, 78, 79, 82),
            "the names record never listed the page, so the page meant is the author's, and no command is named, "
            "since no move of it is known (recheck-2 R5)"),
    }

    def test_each_printed_remedy_applied_as_written_over_every_row(self) -> None:
        by_hand: set[tuple[int, str]] = set()
        applied = []
        for number, form, *expected in ROWS:
            with self.subTest(row=number), tempfile.TemporaryDirectory() as temporary:
                b = RemedyBench(Path(temporary), self, number)
                globals()[f"row_{number}"](b)
                by_hand |= b.by_hand
                applied.extend([number] * b.applied)
        listed = {(number, shape) for shape, (numbers, _) in self.NOT_MECHANICAL.items() for number in numbers}
        self.assertEqual(sorted(by_hand), sorted(listed))
        self.assertTrue({41, 42, 45, 46, 47, 48, 50, 51} <= set(applied), sorted(set(applied)))
        # rc.22, item 2: both ways the not-current reason gives, applied at each row whose record is not current for
        # an id to withdraw or a name to drop
        self.assertTrue({56, 63, 65, 67, 69, 70, 72} <= set(applied), sorted(set(applied)))



# --- rc.20's review: a failed write ---------------------------------------------------------------

class Refused(OSError):
    """A write or a rename the test refuses, as a full disk or a file-size limit does."""


@contextlib.contextmanager
def refused_writes(write: int | None = None, rename: int | None = None, onward: bool = False):
    """Under it, the `write`th file opened for writing takes half its bytes and then refuses the rest, or the
    `rename`th atomic rename is refused; with `onward`, every later one too. It counts both, for a run with
    neither. It patches the one point every write of the manager passes, `io.open`, which `Path.write_text`,
    `Path.write_bytes`, `open` and `os.fdopen` all call, and `os.replace`."""
    counts = {"write": 0, "rename": 0}
    real_open, real_replace = io.open, os.replace

    def due(kind: str, nth: int | None) -> bool:
        counts[kind] += 1
        return nth is not None and (counts[kind] == nth or (onward and counts[kind] > nth))

    class Refusing:
        def __init__(self, handle) -> None:
            self.handle = handle

        def write(self, data) -> int:
            self.handle.write(data[: len(data) // 2])
            self.handle.flush()
            raise Refused(errno.EFBIG, "File too large: refused part-way by the test")

        def __enter__(self):
            return self

        def __exit__(self, *exc) -> bool:
            self.handle.close()
            return False

        def __getattr__(self, name: str):
            return getattr(self.handle, name)

    def opening(file, mode="r", *args, **kwargs):
        handle = real_open(file, mode, *args, **kwargs)
        if any(letter in mode for letter in "wax+") and due("write", write):
            return Refusing(handle)
        return handle

    def replacing(source, destination, *args, **kwargs):
        if due("rename", rename):
            raise Refused(errno.EIO, "rename refused by the test")
        return real_replace(source, destination, *args, **kwargs)

    with mock.patch("io.open", opening), mock.patch("builtins.open", opening), mock.patch("os.replace", replacing):
        yield counts


@contextlib.contextmanager
def another_hand(before: dict | None = None, after: dict | None = None):
    """Under it, around the `n`th atomic rename (`os.replace`), the one each whole write and each restore ends in,
    another hand acts on the files: `before[n]` runs before the rename and may raise, as a refused write does, and
    `after[n]` after it. It lists the file each rename replaced, a refused one too."""
    renames: list[Path] = []
    real_replace = os.replace

    def replacing(source, destination, *args, **kwargs):
        renames.append(Path(destination))
        if before and len(renames) in before:
            before[len(renames)](Path(destination))
        real_replace(source, destination, *args, **kwargs)
        if after and len(renames) in after:
            after[len(renames)](Path(destination))

    with mock.patch("os.replace", replacing):
        yield renames


AN_EDIT = "\nAn edit another hand made while the command ran.\n"


def edit(path: Path) -> None:
    """Another hand's edit: a line appended, as an editor's save or a second process makes one."""
    with open(path, "a", encoding="utf-8") as handle:
        handle.write(AN_EDIT)


def every_file(root: Path) -> dict[str, bytes]:
    """Every file under `root`, a temporary file a writer left among them, with its bytes; a link as its target."""
    return {path.relative_to(root).as_posix(): (b"-> " + os.readlink(path).encode() if path.is_symlink() else path.read_bytes())
            for path in sorted(root.rglob("*")) if path.is_symlink() or path.is_file()}


def differing(before: dict[str, bytes], after: dict[str, bytes]) -> list[str]:
    return [f"{name}: {len(before.get(name, b''))} bytes before, {len(after.get(name, b''))} after"
            for name in sorted(set(before) | set(after)) if before.get(name) != after.get(name)]


class FaultBench(Bench):
    """A bench whose every `retarget --write` and names-record write is first run on copies, refused at each
    of its writes and each of its renames in turn. After each refusal every file is as it was read, none
    part-written and no temporary file left, the command is refused with what it did listed, and run again it
    writes exactly what an unfailed run writes."""

    def __init__(self, root: Path, test: unittest.TestCase, number: int) -> None:
        super().__init__(root)
        self.test, self.number, self.seen = test, number, 0

    def faults(self, what: str, run) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            base = Path(temporary)
            before = every_file(self.root)

            def fresh(name: str) -> tuple[Path, Path]:
                copy = base / name
                shutil.copytree(self.root, copy, symlinks=True)
                carry_receipts(self.definition, copy / self.definition.relative_to(self.root))
                return copy, copy / self.definition.relative_to(self.root)

            copy, definition = fresh("unfailed")
            with refused_writes() as counts:
                try:
                    run(definition)
                except StdoError:
                    return  # refused before any write: no write to refuse
            end = every_file(copy)
            if end == before:
                return
            for kind in ("write", "rename"):
                for nth in range(1, counts[kind] + 1):
                    copy, definition = fresh(f"{kind}-{nth}")
                    raised = None
                    with refused_writes(**{kind: nth}):
                        try:
                            run(definition)
                        except Exception as exc:  # what a refused write raises is part of the law
                            raised = exc
                    shown = f"row {self.number}, {what}, its {kind} {nth} of {counts[kind]} refused: {raised!r}"
                    self.test.assertEqual(differing(before, every_file(copy)), [],
                                          f"{shown}: a file part-written, left rewritten or left behind")
                    self.test.assertIsInstance(raised, StdoError, shown)
                    listing = getattr(raised, "listing", {})
                    self.test.assertEqual(listing.get("left_rewritten"), [], shown)
                    self.test.assertTrue(listing.get("failed"), shown)
                    run(definition)
                    self.test.assertEqual(differing(end, every_file(copy)), [], f"{shown}: the rerun")

    def retarget(self, old: str, new: str | None) -> dict | str:
        self.faults(f"retarget {old} {new}", lambda definition: retarget(definition, old, new, write=True, store=self.store))
        self.seen += 1
        return super().retarget(old, new)

    def names(self) -> None:
        self.faults("record-names", lambda definition: record_names(definition, write=True, store=self.store))
        super().names()


def moved_product(root: Path) -> tuple[Bench, str, str]:
    """A page with its own link moved to a deeper folder by hand, two pages citing it and the names record."""
    b = Bench(root)
    b.page("terms.md", "# Terms\n\nTerms.\n", folder=f"{REQ}/a")
    b.page("x.md", "# X\n\nSee [the terms](terms.md).\n", folder=f"{REQ}/a")
    b.page("c1.md", "# C1\n\nSee [x](a/x.md).\n")
    b.page("c2.md", "# C2\n\nSee [x](a/x.md#x).\n")
    b.names()
    b.move(f"{REQ}/a/x.md", f"{REQ}/c/d/x.md")
    return b, f"{REQ}/a/x.md", f"{REQ}/c/d/x.md"


class WriteFaults(unittest.TestCase):
    """rc.20's review: `retarget --write` left part of a page written when a write was refused, and its rerun
    and the check passed with the page's last paragraph gone. Each write of each command, refused part-way in
    turn, over every move of the outcome table and every names-record write the rows make."""

    maxDiff = None

    def test_every_write_is_whole_and_a_failure_restores_what_it_replaced(self) -> None:
        seen = []
        for number, form, *expected in ROWS:
            with self.subTest(row=number), tempfile.TemporaryDirectory() as temporary:
                b = FaultBench(Path(temporary), self, number)
                globals()[f"row_{number}"](b)
                seen.extend([number] * b.seen)
        self.assertEqual(sorted(set(seen)), [number for number, _, *expected in ROWS
                                              if expected[OPERATIONS.index("retarget")] != "n/a" and number not in (5, 8)])

    def test_a_restore_refused_too_leaves_every_file_whole_and_lists_each(self) -> None:
        """The boundary: from the names record's write on, every write refused, the restores among them. Every
        file is whole, as read or as planned; each left rewritten is listed, and the moved page's own link with
        the text it had, to write back before a rerun."""
        with tempfile.TemporaryDirectory() as temporary:
            b, old, new = moved_product(Path(temporary))
            before = every_file(b.root)
            with tempfile.TemporaryDirectory() as other:
                copy = Path(other) / "product"
                shutil.copytree(b.root, copy)
                carry_receipts(b.definition, copy / b.definition.relative_to(b.root))
                retarget(copy / b.definition.relative_to(b.root), old, new, write=True)
                end = every_file(copy)
            with tempfile.TemporaryDirectory() as other:
                copy = Path(other) / "product"
                shutil.copytree(b.root, copy)
                carry_receipts(b.definition, copy / b.definition.relative_to(b.root))
                with refused_writes() as counts:
                    retarget(copy / b.definition.relative_to(b.root), old, new, write=True)
            raised = None
            with refused_writes(write=counts["write"], onward=True):
                try:
                    retarget(b.definition, old, new, write=True)
                except Exception as exc:
                    raised = exc
            after = every_file(b.root)
            self.assertEqual([name for name in after if after[name] not in (before.get(name), end.get(name))], [],
                             "a file part-written")
            self.assertIsInstance(raised, StdoError, repr(raised))
            left = sorted(name for name in after if after[name] != before.get(name))
            self.assertEqual(raised.listing["left_rewritten"], left)
            self.assertIn(f"{REQ}/c/d/x.md", left)
            self.assertIn(f"{new}:3", str(raised))
            self.assertIn("terms.md", str(raised))

    def test_the_command_line_exits_2_and_lists_each_file(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b, old, new = moved_product(Path(temporary))
            with refused_writes(write=2):
                code, output = run_as_author("retarget", "--definition", str(b.definition), old, new, "--write", "--json")
            self.assertEqual(code, 2, output)
            result = json.loads(output)
            self.assertNotIn("a defect of the manager", result["error"])
            self.assertEqual(result["left_rewritten"], [])
            self.assertEqual(result["failed"], f"{REQ}/c2.md")
            self.assertEqual(result["restored"], [f"{REQ}/c1.md"])
            self.assertEqual(result["not_written"], [f"{REQ}/c/d/x.md", rb.names_path(b.definition).name])
            with refused_writes(write=1):
                code, output = run_main_as_found("record-names", "--definition", str(b.definition), "--write")
            self.assertEqual(code, 2, output)
            self.assertIn("not written", output)
            self.assertNotIn("a defect of the manager", output)

    def test_a_symbolic_link_is_never_written_through_or_replaced(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b, old, new = moved_product(Path(temporary))
            record = rb.names_path(b.definition)
            kept = b.root / "kept-record.json"
            record.rename(kept)
            record.symlink_to(kept.name)
            before = every_file(b.root)
            # T-013: a names record that is a symlink is not read, so `retarget` plans no change to it, as for a record
            # of another shape; `record-names` refuses before it plans. A move whose plan re-bases an own link holds,
            # since no record read shows where the link is written from, and writes nothing; one that re-bases none
            # writes the pages alone
            with self.assertRaises(StdoError) as held:
                retarget(b.definition, old, new, write=True)
            self.assertEqual(held.exception.listing["hold"], "missing", str(held.exception))
            self.assertEqual(every_file(b.root), before)
            # the citers as a move's correction by hand leaves them, then a move within the folder
            b.page("c1.md", "# C1\n\nSee [x](c/d/x.md).\n")
            b.page("c2.md", "# C2\n\nSee [x](c/d/x.md#x).\n")
            b.move(new, f"{REQ}/c/d/y.md")
            before = every_file(b.root)
            result = retarget(b.definition, new, f"{REQ}/c/d/y.md", write=True)
            self.assertTrue(result["written"])
            self.assertNotIn(record.name, result["written"])
            with self.assertRaises(StdoError) as refusal:
                record_names(b.definition, write=True)
            self.assertIn(rb.NAMES_SYMLINK, str(refusal.exception))
            after = every_file(b.root)
            self.assertEqual([(after[name], name) for name in (record.name, kept.name)],
                             [(before[name], name) for name in (record.name, kept.name)])
            self.assertTrue(record.is_symlink())

    def test_record_names_never_writes_over_another_hands_record(self) -> None:
        """T-012, package E: `record-names --write` wrote the names record with no bytes to compare it with, so an edit
        another hand made to the record while the command ran was written over, and the command returned success. Its
        one write compares the record with the bytes the command read, or, where it read none, with no record: a record
        another hand edited, or wrote where none was, is not written over, the failure names it, exit 2, and the other
        hand's record stands."""
        real = rb.write_whole
        for case in ("edited", "written where none was"):
            with self.subTest(case=case), tempfile.TemporaryDirectory() as temporary:
                b = Bench(Path(temporary))
                record = rb.names_path(b.definition)
                if case == "edited":
                    b.names()
                    b.page("lake.md", "# Lake\n\nStill.\n")  # a name the record lacks, so the command writes it
                elif record.exists():
                    record.unlink()

                def hand(path: Path, data: bytes, *arguments, **keywords) -> None:
                    # another hand, after the command read the record and planned, before the writer compares it
                    if case == "edited":
                        edit(path)
                    else:
                        path.write_text(AN_EDIT, encoding="utf-8")
                    return real(path, data, *arguments, **keywords)

                held = record.read_bytes() if record.exists() else b""
                raised = None
                with mock.patch.object(rb, "write_whole", hand):
                    try:
                        record_names(b.definition, write=True)
                    except Exception as exc:
                        raised = exc
                self.assertIsInstance(raised, rb.WriteFailure, repr(raised))
                listing = raised.listing
                shown = rb._shown(record, b.root)
                self.assertEqual((listing["failed"], listing["why"], listing["not_written"]),
                                 (shown, "changed since this run read it", [shown]))
                self.assertIn(f"{shown} changed since this run read it, so it is not written", str(raised))
                self.assertEqual(record.read_bytes(), held + AN_EDIT.encode())
                self.assertEqual(sorted(path.name for path in record.parent.iterdir() if path.name.endswith(".tmp")), [])

    def test_a_written_file_keeps_its_mode(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b, old, new = moved_product(Path(temporary))
            record = rb.names_path(b.definition)
            (b.root / REQ / "c1.md").chmod(0o640)
            record.chmod(0o600)
            retarget(b.definition, old, new, write=True)
            self.assertEqual(stat.S_IMODE((b.root / REQ / "c1.md").stat().st_mode), 0o640)
            self.assertEqual(stat.S_IMODE(record.stat().st_mode), 0o600)
            record.unlink()
            record_names(b.definition, write=True)
            mask = os.umask(0)
            os.umask(mask)
            self.assertEqual(stat.S_IMODE(record.stat().st_mode), 0o666 & ~mask)

    # T-012, package B: the writes against another hand, and one restore on every exception. The write order of
    # `moved_product`: c1.md, c2.md, c/d/x.md, whose own link the move re-bases, then the names record.

    def test_a_file_another_hand_changes_during_the_writes_is_not_written_over(self) -> None:
        """C1: retarget compared each file with what it read only before its first write, so an edit to a later
        file made while it wrote the earlier ones was written over, and the command returned success. Each write
        compares the file with the bytes the command read just before its rename: a file another hand edited, or
        made a symbolic link, stops the run there, every file already replaced is restored, nothing more is
        written, and the failure names the file; the other hand's change stands."""
        for change in ("edit", "symlink"):
            with self.subTest(change=change), tempfile.TemporaryDirectory() as temporary:
                b, old, new = moved_product(Path(temporary))
                c2 = b.root / REQ / "c2.md"
                before = every_file(b.root)
                written = c2.read_bytes()

                def hand(_: Path) -> None:  # after the first file is replaced: the second, still to be written
                    if change == "edit":
                        edit(c2)
                    else:
                        c2.with_name("c2-copy.md").write_bytes(written)
                        c2.unlink()
                        c2.symlink_to("c2-copy.md")

                raised = None
                with another_hand(after={1: hand}) as renames:
                    try:
                        retarget(b.definition, old, new, write=True)
                    except Exception as exc:
                        raised = exc
                self.assertIsInstance(raised, rb.WriteFailure, repr(raised))
                listing = raised.listing
                self.assertEqual((listing["failed"], listing["why"]), (f"{REQ}/c2.md", "changed since this run read it"))
                self.assertEqual(listing["restored"], [f"{REQ}/c1.md"])
                self.assertEqual(listing["not_written"], [f"{REQ}/c/d/x.md", rb.names_path(b.definition).name])
                self.assertEqual((listing["left_rewritten"], listing["changed_since"]), ([], []))
                self.assertIn(f"{REQ}/c2.md changed since this run read it, so it is not written", str(raised))
                # c1.md replaced and restored; c2.md never replaced
                self.assertEqual(renames, [b.root / REQ / "c1.md"] * 2)
                after = every_file(b.root)
                if change == "edit":
                    self.assertEqual(after.pop(f"{REQ}/c2.md"), written + AN_EDIT.encode())
                else:
                    self.assertTrue(c2.is_symlink())
                    self.assertEqual(after.pop(f"{REQ}/c2-copy.md"), written)
                    after.pop(f"{REQ}/c2.md")
                before.pop(f"{REQ}/c2.md")
                self.assertEqual(differing(before, after), [])

    def test_a_file_changed_after_the_command_read_it_is_refused_before_any_write(self) -> None:
        """A file another hand changes after the command read it, while it plans, is refused before any write:
        no file is replaced, the change stands, and the refusal names the file."""
        with tempfile.TemporaryDirectory() as temporary:
            b, old, new = moved_product(Path(temporary))
            c1, c2 = b.root / REQ / "c1.md", b.root / REQ / "c2.md"
            before = every_file(b.root)
            inode = c1.stat().st_ino
            verify = rt._verify_anchors

            def planned(*arguments):  # after the plan, before the names record's changes and the writes
                edit(c2)
                return verify(*arguments)

            raised = None
            with mock.patch.object(rt, "_verify_anchors", planned), another_hand() as renames:
                try:
                    retarget(b.definition, old, new, write=True)
                except Exception as exc:
                    raised = exc
            self.assertIsInstance(raised, StdoError, repr(raised))
            self.assertNotIsInstance(raised, rb.WriteFailure, str(raised))
            self.assertIn(f"{REQ}/c2.md changed while it was read; nothing is written", str(raised))
            self.assertEqual((renames, c1.stat().st_ino), ([], inode))
            after = every_file(b.root)
            self.assertEqual(after.pop(f"{REQ}/c2.md"), before.pop(f"{REQ}/c2.md") + AN_EDIT.encode())
            self.assertEqual(differing(before, after), [])

    def test_a_file_the_command_cannot_read_again_before_its_writes_is_refused_and_named(self) -> None:
        """T-013 item 8: a file of the plan that the command read and then cannot read again before any write,
        its mode taken by another hand or its read failing on a failing disk with one writer, ended as a defect of
        the manager, the error unguarded in the check before the writes. It is refused, exit 2, naming the file
        and the error; nothing is written."""
        real = rt.file_bytes
        for case in ("mode 000", "a failing read"):
            if case == "mode 000" and os.geteuid() == 0:
                continue  # the superuser reads every file
            with self.subTest(case=case), tempfile.TemporaryDirectory() as temporary:
                b, old, new = moved_product(Path(temporary))
                c2 = b.root / REQ / "c2.md"
                before, mode = every_file(b.root), c2.stat().st_mode
                verify = rt._verify_anchors

                def planned(*arguments):  # after the plan, before the check that precedes the writes
                    if case == "mode 000":
                        os.chmod(c2, 0)
                    return verify(*arguments)

                def failing(path):
                    if path == c2:
                        raise OSError(errno.EIO, "Input/output error")
                    return real(path)

                try:
                    with mock.patch.object(rt, "_verify_anchors", planned), another_hand() as renames, \
                            contextlib.ExitStack() as stack:
                        if case == "a failing read":
                            stack.enter_context(mock.patch.object(rt, "file_bytes", failing))
                        code, output = run_as_author("retarget", "--definition", str(b.definition), old, new,
                                                         "--write", "--json")
                finally:
                    os.chmod(c2, mode)
                self.assertEqual(code, 2, output)
                why = "Permission denied" if case == "mode 000" else "Input/output error"
                self.assertEqual(json.loads(output)["error"],
                                 f"retarget: {REQ}/c2.md cannot be read again: {why}; nothing is written; run the "
                                 "command again once it can be read")
                self.assertEqual(renames, [])
                self.assertEqual(differing(before, every_file(b.root)), [])

    def test_a_plan_that_would_change_anchors_or_overlap_is_refused_before_any_write(self) -> None:
        """T-013 item 8 (the rc.31 code review's M09 and M22, counted killed since only by an unrelated failure):
        two guards between the plan and the writes no test reached, since the planner keeps a rewrite out of a
        heading's words and never plans two rewrites of one span. Given such a plan, each refuses before any
        write: a page whose anchors the rewrites would change (`retarget._verify_anchors`) and two rewrites that
        overlap (`retarget._planned`); adjacent rewrites are no overlap."""
        planned = rt._planned

        def renamed_heading(plan, pages):
            after = planned(plan, pages)
            c1 = next(path for path in after if path.name == "c1.md")
            after[c1] = after[c1].replace("# C1\n", "# C1 renamed\n", 1)
            return after

        def overlapping(plan, pages):
            c1 = next(path for path in plan.edits if path.name == "c1.md")
            start, end, value = plan.edits[c1][0]
            plan.edit(c1, (start - 1, end), "(" + value)
            return planned(plan, pages)

        for case, planner, refusal in (
                ("anchors", renamed_heading, f"retarget: the rewrites of {REQ}/c1.md would change its anchors (c1 to "
                                             "c1-renamed); nothing is written"),
                ("overlap", overlapping, "two rewrites overlap in ")):
            with self.subTest(case=case), tempfile.TemporaryDirectory() as temporary:
                b, old, new = moved_product(Path(temporary))
                before = every_file(b.root)
                with mock.patch.object(rt, "_planned", planner), another_hand() as renames, \
                        self.assertRaises(StdoError) as failure:
                    retarget(b.definition, old, new, write=True)
                self.assertNotIsInstance(failure.exception, rb.WriteFailure)
                self.assertIn(refusal, str(failure.exception))
                self.assertEqual(renames, [])
                self.assertEqual(differing(before, every_file(b.root)), [])
        page = Path("page.md")
        pages = mock.Mock(texts={page: "0123456789"})
        for edits, overlap in (([(0, 5, "a"), (3, 8, "b")], True), ([(0, 3, "a"), (3, 6, "b")], False)):
            with self.subTest(edits=edits):
                plan = rt._Plan(edits={page: list(edits)})
                if overlap:
                    with self.assertRaises(StdoError):
                        rt._planned(plan, pages)
                else:
                    self.assertEqual(rt._planned(plan, pages), {page: "ab6789"})

    def test_every_exception_inside_the_writes_restores_what_was_replaced(self) -> None:
        """F15: only an OSError took the restore, so a StdoError inside the writes left the files already replaced
        rewritten, and listed none. Every exception takes the one restore, a refusal, a defect and an interrupt
        alike: each file replaced is restored, and the failure lists it, and each file not written."""
        for error in (lambda: StdoError("refused by the test"), lambda: RuntimeError("a defect, raised by the test"),
                      KeyboardInterrupt):
            with self.subTest(error=repr(error())), tempfile.TemporaryDirectory() as temporary:
                b, old, new = moved_product(Path(temporary))
                before = every_file(b.root)

                def refuse(_: Path) -> None:
                    raise error()

                raised = None
                with another_hand(before={2: refuse}) as renames:
                    try:
                        retarget(b.definition, old, new, write=True)
                    except BaseException as exc:  # an interrupt the restore lets through would end the run here
                        raised = exc
                self.assertIsInstance(raised, rb.WriteFailure, repr(raised))
                listing = raised.listing
                self.assertEqual((listing["failed"], listing["restored"], listing["left_rewritten"]),
                                 (f"{REQ}/c2.md", [f"{REQ}/c1.md"], []))
                self.assertEqual(listing["not_written"], [f"{REQ}/c/d/x.md", rb.names_path(b.definition).name])
                self.assertEqual(differing(before, every_file(b.root)), [])
                self.assertEqual(len(renames), 3)  # c1.md, c2.md refused, c1.md restored

    def test_an_interrupt_after_a_rename_restores_that_file_too(self) -> None:
        """An interrupt that lands after a file's rename, before the run counts the file written, finds the file
        holding what this run wrote: it is restored with the others and listed so, never left rewritten as a file
        whose write failed."""
        with tempfile.TemporaryDirectory() as temporary:
            b, old, new = moved_product(Path(temporary))
            before = every_file(b.root)

            def interrupt(_: Path) -> None:
                raise KeyboardInterrupt

            raised = None
            with another_hand(after={2: interrupt}) as renames:
                try:
                    retarget(b.definition, old, new, write=True)
                except BaseException as exc:
                    raised = exc
            self.assertIsInstance(raised, rb.WriteFailure, repr(raised))
            listing = raised.listing
            self.assertEqual((listing["failed"], listing["restored"], listing["left_rewritten"]),
                             (f"{REQ}/c2.md", [f"{REQ}/c2.md", f"{REQ}/c1.md"], []))
            self.assertEqual(differing(before, every_file(b.root)), [])
            self.assertEqual(len(renames), 4)  # c1.md, c2.md, then both restored, the last first

    # T-012, the close review's A1: the restore takes only what the writer reports its own rename replaced.

    @staticmethod
    def unfailed(b: Bench, old: str, new: str) -> dict[str, bytes]:
        """Every file as an unfailed run of the move leaves it, run on a copy."""
        with tempfile.TemporaryDirectory() as other:
            copy = Path(other) / "product"
            shutil.copytree(b.root, copy)
            carry_receipts(b.definition, copy / b.definition.relative_to(b.root))
            retarget(copy / b.definition.relative_to(b.root), old, new, write=True)
            return every_file(copy)

    def test_a_file_another_hand_wrote_as_this_run_would_is_never_restored(self) -> None:
        """A write stopped by a file another hand changed took the file for one this run replaced where that hand
        had written exactly the bytes this run planned there: the restore wrote the bytes the command read over the
        other hand's edit, and the message said it was left as that hand left it. Only a file this run's own rename
        replaced, as the writer reports it, is restored; a write stopped before its rename, by a file another hand
        changed or by any other failure, never marks the file written, whatever it holds. The file is named once,
        as the other hand left it; each file before it is restored, each after it is not written."""
        real = rt.write_whole
        for what, at, refuse in (("the first file", 1, False), ("a middle file", 2, False),
                                 ("the names record", 4, False), ("a middle file, then a refusal", 2, True)):
            with self.subTest(file=what), tempfile.TemporaryDirectory() as temporary:
                b, old, new = moved_product(Path(temporary))
                order = [f"{REQ}/c1.md", f"{REQ}/c2.md", f"{REQ}/c/d/x.md", rb.names_path(b.definition).name]
                before, end = every_file(b.root), self.unfailed(b, old, new)
                calls: list[Path] = []

                def hand(path: Path, data: bytes, *arguments, **keywords) -> None:
                    calls.append(path)
                    if len(calls) == at:
                        # another hand writes there exactly what this run would, before the writer compares it
                        path.write_bytes(end[path.relative_to(b.root).as_posix()])
                        if refuse:
                            raise StdoError("refused by the test")
                    return real(path, data, *arguments, **keywords)

                raised = None
                with mock.patch.object(rt, "write_whole", hand):
                    try:
                        retarget(b.definition, old, new, write=True)
                    except Exception as exc:
                        raised = exc
                self.assertIsInstance(raised, rb.WriteFailure, repr(raised))
                listing, shown = raised.listing, order[at - 1]
                self.assertEqual(
                    (listing["failed"], listing["restored"], listing["not_written"], listing["changed_since"],
                     listing["left_rewritten"]),
                    (shown, order[:at - 1][::-1], order[at:], [], []))
                self.assertEqual(str(raised).count(shown), 1, str(raised))
                if not refuse:
                    self.assertTrue(str(raised).startswith(
                        f"retarget: {shown} changed since this run read it, so it is not written and the run stops; "
                        "it is as the other hand left it;"), str(raised))
                    self.assertIn("this run leaves no file as it wrote it", str(raised))
                after = every_file(b.root)
                self.assertEqual(after.pop(shown), end[shown])
                before.pop(shown)
                self.assertEqual(differing(before, after), [])

    def test_a_second_run_of_the_same_move_leaves_the_first_runs_writes(self) -> None:
        """Two runs of the same move, the second's first write after the first run has ended: the second run found
        its first file holding the bytes it would write, took it for its own write and restored it over the first
        run's, and the Product was left with that file cited the old page. The second run stops at that file and
        writes nothing; the first run's writes stand, and the check after both passes."""
        real = rt.write_whole
        with tempfile.TemporaryDirectory() as temporary:
            b, old, new = moved_product(Path(temporary))
            end = self.unfailed(b, old, new)
            calls: list[Path] = []

            def second(path: Path, data: bytes, *arguments, **keywords) -> None:
                calls.append(path)
                if len(calls) == 1:
                    # the first run, to its end, in a command of its own, with the writer as it is
                    with mock.patch.object(rt, "write_whole", real):
                        contextvars.Context().run(retarget, b.definition, old, new, write=True)
                return real(path, data, *arguments, **keywords)

            raised = None
            with mock.patch.object(rt, "write_whole", second):
                try:
                    retarget(b.definition, old, new, write=True)
                except Exception as exc:
                    raised = exc
            self.assertIsInstance(raised, rb.WriteFailure, repr(raised))
            listing = raised.listing
            self.assertEqual(
                (listing["failed"], listing["restored"], listing["not_written"], listing["changed_since"]),
                (f"{REQ}/c1.md", [], [f"{REQ}/c2.md", f"{REQ}/c/d/x.md", rb.names_path(b.definition).name], []))
            self.assertEqual(differing(end, every_file(b.root)), [])
            report = check_as_found(b.definition)
            self.assertEqual((report["breaches"], report["invalid"]), ([], []))

    def test_a_run_stopped_by_another_run_of_its_move_advises_the_check_before_any_rerun(self) -> None:
        """The recheck's R5: a second run of the same move, between the first run's first and second writes, runs to
        its end; the first run then stops at a file the second wrote and restores the file it wrote, which the second
        run's completed move relies on, so the Product is half-moved: the names record records the move, and that
        file cites the old place. The outcomes of the design hold for one writer, and the first run's message said to
        run the command again, which would re-base the moved page's own links a second time. It says what is true
        of the disk and names the check, which shows the Product's state, before any rerun."""
        real = rt.write_whole
        with tempfile.TemporaryDirectory() as temporary:
            b, old, new = moved_product(Path(temporary))
            calls: list[Path] = []

            def first(path: Path, data: bytes, *arguments, **keywords) -> None:
                calls.append(path)
                if len(calls) == 2:
                    # the second run, to its end, in a command of its own, with the writer as it is
                    with mock.patch.object(rt, "write_whole", real):
                        contextvars.Context().run(retarget, b.definition, old, new, write=True)
                return real(path, data, *arguments, **keywords)

            with mock.patch.object(rt, "write_whole", first), self.assertRaises(rb.WriteFailure) as failure:
                retarget(b.definition, old, new, write=True)
            definition = rb._shown(b.definition, b.root)
            self.assertEqual(str(failure.exception), (
                f"retarget: {REQ}/c2.md changed since this run read it, so it is not written and the run stops; it is "
                f"as the other hand left it; restored as read: {REQ}/c1.md; not written: {REQ}/c/d/x.md, "
                f"{rb.names_path(b.definition).name}; this run leaves no file as it wrote it; once the other hand is "
                f"done, run `stdo check-references --definition {definition}` to see the Product's state before any "
                "rerun, since a move another run completed leaves the moved page's own links re-based, on which a rerun holds"))
            # the half-moved Product the message points to: the check reports the citer the restore put back
            report = check_as_found(b.definition)
            self.assertEqual([(item["path"], item["kind"]) for item in report["breaches"]],
                             [(f"{REQ}/c1.md", "dead-citation")])
        # the second run completes the move after this run's plan and before its first write: this run writes
        # nothing, the move stands, and a rerun holds on the moved page's own links, re-based already
        with tempfile.TemporaryDirectory() as temporary:
            b, old, new = moved_product(Path(temporary))
            verify = rt._verify_anchors

            def planned(*arguments):
                with mock.patch.object(rt, "_verify_anchors", verify):
                    contextvars.Context().run(retarget, b.definition, old, new, write=True)
                return verify(*arguments)

            with mock.patch.object(rt, "_verify_anchors", planned), self.assertRaises(StdoError) as refusal:
                retarget(b.definition, old, new, write=True)
            definition = rb._shown(b.definition, b.root)
            self.assertEqual(str(refusal.exception), (
                f"retarget: {REQ}/c1.md changed while it was read; nothing is written; once the other hand is done, "
                f"run `stdo check-references --definition {definition}` to see the Product's state before any rerun, "
                "since a move another run completed leaves the moved page's own links re-based, on which a rerun holds"))
            report = check_as_found(b.definition)
            self.assertEqual((report["breaches"], report["invalid"]), ([], []))

    def test_a_run_another_hand_stopped_names_the_check_after_a_failed_restore_too(self) -> None:
        """T-012's third recheck, N3: where another hand stopped the run and a restore failed too, the message
        ended with the own links to write back before a rerun and named no check. It names the check there too,
        after the files left rewritten and their own links, as wherever another hand stopped the run."""
        with tempfile.TemporaryDirectory() as temporary:
            b, old, new = moved_product(Path(temporary))
            record = rb.names_path(b.definition)

            def refuse(_: Path) -> None:
                raise StdoError("refused by the test")

            # renames: 1 c1.md, 2 c2.md, 3 c/d/x.md, after which another hand edits the names record, so its write
            # stops; the restores, the last first: 4 c/d/x.md refused, 5 c2.md, 6 c1.md
            with another_hand(before={4: refuse}, after={3: lambda _: edit(record)}), \
                    self.assertRaises(rb.WriteFailure) as failure:
                retarget(b.definition, old, new, write=True)
            message, listing = str(failure.exception), failure.exception.listing
            self.assertEqual((listing["failed"], listing["restored"], listing["left_rewritten"]),
                             (record.name, [f"{REQ}/c2.md", f"{REQ}/c1.md"], [f"{REQ}/c/d/x.md"]))
            definition = rb._shown(b.definition, b.root)
            self.assertTrue(message.startswith(f"retarget: {record.name} changed since this run read it"), message)
            self.assertIn(f"; a restore failed too, so left as this run wrote it, each whole: {REQ}/c/d/x.md; before a "
                          "rerun, which holds on them as they stand, write back each own link this run re-based as it "
                          f"read: {REQ}/c/d/x.md:3 terms.md; once the other hand is done, run `stdo check-references "
                          f"--definition {definition}` to see the Product's state before any rerun, since a move "
                          "another run completed leaves the moved page's own links re-based, on which a rerun holds", message)
            self.assertTrue(message.endswith("own links re-based, on which a rerun holds"), message)

    def test_a_restore_that_fails_lists_exactly_the_files_left_rewritten(self) -> None:
        """F15: where a restore fails too, for any reason, the failure lists exactly the files it left as this run
        wrote them, each whole, and every other file replaced is restored."""
        with tempfile.TemporaryDirectory() as temporary:
            b, old, new = moved_product(Path(temporary))
            before = every_file(b.root)

            def refuse(_: Path) -> None:
                raise StdoError("refused by the test")

            raised = None
            # renames: 1 c1.md, 2 c2.md, 3 c/d/x.md refused; the restores, the last first: 4 c2.md refused, 5 c1.md
            with another_hand(before={3: refuse, 4: refuse}):
                try:
                    retarget(b.definition, old, new, write=True)
                except Exception as exc:
                    raised = exc
            self.assertIsInstance(raised, rb.WriteFailure, repr(raised))
            listing = raised.listing
            self.assertEqual((listing["failed"], listing["restored"], listing["left_rewritten"], listing["changed_since"]),
                             (f"{REQ}/c/d/x.md", [f"{REQ}/c1.md"], [f"{REQ}/c2.md"], []))
            self.assertEqual(listing["not_written"], [rb.names_path(b.definition).name])
            self.assertIn(f"a restore failed too, so left as this run wrote it, each whole: {REQ}/c2.md", str(raised))
            # one writer: no other hand acted, so the message names none and no check for its sake
            self.assertNotIn("other hand", str(raised))
            self.assertNotIn("check-references", str(raised))
            after = every_file(b.root)
            self.assertEqual([name for name in sorted(set(before) | set(after)) if before.get(name) != after.get(name)],
                             [f"{REQ}/c2.md"])
            self.assertIn(b"(c/d/x.md#x)", after[f"{REQ}/c2.md"])

    def test_a_restore_leaves_a_file_another_hand_changed_after_this_run_wrote_it(self) -> None:
        """A file this run replaced and another hand then changed, before a later write failed, is not restored
        over that change: it is left as that hand left it and listed; nothing else is written."""
        with tempfile.TemporaryDirectory() as temporary:
            b, old, new = moved_product(Path(temporary))
            c1 = b.root / REQ / "c1.md"
            before = every_file(b.root)

            def refuse(_: Path) -> None:
                raise Refused(errno.EFBIG, "File too large: refused by the test")

            raised = None
            with another_hand(before={2: refuse}, after={1: lambda _: edit(c1)}) as renames:
                try:
                    retarget(b.definition, old, new, write=True)
                except Exception as exc:
                    raised = exc
            self.assertIsInstance(raised, rb.WriteFailure, repr(raised))
            listing = raised.listing
            self.assertEqual((listing["failed"], listing["changed_since"], listing["restored"], listing["left_rewritten"]),
                             (f"{REQ}/c2.md", [f"{REQ}/c1.md"], [], []))
            self.assertEqual(renames, [c1, b.root / REQ / "c2.md"])
            after = every_file(b.root)
            self.assertTrue(after[f"{REQ}/c1.md"].endswith(AN_EDIT.encode()))
            self.assertIn(b"(c/d/x.md)", after.pop(f"{REQ}/c1.md"))
            before.pop(f"{REQ}/c1.md")
            self.assertEqual(differing(before, after), [])

    # T-012's recheck, R1 and R4: the writer records its rename before it makes it, and the run decides by its
    # temporary file alone (`util.renamed`); what the failure says of a file it says of the bytes the file holds.

    def test_an_interrupt_at_any_line_of_the_writer_leaves_no_temporary_file_and_is_decided_as_the_disk_holds(
            self) -> None:
        """R1: an interrupt that landed after the writer's rename and before its report left the file rewritten
        and unreported; R4: one that landed between the temporary file's creation and the writer's guard left the
        temporary file in the folder. Raised at each line of the writer in turn, an interrupt leaves no temporary
        file, and the caller's decision (`util.renamed`) says the file was renamed exactly where it was."""
        from stdo_toolchain import util

        code, lines = util.write_whole.__code__, set()
        for k in itertools.count(1):
            seen, where = [0], []

            def local(frame, event, arg):
                if event == "line" and frame.f_code is code:
                    seen[0] += 1
                    if seen[0] == k:
                        where.append(frame.f_lineno)
                        raise KeyboardInterrupt
                return local

            with self.subTest(event=k), tempfile.TemporaryDirectory() as temporary:
                path = Path(temporary) / "page.md"
                path.write_bytes(b"as read\n")
                renames: list = []
                sys.settrace(lambda frame, event, arg: local if frame.f_code is code else None)
                try:
                    util.write_whole(path, b"as planned\n", expected=b"as read\n", renames=renames)
                    interrupted = False
                except KeyboardInterrupt:
                    interrupted = True
                finally:
                    sys.settrace(None)
                if not where:
                    break
                lines.add(where[0])
                self.assertTrue(interrupted)
                decided = [item.path for item in util.renamed(renames) if item.replaced]
                self.assertEqual(path in decided, path.read_bytes() == b"as planned\n", f"line {where[0]}")
                self.assertEqual(sorted(item.name for item in Path(temporary).iterdir()), ["page.md"], f"line {where[0]}")
        self.assertGreater(len(lines), 10)

    def test_a_failed_write_says_a_file_is_as_it_was_only_where_it_holds_what_the_command_read(self) -> None:
        """R1's second trigger and its general form: another hand wrote a file, exactly as this run would or
        otherwise, and this run's own write of that file then failed before its rename, or the write of an earlier
        file failed while the hand changed a later one; the failure said the file was as it was and the Product as
        before the command, and the rerun it advised re-based the moved page's own links twice. The failure says
        so only of bytes the files hold: the file the hand changed is as the other hand left it, and no run is
        called a first run while a file of the plan holds other bytes than the command read. A file the hand made
        unreadable is no file the command read; the third recheck, N2: nor is it called another hand's, since the
        command cannot read who made it so, but one it cannot read again, with why, and the check comes before
        any rerun."""
        real = rt.write_whole
        for what, at, changes in (("the moved page, as this run would write it", 3, 3),
                                  ("a middle file, with an edit", 2, 2), ("a later file, while an earlier fails", 1, 2),
                                  ("a middle file, made unreadable", 2, 0)):
            if not changes and os.geteuid() == 0:
                continue  # the superuser reads every file
            with self.subTest(case=what), tempfile.TemporaryDirectory() as temporary:
                b, old, new = moved_product(Path(temporary))
                order = [f"{REQ}/c1.md", f"{REQ}/c2.md", f"{REQ}/c/d/x.md", rb.names_path(b.definition).name]
                before, end = every_file(b.root), self.unfailed(b, old, new)
                calls: list[Path] = []
                changed = order[(changes or at) - 1]
                mode = (b.root / changed).stat().st_mode

                def hand(path: Path, data: bytes, *arguments, **keywords) -> None:
                    calls.append(path)
                    if len(calls) == at:
                        # another hand writes a file before this run's write of `at` fails short of its rename
                        if changes == 3:
                            (b.root / changed).write_bytes(end[changed])
                        elif changes:
                            edit(b.root / changed)
                        else:
                            os.chmod(b.root / changed, 0)
                        raise Refused(errno.ENOSPC, "No space left on device")
                    return real(path, data, *arguments, **keywords)

                raised = None
                with mock.patch.object(rt, "write_whole", hand):
                    try:
                        retarget(b.definition, old, new, write=True)
                    except Exception as exc:
                        raised = exc
                os.chmod(b.root / changed, mode)
                self.assertIsInstance(raised, rb.WriteFailure, repr(raised))
                message, failed = str(raised), order[at - 1]
                self.assertEqual((raised.listing["failed"], raised.listing["restored"], raised.listing["left_rewritten"]),
                                 (failed, order[:at - 1][::-1], []))
                self.assertNotIn("the Product is as before the command", message)
                if not changes:
                    self.assertTrue(message.startswith(
                        f"retarget: the write of {failed} failed: No space left on device, and it cannot be read "
                        "again: Permission denied;"), message)
                    self.assertTrue(message.endswith("; this run leaves no file as it wrote it; run `stdo "
                                                     "check-references --definition stdo_default.json` to see the "
                                                     "Product's state before any rerun"), message)
                    self.assertNotIn("other hand", message)
                    self.assertNotIn("as it was", message)
                else:
                    self.assertIn("; this run leaves no file as it wrote it; once the other hand is done, run `stdo "
                                  "check-references --definition ", message)
                    if changed == failed:
                        self.assertTrue(message.startswith(
                            f"retarget: the write of {failed} failed: No space left on device, and another hand "
                            "changed it since this run read it; it is as the other hand left it;"), message)
                    else:
                        self.assertTrue(message.startswith(
                            f"retarget: the write of {failed} failed: No space left on device; it is as it was;"),
                            message)
                after = every_file(b.root)
                self.assertEqual(after.pop(changed), end[changed] if changes == 3 else
                                 before[changed] + AN_EDIT.encode() if changes else before[changed])
                before.pop(changed)
                self.assertEqual(differing(before, after), [])

    def test_a_file_of_the_plan_the_run_cannot_read_again_is_named_with_why_and_as_no_other_hands(self) -> None:
        """T-012's third recheck, N2, for a file other than the one that stopped the run: one the run cannot read
        again after the restore is named so, with the error, and is no ground to say another hand acted."""
        if os.geteuid() == 0:
            self.skipTest("the superuser reads every file")
        real = rt.write_whole
        with tempfile.TemporaryDirectory() as temporary:
            b, old, new = moved_product(Path(temporary))
            later = b.root / REQ / "c2.md"
            mode = later.stat().st_mode

            def hand(path: Path, data: bytes, *arguments, **keywords) -> None:
                os.chmod(later, 0)  # the first write fails, and a later file of the plan cannot be read now
                raise Refused(errno.ENOSPC, "No space left on device")

            with mock.patch.object(rt, "write_whole", hand), self.assertRaises(rb.WriteFailure) as failure:
                retarget(b.definition, old, new, write=True)
            os.chmod(later, mode)
            definition = rb._shown(b.definition, b.root)
            # T-013 item 7: named once, in its listing, with why it cannot be read again
            self.assertEqual(str(failure.exception), (
                f"retarget: the write of {REQ}/c1.md failed: No space left on device; it is as it was; not written: "
                f"{REQ}/c2.md (cannot be read again: Permission denied), {REQ}/c/d/x.md, "
                f"{rb.names_path(b.definition).name}; this run leaves no file as it wrote it; "
                f"run `stdo check-references --definition {definition}` to see the Product's state before any rerun"))

    def test_each_file_of_the_plan_is_named_once_and_one_it_cannot_read_again_says_so_there(self) -> None:
        """T-013 item 7 (T-012's third recheck, F1 and B2): a file another hand's change stopped, and a file whose
        restore failed, that then could not be read again, were named twice, once by what became of it and once
        more among the files the run cannot read again. Real modes, no patched read: after the restore each file of
        the plan is named once, in the one place that says what became of it, and a file the run cannot read again
        carries that there, with why; every clause names a state the disk holds."""
        if os.geteuid() == 0:
            self.skipTest("the superuser reads every file")
        real = rt.write_whole

        def refuse(_: Path) -> None:
            raise StdoError("refused by the test")

        for case in ("another hand's change, then unreadable", "a failed restore, then unreadable",
                     "restored, then unreadable"):
            with self.subTest(case=case), tempfile.TemporaryDirectory() as temporary:
                b, old, new = moved_product(Path(temporary))
                c1, c2 = b.root / REQ / "c1.md", b.root / REQ / "c2.md"
                record = rb.names_path(b.definition)
                files = [f"{REQ}/c1.md", f"{REQ}/c2.md", f"{REQ}/c/d/x.md", record.name]
                before, mode = every_file(b.root), c2.stat().st_mode
                unreadable = c1 if case.startswith("restored") else c2
                calls: list[Path] = []

                def hand(path: Path, data: bytes, *arguments, **keywords) -> None:
                    calls.append(path)
                    if len(calls) == 2:  # c2.md: another hand edits it before the comparison, then takes its mode
                        edit(path)
                        try:
                            return real(path, data, *arguments, **keywords)
                        finally:
                            os.chmod(path, 0)
                    return real(path, data, *arguments, **keywords)

                def refuse_and_hide(destination: Path) -> None:
                    os.chmod(destination, 0)
                    raise StdoError("refused by the test")

                raised = None
                with contextlib.ExitStack() as stack:
                    if case.startswith("another hand"):
                        stack.enter_context(mock.patch.object(rt, "write_whole", hand))
                    elif case.startswith("a failed restore"):
                        # renames: 1 c1.md, 2 c2.md, 3 x.md refused; restores, the last first: 4 c2.md refused, as its
                        # mode is taken, 5 c1.md
                        stack.enter_context(another_hand(before={3: refuse, 4: refuse_and_hide}))
                    else:
                        # 4 c2.md restored, 5 c1.md restored, then its mode taken
                        stack.enter_context(another_hand(before={3: refuse},
                                                         after={5: lambda path: os.chmod(path, 0)}))
                    try:
                        retarget(b.definition, old, new, write=True)
                    except Exception as exc:
                        raised = exc
                    finally:
                        os.chmod(unreadable, mode)
                self.assertIsInstance(raised, rb.WriteFailure, repr(raised))
                message, listing = str(raised), raised.listing
                clauses = [clause for clause in message.split("; ")
                           if not clause.startswith(("before a rerun", "temporary files left"))]
                for name in files:
                    found = sum(len(re.findall(rf"(?<![\w./-]){re.escape(name)}(?![\w./-])", clause))
                                for clause in clauses)
                    self.assertEqual(found, 1, f"{name}: {message}")
                self.assertNotIn("cannot be read again, so this run cannot say what each holds", message)
                shown = rb._shown(unreadable, b.root)
                if case.startswith("another hand"):
                    self.assertTrue(message.startswith(
                        f"retarget: {shown} changed since this run read it, so it is not written and the run stops; "
                        "it is as the other hand left it, and it cannot be read again: Permission denied; restored "
                        f"as read: {REQ}/c1.md; not written: {REQ}/c/d/x.md, {record.name}; this run leaves no file "
                        "as it wrote it; once the other hand is done"), message)
                    self.assertTrue(every_file(b.root)[f"{REQ}/c2.md"].endswith(AN_EDIT.encode()))
                elif case.startswith("a failed restore"):
                    self.assertEqual((listing["failed"], listing["restored"], listing["left_rewritten"]),
                                     (f"{REQ}/c/d/x.md", [f"{REQ}/c1.md"], [f"{REQ}/c2.md"]))
                    self.assertIn(f"; a restore failed too, so left as this run wrote it, each whole: {shown} (cannot "
                                  "be read again: Permission denied)", message)
                    self.assertNotIn("other hand", message)
                    self.assertIn(b"(c/d/x.md#x)", every_file(b.root)[f"{REQ}/c2.md"])
                else:
                    self.assertEqual((listing["failed"], listing["restored"], listing["left_rewritten"]),
                                     (f"{REQ}/c/d/x.md", [f"{REQ}/c2.md", f"{REQ}/c1.md"], []))
                    self.assertIn(f"; restored as read: {REQ}/c2.md, {shown} (cannot be read again: Permission "
                                  "denied)", message)
                    self.assertNotIn("other hand", message)
                    self.assertNotIn("the Product is as before the command", message)
                    self.assertEqual(differing(before, every_file(b.root)), [])

    def test_record_names_says_its_record_is_as_it_was_only_where_it_is(self) -> None:
        """The same for `record-names`: a write that fails before its rename leaves the record as it was, unless
        another hand changed it meanwhile; then the record is as that hand left it, and the failure says so. Its
        writer's temporary file decides whether the rename happened (`util.renamed`): an interrupt, before the
        rename or after it, reaches the caller as it is, the record as it was or as this run wrote it, and no
        temporary file is left. (T-013 item 7: an OSError after the rename, which only the folder's sync raises,
        is `test_a_folder_sync_follows_each_rename_and_one_that_fails_is_a_failed_write`'s.)"""
        from stdo_toolchain import util

        real = util.os.replace

        def after(*arguments) -> None:
            real(*arguments)
            raise KeyboardInterrupt

        def interrupt(*arguments) -> None:
            raise KeyboardInterrupt

        for case, raised in (("as read", rb.WriteFailure), ("edited by another hand", rb.WriteFailure),
                             ("made unreadable by another hand", rb.WriteFailure),
                             ("an interrupt after the rename", KeyboardInterrupt),
                             ("an interrupt before the rename", KeyboardInterrupt)):
            if case.startswith("made unreadable") and os.geteuid() == 0:
                continue  # the superuser reads every file
            with self.subTest(case=case), tempfile.TemporaryDirectory() as temporary:
                b = Bench(Path(temporary))
                record = rb.names_path(b.definition)
                b.names()
                b.page("lake.md", "# Lake\n\nStill.\n")  # a name the record lacks, so the command writes it
                held = record.read_bytes()

                mode = record.stat().st_mode

                def hand(path: Path, data: bytes, *arguments, **keywords) -> None:
                    if case.startswith("made unreadable"):
                        os.chmod(path, 0)
                    elif case != "as read":
                        edit(path)
                    raise Refused(errno.ENOSPC, "No space left on device")

                with contextlib.ExitStack() as stack:
                    if raised is rb.WriteFailure:
                        stack.enter_context(mock.patch.object(rb, "write_whole", hand))
                    else:
                        stack.enter_context(mock.patch.object(util.os, "replace",
                                                              after if case.endswith("after the rename") else interrupt))
                    failure = stack.enter_context(self.assertRaises(raised))
                    record_names(b.definition, write=True)
                os.chmod(record, mode)
                shown = rb._shown(record, b.root)
                if case == "as read":
                    self.assertEqual(str(failure.exception), f"record-names: {shown} not written: No space left on "
                                                             "device; it is as it was, and a rerun writes it")
                    self.assertEqual(record.read_bytes(), held)
                elif case.startswith("made unreadable"):
                    # the third recheck, N2: a record this run cannot read again is named so, with why, and as no
                    # other hand's, since the command cannot read who made it so
                    self.assertEqual(str(failure.exception), f"record-names: {shown} not written: No space left on "
                                     "device; it cannot be read again: Permission denied, so this run cannot say what "
                                     "it holds; run the command again once it can be read")
                    self.assertEqual(record.read_bytes(), held)
                elif raised is rb.WriteFailure:
                    self.assertEqual(str(failure.exception), f"record-names: {shown} not written: No space left on "
                                     "device; another hand changed it since this run read it, and it is as the other "
                                     "hand left it; run the command again once the other hand is done")
                    self.assertEqual(record.read_bytes(), held + AN_EDIT.encode() if case.startswith("edited") else held)
                else:
                    self.assertEqual(record.read_bytes() == held, case.endswith("before the rename"))
                    if case.endswith("after the rename"):
                        self.assertIn(b"lake.md", record.read_bytes())
                self.assertEqual([item.name for item in record.parent.iterdir() if item.name.endswith(".tmp")], [])

    def test_a_folder_sync_follows_each_rename_and_one_that_fails_is_a_failed_write(self) -> None:
        """T-013 item 7 (rc.31's code review, F16): no folder was synced after a rename. The writer syncs the
        temporary file, that file and no other, before its rename, and its folder after it (`util.sync_folder`). A
        file system that takes no folder sync is no failure. A folder sync that fails is a failed write whose rename
        happened: `retarget` restores that file with the others, and `record-names` says its record is written."""
        from stdo_toolchain import util

        real_fsync, real_replace = os.fsync, os.replace

        with self.subTest(case="the order"), tempfile.TemporaryDirectory() as temporary:
            path = Path(temporary) / "page.md"
            path.write_bytes(b"as read\n")
            events: list[tuple] = []

            def fsync(descriptor: int) -> None:
                status = os.fstat(descriptor)
                events.append(("fsync", stat.S_IFMT(status.st_mode), status.st_ino))
                real_fsync(descriptor)

            def replace(source, destination, *arguments, **keywords) -> None:
                events.append(("replace", os.stat(source).st_ino, Path(destination)))
                real_replace(source, destination, *arguments, **keywords)

            with mock.patch.object(util.os, "fsync", fsync), mock.patch.object(util.os, "replace", replace):
                util.write_whole(path, b"as planned\n", expected=b"as read\n", renames=[])
            folder = os.stat(temporary).st_ino
            temporary_file = events[1][1] if len(events) > 1 else None
            self.assertEqual(events, [("fsync", stat.S_IFREG, temporary_file), ("replace", temporary_file, path),
                                      ("fsync", stat.S_IFDIR, folder)])
            self.assertEqual(path.read_bytes(), b"as planned\n")

        def failing(code: int, since: list[int] | None = None):
            def fsync(descriptor: int) -> None:
                if stat.S_ISDIR(os.fstat(descriptor).st_mode) and (since is None or since[0] <= 0):
                    raise OSError(code, os.strerror(code))
                if since is not None and stat.S_ISDIR(os.fstat(descriptor).st_mode):
                    since[0] -= 1
                real_fsync(descriptor)
            return fsync

        with self.subTest(case="a file system that takes no folder sync"), tempfile.TemporaryDirectory() as temporary:
            b, old, new = moved_product(Path(temporary))
            end = self.unfailed(b, old, new)
            with mock.patch.object(util.os, "fsync", failing(errno.EINVAL)):
                retarget(b.definition, old, new, write=True)
            self.assertEqual(differing(end, every_file(b.root)), [])

        with self.subTest(case="retarget: the moved page's folder sync fails, and every later one"), \
                tempfile.TemporaryDirectory() as temporary:
            b, old, new = moved_product(Path(temporary))
            before = every_file(b.root)
            # folder syncs: 1 c1.md, 2 c2.md, then 3 c/d/x.md fails, and so does each restore's
            with mock.patch.object(util.os, "fsync", failing(errno.EIO, [2])), \
                    self.assertRaises(rb.WriteFailure) as failure:
                retarget(b.definition, old, new, write=True)
            listing, message = failure.exception.listing, str(failure.exception)
            self.assertEqual((listing["failed"], listing["restored"], listing["left_rewritten"], listing["why"]),
                             (f"{REQ}/c/d/x.md", [f"{REQ}/c/d/x.md", f"{REQ}/c2.md", f"{REQ}/c1.md"], [],
                              "its folder could not be synced: Input/output error"))
            self.assertEqual(message, (
                f"retarget: the write of {REQ}/c/d/x.md failed: its folder could not be synced: Input/output error; "
                f"restored as read: {REQ}/c/d/x.md, {REQ}/c2.md, {REQ}/c1.md; not written: "
                f"{rb.names_path(b.definition).name}; the Product is as before the command, and a rerun is a first "
                "run"))
            self.assertIsInstance(failure.exception.__cause__, OSError)
            self.assertEqual(differing(before, every_file(b.root)), [])

        with self.subTest(case="record-names: its folder sync fails"), tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            record = rb.names_path(b.definition)
            b.names()
            b.page("lake.md", "# Lake\n\nStill.\n")
            with mock.patch.object(util.os, "fsync", failing(errno.EIO)), self.assertRaises(rb.WriteFailure) as failure:
                record_names(b.definition, write=True)
            shown = rb._shown(record, b.root)
            self.assertEqual(str(failure.exception), f"record-names: {shown} is written as this run wrote it, but its "
                                                     "folder could not be synced: Input/output error")
            self.assertEqual(failure.exception.listing["left_rewritten"], [shown])
            self.assertIn(b"lake.md", record.read_bytes())
            self.assertEqual([item.name for item in record.parent.iterdir() if item.name.endswith(".tmp")], [])
            code, output = run_main_as_found("record-names", "--definition", str(b.definition), "--json")
            self.assertEqual(code, 0, output)  # the record written is current

    def test_a_restore_whose_rename_happened_is_listed_as_restored(self) -> None:
        """The previous repair's first leftover: an interrupt that landed in a restore after its rename listed the
        file as left as this run wrote it, while the restore had put back the bytes the command read. The restore's
        temporary file decides it, as for every write: that file is listed as restored, and the Product is as
        before the command."""
        with tempfile.TemporaryDirectory() as temporary:
            b, old, new = moved_product(Path(temporary))
            before = every_file(b.root)

            def refuse(_: Path) -> None:
                raise StdoError("refused by the test")

            def interrupt(_: Path) -> None:
                raise KeyboardInterrupt

            raised = None
            # renames: 1 c1.md, 2 c2.md, 3 c/d/x.md refused; the restores, the last first: 4 c2.md, interrupted after
            # its rename, 5 c1.md
            with another_hand(before={3: refuse}, after={4: interrupt}) as renames:
                try:
                    retarget(b.definition, old, new, write=True)
                except BaseException as exc:
                    raised = exc
            self.assertIsInstance(raised, rb.WriteFailure, repr(raised))
            listing = raised.listing
            self.assertEqual((listing["failed"], listing["restored"], listing["left_rewritten"]),
                             (f"{REQ}/c/d/x.md", [f"{REQ}/c2.md", f"{REQ}/c1.md"], []))
            self.assertTrue(str(raised).endswith("the Product is as before the command, and a rerun is a first run"))
            self.assertEqual(len(renames), 5)
            self.assertEqual(differing(before, every_file(b.root)), [])

    # The review of 14 Dec (replay `rollback`): `util.renamed` removed a temporary file while it decided which renames
    # happened, so a folder the run could no longer write raised there, before `_restore`, and three pages stayed
    # rewritten. Each rename is observed apart, none raising; what fails in recovery is named and stops nothing.

    def test_a_temporary_file_that_cannot_be_removed_stops_no_restore(self) -> None:
        """The names record's rename refused because its folder became read-only, so its temporary file cannot be
        removed either: every page the run replaced is restored, the last first, the cause is the refused rename,
        and the temporary file is named, to remove by hand; no claim that the Product is as before. The same where
        the writer's own removal of its temporary file fails after a refused write: the refused write stays the
        cause, and the file is named."""
        if os.geteuid() == 0:
            self.skipTest("the superuser writes in every folder")
        from stdo_toolchain import util

        with self.subTest(case="the record's folder read-only at its rename"), \
                tempfile.TemporaryDirectory() as temporary:
            b, old, new = moved_product(Path(temporary))
            before = every_file(b.root)
            mode = b.root.stat().st_mode
            real = os.replace

            def read_only(source, destination, *arguments, **keywords):
                if str(destination).endswith(".names.json"):
                    b.root.chmod(0o555)
                return real(source, destination, *arguments, **keywords)

            raised = None
            try:
                with mock.patch("os.replace", read_only):
                    retarget(b.definition, old, new, write=True)
            except Exception as exc:
                raised = exc
            finally:
                b.root.chmod(mode)
            self.assertIsInstance(raised, rb.WriteFailure, repr(raised))
            listing, record = raised.listing, rb.names_path(b.definition).name
            self.assertEqual((listing["failed"], listing["restored"], listing["left_rewritten"], listing["undetermined"]),
                             (record, [f"{REQ}/c/d/x.md", f"{REQ}/c2.md", f"{REQ}/c1.md"], [], []))
            self.assertIsInstance(raised.__cause__, PermissionError)
            self.assertEqual(len(listing["temporary_left"]), 1)
            self.assertTrue(listing["temporary_left"][0].startswith(f".{record}."), listing)
            self.assertTrue(str(raised).startswith(f"retarget: the write of {record} failed: Permission denied; it is "
                                                   "as it was;"), str(raised))
            self.assertIn("temporary files left, to remove by hand: ", str(raised))
            self.assertNotIn("the Product is as before the command", str(raised))
            after = every_file(b.root)
            left = [name for name in after if name not in before]
            self.assertEqual(left, [listing["temporary_left"][0].split(" (")[0]])
            after.pop(left[0])
            self.assertEqual(differing(before, after), [])

        with self.subTest(case="the writer cannot remove its temporary file after a refused write"), \
                tempfile.TemporaryDirectory() as temporary:
            b, old, new = moved_product(Path(temporary))
            before = every_file(b.root)
            real_unlink = os.unlink

            def unremovable(path, *arguments, **keywords):
                if str(path).endswith(".tmp"):
                    raise PermissionError(errno.EACCES, "Permission denied")
                return real_unlink(path, *arguments, **keywords)

            raised = None
            with refused_writes(write=2), mock.patch.object(util.os, "unlink", unremovable):
                try:
                    retarget(b.definition, old, new, write=True)
                except Exception as exc:
                    raised = exc
            self.assertIsInstance(raised, rb.WriteFailure, repr(raised))
            listing = raised.listing
            self.assertEqual((listing["failed"], listing["restored"], listing["why"]),
                             (f"{REQ}/c2.md", [f"{REQ}/c1.md"], "File too large: refused part-way by the test"))
            self.assertIsInstance(raised.__cause__, Refused)
            # the refused write's temporary file, which neither its writer nor the run could remove
            self.assertEqual(len(listing["temporary_left"]), 1, listing)
            after = every_file(b.root)
            for name in [name for name in after if name not in before]:
                self.assertTrue(name.endswith(".tmp"), name)
                after.pop(name)
            self.assertEqual(differing(before, after), [])

    def test_a_rename_that_cannot_be_observed_is_not_taken_for_one_that_happened(self) -> None:
        """`os.path.lexists` read a status it could not take as no file, so an unobservable temporary file read as a
        rename that happened. The moved page's rename refused and its temporary file's status refused too: the run
        restores what it replaced, does not restore the moved page, lists it as undetermined, and names the check
        before any rerun; it never says the Product is as before."""
        from stdo_toolchain import util

        with tempfile.TemporaryDirectory() as temporary:
            b, old, new = moved_product(Path(temporary))
            before = every_file(b.root)
            real_lstat = os.lstat

            def unobservable(path, *arguments, **keywords):
                if Path(path).name.startswith(".x.md.") and str(path).endswith(".tmp"):
                    raise PermissionError(errno.EACCES, "Permission denied")
                return real_lstat(path, *arguments, **keywords)

            def refuse(_: Path) -> None:
                raise Refused(errno.EIO, "Input/output error")

            raised = None
            # renames: 1 c1.md, 2 c2.md, 3 c/d/x.md refused
            with another_hand(before={3: refuse}), mock.patch.object(util.os, "lstat", unobservable):
                try:
                    retarget(b.definition, old, new, write=True)
                except Exception as exc:
                    raised = exc
            self.assertIsInstance(raised, rb.WriteFailure, repr(raised))
            listing, message = raised.listing, str(raised)
            self.assertEqual((listing["failed"], listing["restored"], listing["undetermined"], listing["left_rewritten"]),
                             (f"{REQ}/c/d/x.md", [f"{REQ}/c2.md", f"{REQ}/c1.md"], [f"{REQ}/c/d/x.md"], []))
            self.assertIn(f"this run cannot tell whether its rename replaced each of these, so it does not restore "
                          f"them: {REQ}/c/d/x.md", message)
            self.assertTrue(message.endswith("to see the Product's state before any rerun"), message)
            self.assertNotIn("as before the command", message)
            after = every_file(b.root)
            for name in [name for name in after if name not in before]:
                self.assertTrue(Path(name).name.startswith(".x.md."), name)
                after.pop(name)
            self.assertEqual(differing(before, after), [])

    def test_record_names_names_a_temporary_file_it_cannot_remove(self) -> None:
        """`record-names` whose rename is refused in a folder it can no longer write: the record is as it was, the
        refused rename is the cause, and the temporary file is named. An interrupt there reaches the caller as it
        is, the temporary file named on it."""
        if os.geteuid() == 0:
            self.skipTest("the superuser writes in every folder")
        for case in ("refused", "interrupted"):
            with self.subTest(case=case), tempfile.TemporaryDirectory() as temporary:
                b = Bench(Path(temporary))
                record = rb.names_path(b.definition)
                b.names()
                b.page("lake.md", "# Lake\n\nStill.\n")
                held, mode, real = record.read_bytes(), record.parent.stat().st_mode, os.replace

                def read_only(source, destination, *arguments, **keywords):
                    record.parent.chmod(0o555)
                    if case == "interrupted":
                        raise KeyboardInterrupt
                    return real(source, destination, *arguments, **keywords)

                cause = rb.WriteFailure if case == "refused" else KeyboardInterrupt
                try:
                    with mock.patch("os.replace", read_only), self.assertRaises(cause) as failure:
                        record_names(b.definition, write=True)
                finally:
                    record.parent.chmod(mode)
                left = [path for path in record.parent.iterdir() if path.name.endswith(".tmp")]
                self.assertEqual(len(left), 1, left)
                self.assertEqual(record.read_bytes(), held)
                if case == "interrupted":
                    self.assertEqual(getattr(failure.exception, "__notes__", []), [
                        "record-names: temporary files left, to remove by hand: "
                        f"{rb._shown(left[0], b.root)} (Permission denied)"])
                    continue
                message = str(failure.exception)
                self.assertTrue(message.startswith(f"record-names: {rb._shown(record, b.root)} not written: "
                                                   "Permission denied; it is as it was; temporary files left, to "
                                                   "remove by hand: "), message)
                self.assertIsInstance(failure.exception.__cause__, PermissionError)
                self.assertEqual(len(failure.exception.listing["temporary_left"]), 1)


# --- rc.20's review: an unreadable names record ---------------------------------------------------

def state_rows(page: Path | None = None) -> list[tuple[str, ...]]:
    """The rows of the design page's Names-record states table, the one source of `RecordStates`."""
    text = (page or DESIGN_PAGE).read_text(encoding="utf-8")
    table = text.split("\n## Names-record states\n", 1)[1].split("\n## ", 1)[0]
    rows = []
    for line in table.splitlines():
        cells = [cell.strip() for cell in line.strip().strip("|").split(" | ")]
        if line.startswith("| ") and len(cells) == 7 and cells[0] not in ("State", "---"):
            rows.append(tuple(cells))
    return rows


STATES = state_rows()
STATE_COLUMNS = ("check-references", "--cited", "record-names", "rebuild", "retarget --write",
                 "an id to withdraw or a name to drop")
LOANS_PAGE = "# Loans\n\n## REQ-LOAN-001 Fees\n\nFees.\n\n## REQ-LOAN-002 Terms\n\nTerms.\n\n## Spare\n\nSpare.\n"
# a command that writes over the record, other than the one that names the loss
WRITES_OVER = re.compile(r"`stdo record-names(?![^`]*--rebuild-without-withdrawn)[^`]*--write[^`]*`")


class Linked(bytes):
    """A names record that is a symlink, outside the Product's root, to a file holding these bytes."""


class NotAFile(bytes):
    """A folder, or a named pipe, at the names record's path: its kind. Equal only to what stands there of
    the same kind (`record_state`), never to a file's bytes."""

    def __eq__(self, other: object) -> bool:
        return type(other) is NotAFile and bytes(self) == bytes(other)

    def __ne__(self, other: object) -> bool:
        return not self == other

    __hash__ = bytes.__hash__


@contextlib.contextmanager
def alarm(seconds: int):
    """A test that waits, as a command that opened a named pipe would, fails after `seconds`."""
    import signal

    def stalled(*_: object) -> None:
        raise AssertionError(f"waited {seconds} s, as on a named pipe")

    previous = signal.signal(signal.SIGALRM, stalled)
    signal.alarm(seconds)
    try:
        yield
    finally:
        signal.alarm(0)
        signal.signal(signal.SIGALRM, previous)


def record_state(record: Path) -> bytes | None:
    """What stands at the names record's path, taken from its status first so a folder or a named pipe is never
    opened: a file's bytes, a symlink's target's among them, `NotAFile` for a folder or a named pipe, None where
    nothing does."""
    try:
        mode = os.stat(record).st_mode
    except FileNotFoundError:
        return None
    if stat.S_ISDIR(mode):
        return NotAFile(b"folder")
    if stat.S_ISFIFO(mode):
        return NotAFile(b"named pipe")
    return record.read_bytes()


def text_lists(data: bytes) -> tuple[list[str], list[str]]:
    """A record's ids and withdrawn ids as its text holds them, line by line, conflict marks or not."""
    text = data.decode("utf-8", "replace")
    lists = []
    for key in ("ids", "withdrawn"):
        section = re.search(rf'^  "{key}": \[\n((?:.*\n)*?)  \]', text, re.M)
        lists.append(sorted(set(re.findall(r'"([^"\n]+)"', section.group(1)))) if section else [])
    return lists[0], lists[1]


def withdrawn_shown(text: str) -> list[str]:
    """The withdrawn ids a record's text shows, read line by line as far as it goes."""
    section = re.search(r'^  "withdrawn": \[\n((?:    "[^"\n]*",?\n)*)', text, re.M)
    return re.findall(r'"([^"\n]*)"', section[1]) if section else []


class RecordStates(unittest.TestCase):
    """rc.20's review: a names record cut short by a refused write was rebuilt by the command the check's
    message named, the withdrawal it held was lost, and the withdrawn id was accepted for another requirement.
    Each command on each state of the names record, as the design page's table states."""

    maxDiff = None

    def product(self, root: Path) -> tuple[Bench, str]:
        """A Product whose names record holds a withdrawn id, REQ-LOAN-002, and a name gone from its page,
        `#spare`, which a link still cites, so the record keeps it; and its text."""
        root.mkdir(parents=True, exist_ok=True)
        b = Bench(root)
        b.page("loans.md", LOANS_PAGE)
        b.page("c.md", "# C\n\nUnder REQ-LOAN-001; see [water](water.md#pond-water).\n\nSee [spare](loans.md#spare).\n")
        b.names()
        b.page("loans.md", "# Loans\n\n## REQ-LOAN-001 Fees\n\nFees.\n")
        result = record_names(b.definition, write=True, drop=["REQ-LOAN-002", f"{REQ}/loans.md#req-loan-002-terms"])
        self.assertEqual(result["refused"], [])
        text = rb.names_path(b.definition).read_text(encoding="utf-8")
        self.assertEqual(json.loads(text)["withdrawn"], ["REQ-LOAN-002"])
        self.assertIn("spare", json.loads(text)["pages"][f"{REQ}/loans.md"])
        return b, text

    def product_to_withdraw(self, root: Path) -> tuple[Bench, str]:
        """The same Product, its record also holding REQ-LOAN-003, whose declaration, a list item, and the
        heading `## Charges` were removed after the record was written, and which nothing cites: the id the
        next write withdraws and the name it drops."""
        b, _ = self.product(root)
        loans = b.root / REQ / "loans.md"
        added = "\n## Charges\n\n- REQ-LOAN-003: rates.\n"
        loans.write_text(loans.read_text(encoding="utf-8") + added, encoding="utf-8")
        self.assertEqual(record_names(b.definition, write=True)["refused"], [])
        loans.write_text(loans.read_text(encoding="utf-8").replace(added, ""), encoding="utf-8")
        text = rb.names_path(b.definition).read_text(encoding="utf-8")
        self.assertIn("REQ-LOAN-003", json.loads(text)["ids"])
        self.assertIn("charges", json.loads(text)["pages"][f"{REQ}/loans.md"])
        return b, text

    def withdrawal(self, base: Path, b: Bench, index: int, data: bytes | None) -> str:
        """What each command does with REQ-LOAN-003 and the name `#charges` on one record of a state."""
        ident, name = "REQ-LOAN-003", f"{REQ}/loans.md#charges"

        def holds(record: dict) -> tuple[bool, bool]:
            """Whether a record holds the id, and the name."""
            return ident in record["ids"], "charges" in record["pages"].get(f"{REQ}/loans.md", [])

        written_definition, written_record = self.fresh(base, b, f"withdraw-write-{index}", data)
        code, output = run_main_as_found("record-names", "--definition", str(written_definition), "--write")
        after = record_state(written_record)
        if data is None:
            written = json.loads(after) if code == 0 and after else {}
            return ("none held, so the first write withdraws and drops none"
                    if written and holds(written) == (False, False) and written.get("withdrawn", []) == []
                    and not re.search(r"^(?:drop|withdraw)", output, re.M) else f"absent: exit {code}: {output}")
        if code == 2:
            definition, record = self.fresh(base, b, f"withdraw-dry-{index}", data)
            dry, said = run_main_as_found("record-names", "--definition", str(definition))
            return ("refused before any id or name is judged; none withdrawn or dropped"
                    if after == data and dry == 2 and record_state(record) == data and ident not in said
                    and name not in said else f"refused: exit {dry}: {said}")
        written = json.loads(after)
        parts = []
        definition, record = self.fresh(base, b, f"withdraw-check-{index}", data)
        reasons = [item["reason"] for item in check_as_found(definition)["invalid"] if item["path"] == record.name]
        reason = reasons[0] if reasons else ""
        parts.append("the check: " + (
            "the record not current, naming `record-names --write` and the line written back" if reason.startswith(
                "the names record is not current") and f"cites, {ident}, and it holds 1 name" in reason
            and f"cites, {name}; `stdo record-names" in reason
            and "--write` withdraws the id and drops the name" in reason and WRITTEN_BACK.search(reason) else
            "invalid, naming record-names to repair it" if "merge" in reason and WRITES_OVER.search(reason) else
            f"{reason or 'valid'}"))
        dry, said = run_main_as_found("record-names", "--definition", str(definition))
        unchanged = record.read_bytes() == data
        parts.append("`record-names` lists the withdrawal and the drop and writes nothing"
                     if dry == 0 and f"withdraw, never declared again: {ident}" in said
                     and f"drop, no longer kept: {name}: {LEFT}" in said and unchanged else
                     "`record-names` lists both kept and writes nothing"
                     if dry == 0 and f"keep, no longer held and reported by the check: {ident}" in said
                     and f"keep, no longer held and reported by the check: {name}" in said and unchanged
                     else f"`record-names` exit {dry}: {said}")
        if code == 0 and ident in written.get("withdrawn", []) and holds(written) == (False, False):
            parts.append("`--write` withdraws the id and drops the name")
        elif code == 0 and holds(written) == (True, True):
            # kept by a merged record's repair: the next write, on the record now readable, withdraws and drops them
            again, more = run_main_as_found("record-names", "--definition", str(written_definition), "--write")
            final = json.loads(written_record.read_bytes())
            parts.append("`--write` repairs the record keeping both, and the next `--write` withdraws the id and "
                         "drops the name" if again == 0 and ident in final.get("withdrawn", [])
                         and holds(final) == (False, False) else f"`--write` kept them, then exit {again}: {more}")
        else:
            parts.append(f"`--write` exit {code}: {output}")
        definition, record = self.fresh(base, b, f"withdraw-retarget-{index}", data)
        root = definition.parent
        (root / REQ / "water.md").rename(root / REQ / "ponds.md")
        before = text_lists(data)
        try:
            retarget(definition, f"{REQ}/water.md", f"{REQ}/ponds.md", write=True)
            moved = text_lists(record.read_bytes())
            kept = '"charges"' in record.read_text(encoding="utf-8")
            parts.append("`retarget` of another page withdraws and drops neither" if moved == before and kept
                         else f"`retarget`: {before} then {moved}, the name {'kept' if kept else 'dropped'}")
        except StdoError as exc:
            parts.append(f"`retarget` refused: {exc}")
        return "; ".join(parts)

    @staticmethod
    def variants(state: str, text: str) -> list[tuple[str, bytes | None, list[str]]]:
        """Each record of the state, with the withdrawn ids each side of it holds."""
        definition = json.loads(text)["definition"]
        if state.startswith("absent"):
            return [("absent", None, [])]
        if state.startswith("readable"):
            # with no withdrawn set, as an earlier manager writes it: the id it withdrew is in neither list, since
            # one in `ids` that no page declares and nothing cites makes the record not current
            bare = json.loads(text)
            del bare["withdrawn"]
            return [("with withdrawn ids", text.encode(), ["REQ-LOAN-002"]),
                    ("none", (json.dumps(bare, indent=2) + "\n").encode(), [])]
        if state.startswith("merged"):
            line = '    "REQ-LOAN-001",\n' if '    "REQ-LOAN-001",\n' in text else '    "REQ-LOAN-001"\n'
            marked = text.replace(line, f"<<<<<<< ours\n{line}=======\n{line.rstrip(',' + chr(10))},\n"
                                        f'    "OPS-777",\n>>>>>>> theirs\n', 1)
            comma = text.replace('"kind": "stdo.reference-names",', '"kind": "stdo.reference-names"', 1)
            return [("with conflict marks", marked.encode(), ["REQ-LOAN-002"]),
                    ("without", comma.encode(), ["REQ-LOAN-002"])]
        if state.startswith("another shape"):
            other = text.replace(json.dumps(definition), json.dumps("other.json"), 1)
            return [("of another kind", b'{"kind": "another-tool", "pages": {}}\n', ["REQ-LOAN-002"]),
                    ("of another definition", other.encode(), ["REQ-LOAN-002"])]
        if state.startswith("a symlink"):
            # what it leads to decides nothing: the record whole, or cut short
            return [("to the record", Linked(text.encode()), ["REQ-LOAN-002"]),
                    ("to a record cut short", Linked(text.encode()[: len(text) // 2]), ["REQ-LOAN-002"])]
        if state.startswith("a folder or a special file"):
            return [("a folder", NotAFile(b"folder"), []), ("a named pipe", NotAFile(b"named pipe"), [])]
        return [("cut at half", text.encode()[: len(text) // 2], ["REQ-LOAN-002"]),
                ("cut at 100 bytes", text.encode()[:100], ["REQ-LOAN-002"]),
                ("not UTF-8", b"\xff\xfe" + text.encode()[2:], ["REQ-LOAN-002"])]

    def fresh(self, base: Path, b: Bench, name: str, data: bytes | None) -> tuple[Path, Path]:
        copy = base / name
        shutil.copytree(b.root, copy)
        definition = copy / b.definition.relative_to(b.root)
        carry_receipts(b.definition, definition)
        record = rb.names_path(definition)
        if data is None:
            record.unlink()
        elif isinstance(data, NotAFile):
            record.unlink()
            record.mkdir() if data == NotAFile(b"folder") else os.mkfifo(record)
        elif isinstance(data, Linked):
            target = base / f"{name}.record.json"
            target.write_bytes(data)
            record.unlink()
            record.symlink_to(target)
        else:
            record.write_bytes(data)
        return definition, record

    def observe(self, state: str) -> dict[str, str]:
        cells: dict[str, list[str]] = {column: [] for column in STATE_COLUMNS}
        with tempfile.TemporaryDirectory() as temporary:
            base = Path(temporary)
            b, text = self.product(base / "source")
            for index, (variant, data, withdrawn) in enumerate(self.variants(state, text)):
                definition, record = self.fresh(base, b, f"check-{index}", data)
                reasons = [item["reason"] for item in check_as_found(definition)["invalid"]
                           if item["path"] == record.name]
                reason = reasons[0] if reasons else ""
                cells["check-references"].append(
                    "reads it" if not reason else
                    "invalid, naming record-names to write it" if reason.startswith("no names record") and WRITES_OVER.search(reason) else
                    "invalid, naming record-names to repair it" if "merge" in reason and WRITES_OVER.search(reason) else
                    "invalid, naming its restore and no command that writes over it"
                    if "git restore" in reason and not WRITES_OVER.search(reason) else
                    "invalid, naming the symlink and no command that writes through it"
                    if rb.NAMES_SYMLINK in reason and "git restore" not in reason and not WRITES_OVER.search(reason)
                    else "invalid, naming what stands there and no command that writes over it"
                    if (rb.NAMES_FOLDER in reason or rb.NAMES_SPECIAL in reason) and "`" not in reason
                    else f"invalid: {reason}")
                try:
                    listing = cited_by(definition, f"{REQ}/water.md")["citations"]
                    cells["--cited"].append("listed" if [item for item in listing if item["path"] == f"{REQ}/c.md"] else "not listed")
                except StdoError:
                    cells["--cited"].append("refused, exit 2")
                runs = []
                for number, extra in enumerate(([], ["--write"], ["--write", "--drop", f"{REQ}/loans.md#spare"],
                                                ["--write", "--restore", "REQ-LOAN-002"])):
                    definition, record = self.fresh(base, b, f"names-{index}-{number}", data)
                    code, output = run_main_as_found("record-names", "--definition", str(definition), *extra)
                    after = record_state(record)
                    if code == 2:
                        whole = after == data
                        runs.append("refused, exit 2, naming its restore and the rebuild; nothing written"
                                    if whole and "git restore" in output and "--rebuild-without-withdrawn" in output
                                    and "not yet committed" in output else
                                    "refused, exit 2, naming the symlink; nothing written"
                                    if whole and rb.NAMES_SYMLINK in output and "git restore" not in output else
                                    "refused, exit 2, naming what stands there; nothing written"
                                    if whole and (rb.NAMES_FOLDER in output or rb.NAMES_SPECIAL in output)
                                    and "`" not in output else f"refused: {output}")
                    elif extra == ["--write"]:
                        kept = json.loads(after).get("withdrawn", [])
                        runs.append("runs; " + ("no withdrawn id known" if state.startswith("absent") and kept == [] else
                                                "every withdrawn id either side kept" if state.startswith("merged")
                                                and set(withdrawn) <= set(kept) else
                                                "every withdrawn id kept" if state.startswith("readable")
                                                and set(withdrawn) <= set(kept) else f"withdrawn {kept}"))
                    else:
                        runs.append(None)
                written = [run for run in runs if run is not None]
                cells["record-names"].append(same(*written))
                definition, record = self.fresh(base, b, f"rebuild-{index}", data)
                code, output = run_main_as_found("record-names", "--definition", str(definition), "--write",
                                                 "--rebuild-without-withdrawn")
                after = record_state(record)
                shown = withdrawn_shown(data.decode("utf-8", "replace")) if data else []
                if code == 2 and after == data:
                    cells["rebuild"].append("refused, exit 2; nothing written")
                elif code == 0 and "forgotten" in output and all(ident in output for ident in shown) \
                        and json.loads(after).get("withdrawn", []) == []:
                    cells["rebuild"].append("written, listing the withdrawn ids its text shows as forgotten, exit 0")
                else:
                    cells["rebuild"].append(f"exit {code}: {output}")
                definition, record = self.fresh(base, b, f"retarget-{index}", data)
                root = definition.parent
                (root / REQ / "water.md").rename(root / REQ / "ponds.md")
                try:
                    result = retarget(definition, f"{REQ}/water.md", f"{REQ}/ponds.md", write=True)
                except StdoError as exc:
                    cells["retarget --write"].append(f"refused: {exc}")
                    continue
                after = record_state(record)
                written = ("the record not written" if data is None and after is None else
                           "the record not changed" if after == data else "the record's entries changed")
                cells["retarget --write"].append(f"{Bench.outcome(result, f'{REQ}/c.md', 3)}, exit {exit_status(result)}; "
                                                 f"{written}")
            b, text = self.product_to_withdraw(base / "to-withdraw")
            for index, (variant, data, withdrawn) in enumerate(self.variants(state, text)):
                cells["an id to withdraw or a name to drop"].append(self.withdrawal(base, b, index, data))
        return {column: same(*values) for column, values in cells.items()}

    def test_each_command_on_each_state(self) -> None:
        self.assertEqual([row[0] for row in STATES], ["absent", "readable, with withdrawn ids or none",
                                                       "merged, with conflict marks or without", "another shape",
                                                       "cut short or not parseable", "a symlink, whatever it leads to",
                                                       "a folder or a special file, such as a named pipe"])
        for state, *expected in STATES:
            with alarm(120):  # a command that opened a named pipe would wait on it
                observed = self.observe(state)
            for column, want in zip(STATE_COLUMNS, expected):
                with self.subTest(state=state, command=column):
                    self.assertEqual(observed[column], want)

    def test_a_folder_or_a_named_pipe_at_the_records_path_names_what_stands_there(self) -> None:
        """The closing review's R2: `_read_names` took a folder or a named pipe at the record's path for no record,
        so the check named `stdo record-names --write`, which then refused: nothing there is a file a record is
        written over. Each is its own state, taken from the path's status: the check is invalid, naming what stands
        there and no command; `record-names` refuses at once in every mode and writes nothing; neither opens it.
        Moved aside, the record is absent, and the check names the command that writes it, which runs."""
        for kind in (b"folder", b"named pipe"):
            with self.subTest(kind=kind), tempfile.TemporaryDirectory() as temporary, alarm(60):
                b = Bench(Path(temporary))
                b.names()
                record = rb.names_path(b.definition)
                record.unlink()
                record.mkdir() if kind == b"folder" else os.mkfifo(record)
                code, text = run_main_as_found("check-references", "--definition", str(b.definition), "--json")
                reasons = [item["reason"] for item in json.loads(text)["invalid"] if item["path"] == record.name]
                self.assertEqual((code, len(reasons)), (2, 1), text)
                self.assertNotIn("`", reasons[0])  # it names no command, so none that refuses
                self.assertIn(rb.NAMES_FOLDER if kind == b"folder" else rb.NAMES_SPECIAL, reasons[0])
                for extra in ([], ["--write"], ["--write", "--drop", f"{REQ}/a.md"],
                              ["--write", "--rebuild-without-withdrawn"]):
                    code, output = run_main_as_found("record-names", "--definition", str(b.definition), *extra)
                    self.assertEqual(code, 2, output)
                    self.assertIn(rb._misplaced_record(rb.definition_surfaces(b.definition),
                                                       rb.NAMES_FOLDER if kind == b"folder" else rb.NAMES_SPECIAL),
                                  output)
                    self.assertEqual(record_state(record), NotAFile(kind))
                record.rmdir() if kind == b"folder" else record.unlink()
                code, text = run_main_as_found("check-references", "--definition", str(b.definition), "--json")
                reasons = [item["reason"] for item in json.loads(text)["invalid"] if item["path"] == record.name]
                self.assertEqual(code, 2, text)
                self.assertTrue(reasons[0].startswith("no names record") and WRITES_OVER.search(reasons[0]), reasons)
                code, output = run_main_as_found("record-names", "--definition", str(b.definition), "--write")
                self.assertEqual(code, 0, output)
                self.assertTrue(record.is_file())
                code, text = run_main_as_found("check-references", "--definition", str(b.definition))
                self.assertEqual(code, 0, text)

    def test_the_preimage_is_the_one_read_of_the_record(self) -> None:
        """The review of 14 Dec (replay `absent`, `binary`): `record-names` found the record absent, or read it as no
        text, and then read it again to decide what its write compared with; a record another hand wrote in between,
        holding the withdrawn id REQ-OLD-001, was written over and the withdrawal lost. The record's state and the
        bytes the write compares with are the one read's, a byte order mark and bytes that are no text included, so
        a record written, replaced or removed after it only stops the write, and is kept as that hand left it."""
        for case in ("absent", "a NUL byte", "not UTF-8", "with a byte order mark", "readable, then removed"):
            with self.subTest(case=case), tempfile.TemporaryDirectory() as temporary:
                b = Bench(Path(temporary))
                record = rb.names_path(b.definition)
                b.names()
                b.page("lake.md", "# Lake\n\nStill.\n")  # a name the record lacks, so the command writes it
                document = json.loads(record.read_bytes())
                document["withdrawn"] = ["REQ-OLD-001"]
                replacement = (json.dumps(document, indent=2) + "\n").encode()
                first = {"absent": None, "a NUL byte": b"\x00" + replacement, "not UTF-8": b"\xff",
                         "with a byte order mark": b"\xef\xbb\xbf" + record.read_bytes(),
                         "readable, then removed": record.read_bytes()}[case]
                if first is None:
                    record.unlink()
                else:
                    record.write_bytes(first)
                real, acted = rb._read_names, []

                def another_hand(bound):
                    found = real(bound)
                    # another hand writes, replaces or removes the record after the command's one read of it
                    if not acted:
                        acted.append(True)
                        if case == "readable, then removed":
                            record.unlink()
                        else:
                            record.write_bytes(replacement)
                    return found

                with mock.patch.object(rb, "_read_names", another_hand), self.assertRaises(rb.WriteFailure) as failure:
                    record_names(b.definition, write=True, rebuild=case in ("a NUL byte", "not UTF-8"))
                self.assertIn("other hand", str(failure.exception))
                if case == "readable, then removed":
                    self.assertFalse(os.path.lexists(record))
                else:
                    self.assertEqual(record.read_bytes(), replacement)
                    self.assertEqual(json.loads(record.read_bytes())["withdrawn"], ["REQ-OLD-001"])

    def test_a_record_cut_at_any_byte_is_never_read_as_merged(self) -> None:
        """A record cut short at any byte is read as cut short, never as a merge read line by line, which would
        drop every name after the cut; and `record-names --write` writes over none of them."""
        with tempfile.TemporaryDirectory() as temporary:
            base = Path(temporary)
            b, text = self.product(base / "source")
            record = rb.names_path(b.definition)
            data = text.encode()
            bound = rb.definition_surfaces(b.definition)
            merged = []
            for cut in range(1, len(data) - 1):
                record.write_bytes(data[:cut])
                read = rb._read_names(bound)
                if read.merged or not read.problem:
                    merged.append(cut)
            self.assertEqual(merged, [])
            for cut in sorted({100, 1024 % len(data)} | set(range(7, len(data) - 1, 97))):
                definition, record = self.fresh(base, b, f"cut-{cut}", data[:cut])
                code, output = run_main_as_found("record-names", "--definition", str(definition), "--write")
                self.assertEqual((code, record.read_bytes()), (2, data[:cut]), output)

    def test_the_reviewers_cut_record_is_restored_by_the_printed_command(self) -> None:
        """The reviewer's case: a withdrawal, then the record cut short. `record-names --write` refuses and names
        the restore; run as printed, from the Product's root in a repository whose root is above it, the
        restore brings back the committed record, and the withdrawn id declared again is reported."""
        with tempfile.TemporaryDirectory() as temporary:
            repository = Path(temporary)
            b, text = self.product(repository / "work")
            run_git(repository, "init", "-q")
            run_git(repository, "config", "user.name", "Test")
            run_git(repository, "config", "user.email", "test@example.invalid")
            run_git(repository, "add", "-A")
            run_git(repository, "commit", "-qm", "the withdrawal committed")
            record = rb.names_path(b.definition)
            record.write_bytes(text.encode()[:100])
            code, output = run_main_as_found("record-names", "--definition", str(b.definition), "--write")
            self.assertEqual(code, 2, output)
            self.assertEqual(record.read_bytes(), text.encode()[:100])
            restore = re.search(r"`(git restore --source=<commit> -- [^`]+)`", output)
            self.assertIsNotNone(restore, output)
            self.assertIn("from the Product's root", output)
            self.assertIn("a withdrawal not yet committed is not recovered", output)
            words = shlex.split(restore[1].replace("<commit>", "HEAD"))
            done = subprocess.run(words, cwd=b.root, capture_output=True, text=True)
            self.assertEqual(done.returncode, 0, done.stderr)
            self.assertEqual(record.read_text(encoding="utf-8"), text)
            b.page("loans.md", "# Loans\n\n## REQ-LOAN-001 Fees\n\nFees.\n\n## REQ-LOAN-002 Penalties\n\nA penalty.\n")
            found = [(item["kind"], item["text"]) for item in check_as_found(b.definition)["breaches"]]
            self.assertIn(("double-declaration", "REQ-LOAN-002"), found)
            # the rebuild that names the loss: the withdrawal is forgotten, as it says
            record.write_bytes(text.encode()[:100])
            code, output = run_main_as_found("record-names", "--definition", str(b.definition), "--write",
                                             "--rebuild-without-withdrawn")
            self.assertEqual(code, 0, output)
            self.assertIn("forgotten", output)
            self.assertEqual(json.loads(record.read_text(encoding="utf-8")).get("withdrawn", []), [])


class ThroughASymlink(unittest.TestCase):
    """The check lists a citation whose path runs through a symlink below the Product's root as not resolved, since no
    reader follows it. `retarget` listed such a citation of the moved page as a mention, "a form the check does not
    read", and the check's message for the gone page named it so; and it passed a moved page's own link through a
    symlink over in silence. Each is listed under the rule `symlink`, with the check's reason, and not changed, and
    neither finder takes it for a mention. Such a citation cites no page for the names record, as for `--cited`, so the
    old page leaves the record where nothing else names it: the design page's stated limit."""

    def test_a_citation_of_the_moved_page_through_a_symlink(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.page("fees.md", "# Fees\n\n## Night fees\n\nAt night.\n")
            b.page("c.md", "# C\n\nSee [the fees](fees.md) and [night](fees.md#night-fees).\n")
            b.names()
            fees = b.root / REQ / "fees.md"
            fees.rename(fees.with_name("charges.md"))
            fees.symlink_to("charges.md")
            report = check_as_found(b.definition, store=b.store)
            self.assertEqual(sorted((item["text"], item["reason"]) for item in report["citations_unresolved"]
                                    if item["reason"] == rb.SYMLINK_NOT_FOLLOWED),
                             [("fees.md", rb.SYMLINK_NOT_FOLLOWED), ("fees.md#night-fees", rb.SYMLINK_NOT_FOLLOWED)])
            # the gone page's message names no mention: the citations are the check's own, listed as not resolved
            gone = [item for item in report["breaches"] if item["text"] == f"{REQ}/fees.md"]
            self.assertEqual(len(gone), 1, report["breaches"])
            self.assertNotIn("a form the check does not read", gone[0]["instead"])
            self.assertNotIn(f"{REQ}/c.md:3", gone[0]["instead"])
            before = every_file(b.root)
            for written in (False, True):
                result = retarget(b.definition, f"{REQ}/fees.md", f"{REQ}/charges.md", write=written, store=b.store)
                self.assertEqual(
                    [(item["path"], item["line"], item["text"], item["rule"], item["reason"]) for item in result["not_changed"]],
                    [(f"{REQ}/c.md", 3, "fees.md", "symlink", rb.SYMLINK_NOT_FOLLOWED),
                     (f"{REQ}/c.md", 3, "fees.md#night-fees", "symlink", rb.SYMLINK_NOT_FOLLOWED)])
                self.assertEqual((result["changes"], result["kept"], rt.exit_status(result)), ([], [], 1))
                # the stated limit: the old page leaves the names record, the move's names recorded
                self.assertEqual(result["names_record"].get("dropped" if written else "would_drop"), [f"{REQ}/fees.md"])
            after = every_file(b.root)
            self.assertEqual(after.pop(f"{REQ}/c.md"), before.pop(f"{REQ}/c.md"))
            self.assertNotIn(f'"{REQ}/fees.md"', after[rb.names_path(b.definition).relative_to(b.root).as_posix()].decode())

    def test_a_moved_pages_own_link_through_a_symlink(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.page("t.md", "# T\n\nT.\n", folder=f"{REQ}/a/sub")
            b.page("x.md", "# X\n\nSee [t](sub/t.md).\n", folder=f"{REQ}/a")
            b.page("c1.md", "# C1\n\nSee [x](a/x.md).\n")
            b.names()
            (b.root / REQ / "c/d").mkdir(parents=True)
            (b.root / REQ / "a/x.md").rename(b.root / REQ / "c/d/x.md")
            (b.root / REQ / "c/d/sub").symlink_to("../../a/sub")
            result = retarget(b.definition, f"{REQ}/a/x.md", f"{REQ}/c/d/x.md", store=b.store)
            self.assertEqual([(item["path"], item["line"], item["to"]) for item in result["changes"]],
                             [(f"{REQ}/c1.md", 3, "c/d/x.md")])
            self.assertEqual(
                [(item["path"], item["line"], item["text"], item["rule"], item["reason"]) for item in result["not_changed"]],
                [(f"{REQ}/c/d/x.md", 3, "sub/t.md", "symlink", rb.SYMLINK_NOT_FOLLOWED)])
            self.assertEqual(rt.exit_status(result), 1)


def _outside(temporary: str, name: str, files: dict[str, str]) -> Path:
    """A folder beside the Product, outside its root, holding `files`: what a symlink below the root leads to."""
    place = Path(temporary) / name
    place.mkdir()
    for relative, text in files.items():
        write(place / relative, text)
    return place


class NoSymlinkDecides(unittest.TestCase):
    """T-013's item: no symlink below a Product's root decides what a reference command reports or writes. Each read
    below is run on two Products that differ only in what a symlink leads to, the file there or none; before the
    repair each pair gave two outcomes, after it one: the symlink is not read, and is listed with that reason where
    it is named."""

    def pair(self, build: object) -> list[object]:
        """`build(temporary, place)` on a symlink target that holds its files and on one that holds none."""
        found = []
        for holds in (True, False):
            with tempfile.TemporaryDirectory() as temporary:
                found.append(build(temporary, holds))
        return found

    def test_exists_lists_no_folder_that_is_a_symlink(self) -> None:
        def build(temporary: str, holds: bool) -> tuple[bool, bool]:
            root = Path(temporary) / "product"
            root.mkdir()
            place = _outside(temporary, "place", {"x.md": "# X\n"} if holds else {})
            (root / "sym").symlink_to(place)
            return rb._exists(root / "sym" / "x.md", root), rb._exists(root / "sym", root)
        self.assertEqual(self.pair(build), [(False, True), (False, True)])

    def test_as_named_names_no_path_through_a_symlink(self) -> None:
        def build(temporary: str, holds: bool) -> Path | None:
            root = Path(temporary) / "product"
            root.mkdir()
            (root / "sym").symlink_to(_outside(temporary, "place", {"x.md": "# X\n"} if holds else {}))
            return rb._as_named(root / "sym" / "x.md", root)
        self.assertEqual(self.pair(build), [None, None])

    def test_the_names_record_through_a_symlink_is_not_read(self) -> None:
        for stale in (False, True):
            with self.subTest(stale=stale), tempfile.TemporaryDirectory() as temporary:
                b = Bench(Path(temporary))
                b.page("c.md", "# C\n\n## Fees\n\nText.\n")
                b.names()
                record = rb.names_path(b.definition)
                target = Path(temporary) / "record.json"
                shutil.copyfile(record, target)
                if stale:
                    b.page("c.md", "# C\n\n## Fees\n\nText.\n\n## Costs\n\nMore.\n")
                record.unlink()
                record.symlink_to(target)
                reason = rb._linked_record(rb.definition_surfaces(b.definition))
                self.assertIn("is not read: it is a symlink, which no reader follows", reason)
                report = check_as_found(b.definition, store=b.store)
                self.assertEqual([(item["path"], item["reason"]) for item in report["invalid"]], [(record.name, reason)])
                before, held = every_file(b.root), target.read_bytes()
                for extra in ([], ["--write"], ["--write", "--rebuild-without-withdrawn"]):
                    code, output = run_main_as_found("record-names", "--definition", str(b.definition), *extra)
                    self.assertEqual(code, 2, output)
                    self.assertIn(f"record-names: {reason}; nothing written", output)
                self.assertEqual((every_file(b.root), target.read_bytes()), (before, held))

    def test_a_standards_member_that_is_a_symlink_is_the_member_by_its_name(self) -> None:
        release = ('# Release\n\n## REQ-LOAN-009 Naming\n<a id="terms"></a>\n\nThe rule.\n\n## Terms\n\nText.\n')
        design = "build_tenants/main/design"

        def build(temporary: str, holds: bool) -> list[object]:
            b = Bench(Path(temporary))
            b.page("SPEC_METHOD.md", "# Spec Method\n\n## Reference binding\n\nThe rule.\n", folder=f"{design}/standards")
            b.page("notes.md", "# Notes\n\nAs RELEASE, Naming requires.\n\nUnder REQ-LOAN-009 the fees.\n", folder=design)
            place = _outside(temporary, "place", {"RELEASE.md": release} if holds else {})
            (b.root / design / "standards/RELEASE.md").symlink_to(place / "RELEASE.md")
            b.names()
            report = check_as_found(b.definition, store=b.store)
            found: list[object] = [sorted((item["path"], item["line"], item["reason"])
                                          for item in report["citations_unresolved"])]
            for target in ("RELEASE", "RELEASE#req-loan-009-naming", "RELEASE#other"):
                try:
                    listing = cited_by(b.definition, target, store=b.store)
                    found.append((target, listing["count"], listing["invalid"]))
                except StdoError as exc:
                    found.append((target, str(exc)))
            return found
        holds, dangles = self.pair(build)
        self.assertEqual(holds, dangles)
        self.assertEqual(holds, [
            [(f"{design}/notes.md", 3, rb.SYMLINK_NOT_FOLLOWED)],
            ("RELEASE", 1, []), ("RELEASE#req-loan-009-naming", 0, []), ("RELEASE#other", 0, [])])

    def test_a_specification_folder_or_definition_that_is_a_symlink_tells_no_tree(self) -> None:
        for kind in ("specification", "stdo_x.json"):
            with self.subTest(kind=kind), tempfile.TemporaryDirectory() as temporary:
                b = Bench(Path(temporary))
                b.page("a.md", "# A\n\n- REQ-ONE-001: one.\n")
                b.page("b.md", "# B\n\n- REQ-ONE-001: again.\n", folder=f"{REQ}/sub")
                place = _outside(temporary, "place", {"specification/README.md": "# S\n", "stdo_x.json": "{}\n"})
                (b.root / REQ / "sub" / kind).symlink_to(place / kind)
                b.names()
                report = check_as_found(b.definition, store=b.store)
                self.assertEqual([(item["path"], item["kind"]) for item in report["breaches"]],
                                 [(f"{REQ}/sub/b.md", "double-declaration")])

    def test_retarget_refuses_a_new_place_through_a_symlink(self) -> None:
        def build(temporary: str, holds: bool) -> list[str]:
            b = Bench(Path(temporary))
            b.page("c.md", "# C\n\nSee [data](old.csv) and [old](old.md).\n")
            place = _outside(temporary, "place", {"data.csv": "a\n", "new.md": "# New\n"} if holds else {})
            (b.root / REQ / "sym").symlink_to(place)
            before, said = every_file(b.root), []
            for old, new in (("old.csv", "sym/data.csv"), ("old.md", "sym/new.md")):
                with self.assertRaises(StdoError) as raised:
                    retarget(b.definition, f"{REQ}/{old}", f"{REQ}/{new}", write=True, store=b.store)
                said.append(str(raised.exception))
            self.assertEqual(every_file(b.root), before)
            return said
        holds, lacks = self.pair(build)
        self.assertEqual(holds, lacks)
        self.assertEqual(holds, [f"retarget: the new place {REQ}/{new}: {rb.SYMLINK_NOT_FOLLOWED}, so the check would not "
                                 "read the text there; move the text to a place that runs through no symlink, then "
                                 "retarget its citers" for new in ("sym/data.csv", "sym/new.md")])

    def test_a_declared_page_or_new_place_through_a_symlink_is_no_declared_move(self) -> None:
        def build(temporary: str, holds: bool) -> list[str]:
            b = Bench(Path(temporary))
            place = _outside(temporary, "place", {"INTENT.md": "# Intent\n\nWhy.\n"} if holds else {})
            said = []
            # the new place below a symlink: refused as a new place, never declared
            (b.root / "specification/INTENT.md").unlink()
            (b.root / "specification/sym").symlink_to(place)
            with self.assertRaises(StdoError) as raised:
                retarget(b.definition, "specification/INTENT.md", "specification/sym/INTENT.md", write=True)
            said.append(str(raised.exception))
            # the declared page below a symlink: the check cannot read it, so no move is planned
            document = json.loads(b.definition.read_text())
            document["what"]["intent"] = "./specification/sym/INTENT.md"
            write(b.definition, json.dumps(document, indent=2) + "\n")
            write(b.root / "specification/INTENT2.md", "# Intent\n\nWhy.\n")
            with self.assertRaises(StdoError) as raised:
                retarget(b.definition, "specification/sym/INTENT.md", "specification/INTENT2.md", write=True)
            said.append(str(raised.exception))
            return said
        holds, lacks = self.pair(build)
        self.assertEqual(holds, lacks)
        self.assertIn(f"the new place specification/sym/INTENT.md: {rb.SYMLINK_NOT_FOLLOWED}", holds[0])
        self.assertIn("the check cannot read every page", holds[1])
        self.assertIn("specification/sym: symlink", holds[1])

    def test_an_old_place_through_a_symlink_is_not_there(self) -> None:
        def build(temporary: str, holds: bool) -> list[object]:
            b = Bench(Path(temporary))
            b.page("c.md", "# C\n\nSee [data](old.csv) and [old](old.md).\n\nThe page old.md held it.\n")
            b.page("new.md", "# New\n\nText.\n")
            b.file(f"{REQ}/new.csv")
            place = _outside(temporary, "place", {"old.csv": "a\n", "old.md": "# Old\n\nText.\n"} if holds else {})
            for name in ("old.csv", "old.md"):
                (b.root / REQ / name).symlink_to(place / name)
            found = []
            for old, new in (("old.csv", "new.csv"), ("old.md", "new.md")):
                result = retarget(b.definition, f"{REQ}/{old}", f"{REQ}/{new}", store=b.store)
                found.append(([(item["line"], item["text"], item["rule"]) for item in result["not_changed"]],
                              result["changes"], exit_status(result)))
            return found
        holds, lacks = self.pair(build)
        self.assertEqual(holds, lacks)
        self.assertEqual(holds, [([(3, "old.csv", "symlink")], [], 1),
                                 ([(3, "old.md", "symlink"), (5, "old.md", "symlink")], [], 1)])

    def test_a_moved_sections_old_page_through_a_symlink_holds_no_name(self) -> None:
        page = "# Old\n\n## Fees\n\nText.\n\n### Rates\n\nMore.\n"

        def build(temporary: str, holds: bool) -> list[tuple[int, str, str]]:
            b = Bench(Path(temporary))
            b.page("old.md", page, folder=f"{REQ}/sym")
            b.page("c.md", "# C\n\nSee [fees](sym/old.md#fees) and [rates](sym/old.md#rates).\n")
            b.names()
            shutil.rmtree(b.root / REQ / "sym")
            (b.root / REQ / "sym").symlink_to(_outside(temporary, "place", {"old.md": page} if holds else {}))
            b.page("new.md", page.replace("# Old", "# New"))
            result = retarget(b.definition, f"{REQ}/sym/old.md#fees", f"{REQ}/new.md#fees", store=b.store)
            return [(item["line"], item["text"], item["rule"]) for item in result["not_changed"]]
        holds, lacks = self.pair(build)
        self.assertEqual(holds, lacks)
        self.assertEqual(holds, [(3, "sym/old.md#fees", "symlink"), (3, "sym/old.md#rates", "symlink")])

    def test_a_moved_pages_own_link_through_a_symlink_from_the_old_place(self) -> None:
        def build(temporary: str, holds: bool) -> tuple[list[object], bytes]:
            b = Bench(Path(temporary))
            b.page("new.md", "# New\n\nSee [x](sym/x.csv).\n", folder=f"{REQ}/sub")
            b.file(f"{REQ}/sub/sym/x.csv")
            b.page("c.md", "# C\n\nSee [old](old.md).\n")
            (b.root / REQ / "sym").symlink_to(_outside(temporary, "place", {"x.csv": "a\n"} if holds else {}))
            result = retarget(b.definition, f"{REQ}/old.md", f"{REQ}/sub/new.md", write=True, store=b.store)
            return ([(item["path"], item["line"], item["rule"]) for item in result["not_changed"]] + result["kept"],
                    (b.root / REQ / "sub/new.md").read_bytes())
        holds, lacks = self.pair(build)
        self.assertEqual(holds, lacks)
        self.assertEqual(holds, ([(f"{REQ}/sub/new.md", 3, "symlink")], b"# New\n\nSee [x](sym/x.csv).\n"))

    def test_cited_of_a_path_through_a_symlink_names_the_symlink(self) -> None:
        def build(temporary: str, holds: bool) -> list[str]:
            b = Bench(Path(temporary))
            b.page("c.md", "# C\n\nText.\n")
            place = _outside(temporary, "place", {"data": "a\n", "x.md": "# X\n"} if holds else {})
            (b.root / REQ / "sym").symlink_to(place)
            (b.root / REQ / "x.md").symlink_to(place / "x.md")
            said = []
            for target in (f"{REQ}/sym/data", f"{REQ}/x.md"):
                with self.assertRaises(StdoError) as raised:
                    cited_by(b.definition, target)
                said.append(str(raised.exception))
            # a citation the check reads that names it from the root, a dead one, is listed instead
            b.page("r.md", f"# R\n\nSee [x](/{REQ}/x.md).\n")
            listing = cited_by(b.definition, f"{REQ}/x.md")
            said.append([(item["path"], item["line"], item["text"]) for item in listing["citations"]])
            return said
        holds, lacks = self.pair(build)
        self.assertEqual(holds, lacks)
        self.assertEqual(holds, [f"--cited {path}: {path}: {rb.SYMLINK_NOT_FOLLOWED}, and no citation the check reads "
                                 f"names {path} from the Product's root" for path in (f"{REQ}/sym/data", f"{REQ}/x.md")]
                         + [[(f"{REQ}/r.md", 3, f"/{REQ}/x.md")]])

    def test_a_numbered_looking_fragment_through_a_symlink_is_judged_by_its_form(self) -> None:
        def build(temporary: str, holds: bool) -> list[tuple[str, int, str]]:
            b = Bench(Path(temporary))
            b.page("c.md", "# C\n\nSee [printing](sym/p.md#3-d-printing).\n")
            (b.root / REQ / "sym").symlink_to(
                _outside(temporary, "place", {"p.md": "# P\n\n## 3-D Printing\n\nText.\n"} if holds else {}))
            b.names()
            report = check_as_found(b.definition, store=b.store)
            return [(item["path"], item["line"], item["kind"]) for item in report["breaches"]]
        holds, lacks = self.pair(build)
        self.assertEqual(holds, lacks)
        self.assertEqual(holds, [(f"{REQ}/c.md", 3, "numbered-anchor")])

    def test_a_numbered_anchor_into_a_standard_through_a_symlink_is_advised_as_one_not_held(self) -> None:
        from test_reference_binding import BASIS_STANDARDS, lawful_templates, new_project

        def build(temporary: str, holds: bool) -> list[tuple[str, int, str, str]]:
            project, definition, store = new_project(Path(temporary), lawful_templates(), BASIS_STANDARDS)
            write(project / REQ / "README.md", "# Requirements\n\nSee [scope](sym/SPEC_METHOD.md#3-scope).\n")
            (project / REQ / "sym").symlink_to(
                _outside(temporary, "place", {"SPEC_METHOD.md": "# Spec\n\n## 3. Scope\n"} if holds else {}))
            report = check_as_found(definition, store=store)
            return [(item["path"], item["line"], item["kind"], item["instead"]) for item in report["breaches"]]
        holds, lacks = self.pair(build)
        self.assertEqual(holds, lacks)
        self.assertEqual(holds, [(f"{REQ}/README.md", 3, "numbered-anchor", (
            "cite the standard in plain words, SPEC_METHOD, <heading words>: the link names SPEC_METHOD.md, a "
            "standard of the method, from a place the Product does not hold"))])

    def test_a_declared_place_through_a_symlink_is_not_followed(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            # a declared design surface that is a symlink to a folder inside the root: invalid, and not walked
            b.page("notes.md", "# Notes\n\n## Fees\n\nSee [gone](gone.md).\n", folder="elsewhere")
            shutil.rmtree(b.root / "build_tenants/main/design")
            (b.root / "build_tenants/main/design").symlink_to("../../elsewhere")
            b.names()
            report = check_as_found(b.definition, store=b.store)
            self.assertIn(("build_tenants/main/design", "symlink"),
                          [(item["path"], item["reason"]) for item in report["invalid"]])
            self.assertEqual(report["breaches"], [])
            self.assertNotIn("elsewhere/notes.md", rb.names_path(b.definition).read_text())
            # a record root declared through a symlink exempts nothing
            b.page("notes.md", "# Notes\n\nSee [gone](gone.md).\n", folder=f"{REQ}/real")
            (b.root / REQ / "sym").symlink_to("real")
            document = json.loads(b.definition.read_text())
            document["ticketing"]["tickets"] = {"root": f"./{REQ}/sym"}
            write(b.definition, json.dumps(document, indent=2) + "\n")
            bound = rb.definition_surfaces(b.definition)
            self.assertIn(b.root.resolve() / REQ / "sym", bound.records)
            b.names()
            report = check_as_found(b.definition, store=b.store)
            self.assertIn((f"{REQ}/real/notes.md", "dead-citation"),
                          [(item["path"], item["kind"]) for item in report["breaches"]])
        with tempfile.TemporaryDirectory() as temporary:
            # a check fixture declared through a symlink exempts nothing either
            b = Bench(Path(temporary))
            design = "build_tenants/main/design"
            b.page("notes.md", "# Notes\n\nSee [gone](gone.md).\n", folder=f"{design}/fixreal")
            (b.root / design / "fixlink").symlink_to("fixreal")
            document = json.loads(b.definition.read_text())
            document["how"]["build_tenants"][0]["fixtures"] = [f"./{design}/fixlink/"]
            write(b.definition, json.dumps(document, indent=2) + "\n")
            b.names()
            report = check_as_found(b.definition, store=b.store)
            self.assertIn((f"{design}/fixreal/notes.md", "dead-citation"),
                          [(item["path"], item["kind"]) for item in report["breaches"]])
            self.assertIn({"path": f"{design}/fixlink", "reason": "symlink"}, report["not_read"])

    def test_a_composed_definition_through_a_symlink_is_not_followed(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            write(b.root / "other/stdo_y.json", "{}\n")
            (b.root / "sub").mkdir()
            (b.root / "sub/stdo_x.json").symlink_to("../other/stdo_y.json")
            document = json.loads(b.definition.read_text())
            document["composition"] = [{"product_definition": "./sub/stdo_x.json"}]
            write(b.definition, json.dumps(document, indent=2) + "\n")
            definitions = rb.definition_surfaces(b.definition).definitions
            self.assertIn(b.root.resolve() / "sub/stdo_x.json", definitions)
            self.assertNotIn(b.root.resolve() / "other/stdo_y.json", definitions)

    def test_a_named_path_through_a_symlink_is_not_followed(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.page("notes.md", "# Notes\n\nSee [gone](gone.md).\n", folder=f"{REQ}/real")
            (b.root / REQ / "sym").symlink_to("real")
            b.names()
            # the path as given, under the temporary folder, which may itself lie through a symlink above the root
            report = check_as_found(b.definition, [b.root / REQ / "sym"], store=b.store)
            self.assertEqual(([(item["path"], item["reason"]) for item in report["invalid"]], report["breaches"]),
                             ([(f"{REQ}/sym", "symlink")], []))
            with self.assertRaises(StdoError) as raised:
                cited_by(b.definition, f"{REQ}/real/notes.md", paths=[b.root / REQ / "sym"])
            self.assertIn(rb.SYMLINK_NOT_FOLLOWED, str(raised.exception))
            # a path that runs through none is read as before
            report = check_as_found(b.definition, [b.root / REQ / "real"], store=b.store)
            self.assertEqual([(item["path"], item["kind"]) for item in report["breaches"]],
                             [(f"{REQ}/real/notes.md", "dead-citation")])

    def test_without_the_root_no_page_is_the_methods_package_manifest(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            write(root / "standards/SPEC_METHOD.md", "# Spec Method\n")
            page = root / "plugins/p/.claude-plugin/plugin.json"
            text = json.dumps({"name": "p", "version": "1.0.0"}) + "\n"
            # the method's release, the basis's version, is a breach in a binding place but the method's own manifest
            held = frozenset({"1.0.0", "v1.0.0"})
            found = [(item.kind, item.text) for item in rb.scan_page(text, page=page, place="binding-place",
                                                                     basis_values=held)]
            self.assertEqual(found, [("release-version", "1.0.0")])
            self.assertEqual(rb.scan_page(text, page=page, place="binding-place", basis_values=held, root=root), [])


# --- T-013: a re-base needs its origin shown --------------------------------------------------------------------

def tree(b: Bench) -> dict[str, bytes]:
    """Every file of the Product, by its path from the root, with its bytes: the pages, the names record and the
    definition alike."""
    return {path.relative_to(b.root).as_posix(): path.read_bytes()
            for path in sorted(b.root.rglob("*")) if path.is_file()}


# a `retarget` line a hold prints, in backticks
HELD_LINE = re.compile(r"`(stdo retarget [^`]*)`")


def as_dry(message: str, written: bool) -> str:
    """A hold's message as the dry run gives it. The hold prints the caller's own line (T-013 CR-4), so a write's
    message differs from the dry run's only by `--write` in each `retarget` line it prints: in every such line of a
    write, and in none of a dry run's, which is asserted here, so that the dry run and the write stay alike in all
    else."""
    lines = HELD_LINE.findall(message)
    assert lines, message
    assert all(("--write" in line.split(" ")) == written for line in lines), (written, lines)
    return HELD_LINE.sub(lambda line: "`" + " ".join(word for word in line[1].split(" ") if word != "--write") + "`",
                         message)


def made(folder: Path) -> Path:
    """A new folder, for a second Product in one temporary folder."""
    folder.mkdir()
    return folder


def legacy(b: Bench) -> None:
    """The names record as an earlier manager writes it: the same names, and no own-link witness."""
    record = record_values(b)
    write(rb.names_path(b.definition), rb._names_document(b.definition.name, record.pages, record.ids, record.basis,
                                                          record.withdrawn))


# the moved page: two units holding a relative link, one to a page beside it and one to its parent folder's page
X_PAGE = "# X\n\nSee [the terms](terms.md).\n\n## Part\n\nSee [the notes](../notes.md).\n"
# the same page as a completed move from a/x.md to c/d/x.md leaves it
X_DONE = "# X\n\nSee [the terms](../../a/terms.md).\n\n## Part\n\nSee [the notes](../../notes.md).\n"
OLD_X, NEW_X = f"{REQ}/a/x.md", f"{REQ}/c/d/x.md"


class SafeMoves(unittest.TestCase):
    """T-013, package 1: `retarget OLD NEW` took its two arguments for proof that the moved text's own links stand
    as written at OLD; they name a routing, not a history. A completed move run again and a first move whose text
    was written at OLD as the completed move left it are byte-equal in every input and need opposite outcomes, so
    35 of 158 histories got a worse write. The names record's own-link witness, written by `record-names --write`
    while the text stands at OLD, decides; for any origin but `first` the run holds, exit 2, a dry run alike, and
    writes nothing."""

    maxDiff = None

    def product(self, root: Path, record: bool = True) -> Bench:
        """x.md in a/ with its own links, a page citing it, the names record written before the move, and the
        hand move to c/d/."""
        b = Bench(root)
        b.page("terms.md", "# Terms\n\nTerms.\n", folder=f"{REQ}/a")
        b.page("notes.md", "# Notes\n\nNotes.\n")
        b.page("x.md", X_PAGE, folder=f"{REQ}/a")
        b.page("c1.md", "# C1\n\nSee [x](a/x.md#part).\n")
        if record:
            b.names()
        b.move(OLD_X, NEW_X)
        return b

    def held(self, b: Bench, old: str, new: str | None, origin: str) -> dict:
        """The run holds, its dry run and its write alike, with `origin`, and writes nothing: every file of the
        Product, the names record and each citer among them, byte-equal. The listing, which both give alike."""
        before = tree(b)
        listings = []
        for written in (False, True):
            with self.assertRaises(StdoError) as raised:
                retarget(b.definition, old, new, write=written, store=b.store)
            self.assertIsInstance(raised.exception, rt._Held, str(raised.exception))
            self.assertEqual(raised.exception.listing["hold"], origin, str(raised.exception))
            self.assertEqual(tree(b), before)
            listings.append((as_dry(str(raised.exception), written), raised.exception.listing))
        self.assertEqual(listings[0], listings[1])
        message, listing = listings[0]
        self.assertTrue(message.startswith("retarget: held: "), message)
        self.assertIn("nothing is written", message)
        self.assertEqual(set(re.findall(r"[a-z_]+", json.dumps(listing) + message)) & set(CORE_VALUES), set())
        return listing

    def test_a_first_move_from_a_record_written_before_it_rebases_and_witnesses_the_new_place(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = self.product(Path(temporary))
            before = record_values(b)
            dry = retarget(b.definition, OLD_X, NEW_X, store=b.store)
            done = retarget(b.definition, OLD_X, NEW_X, write=True, store=b.store)
            self.assertEqual({key: dry[key] for key in ("changes", "not_changed", "kept")},
                             {key: done[key] for key in ("changes", "not_changed", "kept")})
            self.assertEqual(exit_status(done), 0, rt.render(done))
            self.assertEqual((b.root / NEW_X).read_text(encoding="utf-8"), X_DONE)
            self.assertEqual((b.root / REQ / "c1.md").read_text(encoding="utf-8"), "# C1\n\nSee [x](c/d/x.md#part).\n")
            after = record_values(b)
            # the old page's witness leaves with its entry; the new page's and the citer's are taken as the write left
            # them; every other page's stays byte-equal
            self.assertNotIn(OLD_X, after.links)
            self.assertEqual(after.links, witnesses_now(b, after.pages, before))
            for page in set(before.links) - {OLD_X, f"{REQ}/c1.md"}:
                self.assertEqual(after.links[page], before.links[page], page)
            self.assertNotEqual(after.links[NEW_X], before.links[OLD_X])
            # the record stays current for the check
            self.assertEqual(record_now(b), "the names record is current with no `record-names` after the command")

    def test_a_completed_move_run_again_holds_and_writes_nothing(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = self.product(Path(temporary))
            retarget(b.definition, OLD_X, NEW_X, write=True, store=b.store)
            listing = self.held(b, OLD_X, NEW_X, "completed")
            self.assertEqual(listing["units"], [
                {"page": NEW_X, "unit": "x", "old": f"{OLD_X}#x", "origin": "completed"},
                {"page": NEW_X, "unit": "part", "old": f"{OLD_X}#part", "origin": "completed"}])
            # each own link it would re-base a second time, each with the value it would write
            self.assertEqual([(item["path"], item["line"], item["text"], item["to"]) for item in listing["rebase"]],
                             [(NEW_X, 3, "../../a/terms.md", "../../../a/terms.md"),
                              (NEW_X, 7, "../../notes.md", "../../../notes.md")])
            self.assertEqual(listing["rewrite"], [])
            # the same command, again, holds alike: a replay decides as the first hold did
            self.assertEqual(self.held(b, OLD_X, NEW_X, "completed"), listing)

    def test_the_command_line_holds_in_text_and_json_with_exit_2(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = self.product(Path(temporary))
            retarget(b.definition, OLD_X, NEW_X, write=True, store=b.store)
            before = tree(b)
            for extra in ((), ("--json",), ("--write",), ("--write", "--json")):
                code, output = run_main_as_found("retarget", "--definition", str(b.definition), OLD_X, NEW_X, *extra)
                self.assertEqual(code, 2, output)
                shown = json.loads(output)
                self.assertTrue(shown["error"].startswith("retarget: held: the plan re-bases 2 own links"), output)
                self.assertEqual((shown["hold"], shown["names_record"]), ("completed", rb.names_path(b.definition).name))
                # T-013 package 1b: the correction takes the receipt, and the run its value
                self.assertIn(f"`stdo record-names --definition stdo_default.json --write --receipt {OLD_X}`",
                              shown["error"])
                self.assertIn("--from-record <the value it gives>", shown["error"])
                self.assertEqual(tree(b), before, extra)

    def test_a_record_written_before_a_completed_move_and_put_back_holds_where_its_look_alike_moves(self) -> None:
        """M1's older record put back after a completed move, beside the first move whose page was written at the
        old place with the bytes the completed move leaves: the pages are byte-equal and so are the records' names,
        so a record of an earlier manager cannot tell them apart; the witness does."""
        with tempfile.TemporaryDirectory() as temporary:
            # the older record put back, the citer as the completed move left it
            put_back = self.product(made(Path(temporary) / "put-back"))
            older = rb.names_path(put_back.definition).read_bytes()
            retarget(put_back.definition, OLD_X, NEW_X, write=True, store=put_back.store)
            rb.names_path(put_back.definition).write_bytes(older)
            # the look-alike: the page written at the old place as the completed move left it, the citer citing the
            # new place, the record written there, then the hand move
            alike = Bench(made(Path(temporary) / "alike"))
            alike.page("terms.md", "# Terms\n\nTerms.\n", folder=f"{REQ}/a")
            alike.page("notes.md", "# Notes\n\nNotes.\n")
            alike.page("x.md", X_DONE, folder=f"{REQ}/a")
            alike.page("c1.md", "# C1\n\nSee [x](c/d/x.md#part).\n")
            alike.names()
            alike.move(OLD_X, NEW_X)
            record, definition = rb.names_path(put_back.definition).name, put_back.definition.name
            pages = lambda b: {path: data for path, data in tree(b).items() if path not in (record, definition)}
            self.assertEqual(pages(put_back), pages(alike))
            # the definitions differ only by the folder each temporary Product stands in
            self.assertEqual(tree(put_back)[definition].replace(b"/put-back/", b"/alike/"), tree(alike)[definition])
            unwitnessed = lambda b: {key: value for key, value in json.loads(tree(b)[record]).items() if key != "links"}
            self.assertEqual(unwitnessed(put_back), unwitnessed(alike))
            # the witness separates them
            self.assertEqual(self.held(put_back, OLD_X, NEW_X, "obsolete")["units"][0]["origin"], "obsolete")
            done = retarget(alike.definition, OLD_X, NEW_X, write=True, store=alike.store)
            self.assertEqual(exit_status(done), 0, rt.render(done))
            self.assertEqual((alike.root / NEW_X).read_text(encoding="utf-8"),
                             X_DONE.replace("../../a/terms.md", "../../../a/terms.md").replace("../../notes.md",
                                                                                               "../../../notes.md"))
            # without it, as an earlier manager writes the record, both hold: nothing shows the origin
            again = Bench(made(Path(temporary) / "alike-legacy"))
            again.page("terms.md", "# Terms\n\nTerms.\n", folder=f"{REQ}/a")
            again.page("notes.md", "# Notes\n\nNotes.\n")
            again.page("x.md", X_DONE, folder=f"{REQ}/a")
            again.page("c1.md", "# C1\n\nSee [x](c/d/x.md#part).\n")
            again.names()
            again.move(OLD_X, NEW_X)
            for b in (put_back, again):
                legacy(b)
                self.held(b, OLD_X, NEW_X, "missing")
            self.assertEqual(tree(put_back)[record], tree(again)[record])

    def test_a_restored_old_citer_with_the_older_record_holds(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = self.product(Path(temporary))
            older = rb.names_path(b.definition).read_bytes()
            citer = (b.root / REQ / "c1.md").read_bytes()
            retarget(b.definition, OLD_X, NEW_X, write=True, store=b.store)
            rb.names_path(b.definition).write_bytes(older)
            (b.root / REQ / "c1.md").write_bytes(citer)
            listing = self.held(b, OLD_X, NEW_X, "obsolete")
            self.assertEqual([(item["path"], item["text"], item["to"]) for item in listing["rewrite"]],
                             [(f"{REQ}/c1.md", "a/x.md#part", "c/d/x.md#part")])

    def test_a_half_made_move_holds_and_its_written_back_links_let_it_finish(self) -> None:
        """A run whose restore failed left the moved page re-based, its citer and the record as read: the rerun
        holds; the own links written back as its message lists them, the rerun is a first move."""
        with tempfile.TemporaryDirectory() as temporary:
            b = self.product(Path(temporary))
            write(b.root / NEW_X, X_DONE)
            listing = self.held(b, OLD_X, NEW_X, "obsolete")
            self.assertEqual([item["path"] for item in listing["rewrite"]], [f"{REQ}/c1.md"])
            write(b.root / NEW_X, X_PAGE)
            done = retarget(b.definition, OLD_X, NEW_X, write=True, store=b.store)
            self.assertEqual((exit_status(done), (b.root / NEW_X).read_text(encoding="utf-8")), (0, X_DONE))

    def test_no_record_holds_a_move_that_rebases_and_not_one_that_does_not(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = self.product(Path(temporary), record=False)
            listing = self.held(b, OLD_X, NEW_X, "missing")
            self.assertEqual({unit["origin"] for unit in listing["units"]}, {"missing"})
            # within one folder nothing is re-based, with no record as before
            same = Bench(made(Path(temporary) / "same"))
            same.page("x.md", X_PAGE, folder=f"{REQ}/a")
            same.page("c1.md", "# C1\n\nSee [x](a/x.md#part).\n")
            same.move(OLD_X, f"{REQ}/a/y.md")
            done = retarget(same.definition, OLD_X, f"{REQ}/a/y.md", write=True, store=same.store)
            self.assertEqual((exit_status(done), [item["path"] for item in done["changes"]]), (0, [f"{REQ}/c1.md"]))
            self.assertFalse(rb.names_path(same.definition).exists())

    def test_a_heading_moved_with_no_record_holds_and_says_no_move_is_known_nowhere_else(self) -> None:
        """H0 with no record: the command listed the citation as no move known and still re-based the section's own
        link."""
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.page("terms.md", "# Terms\n\nTerms.\n", folder=f"{REQ}/a")
            b.page("fees.md", "# Fees\n\n## Night fees\n\nSee [the terms](terms.md).\n\n## Other\n\nO.\n",
                   folder=f"{REQ}/a")
            b.page("rules.md", "# Rules\n\nR.\n", folder=f"{REQ}/c")
            b.page("c2.md", "# C2\n\nSee [fees](a/fees.md#night-fees).\n")
            # the section cut and pasted by hand
            b.page("fees.md", "# Fees\n\n## Other\n\nO.\n", folder=f"{REQ}/a")
            b.page("rules.md", "# Rules\n\nR.\n\n## Night fees\n\nSee [the terms](terms.md).\n", folder=f"{REQ}/c")
            listing = self.held(b, f"{REQ}/a/fees.md#night-fees", None, "missing")
            self.assertEqual(listing["units"], [{"page": f"{REQ}/c/rules.md", "unit": "night-fees",
                                                 "old": f"{REQ}/a/fees.md#night-fees", "origin": "missing"}])
            with self.assertRaises(rt._Held) as raised:
                retarget(b.definition, f"{REQ}/a/fees.md#night-fees", None, store=b.store)
            # one link: the message says it of one
            self.assertIn("re-bases 1 own link of the moved text, which is right only where it still stands as "
                          f"written at {REQ}/a/fees.md, and no names record", str(raised.exception))

    def test_a_record_older_than_the_text_at_the_old_place_holds_as_obsolete(self) -> None:
        """The record witnesses another page, and shows the moved text neither at the old place nor at the new: it was
        written before the text stood at the old place. Each unit, and the run, is `obsolete`; the record written with
        the text at the old place lets the same move run as a first move."""
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.page("terms.md", "# Terms\n\nTerms.\n", folder=f"{REQ}/a")
            b.page("notes.md", "# Notes\n\nSee [the terms](a/terms.md).\n")
            b.names()
            self.assertEqual(set(record_values(b).links), {f"{REQ}/notes.md"})
            b.page("x.md", X_PAGE, folder=f"{REQ}/a")
            b.page("c1.md", "# C1\n\nSee [x](a/x.md#part).\n")
            b.move(OLD_X, NEW_X)
            listing = self.held(b, OLD_X, NEW_X, "obsolete")
            self.assertEqual([(unit["unit"], unit["origin"]) for unit in listing["units"]],
                             [("x", "obsolete"), ("part", "obsolete")])
            with self.assertRaises(rt._Held) as raised:
                retarget(b.definition, OLD_X, NEW_X, store=b.store)
            self.assertIn("or shows it neither there nor as it stands now: the record is older than this text",
                          str(raised.exception))
            # the correction the message gives: the text put back, the record written there, the move again
            b.move(NEW_X, OLD_X)
            b.names()
            b.move(OLD_X, NEW_X)
            done = retarget(b.definition, OLD_X, NEW_X, write=True, store=b.store)
            self.assertEqual(exit_status(done), 0, rt.render(done))
            self.assertEqual((b.root / NEW_X).read_text(encoding="utf-8"), X_DONE)

    def test_a_section_move_first_rebases_and_its_repeat_holds(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.page("terms.md", "# Terms\n\nTerms.\n", folder=f"{REQ}/a")
            b.page("fees.md", "# Fees\n\n## Night fees\n\nSee [the terms](terms.md).\n\n### Bands\n\n"
                              "See [the terms](terms.md#terms).\n\n## Other\n\nO.\n", folder=f"{REQ}/a")
            b.page("rules.md", "# Rules\n\nR.\n", folder=f"{REQ}/c/d")
            b.page("c2.md", "# C2\n\nSee [fees](a/fees.md#night-fees) and [bands](a/fees.md#bands).\n")
            b.names()
            b.page("fees.md", "# Fees\n\n## Other\n\nO.\n", folder=f"{REQ}/a")
            b.page("rules.md", "# Rules\n\nR.\n\n## Night fees\n\nSee [the terms](terms.md).\n\n### Bands\n\n"
                               "See [the terms](terms.md#terms).\n", folder=f"{REQ}/c/d")
            old, new = f"{REQ}/a/fees.md#night-fees", f"{REQ}/c/d/rules.md#night-fees"
            done = retarget(b.definition, old, new, write=True, store=b.store)
            self.assertEqual(exit_status(done), 0, rt.render(done))
            self.assertEqual((b.root / REQ / "c/d/rules.md").read_text(encoding="utf-8"),
                             "# Rules\n\nR.\n\n## Night fees\n\nSee [the terms](../../a/terms.md).\n\n### Bands\n\n"
                             "See [the terms](../../a/terms.md#terms).\n")
            listing = self.held(b, old, new, "completed")
            self.assertEqual([unit["unit"] for unit in listing["units"]], ["night-fees", "bands"])

    def test_a_link_edited_after_the_record_holds_until_the_record_is_written_at_the_old_place(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.page("terms.md", "# Terms\n\nTerms.\n", folder=f"{REQ}/a")
            b.page("notes.md", "# Notes\n\nNotes.\n")
            b.page("x.md", X_PAGE, folder=f"{REQ}/a")
            b.page("c1.md", "# C1\n\nSee [x](a/x.md#part).\n")
            b.names()
            edited = X_PAGE.replace("[the terms](terms.md)", "[the terms](terms.md) and [the notes](../notes.md)")
            b.page("x.md", edited, folder=f"{REQ}/a")
            # the record stays current for the check: an edited link changes no name
            self.assertEqual(record_now(b), "the names record is current with no `record-names` after the command")
            shown = record_names(b.definition, store=b.store)
            self.assertEqual((shown["current"], shown["witnessed"], shown["written"]), (True, [OLD_X], False))
            self.assertIn("is current; dry run: the own links of 1 page witnessed not written", rb.render_names(shown))
            b.move(OLD_X, NEW_X)
            # the unit edited is older than the text, the other is as written at the old place: units that disagree
            listing = self.held(b, OLD_X, NEW_X, "ambiguous")
            self.assertEqual([(unit["unit"], unit["origin"]) for unit in listing["units"]],
                             [("x", "obsolete"), ("part", "first")])
            # the correction the message gives: the text put back, the record written, the move again
            b.move(NEW_X, OLD_X)
            written = record_names(b.definition, write=True, store=b.store)
            self.assertEqual((written["current"], written["witnessed"], written["written"]), (True, [OLD_X], True))
            b.move(OLD_X, NEW_X)
            done = retarget(b.definition, OLD_X, NEW_X, write=True, store=b.store)
            self.assertEqual(exit_status(done), 0, rt.render(done))

    def test_units_of_two_origins_hold_as_ambiguous(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = self.product(Path(temporary))
            # the second unit's link re-based by hand, the first as written at the old place
            write(b.root / NEW_X, X_PAGE.replace("../notes.md", "../../notes.md"))
            listing = self.held(b, OLD_X, NEW_X, "ambiguous")
            self.assertEqual([(unit["unit"], unit["origin"]) for unit in listing["units"]],
                             [("x", "first"), ("part", "obsolete")])

    def test_an_earlier_managers_record_holds_until_record_names_writes_the_witness(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = self.product(Path(temporary))
            legacy(b)
            self.held(b, OLD_X, NEW_X, "missing")
            # the remedy: the text put back, record-names, the move again
            b.move(NEW_X, OLD_X)
            shown = record_names(b.definition, store=b.store)
            self.assertTrue(shown["current"])
            self.assertIn(OLD_X, shown["witnessed"])
            record_names(b.definition, write=True, store=b.store)
            b.move(OLD_X, NEW_X)
            done = retarget(b.definition, OLD_X, NEW_X, write=True, store=b.store)
            self.assertEqual((exit_status(done), (b.root / NEW_X).read_text(encoding="utf-8")), (0, X_DONE))

    def test_a_witness_of_another_shape_witnesses_nothing_and_the_check_reads_none(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = self.product(Path(temporary))
            path = rb.names_path(b.definition)
            judged = lambda report: (report["valid"], report["names_record"], report["invalid"],
                                     [(item["path"], item["kind"], item["text"]) for item in report["breaches"]])
            report = judged(check_as_found(b.definition, store=b.store))
            document = json.loads(path.read_text(encoding="utf-8"))
            for links in ({OLD_X: ["not a digest"]}, {OLD_X: "0123456789abcdef"}, ["0123456789abcdef"]):
                document["links"] = links
                path.write_text(json.dumps(document, indent=2) + "\n", encoding="utf-8")
                with self.subTest(links=links):
                    self.assertIsNone(record_values(b).links)
                    self.assertEqual(judged(check_as_found(b.definition, store=b.store)), report)
                    self.held(b, OLD_X, NEW_X, "missing")
            # a witness of the right shape whose digest is not the text's: an older record
            document["links"] = {OLD_X: ["0123456789abcdef", "0123456789abcdef part"]}
            path.write_text(json.dumps(document, indent=2) + "\n", encoding="utf-8")
            self.held(b, OLD_X, NEW_X, "obsolete")

    def test_an_id_move_and_a_move_within_one_folder_are_decided_as_before(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.page("terms.md", "# Terms\n\nTerms.\n", folder=f"{REQ}/a")
            b.page("x.md", "# X\n\n## REQ-X-001 Rule\n\nSee [the terms](terms.md).\n", folder=f"{REQ}/a")
            b.page("c1.md", "# C1\n\nSee [x](a/x.md#req-x-001-rule).\n")
            b.names()
            b.page("x.md", "# X\n\nNone.\n", folder=f"{REQ}/a")
            b.page("y.md", "# Y\n\n## REQ-X-001 Rule\n\nSee [the terms](terms.md).\n", folder=f"{REQ}/a")
            done = retarget(b.definition, "REQ-X-001", None, write=True, store=b.store)
            self.assertEqual((exit_status(done), [item["path"] for item in done["changes"]]), (0, [f"{REQ}/c1.md"]))
            self.assertEqual((b.root / REQ / "a/y.md").read_text(encoding="utf-8"),
                             "# Y\n\n## REQ-X-001 Rule\n\nSee [the terms](terms.md).\n")

    def test_a_split_page_first_rebases_each_section_where_it_went(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.page("terms.md", "# Terms\n\nTerms.\n", folder=f"{REQ}/a")
            b.page("x.md", "# X\n\n## Alpha\n\nSee [t](terms.md).\n\n## Beta\n\nSee [t](terms.md#terms).\n",
                   folder=f"{REQ}/a")
            b.page("c1.md", "# C1\n\nSee [a](a/x.md#alpha) and [b](a/x.md#beta).\n")
            b.names()
            b.remove(OLD_X)
            b.page("one.md", "# One\n\n## Alpha\n\nSee [t](terms.md).\n", folder=f"{REQ}/c")
            b.page("two.md", "# Two\n\n## Beta\n\nSee [t](terms.md#terms).\n", folder=f"{REQ}/c")
            done = retarget(b.definition, OLD_X, None, write=True, store=b.store)
            self.assertEqual(exit_status(done), 0, rt.render(done))
            self.assertEqual(((b.root / REQ / "c/one.md").read_text(encoding="utf-8"),
                              (b.root / REQ / "c/two.md").read_text(encoding="utf-8")),
                             ("# One\n\n## Alpha\n\nSee [t](../a/terms.md).\n",
                              "# Two\n\n## Beta\n\nSee [t](../a/terms.md#terms).\n"))
            # run again: the record no longer lists the old page, so no move of it is known and nothing is re-based
            before = tree(b)
            again = retarget(b.definition, OLD_X, None, write=True, store=b.store)
            self.assertEqual((again["changes"], tree(b)), ([], before))


# T-013 package 1b: a page in a subfolder whose links, `x.md` in both headings, name sub/x.md from there
FEES_AT = "# Fees\n\nSee [the notes]({}).\n\n## Night fees\n\nAt night, see [the notes]({}).\n"
OLD_F, NEW_F = f"{REQ}/sub/fees.md", f"{REQ}/fees.md"
HEX64 = re.compile(r"[0-9a-f]{64}")


class MoveBasis(unittest.TestCase):
    """T-013, package 1b: a names record put back from an earlier version (A0) after a completed move holds a witness
    that equals the re-based text, so `retarget OLD NEW` run again re-based it a second time, silently, though the
    record was written by the command alone. The replay and a first move from A0 are byte-equal in every file, so the
    deciding input is the command line: a re-base needs `--from-record`, the value `record-names --write --receipt
    OLD` gave while the text stood at OLD, equal to the record's for OLD. Every test here runs the commands as found
    (`run_main_as_found`) and gives or withholds the value itself."""

    maxDiff = None

    @staticmethod
    def cli(b: Bench, command: str, *arguments: str) -> tuple[int, str]:
        return run_main_as_found(command, "--definition", str(b.definition), *arguments)

    def receipt(self, b: Bench, page: str) -> str:
        """`record-names --write --receipt <page>`, in text and in JSON: the same value, 64 hex digits, of the page
        and its witness as the record holds them, which a second run with no change gives again, writing nothing."""
        code, text = self.cli(b, "record-names", "--write", "--receipt", page)
        self.assertEqual(code, 0, text)
        found = re.findall(rf"^receipt: {re.escape(page)}: --from-record ([0-9a-f]+)$", text, re.M)
        self.assertEqual(len(found), 1, text)
        record = rb.names_path(b.definition).read_bytes()
        code, shown = self.cli(b, "record-names", "--write", "--receipt", page, "--json")
        self.assertEqual(code, 0, shown)
        self.assertEqual(json.loads(shown)["receipts"], {page: found[0]})
        self.assertEqual(rb.names_path(b.definition).read_bytes(), record)
        self.assertTrue(HEX64.fullmatch(found[0]), found[0])
        held = record_values(b)
        self.assertEqual(found[0], rb._move_basis(b.definition.name, page, (held.links or {}).get(page, {})))
        # the receipts the earlier tests are given as the author holds them (`take_receipts`) are the command's
        self.assertEqual(take_receipts(b.definition).get(page), found[0])
        return found[0]

    def held(self, b: Bench, hold: str, given: str, *arguments: str) -> dict:
        """The command line holds with `hold`, in text and JSON, a dry run and a write alike, the same listing, exit
        2, every file byte-equal; no output holds a value but one the command line gave."""
        before = tree(b)
        shown = []
        for extra in ((), ("--json",), ("--write",), ("--write", "--json")):
            code, output = self.cli(b, "retarget", *arguments, *extra)
            self.assertEqual(code, 2, output)
            listing = json.loads(output)
            self.assertEqual((listing["hold"], listing["from_record"]), (hold, given), output)
            self.assertTrue(listing["error"].startswith("retarget: held: "), output)
            self.assertIn("nothing is written", listing["error"])
            self.assertEqual(set(re.findall(r"[a-z_]+", output)) & set(CORE_VALUES), set())
            self.assertEqual(set(HEX64.findall(output)) - set(arguments), set(), output)
            self.assertEqual(tree(b), before, extra)
            shown.append({**listing, "error": as_dry(listing["error"], "--write" in extra)})
        self.assertTrue(all(item == shown[0] for item in shown))
        return shown[0]

    def ran(self, b: Bench, *arguments: str) -> dict:
        """The command line runs: the dry run, in text and JSON, writes nothing and lists what the write writes;
        then the write. No output holds a value."""
        before = tree(b)
        code, text = self.cli(b, "retarget", *arguments)
        dry_code, dry = self.cli(b, "retarget", *arguments, "--json")
        self.assertEqual(tree(b), before)
        self.assertEqual(HEX64.findall(text + dry), [], text)
        code_write, written = self.cli(b, "retarget", *arguments, "--write", "--json")
        self.assertEqual((code, dry_code), (code_write, code_write), written)
        done = json.loads(written)
        self.assertEqual({key: json.loads(dry)[key] for key in ("changes", "not_changed", "kept")},
                         {key: done[key] for key in ("changes", "not_changed", "kept")})
        self.assertEqual(HEX64.findall(written), [], written)
        return done

    def replayed(self, root: Path, live: bool) -> tuple[Bench, str, str]:
        """The reproducer: `x.md` at OLD (sub/x.md), A0 written with its receipt V0; the links edited to `../x.md`,
        A1 with V1; the hand move; `retarget OLD NEW --from-record V1 --write`, both links `x.md`; A0's own bytes
        put back, as a checkout of an older version. `live`: x.md beside the new place exists."""
        b = Bench(root)
        b.page("x.md", "# Sub notes\n\nAnother page.\n", folder=f"{REQ}/sub")
        if live:
            b.page("x.md", "# X\n\nThe notes.\n")
        b.page("fees.md", FEES_AT.format("x.md", "x.md"), folder=f"{REQ}/sub")
        v0 = self.receipt(b, OLD_F)
        a0 = rb.names_path(b.definition).read_bytes()
        b.page("fees.md", FEES_AT.format("../x.md", "../x.md"), folder=f"{REQ}/sub")
        v1 = self.receipt(b, OLD_F)
        self.assertNotEqual(v0, v1)
        b.move(OLD_F, NEW_F)
        done = self.ran(b, OLD_F, NEW_F, "--from-record", v1)
        self.assertEqual(exit_status(done), 0)
        self.assertEqual((b.root / NEW_F).read_text(encoding="utf-8"), FEES_AT.format("x.md", "x.md"))
        rb.names_path(b.definition).write_bytes(a0)
        return b, v0, v1

    def test_a_restored_older_record_run_again_holds_where_a_first_move_from_it_rebases(self) -> None:
        """Red at 2f3df7038, through the command line: exit 0, both links `sub/x.md`, the check after exit 0. The
        identical argv holds `other-value`; the hand command with no value holds `no-value`; the links stay. The
        first move from A0 is byte-equal and re-bases with its own value, and holds with none. With x.md beside
        the new place absent, the links as written name a file from the old place and none from the new, which a
        rule over present files would take for unmoved: no such rule decides."""
        for live in (True, False):
            with self.subTest(live=live), tempfile.TemporaryDirectory() as temporary:
                b, v0, v1 = self.replayed(made(Path(temporary) / "replay"), live)
                listing = self.held(b, "other-value", "other", OLD_F, NEW_F, "--from-record", v1)
                self.assertEqual([(item["text"], item["to"]) for item in listing["rebase"]],
                                 [("x.md", "sub/x.md"), ("x.md", "sub/x.md")])
                self.assertEqual({unit["origin"] for unit in listing["units"]}, {"first"})
                self.held(b, "no-value", "absent", OLD_F, NEW_F)
                self.assertEqual((b.root / NEW_F).read_text(encoding="utf-8"), FEES_AT.format("x.md", "x.md"))
                # the first move from A0: the same files, byte for byte
                first = Bench(made(Path(temporary) / "first"))
                first.page("x.md", "# Sub notes\n\nAnother page.\n", folder=f"{REQ}/sub")
                if live:
                    first.page("x.md", "# X\n\nThe notes.\n")
                first.page("fees.md", FEES_AT.format("x.md", "x.md"), folder=f"{REQ}/sub")
                own = self.receipt(first, OLD_F)
                first.move(OLD_F, NEW_F)
                # every file byte-equal, the definition but for the path of its own folder, which it names
                rooted = lambda bench: {name: data.replace(str(bench.root).encode(), b"<root>")
                                        for name, data in tree(bench).items()}
                self.assertEqual(rooted(first), rooted(b))
                self.assertEqual(own, v0)
                self.held(first, "no-value", "absent", OLD_F, NEW_F)
                done = self.ran(first, OLD_F, NEW_F, "--from-record", own)
                self.assertEqual(exit_status(done), 0)
                self.assertEqual((first.root / NEW_F).read_text(encoding="utf-8"),
                                 FEES_AT.format("sub/x.md", "sub/x.md"))

    def test_a_first_move_with_its_receipt_rebases_and_its_replay_holds(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = SafeMoves.product(self, Path(temporary), record=False)
            b.move(NEW_X, OLD_X)  # back, to take the receipt where the text stands
            value = self.receipt(b, OLD_X)
            b.move(OLD_X, NEW_X)
            self.held(b, "no-value", "absent", OLD_X, NEW_X)
            code, text = self.cli(b, "retarget", OLD_X, NEW_X, "--from-record", value)
            self.assertEqual(code, 0, text)
            self.assertTrue(text.rstrip().endswith("--write rewrites them"), text)
            done = self.ran(b, OLD_X, NEW_X, "--from-record", value)
            self.assertEqual(exit_status(done), 0)
            self.assertEqual((b.root / NEW_X).read_text(encoding="utf-8"), X_DONE)
            self.assertNotIn(OLD_X, record_values(b).pages)
            # the same argv again: the record no longer lists the old page
            self.held(b, "completed", "other", OLD_X, NEW_X, "--from-record", value)

    def test_a_value_absent_wrong_or_of_an_earlier_managers_record_holds(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = SafeMoves.product(self, Path(temporary), record=False)
            b.move(NEW_X, OLD_X)
            value = self.receipt(b, OLD_X)
            other = self.receipt(b, f"{REQ}/c1.md")
            b.move(OLD_X, NEW_X)
            self.held(b, "no-value", "absent", OLD_X, NEW_X)
            self.held(b, "other-value", "other", OLD_X, NEW_X, "--from-record", other)
            self.held(b, "other-value", "other", OLD_X, NEW_X, "--from-record", "0" * 64)
            self.held(b, "other-value", "other", OLD_X, NEW_X, "--from-record", value[:16])
            listing = self.held(b, "other-value", "other", OLD_X, NEW_X, "--from-record", other)
            self.assertIn(f"`stdo record-names --definition stdo_default.json --write --receipt {OLD_X}`",
                          listing["error"])
            legacy(b)  # an earlier manager's record: the same names, no witness
            self.held(b, "missing", "other", OLD_X, NEW_X, "--from-record", value)
            self.held(b, "missing", "absent", OLD_X, NEW_X)

    def test_a_receipt_is_given_only_by_a_write_for_a_page_that_stands_whole(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = SafeMoves.product(self, Path(temporary), record=False)
            b.move(NEW_X, OLD_X)
            b.names()
            before = tree(b)
            for arguments, words in (
                    (("--receipt", OLD_X), "is given only with --write"),
                    (("--write", "--receipt", f"{REQ}/nowhere.md"), "no page whose names the record keeps"),
                    (("--write", "--receipt", "../outside.md"), "no page whose names the record keeps")):
                code, output = self.cli(b, "record-names", *arguments)
                self.assertEqual(code, 2, output)
                self.assertIn(words, json.loads(output)["error"])
                self.assertIn("nothing written", json.loads(output)["error"])
                self.assertEqual(tree(b), before)
            # the section moved out by hand, still cited: the page does not stand there whole
            b.page("x.md", "# X\n\nSee [the terms](terms.md).\n", folder=f"{REQ}/a")
            b.page("y.md", "# Y\n\n## Part\n\nSee [the notes](../../notes.md).\n", folder=f"{REQ}/c/d")
            before = tree(b)
            code, output = self.cli(b, "record-names", "--write", "--receipt", OLD_X)
            self.assertEqual(code, 2, output)
            self.assertIn(f"the record keeps names {OLD_X} no longer holds, part", json.loads(output)["error"])
            self.assertEqual(tree(b), before)
            # after the move by hand of the page: no receipt there
            b.page("x.md", X_PAGE, folder=f"{REQ}/a")
            b.remove(f"{REQ}/c/d/y.md")
            b.names()
            b.move(OLD_X, NEW_X)
            before = tree(b)
            code, output = self.cli(b, "record-names", "--write", "--receipt", OLD_X)
            self.assertEqual((code, tree(b)), (2, before), output)
            # a refused drop writes nothing and gives no receipt
            b.move(NEW_X, OLD_X)
            code, output = self.cli(b, "record-names", "--write", "--drop", f"{OLD_X}#part", "--receipt", OLD_X)
            self.assertEqual(code, 1, output)
            self.assertIn("no receipt: the record is not written", output)
            code, output = self.cli(b, "record-names", "--write", "--drop", f"{OLD_X}#part", "--receipt", OLD_X,
                                    "--json")
            self.assertEqual(json.loads(output)["receipts"], {})

    def test_a_move_that_rebases_no_own_link_needs_no_value_and_a_value_given_is_checked(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.page("terms.md", "# Terms\n\nTerms.\n", folder=f"{REQ}/a")
            b.page("x.md", X_PAGE.replace("../notes.md", "terms.md"), folder=f"{REQ}/a")
            b.page("c1.md", "# C1\n\nSee [x](a/x.md#part) and [the data](a/data.txt).\n")
            b.file(f"{REQ}/a/data.txt")
            value = self.receipt(b, OLD_X)
            # within one folder: as before with no value; a value not the record's holds
            b.move(OLD_X, f"{REQ}/a/y.md")
            self.held(b, "other-value", "other", OLD_X, f"{REQ}/a/y.md", "--from-record", "0" * 64)
            done = self.ran(b, OLD_X, f"{REQ}/a/y.md")
            self.assertEqual((exit_status(done), [item["path"] for item in done["changes"]]), (0, [f"{REQ}/c1.md"]))
            # a file that is no page: no own link, no value needed; one given is checked
            b.move(f"{REQ}/a/data.txt", f"{REQ}/c/data.txt")
            self.held(b, "other-value", "other", f"{REQ}/a/data.txt", f"{REQ}/c/data.txt", "--from-record", value)
            done = self.ran(b, f"{REQ}/a/data.txt", f"{REQ}/c/data.txt")
            self.assertEqual(exit_status(done), 0)

    def test_a_section_and_a_split_need_the_old_pages_value(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            # a section moved to a page in another folder
            b = SafeMoves.product(self, made(Path(temporary) / "section"), record=False)
            b.move(NEW_X, OLD_X)
            b.page("y.md", "# Y\n\nWhy.\n", folder=f"{REQ}/c/d")
            value = self.receipt(b, OLD_X)
            b.page("x.md", "# X\n\nSee [the terms](terms.md).\n", folder=f"{REQ}/a")
            b.page("y.md", "# Y\n\nWhy.\n\n## Part\n\nSee [the notes](../notes.md).\n", folder=f"{REQ}/c/d")
            arguments = (f"{OLD_X}#part", f"{REQ}/c/d/y.md#part")
            self.held(b, "no-value", "absent", *arguments)
            done = self.ran(b, *arguments, "--from-record", value)
            self.assertEqual(exit_status(done), 0)
            self.assertIn("See [the notes](../../notes.md).", (b.root / REQ / "c/d/y.md").read_text(encoding="utf-8"))
            # a split page, no new place named
            s = Bench(made(Path(temporary) / "split"))
            s.page("terms.md", "# Terms\n\nTerms.\n", folder=f"{REQ}/a")
            s.page("x.md", "# X\n\n## Alpha\n\nSee [t](terms.md).\n\n## Beta\n\nSee [t](terms.md#terms).\n",
                   folder=f"{REQ}/a")
            s.page("c1.md", "# C1\n\nSee [a](a/x.md#alpha) and [b](a/x.md#beta).\n")
            value = self.receipt(s, OLD_X)
            s.remove(OLD_X)
            s.page("one.md", "# One\n\n## Alpha\n\nSee [t](terms.md).\n", folder=f"{REQ}/c")
            s.page("two.md", "# Two\n\n## Beta\n\nSee [t](terms.md#terms).\n", folder=f"{REQ}/c")
            self.held(s, "no-value", "absent", OLD_X)
            done = self.ran(s, OLD_X, "--from-record", value)
            self.assertEqual(exit_status(done), 0)
            self.assertEqual((s.root / REQ / "c/two.md").read_text(encoding="utf-8"),
                             "# Two\n\n## Beta\n\nSee [t](../a/terms.md#terms).\n")

    def test_one_pages_move_leaves_anothers_value_and_a_second_section_takes_a_fresh_one(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.page("terms.md", "# Terms\n\nTerms.\n", folder=f"{REQ}/a")
            b.page("x.md", "# X\n\n## Alpha\n\nSee [t](terms.md).\n\n## Beta\n\nSee [t](terms.md#terms).\n",
                   folder=f"{REQ}/a")
            b.page("w.md", "# W\n\nSee [t](terms.md).\n", folder=f"{REQ}/a")
            b.page("c1.md", "# C1\n\nSee [a](a/x.md#alpha), [b](a/x.md#beta) and [w](a/w.md).\n")
            code, text = self.cli(b, "record-names", "--write", "--receipt", OLD_X, "--receipt", f"{REQ}/a/w.md",
                                  "--json")
            self.assertEqual(code, 0, text)
            values = json.loads(text)["receipts"]
            self.assertEqual(sorted(values), sorted([OLD_X, f"{REQ}/a/w.md"]))
            # the section alpha moved to another folder, with the page's value
            b.page("x.md", "# X\n\n## Beta\n\nSee [t](terms.md#terms).\n", folder=f"{REQ}/a")
            b.page("one.md", "# One\n\n## Alpha\n\nSee [t](terms.md).\n", folder=f"{REQ}/c")
            done = self.ran(b, f"{OLD_X}#alpha", f"{REQ}/c/one.md#alpha", "--from-record", values[OLD_X])
            self.assertEqual(exit_status(done), 0)
            # another page's value stands: w.md moved, with its own
            b.move(f"{REQ}/a/w.md", f"{REQ}/c/w.md")
            done = self.ran(b, f"{REQ}/a/w.md", f"{REQ}/c/w.md", "--from-record", values[f"{REQ}/a/w.md"])
            self.assertEqual(exit_status(done), 0)
            self.assertEqual((b.root / REQ / "c/w.md").read_text(encoding="utf-8"), "# W\n\nSee [t](../a/terms.md).\n")
            # the first section's move wrote x.md's witness again: the old value is no longer the record's
            b.page("x.md", "# X\n", folder=f"{REQ}/a")
            b.page("two.md", "# Two\n\n## Beta\n\nSee [t](terms.md#terms).\n", folder=f"{REQ}/c")
            arguments = (f"{OLD_X}#beta", f"{REQ}/c/two.md#beta")
            self.held(b, "other-value", "other", *arguments, "--from-record", values[OLD_X])
            # the correction: the section put back, a fresh receipt, the move again
            b.page("x.md", "# X\n\n## Beta\n\nSee [t](terms.md#terms).\n", folder=f"{REQ}/a")
            b.page("two.md", "# Two\n", folder=f"{REQ}/c")
            fresh = self.receipt(b, OLD_X)
            b.page("x.md", "# X\n", folder=f"{REQ}/a")
            b.page("two.md", "# Two\n\n## Beta\n\nSee [t](terms.md#terms).\n", folder=f"{REQ}/c")
            done = self.ran(b, *arguments, "--from-record", fresh)
            self.assertEqual(exit_status(done), 0)
            self.assertEqual((b.root / REQ / "c/two.md").read_text(encoding="utf-8"),
                             "# Two\n\n## Beta\n\nSee [t](../a/terms.md#terms).\n")

    def test_an_id_move_takes_no_value(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = Bench(Path(temporary))
            b.page("y.md", "# Y\n\n## REQ-X-001 Rule\n\nThe rule.\n", folder=f"{REQ}/a")
            b.page("c1.md", "# C1\n\nSee [the rule](a/y.md#req-x-001-rule).\n")
            value = self.receipt(b, f"{REQ}/a/y.md")
            b.page("y.md", "# Y\n\n## REQ-X-001 The rule\n\nThe rule.\n", folder=f"{REQ}/a")
            self.held(b, "other-value", "other", "REQ-X-001", "--from-record", value)
            done = self.ran(b, "REQ-X-001")
            self.assertEqual((exit_status(done), [item["to"] for item in done["changes"]]),
                             (0, ["a/y.md#req-x-001-the-rule"]))


class PrintedRemedyAsPrinted(unittest.TestCase):
    """T-013 closing review, CR-2 and CR-4: the check printed `stdo retarget … --write` "rewrites every citer" at a
    page moved by hand to another folder, and the run, as printed, held `no-value`; the suite saw it only through a
    helper that ran each hold again with a kept value. Here every command is the line a run printed, taken from its
    raw output and run as printed from the Product's root (`<new page>` filled with where the text went, as the line
    asks), with no helper, no kept value and no retry: the record is written and the receipt taken by the command
    line, and a value is used only where the author read it from `record-names --write --receipt` before the move.
    Each line's words say what the run does: where its move re-bases the moved text's own relative links, the
    printed remedy says it needs `--from-record` and the value taken before the move and holds without it; the hold
    writes nothing and prints the caller's own line, `--write` kept, with `--from-record`; and, without a value, its
    branches by hand end with the check at exit 0, the links re-based once."""

    maxDiff = None

    def product(self, root: Path) -> Bench:
        """x.md in a/ with two relative own links, a page citing its section, a page beside it, no names record."""
        b = Bench(root)
        b.page("terms.md", "# Terms\n\nTerms.\n", folder=f"{REQ}/a")
        b.page("notes.md", "# Notes\n\nNotes.\n")
        b.page("x.md", X_PAGE, folder=f"{REQ}/a")
        b.page("c1.md", "# C1\n\nSee [x](a/x.md#part).\n")
        return b

    def as_printed(self, b: Bench, line: str) -> tuple[int, str]:
        """A printed `stdo …` line, run as printed from the Product's root: its words as a shell splits them."""
        words = shlex.split(line)
        self.assertEqual(words[0], "stdo", line)
        with contextlib.chdir(b.root):
            return run_main_as_found(*words[1:])

    def record(self, b: Bench, *receipt: str) -> str:
        """`stdo record-names --write`, by the command line; with a page, `--receipt` too, and the value it prints."""
        code, text = self.as_printed(b, "stdo record-names --definition stdo_default.json --write"
                                     + "".join(f" --receipt {page}" for page in receipt))
        self.assertEqual(code, 0, text)
        found = re.findall(r"^receipt: \S+: --from-record ([0-9a-f]{64})$", text, re.M)
        self.assertEqual(len(found), len(receipt), text)
        return found[0] if found else ""

    def printed(self, b: Bench) -> list[tuple[str, str]]:
        """Each distinct `stdo retarget` line the check prints, with the remedy that prints it, in the check's order."""
        _, text = self.as_printed(b, "stdo check-references --definition stdo_default.json")
        found: dict[str, str] = {}
        for remedy in text.splitlines():
            for line in re.findall(r"`(stdo retarget [^`]*)`", remedy):
                found.setdefault(line, remedy)
        self.assertTrue(found, text)
        return [(line, remedy) for line, remedy in found.items()]

    def check_exit(self, b: Bench) -> int:
        code, _ = self.as_printed(b, "stdo check-references --definition stdo_default.json")
        return code

    @staticmethod
    def by_hand(b: Bench, items: list[dict]) -> None:
        """Each listed own link or citation written by hand as its `to`, on its page and line."""
        for item in items:
            page = b.root / item["path"]
            lines = page.read_text(encoding="utf-8").split("\n")
            assert f"({item['text']})" in lines[item["line"] - 1], (item, lines[item["line"] - 1])
            lines[item["line"] - 1] = lines[item["line"] - 1].replace(f"({item['text']})", f"({item['to']})", 1)
            page.write_text("\n".join(lines), encoding="utf-8")

    def test_each_printed_retarget_run_as_printed_does_what_its_words_say(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = self.product(Path(temporary))
            self.record(b)
            b.move(OLD_X, NEW_X)
            printed = self.printed(b)
            # the citer's remedy and the names record's, each naming the move of the old page
            self.assertEqual(len(printed), 2, printed)
            for line, remedy in printed:
                with self.subTest(line=line):
                    self.assertTrue(line.endswith(" --write"), line)
                    # the words: the value, taken before the move, and the hold without it; no receipt to run now
                    self.assertIn("where that move re-bases the moved text's own relative links, add `--from-record` "
                                  f"with the value `record-names --write --receipt {OLD_X}` gave before the move, "
                                  "without which it holds and writes nothing", remedy)
                    self.assertNotIn("`stdo record-names --definition stdo_default.json --write --receipt", remedy)
                    line = line.replace("<new page>", NEW_X)
                    before = tree(b)
                    code, output = self.as_printed(b, line)
                    self.assertEqual(code, 2, output)
                    listing = json.loads(output)
                    self.assertEqual((listing["hold"], listing["from_record"]), ("no-value", "absent"), output)
                    self.assertEqual(tree(b), before)
                    # the hold's line for a value at hand is the caller's own, --write kept (CR-4)
                    self.assertEqual(re.findall(r"`(stdo retarget [^`]*--from-record <the value>)`", listing["error"]),
                                     [line + " --from-record <the value>"])
                    # it names the receipt as a command only where the text is put back at the old place
                    self.assertEqual(listing["error"].count("`stdo record-names --definition stdo_default.json "
                                                            f"--write --receipt {OLD_X}`"), 1, listing["error"])
                    self.assertIn(f"put the text back at {OLD_X}, run `stdo record-names --definition "
                                  f"stdo_default.json --write --receipt {OLD_X}` there", listing["error"])

    def test_a_receipt_kept_from_before_the_move_applies_the_printed_remedy(self) -> None:
        for path in ("the remedy's line with --from-record", "the hold's printed line"):
            with self.subTest(path=path), tempfile.TemporaryDirectory() as temporary:
                b = self.product(Path(temporary))
                # stored before the move, by the command, read from its own output
                value = self.record(b, OLD_X)
                b.move(OLD_X, NEW_X)
                line = self.printed(b)[0][0].replace("<new page>", NEW_X)
                if path == "the hold's printed line":
                    code, output = self.as_printed(b, line)
                    self.assertEqual(code, 2, output)
                    line = re.findall(r"`(stdo retarget [^`]*--from-record <the value>)`",
                                      json.loads(output)["error"])[0]
                    line = line.replace("<the value>", value)
                else:
                    line = f"{line} --from-record {value}"
                code, output = self.as_printed(b, line)
                self.assertEqual(code, 0, output)
                self.assertEqual((b.root / NEW_X).read_text(encoding="utf-8"), X_DONE)
                self.assertEqual((b.root / REQ / "c1.md").read_text(encoding="utf-8"),
                                 "# C1\n\nSee [x](c/d/x.md#part).\n")
                self.assertEqual(self.check_exit(b), 0)

    def test_without_a_value_untouched_links_written_by_hand_as_listed_end_clean(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = self.product(Path(temporary))
            self.record(b)
            b.move(OLD_X, NEW_X)
            line = self.printed(b)[0][0].replace("<new page>", NEW_X)
            code, output = self.as_printed(b, line)
            self.assertEqual(code, 2, output)
            listing = json.loads(output)
            finish = re.findall(r"then run `(stdo record-names [^`]*)`", listing["error"])
            # the gone page the record lists leaves by name, in both branches
            self.assertEqual(finish, [f"stdo record-names --definition stdo_default.json --write --drop {OLD_X}"] * 2)
            self.by_hand(b, listing["rebase"] + listing["rewrite"])
            code, output = self.as_printed(b, finish[0])
            self.assertEqual(code, 0, output)
            self.assertEqual((b.root / NEW_X).read_text(encoding="utf-8"), X_DONE)
            self.assertEqual(self.check_exit(b), 0)

    def test_after_a_completed_move_the_already_rebased_branch_rebases_nothing(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = self.product(Path(temporary))
            value = self.record(b, OLD_X)
            b.move(OLD_X, NEW_X)
            line = self.printed(b)[0][0].replace("<new page>", NEW_X)
            code, output = self.as_printed(b, f"{line} --from-record {value}")
            self.assertEqual(code, 0, output)
            # the same printed line again, as printed
            before = tree(b)
            code, output = self.as_printed(b, line)
            self.assertEqual(code, 2, output)
            listing = json.loads(output)
            self.assertEqual((listing["hold"], listing["rewrite"]), ("completed", []), output)
            self.assertEqual(tree(b), before)
            self.assertIn("put no text back, since a receipt of re-based text gives a value that re-bases it again",
                          listing["error"])
            # the record written by the move no longer lists the old page: nothing to drop
            finish = re.findall(r"then run `(stdo record-names [^`]*)`", listing["error"])
            self.assertEqual(finish, ["stdo record-names --definition stdo_default.json --write"] * 2)
            code, output = self.as_printed(b, finish[1])
            self.assertEqual(code, 0, output)
            self.assertEqual((b.root / NEW_X).read_text(encoding="utf-8"), X_DONE)
            self.assertEqual(self.check_exit(b), 0)

    def test_a_mixed_pair_of_moves_holds_one_whole_and_writes_the_other(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = self.product(Path(temporary))
            b.page("c2.md", "# C2\n\nSee [terms](a/terms.md).\n")
            self.record(b)
            b.move(OLD_X, NEW_X)
            b.move(f"{REQ}/a/terms.md", f"{REQ}/a/words.md")
            fills = {OLD_X: NEW_X, f"{REQ}/a/terms.md": f"{REQ}/a/words.md"}
            outcomes = {}
            for line, remedy in self.printed(b):
                old = shlex.split(line)[4]
                before = tree(b)
                code, output = self.as_printed(b, line.replace("<new page>", fills[old]))
                outcomes.setdefault(old, []).append(
                    (code, json.loads(output).get("hold") if code == 2 else None, tree(b) == before))
            # the move that re-bases the moved text's own links holds and writes nothing, each time; the rename in its
            # folder re-bases none and writes, as printed
            self.assertEqual(set(outcomes[OLD_X]), {(2, "no-value", True)})
            self.assertEqual(outcomes[f"{REQ}/a/terms.md"][0][:2], (0, None))
            self.assertFalse(outcomes[f"{REQ}/a/terms.md"][0][2])
            self.assertEqual((b.root / REQ / "c2.md").read_text(encoding="utf-8"), "# C2\n\nSee [terms](a/words.md).\n")
            # no part of the held move is written: the moved page stands as moved by hand
            self.assertEqual((b.root / NEW_X).read_text(encoding="utf-8"), X_PAGE)

    def test_a_move_in_its_folder_runs_as_printed(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            b = self.product(Path(temporary))
            self.record(b)
            b.move(OLD_X, f"{REQ}/a/y.md")
            line = self.printed(b)[0][0].replace("<new page>", f"{REQ}/a/y.md")
            code, output = self.as_printed(b, line)
            self.assertEqual(code, 0, output)
            self.assertEqual((b.root / f"{REQ}/a/y.md").read_text(encoding="utf-8"), X_PAGE)
            self.assertEqual(self.check_exit(b), 0)

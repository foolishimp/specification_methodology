"""The scope of the reference tooling, as a test.

The rc.13 scope record (`STDO_3_3_RC13_2026-12-04/SCOPE.md`) states, for each form a destination
is written in and each kind of target, what the four reference operations do: the check,
`--cited`, `stdo retarget` and `stdo record-names`. Its findings F1 to F13 are reproduced here
first (`ScopeFindings`). The table itself is `ScopeTable.ROWS`: each row is run on real files
and each cell's outcome compared with the row's. The rc.14 record's table is rendered from the
same rows and must match (`ScopeTable.test_the_record_holds_this_table`). `ScopeProperties`
holds the two invariants: every destination the parser yields is classified exactly once, and
a rewrite changes only what it is asked to change.
"""

from __future__ import annotations

import json
import os
import shutil
import tempfile
import unittest
from pathlib import Path

from stdo_toolchain import commonmark
from stdo_toolchain import reference_binding as rb
from stdo_toolchain import retarget as rt
from stdo_toolchain.errors import StdoError
from stdo_toolchain.reference_binding import check_references as check_as_found
from stdo_toolchain.reference_binding import cited_by, record_names, render_text
from stdo_toolchain.retarget import exit_status, retarget

from test_reference_binding import (
    PNG,
    REQUIREMENTS,
    SOURCE,
    keep_names_current,
    product,
    record_adoption,
    repair_from,
    run_main_as_found,
    with_tenant,
    write,
)

RULE_PAGE = SOURCE / "standards/PRODUCT_DEFINITION.md"
RECORD = (Path(__file__).resolve().parents[2]
          / "v3/.ai-workspace/work/STDO_3_3_RC14_2026-12-04/SCOPE.md")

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


def advice_at(report: dict, path: str, line: int) -> str:
    found = at(report["breaches"], path, line)
    if len(found) != 1:
        raise AssertionError(f"one breach at {path}:{line}, not {len(found)}: {render_text(report)}")
    return found[0]["instead"]


def run_named(definition: Path, advice: str, **substitutions: str) -> tuple[int, str]:
    """The command a message names, run as the message writes it."""
    command = repair_from(advice, **substitutions)
    return run_main_as_found(*command[:1], "--definition", str(definition), *command[3:])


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
        folder = self.root / REQUIREMENTS
        write(folder / "a/x.md", "# X\n\nSee [the notes](notes.txt) and [the lost](lost.md).\n")
        write(folder / "a/notes.txt", "Notes.\n")
        write(folder / "b/lost.md", "# Lost\n\nFound here.\n")
        write(folder / "c.md", "# C\n\nSee [x](a/x.md).\n")
        record_names(self.definition, write=True)
        (folder / "a/x.md").rename(folder / "b/x.md")
        retarget(self.definition, f"{REQUIREMENTS}/a/x.md", f"{REQUIREMENTS}/b/x.md", write=True)
        # the link to lost.md resolved from nowhere before the move: it was dead, and is left so
        self.assertEqual((folder / "b/x.md").read_text(),
                         "# X\n\nSee [the notes](../a/notes.txt) and [the lost](lost.md).\n")
        self.assertEqual((folder / "c.md").read_text(), "# C\n\nSee [x](b/x.md).\n")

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


# --- The table -------------------------------------------------------------------------------

REQ = REQUIREMENTS
OPERATIONS = ("check-references", "--cited", "retarget", "record-names")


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
        kept = "; the names record keeps the old page" if result["names_record"].get("kept") else ""
        return f", exit {exit_status(result)}{kept}"

    def after(self, path: str, line: int) -> str:
        keep_names_current(self.definition, self.store)
        return self.check(path, line)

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
           "--cited": b.cited(f"{REQ}/water.md", live, 3), "record-names": b.recorded(f"{REQ}/water.md")}
    b.remove(dead)
    out["retarget"] = page_move(b, live, 3)
    return out


def row_2(b: Bench) -> dict:
    live = b.page("r.md", "# R\n\nSee [p](water.md#pond-water).\n")
    dead = b.page("d.md", "# D\n\nSee [q](water.md#gone-heading).\n")
    b.names()
    out = {"check-references": f"live: {b.check(live, 3)}; dead: {b.check(dead, 3)}",
           "--cited": b.cited(f"{REQ}/water.md#pond-water", live, 3), "record-names": b.recorded(f"{REQ}/water.md")}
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
           "--cited": same(b.cited(f"{REQ}/notes.txt", live, 3), b.cited(f"{REQ}/assets", live, 5)),
           "record-names": b.recorded(f"{REQ}/notes.txt")}
    b.remove(dead)
    out["retarget"] = page_move(b, live, 3, f"{REQ}/notes.txt", f"{REQ}/texts/notes.txt")
    return out


def row_5(b: Bench) -> dict:
    b.file("ROADMAP")
    live = b.page("r.md", "# R\n\nSee [r](../../ROADMAP).\n")
    b.names()
    out = {"check-references": f"live: {b.check(live, 3)}", "--cited": b.cited("ROADMAP", live, 3),
           "record-names": b.recorded("ROADMAP")}
    b.move("ROADMAP", "docs/ROADMAP")
    out["check-references"] += f"; dead: {b.check(live, 3)}"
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
    page = b.page("r.md", "# R\n\n<!-- frame-common:start -->\nSee [g](gone.md) and [w](water.md).\n"
                          "<!-- frame-common:end -->\n")
    b.names()
    out = {"check-references": b.check(page, 4), "--cited": b.cited(f"{REQ}/water.md", page, 4), "record-names": "n/a"}
    b.move(f"{REQ}/water.md", f"{REQ}/ponds.md")
    result = b.retarget(f"{REQ}/water.md", f"{REQ}/ponds.md")
    out["retarget"] = f"{b.outcome(result, page, 4)}{b.status(result)}"
    return out


def observe(number: int) -> dict:
    with tempfile.TemporaryDirectory() as temporary:
        return globals()[f"row_{number}"](Bench(Path(temporary)))


# Each row: its number, the form and target, and the outcome of each operation, in the words
# `Bench` gives them. "n/a" marks an operation the row's destination has no part in.
ROWS = [
    (1, "Markdown link → page, no fragment",
     "live: resolves; dead: breach", "listed", "rewritten, exit 0; then resolves", "names recorded"),
    (2, "Markdown link → page, fragment",
     "live: resolves; dead: breach", "listed", "rewritten, exit 0; then resolves", "names recorded"),
    (3, "Markdown link → page, fragment opening `/`; same-page `#/x`",
     "live: resolves; dead: breach", "listed", "rewritten, exit 0; then resolves", "names recorded"),
    (4, "Markdown link → other file, folder (with or without `/`)",
     "live: resolves; dead: breach", "listed", "rewritten, exit 0; then resolves", "not recorded"),
    (5, "Markdown link → file at the root with no suffix (`ROADMAP`)",
     "live: resolves; dead: breach", "listed",
     "by the command the message names: rewritten, exit 0; then resolves", "not recorded"),
    (6, "Markdown link → file outside the Product's root",
     "live: resolves; dead: breach", "listed", "the message names no command; refused, exit 2", "not recorded"),
    (7, "Markdown link → page whose suffix is in capitals (`NOTES.MD`)",
     "live: resolves; dead: breach", "listed", "rewritten, exit 0; then resolves", "names recorded"),
    (8, "Markdown link → page named in other letter case",
     "live: resolves; other letter case: breach", "live: listed; other letter case: not listed",
     "no move: the message writes the name as the file system holds it; written so, resolves", "names recorded"),
    (9, "Markdown link → path from `/`",
     "live: breach; dead: breach", "listed", "rewritten, exit 0; then resolves", "names recorded"),
    (10, "Markdown link or autolink → scheme or `//host` (`https:`, `mailto:`, `file:`, `notes:`)",
     "listed not checked", "not listed", "untouched, exit 0; then listed not checked", "n/a"),
    (11, "Markdown link → empty path: `()`, `(#)`, `(?q=1)`, `(<>)`",
     "resolves", "listed", "untouched, exit 0; then resolves", "n/a"),
    (12, "Markdown link with a placeholder: `{…}`, `<…>`, `replace-with…`",
     "whole path: listed unresolved; whole fragment: listed unresolved, or breach where the path is dead; "
     "inside a name or a query: breach where dead, resolves where live",
     "whole fragment: listed under its page", "whole fragment: path rewritten; whole path: untouched, exit 0", "n/a"),
    (13, "HTML `href` or `src` with a placeholder",
     "whole path: listed unresolved; whole fragment: listed unresolved, or breach where the path is dead; "
     "inside a name or a query: breach where dead, resolves where live",
     "whole fragment: listed under its page", "whole fragment: path rewritten; whole path: untouched, exit 0", "n/a"),
    (14, "Reference use, full, collapsed or shortcut, and its definition",
     "definition: resolves; use: no destination", "listed once, at the definition",
     "the definition rewritten, exit 0; then resolves", "names recorded"),
    (15, "HTML `href` or `src` of any element, in a Markdown or an HTML page",
     "live: resolves; dead: breach", "listed", "rewritten, exit 0; then resolves", "names recorded"),
    (16, "HTML `srcset` candidate, `object` `data`, `video` `poster`",
     "live: resolves; dead: breach", "listed", "rewritten, exit 0; then resolves", "n/a"),
    (17, "Text written as an inline link that CommonMark reads as none (`[a](my page.md)`), any file suffix",
     "breach", "listed", "rewritten, exit 0; then resolves", "names recorded"),
    (18, "Escaped link `\\[d](water.md)`",
     "resolves, as a bare path", "listed", "rewritten, exit 0; then resolves", "names recorded"),
    (19, "Path with a file suffix in angle brackets outside a link (`<notes.txt>`)",
     "live: resolves; dead: breach", "listed", "rewritten, exit 0; then resolves", "names recorded"),
    (20, "Path with no suffix in angle brackets (`<docs/ROADMAP>`)",
     "no destination", "not listed", "mention, exit 1; then no destination", "n/a"),
    (21, "Bare path in prose naming a page the Product reads",
     "live: resolves; dead: breach", "listed", "rewritten, exit 0; then resolves", "names recorded"),
    (22, "Bare path naming a page the names record lists as gone",
     "breach", "listed", "rewritten, exit 0; then resolves", "the gone page kept"),
    (23, "Bare path naming no page read or recorded, or a file that is no page",
     "no destination", "not listed", "mention, exit 1; then no destination", "n/a"),
    (24, "Plain form `MEMBER, Heading`",
     "live: resolves; dead: breach", "listed", "rewritten, exit 0; then resolves", "names recorded"),
    (25, "Plain form with the heading's words in small letters, or the member's name not in capitals",
     "breach", "not listed", "member name rewritten, exit 0", "n/a"),
    (26, "Id form",
     "live: resolves; dead: breach", "listed",
     "`retarget REQ-001`: a link to its heading rewritten, the id itself untouched, exit 0", "ids recorded"),
    (27, "Lettered label",
     "live: resolves; dead: breach", "n/a", "n/a", "labels not recorded"),
    (28, "Any form in a code span, a code block or an HTML comment",
     "no destination", "not listed", "mention, exit 1; the names record keeps the old page", "n/a"),
    (29, "Citing file `.txt`, code, YAML, or JSON other than a Product Definition",
     "no destination", "not listed", "mention, exit 1; the names record keeps the old page", "n/a"),
    (30, "Definition locator field → page",
     "live: resolves; dead: breach", "listed", "rewritten, exit 0; then resolves", "names recorded"),
    (31, "Definition locator field → another file, a page with a fragment, a fragment alone, a URI, an id, a folder",
     "a file: resolves, or breach where it is missing; a page with a fragment: resolves, or breach where the page "
     "holds no such anchor; a fragment alone: resolves; a URI with a scheme: listed not checked; the definition's "
     "own id: resolves, as an id the definition declares; a folder: no destination",
     "listed", "rewritten, exit 0; then resolves", "n/a"),
    (32, "Any definition string `x.md#a`, `x.md#/a`",
     "live: resolves; dead: breach", "listed", "rewritten, exit 0; then resolves", "n/a"),
    (33, "Entrypoint `uri` against the basis",
     "live: resolves; dead: breach", "listed", "n/a", "n/a"),
    (34, "Any form in a release, evidence or superseded record",
     "live: resolves; dead: dead, not reported", "listed", "kept, exit 0", "not recorded"),
    (35, "Any form in a generated region",
     "no destination", "not listed", "untouched, exit 0", "n/a"),
]


def render_table() -> str:
    """The rc.14 record's table, from `ROWS`."""
    lines = ["| # | Form → target | `check-references` | `--cited` | `retarget` | `record-names` |",
             "|---|---|---|---|---|---|"]
    for number, form, *cells in ROWS:
        lines.append(f"| {number} | {form} | " + " | ".join(cells) + " |")
    return "\n".join(lines)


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

    def test_the_record_holds_this_table(self) -> None:
        self.assertIn(render_table(), RECORD.read_text())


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

    def test_each_command_a_message_names_runs_as_written(self) -> None:
        """Each move a message advises on: the command it names, run as written with the new place
        given, rewrites the citation, and the check passes it after."""
        moves = [
            ("ROADMAP", "docs/ROADMAP", "[r](../../ROADMAP)"),
            ("assets", "media", "[a](../../assets/)"),
            (f"{REQ}/notes.txt", f"{REQ}/texts/notes.txt", "[n](notes.txt)"),
            (f"{REQ}/water.md", f"{REQ}/what?.md", "[w](water.md#pond-water)"),
            (f"{REQ}/water.md", f"{REQ}/my ponds.md", "<a href=\"water.md#pond-water\">w</a>"),
            (f"{REQ}/water.md", f"{REQ}/ponds.md", "[w]: water.md#pond-water"),
        ]
        for old, new, link in moves:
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

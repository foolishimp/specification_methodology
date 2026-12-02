#!/usr/bin/env python3
"""Controls for grounds named by heading: a rule is disturbed only when the text it rests on changes.

usage: test_grounds.py --development-root DIR [unittest arguments]

DIR is a method source tree holding `standards/`. Every control copies the
selected members and the authored sources into a temporary directory; the
Product's own authoring files are never written. These controls are
mechanical; they supply no semantic assessment.
"""
from __future__ import annotations

import argparse
import contextlib
import copy
import io
import json
from pathlib import Path
import shutil
import sys
import tempfile
import unittest

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import build_indexes as build  # noqa: E402
import grounds as G  # noqa: E402

core = build.core

parser = argparse.ArgumentParser(add_help=False)
parser.add_argument("--development-root", type=Path, required=True)
args, unittest_args = parser.parse_known_args()

PREDECESSOR = ["--development-uri", "urn:stdo:development-source:grounds-control",
               "--predecessor-uri", "stdo://releases/v0.0.0-control/",
               "--predecessor-manifest-sha256", "0" * 64]


class Grounds(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix="grounds-control-")
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name).resolve()
        shutil.copytree(args.development_root / "standards", self.root / "method/standards")
        shutil.copytree(build.PRODUCT / "authoring", self.root / "authoring",
                        ignore=shutil.ignore_patterns("release-targets", "sdlc-workflow"))
        self.saved = build.AUTHORING
        build.AUTHORING = self.root / "authoring"
        self.addCleanup(setattr, build, "AUTHORING", self.saved)

    def run_tool(self, *extra):
        out = io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(io.StringIO()):
            code = build.main(["--development-root", str(self.root / "method"), *PREDECESSOR, *extra])
        return code, (json.loads(out.getvalue()) if out.getvalue() else None)

    def member(self, ident, source):
        spec = build.authored(ident)
        path = next(row["path"] for row in spec["rules"]["members"] if row["id"] == source)
        return self.root / "method" / path

    def resolved(self, ident):
        """Each rule's grounds as resolved in the temporary source: {rule: [(source, start, end)]}."""
        spec = build.authored(ident)
        args_ns = argparse.Namespace(method_root=None, development_root=self.root / "method", **{
            "development_uri": PREDECESSOR[1], "predecessor_uri": PREDECESSOR[3], "predecessor_manifest_sha256": PREDECESSOR[5]})
        source = build.method_source(args_ns, ident, spec["rules"]["members"], None)
        found = build.resolve(source, spec)
        self.assertEqual(found["refusals"], [])
        return {rule: [(row["source"], row["start_line"], row["end_line"], G.name_of(row)) for row in rows]
                for rule, rows in found["rules"].items()}

    def lock_bytes(self, ident):
        return (self.root / "authoring" / ident / "GROUNDS.lock.json").read_bytes()

    def test_current_source_stands(self):
        code, reports = self.run_tool("--check")
        self.assertEqual(code, 0)
        for report in reports:
            self.assertEqual((report["status"], report["marked_for_review"], report["refusals"]), ("current", {}, []))

    def test_control_a_unrelated_paragraph_above_a_ground_changes_no_standing(self):
        for ident in build.INDEX_IDS:
            with self.subTest(index=ident):
                before = self.resolved(ident)
                extents = [ref for refs in before.values() for ref in refs]
                # the most shared ground whose heading's preceding line lies outside every ground
                counts = {}
                for refs in before.values():
                    for ref in refs:
                        counts[ref] = counts.get(ref, 0) + 1
                texts = {}
                def free(ref):
                    """The text above the ground's heading, where the paragraph lands, lies in no ground."""
                    if ref[0] not in texts:
                        texts[ref[0]] = self.member(ident, ref[0]).read_text().splitlines()
                    line = ref[1] - 1
                    while line > 0 and not texts[ref[0]][line - 1].strip():
                        line -= 1
                    return line > 0 and all(not (s == ref[0] and a <= line <= b) for s, a, b, _ in extents)
                target = max((ref for ref in counts if free(ref)), key=lambda r: (counts[r], -r[1]))
                path = self.member(ident, target[0])
                lines = path.read_text().splitlines(keepends=True)
                lines.insert(target[1] - 1, "An unrelated paragraph, inserted above this ground by the control.\n\n")
                path.write_text("".join(lines))
                lock = self.lock_bytes(ident)
                code, reports = self.run_tool("--check", "--index", ident)
                self.assertEqual(code, 0)
                self.assertEqual((reports[0]["status"], reports[0]["marked_for_review"]), ("current", {}))
                self.assertEqual(self.lock_bytes(ident), lock)
                after = self.resolved(ident)
                moved = [rule for rule in before if before[rule] != after[rule]]
                self.assertGreater(len(moved), 0, "the insertion must move some ground's lines")
                sys.stderr.write(f"\n  control a, {ident}: paragraph above {target[3]}, which {counts[target]} rules rest on; "
                                 f"grounds of {len(moved)} rules moved; 0 of {len(before)} rules marked; lock unchanged\n")
                self.assertIn(target, before[next(r for r in before if target in before[r])])

    def test_control_b_one_edited_sentence_marks_exactly_the_rules_resting_on_it(self):
        for ident in build.INDEX_IDS:
            with self.subTest(index=ident):
                before = self.resolved(ident)
                counts = {}
                for refs in before.values():
                    for ref in set(refs):
                        counts[ref] = counts.get(ref, 0) + 1
                shared = sorted((ref for ref, n in counts.items() if n >= 2), key=lambda r: (r[0], r[1]))
                self.assertTrue(shared, "a ground shared by two rules is required for this control")
                source, start, end, _ = shared[0]
                path = self.member(ident, source)
                lines = path.read_text().splitlines(keepends=True)
                quoted = " ".join(build.plain(q) for r in build.authored(ident)["rules"]["rules"] for q in r.get("quotes", []))
                line = next(n for n in range(start, end) if lines[n].strip() and not lines[n].startswith(("#", "|", "```"))
                            and " the " in lines[n] and " ".join(lines[n].split()) not in quoted)
                lines[line] = lines[line].replace(" the ", " this ", 1)
                path.write_text("".join(lines))
                edited = line + 1
                expected = {rule for rule, refs in before.items()
                            if any(s == source and a <= edited <= b for s, a, b, _ in refs)}
                code, reports = self.run_tool("--check", "--index", ident)
                self.assertEqual(code, 1)
                marked = set(reports[0]["marked_for_review"])
                self.assertEqual(marked, expected)
                self.assertGreaterEqual(len(marked), 2)
                self.assertLess(len(marked), len(before))
                sys.stderr.write(f"\n  control b, {ident}: one sentence edited in {source} line {edited}; marked {sorted(marked)} "
                                 f"of {len(before)} rules, exactly those whose grounds contain it\n")
                for rule in marked:
                    names = {n for s, a, b, n in before[rule] if s == source and a <= edited <= b}
                    self.assertEqual(set(reports[0]["marked_for_review"][rule]), names)
                # a build refuses until the author re-enters and accepts exactly those rules
                lock = json.loads(self.lock_bytes(ident))
                code, reports = self.run_tool("--index", ident, "--output", str(self.root / "out-refused"))
                self.assertEqual((code, reports[0]["status"]), (1, "review"))
                self.assertFalse((self.root / "out-refused" / ident / "INDEX.json").exists())
                accepts = [item for rule in sorted(marked) for item in ("--accept", rule)]
                code, reports = self.run_tool("--index", ident, "--output", str(self.root / ("out-" + ident)), *accepts)
                self.assertEqual((code, reports[0]["status"]), (0, "built"))
                after = json.loads(self.lock_bytes(ident))
                self.assertEqual({r for r in lock["rules"] if lock["rules"][r] != after["rules"][r]}, marked)
                code, reports = self.run_tool("--check", "--index", ident)
                self.assertEqual((code, reports[0]["status"]), (0, "current"))

    def test_missing_or_ambiguous_heading_fails_closed(self):
        ident = "stdo-sdlc-workflow"
        rule = build.authored(ident)["rules"]["rules"][0]
        ground = rule["grounds"][0]
        path = self.member(ident, ground["source"])
        text = path.read_text()
        heading = next(line for line in text.splitlines() if line.lstrip("#").strip() == ground["heading"] and line.startswith("#"))
        path.write_text(text.replace(heading + "\n", heading + " renamed\n", 1))
        code, reports = self.run_tool("--check", "--index", ident)
        self.assertEqual((code, reports[0]["status"]), (2, "refused"))
        self.assertTrue(any(r["rule"] == rule["id"] and "missing" in r["reason"] for r in reports[0]["refusals"]))
        path.write_text(text + "\n" + heading + "\n\nA second section with the same heading words.\n")
        code, reports = self.run_tool("--check", "--index", ident)
        self.assertEqual((code, reports[0]["status"]), (2, "refused"))
        self.assertTrue(any(r["rule"] == rule["id"] and "ambiguous" in r["reason"] for r in reports[0]["refusals"]))

    def test_a_renamed_heading_with_its_alias_still_resolves_and_without_it_refuses(self):
        """SPEC_METHOD, Reference binding: a renamed heading keeps its earlier anchor as an alias on
        the line after it. Each index's grounds named by the earlier words resolve to the renamed
        section, whose changed heading line marks the rules resting on it for review; without the
        alias the ground is missing and the build refuses."""
        for ident in build.INDEX_IDS:
            with self.subTest(index=ident):
                rule = build.authored(ident)["rules"]["rules"][0]
                ground = next(g for g in rule["grounds"] if "part" not in g)
                path = self.member(ident, ground["source"])
                text = path.read_text()
                heading = next(line for line in text.splitlines()
                               if line.startswith("#") and line.lstrip("#").strip() == ground["heading"])
                renamed = heading + " renamed"
                path.write_text(text.replace(heading + "\n", renamed + "\n", 1))
                code, reports = self.run_tool("--check", "--index", ident)
                self.assertEqual((code, reports[0]["status"]), (2, "refused"))
                alias = '<a id="' + G.anchor(ground["heading"]) + '"></a>'
                path.write_text(text.replace(heading + "\n", renamed + "\n" + alias + "\n", 1))
                code, reports = self.run_tool("--check", "--index", ident)
                self.assertEqual((code, reports[0]["status"], reports[0]["refusals"]), (1, "review", []))
                self.assertIn(rule["id"], reports[0]["marked_for_review"])
                resolved = self.resolved(ident)
                self.assertTrue(any(name == G.name_of(ground) for _, _, _, name in resolved[rule["id"]]))
                path.write_text(text)

    def test_quotation_is_checked_against_its_resolved_ground(self):
        ident = "stdo-sdlc-workflow"
        rule = next(r for r in build.authored(ident)["rules"]["rules"] if "quotes" in r)
        path = self.member(ident, "ACTIVATION")
        text = path.read_text()
        self.assertIn("Consumers choose the representation.", text)
        path.write_text(text.replace("Consumers choose the representation.", "Consumers choose a representation.", 1))
        code, reports = self.run_tool("--check", "--index", ident)
        self.assertEqual(code, 2)
        self.assertTrue(any(r["rule"] == rule["id"] and r["ground"] == "quote" for r in reports[0]["refusals"]))

    def test_an_authored_position_or_digest_is_refused(self):
        ident = "stdo-sdlc-workflow"
        path = self.root / "authoring" / ident / "RULES.json"
        original = path.read_bytes()
        for change in ("source_refs", "start_line", "sha256"):
            with self.subTest(field=change):
                doc = json.loads(original)
                rule = doc["rules"][0]
                if change == "source_refs":
                    rule["source_refs"] = [{"source_id": rule["grounds"][0]["source"], "start_line": 1, "end_line": 2}]
                else:
                    rule["grounds"][0][change] = 1 if change == "start_line" else "0" * 64
                path.write_bytes(build.encoded(doc))
                with self.assertRaises((core.Refusal, G.Refusal)):
                    build.authored(ident)
        path.write_bytes(original)

    def test_accept_refuses_a_rule_that_is_not_marked(self):
        code, reports = self.run_tool("--index", "stdo-sdlc-workflow", "--output", str(self.root / "out"), "--accept", "W01")
        self.assertEqual(code, 2)
        self.assertTrue(any(r["ground"] == "accept" for r in reports[0]["refusals"]))

    def test_built_index_delivers_through_the_unchanged_core(self):
        code, reports = self.run_tool("--index", "stdo-sdlc-workflow", "--output", str(self.root / "out"))
        self.assertEqual(code, 0)
        directory = self.root / "out/stdo-sdlc-workflow"
        index, purpose, sources = (core.read_json(directory / name) for name in ("INDEX.json", "PURPOSE.json", "SOURCES.json"))
        manifest = build.catalog.source_binding({"sources": sources}, directory / "source", sources["method"])
        query = core.read_json(build.PRODUCT / "authoring/sdlc-workflow/queries/ordinary-repair.json")
        result = core.compile_context(index, query, manifest, purpose, trial_binding="grounds control", byte_budget=262144)
        checked = core.check_context(result, index, query, manifest, purpose, trial_binding="grounds control")
        self.assertEqual((checked["status"], checked["covered"]), ("content_verified", False))
        record = core.read_json(directory / "GROUNDS.json")
        self.assertEqual(set(record["rules"]), {rule["id"] for rule in index["rules"]})
        for rule in index["rules"]:
            self.assertEqual(rule["source_refs"], [{"source_id": r["source"], "start_line": r["start_line"], "end_line": r["end_line"]}
                                                   for r in record["rules"][rule["id"]]])


class Resolution(unittest.TestCase):
    TEXT = ("# Member\n\nPreamble.\n\n## Alpha\n\nAlpha lead.\n\n### Beta\n\n- BT-1: first item\n  continued\n"
            "- BT-2: second item\n\n| Id | Row |\n|---|---|\n| R-1 | one |\n\n```\n## Not a heading\n```\n\n"
            "## Gamma\n\nGamma text.\n\n\n")

    def test_section_lead_item_and_fence(self):
        def text(ground):
            return G.resolve(self.TEXT, {"source": "M", **ground})["text"]
        self.assertTrue(text({"heading": "Alpha"}).startswith("## Alpha") and "## Not a heading" in text({"heading": "Alpha"}))
        self.assertEqual(text({"heading": "Alpha", "part": "lead"}), "## Alpha\n\nAlpha lead.\n")
        self.assertEqual(text({"heading": "Member", "part": "lead"}), "# Member\n\nPreamble.\n")
        self.assertEqual(text({"heading": "Beta", "item": "BT-1"}), "- BT-1: first item\n  continued\n")
        self.assertEqual(text({"heading": "Beta", "item": "R-1"}), "| R-1 | one |\n")
        self.assertEqual(text({"heading": "Gamma"}), "## Gamma\n\nGamma text.\n")
        with self.assertRaises(G.Refusal):
            G.resolve(self.TEXT, {"source": "M", "heading": "Not a heading"})
        with self.assertRaises(G.Refusal):
            G.resolve(self.TEXT, {"source": "M", "heading": "Beta", "item": "BT-9"})

    def test_a_row_item_or_heading_inside_an_example_or_a_comment_is_no_target(self):
        """A row, list item or heading declared in a fenced block or an HTML comment declares nothing."""
        hidden = self.TEXT.replace(
            "```\n## Not a heading\n```\n",
            "```\n## Not a heading\n| R-9 | example |\n| R-1 | example |\n- BT-8: example\n```\n\n"
            "<!--\n| R-7 | commented |\n- BT-7: commented\n## Commented heading\n-->\n")
        for item in ("R-9", "R-7", "BT-8", "BT-7"):
            with self.subTest(item=item), self.assertRaises(G.Refusal):
                G.resolve(hidden, {"source": "M", "heading": "Alpha", "item": item})
        # the row outside the example is the one row of its ID
        self.assertEqual(G.resolve(hidden, {"source": "M", "heading": "Beta", "item": "R-1"})["text"], "| R-1 | one |\n")
        import rebuild_sdlc_index as development
        for heading in ("## Not a heading", "## Commented heading"):
            with self.subTest(heading=heading), self.assertRaises(core.Refusal):
                development.section(hidden.encode(), heading)

    def test_an_alias_names_the_renamed_heading_in_both_index_builders(self):
        renamed = self.TEXT.replace("## Gamma\n", '## Gamma rays\n<a id="gamma"></a>\n')
        self.assertEqual(G.resolve(renamed, {"source": "M", "heading": "Gamma"})["text"],
                         '## Gamma rays\n<a id="gamma"></a>\n\nGamma text.\n')
        import rebuild_sdlc_index as development
        start, _, body = development.section(renamed.encode(), "## Gamma")
        self.assertEqual((start, body.decode().splitlines()[0]), (23, "## Gamma rays"))
        with self.assertRaises(G.Refusal):
            G.resolve(self.TEXT.replace("## Gamma\n", "## Gamma rays\n"), {"source": "M", "heading": "Gamma"})


if __name__ == "__main__":
    unittest.main(argv=[sys.argv[0], *unittest_args], verbosity=2)

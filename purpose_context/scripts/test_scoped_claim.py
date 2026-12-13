#!/usr/bin/env python3
"""Controls for scoped claims: a claim stands until text its query's answer rests on changes.

usage: test_scoped_claim.py --development-root DIR [unittest arguments]

DIR is a method source tree holding `standards/`. Every control copies the
selected members and the authored sources into a temporary directory; the
Product's own files are never written. The claims and the whole-index
assessment here are control fixtures: the assessment's status is `unknown`,
its evaluator names it a fixture, and no semantic judgment is made.
"""
from __future__ import annotations

import argparse
import contextlib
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
import scoped_claim as scoped  # noqa: E402

core = build.core
catalog = build.catalog

parser = argparse.ArgumentParser(add_help=False)
parser.add_argument("--development-root", type=Path, required=True)
args, unittest_args = parser.parse_known_args()

SOURCE = ["--development-uri", "urn:stdo:development-source:scoped-claim-control",
          "--predecessor-uri", "stdo://releases/v0.0.0-control/",
          "--predecessor-manifest-sha256", "0" * 64]
INDEX = "stdo-sdlc-workflow"
QUERY = build.PRODUCT / "authoring/sdlc-workflow/queries/ordinary-repair.json"
FIXTURE = "control fixture: no semantic assessment is made"
PARAGRAPH = "A paragraph the control inserts outside every ground.\n\n"


def quiet(function, argv):
    out = io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(io.StringIO()):
        code = function(argv)
    return code, (json.loads(out.getvalue()) if out.getvalue() else None)


class ClaimFixture(unittest.TestCase):
    """A copy of the selected method source and authored sources, and the helpers on it."""

    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix="scoped-claim-control-")
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name).resolve()
        shutil.copytree(args.development_root / "standards", self.root / "method/standards")
        shutil.copytree(build.PRODUCT / "authoring", self.root / "authoring",
                        ignore=shutil.ignore_patterns("release-targets", "sdlc-workflow"))
        self.saved = build.AUTHORING
        build.AUTHORING = self.root / "authoring"
        self.addCleanup(setattr, build, "AUTHORING", self.saved)
        self.method = ["--development-root", str(self.root / "method"), *SOURCE]
        self.serial = 0

    # helpers

    def bind(self, *members):
        self.serial += 1
        out = self.root / f"claim-{self.serial}.json"
        extra = [item for member in members for item in ("--member", member)]
        code, result = quiet(scoped.main, ["bind", *self.method, "--index", INDEX, "--query", str(QUERY), "--out", str(out), *extra])
        self.assertEqual((code, result["status"]), (0, "bound"))
        return out, core.read_json(out)

    def verify(self, claim_path):
        return quiet(scoped.main, ["verify", *self.method, "--claim", str(claim_path)])

    def built(self):
        """The current index built from the copies: (directory, source root)."""
        self.serial += 1
        code, reports = quiet(build.main, [*self.method, "--index", INDEX, "--output", str(self.root / f"built-{self.serial}")])
        self.assertEqual((code, reports[0]["status"]), (0, "built"))
        directory = self.root / f"built-{self.serial}" / INDEX
        return directory, directory / "source"

    def grounds(self):
        return core.read_json(self.built()[0] / "GROUNDS.json")["rules"]

    def member_path(self, member):
        path = next(row["path"] for row in build.authored(INDEX)["rules"]["members"] if row["id"] == member)
        return self.root / "method" / path

    def extents(self, rules, member):
        return [(row["start_line"], row["end_line"]) for ident in rules for row in rules[ident] if row["source"] == member]

    def prose_line(self, member, inside, outside):
        """A prose line of the member, numbered from 1, inside one of `inside`, outside all of `outside`
        and in no quotation a rule carries; None when there is none."""
        quoted = " ".join(build.plain(q) for r in build.authored(INDEX)["rules"]["rules"] for q in r.get("quotes", []))
        lines = self.member_path(member).read_text().splitlines()
        for number, line in enumerate(lines, 1):
            if (any(a <= number <= b for a, b in inside) and not any(a <= number <= b for a, b in outside)
                    and " the " in line and not line.lstrip().startswith(("#", "|", "-", "*", "`", "<", ">"))
                    and build.plain(line) not in quoted):
                return number
        return None

    def edit_line(self, member, number):
        path = self.member_path(member)
        lines = path.read_text().splitlines(keepends=True)
        lines[number - 1] = lines[number - 1].replace(" the ", " this ", 1)
        path.write_text("".join(lines))

    def insert_outside_grounds(self, member, rules):
        """Insert a paragraph after a remainder paragraph of the member; returns its line number."""
        spans = self.extents(rules, member)
        lines = self.member_path(member).read_text().splitlines(keepends=True)
        for n in range(len(lines) - 1):
            number = n + 1
            text = lines[n]
            if (text.strip() and not lines[n + 1].strip() and not any(a <= number <= b for a, b in spans)
                    and not any(a <= number + 1 <= b for a, b in spans)
                    and not text.lstrip().startswith(("#", "|", "-", "*", "`", "<", ">", " ")) and text[0].isalpha()):
                lines.insert(n + 2, PARAGRAPH)
                self.member_path(member).write_text("".join(lines))
                return number + 2
        self.fail("no remainder paragraph in " + member)

    def accept_marked(self):
        code, reports = quiet(build.main, [*self.method, "--index", INDEX, "--check"])
        marked = sorted(reports[0]["marked_for_review"])
        self.serial += 1
        accepts = [item for rule in marked for item in ("--accept", rule)]
        code, reports = quiet(build.main, [*self.method, "--index", INDEX, "--output", str(self.root / f"accepted-{self.serial}"), *accepts])
        self.assertEqual((code, reports[0]["status"]), (0, "built"))
        return marked



class ScopedClaims(ClaimFixture):
    # what a claim binds

    def test_a_claim_binds_query_selection_grounds_and_remainders_and_carries_no_judgment(self):
        _, claim = self.bind()
        rules = self.grounds()
        query = core.read_json(QUERY)
        self.assertEqual((claim["query"], claim["query_sha256"]), (query, core.digest(query)))
        self.assertEqual(list(claim["rules"]), claim["selection"]["selected"])
        self.assertLess(len(claim["rules"]), len(rules), "the control query must leave some rules unselected")
        for ident, bound in claim["rules"].items():
            self.assertEqual(bound["grounds"], {scoped.G.name_of(row): row["sha256"] for row in rules[ident]})
        held = {row["source"] for ident in claim["rules"] for row in rules[ident]}
        self.assertEqual(set(claim["covered_members"]), held)
        self.assertEqual(set(claim["remainders"]), held)
        self.assertFalse(claim["complete"])
        self.assertFalse({"status", "evaluator", "evidence", "covered"} & set(claim))

    def test_remainder_is_the_nonblank_text_outside_every_ground(self):
        text = "# M\n\nkept one\n\n## G\n\nin a ground\n\nkept two\n"
        self.assertEqual(scoped.remainder(text, [(5, 7)]), ["# M", "kept one", "kept two"])
        self.assertEqual(scoped.remainder(text, []), ["# M", "kept one", "## G", "in a ground", "kept two"])

    def test_a_claim_covering_every_member_is_complete(self):
        members = [row["id"] for row in build.authored(INDEX)["rules"]["members"]]
        _, claim = self.bind(*members)
        self.assertTrue(claim["complete"])
        self.assertEqual(claim["covered_members"], members)

    def test_a_covered_member_outside_the_closure_refuses(self):
        code, _ = quiet(scoped.main, ["bind", *self.method, "--index", INDEX, "--query", str(QUERY),
                                      "--out", str(self.root / "outside.json"), "--member", "NOT_A_MEMBER"])
        self.assertEqual(code, 2)
        self.assertFalse((self.root / "outside.json").exists())

    def test_a_claim_carrying_a_judgment_field_refuses(self):
        path, claim = self.bind()
        for field in ("status", "evaluator", "evidence"):
            with self.subTest(field=field):
                path.write_bytes(build.encoded({**claim, field: FIXTURE}))
                code, _ = self.verify(path)
                self.assertEqual(code, 2)

    def test_a_claim_whose_query_differs_from_its_digest_refuses(self):
        path, claim = self.bind()
        claim["query"]["id"] = claim["query"]["id"] + "-altered"
        path.write_bytes(build.encoded(claim))
        code, _ = self.verify(path)
        self.assertEqual(code, 2)

    def test_a_claim_without_the_evidence_of_a_rule_it_selects_does_not_stand_and_names_the_rule(self):
        """Every rule the claim selects has its evidence in the record, and no other rule does."""
        path, claim = self.bind()
        selected = claim["selection"]["selected"]
        self.assertGreater(len(selected), 1)
        cases = {"missing": dict(claim, rules={k: v for k, v in claim["rules"].items() if k != selected[-1]}),
                 "extra": dict(claim, selection={**claim["selection"], "selected": selected[:-1]})}
        for case, altered in cases.items():
            with self.subTest(case=case):
                path.write_bytes(build.encoded(altered))
                errors = io.StringIO()
                with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(errors):
                    code = scoped.main(["verify", *self.method, "--claim", str(path)])
                self.assertEqual(code, 2)
                self.assertIn(selected[-1], json.loads(errors.getvalue())["reason"])

    def test_a_temporary_root_under_a_symlink_binds_and_a_symlinked_method_source_refuses(self):
        """The tool resolves its own temporary build directory (macOS TMPDIR lies under /var, a
        symlink to /private/var); the method source the caller selects keeps the symlink refusal."""
        (self.root / "tmp").mkdir()
        (self.root / "tmp-link").symlink_to(self.root / "tmp")
        saved = tempfile.tempdir
        tempfile.tempdir = str(self.root / "tmp-link")
        self.addCleanup(setattr, tempfile, "tempdir", saved)
        _, claim = self.bind()
        self.assertEqual(claim["index_id"], INDEX)
        (self.root / "method-link").symlink_to(self.root / "method")
        linked = ["--development-root", str(self.root / "method-link"), *SOURCE]
        for command in (["bind", "--index", INDEX, "--query", str(QUERY), "--out", str(self.root / "linked.json")],
                        ["verify", "--claim", str(self.root / f"claim-{self.serial}.json")]):
            with self.subTest(command=command[0]):
                errors = io.StringIO()
                with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(errors):
                    code = scoped.main([command[0], *linked, *command[1:]])
                self.assertEqual(code, 2)
                self.assertIn("symlink", json.loads(errors.getvalue())["reason"])
        self.assertFalse((self.root / "linked.json").exists())

    def test_unchanged_source_stands(self):
        path, _ = self.bind()
        code, result = self.verify(path)
        self.assertEqual((code, result["status"], result["changes"]), (0, "stands", []))

    # the controls of PC-G09

    def test_an_edit_to_an_unselected_rules_ground_leaves_the_claim_standing_once_accepted(self):
        path, claim = self.bind()
        rules = self.grounds()
        selected = set(claim["selection"]["selected"])
        chosen = None
        for ident in rules:
            if ident in selected:
                continue
            for row in rules[ident]:
                if row["source"] in claim["covered_members"]:
                    outside = self.extents({r: rules[r] for r in selected}, row["source"])
                    number = self.prose_line(row["source"], [(row["start_line"], row["end_line"])], outside)
                    if number:
                        chosen = (ident, row["source"], number)
                        break
            if chosen:
                break
        self.assertIsNotNone(chosen, "an unselected ground in a covered member, disjoint from every selected ground")
        ident, member, number = chosen
        self.edit_line(member, number)
        code, result = self.verify(path)
        self.assertEqual((code, result["status"]), (1, "pending re-entry"))
        self.assertIn(ident, result["marked_for_review"])
        self.assertFalse(set(result["marked_for_review"]) & selected)
        self.accept_marked()
        code, result = self.verify(path)
        self.assertEqual((code, result["status"], result["changes"]), (0, "stands", []))
        sys.stderr.write(f"\n  unselected ground: {member} line {number} in {ident}'s ground; pending, then stands after acceptance\n")

    def test_an_edit_to_a_selected_rules_ground_voids_the_claim_even_after_acceptance(self):
        path, claim = self.bind()
        rules = self.grounds()
        ident, row, number = next((ident, row, number) for ident in claim["selection"]["selected"] for row in rules[ident]
                                  for number in [self.prose_line(row["source"], [(row["start_line"], row["end_line"])], [])]
                                  if number)
        self.edit_line(row["source"], number)
        code, result = self.verify(path)
        self.assertEqual((code, result["status"]), (1, "pending re-entry"))
        self.assertIn(ident, result["marked_for_review"])
        self.accept_marked()
        code, result = self.verify(path)
        self.assertEqual((code, result["status"]), (1, "void"))
        self.assertIn({"what": "ground", "rule": ident, "ground": scoped.G.name_of(row)}, result["changes"])
        self.assertFalse([c for c in result["changes"] if c["what"] == "remainder"])
        sys.stderr.write(f"\n  selected ground: {row['source']} line {number} in {ident}'s ground; void after acceptance\n")

    def test_new_text_in_a_covered_members_remainder_voids_the_claim_and_names_the_member(self):
        path, claim = self.bind()
        rules = self.grounds()
        member = next(m for m in claim["covered_members"]
                      if self.member_path(m).read_text().count("\n\n") > 2)
        number = self.insert_outside_grounds(member, rules)
        code, reports = quiet(build.main, [*self.method, "--index", INDEX, "--check"])
        self.assertEqual((reports[0]["status"], reports[0]["marked_for_review"]), ("current", {}))
        code, result = self.verify(path)
        self.assertEqual((code, result["status"], result["changes"]), (1, "void", [{"what": "remainder", "member": member}]))
        sys.stderr.write(f"\n  covered remainder: paragraph at {member} line {number}; no rule marked; void, naming {member}\n")

    def uncovered_edit(self, claim):
        rules = self.grounds()
        member = next(row["id"] for row in build.authored(INDEX)["rules"]["members"]
                      if row["id"] not in claim["covered_members"])
        return member, self.insert_outside_grounds(member, rules)

    def test_an_edit_to_a_member_the_claim_does_not_cover_leaves_it_standing(self):
        path, claim = self.bind()
        complete_path, complete = self.bind(*[row["id"] for row in build.authored(INDEX)["rules"]["members"]])
        self.assertTrue(complete["complete"])
        member, number = self.uncovered_edit(claim)
        code, result = self.verify(path)
        self.assertEqual((code, result["status"], result["changes"]), (0, "stands", []))
        # the same edit voids a claim that covers every member
        code, result = self.verify(complete_path)
        self.assertEqual((code, result["status"], result["changes"]), (1, "void", [{"what": "remainder", "member": member}]))
        sys.stderr.write(f"\n  uncovered member: paragraph at {member} line {number}; the claim stands; a complete claim is void\n")

    def test_the_whole_index_assessment_behaves_as_before_on_the_same_edit(self):
        directory, root = self.built()
        index, purpose, sources = (core.read_json(directory / name) for name in ("INDEX.json", "PURPOSE.json", "SOURCES.json"))
        manifest = catalog.source_binding({"sources": sources}, root, sources["method"])
        query = core.read_json(QUERY)
        checked = core.validate_index(index, manifest, purpose)
        fixture = {"index_sha256": checked["index_sha256"], "corpus_sha256": checked["corpus_sha256"],
                   "query_sha256": core.digest(query), "status": "unknown", "evaluator": FIXTURE, "evidence": [FIXTURE]}
        before = core.compile_context(index, query, manifest, purpose, fixture)["payload"]
        self.assertEqual((before["semantic_coverage"]["status"], before["covered"]), ("unknown", False))
        path, claim = self.bind()
        self.uncovered_edit(claim)
        directory, root = self.built()
        index, purpose, sources = (core.read_json(directory / name) for name in ("INDEX.json", "PURPOSE.json", "SOURCES.json"))
        manifest = catalog.source_binding({"sources": sources}, root, sources["method"])
        with self.assertRaisesRegex(core.Refusal, "assessment exact subject differs"):
            core.compile_context(index, query, manifest, purpose, fixture)
        self.assertEqual(self.verify(path)[1]["status"], "stands")

    def test_a_changed_guard_of_an_unselected_rule_that_joins_the_selection_voids_the_claim(self):
        path, claim = self.bind()
        doc_path = self.root / "authoring" / INDEX / "RULES.json"
        doc = core.read_json(doc_path)
        selected = claim["selection"]["selected"]
        facts = claim["query"]["facts"]
        root = next(rule for rule in doc["rules"] if rule["id"] in selected and core.evaluate_guard(rule["when"], facts) == "true")
        outsider = next(rule for rule in doc["rules"] if rule["id"] not in selected)
        outsider["when"] = json.loads(json.dumps(root["when"]))
        doc_path.write_bytes(build.encoded(doc))
        code, result = self.verify(path)
        self.assertEqual((code, result["status"]), (1, "void"))
        self.assertIn(outsider["id"], [c for c in result["changes"] if c["what"] == "selection"][0]["added"])
        self.assertFalse([c for c in result["changes"] if c["what"] in {"ground", "remainder"}])


class ScopedDelivery(ClaimFixture):
    """PC-G10: delivery reads a judgment of a scoped claim only while the claim stands on the
    delivered index, its grounds and corpus, recomputed there, and records whether it is complete. The claim is bound
    on one build and delivered with a later build. Each judgment here is a control fixture of
    status `unknown`, made in the temporary directory: no semantic judgment is made, so these
    controls show the judgment read or refused, and `covered` keeps its one rule, a supported
    status with no gap, which no fixture here supplies."""

    def complete_claim(self):
        out = self.root / "complete-claim.json"
        code, result = quiet(scoped.main, ["bind", *self.method, "--index", INDEX, "--query", str(QUERY),
                                           "--out", str(out), "--all-members"])
        self.assertEqual((code, result["status"], result["complete"]), (0, "bound", True))
        return out, core.read_json(out)

    def judgment(self, claim, **change):
        return {"claim_sha256": core.digest(claim), "query_sha256": claim["query_sha256"], "status": "unknown",
                "evaluator": FIXTURE, "evidence": [FIXTURE], **change}

    def deliver(self, claim, judgment, built=None):
        directory, root = built or self.built()
        index, purpose, sources, grounds = (core.read_json(directory / name)
                                            for name in ("INDEX.json", "PURPOSE.json", "SOURCES.json", "GROUNDS.json"))
        manifest = catalog.source_binding({"sources": sources}, root, sources["method"])
        scoped_inputs = {"claim": claim, "grounds": grounds, "sources": sources}
        return core.compile_context(index, core.read_json(QUERY), manifest, purpose, judgment, scoped=scoped_inputs)["payload"]

    def test_a_judgment_of_a_complete_claim_is_read_on_a_later_build_where_the_whole_index_assessment_is_refused(self):
        path, claim = self.complete_claim()
        first_dir, first_root = self.built()
        index, purpose, sources = (core.read_json(first_dir / name) for name in ("INDEX.json", "PURPOSE.json", "SOURCES.json"))
        manifest = catalog.source_binding({"sources": sources}, first_root, sources["method"])
        checked = core.validate_index(index, manifest, purpose)
        whole = {"index_sha256": checked["index_sha256"], "corpus_sha256": checked["corpus_sha256"],
                 "query_sha256": claim["query_sha256"], "status": "unknown", "evaluator": FIXTURE, "evidence": [FIXTURE]}
        # an edit inside an unselected rule's ground, outside every selected ground, accepted by the author
        rules = self.grounds()
        selected = set(claim["selection"]["selected"])
        member, number = next((row["source"], number) for ident in rules if ident not in selected for row in rules[ident]
                              for number in [self.prose_line(row["source"], [(row["start_line"], row["end_line"])],
                                                             self.extents({r: rules[r] for r in selected}, row["source"]))]
                              if number)
        self.edit_line(member, number)
        self.accept_marked()
        later = self.built()
        payload = self.deliver(claim, self.judgment(claim), later)
        self.assertEqual(payload["semantic_coverage"]["status"], "unknown")
        self.assertEqual(payload["semantic_coverage"]["scoped_claim"],
                         {"claim_sha256": core.digest(claim), "covered_members": claim["covered_members"],
                          "complete": True, "standing": "stands"})
        self.assertFalse(payload["covered"])
        index, purpose, sources = (core.read_json(later[0] / name) for name in ("INDEX.json", "PURPOSE.json", "SOURCES.json"))
        manifest = catalog.source_binding({"sources": sources}, later[1], sources["method"])
        with self.assertRaisesRegex(core.Refusal, "assessment exact subject differs"):
            core.compile_context(index, core.read_json(QUERY), manifest, purpose, whole)
        sys.stderr.write(f"\n  delivery: {member} line {number} in an unselected ground; the scoped judgment is read, "
                         "the whole-index assessment refused\n")

    def test_an_edit_to_a_selected_ground_or_a_remainder_refuses_the_judgment_and_names_it(self):
        path, claim = self.complete_claim()
        rules = self.grounds()
        ident, row, number = next((ident, row, number) for ident in claim["selection"]["selected"] for row in rules[ident]
                                  for number in [self.prose_line(row["source"], [(row["start_line"], row["end_line"])], [])]
                                  if number)
        self.edit_line(row["source"], number)
        self.accept_marked()
        with self.assertRaisesRegex(core.Refusal, "scoped claim void on the delivered index") as refused:
            self.deliver(claim, self.judgment(claim))
        self.assertIn(core.ground_name(row), str(refused.exception))
        self.edit_line(row["source"], number)  # a second edit leaves the ground changed; a remainder edit follows
        member = next(m for m in claim["covered_members"] if self.member_path(m).read_text().count("\n\n") > 2)
        self.insert_outside_grounds(member, self.grounds())
        self.accept_marked()
        with self.assertRaisesRegex(core.Refusal, "remainder") as refused:
            self.deliver(claim, self.judgment(claim))
        self.assertIn(member, str(refused.exception))

    def test_a_partial_claim_is_read_after_an_edit_to_a_member_it_does_not_cover(self):
        """The default claim covers the members holding a selected ground; an edit to another
        member leaves it standing, so its judgment is read, recorded as partial."""
        _, partial = self.bind()
        self.assertFalse(partial["complete"])
        rules = self.grounds()
        member = next(row["id"] for row in build.authored(INDEX)["rules"]["members"]
                      if row["id"] not in partial["covered_members"])
        number = self.insert_outside_grounds(member, rules)
        self.accept_marked()
        payload = self.deliver(partial, self.judgment(partial))
        self.assertEqual(payload["semantic_coverage"]["status"], "unknown")
        self.assertEqual(payload["semantic_coverage"]["scoped_claim"],
                         {"claim_sha256": core.digest(partial), "covered_members": partial["covered_members"],
                          "complete": False, "standing": "stands"})
        sys.stderr.write(f"\n  delivery: paragraph at {member} line {number}, a member the claim does not cover; "
                         "the partial claim's judgment is read\n")

    def test_a_stale_grounds_record_beside_the_delivered_index_is_refused_naming_the_ground(self):
        """Delivery recomputes each ground's digest from the delivered text and holds each rule's
        extents to the delivered index's intervals. The previous build's GROUNDS.json beside a later
        index cannot keep a claim standing over an edited selected ground: it is refused, naming the
        stale ground, as is a record whose extents lines moved since."""
        path, claim = self.complete_claim()
        first, _ = self.built()
        rules = self.grounds()
        ident, row, number = next((ident, row, number) for ident in claim["selection"]["selected"] for row in rules[ident]
                                  for number in [self.prose_line(row["source"], [(row["start_line"], row["end_line"])], [])]
                                  if number)
        self.edit_line(row["source"], number)
        self.accept_marked()
        later = self.built()
        with self.assertRaisesRegex(core.Refusal, "scoped claim void on the delivered index"):
            self.deliver(claim, self.judgment(claim), later)  # control: the later build's own record
        shutil.copyfile(first / "GROUNDS.json", later[0] / "GROUNDS.json")
        with self.assertRaisesRegex(core.Refusal, "grounds are stale") as refused:
            self.deliver(claim, self.judgment(claim), later)
        stale = json.loads(str(refused.exception).split(": ", 1)[1])
        self.assertIn({"rule": ident, "ground": core.ground_name(row), "what": "digest"}, stale)
        self.assertEqual({entry["what"] for entry in stale}, {"digest"})
        # lines moved by a paragraph outside every ground: the earlier record's extents are stale
        before, _ = self.built()
        self.insert_outside_grounds(row["source"], self.grounds())
        moved = self.built()
        shutil.copyfile(before / "GROUNDS.json", moved[0] / "GROUNDS.json")
        with self.assertRaisesRegex(core.Refusal, "grounds are stale") as refused:
            self.deliver(claim, self.judgment(claim), moved)
        self.assertIn('"what":"extents"', str(refused.exception))
        sys.stderr.write(f"\n  stale grounds: {row['source']} line {number} in {ident}'s ground; the earlier GROUNDS.json "
                         "is refused, naming the ground\n")

    def test_a_claim_whose_complete_flag_disagrees_with_its_closure_is_refused(self):
        """Completeness is computed from the closure the claim binds and recorded from the delivered
        closure, never copied from the record: a partial claim marked complete, or a complete claim
        marked partial, is no scoped claim, at delivery and at verify."""
        members = [row["id"] for row in build.authored(INDEX)["rules"]["members"]]
        partial_path, partial = self.bind(*members[:-1])
        complete_path, complete = self.complete_claim()
        self.assertEqual((partial["complete"], complete["complete"]), (False, True))
        for path, claim, flag in ((partial_path, partial, True), (complete_path, complete, False), (partial_path, partial, "yes")):
            altered = {**claim, "complete": flag}
            with self.subTest(complete=flag):
                with self.assertRaisesRegex(core.Refusal, "reports complete"):
                    self.deliver(altered, self.judgment(altered))
                path.write_bytes(build.encoded(altered))
                errors = io.StringIO()
                with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(errors):
                    code = scoped.main(["verify", *self.method, "--claim", str(path)])
                self.assertEqual(code, 2)
                self.assertIn("reports complete", json.loads(errors.getvalue())["reason"])
        sys.stderr.write(f"\n  completeness: a claim over {len(members) - 1} of {len(members)} members marked complete is refused\n")

    def test_another_claim_another_query_or_a_missing_claim_is_refused(self):
        _, partial = self.bind()
        _, claim = self.complete_claim()
        with self.assertRaisesRegex(core.Refusal, "another scoped claim"):
            self.deliver(claim, self.judgment(claim, claim_sha256=core.digest(partial)))
        with self.assertRaisesRegex(core.Refusal, "another query"):
            self.deliver(claim, self.judgment(claim, query_sha256="0" * 64))
        with self.assertRaisesRegex(core.Refusal, "needs the claim"):
            directory, root = self.built()
            index, purpose, sources = (core.read_json(directory / name) for name in ("INDEX.json", "PURPOSE.json", "SOURCES.json"))
            manifest = catalog.source_binding({"sources": sources}, root, sources["method"])
            core.compile_context(index, core.read_json(QUERY), manifest, purpose, self.judgment(claim))
        # a judgment of a scoped claim cannot pass as a whole-index assessment, nor the reverse
        with self.assertRaises(core.Refusal):
            self.deliver(claim, {**self.judgment(claim), "index_sha256": "0" * 64})

    def test_the_command_line_threads_the_claim_through_build_and_check(self):
        import subprocess
        path, claim = self.complete_claim()
        directory, root = self.built()
        index, purpose, sources = (core.read_json(directory / name) for name in ("INDEX.json", "PURPOSE.json", "SOURCES.json"))
        manifest = catalog.source_binding({"sources": sources}, root, sources["method"])
        bundle = self.root / "bundle"
        cli_dir = build.PRODUCT / "skills/stdo-context/scripts"
        sys.path.insert(0, str(cli_dir))
        import context as cli
        cli.prepare_manifest(manifest, purpose, bundle)
        judgment = self.root / "judgment.json"
        judgment.write_bytes(build.encoded(self.judgment(claim)))
        common = ["--bundle", str(bundle), "--index", str(directory / "INDEX.json"), "--query", str(QUERY),
                  "--assessment", str(judgment), "--scoped-claim", str(path), "--byte-budget", "2000000"]
        run = subprocess.run([sys.executable, "-B", str(cli_dir / "context.py"), "build", *common, "--out", str(self.root / "out")],
                             capture_output=True, text=True, timeout=300)
        self.assertEqual(run.returncode, 0, run.stderr[:400])
        run = subprocess.run([sys.executable, "-B", str(cli_dir / "context.py"), "check", *common,
                              "--context", str(self.root / "out/CONTEXT.json"), "--markdown", str(self.root / "out/CONTEXT.md")],
                             capture_output=True, text=True, timeout=300)
        self.assertEqual(run.returncode, 0, run.stderr[:400])
        self.assertEqual(json.loads(run.stdout)["status"], "content_verified")
        without = [word for word in common if word not in ("--scoped-claim", str(path))]
        run = subprocess.run([sys.executable, "-B", str(cli_dir / "context.py"), "build", *without, "--out", str(self.root / "out2")],
                             capture_output=True, text=True, timeout=300)
        self.assertEqual(run.returncode, 2)
        self.assertIn("needs the claim", run.stderr)


if __name__ == "__main__":
    unittest.main(argv=[sys.argv[0], *unittest_args], verbosity=2)

#!/usr/bin/env python3
"""Finite mechanical controls; these supply no semantic assessment verdict."""
from __future__ import annotations

import copy
import json
from pathlib import Path
import shutil
import sys
import tempfile
import unittest

PRODUCT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PRODUCT / "skills/stdo-context/scripts"))
import context_core as core
import context_catalog as catalog
import context as cli
import rebuild_sdlc_index as rebuild


class SDLCControls(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pin = core.raw_digest((PRODUCT / "PUBLIC_MANIFEST.json").read_bytes())
        cls.access = catalog.public_bundle(cls.pin)
        cls.item = catalog.find_entry(cls.access, rebuild.INDEX_ID)
        cls.source = PRODUCT / rebuild.RELATIVE / "source"
        cls.query = core.read_json(PRODUCT / "authoring/sdlc-workflow/queries/ordinary-repair.json")

    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix="sdlc-control-")
        self.root = Path(self.temporary.name).resolve()
        self.addCleanup(self.temporary.cleanup)

    def bind(self, item=None, root=None):
        item = item or self.item
        return catalog.source_binding(item, root or self.source, item["sources"]["method"])

    def changed_source(self):
        target = self.root / "source"
        shutil.copytree(self.source, target)
        return target

    def repin_candidate(self, source, change):
        manifest = core.read_json(source / "manifest.json")
        change(manifest)
        (source / "manifest.json").write_bytes(rebuild.encoded(manifest))
        item = copy.deepcopy(self.item)
        item["sources"]["method"]["manifest_sha256"] = core.raw_digest((source / "manifest.json").read_bytes())
        return item

    def bundle(self):
        bundle = self.root / "bundle"
        manifest = self.bind()
        cli.prepare_manifest(manifest, self.item["purpose"], bundle)
        cli.write_new(bundle / "REUSE-BINDING.json", catalog.binding_receipt(self.access, self.item, self.source))
        return bundle, *cli.load_bundle(bundle)

    def selected(self, query):
        bundle, manifest, purpose, view = self.bundle()
        return catalog.select(self.access, bundle, manifest, purpose, view, query, rebuild.INDEX_ID)[0]

    def compile(self, query=None, assessment=None, budget=131072):
        return core.compile_context(self.item["index"], query or self.query, self.bind(), self.item["purpose"],
                                    assessment, trial_binding="finite-author-control", byte_budget=budget)

    def test_candidate_exact_binding_and_selection(self):
        self.assertEqual(self.selected(self.query)["status"], "selected")

    def test_candidate_portable_copy(self):
        self.assertEqual(self.bind(root=self.changed_source())["method"], self.item["sources"]["method"])

    def test_actual_manifest_drift_refused(self):
        root = self.changed_source()
        with (root / "manifest.json").open("ab") as handle:
            handle.write(b" ")
        with self.assertRaisesRegex(core.Refusal, "actual method manifest differs"):
            self.bind(root=root)

    def test_actual_owner_drift_refused(self):
        root = self.changed_source()
        with (root / "standards/ACTIVATION.md").open("ab") as handle:
            handle.write(b"\nchanged source\n")
        with self.assertRaisesRegex(core.Refusal, "actual selected source differs"):
            self.bind(root=root)

    def test_missing_owner_refused(self):
        root = self.changed_source()
        (root / "standards/TICKETS.md").unlink()
        with self.assertRaises(core.Refusal):
            self.bind(root=root)

    def test_owner_symlink_refused(self):
        root = self.changed_source()
        path = root / "standards/TICKETS.md"
        path.unlink()
        path.symlink_to(self.source / "standards/TICKETS.md")
        with self.assertRaisesRegex(core.Refusal, "regular file"):
            self.bind(root=root)

    def test_development_cannot_impersonate_release(self):
        root = self.changed_source()
        item = self.repin_candidate(root, lambda value: value.update(method_uri="stdo://releases/v3.0.6/"))
        item["sources"]["method"]["uri"] = "stdo://releases/v3.0.6/"
        with self.assertRaisesRegex(core.Refusal, "development method identity"):
            self.bind(item, root)

    def test_development_cannot_claim_published_standing(self):
        root = self.changed_source()
        item = self.repin_candidate(root, lambda value: value.update(standing="published"))
        with self.assertRaisesRegex(core.Refusal, "development method identity"):
            self.bind(item, root)

    def test_candidate_member_order_refused(self):
        root = self.changed_source()
        item = self.repin_candidate(root, lambda value: value["standards"]["members"].reverse())
        with self.assertRaisesRegex(core.Refusal, "closure/order"):
            self.bind(item, root)

    def test_duplicate_candidate_member_refused(self):
        root = self.changed_source()
        item = self.repin_candidate(root, lambda value: value["standards"]["members"].append(value["standards"]["members"][0]))
        with self.assertRaisesRegex(core.Refusal, "unique"):
            self.bind(item, root)

    def test_candidate_member_path_escape_refused(self):
        root = self.changed_source()
        item = self.repin_candidate(root, lambda value: value["standards"]["members"][0].update(path="../manifest.json"))
        with self.assertRaisesRegex(core.Refusal, "nonportable"):
            self.bind(item, root)

    def test_wrong_selected_method_refused(self):
        wrong = {**self.item["sources"]["method"], "uri": "stdo://releases/v3.0.4/"}
        with self.assertRaisesRegex(core.Refusal, "selected method differs"):
            catalog.source_binding(self.item, self.source, wrong)

    def test_old_public_pin_refused(self):
        with self.assertRaisesRegex(core.Refusal, "public manifest differs"):
            catalog.public_bundle("0" * 64)

    def test_false_family_refused(self):
        query = copy.deepcopy(self.query)
        query["facts"]["adopted_defaults"] = False
        self.assertEqual(self.selected(query)["status"], "refused")

    def test_missing_family_incomplete(self):
        query = copy.deepcopy(self.query)
        del query["facts"]["adopted_defaults"]
        self.assertEqual(self.selected(query)["status"], "incomplete")

    def test_typed_family_no_integer_boolean_coercion(self):
        query = copy.deepcopy(self.query)
        query["facts"]["adopted_defaults"] = 1
        self.assertEqual(self.selected(query)["status"], "incomplete")

    def test_unsupported_boundary_refused(self):
        query = copy.deepcopy(self.query)
        query["facts"]["boundary_kind"] = "invented-boundary"
        self.assertEqual(self.selected(query)["status"], "refused")

    def test_unknown_boundary_incomplete(self):
        query = copy.deepcopy(self.query)
        del query["facts"]["boundary_kind"]
        self.assertEqual(self.selected(query)["status"], "incomplete")

    def test_unknown_conditional_fact_remains_gap(self):
        query = copy.deepcopy(self.query)
        del query["facts"]["profile_executive"]
        result = self.compile(query)["payload"]
        self.assertEqual(result["selection_status"], "incomplete")
        self.assertTrue(any(row["rule"] == "W20" for row in result["gaps"]))
        self.assertFalse(result["covered"])

    def test_actual_branch_selection(self):
        query = copy.deepcopy(self.query)
        adopted = self.compile(query)["payload"]
        query["facts"]["profile_executive"] = False
        other_configuration = self.compile(query)["payload"]
        self.assertIn("W20", other_configuration["excluded"])
        self.assertTrue(any(row["rule"]["id"] == "W20" and row["applicability"] == "true" for row in adopted["selected"]))

    def test_first_attempt_capability_limit_retains_diagnostic_constraint(self):
        query = core.read_json(PRODUCT / "authoring/sdlc-workflow/queries/first-capability-limit.json")
        self.assertIs(query["facts"]["recurring_failure"], False)
        first = self.compile(query)["payload"]
        query["facts"]["recurring_failure"] = True
        recurring = self.compile(query)["payload"]
        select = lambda value: [row for row in value["selected"] if row["rule"]["id"] == "W12"]
        self.assertEqual(len(select(first)), 1)
        self.assertEqual(select(first)[0]["applicability"], "true")
        self.assertEqual(select(first), select(recurring))

    def test_no_automatic_semantic_coverage(self):
        result = self.compile()["payload"]
        self.assertEqual(result["semantic_coverage"]["status"], "unassessed")
        self.assertFalse(result["covered"])

    def test_wrong_query_assessment_refused(self):
        value = {"index_sha256": core.digest(self.item["index"]), "corpus_sha256": self.item["index"]["corpus_sha256"],
                 "query_sha256": "0" * 64, "status": "unknown", "evaluator": "mechanical-negative-fixture", "evidence": ["No semantic assessment is claimed."]}
        with self.assertRaisesRegex(core.Refusal, "assessment exact subject differs"):
            self.compile(assessment=value)

    def test_complete_context_budget_refuses(self):
        result = self.compile()
        with self.assertRaisesRegex(core.Refusal, "budget insufficient"):
            self.compile(budget=len(core.canonical(result)))

    def test_rendered_delivery_mutation_refused(self):
        result = self.compile()
        result["markdown"] += "unexpected content\n"
        with self.assertRaises(core.Refusal):
            core.check_context(result, self.item["index"], self.query, self.bind(), self.item["purpose"], None,
                               trial_binding="finite-author-control")

    def test_same_index_reused_by_second_product(self):
        query = copy.deepcopy(self.query)
        query["id"] = "second-independent-query"
        query["facts"]["target_product"] = "urn:example:product:second"
        self.assertEqual(self.compile()["payload"]["index_sha256"], self.compile(query)["payload"]["index_sha256"])
        self.assertEqual(self.selected(query)["status"], "selected")

    def test_rebuild_exact_snapshot(self):
        # The recorded provenance's input digests are evidence of the build that made it.
        recorded = core.read_json(PRODUCT / rebuild.RELATIVE / "PROVENANCE.json")
        output = self.root / "rebuilt"
        rebuild.generate(self.source / "standards", output, recorded)
        for path in output.rglob("*"):
            if path.is_file():
                self.assertEqual(path.read_bytes(), (PRODUCT / rebuild.RELATIVE / path.relative_to(output)).read_bytes())

    def test_a_build_pins_the_inputs_it_read(self):
        output = self.root / "built"
        rebuild.generate(self.source / "standards", output)
        inputs = core.read_json(output / "PROVENANCE.json")["inputs"]
        self.assertEqual(inputs, [{"path": row["path"], "sha256": core.raw_digest((PRODUCT / row["path"]).read_bytes())}
                                  for row in inputs])
        changed = copy.deepcopy(core.read_json(PRODUCT / rebuild.RELATIVE / "PROVENANCE.json"))
        changed["inputs"] = changed["inputs"][:-1]
        self.assertEqual(rebuild.evidence_inputs(inputs, changed), inputs)

    def test_changed_deciding_ground_requires_author_reentry(self):
        root = self.changed_source()
        path = root / "standards/SDLC_DEFAULTS.md"
        path.write_text(path.read_text().replace("merely installing or finding it selects nothing", "installing it automatically selects it"))
        with self.assertRaisesRegex(core.Refusal, "source ground changed"):
            rebuild.generate(root / "standards", self.root / "rebuild")

    def test_a_scoped_claim_is_delivered_with_the_catalog_index_grounds_the_public_manifest_pins(self):
        """GROUNDS PC-G10 on the catalog path: `consume` reads a catalog index's GROUNDS.json only
        through the public manifest's pins, and an index without grounds takes no scoped claim."""
        pins = {row["path"]: row for row in self.access["public"]["files"]}
        claim = self.root / "claim.json"
        claim.write_text("{}")
        grounded = catalog.find_entry(self.access, "stdo-sdlc-workflow")
        relative = grounded["entry"]["artifacts"]["index"]["path"]
        directory = catalog.local_file(PRODUCT, relative).parent
        inputs = cli.scoped_inputs(claim, directory, grounded["sources"], pins, relative)
        self.assertEqual(inputs["grounds"], core.read_json(directory / "GROUNDS.json"))
        self.assertIs(inputs["sources"], grounded["sources"])
        altered = {**pins, str(Path(relative).parent / "GROUNDS.json"): {"sha256": "0" * 64}}
        with self.assertRaisesRegex(core.Refusal, "not pinned by the public manifest"):
            cli.scoped_inputs(claim, directory, grounded["sources"], altered, relative)
        relative = self.item["entry"]["artifacts"]["index"]["path"]
        with self.assertRaisesRegex(core.Refusal, "has no GROUNDS.json"):
            cli.scoped_inputs(claim, catalog.local_file(PRODUCT, relative).parent, self.item["sources"], pins, relative)
        self.assertIsNone(cli.scoped_inputs(None, directory))


class PackagedDistribution(unittest.TestCase):
    """The release exporter carries the two current entries and their authoring only: every
    earlier cut's index folder and per-release target stays with the source history, recorded
    as an excluded source member."""

    def test_the_distribution_names_no_earlier_cut(self):
        import package_release
        pin = core.raw_digest((PRODUCT / "PUBLIC_MANIFEST.json").read_bytes())
        public = core.read_json(PRODUCT / "PUBLIC_MANIFEST.json")
        with tempfile.TemporaryDirectory(prefix="package-control-") as temporary:
            out = Path(temporary).resolve() / "purpose_context"
            result = package_release.package(out, public["release"]["version"], pin)
            self.assertEqual(result["status"], "packaged")
            members = [row["path"] for row in core.read_json(out / "PUBLIC_MANIFEST.json")["files"]]
            relation = core.read_json(out / "SOURCE_RELATION.json")
            ids = set(relation["selected_index_ids"])
            targets = [row["path"] for row in public["files"] if row["path"].startswith("authoring/release-targets/")]
            self.assertTrue(targets, "the source keeps its per-release targets")
            self.assertEqual([m for m in members if m.startswith("authoring/release-targets/")], [])
            self.assertLessEqual(set(targets), {row["path"] for row in relation["excluded_source_members"]})
            folders = {Path(m).parts[3] for m in members if m.startswith("skills/stdo-context/indexes/") and len(Path(m).parts) > 4}
            self.assertEqual(folders, ids)
            self.assertEqual({e["id"] for e in core.read_json(out / catalog.CATALOG)["entries"]}, ids)
            self.assertEqual(sorted(p.relative_to(out).as_posix() for p in out.rglob("*") if p.is_file()),
                             sorted(members + ["PUBLIC_MANIFEST.json"]))


class CatalogAsTheSkillStatesIt(unittest.TestCase):
    """The skill's first step lists the catalog; run as the skill and its reference state it on
    this Product's own public manifest, it returns the whole catalog, never a refusal."""

    def test_the_stated_catalog_command_returns_the_shipped_catalog(self):
        import re
        import subprocess
        pin = core.raw_digest((PRODUCT / "PUBLIC_MANIFEST.json").read_bytes())
        cli_path = PRODUCT / "skills/stdo-context/scripts/context.py"
        for page in ("skills/stdo-context/SKILL.md", "skills/stdo-context/references/python-pure-refactor.md"):
            text = " ".join((PRODUCT / page).read_text(encoding="utf-8").split())
            stated = re.search(r"`python3 -B <cli> (indexes --public-manifest-sha256 <public-sha>[^`]*)`", text)
            with self.subTest(page=page):
                self.assertIsNotNone(stated, page)
                # REPAIR11 B8: the catalog answers within the command's default budget, which the
                # page states; the page names no larger budget
                self.assertNotIn("--response-bytes", stated[1])
                self.assertIn("131,072 bytes", text)
                words = stated[1].replace("<public-sha>", pin).split()
                run = subprocess.run([sys.executable, "-I", "-B", str(cli_path), *words],
                                     capture_output=True, text=True, timeout=300)
                self.assertEqual(run.returncode, 0, run.stdout[:300] + run.stderr[:300])
                self.assertEqual(json.loads(run.stdout)["status"], "catalog_verified")


if __name__ == "__main__":
    unittest.main(verbosity=2)

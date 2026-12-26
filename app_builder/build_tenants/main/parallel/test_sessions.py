"""Exercise coordination with tiny disposable files. Leave the actual board untouched."""
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

import sessions


class Sessions(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.product = Path(tmp.name)
        self.tenant = self.product / sessions.TENANT
        kit = self.tenant / "parallel"
        self.tool = kit / "sessions.py"
        self.work = kit / "work"
        for part in [*sessions.COPY, *sessions.CONTROL]:
            src = sessions.PRODUCT / part
            dest = self.product / src.relative_to(sessions.PRODUCT)
            if src.is_dir():
                dest /= "example"
            dest.parent.mkdir(exist_ok=True, parents=True)
            dest.write_text("fixture")
        shutil.copyfile(sessions.HERE / "sessions.py", self.tool)
        self.config = kit / "round.json"
        self.settings = json.loads((sessions.HERE / "round.json").read_text())
        self.configure("assignable")
        lanes = json.loads((sessions.HERE / "lanes.json").read_text())
        for lane in lanes.values():
            if "parallel/g7-v3.json" not in lane["sources"]:
                lane["sources"].append("parallel/g7-v3.json")
            for source in lane["sources"]:
                file = self.tenant / source
                file.parent.mkdir(exist_ok=True, parents=True)
                file.write_text("example")
        (kit / "lanes.json").write_text(json.dumps(lanes))
        (kit / "g7-v3.json").write_text(json.dumps({"format": "multiverse.g7-flow/3"}))
        self.ticket = self.product / ".ai-workspace/tickets/backlog/T-026-example.md"
        self.ticket.parent.mkdir(parents=True, exist_ok=True)
        self.ticket.write_text("decision log")
        self.run_tool("prepare")

    def configure(self, phase):
        self.config.write_text(json.dumps({**self.settings, "phase": phase}))

    def invoke(self, *args):
        return subprocess.run([sys.executable, "-B", self.tool, *args], text=True, capture_output=True)

    def run_tool(self, *args, failure=None):
        result = self.invoke(*args)
        if failure:
            self.assertNotEqual(result.returncode, 0)
            self.assertIn(failure, result.stderr)
        else:
            self.assertEqual(result.returncode, 0, result.stderr)
        return result.stdout.strip()

    def test_concurrent_claims_and_no_reset(self):
        with ThreadPoolExecutor(max_workers=2) as pool:
            codes = list(pool.map(lambda i: self.invoke("start", "simulation", i).returncode, ["x","y"]))
        self.assertEqual(sorted(codes), [0,1])
        self.run_tool("prepare", failure="No reset")
        self.run_tool("start", "simulation", "duplicate", failure="already started")
        self.run_tool("handoff", "simulation", failure="Supply RETURN.md")
        self.run_tool("check", "interaction")

    def test_contract_phase_protects_a_fresh_checkout_and_a_previous_board(self):
        self.run_tool("start", "models", "prior")
        self.configure("contracts")
        for args in [("prepare",), ("refresh",), ("prompt", "analysis"),
                     ("start", "simulation", "new"), ("join", "models")]:
            self.run_tool(*args, failure="T-028")
        self.assertFalse((self.work / "simulation.start.json").exists())
        self.run_tool("check", "models")
        (self.work / "models/RETURN.md").write_text("retained prior work")
        self.run_tool("handoff", "models")
        self.assertTrue((self.work / "models.return.json").exists())
        self.work.rename(self.work.with_name("archive"))
        self.assertIn("T-028", self.run_tool("status"))
        self.run_tool("prepare", failure="T-028")
        self.assertFalse(self.work.exists())

    def test_old_return_uses_the_copy_of_its_own_assignments(self):
        self.run_tool("start", "analysis", "prior")
        self.configure("contracts")
        plan = self.tool.with_name("lanes.json")
        lanes = json.loads(plan.read_text())
        lanes["analysis"]["sources"].append("parallel/new-study.md")
        plan.with_name("new-study.md").write_text("only in the next round")
        plan.write_text(json.dumps(lanes))
        (self.work / "analysis/RETURN.md").write_text("previous assignment")
        self.run_tool("check", "analysis")
        self.run_tool("handoff", "analysis")
        self.run_tool("join", "analysis", failure="T-028")

    def test_assignment_uses_the_shared_boundary_and_one_ticket_per_session(self):
        prompt = self.run_tool("prompt", "analysis")
        self.assertIn("T-031", prompt)
        self.assertIn("ROUND.md", prompt)
        boundary = self.tenant / "parallel/ROUND.md"
        self.assertTrue((self.work / "analysis" / boundary.relative_to(self.product)).is_file())
        boundary.write_text("changed mandate")
        self.run_tool("prompt", "analysis", failure="Shared inputs changed")
        self.settings["assignments"]["analysis"] = "T-029"
        self.configure("assignable")
        self.run_tool("status", failure="one ticket")

    def test_every_prompt_names_the_matching_operation_and_private_kit(self):
        for name, lane in sessions.LANES.items():
            prompt = self.run_tool("prompt", name)
            for token in (self.settings["assignments"][name], "multiverse.g7-flow/3", "parallel/CONTRACT.md",
                          "parallel/g7-v3.json", "Export " + lane["operation"], "parallel/check.mjs " + name):
                self.assertIn(token, prompt)
            self.assertNotRegex(prompt, r"g7-v2|g7-flow/2|[Vv]ersion 2")
            root = self.work / name / sessions.TENANT
            for source in lane["sources"]:
                self.assertTrue((root / source).is_file(), source)

    def test_a_phase_change_cannot_issue_the_previous_kit(self):
        self.work.rename(self.work.with_name("archive"))
        path = self.tool.with_name("lanes.json")
        lanes = json.loads(path.read_text())
        lanes["models"]["sources"].remove("parallel/g7-v3.json")
        path.write_text(json.dumps(lanes))
        self.run_tool("prepare", failure="T-028")
        lanes["models"]["sources"].append("parallel/g7-v3.json")
        path.write_text(json.dumps(lanes))
        self.tool.with_name("g7-v3.json").write_text(json.dumps({"format": "multiverse.g7-flow/2"}))
        self.run_tool("prepare", failure="T-028")
        self.assertFalse(self.work.exists())

    def test_scope_and_source_drift(self):
        self.run_tool("start", "simulation", "x")
        tenant = self.work / "simulation" / sessions.TENANT
        original = tenant / "code/example"
        original.write_text("overwritten")
        self.run_tool("check", "simulation", failure="outside assignment")
        original.write_text("fixture")
        other = tenant / "tests/continuous-models.test.ts"
        other.write_text("wrong owner")
        self.run_tool("check", "simulation", failure="outside assignment")
        other.unlink()
        self.run_tool("check", "simulation")
        (self.tenant / "code/example").write_text("drift")
        self.run_tool("status", failure="Shared inputs changed")

    def test_joint_copy_requires_unchanged_returns(self):
        self.run_tool("join", "interaction", failure="no return")
        for name in ("models", "simulation"):
            self.run_tool("start", name, name)
            root = self.work / name
            (root / "RETURN.md").write_text("local test")
            (root / sessions.territory(name)[2]).write_text(name)
            self.run_tool("handoff", name)
        joint = Path(self.run_tool("join", "models", "simulation"))
        for name in ("models", "simulation"):
            test = Path("tests") / f"continuous-{name}.test.ts"
            self.assertEqual((joint / test).read_text(), name)
            self.assertFalse((self.tenant / test).exists())
        self.assertFalse((joint.parents[1] / "RETURN.md").exists())
        self.run_tool("join", "models", "simulation", failure="No reset")
        (self.work / "models/RETURN.md").write_text("changed")
        self.run_tool("join", "models", failure="changed after return")

    def test_ticket_and_unrelated_page_do_not_invalidate_the_run(self):
        self.run_tool("start", "analysis", "analyst")
        self.ticket.write_text("decision log plus a return")
        (self.product / "specification/unrelated.md").write_text("unrelated")
        (self.work / "analysis/RETURN.md").write_text("scope unchanged")
        self.run_tool("handoff", "analysis")
        self.run_tool("status")

    def test_changed_source_holds_join_but_allows_return_and_replacement(self):
        self.run_tool("start", "simulation", "runner")
        (self.tenant / "code/example").write_text("changed")
        self.run_tool("refresh", failure="active")
        self.run_tool("start", "analysis", "x", failure="Shared inputs changed")
        (self.work / "simulation/RETURN.md").write_text("old inputs")
        self.run_tool("handoff", "simulation")
        self.run_tool("join", "simulation", failure="Shared inputs changed")
        self.run_tool("refresh")
        self.assertIn("prepared", self.run_tool("status"))
        kept = list(self.work.parent.glob(".previous-*/simulation/RETURN.md"))
        self.assertEqual(len(kept), 1)
        self.assertEqual(kept[0].read_text(), "old inputs")
        self.assertEqual((self.work / "simulation" / sessions.TENANT / "code/example").read_text(), "changed")

    def test_absent_shared_source_does_not_erase_a_private_return(self):
        self.run_tool("start", "models", "planner")
        (self.tenant / "code/simulation/time.ts").unlink()
        (self.work / "models/RETURN.md").write_text("original clock")
        self.run_tool("check", "models")
        self.run_tool("handoff", "models")
        self.run_tool("join", "models", failure="Missing reference")

    def test_each_capability_has_one_owner(self):
        plan = self.tool.with_name("lanes.json")
        lanes = json.loads(plan.read_text())
        lanes["models"]["capabilities"].append("09 Duplicate")
        plan.write_text(json.dumps(lanes))
        self.run_tool("status", failure="exactly one owner")


if __name__ == "__main__":
    unittest.main()

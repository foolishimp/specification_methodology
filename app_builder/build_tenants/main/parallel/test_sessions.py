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
        for filename in ("sessions.py", "lanes.json"):
            shutil.copyfile(sessions.HERE / filename, kit / filename)
        for lane in sessions.LANES.values():
            for source in lane["sources"]:
                file = self.tenant / source
                file.parent.mkdir(exist_ok=True, parents=True)
                file.write_text("example")
        self.run_tool("prepare")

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

    def test_each_capability_has_one_owner(self):
        plan = self.tool.with_name("lanes.json")
        lanes = json.loads(plan.read_text())
        lanes["models"]["capabilities"].append("09 Duplicate")
        plan.write_text(json.dumps(lanes))
        self.run_tool("status", failure="exactly one owner")


if __name__ == "__main__":
    unittest.main()

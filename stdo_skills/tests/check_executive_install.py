"""Exercise both workspace bindings against a real package, Product and manager.

Run with the same --package, --definition, --stdo, --method-root and
--purpose-context arguments as manage_skills.py install. All test workspaces
are fresh and temporary. Host behaviour needs a separate live observation.
"""
from pathlib import Path
import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
import tempfile
import unittest


EXECUTIVE = Path("skills/stdo-executive")
HOOK = EXECUTIVE / "SKILL.md"
PROCEDURE = EXECUTIVE / "references/EXECUTIVE.md"


class HostInstallation(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name).resolve()
        self.workspace = self.root / "project with spaces"
        self.package = args.package

    def run_installer(self, command, host, receipt=None, refusal=None):
        cmd = [sys.executable, "-IB", self.package / "scripts/manage_skills.py",
               command, "--workspace", self.workspace, "--host", host]
        if receipt:
            cmd += ["--receipt-sha256", receipt]
        else:
            cmd += ["--package", self.package, "--definition", args.definition,
                    "--method-root", args.method_root, "--stdo", args.stdo,
                    "--purpose-context", args.purpose_context]
            if args.purpose_context_sha256:
                cmd += ["--purpose-context-sha256", args.purpose_context_sha256]
        run = subprocess.run(cmd, capture_output=True, text=True, timeout=90)
        self.assertEqual(run.returncode, 2 if refusal else 0, run.stderr or run.stdout)
        if refusal:
            self.assertIn(refusal, json.loads(run.stderr)["error"])
        else:
            return json.loads(run.stdout)

    def test_missing_package_members_refused_even_when_reinventoried(self):
        for missing in (HOOK, PROCEDURE):
            with self.subTest(file=missing):
                self.package = self.root / missing.name
                shutil.copytree(args.package, self.package)
                (self.package / missing).unlink()
                inventory = self.package / "INVENTORY.json"
                record = json.loads(inventory.read_bytes())
                record["files"] = [f for f in record["files"] if f["path"] != missing.as_posix()]
                inventory.write_text(json.dumps(record))
                self.run_installer("install", "codex", refusal="Incomplete Skills adapter")
                self.assertFalse(self.workspace.exists())

    def check_direct_entry(self, base, roots):
        """Resolve the guide and native workflow without invoking the hook."""
        (guide,) = [base / root / "GETTING_STARTED.md" for root in roots
                    if (base / root / "GETTING_STARTED.md").is_file()]
        direct = re.findall(r"`(skills/[^`]+/EXECUTIVE\.md)`", guide.read_text())
        self.assertEqual(direct, [PROCEDURE.as_posix()])
        source = Path(__file__).resolve().parents[1]
        self.assertEqual((base / direct[0]).read_bytes(), (source / PROCEDURE).read_bytes())
        wrapper = (base / "skills/stdo-work/SKILL.md").read_text()
        native = args.method_root.resolve() / "plugins/spec/skills/stdo-work/SKILL.md"
        self.assertIn(f"[native workflow]({native.as_uri()})", wrapper)
        self.assertEqual(wrapper.split("---", 2)[1], native.read_text().split("---", 2)[1])

    def test_retired_binding(self):
        inventory = json.loads((self.package / "INVENTORY.json").read_bytes())
        self.assertFalse(any("stdo-project" in Path(item["path"]).parts
                             for item in inventory["files"]))
        dependencies = self.package / "specification/composition/DEPENDENCIES.json"
        recorded = json.loads(dependencies.read_bytes())
        self.assertEqual(set(recorded["components"]), {"purpose_context"})
        provider = self.package / "skills/stdo-context/scripts/provider.py"
        recorded["components"]["visual"] = {}
        stale = self.root / "stale.json"
        stale.write_text(json.dumps(recorded))
        for operation in ("describe", "visual"):
            command = [sys.executable, "-IB", provider, "--configuration", stale, operation]
            check = subprocess.run(command, capture_output=True, text=True, timeout=10)
            self.assertEqual(check.returncode, 2)
            expected = "Expected only the Purpose Context" if operation == "describe" else "invalid choice"
            self.assertIn(expected, check.stderr)
        for host in ("codex", "claude"):
            command = [sys.executable, "-IB", self.package / "scripts/manage_skills.py",
                       "install", "--workspace", self.workspace, "--host", host,
                       "--package", self.package, "--definition", args.definition,
                       "--method-root", args.method_root, "--stdo", args.stdo,
                       "--purpose-context", args.purpose_context, "--visual-root", self.root]
            check = subprocess.run(command, capture_output=True, text=True, timeout=10)
            self.assertEqual(check.returncode, 2)
            self.assertIn("unrecognized arguments: --visual-root", check.stderr)
            self.assertFalse(self.workspace.exists())

    def test_stale_dependency_refuses_before_write(self):
        self.package = self.root / "old selection"
        shutil.copytree(args.package, self.package)
        path = "specification/composition/DEPENDENCIES.json"
        dependencies = self.package / path
        data = json.loads(dependencies.read_bytes())
        data["components"]["visual"] = {}
        dependencies.write_text(json.dumps(data))
        inventory = self.package / "INVENTORY.json"
        record = json.loads(inventory.read_bytes())
        row, = [item for item in record["files"] if item["path"] == path]
        row.update(sha256=hashlib.sha256(dependencies.read_bytes()).hexdigest(),
                   bytes=dependencies.stat().st_size)
        inventory.write_text(json.dumps(record))
        for host in ("codex", "claude"):
            self.run_installer("install", host, refusal="Expected only the Purpose Context")
            self.assertFalse(self.workspace.exists())

    def test_host_bindings(self):
        for host, name in (("codex", ".agents"), ("claude", ".claude")):
            with self.subTest(host=host):
                base = self.workspace / name
                other = base / "skills/user-owned/notes"
                other.parent.mkdir(parents=True)
                other.write_bytes(b"keep")
                plan = self.run_installer("plan", host)
                self.assertIn(EXECUTIVE.as_posix(), plan["roots"])
                self.assertEqual(plan["components"], ["purpose_context"])
                self.assertNotIn("skills/stdo-project", plan["roots"])
                self.assertFalse((base / EXECUTIVE).exists())
                result = self.run_installer("install", host)
                receipt = result["receipt_sha256"]
                # A different installer cannot claim a previous installer's receipt.
                foreign = self.root / "foreign.py"
                foreign.write_bytes((self.package / "scripts/manage_skills.py").read_bytes() + b"\n")
                for action in ("verify", "remove"):
                    check = subprocess.run(
                        [sys.executable, "-IB", foreign, action, "--workspace", self.workspace,
                         "--host", host, "--receipt-sha256", receipt],
                        capture_output=True, text=True, timeout=10)
                    self.assertEqual(check.returncode, 2)
                    self.assertIn("original installer", check.stderr)
                    self.assertTrue((base / PROCEDURE).exists())
                self.run_installer("verify", host, receipt)
                self.check_direct_entry(base, plan["roots"])
                for member in (HOOK, PROCEDURE):
                    source = Path(__file__).resolve().parents[1] / member
                    self.assertEqual((self.package / member).read_bytes(), source.read_bytes())
                    self.assertEqual((base / member).read_bytes(), source.read_bytes())
                # Follow both advertised paths. The direct path must work without hook discovery.
                for entry in (base / HOOK, base / "skills/stdo-work/SKILL.md"):
                    targets = re.findall(r"\]\(([^)]+EXECUTIVE\.md)\)", entry.read_text())
                    self.assertEqual([(entry.parent / t).resolve(strict=True) for t in targets],
                                     [base / PROCEDURE])
                self.assertEqual((base / "skills/stdo-refresh").exists(), host == "claude")
                self.assertFalse((base / "skills/stdo-project").exists())
                for member in (HOOK, PROCEDURE, Path("skills/stdo-work/SKILL.md")):
                    changed = base / member
                    saved = changed.read_bytes()
                    changed.write_bytes(b"local edit")
                    for action in ("verify", "remove"):
                        self.run_installer(action, host, receipt, refusal="Owned files changed")
                        self.assertEqual(changed.read_bytes(), b"local edit")
                    changed.write_bytes(saved)
                self.run_installer("verify", host, receipt)
                self.run_installer("remove", host, receipt)
                self.assertFalse((base / EXECUTIVE).exists())
                self.assertEqual(other.read_bytes(), b"keep")
                (base / EXECUTIVE).mkdir()
                (base / HOOK).write_bytes(b"existing local hook")
                self.run_installer("install", host, refusal="collision")
                self.assertEqual((base / HOOK).read_bytes(), b"existing local hook")
                self.assertFalse((base / "skills/stdo-work").exists())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for field in ("package", "definition", "method-root", "stdo", "purpose-context"):
        parser.add_argument("--" + field, type=Path, required=True)
    parser.add_argument("--purpose-context-sha256")
    args = parser.parse_args()
    unittest.main(argv=[sys.argv[0]], verbosity=2)

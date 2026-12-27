"""Exercise the installed issuer boundary in a fresh throwaway project copy."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

PREFIX = Path(sys.argv.pop(1)).resolve(strict=True)


def pin(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


class Issuance(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name).resolve()
        project = self.root / "trial"
        shutil.copytree(PREFIX / "example", project,
                        ignore=shutil.ignore_patterns(".agents", ".claude", "build_tenants"))
        (project / "build_tenants/main").mkdir(parents=True)
        self.definition = project / "stdo_trial.json"
        self.basis = project / "specification/REFERENCE_FRAME_BASIS.md"
        self.requirement = project / "specification/requirements/GREETING.md"
        self.grant = dict(state="admitted", work="disposable issuer check", admission="1"*64,
                          authority="2"*64, step="control", project=str(self.definition),
                          definition=pin(self.definition), selection=pin(self.basis),
                          method=pin(PREFIX / "store/releases/v3.3.6/manifest.json"),
                          profile="SDLC_DEFAULTS+EXECUTIVE_BASELINE", experiment=True, budget=30000,
                          inputs={"requirement": self.record(self.requirement)})

    def record(self, p):
        return dict(path=str(p.relative_to(self.definition.parent)), sha256=pin(p))

    def ask(self, action, status, **fields):
        path = self.root / "authority.json"
        path.write_text(json.dumps(self.grant))
        proc = subprocess.run([sys.executable, "-IB", PREFIX / "bin/stdo-delivery",
                               "--definition", self.definition, "--issuer-record", path],
                              input=json.dumps(dict(action=action, **fields)), capture_output=True,
                              text=True, timeout=90)
        self.assertEqual(proc.returncode, 2 if status == "held" else 0, (proc.stdout[:200], proc.stderr))
        reply = json.loads(proc.stdout)
        self.assertEqual(reply["status"], status, str(reply)[:200])
        if status == "held":
            self.assertEqual(set(reply), {"status", "reason"})
        return reply

    def test_role_budget_receipt_and_grant(self):
        self.ask("issue", "held", role="worker")
        ok = self.ask("issue", "issued", role="builder")
        self.assertEqual(ok["packet"]["role"], "builder")
        repeated = self.ask("issue", "already_issued", role="builder")
        self.assertEqual(repeated, dict(status="already_issued", receipt=ok["receipt"]))
        self.assertTrue(ok["packet"]["prototype"])
        use = dict(role="builder", receipt=ok["receipt"])
        self.ask("use", "matched", **use)
        self.ask("use", "held", role="builder")
        self.grant["authority"] = "3"*64
        self.ask("use", "held", **use)
        self.grant["budget"] = ok["packet"]["context_bytes"] - 1
        self.ask("issue", "held", role="builder")
        self.grant["budget"] += 1
        self.grant["state"] = "drafted"
        self.ask("issue", "held", role="builder")
        self.grant["state"] = "admitted"
        del self.grant["admission"]
        self.ask("issue", "held", role="builder")

    def test_incomplete_delivery_holds(self):
        ok = self.ask("issue", "issued", role="builder")
        reservation = self.root / (".stdo-issued-" + ok["receipt"])
        reservation.write_bytes(b"partial")
        self.ask("issue", "held", role="builder")
        self.ask("use", "held", role="builder", receipt=ok["receipt"])

    def test_choice_change_and_stale_input(self):
        self.grant.update(step="construct", experiment=False)
        receipt = self.ask("issue", "issued", role="worker")["receipt"]
        before = self.basis.read_bytes()
        self.basis.write_text("Owner chooses a direct alternative.\n")
        self.ask("use", "held", role="worker", receipt=receipt)
        self.grant.update(profile="other", selection=pin(self.basis))
        self.ask("issue", "held", role="worker")
        self.basis.write_bytes(before)
        self.grant.update(profile="SDLC_DEFAULTS+EXECUTIVE_BASELINE", selection=pin(self.basis))
        self.requirement.write_text("Changed")
        self.ask("use", "held", role="worker", receipt=receipt)

    def test_consumer_and_recovery(self):
        for name in ("baseline", "revision", "induction", "observation", "assessment"):
            p = self.definition.parent / name
            p.write_text(name)
            self.grant["inputs"][name] = self.record(p)
        rev = self.grant["inputs"]["revision"]["sha256"]
        self.grant.update(step="choose", consumer="test consumer", assessment="satisfied", assessed=rev)
        for choice in ("keep", "decline", "try"):
            request = dict(choice=choice, next_question="Will the exact revision repeat?", revision=rev)
            self.grant.update(step="choose")
            picked = self.ask("choose", "record", **request)
            self.grant.update(step="resume", decision_sha256=picked["decision_sha256"])
            args = dict(decision=picked["decision"])
            if choice != "try":
                self.assertEqual(self.ask("resume", "no_trial", **args)["disposition"], choice)
        self.ask("resume", "held", **args)
        self.grant["inputs"]["selected"] = self.grant["inputs"]["baseline"]
        self.ask("resume", "held", **args)
        selected = self.definition.parent / "separate-copy"
        shutil.copyfile(self.definition.parent / "revision", selected)
        self.grant["inputs"]["selected"] = self.record(selected)
        self.ask("resume", "held", decision=dict(picked["decision"], next_question="changed"))
        answer = self.ask("resume", "trial_copy_only", **args)
        self.assertEqual(answer["source"], rev)
        self.grant["step"] = "revert"
        self.assertEqual(self.ask("revert", "restore_copy", **args)["source"],
                         self.grant["inputs"]["baseline"]["sha256"])
        self.grant["step"] = "choose"
        for key, value in (("consumer", ""), ("assessed", "0"*64), ("assessment", "indeterminate")):
            previous = self.grant[key]
            self.grant[key] = value
            self.ask("choose", "held", **request)
            self.grant[key] = previous
        del self.grant["authority"]
        self.ask("choose", "held", **request)


if __name__ == "__main__":
    unittest.main(verbosity=2)

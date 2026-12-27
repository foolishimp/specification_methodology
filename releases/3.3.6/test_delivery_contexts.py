"""Exercise a fresh offline prefix after setup-project install stdo_trial.json both.

Run with python3.13 -IB test_delivery_contexts.py /absolute/prefix.
All project writes are confined to a temporary copy. Requires Node 24.
"""
from pathlib import Path
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest

PREFIX = Path(sys.argv.pop(1)).resolve(strict=True)
PROJECT = PREFIX / "example"
MANAGER = PREFIX / "bin/stdo"
METHOD = PREFIX / "store/releases/v3.3.6"
READER = METHOD / "plugins/spec/scripts/read_basis.py"
DEFINITION = PROJECT / "stdo_trial.json"
CYCLE = "From a proof of concept to the next experiment"
ROLES = {
    "executive": ["Derived Executive frame"],
    "worker": ["Derived Worker frame"],
    "builder": ["The runtime owns continuation and re-entry", "Execution authority audit"],
}
HOSTS = {".agents": "AGENTS.md", ".claude": "CLAUDE.md"}


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def invoke(*args, stdin=None, expect=0, cwd=PROJECT):
    env = {k: v for k, v in os.environ.items() if not k.startswith("STDO_")}
    p = subprocess.run(args, input=stdin, text=True, capture_output=True, timeout=120, cwd=cwd, env=env)
    if p.returncode != expect:
        raise AssertionError((args, p.returncode, p.stderr[-500:], p.stdout[-500:]))
    return p.stdout


def frame(role, *flags, definition=DEFINITION, expect=0):
    return json.loads(invoke(sys.executable, "-IB", READER, "frame", "--role", role, *flags,
                             "--definition", definition, "--stdo", MANAGER, expect=expect))


class Delivery(unittest.TestCase):
    def test_fresh_entry(self):
        definition = json.loads(DEFINITION.read_bytes())
        basis, = definition["reference_frame_bases"]
        text = (PROJECT / basis["uri"]).read_text()
        for item in ["EXECUTIVE_BASELINE", "SDLC_DEFAULTS", "Builder context", CYCLE]:
            self.assertIn(item, text)
        template = (METHOD / "standards/templates/PROJECT_REFERENCE_FRAME_BASIS_TEMPLATE.md").read_text()
        self.assertIn("with EXECUTIVE_BASELINE", template)
        self.assertNotIn("does not itself select the optional Executive", template)
        for host, entry in HOSTS.items():
            self.assertIn("read_basis.py frame", (PROJECT / entry).read_text())
            skills = PROJECT / host / "skills"
            work = (skills / "stdo-work/SKILL.md").read_text()
            self.assertIn(READER.as_uri(), work)
            for role in ROLES:
                self.assertIn("--role " + role, work)
            self.assertIn("--prototype", work)
            self.assertIn("frame --role executive",
                          (skills / "stdo-executive/references/EXECUTIVE.md").read_text())

    def test_role_content_and_restart(self):
        for role, owners in ROLES.items():
            for experiment in (False, True):
                flags = ["--prototype"] if experiment else []
                reply = frame(role, *flags)
                self.assertEqual(reply["status"], "checked")
                self.assertEqual(reply["manifest_sha256"], sha((METHOD / "manifest.json").read_bytes()))
                self.assertEqual(reply["definition_sha256"], sha(DEFINITION.read_bytes()))
                self.assertEqual(reply, frame(role, *flags))
                sections = []
                for member in reply["members"]:
                    path = METHOD / member["member_uri"].removeprefix(reply["basis_uri"])
                    self.assertEqual(sha(path.read_bytes()), member["member_sha256"])
                    lines = path.read_bytes().splitlines(keepends=True)
                    for section in member["sections"]:
                        body = b"".join(lines[section["first_line"] - 1:section["last_line"]])
                        self.assertEqual(body, section["text"].encode())
                        self.assertEqual(sha(body), section["sha256"])
                        sections.append(section)
                expected = ["Delivery contexts", role.capitalize() + " context"]
                if experiment:
                    expected.append(CYCLE)
                self.assertEqual([s["heading"] for s in sections], expected + owners)
                self.assertEqual(reply["section_bytes"], sum(len(s["text"].encode()) for s in sections))
                print(role, "experiment" if experiment else "ordinary", reply["section_bytes"], "bytes")

    def test_ticket_read_limit(self):
        catalog = json.loads((METHOD / "standards/frames/FRAME_INPUTS.json").read_bytes())
        for f in catalog["frames"]:
            page = (METHOD / f["path"]).read_bytes()
            self.assertEqual(sha(page), f["sha256"])
            self.assertEqual(len(page), f["bytes"])
            self.assertLessEqual(f["size"]["read_first_bytes"], 20000)
            self.assertLessEqual(f["size"]["adopt_alone_bytes"], 44000)
            if f["id"] == "ticket-build":
                first = sum(r["bytes"] for r in f["routes"] if r["acquire"] == "read_first")
                self.assertEqual(first, f["size"]["read_first_bytes"])
                self.assertEqual(catalog["common_bytes"] + len(page) + first, f["size"]["adopt_alone_bytes"])
                source = (METHOD / "standards/SDLC_DEFAULTS.md").read_bytes()
                start = source.index(b"## Selected default flow\n")
                raw = source[start:source.index(b"\n## ", start) + 1]
                route, = [r for r in f["routes"] if r["anchor"] == "selected-default-flow"]
                self.assertEqual((sha(raw), len(raw)), (route["section_sha256"], route["bytes"]))
                print("ticket-build", first, f["size"]["adopt_alone_bytes"], "bytes")
        self.assertIn("ticket-build", {f["id"] for f in catalog["frames"]})

    def test_changed_pin_and_other_selection(self):
        with tempfile.TemporaryDirectory() as tmp:
            copy = Path(tmp).resolve() / "existing"
            shutil.copytree(PROJECT, copy, ignore=shutil.ignore_patterns(".agents", ".claude"))
            definition = copy / DEFINITION.name
            alt = copy / "specification/REFERENCE_FRAME_BASIS.md"
            before = b"# Existing Product\n\nOwner selects direct work only. No Executive profile.\n"
            alt.write_bytes(before)
            for action in ("plan", "install", "install"):
                invoke(PREFIX / "bin/setup-project", action, definition, "both", cwd=copy)
                self.assertEqual(alt.read_bytes(), before)
            data = json.loads(definition.read_bytes())
            data["constitution"]["stdo"]["basis"]["manifest_sha256"] = "0" * 64
            definition.write_text(json.dumps(data))
            for role in ROLES:
                result = frame(role, definition=definition, expect=1)
                self.assertEqual(result["status"], "refused")
                self.assertNotIn("members", result)

    def test_control_on_each_host(self):
        for host in HOSTS:
            path = PROJECT / host / "skills/stdo-executive/scripts"
            def control(q, code):
                return json.loads(invoke("node", path / "govern.mjs", stdin=json.dumps(q), expect=code))
            envelope = json.loads((path / "executive.json").read_bytes())["envelope"]
            ceiling = envelope["maxInputTokens"]
            for amount, result, code in [(ceiling, "satisfied", 0), (ceiling+1, "falsified", 2)]:
                answer = control(dict(obligation="token-fit", envelope=envelope,
                                      lowerTokens=amount, upperTokens=amount), code)
                self.assertEqual(answer["judgment"], result)
            for name, reason in (("admit", "operator-grant-required"), ("delegate", "builder-required")):
                self.assertEqual(control(dict(obligation=name), 2)["cause"], reason)
            expected = sha(b"hello\n")
            inputs = dict(basis=sha(DEFINITION.read_bytes()), frame="worker", command="replace-exact",
                          authority="trial-only", target="stdout", expected=expected, evidence="captured")
            plan = dict(work=1, attempt=1, effect=inputs, limit=1)
            question = dict(obligation="reconcile", plan=plan, observation=None)
            self.assertEqual(control(question, 2)["judgment"], "indeterminate")
            observation = dict(starts=[plan], actual=expected, reported=expected, used=1)
            question["observation"] = observation
            self.assertEqual(control(question, 0)["judgment"], "satisfied")
            observation["starts"] = [dict(plan, effect=dict(inputs, basis="changed"))]
            self.assertEqual(control(question, 2)["judgment"], "falsified")
            observation.update(starts=[plan], actual=sha(b"Hello\n"))
            self.assertEqual(control(question, 2)["judgment"], "falsified")


if __name__ == "__main__":
    unittest.main(verbosity=2)

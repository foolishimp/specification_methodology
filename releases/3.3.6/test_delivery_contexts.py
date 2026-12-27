"""Exercise a fresh offline prefix after setup-project install stdo_trial.json both.

Run with python3.13 -IB test_delivery_contexts.py /absolute/prefix.
All project writes are confined to a temporary copy. Requires Node 24.
"""
from pathlib import Path
import hashlib
import json
import os
import shutil
import shlex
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
            review = (skills / "stdo-review/SKILL.md").read_text()
            for entry in (work, review):
                self.assertIn(READER.as_uri(), entry)
                self.assertIn("Derived Reviewer frame", entry)
                self.assertIn("Independent assessment", entry)
            self.assertNotIn("--role worker", review)
            self.assertIn("If assigned to issue an independent assessment", review)
            self.assertIn("If assigned as the assessing Reviewer", review)
            self.assertIn("--role executive", review.split("If assigned as the assessing Reviewer")[0])
            self.assertNotIn("--role executive", review.split("If assigned as the assessing Reviewer")[1])
            self.assertIn("only `--role builder`", work)
            self.assertIn("--held-common", work)
            self.assertIn("--context-budget", work)
            self.assertIn("loads no role", work)
            self.assertLess(work.index("--role worker"), work.index("Follow the exact"))
            for relative in ("SKILL.md", "references/EXECUTIVE.md"):
                self.assertIn(host + "/stdo-skills/decision.py --role executive",
                              (skills / "stdo-executive" / relative).read_text())

    def test_startup_drift_names_the_selected_manager(self):
        with tempfile.TemporaryDirectory() as temp:
            project = Path(temp).resolve() / "owner's copy"
            shutil.copytree(PROJECT, project, ignore=shutil.ignore_patterns(".agents", ".claude"))
            setup = PREFIX / "bin/setup-project"
            definition = project / DEFINITION.name
            invoke(setup, "install", definition, "codex", cwd=project)
            entry = project / "CLAUDE.md"
            changed = entry.read_bytes().replace(b"Builder is optional", b"changed startup")
            self.assertNotEqual(changed, entry.read_bytes())
            entry.write_bytes(changed)
            result = subprocess.run([setup, "install", definition.name, "codex"], cwd=project,
                                    capture_output=True, text=True, timeout=120)
            self.assertEqual(result.returncode, 1)
            command = [str(MANAGER), "bootstrap", "--definition", str(definition), "--dry-run"]
            self.assertIn(shlex.join(command), result.stderr)
            preview = json.loads(invoke(*command, cwd=project))
            self.assertTrue(preview["dry_run"])
            self.assertEqual(entry.read_bytes(), changed)

    def test_page_checks_use_installed_manager(self):
        with tempfile.TemporaryDirectory() as temp:
            base = Path(temp).resolve()
            other = base / "stdo"
            other.write_text("#!/bin/sh\nexit 67\n")
            other.chmod(0o755)
            for host in HOSTS:
                launcher = PROJECT / host / "stdo-skills/decision.py"
                for search in ("/usr/bin:/bin", f"{base}:/usr/bin:/bin"):
                    with self.subTest(host=host, search=search):
                        # The page check needs a written names record. Run
                        # the documented sequence in its own project copy.
                        workspace = base / (host + "-" + str(len(search)))
                        shutil.copytree(PROJECT, workspace,
                                        ignore=shutil.ignore_patterns(".agents", ".claude"))
                        definition = workspace / DEFINITION.name
                        env = dict(os.environ, PATH=search)
                        result = subprocess.check_output(
                            [sys.executable, "-IB", launcher, "--manager"],
                            cwd=PROJECT, env=env, text=True, timeout=20)
                        manager = Path(result.rstrip("\n"))
                        self.assertEqual(manager, MANAGER)
                        for action, options in [("status", ["--verify"]), ("record-names", ["--write"]),
                                                ("bootstrap", ["--check"]),
                                                ("check-references", ["--cited", "specification/requirements/GREETING.md"]),
                                                ("check-references", [])]:
                            answer = subprocess.run([manager, action, "--definition", definition, *options],
                                                    cwd=workspace, env=env, capture_output=True, timeout=90)
                            self.assertEqual(answer.returncode, 0, (action, answer.stdout[-400:], answer.stderr[-400:]))
                            if action == "status":
                                self.assertTrue(json.loads(answer.stdout)["valid"])

    def test_transition_entry_selects_only_builder(self):
        # The control executable is installed under stdo-executive. Its
        # location must not send a transition check through coordination.
        for host in HOSTS:
            with self.subTest(host=host):
                command = f"python3.13 -IB {host}/stdo-skills/decision.py --role builder"
                for relative in ("SKILL.md", "references/EXECUTIVE.md"):
                    text = (PROJECT / host / "skills/stdo-executive" / relative).read_text()
                    entry = text.partition("decision.py --role executive")[0]
                    self.assertIn("`" + command + "`", entry)
                    self.assertIn("token-fit", entry)
                    self.assertIn("delegate", entry)
                result = json.loads(invoke(*command.split()))
                self.assertEqual((result["status"], result["mode"], result["role"]),
                                 ("checked", "direct", "builder"))
                self.assertEqual(result["definition_sha256"], sha(DEFINITION.read_bytes()))
                self.assertFalse(result["common"]["included"])
                self.assertFalse(result["prototype"])

    def test_relocated_command_uses_this_project(self):
        with tempfile.TemporaryDirectory() as temp:
            copy = Path(temp).resolve() / "copied project"
            shutil.copytree(PROJECT, copy)
            basis = copy / "specification/REFERENCE_FRAME_BASIS.md"
            original = basis.read_text()
            for host in HOSTS:
                launcher = host + "/stdo-skills/decision.py"
                work = (copy / host / "skills/stdo-work/SKILL.md").read_text()
                self.assertIn("python3.13 -IB " + launcher + " --role worker", work)
                self.assertNotIn(str(DEFINITION), work)
                for selected in (True, False):
                    basis.write_text(original if selected else original.replace(
                                     "SDLC_DEFAULTS+EXECUTIVE_BASELINE", "alternative"))
                    proc = subprocess.run([sys.executable, "-IB", launcher, "--role", "worker"],
                        cwd=copy, capture_output=True, text=True, timeout=120,
                        env={**{k:v for k,v in os.environ.items() if not k.startswith("STDO_")},
                             "PATH":"/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"})
                    result = json.loads(proc.stdout)
                    if selected:
                        self.assertEqual(proc.returncode, 0, proc.stderr)
                        self.assertEqual(result["definition"], str(copy / DEFINITION.name))
                        self.assertEqual(result["project_selection_sha256"], sha(basis.read_bytes()))
                    else:
                        self.assertEqual(proc.returncode, 1, proc.stderr)
                        self.assertEqual(result["reason"], "starter_not_selected")
                        self.assertNotIn("members", result)
            self.assertEqual((PROJECT / "specification/REFERENCE_FRAME_BASIS.md").read_text(), original)

    def test_receipt_cannot_verify_a_copied_project(self):
        with tempfile.TemporaryDirectory() as temp:
            copy = Path(temp).resolve() / "copied project"
            shutil.copytree(PROJECT, copy)
            data = json.loads((copy / DEFINITION.name).read_bytes())
            data["constitution"]["stdo"]["basis"]["manifest_sha256"] = "0" * 64
            (copy / DEFINITION.name).write_text(json.dumps(data))
            for host, client in ((".agents", "codex"), (".claude", "claude")):
                digest = sha((PROJECT / host / "stdo-skills.receipt.json").read_bytes())
                program = copy / host / "stdo-skills/manage_skills.py"
                proc = subprocess.run([sys.executable, "-IB", program, "verify", "--workspace",
                                       copy, "--host", client, "--receipt-sha256", digest],
                                       capture_output=True, text=True, timeout=120)
                self.assertEqual(proc.returncode, 2, (proc.stdout, proc.stderr))
                self.assertIn("Project binding moved", proc.stderr)
                launcher = copy / host / "stdo-skills/decision.py"
                self.assertNotIn("members", json.loads(invoke(sys.executable, "-IB", launcher,
                                     "--role", "worker", expect=1, cwd=copy)))

    def test_direct_and_supervised_routes_are_distinct(self):
        native = METHOD / "plugins/spec"
        routes = [native / "skills/stdo-work/SKILL.md",
                  native / "references/COORDINATED_HANDOFF.md"]
        for host, entry in HOSTS.items():
            root = PROJECT / host
            routes.extend([PROJECT / entry,
                           root / "skills/stdo-work/SKILL.md",
                           root / "skills/stdo-executive/references/EXECUTIVE.md",
                           root / "stdo-skills/GETTING_STARTED.md"])
        for path in routes:
            with self.subTest(path=path):
                text = " ".join(path.read_text().lower().split())
                self.assertIn("direct", text)
                self.assertIn("supervis", text)
                self.assertIn("receipt", text)
                self.assertIn("--role", text)
                self.assertNotIn("only for separate inspection or a project", text)
                self.assertNotIn("use the worker packet for", text)

    def test_direct_entry_and_reuse(self):
        command = [PREFIX / "bin/stdo-delivery", "--definition", DEFINITION]
        for role in ROLES:
            direct = json.loads(invoke(*command, "--role", role))
            complete = frame(role)
            self.assertEqual(direct, frame(role, "--direct"))
            self.assertEqual(direct["members"], complete["members"])
            self.assertEqual(direct["mode"], "direct")
            self.assertEqual(direct["context_bytes"], complete["section_bytes"])
            self.assertLess(direct["context_bytes"], complete["context_bytes"])
            self.assertNotIn("text", direct["declaration"])
            self.assertEqual(direct["common"], dict(included=False, reused=False))
            self.assertNotEqual(direct["role_sha256"], complete["role_sha256"])
            for flags in (["--context-budget", str(direct["context_bytes"] - 1)],
                          ["--section-budget", "0"], ["--prototype", "--reuse", complete["role_sha256"]]):
                held = json.loads(invoke(*command, "--role", role, *flags, expect=2))
                self.assertEqual(set(held), {"status", "reason"})
            first = json.loads(invoke(*command, "--role", role, "--prototype"))
            delta = json.loads(invoke(*command, "--role", role, "--prototype",
                                      "--reuse", direct["role_sha256"]))
            self.assertEqual([s["heading"] for m in delta["members"] for s in m["sections"]], [CYCLE])
            self.assertEqual(first["context_bytes"], direct["context_bytes"] + delta["context_bytes"])
            self.assertNotIn("members", frame(role, "--direct", "--held-common",
                             complete["common"]["sha256"], expect=1))
            print("context", role, direct["context_bytes"], complete["context_bytes"], delta["context_bytes"])

    def test_only_active_project_selection(self):
        with tempfile.TemporaryDirectory() as tmp:
            copy = Path(tmp).resolve() / "selection"
            shutil.copytree(PROJECT, copy, ignore=shutil.ignore_patterns(".agents", ".claude"))
            definition = copy / DEFINITION.name
            basis = copy / "specification/REFERENCE_FRAME_BASIS.md"
            template = METHOD / "standards/templates/PROJECT_REFERENCE_FRAME_BASIS_TEMPLATE.md"
            basis.write_bytes(template.read_bytes())
            self.assertEqual(frame("worker", "--direct", definition=definition)["status"], "checked")
            field = "## Software starter profile\n\nSDLC_DEFAULTS+EXECUTIVE_BASELINE\n"
            self.assertEqual(len(field.splitlines()), 3)
            basis.write_text("---\ntitle: Example\n---\n" + template.read_text()
                             + "\nAppendix\n========\n\n<div>Extra notes</div>\n")
            self.assertEqual(frame("worker", "--direct", definition=definition)["status"], "checked")
            for accepted in (field + "\nOther notes\n-----------\n\nDetails\n",
                             template.read_text() + "\n```md\n" + field + "```\n"):
                basis.write_text(accepted)
                self.assertEqual(frame("worker", "--direct", definition=definition)["status"], "checked")
            for text in (template.read_text() + "\nSoftware starter profile\n-----\n\nalternative\n",
                         template.read_text() + "\nSOFTWARE STARTER PROFILE\n=====\n\nalternative\n",
                         template.read_text() + "\n- alternative or refinement, if selected: custom\n",
                         template.read_text() + "\n- selected projection: another route\n",
                         "<!--\n" + field + "-->\n", "---\n" + field, "", field + field, "```\n" + field + "```\n", field + "declined",
                         "SDLC_DEFAULTS+EXECUTIVE_BASELINE", field.replace("##", "###"),
                         field.replace("EXECUTIVE_BASELINE", "other")):
                basis.write_text(text)
                for flags in ((), ("--direct",)):
                    refusal = frame("worker", *flags, definition=definition, expect=1)
                    self.assertEqual(refusal["reason"], "starter_not_selected")
                    self.assertNotIn("members", refusal)

    def test_project_markdown_boundaries(self):
        with tempfile.TemporaryDirectory() as temp:
            copy = Path(temp).resolve() / "selection"
            shutil.copytree(PROJECT, copy, ignore=shutil.ignore_patterns(".agents", ".claude"))
            definition = copy / DEFINITION.name
            basis = copy / "specification/REFERENCE_FRAME_BASIS.md"
            original = basis.read_text()
            duplicate = "Software starter profile\n------------------------\n\nalternative\n"
            examples = [
                ("list", original + "\n- ~~~\n  example\n  ~~~\n\n" + duplicate, False),
                ("subheading", original.replace("## Direct work", "### Owner exception\n---\n"
                                                 "alternative\n\n## Direct work"), False),
                ("list break", original.replace("## Direct work", "- Owner exception\n---\n"
                                                 "alternative\n\n## Direct work"), False),
                ("indented", original + "\n  ~~~\nexample\n~~~\n\n" + duplicate
                 + "\n~~~\nnote\n~~~\n", False),
                ("literal", original + "\n~~~\n- selected projection: example\n~~~\n", True),
            ]
            for name, text, selected in examples:
                basis.write_text(text)
                for flags in ((), ("--direct",)):
                    with self.subTest(case=name, flags=flags):
                        result = frame("worker", *flags, definition=definition,
                                       expect=0 if selected else 1)
                        if selected:
                            self.assertEqual(result["status"], "checked")
                        else:
                            self.assertIn("starter_not_selected", json.dumps(result))
                            self.assertNotIn("members", result)

    def test_exact_review_commands(self):
        for host in HOSTS:
            for skill in ("stdo-work", "stdo-review"):
                with self.subTest(host=host, skill=skill):
                    guide = (PROJECT / host / "skills" / skill / "SKILL.md").read_text()
                    commands = [shlex.split(line) for line in guide.splitlines()
                                if line.startswith("python3.13 -IB ") and "read_basis.py" in line]
                    self.assertEqual(len(commands), 2)
                    for cmd, member, heading in zip(commands, ["EXECUTIVE_BASELINE", "EVALUATION"],
                                                    ["Derived Reviewer frame", "Independent assessment"]):
                        self.assertEqual(cmd, ["python3.13", "-IB", str(READER), "read", "--definition",
                                               DEFINITION.name, "--stdo", str(MANAGER), "--member",
                                               f"standards/{member}.md", "--heading", heading])
                        reply = json.loads(invoke(*cmd))
                        self.assertIn(heading, json.dumps(reply))

    def test_review_has_a_direct_route(self):
        starter = PROJECT / "specification/REFERENCE_FRAME_BASIS.md"
        for host in HOSTS:
            root = PROJECT / host
            for path in [starter, root / "skills/stdo-review/SKILL.md",
                         root / "skills/stdo-work/SKILL.md",
                         root / "skills/stdo-executive/references/EXECUTIVE.md",
                         root / "stdo-skills/GETTING_STARTED.md"]:
                with self.subTest(path=path):
                    text = " ".join(path.read_text().replace("**", "").split())
                    self.assertIn("Independent review is direct.", text)
                    self.assertIn("Do not request or wait for a Reviewer packet.", text)
                    self.assertIn("separate grant", text)
                    self.assertIn("frozen subject", text)
                    if path.parent.name != "stdo-review":
                        self.assertLess(text.index("Independent review is direct."),
                                        text.index("Only an explicitly supervised step"))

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

    def test_role_declarations_and_cost(self):
        catalog = METHOD / "standards/frames/FRAME_INPUTS.json"
        entries = json.loads(catalog.read_bytes())["frames"]
        reads = {}
        for role in ROLES:
            with self.subTest(role=role):
                named = [r for r in entries if r["id"] == "sdlc-" + role]
                self.assertEqual(len(named), 1, role)
                entry = named[0]
                result = frame(role)
                self.assertEqual(result["catalog_sha256"], sha(catalog.read_bytes()))
                self.assertEqual(result["declaration"]["sha256"], sha((METHOD / entry["path"]).read_bytes()))
                self.assertEqual(result["declaration"]["id"], entry["id"])
                self.assertEqual(result["section_bytes"], entry["size"]["read_first_bytes"])
                targets = {(r["owner"], r["section_sha256"], r["bytes"])
                           for r in entry["routes"] if r["acquire"] == "read_first"}
                actual = {(part["member_uri"].removeprefix(result["basis_uri"]), item["sha256"], len(item["text"].encode()))
                          for part in result["members"] for item in part["sections"]}
                self.assertEqual(actual, targets)
                reads[role] = actual
        combined = set().union(*reads.values())
        total = sum(row[2] for row in combined)
        for role, selected in reads.items():
            size = sum(row[2] for row in selected)
            self.assertLess(size, total)
            print(role, size, "of", total, "unique first-read bytes across the three roles")

    def test_complete_first_use_and_common_reuse(self):
        first = frame("worker")
        common = first["common"]
        declaration = first["declaration"]
        self.assertEqual(sha(common["text"].encode()), common["sha256"])
        readme = (METHOD / "standards/README.md").read_bytes()
        self.assertEqual(common["text"].encode(),
                         readme[readme.index(b"### Common parts of every"):readme.index(b"### Frame index")])
        self.assertEqual(declaration["text"].encode(), (METHOD / declaration["path"]).read_bytes())
        self.assertEqual(first["context_bytes"], declaration["size"]["adopt_alone_bytes"])
        held = ("--held-common", common["sha256"])
        next_role = frame("builder", *held)
        self.assertNotIn("text", next_role["common"])
        self.assertTrue(next_role["common"]["reused"])
        self.assertEqual(next_role["declaration"]["id"], "sdlc-builder")
        self.assertEqual(next_role["context_bytes"] + common["bytes"],
                         next_role["declaration"]["size"]["adopt_alone_bytes"])
        amount = first["context_bytes"]
        self.assertEqual(frame("worker", "--context-budget", str(amount)), first)
        for bad in [("--context-budget", str(amount - 1)), ("--held-common", "0" * 64)]:
            refusal = frame("worker", *bad, expect=1)
            for key in ("members", "common", "declaration"):
                self.assertNotIn(key, refusal)
        print("first Worker", amount, "bytes, subsequent Builder", next_role["context_bytes"], "bytes")

    def test_refine_without_rereading(self):
        role = frame("worker")
        experiment = frame("worker", "--prototype")
        amount = experiment["section_bytes"] - role["section_bytes"]
        self.assertGreater(amount, 0)
        flags = ("--prototype", "--reuse", role["role_sha256"])
        delta = frame("worker", *flags, "--section-budget", str(amount))
        self.assertEqual([s["heading"] for m in delta["members"] for s in m["sections"]], [CYCLE])
        self.assertEqual(delta["section_bytes"], amount)
        self.assertEqual(delta["context_bytes"], amount)
        self.assertNotIn("text", delta["common"])
        self.assertNotIn("text", delta["declaration"])
        self.assertEqual(delta["role_sha256"], role["role_sha256"])
        self.assertEqual(delta["members"][0]["sections"][0], experiment["members"][0]["sections"][-1])
        for target, args in [
            ("worker", (*flags, "--section-budget", str(amount - 1))),
            ("worker", ("--section-budget", str(role["section_bytes"] - 1))),
            ("worker", ("--section-budget", "-1")),
            ("worker", ("--reuse", role["role_sha256"])),
            ("executive", flags),
            ("worker", ("--prototype", "--reuse", "0" * 64)),
        ]:
            refused = frame(target, *args, expect=1)
            self.assertEqual(refused["status"], "refused")
            self.assertNotIn("members", refused)
        self.assertEqual(frame("worker", "--section-budget", str(role["section_bytes"])), role)
        with tempfile.TemporaryDirectory() as tmp:
            copy = Path(tmp).resolve() / "new-project"
            shutil.copytree(PROJECT, copy, ignore=shutil.ignore_patterns(".agents", ".claude"))
            definition = copy / DEFINITION.name
            self.assertEqual(frame("worker", *flags, definition=definition, expect=1)["reason"],
                             "retained_role_mismatch")
            prior = frame("worker", definition=definition)["role_sha256"]
            basis = copy / "specification/REFERENCE_FRAME_BASIS.md"
            original = basis.read_bytes()
            basis.write_bytes(b"# Existing direct project\n")
            self.assertEqual(frame("worker", "--prototype", "--reuse", prior, definition=definition,
                                   expect=1)["reason"], "starter_not_selected")
            basis.unlink()
            missing = frame("worker", definition=definition, expect=1)
            self.assertNotIn("members", missing)
            basis.write_bytes(original)
            prior_bytes = definition.read_bytes()
            definition.write_bytes(prior_bytes + b"\\n")
            malformed = frame("worker", *flags, definition=definition, expect=1)
            self.assertNotIn("members", malformed)
            definition.write_bytes(prior_bytes + b"\n")
            self.assertEqual(json.loads(prior_bytes), json.loads(definition.read_bytes()))
            self.assertEqual(frame("worker", "--prototype", "--reuse", prior, definition=definition,
                                   expect=1)["reason"], "retained_role_mismatch")
        print("extended", role["section_bytes"], "held bytes with", amount, "new bytes")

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
            for role in ROLES:
                for mode in ((), ("--direct",)):
                    reply = frame(role, *mode, definition=definition, expect=1)
                    self.assertEqual(reply["reason"], "starter_not_selected")
            alt.write_bytes((PROJECT / "specification/REFERENCE_FRAME_BASIS.md").read_bytes())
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

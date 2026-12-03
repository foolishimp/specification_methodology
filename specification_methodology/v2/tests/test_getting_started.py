"""Getting Started's New Project recipe, run as written.

The cold review ran the recipe and stopped at its second block on the system
Python; it found no step that says where the Product lives, none that puts the
manifest digest into the definition, no selector for a candidate, and a
`status --verify` that prints every member's digest. These tests run the
recipe's own blocks.
"""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from test_reference_binding import GUIDE, SHIPPED_TEMPLATES, lawful_templates, new_project, run_main

SYSTEM_PYTHON = Path("/usr/bin/python3")


def new_project_text() -> str:
    guide = GUIDE.read_text(encoding="utf-8")
    start = guide.index("\n### New Project\n")
    return guide[start: guide.index("\n## Iterate Requirements\n", start)]


def shell_blocks() -> list[str]:
    return re.findall(r"```sh\n(.*?)```", new_project_text(), re.S)


def outside_heredocs(block: str) -> str:
    """The shell lines of a block without the bodies of its here-documents."""
    kept, closing = [], None
    for line in block.splitlines():
        if closing is not None:
            if line == closing:
                closing = None
            continue
        kept.append(line)
        opened = re.search(r"<<'(\w+)'", line)
        if opened:
            closing = opened[1]
    return "\n".join(kept)


def system_python() -> str | None:
    if not SYSTEM_PYTHON.is_file():
        return None
    try:
        completed = subprocess.run([str(SYSTEM_PYTHON), "--version"], capture_output=True, text=True, timeout=30)
    except OSError:
        return None
    return str(SYSTEM_PYTHON) if completed.returncode == 0 else None


def run_block(block: str, cwd: Path, python: str, **variables: str) -> subprocess.CompletedProcess[str]:
    """Run a block with `STDO_PYTHON`, which Prerequisites sets, naming `python`."""
    environment = {"PATH": "/usr/bin:/bin", "HOME": str(cwd), "STDO_PYTHON": python, **variables}
    return subprocess.run(
        ["/bin/bash", "-c", "set -eu\n" + block], cwd=cwd, env=environment,
        capture_output=True, text=True, timeout=120, check=False,
    )


class NewProjectRecipe(unittest.TestCase):
    def interpreters(self) -> list[str]:
        found = [sys.executable]
        system = system_python()
        if system is not None:
            found.append(system)
        return found

    def test_the_recipe_names_one_interpreter_throughout(self) -> None:
        """Every Python step runs `"$STDO_PYTHON"`, which Prerequisites sets once; no step
        names an interpreter or its version."""
        shell = "\n".join(outside_heredocs(block) for block in shell_blocks())
        self.assertEqual(re.findall(r"(?<![\w/$.-])python3(?:\.\d+)?\b", shell), [])
        self.assertIn('"$STDO_PYTHON" -m venv', shell)
        self.assertIn('"${STDO_PYTHON:?', shell)

    def test_the_asset_names_take_the_tag_of_the_interpreter(self) -> None:
        """REPAIR11 B3: the recipe copies no interpreter tag into an asset's name; it derives
        the tag from the one interpreter Prerequisites sets, so the version is stated once, in
        the release note's Distribution."""
        shell = "\n".join(outside_heredocs(block) for block in shell_blocks())
        self.assertEqual(re.findall(r"cp3\d+|python3\d\d", shell), [])
        derive = re.search(r"^STDO_PYTHON_TAG=.*$", shell, re.M)
        self.assertIsNotNone(derive)
        for name in ("macos-arm64-cp$STDO_PYTHON_TAG.zip", "python$STDO_PYTHON_TAG.txt",
                     "requirements-macos-arm64-cp$STDO_PYTHON_TAG.txt"):
            self.assertIn(name, shell)
        for python in self.interpreters():
            with self.subTest(python=python), tempfile.TemporaryDirectory() as temporary:
                completed = run_block(derive[0] + '\nprintf "%s" "$STDO_PYTHON_TAG"', Path(temporary), python)
                self.assertEqual(completed.returncode, 0, completed.stderr)
                version = subprocess.run([python, "-c", "import sys; print(*sys.version_info[:2], sep='')"],
                                         capture_output=True, text=True, check=True).stdout.strip()
                self.assertEqual(completed.stdout, version)

    def test_the_product_directory_is_set_before_the_first_product_file(self) -> None:
        text = new_project_text()
        self.assertLess(text.index('cd "$STDO_PRODUCT_DIR"'), text.index("./stdo_default.json"))
        self.assertIn("standards/README.md", text)

    def test_the_setup_and_basis_blocks_run_on_each_interpreter(self) -> None:
        """Block two copies the templates; block three binds the basis: the cut, the
        manifest digest and the version line's selector, for a candidate and a release."""
        blocks = shell_blocks()
        setup = next(block for block in blocks if "stdo resolve" in block)
        basis = next((block for block in blocks if '"$STDO_MANIFEST"' in block and "stdo install" not in block), "")
        self.assertTrue(basis, "no block puts the manifest digest into the definition")
        template = SHIPPED_TEMPLATES / "PRODUCT_DEFINITION_TEMPLATE.json"
        frame = SHIPPED_TEMPLATES / "PROJECT_REFERENCE_FRAME_BASIS_TEMPLATE.md"
        stub = (
            "stdo() { case \"$2\" in *DEFINITION_TEMPLATE.json) path=$DEFINITION_TEMPLATE;; "
            "*) path=$FRAME_TEMPLATE;; esac; printf '{\"path\": \"%s\"}\\n' \"$path\"; }\n"
        )
        for python in self.interpreters():
            for version, line in (("3.3.0-rc.9", "3.3.0"), ("3.3.0", "3.3.0")):
                with self.subTest(python=python, version=version), tempfile.TemporaryDirectory() as temporary:
                    root = Path(temporary)
                    product = root / "products" / "loans"
                    variables = {
                        "STDO_VERSION": version, "STDO_CUT": f"v{version}", "STDO_MANIFEST": "ab" * 32,
                        "STDO_PRODUCT_DIR": str(product), "DEFINITION_TEMPLATE": str(template),
                        "FRAME_TEMPLATE": str(frame),
                    }
                    completed = run_block(stub + setup, root, python, **variables)
                    self.assertEqual(completed.returncode, 0, completed.stderr)
                    self.assertEqual((product / "specification/REFERENCE_FRAME_BASIS.md").read_bytes(), frame.read_bytes())
                    completed = run_block(basis, product, python, **variables)
                    self.assertEqual(completed.returncode, 0, completed.stderr)
                    stdo = json.loads((product / "stdo_default.json").read_text(encoding="utf-8"))["constitution"]["stdo"]
                    self.assertEqual(stdo["selector"], f"stdo://channels/{line}")
                    self.assertEqual(stdo["basis"], {"uri": f"stdo://releases/v{version}/", "manifest_sha256": "ab" * 32})
                    self.assertEqual(stdo["adopted"], ["reference-binding"])

    def test_the_system_python_is_reached_or_named(self) -> None:
        if system_python() is None:
            self.skipTest(f"{SYSTEM_PYTHON} is not reachable on this host")
        self.assertIn(system_python(), self.interpreters())


class InterpreterFirst(unittest.TestCase):
    """The rc.11 cut's system-Python home: the version block ran `"$STDO_PYTHON"` before any
    guard, so a home without the CPython the release names printed ": command not found" twice
    and stopped at a guard naming the plugin manifest. The first stop names the interpreter and
    how to get it, before anything else runs, whether the reader starts at Prerequisites or at
    New Project."""

    def prerequisites_block(self) -> str:
        guide = GUIDE.read_text(encoding="utf-8")
        section = guide[guide.index("\n### Prerequisites\n"):]
        section = section[: section.index("\n### ", 1)]
        blocks = re.findall(r"```sh\n(.*?)```", section, re.S)
        self.assertEqual(len(blocks), 1)
        return blocks[0]

    def run_stops(self, script: str) -> subprocess.CompletedProcess[str]:
        with tempfile.TemporaryDirectory() as temporary:
            # a home with the system's tools only, and no interpreter of the version named
            return subprocess.run(["/bin/bash", "-c", script], cwd=temporary, capture_output=True, text=True,
                                  env={"PATH": "/usr/bin:/bin", "HOME": temporary}, timeout=60, check=False)

    def test_a_home_without_the_interpreter_stops_first_at_the_interpreter(self) -> None:
        missing = "3.99"
        version, manager = shell_blocks()[0], shell_blocks()[1]
        version = version.replace("<plugin-root>", str(GUIDE.parents[1]))
        completed = self.run_stops(self.prerequisites_block().replace("<version>", missing) + "\n" + version
                                   + "\n" + manager)
        self.assertNotEqual(completed.returncode, 0)
        self.assertNotIn("command not found", completed.stderr)
        first = completed.stderr.splitlines()[0]
        self.assertIn(f"python{missing}", first)
        self.assertIn(f"brew install python@{missing}", first)
        self.assertIn("Prerequisites", first)

    def test_a_reader_who_starts_at_new_project_is_sent_to_prerequisites(self) -> None:
        version, manager = shell_blocks()[0], shell_blocks()[1]
        version = version.replace("<plugin-root>", str(GUIDE.parents[1]))
        for script in (version + "\n" + manager, manager):
            with self.subTest(script=script[:40]):
                completed = self.run_stops(script)
                self.assertNotEqual(completed.returncode, 0)
                self.assertNotIn("command not found", completed.stderr)
                first = completed.stderr.splitlines()[0]
                self.assertIn("STDO_PYTHON", first)
                # the interpreter, named by the one place that holds its version, and how to get it
                self.assertIn("the CPython the release note names under Distribution", first)
                self.assertIn("Prerequisites", first)
                self.assertIn("Homebrew", first)


class StatusSummary(unittest.TestCase):
    def test_verify_prints_a_summary_and_the_members_on_request(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            _, definition, store = new_project(Path(temporary), lawful_templates())
            base = ("--store", str(store.root), "status", "--definition", str(definition), "--verify")
            code, text = run_main(*base)
            self.assertEqual(code, 0, text)
            report = json.loads(text)
            for field in ("installed", "valid", "failures", "definition_id", "definition", "basis",
                          "manifest_sha256", "path"):
                self.assertIn(field, report)
            self.assertNotIn("members", report["standards"])
            self.assertGreater(report["standards"]["member_count"], 0)
            code, full = run_main(*base, "--members")
            self.assertEqual(code, 0, full)
            members = json.loads(full)["standards"]["members"]
            self.assertEqual(len(members), report["standards"]["member_count"])
            self.assertLess(len(text), len(full))

    def test_stdo_verify_prints_a_summary_and_the_manifest_on_request(self) -> None:
        """REPAIR11 B6: `stdo verify` prints the cut's identity and validity, not the manifest
        (17,998 bytes in the cold review); `--manifest` adds it."""
        with tempfile.TemporaryDirectory() as temporary:
            _, definition, store = new_project(Path(temporary), lawful_templates())
            uri = json.loads(definition.read_text(encoding="utf-8"))["constitution"]["stdo"]["basis"]["uri"]
            code, text = run_main("--store", str(store.root), "verify", uri)
            self.assertEqual(code, 0, text)
            report = json.loads(text)
            for field in ("cut", "uri", "path", "manifest_sha256", "valid", "failures", "release", "standards"):
                self.assertIn(field, report)
            self.assertNotIn("manifest", report)
            self.assertGreater(report["standards"]["member_count"], 0)
            code, full = run_main("--store", str(store.root), "verify", uri, "--manifest")
            self.assertEqual(code, 0, full)
            self.assertEqual(json.loads(full)["manifest"]["release"], report["release"])
            self.assertLess(len(text), len(full))


class EntryCost(unittest.TestCase):
    """REPAIR11 B6: the cold review's entry cost (C9): what a new reader reads before the first page."""

    def test_the_manager_help_routes_to_citing_and_checking(self) -> None:
        code, text = run_main_help("--help")
        self.assertEqual(code, 0)
        self.assertIn("SPEC_METHOD.md, Citing and checking", " ".join(text.split()))
        code, text = run_main_help("check-references", "--help")
        self.assertIn("SPEC_METHOD.md, Citing and checking", " ".join(text.split()))

    def test_the_version_is_found_without_the_release_note(self) -> None:
        """New Project reads the cut's version from the plugin's manifest, which the cut sets."""
        text = new_project_text()
        self.assertIn(".claude-plugin/plugin.json", text)
        version = re.search(r'^STDO_VERSION="\$\(.*plugin\.json"?\)"$', text, re.M)
        self.assertIsNotNone(version, "no line sets STDO_VERSION from the plugin's manifest")
        plugin = GUIDE.parents[1] / ".claude-plugin/plugin.json"
        with tempfile.TemporaryDirectory() as temporary:
            line = version[0].replace("<plugin-root>", str(GUIDE.parents[1]))
            completed = run_block(line + '\nprintf "%s" "$STDO_VERSION"', Path(temporary), sys.executable)
            self.assertEqual(completed.returncode, 0, completed.stderr)
            self.assertEqual(completed.stdout, json.loads(plugin.read_text(encoding="utf-8"))["version"])

    def test_the_contents_label_matches_the_heading(self) -> None:
        guide = GUIDE.read_text(encoding="utf-8")
        contents = guide[guide.index("## Contents"):guide.index("## The Operating Loop")]
        headings = {line.split(" ", 1)[1].strip() for line in guide.splitlines() if re.match(r"#{2,3} ", line)}
        for label, _ in re.findall(r"- \[([^\]]+)\]\(#([^)]+)\)", contents):
            self.assertIn(label, headings)

    def test_the_templates_readme_routes_every_template(self) -> None:
        readme = SHIPPED_TEMPLATES / "README.md"
        text = readme.read_text(encoding="utf-8")
        for template in sorted(SHIPPED_TEMPLATES.rglob("*")):
            if template.is_file() and template != readme:
                with self.subTest(template=template.relative_to(SHIPPED_TEMPLATES).as_posix()):
                    self.assertIn(template.relative_to(SHIPPED_TEMPLATES).as_posix(), text)


def run_main_help(*arguments: str) -> tuple[int, str]:
    import contextlib
    import io
    from stdo_toolchain.cli import main
    output = io.StringIO()
    with contextlib.redirect_stdout(output):
        try:
            main(list(arguments))
        except SystemExit as stop:
            return stop.code or 0, output.getvalue()
    return 0, output.getvalue()


if __name__ == "__main__":
    unittest.main()

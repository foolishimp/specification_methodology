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


def interpreter_shim(directory: Path, python: str) -> Path:
    """A directory whose `python3.13` runs `python`, so a block runs on that interpreter."""
    directory.mkdir(parents=True, exist_ok=True)
    # a script, not a link: the system's python3 is a stub that dispatches on the name it is called by
    shim = directory / "python3.13"
    shim.write_text(f'#!/bin/sh\nexec "{python}" "$@"\n', encoding="utf-8")
    shim.chmod(0o755)
    return directory


def system_python() -> str | None:
    if not SYSTEM_PYTHON.is_file():
        return None
    try:
        completed = subprocess.run([str(SYSTEM_PYTHON), "--version"], capture_output=True, text=True, timeout=30)
    except OSError:
        return None
    return str(SYSTEM_PYTHON) if completed.returncode == 0 else None


def run_block(block: str, cwd: Path, shim: Path, **variables: str) -> subprocess.CompletedProcess[str]:
    environment = {"PATH": f"{shim}:/usr/bin:/bin", "HOME": str(cwd), **variables}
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
        named = {
            token
            for block in shell_blocks()
            for token in re.findall(r"(?<![\w/$.-])python3(?:\.\d+)?\b", outside_heredocs(block))
        }
        self.assertEqual(named, {"python3.13"})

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
                    shim = interpreter_shim(root / "shim", python)
                    product = root / "products" / "loans"
                    variables = {
                        "STDO_VERSION": version, "STDO_CUT": f"v{version}", "STDO_MANIFEST": "ab" * 32,
                        "STDO_PRODUCT_DIR": str(product), "DEFINITION_TEMPLATE": str(template),
                        "FRAME_TEMPLATE": str(frame),
                    }
                    completed = run_block(stub + setup, root, shim, **variables)
                    self.assertEqual(completed.returncode, 0, completed.stderr)
                    self.assertEqual((product / "specification/REFERENCE_FRAME_BASIS.md").read_bytes(), frame.read_bytes())
                    completed = run_block(basis, product, shim, **variables)
                    self.assertEqual(completed.returncode, 0, completed.stderr)
                    stdo = json.loads((product / "stdo_default.json").read_text(encoding="utf-8"))["constitution"]["stdo"]
                    self.assertEqual(stdo["selector"], f"stdo://channels/{line}")
                    self.assertEqual(stdo["basis"], {"uri": f"stdo://releases/v{version}/", "manifest_sha256": "ab" * 32})
                    self.assertEqual(stdo["adopted"], ["reference-binding"])

    def test_the_system_python_is_reached_or_named(self) -> None:
        if system_python() is None:
            self.skipTest(f"{SYSTEM_PYTHON} is not reachable on this host")
        self.assertIn(system_python(), self.interpreters())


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


if __name__ == "__main__":
    unittest.main()

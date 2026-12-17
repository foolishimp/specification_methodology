"""The manager's reference-binding check, steel thread first.

A new Product made by the Getting Started New Project path is checked first;
then one breach of each kind, the lawful neighbour of each, the generated
block and pages, and the places exempt by kind.
"""

from __future__ import annotations

import collections
import contextlib
import hashlib
import importlib.util
import io
import json
import os
import re
import shlex
import shutil
import subprocess
import sys
import tempfile
import unicodedata
import unittest
from pathlib import Path
from typing import Any

from stdo_toolchain.cli import main
from stdo_toolchain.constants import BOOTSTRAP_END, BOOTSTRAP_START
from stdo_toolchain.errors import StdoError
from stdo_toolchain import page as page_model
from stdo_toolchain import reference_binding
from stdo_toolchain import reference_fields
from stdo_toolchain.product_definition import install_bootstrap
from stdo_toolchain.errors import StdoError
from stdo_toolchain.reference_binding import (
    KINDS,
    cited_by,
    exit_status,
    names_path,
    render_citations,
    render_names,
    render_text,
    scan_page,
)
from stdo_toolchain.reference_binding import check_references as check_as_found
from stdo_toolchain.reference_binding import record_names as record_names_as_found
from stdo_toolchain.retarget import exit_status as retarget_exit
from stdo_toolchain.retarget import retarget as retarget_as_found
from stdo_toolchain.store import Store
from test_toolchain import ReleaseFixture, definition_document, run_git

SOURCE = Path(__file__).resolve().parents[2] / "v3/build_tenants/common"
SHIPPED_TEMPLATES = SOURCE / "standards/templates"
GUIDE = SOURCE / "plugins/spec/references/GETTING_STARTED.md"
LINK_CHECK = Path(__file__).resolve().parents[2] / "v3/.ai-workspace/common-build/frame-tools/check_links.py"

# Shipped template -> the page a new Product writes from it.
NEW_PROJECT_PAGES = {
    "PROJECT_REFERENCE_FRAME_BASIS_TEMPLATE.md": "specification/REFERENCE_FRAME_BASIS.md",
    "INTENT_TEMPLATE.md": "specification/INTENT.md",
    "PRODUCT_TEMPLATE.md": "specification/PRODUCT.md",
    "GOALS_TEMPLATE.md": "specification/GOALS.md",
    "requirements/README_TEMPLATE.md": "specification/requirements/README.md",
}
SETUP_TEMPLATES = (
    "AGENTS_TEMPLATE.md",
    "CLAUDE_TEMPLATE.md",
    "PRODUCT_DEFINITION_TEMPLATE.json",
    *NEW_PROJECT_PAGES,
)


def setup_script() -> str:
    """The New Project setup transaction exactly as Getting Started gives it."""
    guide = GUIDE.read_text(encoding="utf-8")
    marker = (
        '"$STDO_FRAME_TEMPLATE_PATH" '
        "./specification/REFERENCE_FRAME_BASIS.md <<'PY'\n"
    )
    start = guide.index(marker) + len(marker)
    end = guide.index("\nPY\n```", start)
    return guide[start:end]


def link_failures(root: Path) -> tuple[list[str], dict[str, int]]:
    """The release tree's link check over `root`: each relative link or anchor that
    does not resolve inside it, and the counts of what was read."""
    spec = importlib.util.spec_from_file_location("check_links", LINK_CHECK)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    tree = module.Tree(root)
    return tree.run(), tree.counts


def reports_of(report: dict) -> list[dict]:
    """Every report the check makes, breach or note, by file and then by line, a line's
    breaches before its notes. BreachesAndNotes tests which class each kind falls in; a test of
    what the check finds reads both."""
    breaches, notes = report["breaches"], report.get("notes", [])
    # the files in the order the check read them: each class keeps that order
    order: dict[str, int] = {}
    for item in breaches:
        order.setdefault(item["path"], len(order))
    for item in notes:
        if item["path"] not in order:
            # a file with notes only takes its place after the files with breaches that sort before it
            order[item["path"]] = max([order[path] for path in order if path < item["path"]] + [-1]) + 0.5
    return sorted(breaches + notes, key=lambda item: (order[item["path"]], item["line"]))


def lines_of(report: dict) -> list[tuple[str, int, str, str]]:
    return [(item["path"], item["line"], item["kind"], item["text"]) for item in reports_of(report)]


def write(path: Path, text: str) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")
    return path


def new_project(
    root: Path, templates: dict[str, bytes], standards: dict[str, bytes] | None = None, schema: bytes | None = None
) -> tuple[Path, Path, Store]:
    """Install a cut that ships `templates`, then make a Product the New Project way.

    The cut is installed into a private store; the definition and frame-basis
    templates are resolved from it and copied by Getting Started's own setup
    transaction; the placeholders are filled; the other page templates are
    written to their pages; `stdo bootstrap` writes the agent files.
    """
    fixture = ReleaseFixture(root)
    # The cut ships the definition schema whose identity the template names.
    write(fixture.project_root / "specification/standards/schemas/product-definition.schema.json", "").write_bytes(
        schema if schema is not None else (SOURCE / "standards/schemas/product-definition.schema.json").read_bytes()
    )
    directory = fixture.project_root / "specification" / "standards" / "templates"
    for name, data in templates.items():
        write(directory / name, "").write_bytes(data)
    for name, data in (standards or {}).items():
        write(fixture.project_root / "specification" / "standards" / name, "").write_bytes(data)
    # the files the template's entrypoints name, as a release ships them
    template = json.loads(templates.get("PRODUCT_DEFINITION_TEMPLATE.json", b"{}") or b"{}")
    for entry in template.get("constitution", {}).get("entrypoints", []):
        member = entry["uri"].partition("#")[0]
        shipped = fixture.project_root / "specification" / member
        if not shipped.exists():
            write(shipped, "").write_bytes((SOURCE / member).read_bytes())
    run_git(fixture.repository, "add", ".")
    run_git(fixture.repository, "commit", "-qm", "setup templates")
    run_git(fixture.repository, "tag", "-a", "v1.0.0-rc.2", "-m", "RC2")
    store = Store(root / "store")
    installed = store.install(str(fixture.repository), "v1.0.0-rc.2")

    project = root / "product"
    resolved = {
        name: store.resolve(f"{installed.uri}standards/templates/{name}")
        for name in templates
    }
    completed = subprocess.run(
        [
            sys.executable,
            "-c",
            setup_script(),
            str(resolved["PRODUCT_DEFINITION_TEMPLATE.json"]),
            str(project / "stdo_default.json"),
            str(resolved["PROJECT_REFERENCE_FRAME_BASIS_TEMPLATE.md"]),
            str(project / "specification/REFERENCE_FRAME_BASIS.md"),
        ],
        cwd=root,
        capture_output=True,
        text=True,
        check=False,
    )
    if completed.returncode:
        raise AssertionError(completed.stderr)

    definition = project / "stdo_default.json"
    document = json.loads(definition.read_text(encoding="utf-8"))
    document["product"]["definition_id"] = "urn:stdo:product-definition:new-product"
    document["product"]["name"] = "New Product"
    document["product"]["bounded_context"] = None
    # The placeholders are filled; the template's other fields stay as copied.
    document["constitution"]["stdo"].update(
        source={"repository": str(fixture.repository)},
        selector="stdo://channels/1.0.0",
        basis={"uri": installed.uri, "manifest_sha256": installed.manifest_sha256},
    )
    document["local_constitution"]["disambiguations"] = []
    document["reference_frame_bases"][0]["authority"] = ["./specification/PRODUCT.md"]
    document["reference_frame_bases"][0]["applies_to"] = [
        "urn:stdo:product-definition:new-product"
    ]
    write(definition, json.dumps(document, indent=2) + "\n")
    for name, page in NEW_PROJECT_PAGES.items():
        if name in resolved and not (project / page).exists():
            write(project / page, "").write_bytes(resolved[name].read_bytes())
    install_bootstrap(definition, store)
    # Getting Started's last setup step: the names record the check judges renames by
    record_names(definition, write=True, store=store)
    return project, definition, store


# A basis member that a new Product's pages cite by the plain form.
BASIS_STANDARDS = {"SPEC_METHOD.md": b"# Spec Method\n\n## Reference binding\n\nThe rule.\n"}


def lawful_templates() -> dict[str, bytes]:
    shipped = {
        name: (SHIPPED_TEMPLATES / name).read_bytes()
        for name in ("AGENTS_TEMPLATE.md", "CLAUDE_TEMPLATE.md", "PRODUCT_DEFINITION_TEMPLATE.json")
    }
    shipped["PROJECT_REFERENCE_FRAME_BASIS_TEMPLATE.md"] = (
        b"# Project Reference-Frame Basis\n\n"
        b"Each frame is adopted from the basis named by the Product Definition. See\n"
        b"SPEC_METHOD, Reference binding.\n"
    )
    shipped["INTENT_TEMPLATE.md"] = b"# Intent\n\nWhat this Product is for.\n"
    shipped["PRODUCT_TEMPLATE.md"] = b"# Product\n\n## Product Terms\n\nThe terms.\n"
    shipped["GOALS_TEMPLATE.md"] = b"# Goals\n\nThe current wave.\n"
    shipped["requirements/README_TEMPLATE.md"] = (
        b"# Requirements\n\n## REQ-NEW-001 First requirement\n\nIt holds.\n"
    )
    return shipped


class NewProjectSteelThread(unittest.TestCase):
    def test_a_new_project_from_lawful_templates_passes(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, _ = new_project(Path(temporary), lawful_templates())
            self.assertIn(BOOTSTRAP_START, (project / "AGENTS.md").read_text())
            report = check_references(definition)
            self.assertEqual(report["breaches"], [])
            self.assertTrue(report["valid"])
            # the shipped definition template records adoption: the rule binds from the first page
            self.assertEqual((report["standing"], report["adoption_recorded"]), ("predicate", True))
            checked = {
                "AGENTS.md",
                "CLAUDE.md",
                "specification/GOALS.md",
                "specification/INTENT.md",
                "specification/PRODUCT.md",
                "specification/requirements/README.md",
            }
            self.assertEqual(set(report["places"]["authored"]), checked)
            # the frame basis the definition locates is checked as a binding place
            self.assertEqual(report["places"]["located-binding-place"], ["specification/REFERENCE_FRAME_BASIS.md"])
            checked.add("specification/REFERENCE_FRAME_BASIS.md")
            # and the definition itself, wherever it lies, as a binding place
            self.assertEqual(report["places"]["binding-place"], ["stdo_default.json"])
            checked.add("stdo_default.json")
            self.assertEqual(report["files_checked"], len(checked))
            self.assertIn("0 breaches in 0 of 8 checked files", render_text(report))
            # the build tenant the definition declares is not written yet: listed, and not a failure
            self.assertEqual(
                report["not_read"],
                [
                    {"path": "build_tenants/default", "reason": "declared, not yet written"},
                    {"path": "build_tenants/default/design", "reason": "declared, not yet written"},
                ],
            )

    def test_a_new_project_from_the_shipped_templates_inherits_only_their_breaches(
        self,
    ) -> None:
        """Everything a new Product breaches comes from the page templates it copied.

        The definition, the generated bootstrap block (which the shipped
        templates carry) and the manager's own writes add none. A shipped
        page template that carries a breach puts it in a new Product at the
        same line, so the shipped templates keep the rule and a new Product
        made from them passes.
        """
        templates = {name: (SHIPPED_TEMPLATES / name).read_bytes() for name in SETUP_TEMPLATES}
        standards = {page.name: page.read_bytes() for page in (SOURCE / "standards").glob("*.md")}
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), templates, standards)
            report = check_references(definition, store=store)
            # the frame basis's citations resolve where the recipe puts the page: in the basis
            self.assertTrue(report["basis_standards"]["read"])
            listing = cited_by(definition, "standards/ACTIVATION.md#closed-result-and-reuse", store=store)
            self.assertEqual(
                [(item["path"], item["form"]) for item in listing["citations"]],
                [("specification/REFERENCE_FRAME_BASIS.md", "plain")] * 4,
            )
            expected = []
            for name, page in NEW_PROJECT_PAGES.items():
                expected.extend(
                    (item.path, item.line, item.kind, item.text)
                    for item in scan_page(
                        templates[name].decode("utf-8"),
                        page=project / page,
                        shown=page,
                    )
                )
            self.assertEqual(sorted(lines_of(report)), sorted(expected))
            self.assertEqual(expected, [])
            self.assertTrue(report["valid"])
            self.assertEqual(
                {path for path, *_ in lines_of(report)} - set(NEW_PROJECT_PAGES.values()),
                set(),
            )

    def test_a_new_project_by_the_recipe_has_no_broken_link_and_no_dead_citation(self) -> None:
        """A Product made by the New Project recipe from the shipped templates.

        The recipe copies the definition and the frame basis, writes the other
        pages from their templates and `stdo bootstrap` writes the agent files.
        Every relative link of the Product resolves inside it, to a file and an
        anchor, and no citation is dead or unresolved. A link to no file, a
        link to no heading and a plain citation of no heading, added to one
        page, are each found.
        """
        templates = {name: (SHIPPED_TEMPLATES / name).read_bytes() for name in SETUP_TEMPLATES}
        standards = {page.name: page.read_bytes() for page in (SOURCE / "standards").glob("*.md")}
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), templates, standards)
            pages = sorted(path.relative_to(project).as_posix() for path in project.rglob("*.md"))
            self.assertEqual(pages, sorted(["AGENTS.md", "CLAUDE.md", *NEW_PROJECT_PAGES.values()]))
            failures, counts = link_failures(project)
            self.assertEqual(failures, [])
            self.assertEqual(counts["files"], len(pages))
            report = check_references(definition, store=store)
            self.assertTrue(report["basis_standards"]["read"])
            self.assertEqual([item for item in lines_of(report) if item[2] == "dead-citation"], [])
            self.assertEqual(report["citations_unresolved"], [])

            goals = project / "specification/GOALS.md"
            text = goals.read_text(encoding="utf-8")
            added = len(text.splitlines()) + 2
            goals.write_text(
                text + "\nSee [the plan](PLAN.md), [Intent](INTENT.md#no-such-heading) and"
                " SPEC_METHOD, No such section.\n",
                encoding="utf-8",
            )
            failures, _ = link_failures(project)
            self.assertEqual(
                failures,
                [
                    f"fail: specification/GOALS.md:{added}: link INTENT.md#no-such-heading names no anchor "
                    "of specification/INTENT.md",
                    f"fail: specification/GOALS.md:{added}: link PLAN.md names nothing in the tree",
                ],
            )
            report = check_references(definition, store=store)
            self.assertEqual(
                [item for item in lines_of(report) if item[2] == "dead-citation"],
                [
                    # a link to a missing page is dead without a fragment too, as the link check finds
                    ("specification/GOALS.md", added, "dead-citation", "PLAN.md"),
                    ("specification/GOALS.md", added, "dead-citation", "INTENT.md#no-such-heading"),
                    ("specification/GOALS.md", added, "dead-citation", "SPEC_METHOD, No such section"),
                ],
            )

    def test_the_guides_copy_and_basis_steps_alone_leave_no_dead_citation(self) -> None:
        """A reader may run the check as soon as the guide names it, after its copy and basis steps.

        The copied definition's bounded context cites
        `./specification/PRODUCT.md#product-terms`, so the guide's copy step
        writes every page that the copied templates cite. The template-copy
        pairs and the basis step are read from the guide, not restated here.
        """
        guide = GUIDE.read_text(encoding="utf-8")
        section = guide[guide.index("\n### New Project\n"):]
        section = section[: section.index("\n## ", 1)]
        resolved = dict(
            re.findall(
                r'(STDO_\w+_PATH)="\$\(\s*stdo resolve \\\s*'
                r'"stdo://releases/\$\{STDO_CUT\}/standards/templates/([^"]+)"',
                section,
            )
        )
        call = re.search(r'"\$STDO_PYTHON" - \\\n(.*?)<<\'PY\'\n', section, flags=re.S).group(1)
        pairs = re.findall(r'"\$(STDO_\w+_PATH)" (\./\S+)', call)
        self.assertEqual(len(pairs), len(resolved))
        basis = re.search(r"<<'PYBASIS'\n(.*?)\nPYBASIS\n", section, flags=re.S).group(1)
        self.assertLess(section.index(basis), section.index("stdo check-references --definition"))
        templates = {name: (SHIPPED_TEMPLATES / name).read_bytes() for name in SETUP_TEMPLATES}
        standards = {page.name: page.read_bytes() for page in (SOURCE / "standards").glob("*.md")}
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            fixture = ReleaseFixture(root)
            write(fixture.project_root / "specification/standards/schemas/product-definition.schema.json", "").write_bytes(
                (SOURCE / "standards/schemas/product-definition.schema.json").read_bytes()
            )
            for name, data in templates.items():
                write(fixture.project_root / "specification/standards/templates" / name, "").write_bytes(data)
            for name, data in standards.items():
                write(fixture.project_root / "specification/standards" / name, "").write_bytes(data)
            for page in (SOURCE / "standards/frames").glob("*.md"):
                write(fixture.project_root / "specification/standards/frames" / page.name, "").write_bytes(page.read_bytes())
            run_git(fixture.repository, "add", ".")
            run_git(fixture.repository, "commit", "-qm", "setup templates")
            run_git(fixture.repository, "tag", "-a", "v1.0.0-rc.2", "-m", "RC2")
            store = Store(root / "store")
            installed = store.install(str(fixture.repository), "v1.0.0-rc.2")
            project = root / "product"
            project.mkdir()
            arguments = []
            for variable, target in pairs:
                arguments += [str(store.resolve(f"{installed.uri}standards/templates/{resolved[variable]}")), target]
            copied = subprocess.run(
                [sys.executable, "-c", setup_script(), *arguments],
                cwd=project, capture_output=True, text=True, check=False,
            )
            self.assertEqual(copied.returncode, 0, copied.stderr)
            bound = subprocess.run(
                [sys.executable, "-c", basis, "./stdo_default.json", "v1.0.0-rc.2", "1.0.0", installed.manifest_sha256],
                cwd=project, capture_output=True, text=True, check=False,
            )
            self.assertEqual(bound.returncode, 0, bound.stderr)
            report = check_references(project / "stdo_default.json", store=store)
            self.assertEqual(lines_of(report), [])
            self.assertEqual((report["valid"], report["standing"]), (True, "predicate"))

    def test_a_new_project_names_its_release_in_one_authored_place(self) -> None:
        """The release, its cut and its manifest digest, is written once: the basis.

        A Product made the New Project way from the shipped definition template
        holds the cut and the digest only in `constitution.stdo.basis`; its
        `$schema` is the schema's identity and names no release, and the
        bootstrap block `stdo bootstrap` generates is not authored. `stdo status
        --verify` and `stdo check-references` pass. Adopting the next release of
        the selected line changes that one value: the basis object, and no
        other byte of the Product.
        """
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            templates = lawful_templates()
            templates["PROJECT_REFERENCE_FRAME_BASIS_TEMPLATE.md"] = (
                SHIPPED_TEMPLATES / "PROJECT_REFERENCE_FRAME_BASIS_TEMPLATE.md"
            ).read_bytes()
            project, definition, store = new_project(root, templates)
            document = json.loads(definition.read_text(encoding="utf-8"))
            self.assertEqual(
                document["$schema"],
                json.loads((SHIPPED_TEMPLATES / "PRODUCT_DEFINITION_TEMPLATE.json").read_text())["$schema"],
            )
            stdo = document["constitution"]["stdo"]

            def authored(value: str) -> list[tuple[str, str]]:
                """Each authored line of the Product that holds `value`."""
                found = []
                for path in sorted(project.rglob("*")):
                    if not path.is_file():
                        continue
                    generated = False
                    for line in path.read_text(encoding="utf-8").splitlines():
                        generated = generated or line.strip() == BOOTSTRAP_START
                        if not generated and value in line:
                            found.append((str(path.relative_to(project)), line.strip()))
                        generated = generated and line.strip() != BOOTSTRAP_END
                return found

            self.assertEqual(
                authored("1.0.0-rc.2"),
                [("stdo_default.json", '"uri": "stdo://releases/v1.0.0-rc.2/",')],
            )
            self.assertEqual(
                authored(stdo["basis"]["manifest_sha256"]),
                [("stdo_default.json", f'"manifest_sha256": "{stdo["basis"]["manifest_sha256"]}"')],
            )
            code, text = run_main("--store", str(store.root), "sync", "--definition", str(definition))
            self.assertEqual(code, 0, text)
            code, text = run_main("--store", str(store.root), "status", "--definition", str(definition), "--verify")
            self.assertEqual(code, 0, text)
            self.assertEqual(json.loads(text)["failures"], [])
            code, text = run_main("--store", str(store.root), "check-references", "--definition", str(definition))
            self.assertEqual(code, 0, text)

            # The next release of the selected line.
            repository = Path(stdo["source"]["repository"])
            write(repository / "specification/standards/SPEC_METHOD.md", "# Spec three\n")
            run_git(repository, "add", ".")
            run_git(repository, "commit", "-qm", "release three")
            run_git(repository, "tag", "-a", "v1.0.0-rc.3", "-m", "RC3")
            run_git(repository, "tag", "-fa", "v1.0.0", "-m", "line three")
            before = {
                str(path.relative_to(project)): path.read_bytes()
                for path in project.rglob("*")
                if path.is_file()
            }
            code, text = run_main("--store", str(store.root), "adopt", "--definition", str(definition), "--dry-run")
            self.assertEqual(code, 0, text)
            plan = json.loads(text)
            self.assertEqual(plan["to"]["cut"], "v1.0.0-rc.3")
            code, text = run_main(
                "--store", str(store.root), "adopt", "--definition", str(definition),
                "--accept-plan-sha256", plan["plan_sha256"],
            )
            self.assertEqual(code, 0, text)
            after = {
                str(path.relative_to(project)): path.read_bytes()
                for path in project.rglob("*")
                if path.is_file()
            }
            self.assertEqual(
                {name for name in before.keys() | after.keys() if before.get(name) != after.get(name)},
                {"stdo_default.json"},
            )
            adopted = json.loads(after["stdo_default.json"])
            self.assertEqual(
                adopted["constitution"]["stdo"]["basis"],
                {"uri": "stdo://releases/v1.0.0-rc.3/", "manifest_sha256": plan["to"]["manifest_sha256"]},
            )
            adopted["constitution"]["stdo"]["basis"] = stdo["basis"]
            self.assertEqual(adopted, document)
            self.assertEqual(authored("1.0.0-rc.2"), [])
            code, text = run_main("--store", str(store.root), "status", "--definition", str(definition), "--verify")
            self.assertEqual(code, 0, text)

    def test_a_schema_identity_the_basis_does_not_ship_fails_closed(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates())
            document = json.loads(definition.read_text(encoding="utf-8"))
            document["$schema"] = "urn:stdo:schema:product-definition:4"
            write(definition, json.dumps(document, indent=2) + "\n")
            code, text = run_main("--store", str(store.root), "status", "--definition", str(definition))
            self.assertEqual(code, 1, text)
            self.assertIn(
                "names schema 'urn:stdo:schema:product-definition:4', but its basis ships",
                " ".join(json.loads(text)["failures"]),
            )

    def test_a_dry_run_reports_the_schema_identity_its_target_does_not_ship(self) -> None:
        """A real adoption refuses a target whose definition schema has another identity;
        the dry run reports the same refusal, and neither installs nor writes."""
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates())
            stdo = json.loads(definition.read_text(encoding="utf-8"))["constitution"]["stdo"]
            repository = Path(stdo["source"]["repository"])
            schema = repository / "specification/standards/schemas/product-definition.schema.json"
            shipped = json.loads(schema.read_text(encoding="utf-8"))
            shipped["$id"] = "urn:stdo:schema:product-definition:4"
            write(schema, json.dumps(shipped, indent=2) + "\n")
            run_git(repository, "add", ".")
            run_git(repository, "commit", "-qm", "release three")
            run_git(repository, "tag", "-a", "v1.0.0-rc.3", "-m", "RC3")
            run_git(repository, "tag", "-fa", "v1.0.0", "-m", "line three")
            before = definition.read_bytes()
            code, text = run_main("--store", str(store.root), "adopt", "--definition", str(definition), "--dry-run")
            self.assertEqual(code, 2, text)
            self.assertIn(
                "names schema 'urn:stdo:schema:product-definition:3', but "
                "stdo://releases/v1.0.0-rc.3/standards/schemas/product-definition.schema.json has identity "
                "'urn:stdo:schema:product-definition:4'",
                json.loads(text)["error"],
            )
            code, text = run_main(
                "--store", str(store.root), "adopt", "--definition", str(definition),
                "--accept-plan-sha256", "0" * 64,
            )
            self.assertEqual(code, 2, text)
            self.assertIn("has identity 'urn:stdo:schema:product-definition:4'", json.loads(text)["error"])
            self.assertFalse(store.is_installed("v1.0.0-rc.3"))
            self.assertEqual(definition.read_bytes(), before)


# T-013 package 1b (move basis): a `retarget` whose plan re-bases a moved text's own links needs `--from-record`, the
# value `stdo record-names --write --receipt <old page>` gave while the text stood at the old place. The tests here
# model the author's step that the hold's correction and the design name: at each `record-names --write` a test makes
# (`record_names` below, the command's own run, then its receipt for every page that stands at its place whole),
# the value each page got is kept, the last one per page, as the author keeps it; `retarget` below passes the value
# kept for the old page, or none. No value is made here: each is one `record-names --write --receipt` gave, before
# the move by hand where the test moves after its record. A test of the value itself calls the commands as found
# (`record_names_as_found`, `retarget_as_found`, the command line) and gives or withholds the value in the open.
RECEIPTS: dict[tuple[str, str], str] = {}


def _receipt_key(definition: Path | str, page: str) -> tuple[str, str]:
    return str(Path(definition).resolve()), os.path.normpath(page.partition("#")[0].removeprefix("./"))


def take_receipts(definition: Path | str, store: Store | None = None) -> dict[str, str]:
    """What `stdo record-names --write --receipt <page>` gives, right after the write, for each page it gives one
    for: a page the record lists, read at its place, holding every name the record keeps of it; the value is
    `_move_basis` of the page and the record's witness of it as written. Read here from the record just written
    and the pages, with the command's own readers, so no second run of the command writes, drops or verifies
    anything (a merged record's repair keeps on its first write what its next drops); `MoveBasis` holds the
    command's receipts equal to these. Each value kept in `RECEIPTS`."""
    del store  # the receipt reads no basis
    with page_model.reading():
        bound = reference_binding.definition_surfaces(definition)
        record = reference_binding._read_names(bound)
        if record is None or record.problem:
            return {}
        pages = reference_binding._read_pages(bound)
        held, _ = reference_binding._held_names(bound, pages, reference_binding._Targets())
    shown = reference_binding._shown(bound.definition, bound.root)
    given = {page: reference_binding._move_basis(shown, page, (record.links or {}).get(page, {}))
             for page, names in record.pages.items() if page in held and not set(names) - held[page]}
    RECEIPTS.update({_receipt_key(definition, page): value for page, value in given.items()})
    return given


def record_names(definition: Path | str, write: bool = False, *arguments: Any, **options: Any) -> dict[str, Any]:
    """`record_names` as found; after a write it asked no receipt of, the receipts an author takes with it
    (`take_receipts`)."""
    result = record_names_as_found(definition, write, *arguments, **options)
    if write and not result["refused"] and not options.get("receipts"):
        take_receipts(definition, options.get("store"))
    return result


def receipt_of(definition: Path | str, old: str) -> str | None:
    """The value the author holds for the old page of a move: the last receipt `record-names` gave for it."""
    return RECEIPTS.get(_receipt_key(definition, old))


def retarget(definition: Path | str, old: str, new: str | None = None, write: bool = False, store: Any = None,
             from_record: str | None = None) -> dict[str, Any]:
    """`retarget` as found; where the test gives no value and the run holds for want of one (`no-value`), run
    again, as the author does, with the value the author holds for the old page (`receipt_of`), where there is
    one. A move that re-bases no own link is so run as before, with no value."""
    try:
        return retarget_as_found(definition, old, new, write, store, from_record=from_record)
    except StdoError as held:
        kept = receipt_of(definition, old)
        if from_record is not None or getattr(held, "listing", {}).get("hold") != "no-value" or kept is None:
            raise
    return retarget_as_found(definition, old, new, write, store, from_record=kept)


def carry_receipts(definition: Path | str, copy: Path | str) -> None:
    """A byte-equal copy of a Product: each value the author holds is of the definition and page from the root and
    of the record's witness, so it holds for the copy's definition as for the original's."""
    source = str(Path(definition).resolve())
    RECEIPTS.update({(str(Path(copy).resolve()), page): value for (held, page), value in list(RECEIPTS.items())
                     if held == source})


# the options of `retarget` that take a value, before its place arguments
_RETARGET_VALUED = ("--definition", "--store", "--from-record")


def run_as_author(*arguments: str) -> tuple[int, str]:
    """The command line as found (`run_main_as_found`); where it is `retarget` given no `--from-record` and it
    holds for want of a value (`no-value`), run again, as the author does, with the value the author holds for the
    old page (`receipt_of`), where there is one, `--from-record` added at the end."""
    code, output = run_main_as_found(*arguments)
    if code != 2 or "retarget" not in arguments or "--from-record" in arguments:
        return code, output
    try:
        listing = json.loads(output[output.index("{"):])
    except ValueError:
        return code, output
    if not isinstance(listing, dict) or listing.get("hold") != "no-value":
        return code, output
    words = list(arguments[arguments.index("retarget") + 1:])
    definition, places = None, []
    while words:
        word = words.pop(0)
        if word in _RETARGET_VALUED:
            value = words.pop(0)
            definition = value if word == "--definition" else definition
        elif not word.startswith("--"):
            places.append(word)
    kept = receipt_of(definition, places[0]) if definition is not None and places else None
    if kept is None:
        return code, output
    return run_main_as_found(*arguments, "--from-record", kept)


# the words a printed `retarget` remedy adds for a move that re-bases the moved text's own links (T-013 CR-2)
VALUE_WORDS = ("where that move re-bases the moved text's own relative links, add `--from-record` with the value "
               "`record-names --write --receipt ")


def run_printed(advice: str, *arguments: str) -> tuple[int, str]:
    """A command a message prints, `arguments` its words as printed but the definition, given as a path the test
    reads: run as printed (`run_main_as_found`), with no value and no retry (T-013 closing review, CR-2). Where it is
    `retarget` and holds for want of a value (`no-value`), three things are asserted before anything else runs: the
    message's own words name that hold and the value taken before the move (`VALUE_WORDS`); the hold wrote no file;
    and its line for a value at hand is the command as run with `--from-record <the value>` added, `--write` kept
    (CR-4). Then the author follows that printed line with the value `record-names --write --receipt` gave for the
    old page before the move (`receipt_of`, which `MoveBasis.receipt` holds equal to the command's own), and that
    run is returned. A run that holds for another reason, or a `no-value` hold with no value kept, is returned as
    run."""
    definition = arguments[arguments.index("--definition") + 1]
    root = Path(definition).parent

    def files() -> dict[Path, bytes]:
        return {path: path.read_bytes() for path in sorted(root.rglob("*")) if path.is_file()}

    before = files()
    code, output = run_main_as_found(*arguments)
    if code != 2 or arguments[:1] != ("retarget",):
        return code, output
    try:
        listing = json.loads(output[output.index("{"):])
    except ValueError:
        return code, output
    if not isinstance(listing, dict) or listing.get("hold") != "no-value":
        return code, output
    assert files() == before, "a hold wrote a file"
    assert VALUE_WORDS in advice, f"the remedy does not say that its move holds without the value: {advice}"
    lines = re.findall(r"`(stdo retarget [^`]*--from-record <the value>)`", listing["error"])
    assert len(lines) == 1, listing["error"]
    # the placeholder is one word of the line, which the author replaces
    words = [word if word != "\0" else "<the value>" for word in shlex.split(lines[0].replace("<the value>", "\0"))[1:]]
    assert words[:2] == ["retarget", "--definition"] and words[3:] == [*arguments[3:], "--from-record", "<the value>"], (
        words, arguments)
    places = [word for index, word in enumerate(arguments[3:], 3)
              if not word.startswith("--") and arguments[index - 1] not in _RETARGET_VALUED]
    kept = receipt_of(definition, places[0]) if places else None
    if kept is None:
        return code, output
    return run_main_as_found(words[0], "--definition", definition,
                             *[kept if word == "<the value>" else word for word in words[3:]])


def keep_names_current(definition: Path | str, store: Store | None = None) -> None:
    """What a Product that records adoption does before each check: `stdo record-names
    --write`, which adds the names its pages hold and the basis names they cite, keeps each
    name they no longer hold that something outside a record cites, and drops or withdraws the
    rest. The class NamesRecord tests the record itself, with `check_as_found`."""
    try:
        document = json.loads(Path(definition).read_text(encoding="utf-8"))
        adopted = RULE in document["constitution"]["stdo"]["adopted"]
    except (OSError, ValueError, KeyError, TypeError):
        return
    if adopted:
        try:
            record_names(definition, write=True, store=store)
        except StdoError:
            pass


def run_main_as_found(*arguments: str) -> tuple[int, str]:
    output = io.StringIO()
    with contextlib.redirect_stdout(output):
        try:
            main(list(arguments))
        except SystemExit as stop:
            return stop.code, output.getvalue()
    raise AssertionError("the command did not exit")


def check_references(definition: Path | str, *arguments: object, **options: object) -> dict:
    keep_names_current(definition, options.get("store"))
    return check_as_found(definition, *arguments, **options)


def run_main(*arguments: str) -> tuple[int, str]:
    if "check-references" in arguments and "--definition" in arguments:
        store = Store(Path(arguments[arguments.index("--store") + 1])) if "--store" in arguments else None
        keep_names_current(arguments[arguments.index("--definition") + 1], store)
    return run_main_as_found(*arguments)


def product(root: Path, **overrides: object) -> Path:
    """A minimal Product tree with one clean page on each surface."""
    document = definition_document(root / "repository", "stdo://releases/v1.0.0/", "0" * 64)
    document["$schema"] = "urn:stdo:schema:product-definition:3"
    document["how"]["build_tenants"][0]["root"] = "./build_tenants/main/"
    document["how"]["build_tenants"][0]["design"] = ["./build_tenants/main/design/#design"]
    document["how"]["build_tenants"][0]["implementation"] = [
        "./build_tenants/main/src/#code",
        "./build_tenants/main/release/",
    ]
    document["ticketing"]["goals"] = "./specification/GOALS.md"
    document["ticketing"]["sprints"] = {"root": "./.ai-workspace/sprints/"}
    document.update(overrides)
    write(root / "stdo_default.json", json.dumps(document, indent=2) + "\n")
    write(root / "specification/INTENT.md", "# Intent\n\nWhy.\n")
    write(root / "specification/PRODUCT.md", "# Product\n\n## Frames\n\nThe frames.\n")
    write(root / "specification/GOALS.md", "# Goals\n\nThe wave.\n")
    write(root / "specification/requirements/README.md", "# Requirements\n\nNone yet.\n")
    write(root / "build_tenants/main/design/README.md", "# Design\n\nThe design.\n")
    write(root / "build_tenants/main/src/main.py", "print('hello')\n")
    write(root / "build_tenants/main/release/README.md", "# Release\n\nThe release.\n")
    write(root / "AGENTS.md", "# Agents\n\nOwned text.\n")
    write(root / "CLAUDE.md", "# Claude\n\nOwned text.\n")
    return root / "stdo_default.json"


# One report of each kind, line by line, with the text the check reports.
BREACHES = [
    ("Stands on release 3.3.0-rc.7 today.", [("release-version", "3.3.0-rc.7")]),
    ("Built on STDO 3.3 for now.", [("release-version", "STDO 3.3")]),
    ("Its manifest digest is " + "ab12" * 16 + ".", [("content-digest", "ab12" * 16)]),
    ("Made at commit 6a81893c4.", [("content-digest", "6a81893c4")]),
    ("Its source input is `9c9626ffd20ea88`.", [("content-digest", "9c9626ffd20ea88")]),
    ("The 3.1 corrective cut follows.", [("release-version", "3.1")]),
    ("Pin v3.3 of the 3.3.x series.", [("release-version", "v3.3"), ("release-version", "3.3.x")]),
    ("Download stdo-v3.3.0-rc.7-manifest.json first.", [("version-in-name", "stdo-v3.3.0-rc.7-manifest.json")]),
    ("The pointer is `policy-v1`.", [("version-in-name", "policy-v1")]),
    ("As SPEC_METHOD §4 Procedures requires.", [("section-number", "§4")]),
    ("Under section 10 of the guide.", [("section-number", "section 10")]),
    ("See [Procedures](../SPEC_METHOD.md#4-procedures).", [("numbered-anchor", "../SPEC_METHOD.md#4-procedures")]),
    ("See [Scope](../SPEC_METHOD.md#scope), a heading it no longer holds.", [("dead-citation", "../SPEC_METHOD.md#scope")]),
    ("## 4. Procedures", [("numbered-heading", "## 4. Procedures")]),
    ("### 11.5D Evidence and bounded decisions", [("numbered-heading", "### 11.5D Evidence and bounded decisions")]),
    ("Then step 3 runs.", [("ordinal", "step 3")]),
    ("The value is in row 4.", [("ordinal", "row 4")]),
    ("Read the third row first.", [("ordinal", "third row")]),
    ("It meets obligation 23 and conditions 1 and 2.", [("ordinal", "obligation 23"), ("ordinal", "conditions 1")]),
    ("It states claim 9 and the third case.", [("ordinal", "claim 9"), ("ordinal", "third case")]),
    ("Its tag page is releases/tag/stdo%2Fv3.3.0-rc.7 today.", [("release-version", "v3.3.0-rc.7")]),
    ("REQ-ALG-007 acceptance 3 and law 2 hold.", [("ordinal", "acceptance 3"), ("ordinal", "law 2")]),
    # parts named with their numbers, a list or a range of them
    ("It lies within route 14; steps 4–7 and routes 1 and 3 hold.", [("ordinal", "route 14"), ("ordinal", "steps 4"), ("ordinal", "routes 1")]),
    ("It needs git 2.38 or later, since merge-tree came with 2.38.", [("release-version", "2.38"), ("release-version", "2.38")]),
    ("The basis, for example 1.0.0-rc.2, is bound once.", [("release-version", "1.0.0-rc.2")]),
    ("`GIT_NEEDED` (`workspace.ts`) is `2.38`; `minNodeVersion` = `v24.1`.", [("release-version", "v24.1"), ("release-version", "2.38")]),
    ("The claim rests on lines 10-20.", [("line-range", "lines 10-20")]),
    ("Its warning is at GETTING_STARTED.md:864.", [("line-range", "GETTING_STARTED.md:864")]),
    ("It was built on STDO 2.5.", [("release-version", "STDO 2.5")]),
    ("It was built on STDO 2.5.1 and moved on.", [("release-version", "2.5.1")]),
    # a paragraph, row or sentence named by its place among its kind
    ("Its closing paragraph holds.", [("ordinal", "closing paragraph")]),
    ("The first two paragraphs and the last two rows decide.", [("ordinal", "first two paragraphs"), ("ordinal", "last two rows")]),
    ("Whose closing sentence, and the opening paragraph of this section, hold.", [("ordinal", "closing sentence"), ("ordinal", "opening paragraph")]),
    # a law, acceptance line or step of a named element, by its place
    ("REQ-ALG-012's last acceptance line and REQ-FLOW-003's second law hold.", [("ordinal", "last acceptance line"), ("ordinal", "second law")]),
    ("As [the requirement](#req-new-001-first-requirement), its first acceptance line holds.", [("ordinal", "first acceptance line")]),
    # a neighbour named by adjacency or by direction with its kind of part
    ("Under the preceding section, the next column and the table below.", [("ordinal", "preceding section"), ("ordinal", "next column"), ("ordinal", "table below")]),
    ("The following clauses apply (next paragraph).", [("ordinal", "following clauses"), ("ordinal", "next paragraph")]),
    # a direction that alone identifies what it cites, and a part of a page by direction with one modifier
    ("It holds, as above; see below.", [("ordinal", "as above"), ("ordinal", "see below")]),
    ("The case falsifies this law, as stated below, and those stated above hold.", [("ordinal", "as stated below"), ("ordinal", "those stated above")]),
    ("What a digest establishes is stated above, by the fail-closed list above.", [("ordinal", "is stated above"), ("ordinal", "fail-closed list above")]),
    # any kind of thing named by its place in a list a direction points to (the recheck's R-4)
    ("`satisfied` maps to the judgment's positive decision, the first decision listed below.", [("ordinal", "first decision listed below")]),
    ("The last two rules given above and the second judgment kind shown below hold.", [("ordinal", "last two rules given above"), ("ordinal", "second judgment kind shown below")]),
    # the second cold review's finding 3: a lettered step number, and a direction after any noun
    # that stands for what it cites (once lawful as "a direction with what the thing is")
    ("Then step 5B runs.", [("ordinal", "step 5B")]),
    ("The rule above, the note above and the example below hold.", [("ordinal", "rule above"), ("ordinal", "note above"), ("ordinal", "example below")]),
    ("Each of the four above and the topology below holds; the authorities above own it.", [("ordinal", "four above"), ("ordinal", "topology below"), ("ordinal", "authorities above")]),
    ("The predicate above and the bindings below hold; the drift locks (below) apply.", [("ordinal", "predicate above"), ("ordinal", "bindings below"), ("ordinal", "drift locks (below)")]),
    ("The decisions listed below hold, and the functor-kind refs given above; select the first matching row below.", [("ordinal", "decisions listed below"), ("ordinal", "functor-kind refs given above"), ("ordinal", "first matching row below")]),
    # the independent review's finding: success defined by a value's place in its declared list
    ("The first decision each judgment lists maps to satisfied; the first decision the judgment kind lists holds.", [("ordinal", "first decision each judgment lists"), ("ordinal", "first decision the judgment kind lists")]),
    ("The value listed first is the default, and so is the first listed value and the first value of the enum.", [("ordinal", "value listed first"), ("ordinal", "first listed value"), ("ordinal", "first value of the enum")]),
    # an id declared a second time, here by a list item after the heading that declares it
    ("- REQ-NEW-001: it holds, declared again.", [("double-declaration", "REQ-NEW-001")]),
]

# The reports of BREACHES that are breaches, found in what the Product declares: a link to a numbered
# anchor, a dead citation, a numbered heading and a second declaration. Every other report is what the
# scan of text finds, a note.
DECLARED = {
    ("numbered-anchor", "../SPEC_METHOD.md#4-procedures"), ("dead-citation", "../SPEC_METHOD.md#scope"),
    ("numbered-heading", "## 4. Procedures"), ("numbered-heading", "### 11.5D Evidence and bounded decisions"),
    ("double-declaration", "REQ-NEW-001"),
}
NOTED = {(kind, text) for _, found in BREACHES for kind, text in found} - DECLARED

# The nearest lawful text to each breach; none is a breach.
LAWFUL = [
    "Stands on the basis today.",
    "The release record names the version; the binding place holds it.",
    "Its manifest digest is in the binding place.",
    "Made at the commit the evidence names.",
    "Download the native manifest first.",
    "The pointer is `policy`.",
    "As [SPEC_METHOD, Procedures](../SPEC_METHOD.md#procedures) requires.",
    "Under the section Procedures of the guide.",
    "See [Procedures](../SPEC_METHOD.md#procedures).",
    "## Procedures",
    "### RF-002 Finite attention",
    "### 2026-12-01 owner ruling",
    "Then the step Admission runs.",
    "The value is in the row `D267`.",
    "Read the row for REQ-ALG-007 first, then T-009 and STDO-UP-012.",
    "The claim rests on the section Scope.",
    "The version of a record is not its identity; versioning is a word.",
    "It makes 3 retries over 10 lines, 2 steps and 4 rows in 1.5 seconds.",
    # a plural part's name with one number counts or measures: a byte total
    "Bytes: routes 169318; read first 19990; bound outside the routes 34155, or routes 0 and routes 716.",
    "Ruled on 2026-12-01 at 23:41, also written 1.12.2026.",
    "The run id is 550e8400-e29b-41d4-a716-446655440000.",
    "The host is 127.0.0.1 and the hex word deadbeef has no digit.",
    "An actor reads the read-first routes, then the first time it acts.",
    "Let a second step run on every output; an eighth item is appended.",
    "Whether it ended is a second question; claim CC-9 and the case `out_of_frame` hold.",
    "Once its first step is done, say so in your first line and take the second route.",
    "The `stateDiagram-v2` model is text-native.",
    "Its URI is stdo://releases/<cut>/ and its digest `<sha256>`.",
    "Python 3 and ES2022 targets, a line of work, a first-class step.",
    "It took 3.5 times as long, 0.75 of a run at 2.25 per call, by 14:05; Python 3 runs it.",
    "The word deadbeefcafebabe has no digit; the cut the release record names follows.",
    "See [the ruling](#2026-12-01-owner-ruling) and [the frame](#rf-002-finite-attention).",
    "REQ-ALG-007-A3 and REQ-ALG-007-S2 hold, as L2 and law L5 of the calculus state.",
    "A score of 0.8 or higher passes; 2.5 seconds or longer is slow.",
    "Git gives its version, such as `2.50.1`, on its first line; a digest such as `" + "ab12" * 16 + "` is long.",
    "A name such as `stdo-v2.0.0-manifest.json` puts a version in a name, e.g. `policy-v1`.",
    "`TIMEOUT` is `1.5` and `ratio` = `0.75`; `GIT_NEEDED` (`workspace.ts`) names the least version.",
    "The first step for a ticket settles its node; a second requirement surface is not lawful.",
    "The final closure law holds; select the first matching row of the Lanes table.",
    "Each output meets the next step's declared domain.",
    "A section runs up to the next heading at its own level; a first Id column names the row.",
    "The closing condition of a work item holds, as [the requirement](#req-new-001-first-requirement) states.",
    "One step of a fold: the running result and the next entry give the next result; the next item is queued.",
    "Faithful refinement, defined above, holds; resumption (above) starts.",
    "Authority kinds above hold; it is below the Product boundary.",
    # each names the thing, not its place: the nearest lawful text to the recheck's R-4
    "`satisfied` maps to the judgment's positive decision, `valid`, `admitted`, `ready` or `satisfied` by its kind.",
    "A first decision is a judgment, listed below.",
    # the nearest lawful text to finding 3's directions: a name, an id, a link or code before the
    # direction, and above or below before its object, cite or place nothing by direction
    "The Upward propagation check above, the `verdict` field below and REQ-ALG-007 above hold.",
    "It sits below the cutoff, above every level and below that line; a score above 0.8 counts.",
    # the acceptance rerun's larder baseline: a threshold with "below which" and a range "or above"
    "Minimum: the stock level below which the household wants the item bought.",
    "A lot entry brings the level to the minimum or above, or the cutoff and below.",
    # the reviewer's probe p04: a predicate before the direction, "is below minimum", places a quantity
    "The alert kinds table is below minimum when the stock stays above zero or falls below cost.",
    # a direction before code is a preposition: Builder's design record, "the code are below `build_tenants/main/`"
    "The files below `build_tenants/main/` hold the code; the tests below [the requirement](#req-new-001-first-requirement) pass.",
    "The layer of [the requirement](#req-new-001-first-requirement) above holds; it stays above it.",
    "The step Admission holds; B5 and 5B are values.",
    # the nearest lawful text to success by list order: the decision by its name, and an order of work
    "The positive decision each judgment kind names, `admitted` for occurrence admission, maps to satisfied.",
    "The first step lists the inputs; the first decision of a run is recorded, not first in log order.",
    # the nearest lawful text to a second declaration: a list item that cites the id
    "- REQ-NEW-001, which the heading declares: it holds.",
]


# The page the cases' links cite, beside the Product's specification surfaces.
CITED_PAGE = "# Spec Method\n\n## Procedures\n\n## 4. Procedures\n\n## Reference binding\n"


class EachKind(unittest.TestCase):
    def test_every_kind_has_a_case(self) -> None:
        # a citation of a page's own heading needs that heading, so its case is SamePageCitations
        self.assertEqual({kind for _, found in BREACHES for kind, _ in found} | {"unlinked-citation"}, set(KINDS))

    def test_one_breach_of_each_kind_fails_with_exactly_those_lines(self) -> None:
        """The new Product of the steel thread, with one breach of each kind added."""
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, _ = new_project(Path(temporary), lawful_templates())
            self.assertTrue(check_references(definition)["valid"])
            write(project / "specification/SPEC_METHOD.md", CITED_PAGE)
            page = project / "specification/requirements/README.md"
            base = len(page.read_text().splitlines())
            page.write_text(
                page.read_text() + "".join(line + "\n" for line, _ in BREACHES)
            )
            report = check_references(definition)
            expected = [
                ("specification/requirements/README.md", base + index, kind, text)
                for index, (_, found) in enumerate(BREACHES, 1)
                for kind, text in found
            ]
            self.assertCountEqual(lines_of(report), expected)
            # each class in the order the check found its reports
            breaches = [item for item in expected if (item[2], item[3]) not in NOTED]
            notes = [item for item in expected if (item[2], item[3]) in NOTED]
            self.assertEqual([lines_of({"breaches": [item]})[0] for item in report["breaches"]], breaches)
            self.assertEqual([lines_of({"breaches": [item]})[0] for item in report["notes"]], notes)
            self.assertFalse(report["valid"])
            self.assertEqual((sum(report["totals"].values()), sum(report["note_totals"].values())),
                             (len(breaches), len(notes)))
            first = report["breaches"][0]
            anchor = next(index for index, (line, _) in enumerate(BREACHES, 1) if "#4-procedures" in line)
            self.assertEqual(
                render_text(report).splitlines()[0],
                f"specification/requirements/README.md:{base + anchor}: numbered-anchor: "
                f"../SPEC_METHOD.md#4-procedures: {first['instead']}",
            )

    def test_the_nearest_lawful_text_passes(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, _ = new_project(Path(temporary), lawful_templates())
            write(project / "specification/SPEC_METHOD.md", CITED_PAGE)
            page = project / "specification/requirements/README.md"
            page.write_text(page.read_text() + "".join(line + "\n" for line in LAWFUL))
            report = check_references(definition)
            self.assertEqual((report["breaches"], report["notes"]), ([], []))

    def test_a_numbered_anchor_is_judged_by_the_heading_it_names(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            definition = product(Path(temporary))
            root = Path(temporary)
            write(
                root / "specification/PRODUCT.md",
                "# Product\n\n## Frames\n\n## 2026-12-01 ruling\n\n## 3. Scope\n\n"
                "[a](#2026-12-01-ruling) [b](#3-scope) [c](INTENT.md#7-missing)\n",
            )
            report = check_references(definition)
            # a fragment that names no heading is also a dead citation
            self.assertEqual(
                [(item[2], item[3]) for item in lines_of(report)],
                [
                    ("numbered-heading", "## 3. Scope"),
                    ("numbered-anchor", "#3-scope"),
                    ("numbered-anchor", "INTENT.md#7-missing"),
                    ("dead-citation", "INTENT.md#7-missing"),
                ],
            )


SECTION_SIGN_BLOCK = (
    f"{BOOTSTRAP_START}\n## STDO Bootstrap\n\nAs SPEC_METHOD §4 Procedures requires.\n{BOOTSTRAP_END}\n"
)


class GeneratedPlaces(unittest.TestCase):
    def test_the_bootstrap_block_passes_in_a_declared_target_only(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            write(root / "AGENTS.md", "# Agents\n\nOwned text.\n\n" + SECTION_SIGN_BLOCK)
            write(root / "CLAUDE.md", SECTION_SIGN_BLOCK + "\nOwned text on step 2.\n")
            write(root / "build_tenants/main/design/AGENTS_TEMPLATE.md", SECTION_SIGN_BLOCK)
            report = check_references(definition)
            self.assertEqual(
                lines_of(report),
                [
                    ("CLAUDE.md", 7, "ordinal", "step 2"),
                    ("build_tenants/main/design/AGENTS_TEMPLATE.md", 4, "section-number", "§4"),
                ],
            )

    def test_a_frame_manifest_exempts_nothing_by_its_kind_and_declared_frames_pass(self) -> None:
        """A frame manifest's kind alone exempts no page it lists; the Product declares
        its generated frames, and the manifest the generator writes, by attribute. The
        frame generator's marked README regions stay generated."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            frames = root / "build_tenants/main/src/standards/frames"
            write(frames / "bootstrap.md", "# Frame: bootstrap\n\nRoutes to §4 and row 2.\n")
            write(frames / "hand.md", "# Frame: hand\n\nRoutes to §4.\n")
            manifest = {
                "kind": "reference_frame_declarations",
                "preamble": "Form: the minimal declaration, §13.",
                "frames": [
                    {
                        "id": "bootstrap",
                        "path": "standards/frames/bootstrap.md",
                        "sha256": "ab" * 32,
                        "routes": [{"anchor": "scope", "owner_sha256": "cd" * 32}],
                    }
                ],
            }
            write(frames / "FRAME_INPUTS.json", json.dumps(manifest, indent=2) + "\n")
            write(
                root / "build_tenants/main/src/standards/README.md",
                "# Standards\n\n<!-- frame-common:start -->\nSee §4.\n<!-- frame-common:end -->\n"
                "Outside, see §5.\n",
            )
            report = check_references(definition)
            self.assertCountEqual(
                [(path, line, kind) for path, line, kind, _ in lines_of(report)],
                [
                    ("build_tenants/main/src/standards/README.md", 6, "section-number"),
                    ("build_tenants/main/src/standards/frames/FRAME_INPUTS.json", 3, "section-number"),
                    ("build_tenants/main/src/standards/frames/FRAME_INPUTS.json", 8, "content-digest"),
                    ("build_tenants/main/src/standards/frames/FRAME_INPUTS.json", 12, "content-digest"),
                    ("build_tenants/main/src/standards/frames/bootstrap.md", 3, "section-number"),
                    ("build_tenants/main/src/standards/frames/bootstrap.md", 3, "ordinal"),
                    ("build_tenants/main/src/standards/frames/hand.md", 3, "section-number"),
                ],
            )
            write(
                root / ".gitattributes",
                "build_tenants/main/src/standards/frames/bootstrap.md linguist-generated\n"
                "build_tenants/main/src/standards/frames/FRAME_INPUTS.json linguist-generated\n",
            )
            report = check_references(definition)
            self.assertCountEqual(
                lines_of(report),
                [
                    ("build_tenants/main/src/standards/README.md", 6, "section-number", "§5"),
                    ("build_tenants/main/src/standards/frames/hand.md", 3, "section-number", "§4"),
                ],
            )
            self.assertEqual(
                report["places"]["generated-record"],
                [
                    "build_tenants/main/src/standards/frames/FRAME_INPUTS.json",
                    "build_tenants/main/src/standards/frames/bootstrap.md",
                ],
            )


    def test_generator_inputs_through_a_symlink_make_no_generated_region(self) -> None:
        """T-012's third recheck, N1: a `standards/frames` folder that was a symlink below the root made the
        README beside it the generator's, by a stat through the symlink, so its marked regions were skipped while
        the report listed `frames` as not read. Inputs through a symlink, out of the root or in it, are no inputs:
        the README's regions are checked, as where no `frames` folder is."""
        readme = ("# Standards\n\n<!-- frame-common:start -->\nSee §4.\n<!-- frame-common:end -->\n"
                  "Outside, see §5.\n")
        for case in ("out of the root", "in the root"):
            with self.subTest(case=case), tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary) / "product"
                definition = product(root)
                inputs = Path(temporary) / "elsewhere" if case == "out of the root" else root / "build_tenants/inputs"
                write(inputs / "FRAME_INPUTS.json", "{}\n")
                write(root / "build_tenants/main/design/standards/README.md", readme)
                (root / "build_tenants/main/design/standards/frames").symlink_to(inputs)
                report = check_references(definition)
                self.assertIn({"path": "build_tenants/main/design/standards/frames", "reason": "symlink"},
                              report["not_read"])
                self.assertEqual([(path, line, text) for path, line, _, text in lines_of(report)
                                  if path.endswith("standards/README.md")],
                                 [("build_tenants/main/design/standards/README.md", 4, "§4"),
                                  ("build_tenants/main/design/standards/README.md", 6, "§5")])

    def test_without_the_products_root_no_symlink_exemption_is_granted(self) -> None:
        """T-013 item 7 (T-012's third recheck, B3): `root=None` turned the symlink guard off, since
        `_through_symlink` tells nothing below no root. Each exemption that hangs on what lies below the root, the
        generator's README (`_frame_readme`) and the method's own package manifest (`scan_page` by
        `_method_package`), is granted with the root where the inputs are real, refused where they come through a
        symlink, and refused without the root, whatever is there."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary) / "product"
            text = '{"name": "spec", "version": "3.3.0-rc.7"}\n'
            for case in ("real", "through a symlink"):
                payload = root / case.replace(" ", "-")
                standards = payload / "standards"
                held = Path(temporary) / f"held-{case.replace(' ', '-')}" if case != "real" else standards
                write(held / "SPEC_METHOD.md", "# Spec\n")
                write(held / "frames/FRAME_INPUTS.json", "{}\n")
                if case != "real":
                    standards.parent.mkdir(parents=True, exist_ok=True)
                    standards.symlink_to(held)
                manifest = payload / "plugins/spec/.claude-plugin/plugin.json"
                write(manifest, text)
                readme = standards / "README.md"
                for given in (root, None):
                    with self.subTest(case=case, root=given is not None):
                        granted = case == "real" and given is not None
                        self.assertEqual(reference_binding._frame_readme(readme, given), granted)
                        found = reference_binding.scan_page(text, page=manifest, shown="plugin.json", place="binding-place", root=given,
                                             basis_values=frozenset({"3.3.0-rc.7"}))
                        self.assertEqual([(breach.kind, breach.text) for breach in found],
                                         [] if granted else [("release-version", "3.3.0-rc.7")])


class PlacesByKind(unittest.TestCase):
    def test_binding_places_and_release_records_hold_exact_values_not_positions(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            src = root / "build_tenants/main/src"
            write(src / "package.json", '{"name": "main", "version": "1.2.3", "description": "see §4"}\n')
            write(src / ".claude-plugin/plugin.json", '{"name": "spec", "version": "3.3.0-rc.7"}\n')
            write(src / "pnpm-lock.yaml", "lockfileVersion: '9.0'\npackages:\n  a@1.2.3: {}\n")
            write(src / "stdo_copy.json", (root / "stdo_default.json").read_text())
            write(
                root / "build_tenants/main/release/release-note.md",
                "# Release 3.3.0\n\nCut v3.3.0-rc.7 at b2e21ad0a; see §4.\n",
            )
            write(src / "LICENSE", "Apache License\nVersion 2.0, January 2004\nSections 1 through 9.\n")
            write(src / "CHANGELOG.md", "# Changes\n\n## 1.2.3\n\nMoved off 1.2.2.\n")
            report = check_references(definition)
            self.assertCountEqual(
                lines_of(report),
                [
                    ("build_tenants/main/release/release-note.md", 3, "section-number", "§4"),
                    ("build_tenants/main/src/package.json", 1, "section-number", "§4"),
                    ("build_tenants/main/src/pnpm-lock.yaml", 3, "release-version", "1.2.3"),
                    ("build_tenants/main/src/stdo_copy.json", 15, "release-version", "1.0.0"),
                    ("build_tenants/main/src/stdo_copy.json", 17, "version-in-name", "stdo://releases/v1.0.0/"),
                    ("build_tenants/main/src/stdo_copy.json", 18, "content-digest", "0" * 64),
                ],
            )
            self.assertEqual(report["places"]["third-party-text"], ["build_tenants/main/src/LICENSE"])
            # a copy of the definition is a binding place only where the definition locates it,
            # and a lock file is a generated record by its kind or by declaration, never by its name
            self.assertEqual(
                report["places"]["binding-place"],
                [
                    "build_tenants/main/src/.claude-plugin/plugin.json",
                    "build_tenants/main/src/package.json",
                    "stdo_default.json",
                ],
            )
            write(root / ".gitattributes", "build_tenants/main/src/pnpm-lock.yaml linguist-generated\n")
            self.assertEqual(
                check_references(definition)["places"]["generated-record"], ["build_tenants/main/src/pnpm-lock.yaml"]
            )

    def test_a_page_the_definition_locates_by_a_field_holds_exact_values_not_the_basis(self) -> None:
        """A composition's contract and a frame basis hold the exact versions and digests
        of what they bind; never the method's release identity (a release URI or
        version name of the method, whichever cut it names, the basis's version or
        digest, or a digest beside a method release's name), a line name, a versioned
        name or a position. A frame basis named with a fragment is only that section.
        The same text on a page nothing locates is all breaches."""
        pins = (
            "Pinned release v2.5.1-rc.2, manifest " + "ab" * 32 + ".\n"
            "Commit 9bff233c3f0e7d80f63307fa3b12800dd3db681c, short 9bff233c3.\n"
            "Not STDO 2.5, nor `dep-v1`, nor §4.\n"
            "Nor the basis 1.0.0, `stdo://releases/v1.0.0/` or " + "0" * 64 + ".\n"
            "Nor the method's former cut `stdo://releases/v0.9.0/`, STDO 0.9.0, manifest " + "ef" * 32 + ".\n"
        )
        kept = [
            ("release-version", "STDO 2.5"), ("version-in-name", "dep-v1"), ("section-number", "§4"),
            ("version-in-name", "stdo://releases/v1.0.0/"), ("release-version", "1.0.0"),
            ("content-digest", "0" * 64),
            ("version-in-name", "stdo://releases/v0.9.0/"), ("release-version", "0.9.0"),
            ("content-digest", "ef" * 32),
        ]
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(
                root,
                composition=[{
                    "product_definition": "../dep/stdo_default.json",
                    "target_definition_id": "urn:test:product-definition:dep",
                    "relation": "./specification/requirements/DEP.md#relation",
                    "contracts": ["./specification/requirements/DEP.md"],
                }],
            )
            write(root / "specification/requirements/DEP.md", "# Dependency\n\n" + pins)
            write(root / "specification/requirements/OTHER.md", "# Other\n\n" + pins)
            write(
                root / "specification/PRODUCT.md",
                "# Product\n\n## Frames\n\nAdopts the projection, SHA-256 " + "cd" * 32 + ".\n\n"
                "## Scope\n\nOutside the basis section, " + "cd" * 32 + ".\n",
            )
            report = check_references(definition)
            found = {path: sorted((kind, text) for p, _, kind, text in lines_of(report) if p == path)
                     for path in {item[0] for item in lines_of(report)}}
            self.assertEqual(found["specification/requirements/DEP.md"], sorted(kept))
            self.assertEqual(
                found["specification/requirements/OTHER.md"],
                sorted(kept + [
                    ("release-version", "v2.5.1-rc.2"),
                    ("content-digest", "ab" * 32), ("content-digest", "9bff233c3f0e7d80f63307fa3b12800dd3db681c"),
                    ("content-digest", "9bff233c3"),
                ]),
            )
            self.assertEqual(found["specification/PRODUCT.md"], [("content-digest", "cd" * 32)])
            self.assertEqual(
                [line for p, line, _, _ in lines_of(report) if p == "specification/PRODUCT.md"], [9]
            )
            self.assertEqual(
                report["places"]["located-binding-place"],
                ["specification/PRODUCT.md", "specification/requirements/DEP.md"],
            )

    def test_a_dependency_page_holds_a_third_party_version_and_a_copy_elsewhere_counts(self) -> None:
        """`what.dependencies` locates the binding place of a third party's exact version,
        two-part ones included; the same version on any other page is a copy, as is an
        example that equals it, while another example binds nothing. The basis's line and
        a line name stay reported on the located page, each a note."""
        needs = "It needs git 2.38 or later; `GIT_NEEDED` is `2.38`.\n"
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            document = json.loads(definition.read_text(encoding="utf-8"))
            document["what"]["dependencies"] = ["./specification/requirements/GIT.md#least-version"]
            write(definition, json.dumps(document, indent=2) + "\n")
            write(
                root / "specification/requirements/GIT.md",
                "# Git\n\n## Least version\n\n" + needs + "Not the v1.0 line, nor STDO 2.5 either.\n\n"
                "## Other\n\n" + needs,
            )
            write(
                root / "specification/requirements/README.md",
                "# Requirements\n\n" + needs
                + "A version such as 2.38 or later is a copy; such as 2.40 or later is not.\n",
            )
            report = check_references(definition)
            self.assertCountEqual(
                lines_of(report),
                [
                    ("specification/requirements/GIT.md", 6, "release-version", "STDO 2.5"),
                    ("specification/requirements/GIT.md", 6, "release-version", "v1.0"),
                    ("specification/requirements/GIT.md", 10, "release-version", "2.38"),
                    ("specification/requirements/GIT.md", 10, "release-version", "2.38"),
                    ("specification/requirements/README.md", 3, "release-version", "2.38"),
                    ("specification/requirements/README.md", 3, "release-version", "2.38"),
                    ("specification/requirements/README.md", 4, "release-version", "2.38"),
                ],
            )
            self.assertIn("specification/requirements/GIT.md", report["places"]["located-binding-place"])
            # the basis's line and the copies of the held 2.38 are each reported, as a note the form alone gives
            self.assertEqual(report["breaches"], [])
            self.assertFalse([item for item in report["notes"] if "cannot tell" in item["instead"]])
            # a frame basis binds STDO releases, whose two-part number is a line, not an exact version
            write(root / "specification/PRODUCT.md", "# Product\n\n## Frames\n\nThe 3.1 release; git 2.38 or later.\n")
            self.assertCountEqual(
                [item for item in lines_of(check_references(definition)) if item[0] == "specification/PRODUCT.md"],
                [("specification/PRODUCT.md", 5, "release-version", "3.1"), ("specification/PRODUCT.md", 5, "release-version", "2.38")],
            )
            # without the field the page is authored and its versions are breaches
            del document["what"]["dependencies"]
            write(definition, json.dumps(document, indent=2) + "\n")
            report = check_references(definition)
            self.assertEqual(report["totals"]["release-version"] + report["note_totals"]["release-version"], 10)
            # copies no binding place holds now: the method's line name alone is read from its form, the others
            # are a guess at whose version they are; each is a note
            self.assertEqual(report["breaches"], [])
            self.assertEqual([item["text"] for item in report["notes"] if "cannot tell" not in item["instead"]],
                             ["STDO 2.5"])

    def test_a_value_a_schema_fixes_is_a_protocol_id_and_other_versioned_names_are_not(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            src = root / "build_tenants/main/src"
            write(
                src / "schemas/release.schema.json",
                json.dumps(
                    {
                        "$schema": "https://json-schema.org/draft/2020-12/schema",
                        "properties": {
                            "profile": {"const": "stable-v1"},
                            "mode": {"enum": ["strict-v2", "loose"]},
                            "note": {"description": "A stable-v1 cut; see policy-v1 too"},
                        },
                    },
                    indent=2,
                )
                + "\n",
            )
            write(src / "data.json", '{"pinned": {"const": "pinned-v3"}}\n')
            write(
                root / "build_tenants/main/design/README.md",
                "# Design\n\nPublish under `stable-v1` or `strict-v2`.\n"
                "The pointer `policy-v1` names a thing by a version, and so does `pinned-v3`.\n",
            )
            expected = [
                ("build_tenants/main/design/README.md", 4, "version-in-name", "policy-v1"),
                ("build_tenants/main/design/README.md", 4, "version-in-name", "pinned-v3"),
                ("build_tenants/main/src/data.json", 1, "version-in-name", "pinned-v3"),
                ("build_tenants/main/src/schemas/release.schema.json", 14, "version-in-name", "policy-v1"),
            ]
            self.assertEqual(lines_of(check_references(definition)), expected)
            # a schema outside the checked paths still binds its ids
            narrowed = check_references(definition, [root / "build_tenants/main/design"])
            self.assertEqual(lines_of(narrowed), expected[:2])

    def test_only_a_subschema_fixes_an_id_and_a_release_version_is_never_one(self) -> None:
        """The rule: a protocol or scheme identifier that a schema fixes is an id.

        An identifier in a closed set (`enum`) of a nested subschema is fixed;
        one that stands only in an example, a default or an annotation is not;
        and a release version is not an identifier, whatever fixes it.
        """
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            src = root / "build_tenants/main/src"
            write(
                src / "schemas/profile.schema.json",
                json.dumps(
                    {
                        "$schema": "https://json-schema.org/draft/2020-12/schema",
                        "$defs": {"channel": {"anyOf": [{"enum": ["edge-v2", "lts-v1"]}]}},
                        "properties": {
                            "profile": {
                                "$ref": "#/$defs/channel",
                                "default": "legacy-v3",
                                "examples": [{"enum": ["sample-v4"]}],
                            },
                            "release": {"enum": ["3.3.0"]},
                        },
                    },
                    indent=2,
                )
                + "\n",
            )
            write(
                root / "build_tenants/main/design/README.md",
                "# Design\n\nFollow `edge-v2` or `lts-v1`.\n"
                "Not `legacy-v3` nor `sample-v4`, and not release 3.3.0.\n",
            )
            self.assertEqual(
                lines_of(check_references(definition)),
                [
                    ("build_tenants/main/design/README.md", 4, "version-in-name", "legacy-v3"),
                    ("build_tenants/main/design/README.md", 4, "version-in-name", "sample-v4"),
                    ("build_tenants/main/design/README.md", 4, "release-version", "3.3.0"),
                    ("build_tenants/main/src/schemas/profile.schema.json", 18, "version-in-name", "legacy-v3"),
                    ("build_tenants/main/src/schemas/profile.schema.json", 22, "version-in-name", "sample-v4"),
                    ("build_tenants/main/src/schemas/profile.schema.json", 29, "release-version", "3.3.0"),
                ],
            )

    def test_records_tenant_roots_and_undeclared_trees_are_not_walked(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            for page in (
                ".ai-workspace/tickets/active/T-001.md",
                ".ai-workspace/comments/claude/post.md",
                ".ai-workspace/sprints/S-1.md",
                "build_tenants/main/NOTES.md",
                "README.md",
            ):
                write(root / page, "Stands on 3.3.0 under §4, lines 1-2.\n")
            report = check_references(definition)
            self.assertEqual(report["breaches"], [])
            # a folder's name exempts nothing on a declared surface
            for page in ("build_tenants/main/src/node_modules/x/README.md", "build_tenants/main/src/dist/out.md"):
                write(root / page, "Stands on 3.3.0 under §4, lines 1-2.\n")
            self.assertEqual(
                sorted({path for path, *_ in lines_of(check_references(definition))}),
                ["build_tenants/main/src/dist/out.md", "build_tenants/main/src/node_modules/x/README.md"],
            )
            self.assertEqual(
                [(entry["surface"], entry["path"]) for entry in report["surfaces"]],
                [
                    ("goals", "specification/GOALS.md"),
                    ("intent", "specification/INTENT.md"),
                    ("product", "specification/PRODUCT.md"),
                    ("specification", "specification/requirements"),
                    ("design", "build_tenants/main/design"),
                    ("implementation", "build_tenants/main/src"),
                    ("implementation", "build_tenants/main/release"),
                    ("reference-frame-basis", "specification/PRODUCT.md"),
                    ("agent-bootstrap", "AGENTS.md"),
                    ("agent-bootstrap", "CLAUDE.md"),
                ],
            )
            self.assertNotIn("README.md", report["places"].get("authored", []))

    def test_paths_narrow_the_check_and_must_lie_in_the_product(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            write(root / "specification/INTENT.md", "# Intent\n\nOn 3.3.0.\n")
            write(root / "build_tenants/main/design/README.md", "# Design\n\nUnder §4.\n")
            narrowed = check_references(definition, [root / "build_tenants/main/design"])
            self.assertEqual(
                lines_of(narrowed),
                [("build_tenants/main/design/README.md", 3, "section-number", "§4")],
            )
            with self.assertRaises(StdoError):
                check_references(definition, [root.parent])
            # a path that holds no declared surface
            write(root / ".ai-workspace/sprints/S-1.md", "# Sprint\n")
            with self.assertRaises(StdoError):
                check_references(definition, [root / ".ai-workspace"])


RULE = "reference-binding"
MEASURE = "measure: this Product has not recorded adoption of the reference rule"


def record_adoption(definition: Path, rules: list[str] | None = None) -> None:
    """The Product records in its definition that it has adopted Reference binding."""
    document = json.loads(definition.read_text(encoding="utf-8"))
    document["constitution"]["stdo"]["adopted"] = [RULE] if rules is None else rules
    write(definition, json.dumps(document, indent=2) + "\n")


def on_basis(definition: Path, uri: str) -> None:
    document = json.loads(definition.read_text(encoding="utf-8"))
    document["constitution"]["stdo"]["basis"]["uri"] = uri
    write(definition, json.dumps(document, indent=2) + "\n")


def with_tenant(definition: Path, **fields: object) -> None:
    document = json.loads(definition.read_text(encoding="utf-8"))
    document["how"]["build_tenants"][0].update(fields)
    write(definition, json.dumps(document, indent=2) + "\n")


class ExamplesAndBindings(unittest.TestCase):
    def test_an_example_of_a_form_is_not_a_copy_unless_it_equals_a_binding(self) -> None:
        """A version, digest or versioned name shown as an example of a form ("such as",
        "for example", "for instance", "e.g.") binds nothing. The same value is a copy where
        it equals the basis or a value a binding place holds, or where no example introduces it."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            src = root / "build_tenants/main/src"
            write(src / "package.json", '{"name": "main", "version": "1.2.3", "dependencies": {"effect": "4.1.4"}}\n')
            write(
                src / "git.ts",
                "// Git's version, as `git --version` gives it, such as `2.50.1`.\n"
                "// Effect, for example 4.1.4, is pinned.\n"
                "// It reads `git version 2.34.1` first.\n",
            )
            write(
                root / "build_tenants/main/design/README.md",
                "# Design\n\nThe basis, e.g. `stdo://releases/v1.0.0/`, and a digest such as `" + "0" * 64 + "`.\n"
                "A version such as 9.9.9 or the line, such as STDO 1.0, and a short id such as `5ed628cde`.\n",
            )
            self.assertEqual(
                lines_of(check_references(definition)),
                [
                    ("build_tenants/main/design/README.md", 3, "version-in-name", "stdo://releases/v1.0.0/"),
                    ("build_tenants/main/design/README.md", 3, "content-digest", "0" * 64),
                    ("build_tenants/main/design/README.md", 4, "release-version", "STDO 1.0"),
                    ("build_tenants/main/src/git.ts", 2, "release-version", "4.1.4"),
                    ("build_tenants/main/src/git.ts", 3, "release-version", "2.34.1"),
                ],
            )


class CheckFixtures(unittest.TestCase):
    TEXT = "Simulated: git version 2.34.1 at " + "ab" * 32 + ", under section 4 at step 2.\n"

    def test_a_breach_on_purpose_passes_only_where_the_definition_declares_check_fixtures(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            with_tenant(definition, fixtures=["./build_tenants/main/src/fixtures/"])
            write(root / "build_tenants/main/src/fixtures/git.txt", self.TEXT)
            write(root / "build_tenants/main/src/fixtures/stdo_default.json", definition.read_text())
            write(root / "build_tenants/main/src/inline.txt", self.TEXT)
            report = check_references(definition)
            self.assertEqual({path for path, *_ in lines_of(report)}, {"build_tenants/main/src/inline.txt"})
            self.assertEqual(report["note_totals"]["content-digest"], 1)
            self.assertEqual(
                report["places"]["check-fixture"],
                ["build_tenants/main/src/fixtures/git.txt", "build_tenants/main/src/fixtures/stdo_default.json"],
            )
            self.assertEqual(report["fixtures"], ["build_tenants/main/src/fixtures"])
            # a fixture outside the Product is refused like any other reference
            with_tenant(definition, fixtures=["../elsewhere/"])
            with self.assertRaises(StdoError):
                check_references(definition)

    def test_check_fixtures_lie_inside_their_tenant_root(self) -> None:
        """A tenant's fixtures are its own test inputs: a fixture that is the tenant root,
        or lies outside it, would exempt pages the tenant does not hold, and is refused."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            write(root / "specification/requirements/README.md", self.TEXT)
            for outside in (["./"], ["./specification/"], ["./build_tenants/main/"], ["./build_tenants/other/fixtures/"]):
                with_tenant(definition, fixtures=outside)
                with self.assertRaisesRegex(StdoError, "inside its build tenant's root"):
                    check_references(definition)
            with_tenant(definition, fixtures=["./build_tenants/main/tests/fixtures/"])
            self.assertEqual(check_references(definition)["note_totals"]["content-digest"], 1)

    def test_a_definition_declaring_dependency_places_verifies_against_the_shipped_schema(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates())
            document = json.loads(definition.read_text(encoding="utf-8"))
            document["what"]["dependencies"] = ["./specification/requirements/README.md#tools"]
            write(definition, json.dumps(document, indent=2) + "\n")
            code, text = run_main("--store", str(store.root), "status", "--definition", str(definition))
            self.assertEqual(code, 0, text)
            self.assertEqual(json.loads(text)["failures"], [])
            document["what"]["dependencies"] = "./specification/requirements/README.md"
            write(definition, json.dumps(document, indent=2) + "\n")
            code, text = run_main("--store", str(store.root), "status", "--definition", str(definition))
            self.assertEqual(code, 1, text)

    def test_a_definition_declaring_check_fixtures_verifies_against_the_shipped_schema(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates())
            with_tenant(definition, fixtures=["./build_tenants/main/tests/fixtures/"])
            code, text = run_main("--store", str(store.root), "status", "--definition", str(definition))
            self.assertEqual(code, 0, text)
            self.assertEqual(json.loads(text)["failures"], [])
            with_tenant(definition, fixtures="./build_tenants/main/tests/fixtures/")
            code, text = run_main("--store", str(store.root), "status", "--definition", str(definition))
            self.assertEqual(code, 1, text)


class GeneratedByDeclaration(unittest.TestCase):
    def test_a_file_the_product_declares_generated_and_a_lock_file_are_records(self) -> None:
        """A file is a generated record where the Product's attribute files mark it
        `linguist-generated`, or where its name is a lock file's; the nearest attribute
        file and the last matching line decide, as for any attribute."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            src = root / "build_tenants/main/src"
            text = "Built from 3.3.0-rc.7 at " + "ab" * 32 + ", under section 4.\n"
            for name in (
                "indexes/one/INDEX.json",
                "indexes/one/source/standards/A.md",
                "indexes/CATALOG.json",
                "indexes/kept.md",
                "views/page.gen.md",
                "GROUNDS.lock.json",
                "grounds-lock.yaml",
                "notes.md",
            ):
                write(src / name, json.dumps({"note": text}) + "\n" if name.endswith(".json") else text)
            write(
                root / ".gitattributes",
                "# generated records\n"
                "build_tenants/main/src/indexes/** linguist-generated\n"
                "*.gen.md linguist-generated=true\n",
            )
            write(src / "indexes/.gitattributes", "kept.md -linguist-generated\n")
            report = check_references(definition)
            # a name with "lock" in it is no lock file: a lock is a JSON record by its kind
            self.assertEqual(
                sorted({path for path, *_ in lines_of(report)}),
                [
                    "build_tenants/main/src/GROUNDS.lock.json",
                    "build_tenants/main/src/grounds-lock.yaml",
                    "build_tenants/main/src/indexes/kept.md",
                    "build_tenants/main/src/notes.md",
                ],
            )
            self.assertEqual(
                report["places"]["generated-record"],
                [
                    "build_tenants/main/src/indexes/.gitattributes",
                    "build_tenants/main/src/indexes/CATALOG.json",
                    "build_tenants/main/src/indexes/one/INDEX.json",
                    "build_tenants/main/src/indexes/one/source/standards/A.md",
                    "build_tenants/main/src/views/page.gen.md",
                ],
            )


class EvidenceByDeclaration(unittest.TestCase):
    def test_a_file_the_product_marks_as_evidence_keeps_exact_values_and_not_positions(self) -> None:
        """An evidence or disposition record that the Product's attribute files mark
        `stdo-evidence` holds the exact values it binds; a position in it still counts,
        an unmarked file counts in full, and the nearest attribute file and the last
        matching line decide, as for `linguist-generated`."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            src = root / "build_tenants/main/src"
            text = "Judged on 3.3.0-rc.7 at " + "ab" * 32 + " under section 4.\n"
            for name in ("evidence/REVIEW.json", "evidence/IMPACT.md", "evidence/draft.md", "notes.md"):
                write(src / name, json.dumps({"note": text}) + "\n" if name.endswith(".json") else text)
            write(root / ".gitattributes", "build_tenants/main/src/evidence/** stdo-evidence\n")
            write(src / "evidence/.gitattributes", "draft.md -stdo-evidence\n")
            report = check_references(definition)
            found = {}
            for path, _, kind, _ in lines_of(report):
                found.setdefault(path, []).append(kind)
            # every report, each a note
            self.assertEqual({path: sorted(kinds) for path, kinds in found.items()}, {
                path: sorted(kinds) for path, kinds in {
                    "build_tenants/main/src/evidence/IMPACT.md": ["section-number"],
                    "build_tenants/main/src/evidence/REVIEW.json": ["section-number"],
                    "build_tenants/main/src/evidence/draft.md": ["release-version", "content-digest", "section-number"],
                    "build_tenants/main/src/notes.md": ["release-version", "content-digest", "section-number"],
                }.items()})
            self.assertEqual(report["breaches"], [])
            # the digest is read from its form alone; the version and the section number rest on what the words mean
            self.assertEqual({item["kind"] for item in report["notes"] if "cannot tell" not in item["instead"]},
                             {"content-digest"})
            self.assertEqual(
                report["places"]["evidence-record"],
                [
                    "build_tenants/main/src/evidence/.gitattributes",
                    "build_tenants/main/src/evidence/IMPACT.md",
                    "build_tenants/main/src/evidence/REVIEW.json",
                ],
            )


class EvidenceQuotations(unittest.TestCase):
    def test_a_quotation_an_evidence_record_binds_by_its_digest_is_kept_verbatim(self) -> None:
        """An evidence record quotes its subject's text with the text's digest beside it
        (`text` and `text_sha256`, over the text alone or with its line end); that text is
        the subject's, kept verbatim, and is not checked. A quotation whose digest does
        not match, the record's own words and an unmarked file still count."""
        quoted = "32. Is it confirmed against the chain of SPEC_METHOD §2?"
        rows = [
            {"text": quoted, "text_sha256": hashlib.sha256((quoted + "\n").encode()).hexdigest()},
            {"text": "Plain §3 quote.", "text_sha256": hashlib.sha256("Plain §3 quote.".encode()).hexdigest()},
            {"text": "Altered §4 quote.", "text_sha256": hashlib.sha256(b"The original quote.\n").hexdigest()},
            {"note": "The reviewer judged §5 again.", "note_sha256": None},
        ]
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            src = root / "build_tenants/main/src"
            write(src / "evidence/REVIEW.json", json.dumps({"rows": rows}, indent=2) + "\n")
            write(src / "notes.json", json.dumps({"rows": rows[:1]}, indent=2) + "\n")
            write(root / ".gitattributes", "build_tenants/main/src/evidence/** stdo-evidence\n")
            report = check_references(definition)
            self.assertCountEqual(
                [(path, kind, text) for path, _, kind, text in lines_of(report)],
                [
                    ("build_tenants/main/src/evidence/REVIEW.json", "section-number", "§4"),
                    ("build_tenants/main/src/evidence/REVIEW.json", "section-number", "§5"),
                    ("build_tenants/main/src/notes.json", "section-number", "§2"),
                    ("build_tenants/main/src/notes.json", "content-digest", rows[0]["text_sha256"]),
                ],
            )


class DeclaredIds(unittest.TestCase):
    def test_an_id_a_declaring_place_holds_keeps_its_name_and_an_undeclared_one_is_reported(self) -> None:
        """An id is never renamed: an `id` or `*_id` value of a generated JSON record, such
        as an index catalog, may be cited by its name although it carries a version, as a
        whole token, in a link path or in a `urn:` name. A name the catalog does not
        declare, a longer token or file name containing a declared id, a release URI and a
        bare version still count, and an authored JSON file or a check fixture declares
        nothing."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            document = json.loads(definition.read_text())
            document["how"]["build_tenants"][0]["fixtures"] = ["./build_tenants/main/src/fixtures/"]
            write(definition, json.dumps(document, indent=2) + "\n")
            src = root / "build_tenants/main/src"
            write(
                src / "indexes/CATALOG.json",
                json.dumps({"entries": [{
                    "id": "corpus-3.1.0-rc.2-index-v2",
                    "subject_id": "urn:acme:corpus:2.0.1:closure",
                    "purpose_id": "python/2",
                    "source_id": "standards/release-3.1.0.md",
                    "release_id": "3.1.0",
                    "plain_id": "index-plain",
                }]}, indent=2) + "\n",
            )
            # the record the design's link names: a link to a file of any kind must resolve
            write(src / "indexes/corpus-3.1.0-rc.2-index-v2/RECORD.json", "{}\n")
            write(src / "data.json", '{"id": "authored-2.0.0-v9"}\n')
            write(src / "fixtures/CATALOG.json", '{"id": "fixture-1.0.0-v1"}\n')
            write(root / ".gitattributes", "build_tenants/main/src/indexes/CATALOG.json linguist-generated\n"
                  "build_tenants/main/src/fixtures/CATALOG.json linguist-generated\n")
            write(
                root / "build_tenants/main/design/README.md",
                "# Design\n\n"
                "Use `corpus-3.1.0-rc.2-index-v2`; its [record](../src/indexes/corpus-3.1.0-rc.2-index-v2/RECORD.json)"
                " binds urn:acme:corpus:2.0.1:closure.\n"
                "Not `corpus-3.1.0-rc.3-index-v2`, `corpus-3.1.0-rc.2-index-v2-extra` or corpus-3.1.0-rc.2-index-v2.json.\n"
                "Not `authored-2.0.0-v9`, `fixture-1.0.0-v1`, `stdo://releases/v3.1.0/` or release 3.1.0.\n",
            )
            report = check_references(definition)
            self.assertEqual(
                report["declared_ids"], ["corpus-3.1.0-rc.2-index-v2", "urn:acme:corpus:2.0.1:closure"]
            )
            # every report is a note: a version that copies no binding is a guess at whose version it is;
            # the basis's 1.0.0, and "release 3.1.0" in a line that names the method's release 3.1.0, are read
            # from their form alone
            self.assertEqual(report["breaches"], [])
            self.assertEqual([(item["line"], item["text"]) for item in report["notes"] if "cannot tell" in item["instead"]],
                             [(4, "3.1.0-rc.3"), (4, "3.1.0-rc.2"), (5, "2.0.0"), (1, "2.0.0")])
            # line 3 cites the declared ids only; each other name is reported in
            # the parts the check reads in it
            self.assertCountEqual(
                lines_of(report),
                [
                    ("build_tenants/main/design/README.md", 4, "version-in-name", "corpus-3.1.0-rc.2-index-v2.json"),
                    ("build_tenants/main/design/README.md", 4, "version-in-name", "3-index-v2"),
                    ("build_tenants/main/design/README.md", 4, "version-in-name", "2-index-v2"),
                    ("build_tenants/main/design/README.md", 4, "release-version", "3.1.0-rc.3"),
                    ("build_tenants/main/design/README.md", 4, "release-version", "3.1.0-rc.2"),
                    ("build_tenants/main/design/README.md", 5, "version-in-name", "stdo://releases/v3.1.0/"),
                    ("build_tenants/main/design/README.md", 5, "version-in-name", "0-v9"),
                    ("build_tenants/main/design/README.md", 5, "version-in-name", "0-v1"),
                    ("build_tenants/main/design/README.md", 5, "release-version", "2.0.0"),
                    ("build_tenants/main/design/README.md", 5, "release-version", "1.0.0"),
                    ("build_tenants/main/design/README.md", 5, "release-version", "3.1.0"),
                    ("build_tenants/main/src/data.json", 1, "version-in-name", "0-v9"),
                    ("build_tenants/main/src/data.json", 1, "release-version", "2.0.0"),
                ],
            )

    def test_a_urn_a_binding_place_holds_is_an_id_unless_it_carries_the_basis_version(self) -> None:
        """A frame basis the definition locates declares its own identity as a `urn:`
        name, which keeps the version it was given; a name that carries the basis's
        version names the basis and is no declared id."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            write(
                root / "specification/PRODUCT.md",
                "# Product\n\n## Frames\n\n| Declaration | urn:test:frame-basis:builder-1.4.0 |\n"
                "| Former | urn:test:frame-basis:builder-1.0.0 |\n\n"
                "Not 1.0.0 alone.\n\n## Scope\n\nThe frames of urn:test:frame-basis:builder-1.4.0 apply;"
                " urn:test:frame-basis:other-2.0.0 is not declared, nor is urn:test:frame-basis:builder-1.0.0.\n",
            )
            report = check_references(definition)
            self.assertEqual(report["declared_ids"], ["urn:test:frame-basis:builder-1.4.0"])
            # each version is a note: the basis's is read from its form wherever it stands, another is a guess
            self.assertEqual(report["breaches"], [])
            self.assertEqual([item["text"] for item in report["notes"] if "cannot tell" in item["instead"]], ["2.0.0"])
            self.assertCountEqual(
                lines_of(report),
                [
                    ("specification/PRODUCT.md", 6, "release-version", "1.0.0"),
                    ("specification/PRODUCT.md", 8, "release-version", "1.0.0"),
                    ("specification/PRODUCT.md", 12, "release-version", "2.0.0"),
                    ("specification/PRODUCT.md", 12, "release-version", "1.0.0"),
                ],
            )


# A page with four reports, each a note: a release version, a section number, an ordinal and a digest.
SILENCED = (
    "This page stands on STDO 3.3.0, cites SPEC_METHOD §4 and the second row of the table, "
    "and digest " + "0123456789abcdef" * 4 + ".\n"
)
SILENCED_KINDS = ["release-version", "content-digest", "section-number", "ordinal"]


class NoSilencing(unittest.TestCase):
    """The review's silencing cases: no file name, folder name, attribute on a page the
    definition declares as specification or design, or kind value alone exempts a page;
    an unreadable page and a declared surface that is a symlink make the report invalid;
    and the report lists every file and directory it did not read, with the reason,
    among them a symlink inside a declared surface, which its walk does not follow."""

    def kinds_in(self, report: dict, path: str) -> list[str]:
        return [kind for p, _, kind, _ in lines_of(report) if p == path]

    def test_no_page_is_exempt_by_its_file_or_folder_name(self) -> None:
        pages = (
            "build_tenants/main/design/distributed-lock.md",
            "build_tenants/main/design/session.lock.md",
            "build_tenants/main/design/build/PIPELINE.md",
            "build_tenants/main/design/target/T.md",
            "build_tenants/main/src/vendor/VENDOR.md",
            "build_tenants/main/src/node_modules/x/README.md",
            "specification/requirements/vendor/VENDOR.md",
            "specification/requirements/CHANGES.md",
            "specification/requirements/release-notes.md",
            "specification/requirements/LICENSE.md",
            "build_tenants/main/src/grounds-lock.yaml",
            "build_tenants/main/src/GROUNDS.lock.json",
        )
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            for page in pages:
                write(root / page, json.dumps({"note": SILENCED}) + "\n" if page.endswith(".json") else SILENCED)
            report = check_references(definition)
            for page in pages:
                self.assertEqual(sorted(self.kinds_in(report, page)), sorted(SILENCED_KINDS), page)
            # each page's reports are notes: the command lists them and passes
            code, text = run_main("check-references", "--definition", str(definition))
            self.assertEqual(code, 0, text)
            for page in pages:
                self.assertIn(f"note: {page}:1: ", text)

    def test_an_attribute_never_exempts_a_page_on_a_specification_or_design_surface(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            for path in ("specification/INTENT.md", "build_tenants/main/design/README.md",
                         "build_tenants/main/src/notes.md", "build_tenants/main/src/data.json"):
                write(root / path, "") if not (root / path).exists() else None
                (root / path).write_text(
                    json.dumps({"note": SILENCED}) + "\n" if path.endswith(".json")
                    else (root / path).read_text() + SILENCED
                )
            for attributes in ("specification/INTENT.md linguist-generated\n", "* linguist-generated\n",
                               "*.md stdo-evidence\n", "* stdo-evidence\n"):
                write(root / ".gitattributes", attributes)
                report = check_references(definition)
                for page in ("specification/INTENT.md", "build_tenants/main/design/README.md"):
                    self.assertEqual(sorted(self.kinds_in(report, page)), sorted(SILENCED_KINDS), (attributes, page))
            # on an implementation surface an attribute declares a data record or a generated page
            write(root / ".gitattributes", "* linguist-generated\n")
            report = check_references(definition)
            self.assertEqual(self.kinds_in(report, "build_tenants/main/src/notes.md"), [])
            self.assertEqual(self.kinds_in(report, "build_tenants/main/src/data.json"), [])
            self.assertIn(
                {"path": "build_tenants/main/src/notes.md", "reason": "generated record: marked linguist-generated"},
                report["not_read"],
            )

    def test_a_text_page_on_a_specification_or_design_surface_is_never_exempt(self) -> None:
        """The recheck's R-6: a name or an attribute exempts a JSON data record, and a page on
        an implementation surface, never another page on a declared specification or design
        surface, whatever its extension or none."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            read = ("specification/requirements/NOTICE.txt", "specification/requirements/REQS.txt",
                    "specification/requirements/NOTICE", "specification/requirements/REQS.rst",
                    "build_tenants/main/design/CHANGES.txt", "build_tenants/main/design/LICENSE")
            for page in (*read, "build_tenants/main/src/NOTICE.txt"):
                write(root / page, SILENCED)
            write(root / "specification/requirements/rules.json", json.dumps({"note": SILENCED}) + "\n")
            write(root / ".gitattributes",
                  "specification/requirements/REQS.txt linguist-generated\nspecification/requirements/REQS.rst linguist-generated\n"
                  "specification/requirements/rules.json linguist-generated\n")
            report = check_references(definition)
            for page in read:
                self.assertEqual(sorted(self.kinds_in(report, page)), sorted(SILENCED_KINDS), page)
            # a data record marked generated, and a notice on an implementation surface, are not pages of the rule
            self.assertIn({"path": "specification/requirements/rules.json", "reason": "generated record: marked linguist-generated"},
                          report["not_read"])
            self.assertIn({"path": "build_tenants/main/src/NOTICE.txt", "reason": "third-party text: named as a licence or notice"},
                          report["not_read"])

    def test_a_kind_value_alone_makes_no_binding_place_and_no_frame_declaration(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            (root / "specification/INTENT.md").write_text((root / "specification/INTENT.md").read_text() + SILENCED)
            (root / "build_tenants/main/design/README.md").write_text(
                (root / "build_tenants/main/design/README.md").read_text() + SILENCED
            )
            write(root / "specification/frames.json",
                  json.dumps({"kind": "reference_frame_declarations", "frames": [{"path": "INTENT.md"}]}) + "\n")
            write(root / "build_tenants/main/design/adrs/frames.json",
                  json.dumps({"kind": "reference_frame_declarations", "frames": [{"path": "README.md"}]}) + "\n")
            write(root / "specification/requirements/rules.json",
                  json.dumps({"kind": "stdo.product-definition", "note": SILENCED}) + "\n")
            report = check_references(definition)
            self.assertEqual(sorted(self.kinds_in(report, "specification/INTENT.md")), sorted(SILENCED_KINDS))
            self.assertEqual(sorted(self.kinds_in(report, "build_tenants/main/design/README.md")), sorted(SILENCED_KINDS))
            self.assertEqual(sorted(self.kinds_in(report, "specification/requirements/rules.json")), sorted(SILENCED_KINDS))
            self.assertEqual(report["places"]["binding-place"], ["stdo_default.json"])
            self.assertNotIn("generated-page", report["places"])

    def test_a_declared_id_that_names_the_method_release_or_the_basis_is_not_exempt(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            on_basis(definition, "stdo://releases/v3.3.0/")
            write(root / "build_tenants/main/src/package.json",
                  json.dumps({"name": "x", "basis_id": "stdo-v3.3.0", "release_id": "release-3.3.0",
                              "index_id": "stdo-3.3.0-rc.7-sdlc-workflow-v1", "plain_id": "corpus-2.0.1-index"}) + "\n")
            write(root / "specification/GOALS.md",
                  "# Goals\n\nThe build is stdo-v3.3.0 as bound, release-3.3.0, stdo-3.3.0-rc.7-sdlc-workflow-v1"
                  " and corpus-2.0.1-index.\n")
            report = check_references(definition)
            self.assertEqual(report["declared_ids"], ["corpus-2.0.1-index"])
            self.assertEqual(
                [(kind, text) for p, _, kind, text in lines_of(report) if p == "specification/GOALS.md"],
                [
                    ("version-in-name", "7-sdlc-workflow-v1"),
                    ("release-version", "v3.3.0"),
                    ("release-version", "3.3.0"),
                    ("release-version", "3.3.0-rc.7"),
                ],
            )

    def test_an_unreadable_page_and_a_symlinked_surface_make_the_report_invalid(self) -> None:
        def surface_directory(root: Path, definition: Path) -> None:
            shutil.rmtree(root / "build_tenants/main/design")
            (root / "build_tenants/main/design").symlink_to(
                write(root / "shared/design/README.md", "# Design\n\nThe design.\n").parent, target_is_directory=True)

        def located_page(root: Path, definition: Path) -> None:
            # the product page, which the definition also locates as the reference-frame basis
            (root / "specification/PRODUCT.md").unlink()
            (root / "specification/PRODUCT.md").symlink_to(
                write(root / "shared/PRODUCT.md", "# Product\n\n## Frames\n\nThe frames.\n"))

        def surface_inside_a_surface(root: Path, definition: Path) -> None:
            with_tenant(definition, design=["./build_tenants/main/design/#design", "./build_tenants/main/design/LINK.md"])
            (root / "build_tenants/main/design/LINK.md").symlink_to(root / "specification/INTENT.md")

        cases = {
            "NUL byte": lambda root, definition: (root / "build_tenants/main/design/nul.md").write_bytes(
                b"# Nul\n\n" + SILENCED.encode() + b"\x00\n"),
            "Latin-1 byte": lambda root, definition: (root / "build_tenants/main/design/latin1.md").write_bytes(
                b"# Latin\n\ncaf\xe9. " + SILENCED.encode()),
            "symlinked surface": surface_directory,
            "symlinked located page": located_page,
            "symlinked surface inside a surface": surface_inside_a_surface,
        }
        expected = {
            "NUL byte": ("build_tenants/main/design/nul.md", "page is not UTF-8 text: it holds a NUL byte"),
            "Latin-1 byte": ("build_tenants/main/design/latin1.md", "page is not UTF-8 text"),
            "symlinked surface": ("build_tenants/main/design", "symlink"),
            "symlinked located page": ("specification/PRODUCT.md", "symlink"),
            "symlinked surface inside a surface": ("build_tenants/main/design/LINK.md", "symlink"),
        }
        for name, make in cases.items():
            with self.subTest(name), tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary) / "product"
                definition = product(root)
                make(root, definition)
                report = check_references(definition)
                self.assertEqual(report["invalid"], [{"path": expected[name][0], "reason": expected[name][1]}])
                self.assertNotIn(expected[name][0], [item["path"] for item in report["not_read"]])
                self.assertFalse(report["valid"])
                code, text = run_main("check-references", "--definition", str(definition))
                self.assertEqual(code, 2, text)
                self.assertIn(f"invalid: {expected[name][0]}: {expected[name][1]}", text.splitlines())

    def test_a_symlink_inside_a_declared_surface_is_not_read_and_not_followed(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary) / "product"
            definition = product(root)
            record_adoption(definition)
            checked = check_references(definition)["files_checked"]
            # each link leads to a page with four breaches, outside the Product
            (root / "specification/requirements/shared").symlink_to(
                write(root.parent / "shared/SHARED.md", SILENCED).parent, target_is_directory=True)
            (root / "specification/requirements/LINK.md").symlink_to(write(root.parent / "outside.md", SILENCED))
            (root / "build_tenants/main/src/dangling.py").symlink_to(root.parent / "absent.py")
            links = [
                {"path": "build_tenants/main/src/dangling.py", "reason": "symlink"},
                {"path": "specification/requirements/LINK.md", "reason": "symlink"},
                {"path": "specification/requirements/shared", "reason": "symlink"},
            ]
            report = check_references(definition)
            self.assertEqual((report["valid"], report["invalid"], lines_of(report)), (True, [], []))
            self.assertEqual(report["not_read"], links)
            self.assertEqual(report["files_checked"], checked)
            code, text = run_main("check-references", "--definition", str(definition))
            self.assertEqual(code, 0, text)
            for item in links:
                self.assertIn(f"not read: {item['path']}: symlink", text.splitlines())
            self.assertNotIn("SHARED.md", text)
            code, text = run_main("check-references", "--definition", str(definition), "--json")
            self.assertEqual(code, 0, text)
            self.assertEqual(json.loads(text)["not_read"], links)

    def test_the_report_lists_what_it_did_not_read_and_why(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            with_tenant(definition, fixtures=["./build_tenants/main/src/fixtures/"])
            src = root / "build_tenants/main/src"
            write(src / "fixtures/git.txt", SILENCED)
            (src / "logo.png").write_bytes(b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR")
            write(src / "LICENSE", "Apache License\nVersion 2.0, January 2004\n")
            write(src / "package-lock.json", json.dumps({"name": "x", "lockfileVersion": 3, "packages": {}}) + "\n")
            write(src / "pnpm-lock.yaml", "lockfileVersion: '9.0'\n")
            write(src / ".git/HEAD", "ref: refs/heads/main\n")
            write(root / ".gitattributes", "build_tenants/main/src/pnpm-lock.yaml linguist-generated\n")
            report = check_references(definition)
            self.assertTrue(report["valid"], lines_of(report))
            self.assertEqual(report["invalid"], [])
            self.assertEqual(
                report["not_read"],
                [
                    {"path": "build_tenants/main/src/.git", "reason": "version-control store"},
                    {"path": "build_tenants/main/src/LICENSE", "reason": "third-party text: named as a licence or notice"},
                    {"path": "build_tenants/main/src/fixtures/git.txt", "reason": "check fixture the definition declares"},
                    {"path": "build_tenants/main/src/logo.png", "reason": "binary file, not a page"},
                    {"path": "build_tenants/main/src/package-lock.json", "reason": "generated record: a lock file by its kind"},
                    {"path": "build_tenants/main/src/pnpm-lock.yaml", "reason": "generated record: marked linguist-generated"},
                ],
            )
            code, text = run_main("check-references", "--definition", str(definition))
            self.assertEqual(code, 0, text)
            self.assertIn("not read: build_tenants/main/src/logo.png: binary file, not a page", text.splitlines())
            # a record root on a declared surface is listed as a directory
            document = json.loads(definition.read_text())
            document["how"]["build_tenants"][0]["implementation"].append("./")
            write(definition, json.dumps(document, indent=2) + "\n")
            write(root / ".ai-workspace/sprints/S-1.md", SILENCED)
            report = check_references(definition)
            self.assertIn({"path": ".ai-workspace/sprints", "reason": "record root the definition declares"}, report["not_read"])


NOT_YET = "declared, not yet written"
READ_NOTHING = "no authored page read"


def set_up_product(root: Path) -> Path:
    """A Product as a builder sets it up: its definition declares the goals page and a
    build tenant's design, code and tests, none of them written yet."""
    definition = product(root)
    with_tenant(
        definition,
        design=["./build_tenants/main/design/#design"],
        implementation=["./build_tenants/main/code/#code", "./build_tenants/main/tests/#tests"],
    )
    (root / "specification/GOALS.md").unlink()
    shutil.rmtree(root / "build_tenants")
    return definition


class UnderConstruction(unittest.TestCase):
    """A Product under construction declares surfaces it has not written yet, as a Product a
    builder has just set up declares its goals and its build tenant's design, code and tests.
    The report lists each among what it did not read and does not fail for it. A path the
    caller names that does not exist, and a run that reads no file, make the report invalid."""

    UNWRITTEN = [
        {"path": "build_tenants/main/code", "reason": NOT_YET},
        {"path": "build_tenants/main/design", "reason": NOT_YET},
        {"path": "build_tenants/main/tests", "reason": NOT_YET},
        {"path": "specification/GOALS.md", "reason": NOT_YET},
    ]

    def test_a_product_just_set_up_is_checked_and_lists_what_is_not_yet_written(self) -> None:
        for adopted in (False, True):
            with self.subTest(adopted=adopted), tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary)
                definition = set_up_product(root)
                if adopted:
                    record_adoption(definition)
                intent = str(root / "specification/INTENT.md")
                report = check_references(definition)
                self.assertEqual((report["valid"], report["invalid"]), (True, []))
                self.assertEqual(report["not_read"], self.UNWRITTEN)
                code, text = run_main("check-references", "--definition", str(definition))
                self.assertEqual(code, 0, text)
                self.assertIn(f"not read: specification/GOALS.md: {NOT_YET}", text.splitlines())
                # as a builder calls it: on the page a session wrote, as data
                code, text = run_main("check-references", "--definition", str(definition), "--json", intent)
                self.assertEqual(code, 0, text)
                narrowed = json.loads(text)
                self.assertEqual((narrowed["valid"], narrowed["invalid"], narrowed["files_checked"]), (True, [], 1))

                # the one page numbers its heading
                write(root / "specification/INTENT.md", "# Intent\n\n## 4. Why\n")
                breach = [("specification/INTENT.md", 3, "numbered-heading", "## 4. Why")]
                report = check_references(definition)
                self.assertEqual(lines_of(report), breach)
                self.assertEqual((report["invalid"], report["not_read"]), ([], self.UNWRITTEN))
                self.assertEqual(report["standing"], "predicate" if adopted else "measure")
                code, text = run_main("check-references", "--definition", str(definition), "--json", intent)
                self.assertEqual(code, 1 if adopted else 0, text)
                narrowed = json.loads(text)
                self.assertEqual((lines_of(narrowed), narrowed["invalid"]), (breach, []))

    def test_a_named_path_that_does_not_exist_makes_the_report_invalid(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = set_up_product(root)
            record_adoption(definition)
            for named in ("specification/requirements/MISSING.md", "build_tenants/main/design"):
                with self.subTest(named):
                    report = check_references(definition, [root / named])
                    self.assertEqual(report["invalid"], [{"path": named, "reason": "named path does not exist"}])
                    self.assertFalse(report["valid"])
                    code, text = run_main("check-references", "--definition", str(definition), str(root / named))
                    self.assertEqual(code, 2, text)
                    self.assertIn(f"invalid: {named}: named path does not exist", text.splitlines())

    def test_a_run_that_reads_no_file_makes_the_report_invalid(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = set_up_product(root)
            code_surface = root / "build_tenants/main/code"
            code_surface.mkdir(parents=True)
            (code_surface / "logo.png").write_bytes(b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR")
            report = check_references(definition, [code_surface])
            self.assertEqual(report["files_checked"], 0)
            self.assertEqual(report["invalid"], [{"path": "build_tenants/main/code", "reason": READ_NOTHING}])
            self.assertEqual(
                report["not_read"], [{"path": "build_tenants/main/code/logo.png", "reason": "binary file, not a page"}]
            )
            # a measure too: whatever the standing, a run that read nothing exits 2
            code, text = run_main("check-references", "--definition", str(definition), str(code_surface))
            self.assertEqual(code, 2, text)
            self.assertIn(f"invalid: build_tenants/main/code: {READ_NOTHING}", text.splitlines())
            write(code_surface / "main.py", "print('hello')\n")
            report = check_references(definition, [code_surface])
            self.assertEqual((report["invalid"], report["files_checked"]), ([], 1))


class DeclaredPlacesHideNoPage(unittest.TestCase):
    """The recheck's R-5: the definition's own declarations take no authored page out of the
    check unseen. A record root or check fixtures that equal or contain a declared goals,
    WHAT, common HOW, design or reference-frame-basis surface or a located page make the
    report invalid, naming both; a run that reads no authored page, only the definition or
    nothing, is invalid on a full run as on a narrowed one; and the text names each declared
    surface not yet written beside its summary."""

    def declare(self, definition: Path, change) -> None:
        document = json.loads(definition.read_text(encoding="utf-8"))
        change(document)
        write(definition, json.dumps(document, indent=2) + "\n")

    def test_a_record_root_or_check_fixtures_that_hold_a_declared_surface_make_the_report_invalid(self) -> None:
        cases = {
            "comments root declared as the whole Product": (
                lambda d: d["ticketing"]["comments"].update(root="./"),
                ".", "the comments root, a record root the definition declares, contains the declared ",
                ["goals surface specification/GOALS.md", "specification surface specification/requirements",
                 "design surface build_tenants/main/design", "located page specification/PRODUCT.md"],
            ),
            "a ticket lane declared as the specification folder": (
                lambda d: d["ticketing"]["tickets"]["lanes"].update(completed="./specification/"),
                "specification", "the ticket lane completed, a record root the definition declares, contains the declared ",
                ["intent surface specification/INTENT.md", "product surface specification/PRODUCT.md",
                 "specification surface specification/requirements"],
            ),
            "a sprints root declared as the goals page": (
                lambda d: d["ticketing"]["sprints"].update(root="./specification/GOALS.md"),
                "specification/GOALS.md", "the sprints root, a record root the definition declares, contains the declared ",
                ["goals surface specification/GOALS.md"],
            ),
            "a tenant's design declared as its check fixtures": (
                lambda d: d["how"]["build_tenants"][0].update(fixtures=["./build_tenants/main/design/"]),
                "build_tenants/main/design", "check fixtures the definition declares contains the declared ",
                ["design surface build_tenants/main/design"],
            ),
        }
        for name, (change, place, opening, named) in cases.items():
            for adopted in (True, False):
                with self.subTest(name, adopted=adopted), tempfile.TemporaryDirectory() as temporary:
                    root = Path(temporary)
                    definition = product(root)
                    if adopted:
                        record_adoption(definition)
                    (root / "specification/INTENT.md").write_text((root / "specification/INTENT.md").read_text() + SILENCED)
                    self.declare(definition, change)
                    report = check_references(definition)
                    self.assertEqual([item["path"] for item in report["invalid"]], [place])
                    reason = report["invalid"][0]["reason"]
                    self.assertTrue(reason.startswith(opening), reason)
                    for surface in named:
                        self.assertIn(surface, reason)
                    self.assertFalse(report["valid"])
                    code, text = run_main("check-references", "--definition", str(definition))
                    self.assertEqual(code, 2, text)
                    self.assertIn(f"invalid: {place}: {reason}", text.splitlines())
                    # narrowed to a page elsewhere, the report is still invalid: the definition is
                    code, text = run_main("check-references", "--definition", str(definition), "--json",
                                          str(root / "build_tenants/main/src"))
                    self.assertEqual(code, 2, text)
                    self.assertIn(report["invalid"][0], json.loads(text)["invalid"])

    def test_a_record_root_inside_a_surface_and_fixtures_inside_a_tenant_keep_the_report_valid(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            self.declare(definition, lambda d: (
                d["what"].update(specification=["./specification/"]),
                d["ticketing"]["tickets"]["lanes"].update(completed="./specification/tickets/"),
                d["how"]["build_tenants"][0].update(fixtures=["./build_tenants/main/src/fixtures/"]),
            ))
            write(root / "specification/tickets/T-1.md", SILENCED)
            write(root / "build_tenants/main/src/fixtures/git.txt", SILENCED)
            report = check_references(definition)
            self.assertEqual((report["valid"], report["invalid"], lines_of(report)), (True, [], []))
            self.assertIn({"path": "specification/tickets", "reason": "record root the definition declares"}, report["not_read"])

    def test_a_run_that_reads_only_the_definition_is_invalid_full_or_narrowed(self) -> None:
        def mistyped(d: dict) -> None:
            for key in ("intent", "product"):
                d["what"][key] = f"./specification/X{key}.md"
            d["what"]["specification"] = ["./specification/Xreq/"]
            d["ticketing"]["goals"] = "./specification/XGOALS.md"
            d["reference_frame_bases"][0]["uri"] = "./specification/XRFB.md"
            d["constitution"]["agent_bootstrap"]["targets"] = ["./XAGENTS.md"]
            d["how"]["build_tenants"][0].update(design=["./Xbt/design/"], implementation=["./Xbt/"])

        for adopted in (True, False):
            with self.subTest(adopted=adopted), tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary)
                definition = product(root)
                if adopted:
                    record_adoption(definition)
                (root / "specification/PRODUCT.md").write_text((root / "specification/PRODUCT.md").read_text() + SILENCED)
                self.declare(definition, mistyped)
                report = check_references(definition)
                # the one file read is the definition: no authored page was read
                self.assertEqual((report["files_checked"], report["breaches"]), (1, []))
                self.assertEqual(report["invalid"], [{"path": ".", "reason": READ_NOTHING}])
                self.assertFalse(report["valid"])
                code, text = run_main("check-references", "--definition", str(definition))
                self.assertEqual(code, 2, text)
                self.assertIn(f"invalid: .: {READ_NOTHING}", text.splitlines())
                # narrowed to the definition alone, the same
                narrowed = check_references(definition, [definition])
                self.assertEqual(narrowed["invalid"], [{"path": "stdo_default.json", "reason": READ_NOTHING}])
        # a Product just set up, its first pages written and other surfaces not yet, stays valid
        with tempfile.TemporaryDirectory() as temporary:
            definition = set_up_product(Path(temporary))
            record_adoption(definition)
            report = check_references(definition)
            self.assertEqual((report["valid"], report["invalid"]), (True, []))
            self.assertGreater(report["files_checked"], 1)

    def test_the_text_names_each_declared_surface_not_yet_written_beside_its_summary(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = set_up_product(root)
            record_adoption(definition)
            code, text = run_main("check-references", "--definition", str(definition))
            self.assertEqual(code, 0, text)
            lines = text.splitlines()
            summary = next(index for index, line in enumerate(lines) if line.startswith("0 breaches in "))
            self.assertEqual(
                lines[summary + 1],
                f"{NOT_YET}, so not read: build_tenants/main/code, build_tenants/main/design, "
                "build_tenants/main/tests, specification/GOALS.md",
            )
            self.assertTrue(lines[summary + 2].startswith("by kind: "))
            # a typo in a declared surface is named there too, and the pages it read before, which
            # the names record lists, are reported as no longer read
            self.declare(definition, lambda d: d["what"].update(specification=["./specification/requirments/"]))
            code, text = run_main_as_found("check-references", "--definition", str(definition))
            self.assertEqual(code, 1, text)
            self.assertIn("specification/requirments", next(
                line for line in text.splitlines() if line.startswith(f"{NOT_YET}, so not read: ")))
            self.assertTrue(text.startswith(
                "stdo_default.names.json:19: dead-citation: specification/requirements/README.md: where the "
                "definition's path to it is mistyped, correct it"), text)
            # a report with every surface written says nothing of the kind
            code, text = run_main("check-references", "--definition", str(product(root / "written")))
            self.assertNotIn(f"{NOT_YET}, so not read", text)


class MethodReleaseAtTheBasis(unittest.TestCase):
    """The method's release identity, its release URI, version name or manifest digest,
    is lawful only at the basis, `constitution.stdo`: a copy anywhere else is a breach
    whether or not it equals the current basis, in a located binding place, a
    dependency page, a package manifest and the definition's other fields."""

    def test_a_copy_in_a_dependency_page_stays_a_breach_after_the_basis_moves(self) -> None:
        text = "# Dependencies\n\nThe method: stdo://releases/v3.3.0/ (STDO 3.3.0).\nGit 2.38 or later.\n"
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            document = json.loads(definition.read_text())
            document["what"]["dependencies"] = ["./specification/requirements/DEPENDENCIES.md"]
            write(definition, json.dumps(document, indent=2) + "\n")
            write(root / "specification/requirements/DEPENDENCIES.md", text)
            found = {}
            for uri in ("stdo://releases/v3.3.0/", "stdo://releases/v3.3.1/"):
                on_basis(definition, uri)
                found[uri] = [(kind, value) for path, _, kind, value in lines_of(check_references(definition))
                              if path == "specification/requirements/DEPENDENCIES.md"]
            self.assertEqual(
                found["stdo://releases/v3.3.0/"],
                [("version-in-name", "stdo://releases/v3.3.0/"), ("release-version", "3.3.0")],
            )
            self.assertEqual(found["stdo://releases/v3.3.1/"], found["stdo://releases/v3.3.0/"])

    def test_a_copy_in_the_definition_outside_the_basis_is_a_breach(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            on_basis(definition, "stdo://releases/v3.3.0/")
            document = json.loads(definition.read_text())
            document["$schema"] = "stdo://releases/v3.3.0/standards/schemas/product-definition.schema.json"
            document["local_constitution"]["overrides"] = [{
                "uri": "./specification/PRODUCT.md#frames",
                "overrides": ["stdo://releases/v3.3.0-rc.7/standards/ODD.md"],
                "authority": ["./specification/INTENT.md"],
                "applies_to": ["urn:test:product-definition:one"],
            }]
            write(definition, json.dumps(document, indent=2) + "\n")
            write(root / "build_tenants/main/src/package.json",
                  json.dumps({"name": "x", "version": "1.2.3", "basis_id": "stdo-v3.3.0"}) + "\n")
            report = check_references(definition)
            self.assertEqual(
                [(path, kind, text) for path, _, kind, text in lines_of(report)],
                [
                    ("build_tenants/main/src/package.json", "release-version", "v3.3.0"),
                    ("stdo_default.json", "version-in-name", "stdo://releases/v3.3.0/"),
                    ("stdo_default.json", "version-in-name", "stdo://releases/v3.3.0-rc.7/"),
                ],
            )
            # the basis, the selector and an override named relative to the basis are lawful
            document["$schema"] = "urn:stdo:schema:product-definition:3"
            document["local_constitution"]["overrides"][0]["basis"] = "#/constitution/stdo/basis"
            document["local_constitution"]["overrides"][0]["overrides"] = ["standards/ODD.md"]
            write(definition, json.dumps(document, indent=2) + "\n")
            self.assertEqual(
                [path for path, *_ in lines_of(check_references(definition))],
                ["build_tenants/main/src/package.json"],
            )

    def test_an_attribute_never_makes_the_definition_a_generated_record(self) -> None:
        """`* linguist-generated` would otherwise exempt the Product Definition, the binding
        place of the basis, and with it a copy of the method's release outside the basis."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            on_basis(definition, "stdo://releases/v3.3.0/")
            document = json.loads(definition.read_text())
            document["$schema"] = "stdo://releases/v3.3.0/standards/schemas/product-definition.schema.json"
            write(definition, json.dumps(document, indent=2) + "\n")
            write(root / ".gitattributes", "* linguist-generated\n")
            report = check_references(definition)
            self.assertEqual(
                [(path, kind, text) for path, _, kind, text in lines_of(report)],
                [("stdo_default.json", "version-in-name", "stdo://releases/v3.3.0/")],
            )
            self.assertEqual(report["places"]["binding-place"], ["stdo_default.json"])
            self.assertNotIn("stdo_default.json", [entry["path"] for entry in report["not_read"]])

    def test_an_override_named_relative_to_the_basis_verifies_against_the_shipped_schema(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates())
            document = json.loads(definition.read_text(encoding="utf-8"))
            document["local_constitution"]["overrides"] = [{
                "uri": "./specification/PRODUCT.md#product-terms",
                "basis": "#/constitution/stdo/basis",
                "overrides": ["standards/SPEC_METHOD.md#reference-binding"],
                "authority": ["./specification/PRODUCT.md"],
                "applies_to": ["urn:stdo:product-definition:new-product"],
            }]
            write(definition, json.dumps(document, indent=2) + "\n")
            code, text = run_main("--store", str(store.root), "status", "--definition", str(definition))
            self.assertEqual(code, 0, text)
            self.assertEqual(json.loads(text)["failures"], [])
            self.assertTrue(check_references(definition)["valid"], lines_of(check_references(definition)))


class Citations(unittest.TestCase):
    """A heading citation, a link with a fragment to a page of the Product, the plain form
    "MEMBER, Heading words" for a standard of the method, or a fragment in the definition,
    resolves against its page's present headings and declared ids, into the basis's standards
    where the store holds the basis. One that resolves to nothing is a dead citation; the
    listing names a heading's citers."""

    CITERS = (
        "# Requirements\n\n## REQ-NEW-001 First requirement\n\nIt holds.\n\n"
        "See [the terms](../PRODUCT.md#product-terms).\n"
        "As [PRODUCT, Product Terms](../PRODUCT.md#product-terms) says.\n"
        "A wrapped [link to the\nterms](../PRODUCT.md#product-terms).\n"
        "Under [PRODUCT, Product Terms](../PRODUCT.md#product-terms),\nwrapped.\n"
        "| Row | [PRODUCT, Product Terms](../PRODUCT.md#product-terms) |\n"
        "The rule is SPEC_METHOD, Reference binding.\n"
        "Not a citation: GOALS, INTENT and PRODUCT; nor `PRODUCT, Product Terms` in code.\n"
        "Nor [a placeholder](../PRODUCT.md#replace-with-term).\n"
        "Nor PRODUCT, Product End State, a heading it does not hold, said in [no link](../PRODUCT.md).\n"
        "Wrapped: SPEC_METHOD,\nReference binding's rule.\n"
    )

    def project(self, root: Path) -> tuple[Path, Path, Store]:
        project, definition, store = new_project(root, lawful_templates(), BASIS_STANDARDS)
        document = json.loads(definition.read_text(encoding="utf-8"))
        document["product"]["bounded_context"] = {
            "id": "urn:stdo:bounded-context:new-product",
            "definition": "./specification/PRODUCT.md#product-terms",
        }
        write(definition, json.dumps(document, indent=2) + "\n")
        write(project / "specification/requirements/README.md", self.CITERS)
        write(
            project / "specification/PRODUCT.md",
            "# Product\n\n## Product Terms\n\nThe terms; [these terms](#product-terms).\nREQ-NEW-001 holds them.\n",
        )
        return project, definition, store

    # (path, line) of each citation of PRODUCT, Product Terms in `project`.
    CITED = [
        ("specification/PRODUCT.md", 5),
        ("specification/requirements/README.md", 7),
        ("specification/requirements/README.md", 8),
        ("specification/requirements/README.md", 10),
        ("specification/requirements/README.md", 11),
        ("specification/requirements/README.md", 13),
        ("stdo_default.json", 10),
    ]

    def test_renaming_a_cited_heading_yields_exactly_its_citers_as_dead_citations(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = self.project(Path(temporary))
            before = check_references(definition, store=store)
            self.assertEqual(lines_of(before), [
                ("specification/requirements/README.md", 17, "dead-citation", "PRODUCT, Product End State"),
            ])
            self.assertEqual(before["basis_standards"]["read"], True)
            listing = cited_by(definition, "specification/PRODUCT.md#product-terms", store=store)
            self.assertEqual([(item["path"], item["line"]) for item in listing["citations"]], self.CITED)
            # the heading's words name the same target as its anchor
            self.assertEqual(
                cited_by(definition, "specification/PRODUCT.md#Product Terms", store=store)["citations"],
                listing["citations"],
            )
            page = project / "specification/PRODUCT.md"
            page.write_text(page.read_text().replace("## Product Terms", "## Product Vocabulary"))
            after = check_references(definition, store=store)
            dead = [(path, line) for path, line, kind, _ in lines_of(after) if kind == "dead-citation"]
            # the names record lists the name the page no longer holds: one line more, at the record
            record = [(path, text) for path, _, kind, text in lines_of(after) if path == "stdo_default.names.json"]
            self.assertEqual(record, [("stdo_default.names.json", "specification/PRODUCT.md#product-terms")])
            dead = [item for item in dead if item[0] != "stdo_default.names.json"]
            self.assertEqual(sorted(set(dead) - {("specification/requirements/README.md", 17)}), self.CITED)
            self.assertEqual(len(dead), len(self.CITED) + 1)
            self.assertFalse(after["valid"])
            # a name the names record lists and the page no longer holds lists its citers, the repair list
            self.assertEqual(
                [(item["path"], item["line"]) for item in
                 cited_by(definition, "specification/PRODUCT.md#product-terms", store=store)["citations"]],
                self.CITED,
            )
            # a name the page never held is no target
            with self.assertRaisesRegex(StdoError, "product-words names no heading, alias or id"):
                cited_by(definition, "specification/PRODUCT.md#product-words", store=store)
            # with the alias the rename leaves, the listing names the citers under either name
            page.write_text(page.read_text().replace(
                "## Product Vocabulary\n", '## Product Vocabulary\n<a id="product-terms"></a>\n'))
            self.assertEqual(
                [(item["path"], item["line"]) for item in
                 cited_by(definition, "specification/PRODUCT.md#product-vocabulary", store=store)["citations"]],
                [(path, line + 1 if path == "specification/PRODUCT.md" else line) for path, line in self.CITED],
            )

    def test_a_citation_into_the_basis_resolves_only_where_the_store_holds_the_basis(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = self.project(Path(temporary))
            page = project / "specification/requirements/README.md"
            page.write_text(page.read_text().replace("SPEC_METHOD, Reference binding", "SPEC_METHOD, Reference rule"))
            report = check_references(definition, store=store)
            self.assertIn(
                ("specification/requirements/README.md", 14, "dead-citation", "SPEC_METHOD, Reference rule"),
                lines_of(report),
            )
            without = check_references(definition)
            self.assertNotIn(14, [line for path, line, kind, _ in lines_of(without) if kind == "dead-citation"])
            self.assertEqual(without["basis_standards"]["read"], False)
            self.assertIn(
                "basis: citations into the basis's standards are not resolved: no store was given",
                render_text(without),
            )

    def test_the_listing_is_an_option_of_the_command_in_text_and_json(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = self.project(Path(temporary))
            code, text = run_main(
                "--store", str(store.root), "check-references", "--definition", str(definition),
                "--cited", "specification/PRODUCT.md#product-terms",
            )
            self.assertEqual(code, 0, text)
            self.assertEqual(
                [line.split(": ")[0] for line in text.splitlines()[:-1]],
                [f"{path}:{line}" for path, line in self.CITED],
            )
            self.assertEqual(text.splitlines()[-1], "7 citations of specification/PRODUCT.md#product-terms")
            code, text = run_main(
                "--store", str(store.root), "check-references", "--definition", str(definition),
                "--cited", "REQ-NEW-001", "--json",
            )
            self.assertEqual(code, 0, text)
            listing = json.loads(text)
            self.assertEqual(listing["kind"], "stdo.reference-citations")
            self.assertEqual(
                [(item["path"], item["line"]) for item in listing["citations"]],
                [("specification/PRODUCT.md", 6)],
            )

    def test_the_payload_citations_resolve(self) -> None:
        """Every heading citation in the shipped standards resolves: the same verdict as
        the source tree's link check, and the plain form too."""
        report = check_references(SOURCE.parents[1] / "stdo_3.json", [SOURCE])
        self.assertEqual(
            [item for item in report["breaches"] if item["kind"] == "dead-citation"], []
        )
        # the plain form is read and resolved to the payload's own standards, not skipped
        bound = reference_binding.definition_surfaces(SOURCE.parents[1] / "stdo_3.json")
        pages = reference_binding._read_pages(bound)
        member = reference_binding._members(pages.labels, None, bound.root, bound)
        plain = [
            citation
            for path in pages.texts
            if reference_binding._within(path, SOURCE) and pages.place_of[path] not in reference_binding.SKIPPED_PLACES
            for citation in reference_binding._citations(bound, pages, path, None, member)[0]
            if citation.form == "plain"
        ]
        self.assertGreater(len(plain), 40)
        self.assertTrue(all(reference_binding._within(citation.target, SOURCE / "standards") for citation in plain))


class OverrideCitations(unittest.TestCase):
    """The recheck's R-1: in a local override, the `uri` carrying the local decision is the
    Product's and resolves against the Product's pages, with or without the basis in the
    store; only the overridden clauses, and an entrypoint's `uri`, resolve against the basis.
    The listing names the override as a citer of the heading its `uri` cites."""

    def project(self, root: Path, overrides: list[str]) -> tuple[Path, Path, Store, int]:
        standards = dict(BASIS_STANDARDS)
        standards["ODD.md"] = b"# ODD\n\n## What an ODD product is\n\nA product.\n"
        project, definition, store = new_project(root, lawful_templates(), standards)
        document = json.loads(definition.read_text(encoding="utf-8"))
        document["local_constitution"]["overrides"] = [{
            "uri": "./specification/PRODUCT.md#product-terms",
            "basis": "#/constitution/stdo/basis",
            "overrides": overrides,
            "authority": ["./specification/PRODUCT.md"],
            "applies_to": ["urn:stdo:product-definition:new-product"],
        }]
        document["constitution"]["entrypoints"][1]["uri"] = "standards/SPEC_METHOD.md#reference-binding"
        write(definition, json.dumps(document, indent=2) + "\n")
        line = next(
            number for number, text in enumerate(definition.read_text().splitlines(), 1)
            if '"./specification/PRODUCT.md#product-terms"' in text
        )
        return project, definition, store, line

    def dead(self, report: dict) -> list[tuple[str, int, str]]:
        return [(path, line, text) for path, line, kind, text in lines_of(report) if kind == "dead-citation"]

    def test_the_overrides_own_uri_resolves_against_the_product_with_or_without_the_basis(self) -> None:
        # the recheck's scratch Product: an override of a method clause, and one shaped as
        # STDO Builder's moved definition, which overrides a whole member of the basis
        for clauses in (["standards/SPEC_METHOD.md#reference-binding"], ["standards/ODD.md"]):
            with self.subTest(clauses), tempfile.TemporaryDirectory() as temporary:
                project, definition, store, line = self.project(Path(temporary), clauses)
                with_basis = check_references(definition, store=store)
                self.assertEqual(with_basis["basis_standards"]["read"], True)
                self.assertEqual((self.dead(with_basis), with_basis["valid"]), ([], True))
                without = check_references(definition)
                self.assertEqual((self.dead(without), without["valid"]), ([], True))
                code, text = run_main("--store", str(store.root), "check-references", "--definition", str(definition))
                self.assertEqual(code, 0, text)
                # the listing names the override among the heading's citers, with the store and without it
                for listing in (
                    cited_by(definition, "specification/PRODUCT.md#product-terms", store=store),
                    cited_by(definition, "specification/PRODUCT.md#product-terms"),
                ):
                    self.assertIn(
                        {"path": "stdo_default.json", "line": line, "form": "field",
                         "text": "./specification/PRODUCT.md#product-terms"},
                        listing["citations"],
                    )
                # a rename of the heading is reported at the override, with the store and without it
                page = project / "specification/PRODUCT.md"
                page.write_text(page.read_text().replace("## Product Terms", "## Product Vocabulary"))
                expected = ("stdo_default.json", line, "./specification/PRODUCT.md#product-terms")
                self.assertIn(expected, self.dead(check_references(definition, store=store)))
                self.assertIn(expected, self.dead(check_references(definition)))

    def test_an_overridden_clause_and_an_entrypoint_resolve_into_the_basis(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store, line = self.project(
                Path(temporary), ["standards/SPEC_METHOD.md#reference-binding"]
            )
            text = definition.read_text()
            definition.write_text(text.replace("SPEC_METHOD.md#reference-binding", "SPEC_METHOD.md#reference-rule"))
            lines = definition.read_text().splitlines()
            renamed = [number for number, value in enumerate(lines, 1) if "#reference-rule" in value]
            self.assertEqual(len(renamed), 2)
            # the clause and the entrypoint name the basis's sections: dead where the store holds the basis
            self.assertEqual(
                self.dead(check_references(definition, store=store)),
                [("stdo_default.json", number, "standards/SPEC_METHOD.md#reference-rule") for number in renamed],
            )
            # without the basis they are not resolved, and the override's own uri still resolves
            without = check_references(definition)
            self.assertEqual((self.dead(without), without["basis_standards"]["read"]), ([], False))


class HeadingAliases(unittest.TestCase):
    """SPEC_METHOD, Reference binding: a renamed heading keeps each earlier name as an alias,
    an anchor element on the line directly after the heading, so nothing that cites it has to
    change. The check resolves a link fragment, a plain citation and a definition field through
    the alias; `--cited` lists the heading's citers under any of its names; an alias that is
    another heading's anchor or alias in the same page makes the report invalid."""

    CITERS = (
        "# Requirements\n\n## REQ-NEW-001 First requirement\n\n"
        "See [the terms](../PRODUCT.md#product-terms) and [PRODUCT, Product Terms](../PRODUCT.md#product-terms).\n"
        "The rule is SPEC_METHOD, Reference binding.\n"
    )

    def project(self, root: Path) -> tuple[Path, Path, Store]:
        project, definition, store = new_project(root, lawful_templates(), BASIS_STANDARDS)
        document = json.loads(definition.read_text(encoding="utf-8"))
        document["product"]["bounded_context"] = {
            "id": "urn:stdo:bounded-context:new-product",
            "definition": "./specification/PRODUCT.md#product-terms",
        }
        write(definition, json.dumps(document, indent=2) + "\n")
        write(project / "specification/requirements/README.md", self.CITERS)
        write(project / "specification/PRODUCT.md", "# Product\n\n## Product Terms\n\nThe terms.\n")
        return project, definition, store

    @staticmethod
    def dead(report: dict) -> list[tuple[str, int, str]]:
        return [(path, line, text) for path, line, kind, text in lines_of(report) if kind == "dead-citation"]

    def test_a_rename_that_leaves_its_alias_changes_no_citer(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = self.project(Path(temporary))
            before = cited_by(definition, "specification/PRODUCT.md#product-terms", store=store)
            self.assertEqual(before["count"], 3)
            page = project / "specification/PRODUCT.md"
            page.write_text(page.read_text().replace(
                "## Product Terms\n", '## Product Vocabulary\n<a id="product-terms"></a>\n'
            ))
            report = check_references(definition, store=store)
            self.assertEqual((self.dead(report), report["invalid"], report["valid"]), ([], [], True))
            self.assertEqual(link_failures(project)[0], [])
            # the heading's citers, listed by its new name, by its alias and by its new words
            for target in (
                "specification/PRODUCT.md#product-vocabulary",
                "specification/PRODUCT.md#product-terms",
                "specification/PRODUCT.md#Product Vocabulary",
            ):
                listing = cited_by(definition, target, store=store)
                self.assertEqual(listing["citations"], before["citations"], target)
                self.assertEqual(listing["anchor"], "product-vocabulary", target)
            # a standard of the basis renamed with its alias keeps its plain citation
            standards = {"SPEC_METHOD.md": b'# Spec Method\n\n## Reference rule\n<a id="reference-binding"></a>\n\nThe rule.\n'}
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates(), standards)
            write(project / "specification/requirements/README.md", self.CITERS.replace("../PRODUCT.md#product-terms", "../PRODUCT.md#product"))
            self.assertEqual(self.dead(check_references(definition, store=store)), [])

    def test_a_rename_without_its_alias_reports_each_citer(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = self.project(Path(temporary))
            page = project / "specification/PRODUCT.md"
            page.write_text(page.read_text().replace("## Product Terms\n", "## Product Vocabulary\n"))
            report = check_references(definition, store=store)
            # the record's line: after the own-link witness of the pages that hold a relative link (T-013)
            self.assertEqual(
                [(path, line) for path, line, _ in self.dead(report)],
                [("specification/requirements/README.md", 5), ("specification/requirements/README.md", 5),
                 ("stdo_default.json", 10), ("stdo_default.names.json", 21)],
            )

    def test_a_dead_heading_citation_leads_with_the_alias(self) -> None:
        """The message leads with the remedy that costs least: one alias line at the renamed
        heading of a page the Product owns; a standard of the installed basis, which the
        Product does not edit, is cited by a heading it holds now."""
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = self.project(Path(temporary))
            page = project / "specification/PRODUCT.md"
            page.write_text(page.read_text().replace("## Product Terms\n", "## Product Vocabulary\n"))
            write(project / "specification/requirements/README.md",
                  self.CITERS.replace("SPEC_METHOD, Reference binding", "SPEC_METHOD, Reference rules"))
            dead = [item for item in check_references(definition, store=store)["breaches"]
                    if item["kind"] == "dead-citation"]
            # three citers and the names record's entry for the renamed heading
            self.assertEqual(len(dead), 5)
            for item in dead:
                if item["text"].startswith("SPEC_METHOD"):
                    self.assertTrue(item["instead"].startswith(
                        "cite a heading the basis's standards/SPEC_METHOD.md holds now"), item["instead"])
                else:
                    self.assertTrue(item["instead"].startswith(
                        'where the heading was renamed, write its earlier anchor as an alias, <a id="product-terms"></a>, '
                        "on the line directly after it in specification/PRODUCT.md"), item["instead"])

    def test_an_alias_that_names_another_heading_makes_the_report_invalid(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = self.project(Path(temporary))
            write(
                project / "specification/PRODUCT.md",
                "# Product\n\n## Product Terms\n\nThe terms.\n\n"
                '## Product Vocabulary\n<a id="product-terms"></a>\n\nMore.\n\n'
                '## Scope\n<a id="old-scope"></a>\n\n## Reach\n<a id="old-scope"></a>\n',
            )
            report = check_references(definition, store=store)
            self.assertEqual(
                report["invalid"],
                [{"path": "specification/PRODUCT.md", "reason":
                  "alias product-terms at line 8 is the anchor of the heading at line 3; "
                  "alias old-scope at line 16 is the alias of the heading at line 12"}],
            )
            code, _ = run_main("--store", str(store.root), "check-references", "--definition", str(definition))
            self.assertEqual(code, 2)

    def test_the_plugin_reader_reads_a_member_with_an_alias_by_either_name(self) -> None:
        """ACTIVATION, Acquisition: the `spec` plugin's reader returns one owning section. An
        alias line is neither a heading nor a refused HTML block, and the earlier heading words
        name the renamed section."""
        spec = importlib.util.spec_from_file_location("read_basis", SOURCE / "plugins/spec/scripts/read_basis.py")
        reader = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(reader)
        text = '# M\n\n## Evidence of claims\n<a id="evidence"></a>\n\nClaims.\n\n## Design records\n\nD.\n'
        self.assertEqual([title for _, _, title in reader.headings(text)], ["M", "Evidence of claims", "Design records"])
        by_old, by_new = reader.sections(text, ["Evidence"])[0], reader.sections(text, ["Evidence of claims"])[0]
        self.assertEqual((by_old["first_line"], by_old["last_line"], by_old["sha256"]),
                         (by_new["first_line"], by_new["last_line"], by_new["sha256"]))
        with self.assertRaises(reader.Refusal):
            reader.headings("# M\n\n<div>block</div>\n")


def plugin_reader():
    """The `spec` plugin's reader, `plugins/spec/scripts/read_basis.py`, as the payload ships it."""
    spec = importlib.util.spec_from_file_location("read_basis", SOURCE / "plugins/spec/scripts/read_basis.py")
    reader = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(reader)
    return reader


class PluginReader(unittest.TestCase):
    """ACTIVATION, Acquisition: the `spec` plugin's reader returns one owning section of a
    verified basis, and refuses a page whose section bounds an HTML block could hide. Of the
    lines that open with `<`, it reads a heading's alias line, anchor elements with text after
    them, such as a lead-in's id, and a line that continues a paragraph, such as a code span
    wrapped onto it, and refuses every other, a lone tag wherever it stands. Every page the
    payload ships is read, with the headings the reference check finds."""

    def titles(self, text: str) -> list[str]:
        return [title for _, _, title in plugin_reader().headings(text)]

    def assert_refused(self, text: str) -> None:
        reader = plugin_reader()
        with self.assertRaises(reader.Refusal) as refused:
            reader.headings(text)
        self.assertEqual(str(refused.exception), "unsupported_markdown_html_block")

    def test_the_reader_reads_every_standard_and_frame_the_payload_ships(self) -> None:
        reader = plugin_reader()
        pages = sorted((SOURCE / "standards").rglob("*.md"))
        self.assertIn(SOURCE / "standards/PRODUCT_DEFINITION.md", pages)
        self.assertTrue(any(page.parent.name == "frames" for page in pages))
        for page in pages:
            with self.subTest(page=page.relative_to(SOURCE).as_posix()):
                try:
                    reader.headings(page.read_text(encoding="utf-8"))
                except reader.Refusal as refusal:
                    self.fail(f"refused: {refusal}")

    def test_the_reader_and_the_check_find_the_same_headings_in_every_shipped_page(self) -> None:
        reader = plugin_reader()
        for page in sorted((SOURCE / "standards").rglob("*.md")):
            text = page.read_text(encoding="utf-8")
            with self.subTest(page=page.relative_to(SOURCE).as_posix()):
                found = reader.headings(text)
                self.assertEqual([(index + 1, title) for index, _, title in found],
                                 list(reference_binding._headings(page_model.of(text))))
                # and the anchor of each heading's words, by which an earlier name is read
                self.assertEqual([reader.anchor(title) for _, _, title in found],
                                 [reference_binding._anchor_slug(title) for _, _, title in found])

    def test_the_reader_gives_heading_words_the_anchor_the_check_gives_them(self) -> None:
        reader = plugin_reader()
        for words in ("Use [the guide](x.md) daily", "Fish &amp; chips", "![a map](m.png) of the pond",
                      "See <https://example.org/a>", "A *bold* claim", "Code `x_y` here", "<b>Tagged</b> words",
                      "Café menu", "C++ / C#", "Tabs\tand  spaces"):
            with self.subTest(words=words):
                self.assertEqual(reader.anchor(words), reference_binding._anchor_slug(words))

    def test_the_reader_refuses_words_two_headings_hold(self) -> None:
        reader = plugin_reader()
        with self.assertRaises(reader.Refusal) as refused:
            reader.sections("# M\n\n## Scope\n\nOne.\n\n## Scope\n\nTwo.\n", ["Scope"])
        self.assertEqual(str(refused.exception), "section_missing_or_ambiguous:Scope")

    def test_the_reader_reads_anchor_elements_that_open_a_line_with_text_after_them(self) -> None:
        text = (
            "# M\n\n## Scope\n\n"
            '<a id="scope"></a>Scope. The lead-in the form PRODUCT_DEFINITION prescribes.\n\n'
            '- <a id="item"></a>Item. A list item that opens with an id.\n\n'
            '<a id="one"></a> <a id="two"></a>Two ids. Text after them.\n\n'
            "## Next\n\nN.\n"
        )
        self.assertEqual(self.titles(text), ["M", "Scope", "Next"])

    def test_the_reader_reads_a_line_opening_with_an_angle_bracket_that_continues_a_paragraph(self) -> None:
        text = (
            "# M\n\n## Retarget\n\n"
            "Run `stdo retarget --definition <definition>\n"
            "<old> [<new>] --write`. The old place is a page.\n"
            "<https://example.org> is an autolink that continues the paragraph.\n\n"
            "- An item that wraps `--drop\n"
            "<page>` onto its next line.\n\n"
            "> A quote that wraps `<a>\n"
            "> <b>` onto its next line,\n"
            "<c> and a line the quote's paragraph takes without its marker.\n\n"
            "## Next\n\nN.\n"
        )
        self.assertEqual(self.titles(text), ["M", "Retarget", "Next"])

    def test_the_reader_refuses_an_html_block_of_a_kind_that_interrupts_a_paragraph(self) -> None:
        for opening in ("<script>", "<pre>", "<style>", "<textarea>", "<?php echo 1; ?>", "<!DOCTYPE html>",
                        "<![CDATA[ x ]]>", "<div>", "</div>", "<table>", "<details>", "<p>"):
            with self.subTest(opening=opening):
                self.assert_refused(f"# M\n\nText of a paragraph\n{opening}\n# Hidden\n\n## Next\n")

    def test_the_reader_refuses_a_div_block(self) -> None:
        self.assert_refused("# M\n\n<div>block</div>\n")
        self.assert_refused("# M\n<div>\n# Hidden\n</div>\n")

    def test_the_reader_refuses_a_lone_tag_line_wherever_it_stands(self) -> None:
        """One complete tag alone on its line opens an HTML block that runs to the next blank
        line wherever no paragraph holds it, so the reader refuses it in every place, a
        paragraph's next line included."""
        for place, text in (
            ("after a blank line", "# M\n\nText.\n\n<x>\n"),
            ("after a heading", "# M\n<x>\n"),
            ("after a thematic break", "# M\n\n***\n<x>\n"),
            ("after a closed fence", "# M\n\n```\ncode\n```\n<x>\n"),
            ("after indented code", "# M\n\n    code\n<x>\n"),
            ("after a quote's blank line", "# M\n\n> quote\n>\n<x>\n"),
            ("continuing a paragraph", "# M\n\nText.\n<x>\n"),
            ("a closing tag continuing a paragraph", "# M\n\nText.\n</span>  \n"),
            ("a tag with attributes continuing a paragraph", "# M\n\nText.\n<img src=\"a>b.png\" alt='c' />\n"),
        ):
            with self.subTest(place=place):
                self.assert_refused(text)

    def test_the_reader_refuses_a_lone_tag_that_opens_a_list_item_or_a_quote_and_would_hide_a_heading(self) -> None:
        """CommonMark ends the item or the quote at the unmarked line, where the second tag
        opens an HTML block that holds the `#` line, so that line is no heading."""
        self.assert_refused("# M\n\nText\n- <span>\n<span>\n# Hidden\n")
        self.assert_refused("# M\n\nText\n> <span>\n<span>\n# Hidden\n")

    def test_the_reader_refuses_a_line_opening_with_an_angle_bracket_after_a_list_or_quote_marker_it_adds(self) -> None:
        """A list marker, or a quote marker the paragraph before lacks, opens a block of its own:
        the `<` line opens that block's paragraph and continues none."""
        self.assert_refused("# M\n\nText.\n- <https://example.org> opens a list item.\n")
        self.assert_refused("# M\n\nText.\n> <code>x</code> opens a quote.\n")

    def test_the_reader_refuses_script_that_continues_a_paragraph(self) -> None:
        self.assert_refused("# M\n\nText\n<script>\n")

    def test_the_reader_refuses_an_anchor_line_alone_anywhere_but_directly_after_a_heading(self) -> None:
        self.assertEqual(self.titles('# M\n<a id="old-m"></a>\n\nText.\n'), ["M"])
        for place, text in (
            ("opening a paragraph", '# M\n\nText.\n\n<a id="x"></a>\n'),
            ("a blank line after its heading", '# M\n\n<a id="x"></a>\n'),
            ("continuing a paragraph", '# M\n\nText.\n<a id="x"></a>\n'),
        ):
            with self.subTest(place=place):
                self.assert_refused(text)

    def test_the_reader_refuses_an_autolink_that_opens_a_paragraph(self) -> None:
        self.assert_refused("# M\n\n<https://example.org> is a site.\n")

    def test_an_id_at_a_paragraph_opening_is_resolved_by_the_check_in_the_section_the_reader_reads(self) -> None:
        """The check resolves a citation of an id at a paragraph's opening; the reader reads that
        page, takes the line for neither a heading nor an alias, and holds it in the same owning
        section as the check: the section of the heading before it."""
        member = (
            "# Spec Method\n\n## Reference binding\n\nThe rule.\n\n"
            '<a id="scope"></a>Scope. The rule governs every page.\n\n'
            "## Procedures\n\nSteps.\n"
        )
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(
                Path(temporary), lawful_templates(), {"SPEC_METHOD.md": member.encode()})
            write(project / "specification/requirements/LOANS.md", "# Loans\n\nThe reach is SPEC_METHOD, Scope.\n")
            report = check_references(definition, store=store)
            self.assertEqual([item for item in report["breaches"] if item["kind"] == "dead-citation"], [])
            listing = cited_by(definition, "standards/SPEC_METHOD.md#scope", store=store)
            self.assertEqual([(item["path"], item["line"]) for item in listing["citations"]],
                             [("specification/requirements/LOANS.md", 3)])
        reader = plugin_reader()
        parsed = reader.headings(member)
        self.assertEqual([title for _, _, title in parsed], ["Spec Method", "Reference binding", "Procedures"])
        line = member.split("\n").index('<a id="scope"></a>Scope. The rule governs every page.')
        owner = [title for index, _, title in parsed if index < line][-1]
        section = reader.sections(member, [owner])[0]
        self.assertIn('<a id="scope"></a>Scope.', section["text"])
        self.assertEqual(reference_binding._section_anchors(page_model.of(member))[line], reader.anchor(owner))

    def test_the_reader_reads_a_section_of_a_verified_basis_through_the_manager(self) -> None:
        """The call ACTIVATION, Acquisition gives, on a basis the manager verifies, and its refusal
        of a basis that fails verification."""
        member = "# Spec Method\n\n## Reference binding\n\nThe rule.\n\n## Procedures\n\nSteps.\n"
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            project, definition, store = new_project(root, lawful_templates(), {"SPEC_METHOD.md": member.encode()})
            manager = write(root / "bin/stdo", (
                "#!/bin/sh\n"
                f"PYTHONPATH='{Path(__file__).resolve().parents[1] / 'src'}' exec '{sys.executable}' -B -m stdo_toolchain.cli \"$@\"\n"
            ))
            manager.chmod(0o755)
            reader = SOURCE / "plugins/spec/scripts/read_basis.py"

            def read(definition_path: Path, *selection: str) -> tuple[int, dict]:
                completed = subprocess.run(
                    [sys.executable, "-I", "-B", str(reader), "read", "--stdo", str(manager), "--store",
                     str(store.root), "--definition", str(definition_path), "--member", "standards/SPEC_METHOD.md",
                     *selection], capture_output=True, text=True, timeout=60, check=False)
                return completed.returncode, json.loads(completed.stdout)

            code, reply = read(definition, "--heading", "Reference binding")
            self.assertEqual((code, reply["status"]), (0, "checked"), reply)
            self.assertEqual([(s["first_line"], s["last_line"]) for s in reply["sections"]], [(3, 6)])
            self.assertEqual(reply["sections"][0]["text"], "## Reference binding\n\nThe rule.\n\n")
            code, reply = read(definition, "--list-headings")
            self.assertEqual([h["heading"] for h in reply["headings"]], ["Spec Method", "Reference binding", "Procedures"])
            wrong = json.loads(definition.read_text(encoding="utf-8"))
            wrong["constitution"]["stdo"]["basis"]["manifest_sha256"] = "0" * 64
            failed = write(root / "wrong/stdo_default.json", json.dumps(wrong, indent=2) + "\n")
            code, reply = read(failed, "--heading", "Reference binding")
            self.assertEqual((code, reply["status"]), (1, "refused"), reply)
            self.assertNotIn("sections", reply)


class CitationForms(unittest.TestCase):
    """SPEC_METHOD, Reference binding: one form each. A page of the Product is cited by a
    relative Markdown link; a standard of the method is cited in plain words, "SPEC_METHOD,
    Procedures", which names the method's standard of that name whatever pages the Product
    holds. A dead citation says what it was resolved against and why."""

    STANDARDS = {
        "SPEC_METHOD.md": b"# Spec Method\n\n## Reference binding\n\nThe rule.\n\n## Procedures\n\nSteps.\n",
        "GLOSSARY.md": b"# Glossary\n\n## Labels with several senses\n\nLabels.\n",
        "README.md": b"# Standards\n\n## Frame index\n\nFrames.\n",
    }
    LOANS = (
        "# Loans\n\n"
        "See GLOSSARY, Labels with several senses.\n"  # 3: the basis's standard, not the Product's GLOSSARY
        "See README, Frame index.\n"  # 4: the basis's standard, not the folder's README
        "See PRODUCT, Product Terms.\n"  # 5: a Product page in the plain form
        "See GLOSARY, Terms.\n"  # 6: a misspelt standard
        "Bind under `SPEC_METHOD.md`, Reference binding.\n"  # 7: the backticked form resolves
        "Bind under `SPEC_METHOD.md`, Missing words.\n"  # 8: and is checked
        "See [SPEC_METHOD, Procedures](../standards/SPEC_METHOD.md#procedures).\n"  # 9: a path to a standard
        "JSON, Markdown and text files are read.\n"  # 10: capitals before a comma cite nothing
    )

    def project(self, root: Path) -> tuple[Path, Path, Store]:
        project, definition, store = new_project(root, lawful_templates(), self.STANDARDS)
        write(project / "specification/PRODUCT.md", "# Product\n\n## Product Terms\n\nThe terms.\n")
        write(project / "specification/requirements/README.md", "# Requirements\n\n## Families\n\nLoans.\n")
        write(project / "specification/requirements/GLOSSARY.md", "# Glossary\n\n## Terms\n\nLocal terms.\n")
        write(project / "specification/requirements/LOANS.md", self.LOANS)
        return project, definition, store

    def test_the_plain_form_names_the_method_standard_and_each_dead_citation_says_why(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = self.project(Path(temporary))
            report = check_references(definition, store=store)
            dead = {item["line"]: item for item in report["breaches"]
                    if item["kind"] == "dead-citation" and item["path"] == "specification/requirements/LOANS.md"}
            self.assertEqual(sorted(dead), [5, 6, 8, 9])
            self.assertIn("PRODUCT is no standard of the basis", dead[5]["instead"])
            self.assertIn("a page of this Product is cited by a relative Markdown link", dead[5]["instead"])
            self.assertIn("GLOSARY is no standard of the basis; the nearest is GLOSSARY", dead[6]["instead"])
            self.assertIn("resolved against the basis's standards/SPEC_METHOD.md", dead[8]["instead"])
            self.assertIn("specification/standards/SPEC_METHOD.md, which the link's path names, does not exist", dead[9]["instead"])
            self.assertIn("cite the standard of the method in plain words, such as SPEC_METHOD, Procedures", dead[9]["instead"])
            listing = cited_by(definition, "standards/GLOSSARY.md#labels-with-several-senses", store=store)
            self.assertEqual([(item["path"], item["line"]) for item in listing["citations"]],
                             [("specification/requirements/LOANS.md", 3)])
            listing = cited_by(definition, "standards/SPEC_METHOD.md#reference-binding", store=store)
            self.assertIn(("specification/requirements/LOANS.md", 7, "plain"),
                          [(item["path"], item["line"], item["form"]) for item in listing["citations"]])

    def test_the_method_source_cites_its_own_standards_in_plain_words(self) -> None:
        """In the method's own source project, a tree on a declared surface whose `standards/`
        holds SPEC_METHOD.md is the method being built: its pages and the Product's other pages
        name its standards, whatever page of the same name is nearer."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            with_tenant(definition, implementation=["./build_tenants/main/src/#code", "./build_tenants/main/payload/"])
            payload = root / "build_tenants/main/payload"
            for name, data in self.STANDARDS.items():
                write(payload / "standards" / name, data.decode())
            write(payload / "plugins/references/README.md", "# References\n\nThe guides.\n")
            write(payload / "plugins/references/GUIDE.md", "# Guide\n\nSee README, Frame index, and SPEC_METHOD, Procedures.\n")
            write(root / "specification/requirements/README.md", "# Requirements\n\nUnder SPEC_METHOD, Reference binding.\n")
            report = check_references(definition)
            self.assertEqual([item for item in report["breaches"] if item["kind"] == "dead-citation"], [])
            listing = cited_by(definition, "build_tenants/main/payload/standards/README.md#frame-index")
            self.assertEqual([(item["path"], item["line"]) for item in listing["citations"]],
                             [("build_tenants/main/payload/plugins/references/GUIDE.md", 3)])


class DeadIds(unittest.TestCase):
    """SPEC_METHOD, Reference binding: an element is cited by its id, and the check reports
    a citation that resolves to nothing. The check learns the ids the Product declares from
    its pages: an id that opens a heading, a table's Id column, a list item "- ID:" or
    "- ID,". A token of the shape of a declared id (its prefix up to its last hyphen and the
    kind of its last part) that no page declares is a dead citation, as is a label "ID (x)"
    that the section ID opens writes at no element."""

    LOANS = (
        "# Loan Requirements\n\n| Id | Rule |\n|----|------|\n"
        "| LP-PERIOD | A loan runs one period. |\n| LP-LIMIT | Three loans at once. |\n\n"
        "### REQ-LOAN-001 Check out a tool\n\nAcceptance:\n\n"
        "- (a) The member holds a card.\n- (b) The tool is free.\n- (c) The desk records it.\n\n"
        "### REQ-LOAN-002 Return a tool\n\nReturns close the loan under LP-PERIOD and REQ-LOAN-001 (c).\n"
    )
    RENEWALS = (
        "# Renewal Requirements\n\n**Family**: REQ-REN-*\n\n### REQ-REN-001 Renew a loan\n\n"
        "Renewal is refused under REQ-LOAN-099.\n"  # 7: never declared
        "A renewal keeps LP-RENEWALS.\n"  # 8: a removed row
        "A renewal follows REQ-LOAN-002 and LP-LIMIT.\n"  # 9: declared
        "The desk refuses by REQ-LOAN-001 (e).\n"  # 10: a label the section does not write
        "Encoded as UTF-8 with SHA-256 digests.\n"  # 11: no declared shape
        "In code, `REQ-LOAN-777` is not read; see [the rule](LOANS.md#req-loan-002-return-a-tool).\n"
    )

    def test_an_id_that_no_page_declares_is_a_dead_citation(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / "specification/requirements/LOANS.md", self.LOANS)
            write(root / "specification/requirements/RENEWALS.md", self.RENEWALS)
            report = check_references(definition)
            dead = [(line, text) for path, line, kind, text in lines_of(report) if kind == "dead-citation"]
            self.assertEqual(dead, [(7, "REQ-LOAN-099"), (8, "LP-RENEWALS"), (10, "REQ-LOAN-001 (e)")])
            advice = {item["line"]: item["instead"] for item in report["breaches"]}
            self.assertIn("no page of this Product declares REQ-LOAN-099", advice[7])
            self.assertTrue(advice[10].startswith(
                "cite a label the section REQ-LOAN-001 opens writes, or the element's own id: "
                "req-loan-001-check-out-a-tool writes no label (e) at an element"), advice[10])
            self.assertTrue(
                {"LP-PERIOD", "LP-LIMIT", "REQ-LOAN-001", "REQ-LOAN-002", "REQ-REN-001"} <= set(report["declared_ids"])
            )
            # the removed row's citers are listed by its id
            listing = cited_by(definition, "LP-RENEWALS")
            self.assertEqual([(item["path"], item["line"]) for item in listing["citations"]],
                             [("specification/requirements/RENEWALS.md", 8)])


class OneDeclarationPerId(unittest.TestCase):
    """An id is declared once: a heading that opens with it, a table's Id column or a list
    item "- ID:". A list item "- ID," cites it, so a consumer list that names a family's
    rows reports a removed row. A second declaration of one id in a Product is reported, and
    `--cited` lists the citing lines and never a declaring one."""

    FAMILY = (
        "# Fee family\n\n| Id | Rule |\n|----|------|\n"
        "| FE-R1 | A visit pays the band fee. |\n"  # 5
        "| FE-R2 | A member pays nothing. |\n\n"  # 6
        "Consumers, one entry for each row:\n\n"
        "- FE-R1, the band fee: [Visits](VISITS.md#visits).\n"  # 10
        "- FE-R2, the member's fee: [Visits](VISITS.md#visits).\n"  # 11
        "- FE-R3, a row since removed: [Visits](VISITS.md#visits).\n"  # 12
        "- FE-R2: the member's fee, declared again.\n"  # 13
    )
    VISITS = "# Visits\n\n### FE-R1 Band fee again\n\nA visit pays under FE-R2.\n"  # 3, 5

    def test_a_consumer_list_cites_and_a_second_declaration_is_reported(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / "specification/requirements/FAMILY.md", self.FAMILY)
            write(root / "specification/requirements/VISITS.md", self.VISITS)
            report = check_references(definition)
            found = sorted((path.rsplit("/", 1)[-1], line, kind, text) for path, line, kind, text in lines_of(report))
            self.assertEqual(found, [
                ("FAMILY.md", 12, "dead-citation", "FE-R3"),
                ("FAMILY.md", 13, "double-declaration", "FE-R2"),
                ("VISITS.md", 3, "double-declaration", "FE-R1"),
            ])
            advice = {(item["path"].rsplit("/", 1)[-1], item["line"]): item["instead"] for item in report["breaches"]}
            self.assertIn("FE-R2 is declared also at specification/requirements/FAMILY.md:6", advice[("FAMILY.md", 13)])
            self.assertIn("`- FE-R2,`", advice[("FAMILY.md", 13)])
            self.assertNotIn("FE-R3", report["declared_ids"])
            # --cited reads the same lines: the consumer list's line cites, a declaring line does not
            listing = cited_by(definition, "FE-R2")
            self.assertEqual([(item["path"].rsplit("/", 1)[-1], item["line"]) for item in listing["citations"]],
                             [("FAMILY.md", 11), ("VISITS.md", 5)])

    def test_a_copy_of_another_products_tree_declares_for_that_tree(self) -> None:
        """A directory below the Product's root that holds its own `specification` directory
        holds another Product's tree, such as a test input that copies a workspace: an id it
        declares is that tree's, so the same id in the Product or in a second such tree is no
        second declaration."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / "specification/requirements/HELLO.md", "# Hello\n\n### REQ-HELLO-001 Say hello\n")
            for step in ("one", "two"):
                write(root / f"build_tenants/main/src/fixtures/{step}/files/specification/requirements/HELLO.md",
                      "# Requirements\n\n### REQ-HELLO-001 Say hello\n")
            self.assertEqual(lines_of(check_references(definition)), [])
            # two declarations inside one such tree are still two
            write(root / "build_tenants/main/src/fixtures/one/files/specification/requirements/MORE.md",
                  "# More\n\n- REQ-HELLO-001: said again.\n")
            self.assertEqual([(kind, text) for _, _, kind, text in lines_of(check_references(definition))],
                             [("double-declaration", "REQ-HELLO-001")])

    def test_removing_a_row_reports_its_consumer_entry(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            family = self.FAMILY.replace("| FE-R1 | A visit pays the band fee. |\n", "")
            family = "".join(line for line in family.splitlines(True) if "FE-R3" not in line and "again" not in line)
            write(root / "specification/requirements/FAMILY.md", family)
            write(root / "specification/requirements/VISITS.md", "# Visits\n\nA visit pays under FE-R2.\n")
            found = [(line, kind, text) for _, line, kind, text in lines_of(check_references(definition))]
            self.assertEqual(found, [(9, "dead-citation", "FE-R1")])


class SamePageCitations(unittest.TestCase):
    """A page cites a heading of its own by a same-page link, which the check resolves and an
    alias keeps. A heading's words, or the words a paragraph opens with, followed by above or
    below are a position; a heading's words alone in parentheses are a citation the check
    cannot resolve once the heading is renamed, so it is reported with the link to write."""

    PAGE = (
        "# Visits\n\n"
        "## Intake\n\n"
        "Intake opens a visit.\n\n"  # 5
        "## Fee bands for visitors\n\n"
        "Exact fees. A fee is set for each band.\n\n"  # 9
        "A visit pays its band (Fee bands for visitors).\n"  # 11
        "The desk checks first (Intake above; P0).\n"  # 12
        "Fees follow Exact fees above, and the band of\n"  # 13
        "Fee bands for visitors below sets them.\n"  # 14
    )
    LAWFUL = (
        "A visit pays its band ([Fee bands for visitors](#fee-bands-for-visitors)).\n"
        "The desk checks first ([Intake](#intake), above).\n"
        "The stock stays above zero, and the level is below Intake.\n"
        "The intake below the desk opens at nine (Python).\n"
        "The files below `build_tenants/` hold the code; Exact fees are set.\n"
    )

    def test_each_plain_citation_of_the_page_itself_is_reported_with_its_link(self) -> None:
        found = [(breach.line, breach.kind, breach.text) for breach in scan_page(self.PAGE)]
        self.assertEqual(found, [
            (11, "unlinked-citation", "(Fee bands for visitors)"),
            (12, "ordinal", "Intake above"),
            (13, "ordinal", "Exact fees above"),
            (14, "ordinal", "Fee bands for visitors below"),
        ])
        # a report of the scan alone, which no page of a Product places: its message from its cause alone
        advice = {breach.line: reference_binding.remedy(breach, reference_binding.Before())
                  for breach in scan_page(self.PAGE)}
        self.assertIn("[Fee bands for visitors](#fee-bands-for-visitors)", advice[11])
        self.assertIn("[Intake](#intake)", advice[12])
        self.assertIn('<a id="exact-fees"></a>', advice[13])

    def test_the_nearest_lawful_text_passes(self) -> None:
        page = self.PAGE.split("A visit pays")[0] + self.LAWFUL
        self.assertEqual([(breach.line, breach.kind, breach.text) for breach in scan_page(page)], [])

    def test_a_heading_named_by_the_earlier_name_its_alias_keeps_is_reported(self) -> None:
        """The third cold review's 3i: after a rename that keeps the alias, the earlier words in
        parentheses or before a direction still cite the heading, and the link to write is the
        heading as it is now."""
        page = self.PAGE.replace(
            "## Fee bands for visitors\n", '## Visitor surcharge\n<a id="fee-bands-for-visitors"></a>\n')
        breaches = scan_page(page)
        self.assertEqual([(breach.line, breach.kind, breach.text) for breach in breaches], [
            (12, "unlinked-citation", "(Fee bands for visitors)"),
            (13, "ordinal", "Intake above"),
            (14, "ordinal", "Exact fees above"),
            (15, "ordinal", "Fee bands for visitors below"),
        ])
        advice = {breach.line: reference_binding.remedy(breach, reference_binding.Before()) for breach in breaches}
        self.assertIn("[Visitor surcharge](#visitor-surcharge)", advice[12])
        self.assertIn("[Visitor surcharge](#visitor-surcharge)", advice[15])
        words = ShippedPagesKeepTheRule.words("standards/PRODUCT_DEFINITION.md")
        self.assertIn("such as `(Intake)`, or by an earlier name its alias keeps, an unlinked citation", words)
        self.assertIn("or an earlier name its alias keeps, or the words one of its paragraphs", words)


class OneRuleOnEachPage(unittest.TestCase):
    """F10: the shipped pages that contradicted the rule state it: a successor names its
    purpose, a frame's identity carries no version and its revision has one place, a heading
    is read without a number, a family that outgrows its file says how it continues, and the
    standards README is titled by its member name."""

    def test_the_shipped_pages_state_the_rule_they_ship(self) -> None:
        def words(relative: str) -> str:
            return " ".join((SOURCE / relative).read_text(encoding="utf-8").split())

        self.assertNotIn("supersede it with a new version", words("standards/SPEC_METHOD.md"))
        self.assertNotIn("identity and revision", words("standards/templates/PROJECT_REFERENCE_FRAME_BASIS_TEMPLATE.md"))
        self.assertNotIn("its number included", words("standards/ACTIVATION.md"))
        self.assertIn("continues in another file", words("standards/templates/requirements/README_TEMPLATE.md"))
        title = (SOURCE / "standards/README.md").read_text(encoding="utf-8").splitlines()[0]
        self.assertEqual(title, "# README")


class MissedForms(unittest.TestCase):
    """The cold review's F4 probes: forms the rule names that the check missed, and the
    single-part versions the rule now names."""

    PAGE = (
        "# Renewal Requirements\n\n"
        "The second requirement in the loans file covers returns.\n"  # 3
        "The 2nd requirement covers fines.\n"  # 4
        "The last requirement covers holds.\n"  # 5
        "The second family covers notices.\n"  # 6
        "See the first acceptance criterion of REQ-LOAN-001.\n"  # 7
        "The rules were agreed in loans-v2.0.md and loans-v2.md.\n"  # 8
        "The draft loans-v2.0 was superseded.\n"  # 9
        "This is version 2 of the policy and revision 3 of the form.\n"  # 10
        "It follows STDO V3.\n"  # 11
        "The renewal follows the requirement above.\n"  # 12
        "The limit is set in section\n4.2 of the product page, as lines\n12-20 of loans.md say.\n"  # 13-15
        "A second requirement surface and a decimal 4.2 are lawful.\n"  # 16
        "The desk job runs Python 3.13.\n"  # 17
        "It extends the\nsecond requirement of the loans page.\n"  # 18-19
        "The license reads Version 2\\.0 in the pattern.\n"  # 20
    )

    def test_each_probe_is_reported(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / "specification/requirements/RENEWALS.md", self.PAGE)
            found = sorted((line, kind, text) for _, line, kind, text in lines_of(check_references(definition)))
            self.assertEqual(found, sorted([
                (3, "ordinal", "second requirement"),
                (4, "ordinal", "2nd requirement"),
                (5, "ordinal", "last requirement"),
                (6, "ordinal", "second family"),
                (7, "ordinal", "first acceptance criterion"),
                (8, "version-in-name", "loans-v2.0.md"),
                (8, "version-in-name", "loans-v2.md"),
                (9, "version-in-name", "loans-v2.0"),
                (10, "release-version", "version 2"),
                (10, "release-version", "revision 3"),
                (11, "release-version", "STDO V3"),
                (12, "ordinal", "requirement above"),
                (13, "section-number", "section 4.2"),
                (14, "line-range", "lines 12-20"),
                (17, "release-version", "3.13"),
                (19, "ordinal", "second requirement"),
            ]))


class Messages(unittest.TestCase):
    """F11: each kind's message fits its case: a release address, a third party's version,
    a value a binding place of the Product holds."""

    def test_the_advice_fits_the_case(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / "build_tenants/main/src/package.json", '{"name": "main", "version": "1.2.3"}\n')
            write(root / "specification/GOALS.md", (
                "# Goals\n\n"
                "Built on [the release](stdo://releases/v1.0.0/).\n"  # 3
                "The desk needs Python 3.12 or later.\n"  # 4
                "This Product is at 1.2.3 now.\n"  # 5
            ))
            advice = {(item["line"], item["kind"]): item["instead"] for item in reports_of(check_references(definition))}
            self.assertIn("the method's release is named only at the basis", advice[(3, "version-in-name")])
            # each is a note, which says so; a third party's version that copies no binding is a guess at whose
            # version it is, and a value a binding place holds is read from the value alone
            self.assertIn("a note, not a breach", advice[(4, "release-version")])
            self.assertIn("cannot tell from the words", advice[(4, "release-version")])
            self.assertIn("a third party's version lives in its binding place", advice[(4, "release-version")])
            self.assertEqual(advice[(5, "release-version")], reference_binding.NOTE_LEAD
                             + "a binding place of this Product holds 1.2.3; name that place, such as its package manifest, "
                             "not the value")


class CitedTargets(unittest.TestCase):
    """F7: `--cited` takes a path from the Product's root, a page's name on a declared surface
    or a member's name, and resolves it to one target; a target that names nothing is an
    error, never "0 citations"."""

    CITERS = Citations.CITERS
    project = Citations.project

    def test_each_way_of_naming_a_target_and_the_errors(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = self.project(Path(temporary))
            base = ("--store", str(store.root), "check-references", "--definition", str(definition), "--cited")
            code, text = run_main(*base, "PRODUCT.md#product-terms")
            self.assertEqual((code, text.splitlines()[-1]), (0, "7 citations of specification/PRODUCT.md#product-terms"))
            code, text = run_main(*base, "SPEC_METHOD#Reference binding")
            self.assertEqual(code, 0, text)
            self.assertIn("specification/requirements/README.md:14", text)
            self.assertTrue(text.splitlines()[-1].endswith("citations of the basis's standards/SPEC_METHOD.md#reference-binding"))
            for target, reason in (
                ("specification/NOPE.md#x", "names no page"),
                ("specification/PRODUCT.md#no-such-heading", "names no heading, alias or id of specification/PRODUCT.md"),
                ("NOPE-1", "no page declares or holds NOPE-1"),
            ):
                code, text = run_main(*base, target)
                self.assertEqual(code, 2, target)
                self.assertIn(reason, text, target)


class JudgedWithoutBasis(unittest.TestCase):
    """F8: a judged run that cannot resolve the citations into the basis, because the store
    does not hold the basis, is invalid; a measured run keeps its note."""

    def test_a_judged_run_needs_the_basis_and_a_measure_notes_it(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates(), BASIS_STANDARDS)
            on_basis(definition, "stdo://releases/v9.9.9/")
            report = check_references(definition, store=store)
            self.assertEqual([item["path"] for item in report["invalid"]], ["stdo_default.json"])
            self.assertIn("cite them in plain words, and the store does not hold the basis",
                          report["invalid"][0]["reason"])
            self.assertIn("`stdo sync --definition stdo_default.json` installs it", report["invalid"][0]["reason"])
            self.assertIn("does not hold the basis is invalid and names `stdo sync`, which installs it",
                          ShippedPagesKeepTheRule.words("standards/PRODUCT_DEFINITION.md"))
            code, _ = run_main("--store", str(store.root), "check-references", "--definition", str(definition))
            self.assertEqual(code, 2)
            record_adoption(definition, [])
            report = check_references(definition, store=store)
            self.assertEqual((report["invalid"], exit_status(report)), ([], 0))
            self.assertIn("citations into the basis's standards are not resolved", render_text(report))


class PositionalPointer(unittest.TestCase):
    """F5: the definition names its bootstrap entrypoint by name, and the check reports a JSON
    Pointer that names an element of a list by its index in the definition's own references."""

    def test_the_template_names_the_entrypoint_and_an_index_is_reported(self) -> None:
        template = json.loads((SHIPPED_TEMPLATES / "PRODUCT_DEFINITION_TEMPLATE.json").read_text())
        entrypoint = template["constitution"]["agent_bootstrap"]["entrypoint"]
        self.assertIn(entrypoint, [entry["uri"] for entry in template["constitution"]["entrypoints"]])
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            document = json.loads(definition.read_text())
            document["constitution"]["agent_bootstrap"] = {
                "entrypoint": "#/constitution/entrypoints/0", "targets": ["./AGENTS.md"]}
            write(definition, json.dumps(document, indent=2) + "\n")
            found = [(kind, text) for path, _, kind, text in lines_of(check_references(definition))
                     if path == "stdo_default.json"]
            self.assertEqual(found, [("ordinal", "#/constitution/entrypoints/0")])


class SupersededRecords(unittest.TestCase):
    """A design or decision record whose declared status is superseded is a record: the check
    reports no dead citation and no exact value in it, and its positions still count."""

    ADR = (
        "# ADR-001 Event ledger\n\n| Field | Value |\n|-------|-------|\n| `Status:` | `{status}` |\n"
        "| `Superseded by:` | ADR-002 |\n\n## Decision\n\nBuilt on STDO 1.0 under [Scope](../README.md#scope);"
        " see step 3.\n"
    )

    def test_a_superseded_record_keeps_its_history_and_an_active_one_is_checked(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            adr = root / "build_tenants/main/design/adrs/ADR-001-event-ledger.md"
            write(adr, self.ADR.format(status="superseded"))
            report = check_references(definition)
            self.assertEqual(lines_of(report), [("build_tenants/main/design/adrs/ADR-001-event-ledger.md", 10, "ordinal", "step 3")])
            self.assertEqual(report["places"]["superseded-record"], ["build_tenants/main/design/adrs/ADR-001-event-ledger.md"])
            write(adr, self.ADR.format(status="active"))
            # an active record is checked: ADR-002, which no record declares, is a dead id
            report = check_references(definition)
            self.assertEqual(
                [(line, kind) for _, line, kind, _ in lines_of(report)],
                [(6, "dead-citation"), (10, "dead-citation"), (10, "release-version"), (10, "ordinal")],
            )
            # the version and the step's number, read from the text, are notes
            self.assertEqual([(item["line"], item["kind"]) for item in report["notes"]],
                             [(10, "release-version"), (10, "ordinal")])
            # a status on a requirement surface is not a design record's
            write(root / "specification/requirements/README.md", self.ADR.format(status="superseded").replace("../README.md", "../INTENT.md"))
            self.assertIn("release-version", [kind for _, _, kind, _ in lines_of(check_references(definition))])


class LetteredLabels(unittest.TestCase):
    """A letter or numeral written at an element, such as "(c)" at a premise, is the
    element's id: a citation of it is no position. One whose label the section
    holding it does not write at an element is a dead citation."""

    PAGE = (
        "# Requirements\n\n## Family\n\n"
        "Its instance premises are: (a) a selected outcome; (b) work that\n"
        "spans activations; (c) actors with declared capability; (ii) a model.\n\n"
        "| Id | Premises | Consequence |\n|---|---|---|\n"
        "| F-R1 | P0 (recovered); instance premise c | By P0 and (c) the actor is bounded |\n"
        "| F-R2 | P6 (independent); instance premises a, b | By (a) and (b) claims are relied on |\n"
        "| F-R3 | P3 (independent); (ii) | by (ii) a model is finite |\n\n"
        "As premises a and b. The premise (c) holds. By P0's actor-change premise a frame\n"
        "must be replanned, under premise (b) of [Family](#family).\n\n"
        "## Another section\n\nHere it rests on premise a.\n"
    )

    def report(self, text: str) -> list[tuple[str, int, str, str]]:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            write(root / "specification/requirements/README.md", text)
            return lines_of(check_references(definition))

    def test_a_label_written_on_the_element_is_cited_as_an_id(self) -> None:
        self.assertEqual(
            self.report(self.PAGE),
            # the one citation whose section writes no label (a)
            [("specification/requirements/README.md", 19, "dead-citation", "premise a")],
        )

    def test_a_label_the_section_does_not_write_is_a_dead_citation(self) -> None:
        page = (
            self.PAGE.replace("instance premise c |", "instance premise e |")
            .replace("By P0 and (c)", "By P0 and (d)")
            .replace("instance premises a, b |", "instance premises a, f |")
            .replace("by (ii) a model", "by (iii) a model")
        )
        self.assertEqual(
            self.report(page),
            [
                ("specification/requirements/README.md", 10, "dead-citation", "premise e"),
                ("specification/requirements/README.md", 10, "dead-citation", "By P0 and (d)"),
                ("specification/requirements/README.md", 11, "dead-citation", "(f) in premises a, f"),
                ("specification/requirements/README.md", 12, "dead-citation", "by (iii)"),
                ("specification/requirements/README.md", 19, "dead-citation", "premise a"),
            ],
        )

    def test_a_count_from_the_top_is_still_a_position(self) -> None:
        self.assertEqual(
            self.report("# Requirements\n\n## Family\n\nThe third premise of [Family](#family) and step 3 hold.\n"),
            [
                ("specification/requirements/README.md", 5, "ordinal", "step 3"),
                ("specification/requirements/README.md", 5, "ordinal", "third premise"),
            ],
        )

    def test_the_shipped_lettered_citations_resolve(self) -> None:
        """Every lettered citation in the shipped standards names a label its section writes."""
        found = 0
        for page in sorted((SOURCE / "standards").glob("*.md")):
            labels, citations = reference_binding._lettered(page.read_text(encoding="utf-8"))
            found += len(citations)
            self.assertEqual([item for item in citations if item[2] not in labels], [], page.name)
        self.assertGreater(found, 0)


class WrappedPositions(unittest.TestCase):
    def test_a_position_wrapped_across_a_line_is_found_and_table_rows_are_not_joined(self) -> None:
        """Prose is read as its paragraph, so a citation that wraps is found at the line
        it starts on; the cells of two table rows are never read as one phrase."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            write(
                root / "specification/requirements/README.md",
                "# Requirements\n\nSee its closing\nparagraph, and the last two\nrows, and REQ-X-001's last\n"
                "acceptance line, and the first\ndecision listed below.\n\n"
                "| a | the first |\n| paragraph | b |\n\n```\nthe closing\nparagraph\n```\n",
            )
            self.assertEqual(
                lines_of(check_references(definition)),
                [
                    ("specification/requirements/README.md", 3, "ordinal", "closing paragraph"),
                    ("specification/requirements/README.md", 4, "ordinal", "last two rows"),
                    ("specification/requirements/README.md", 5, "ordinal", "last acceptance line"),
                    ("specification/requirements/README.md", 6, "ordinal", "first decision listed below"),
                ],
            )


class Adoption(unittest.TestCase):
    """SPEC_METHOD, Reference binding, Adoption: the Product records its adoption of the
    rule in its definition, at `constitution.stdo.adopted`; the check reads that fact and
    no version of the basis, and no caller states it."""

    def test_a_product_that_has_not_recorded_adoption_is_measured_on_any_basis(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            # a numbered heading is a breach; a numbered step read from prose is a note
            write(root / "specification/GOALS.md", "# Goals\n\n## 3. Finish\n\nFinish step 3.\n")
            for uri in (
                "stdo://releases/v1.0.0/",
                "stdo://releases/v3.0.4/",
                "stdo://releases/v3.3.0-rc.7/",
                "stdo://releases/v3.3.0-rc.8/",
                "stdo://releases/v3.3.0/",
                "stdo://releases/v9.8.7/",
            ):
                on_basis(definition, uri)
                report = check_references(definition)
                self.assertEqual(
                    (report["breach_count"], report["note_count"], report["standing"], report["adoption_recorded"]),
                    (1, 1, "measure", False),
                    uri,
                )
                self.assertEqual(report["standing_reason"], MEASURE)
                self.assertFalse(report["valid"])
                code, text = run_main("check-references", "--definition", str(definition))
                self.assertEqual(code, 0, uri)
                self.assertEqual(text.splitlines()[0],
                                 "specification/GOALS.md:3: numbered-heading: ## 3. Finish: " + KINDS["numbered-heading"])
                self.assertTrue(text.splitlines()[1].startswith("note: specification/GOALS.md:5: ordinal: step 3: "))
                self.assertIn(MEASURE, text.splitlines())
                code, text = run_main("check-references", "--definition", str(definition), "--json")
                self.assertEqual(code, 0, uri)
                self.assertEqual(
                    (json.loads(text)["standing"], json.loads(text)["standing_reason"]), ("measure", MEASURE)
                )
            # with no breach the measure still says what it is, and exits 0
            write(root / "specification/GOALS.md", "# Goals\n\nFinish the step Admission.\n")
            code, text = run_main("check-references", "--definition", str(definition))
            self.assertEqual(code, 0, text)
            self.assertIn(MEASURE, text.splitlines())

    def test_a_product_that_records_adoption_is_a_predicate_on_any_basis(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / "specification/GOALS.md", "# Goals\n\n## 3. Finish\n\nFinish step 3.\n")
            for uri in ("stdo://releases/v3.0.4/", "stdo://releases/v3.3.0/", "stdo://releases/v9.8.7/"):
                on_basis(definition, uri)
                report = check_references(definition)
                self.assertEqual(
                    (report["breach_count"], report["standing"], report["adoption_recorded"]),
                    (1, "predicate", True),
                    uri,
                )
                self.assertNotIn("standing_reason", report)
                code, text = run_main("check-references", "--definition", str(definition))
                self.assertEqual(code, 1, uri)
                self.assertNotIn(MEASURE, text)
            # a predicate whose pages draw notes only passes
            write(root / "specification/GOALS.md", "# Goals\n\nFinish step 3.\n")
            record_names(definition, write=True, drop=["specification/GOALS.md#3-finish"])
            code, text = run_main("check-references", "--definition", str(definition))
            self.assertEqual(code, 0, text)
            write(root / "specification/GOALS.md", "# Goals\n\nFinish the step Admission.\n")
            code, text = run_main("check-references", "--definition", str(definition))
            self.assertEqual(code, 0, text)
            # a name other than the rule's is not its adoption
            record_adoption(definition, ["reference-bindings"])
            self.assertEqual(check_references(definition)["standing"], "measure")

    def test_the_caller_cannot_state_adoption_and_the_check_holds_no_version(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            definition = product(Path(temporary))
            with contextlib.redirect_stderr(io.StringIO()):
                code, _ = run_main("check-references", "--definition", str(definition), "--adopted")
            self.assertEqual(code, 2)
            with self.assertRaises(TypeError):
                check_references(definition, adopted=True)  # type: ignore[call-arg]
        source = Path(reference_binding.__file__).read_text(encoding="utf-8")
        self.assertIsNone(re.search(r"[\"'(]\s*\d+\.\d+\.\d+", source))
        self.assertFalse(hasattr(reference_binding, "LAST_CUT_WITHOUT_RULE"))

    def test_the_shipped_definition_template_records_adoption_and_the_schema_allows_only_the_rule(self) -> None:
        template = json.loads((SHIPPED_TEMPLATES / "PRODUCT_DEFINITION_TEMPLATE.json").read_text())
        self.assertEqual(template["constitution"]["stdo"]["adopted"], [RULE])
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates())
            self.assertEqual(check_references(definition)["standing"], "predicate")
            code, text = run_main("--store", str(store.root), "status", "--definition", str(definition))
            self.assertEqual(code, 0, text)
            record_adoption(definition, ["reference-bindings"])
            code, text = run_main("--store", str(store.root), "status", "--definition", str(definition))
            self.assertEqual(code, 1, text)


class CommandLine(unittest.TestCase):
    def run_main(self, *arguments: str) -> tuple[int, str]:
        return run_main(*arguments)

    def test_text_by_default_json_by_flag_and_the_exit_states_the_verdict(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            code, text = self.run_main("check-references", "--definition", str(definition))
            self.assertEqual(code, 0)
            self.assertTrue(text.startswith("0 breaches in 0 of "))
            write(root / "specification/GOALS.md", "# Goals\n\n## 3. Finish\n")
            code, text = self.run_main("check-references", "--definition", str(definition))
            self.assertEqual(code, 1)
            self.assertEqual(
                text.splitlines()[0],
                "specification/GOALS.md:3: numbered-heading: ## 3. Finish: " + KINDS["numbered-heading"],
            )
            self.assertIn("by kind: ", text)
            code, text = self.run_main(
                "check-references", "--definition", str(definition), "--json"
            )
            self.assertEqual(code, 1)
            report = json.loads(text)
            self.assertEqual(report["kind"], "stdo.reference-binding-check")
            self.assertEqual((report["totals"]["numbered-heading"], report["note_count"]), (1, 0))
            code, text = self.run_main(
                "check-references", "--definition", str(root / "missing.json")
            )
            self.assertEqual(code, 2)


class FilesThatMove(unittest.TestCase):
    """The second cold review's finding 2: a relative link to a page of the Product that does not
    exist is a dead citation, with or without a fragment; a heading or id that moved to another page
    is reported with where it is now and the link to write; `--cited` on a heading also lists the
    citations of the id the heading declares, and on a page every citer of the page and of
    anything in it."""

    STOCK = (
        "# Stock\n\n**Family**: REQ-STOCK-*\n\n### REQ-STOCK-001 Record a lot\n\nA lot is recorded.\n\n"
        "### REQ-STOCK-003 Expiry date\n\nEach lot has an expiry date.\n"
    )
    LOTS = "# Lots\n\n**Family**: REQ-STOCK-*\n\n### REQ-STOCK-002 Lot entry\n\nA lot entry.\n"
    SHOPPING = (
        "# Shopping\n\n"
        "See [the stock rules](stock.md) and [the lots](lots.md).\n"  # 3
        "Expiry follows [expiry](stock.md#req-stock-003-expiry-date).\n"  # 4
        "Lots expire under REQ-STOCK-003.\n"  # 5
        "Entry follows [entry](stock.md#req-stock-002-lot-entry).\n"  # 6: the heading moved to lots.md
        "See [the intent](../INTENT.md) and [the plan](plan.md).\n"  # 7: plan.md does not exist
    )

    def project(self, root: Path) -> Path:
        definition = product(root)
        record_adoption(definition)
        requirements = root / "specification/requirements"
        write(requirements / "stock.md", self.STOCK)
        write(requirements / "lots.md", self.LOTS)
        write(requirements / "shopping.md", self.SHOPPING)
        return definition

    def test_a_link_to_a_missing_page_is_dead_with_or_without_a_fragment(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            dead = {(line, text): item for item in check_references(definition)["breaches"]
                    for line, text in [(item["line"], item["text"])] if item["kind"] == "dead-citation"}
            self.assertEqual(sorted(dead), [(6, "stock.md#req-stock-002-lot-entry"), (7, "plan.md")])
            self.assertIn("specification/requirements/plan.md, which the link's path names, does not exist",
                          dead[(7, "plan.md")]["instead"])
            # a renamed page leaves each link to it dead, a fragment or none
            (root / "specification/requirements/lots.md").rename(root / "specification/requirements/stock-lots.md")
            dead = [(item["line"], item["text"]) for item in check_references(definition)["breaches"]
                    if item["kind"] == "dead-citation"]
            self.assertIn((3, "lots.md"), dead)

    def test_a_moved_heading_says_where_it_is_now_and_the_link_to_write(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            definition = self.project(Path(temporary))
            advice = {item["line"]: item["instead"] for item in check_references(definition)["breaches"]
                      if item["kind"] == "dead-citation"}
            self.assertIn("req-stock-002-lot-entry is now in specification/requirements/lots.md", advice[6])
            self.assertIn("[entry](lots.md#req-stock-002-lot-entry)", advice[6])

    def test_the_advised_link_names_the_page_it_now_cites(self) -> None:
        """The third cold review's change 3f: a label that opens with the old page's name, as
        `[allocation, Tide windows]`, is advised with the new page's; any other label is kept."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            write(root / "specification/requirements/shopping.md", self.SHOPPING.replace(
                "[entry](stock.md#req-stock-002-lot-entry)",
                "[stock, Lot entry](stock.md#req-stock-002-lot-entry) and [`stock.md`, Lot entry](stock.md#req-stock-002-lot-entry)"))
            advice = [item["instead"] for item in check_references(definition)["breaches"]
                      if item["kind"] == "dead-citation" and item["line"] == 6]
            self.assertEqual(len(advice), 2)
            self.assertIn("write [lots, Lot entry](lots.md#req-stock-002-lot-entry)", advice[0])
            self.assertIn("write [`lots.md`, Lot entry](lots.md#req-stock-002-lot-entry)", advice[1])

    def test_cited_lists_the_id_a_heading_declares_and_every_citer_of_a_page(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            definition = self.project(Path(temporary))
            heading = cited_by(definition, "specification/requirements/stock.md#req-stock-003-expiry-date")
            self.assertEqual(
                [(item["path"], item["line"], item["form"]) for item in heading["citations"]],
                [("specification/requirements/shopping.md", 4, "link"),
                 ("specification/requirements/shopping.md", 5, "id")],
            )
            for target in ("specification/requirements/stock.md", "stock.md"):
                page = cited_by(definition, target)
                self.assertEqual(
                    [(item["path"], item["line"], item["form"]) for item in page["citations"]],
                    [("specification/requirements/shopping.md", 3, "link"),
                     ("specification/requirements/shopping.md", 4, "link"),
                     ("specification/requirements/shopping.md", 5, "id"),
                     ("specification/requirements/shopping.md", 6, "link")],
                    target,
                )
                self.assertEqual(page["page"], "specification/requirements/stock.md")
            # a bare id is still an id, cited by each line but the one that declares it
            self.assertEqual(cited_by(definition, "REQ-STOCK-003")["count"], 1)
            code, text = run_main("check-references", "--definition", str(definition), "--cited", "stock.md")
            self.assertEqual((code, text.splitlines()[-1]), (0, "4 citations of specification/requirements/stock.md"))


class SeveralRenames(unittest.TestCase):
    """The second cold review's finding 5: a heading renamed several times keeps every earlier
    name as an anchor on the one alias line directly after it. The check reads each as an alias,
    `--cited` lists the citers under every name, the collision rule holds for each, and an anchor
    line below the alias line, which no reader takes as an alias, makes the report invalid."""

    CITERS = (
        "# Shopping\n\n"
        "Buy by [units](stock.md#units-of-measure).\n"  # 3
        "Count in [units](stock.md#measurement-units).\n"  # 4
        "Weigh in [units](stock.md#units-and-quantities).\n"  # 5
        "Pack in [units](stock.md#quantities).\n"  # 6
    )
    NAMES = ["Units of measure", "Measurement units", "Units and quantities", "Quantities"]

    def page(self, renames: int) -> str:
        names = self.NAMES[: renames + 1]
        aliases = "".join(f'<a id="{reference_binding._anchor_slug(name)}"></a>' for name in names[:-1])
        return "# Stock\n\n## Storage\n\nShelves.\n\n## " + names[-1] + "\n" + (aliases + "\n" if aliases else "") + "\nUnits.\n"

    def test_three_renames_in_a_row_change_no_citer_and_the_listing_stays_complete(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            requirements = root / "specification/requirements"
            for renames in range(4):
                with self.subTest(renames=renames):
                    write(requirements / "stock.md", self.page(renames))
                    citers = "".join(self.CITERS.splitlines(keepends=True)[: 3 + renames])
                    write(requirements / "shopping.md", citers)
                    report = check_references(definition)
                    self.assertEqual((report["breaches"], report["invalid"]), ([], []))
                    for name in self.NAMES[: renames + 1]:
                        listing = cited_by(definition, f"specification/requirements/stock.md#{name}")
                        self.assertEqual([item["line"] for item in listing["citations"]],
                                         list(range(3, 4 + renames)), name)

    def test_an_alias_line_after_the_alias_line_and_a_colliding_anchor_make_the_report_invalid(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            page = write(
                root / "specification/requirements/stock.md",
                '# Stock\n\n## Storage\n\nShelves.\n\n## Units and quantities\n<a id="units-of-measure"></a>\n'
                '<a id="measurement-units"></a>\n\nUnits.\n',
            )
            report = check_references(definition)
            self.assertEqual(report["invalid"], [{
                "path": "specification/requirements/stock.md",
                "reason": "the anchor line at line 9 is not an alias: the aliases of the heading at line 7 "
                          "are the anchors on line 8, the one line directly after it; put every earlier name there",
            }])
            # the listing a rename is planned from says it is incomplete there and exits 2, rather
            # than listing the citers of the first alias line only (the acceptance rerun's 3h, form A)
            write(root / "specification/requirements/shopping.md", self.CITERS)
            target = "specification/requirements/stock.md#units-and-quantities"
            listing = cited_by(definition, target)
            self.assertEqual(listing["invalid"], report["invalid"])
            self.assertEqual(
                render_citations(listing).splitlines()[-2:],
                [
                    "invalid: specification/requirements/stock.md: " + report["invalid"][0]["reason"],
                    f"{listing['count']} citations of {target}; the listing is incomplete while the page is invalid",
                ],
            )
            code, _ = run_main("check-references", "--definition", str(definition), "--cited", target)
            self.assertEqual(code, 2)
            # an anchor elsewhere that is another heading's anchor names two places
            page.write_text('# Stock\n\n## Storage\n\nShelves.\n\n## Units\n\n<a id="storage"></a>Units.\n')
            report = check_references(definition)
            self.assertEqual(report["invalid"], [{
                "path": "specification/requirements/stock.md",
                "reason": "the anchor storage at line 9 is the anchor of the heading at line 3",
            }])


class EarlierHeadingMap(unittest.TestCase):
    """The second cold review's finding 9: where the basis ships the map from its predecessor's
    numbered headings to the present ones, the section-number and dead-citation messages name it;
    a link into a release of the method, by its address or its repository, is told to cite the
    standard in plain words, by the heading the map gives."""

    MAP = (
        "# Earlier headings\n\n| Page | Earlier heading | Earlier anchor | Present page | Present heading | Present anchor |\n"
        "|---|---|---|---|---|---|\n"
        "| SPEC_METHOD | 9. Evidence | `9-evidence` | SPEC_METHOD | Evidence of claims | `evidence-of-claims` |\n"
        "| ACTIVATION | 1. The step | `1-the-step` | ACTIVATION | The step | `the-step` |\n"
        "| frames/bootstrap | 2. Required definition relations | `2-required-definition-relations` "
        "| PRODUCT_DEFINITION | Required definition relations | `required-definition-relations` |\n"
    )
    STANDARDS = {
        "SPEC_METHOD.md": b"# Spec Method\n\n## Reference binding\n\nThe rule.\n\n## Evidence of claims\n<a id=\"evidence\"></a>\n\nE.\n",
        "ACTIVATION.md": b"# Activation\n\n## The step\n\nS.\n\n### Applicability\n\nA.\n",
    }
    LEGACY = (
        "# Legacy\n\n"
        "As section 9 of the method says.\n"  # 3
        "See [Evidence](stdo://releases/v3.1.0/standards/SPEC_METHOD.md#9-evidence).\n"  # 4
        "See https://github.com/example/method/blob/v3.1.0/standards/SPEC_METHOD.md#9-evidence today.\n"  # 5
        "As section 9 of SPEC_METHOD says.\n"  # 6
        "As section 4 of SPEC_METHOD says.\n"  # 7
        "As §3.2 says.\n"  # 8
        "As section 9.2 of SPEC_METHOD says.\n"  # 9
        "See [relations](stdo://releases/v3.1.0/standards/frames/bootstrap.md#2-required-definition-relations).\n"  # 10
        "As ACTIVATION section 1, Applicability, says.\n"  # 11
        "As SPEC_METHOD, Proof Of Things, says.\n"  # 12
        "Evidence follows SPEC_METHOD 9 and the step follows ACTIVATION 1.2.\n"  # 13
        "The step follows ACTIVATION 1.2 and evidence follows SPEC_METHOD 9.\n"  # 14
        "Records follow SPEC_METHOD, 9. Evidence, and the step ACTIVATION 1.\n"  # 15
        "The CONSTANT_NAME 4 rule and the HARBOUR 2 basin are no members.\n"  # 16
    )

    def sections(self, with_map: bool) -> list[dict[str, Any]]:
        """The section numbers the check reports, each a note."""
        standards = dict(self.STANDARDS)
        if with_map:
            standards["../../plugins/spec/references/HEADING_MAP.md"] = self.MAP.encode()
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates(), standards)
            write(project / "specification/requirements/README.md", self.LEGACY)
            report = check_references(definition, store=store)
            self.assertFalse([item for item in report["breaches"] if item["kind"] == "section-number"])
            return [item for item in report["notes"] if item["kind"] == "section-number"]

    def test_a_number_is_the_section_of_the_member_named_nearest_before_it(self) -> None:
        """The fourth cold review's 1a: with two standards on one line, each number is the section
        of the standard its own text names, else of the one named nearest before it; the message
        never gives another standard's heading for it."""
        found = {(item["line"], item["text"]): item["instead"] for item in self.sections(True)
                 if item["line"] in (13, 14)}
        self.assertEqual(sorted(found), [(13, "ACTIVATION 1.2"), (13, "SPEC_METHOD 9"),
                                         (14, "ACTIVATION 1.2"), (14, "SPEC_METHOD 9")])
        for line in (13, 14):
            spec, step = found[(line, "SPEC_METHOD 9")], found[(line, "ACTIVATION 1.2")]
            self.assertIn("SPEC_METHOD, Evidence of claims", spec)
            self.assertNotIn("ACTIVATION", spec)
            self.assertIn("ACTIVATION, The step", step)
            self.assertNotIn("SPEC_METHOD", step)

    def test_a_number_written_twice_on_a_line_is_advised_at_its_own_occurrence(self) -> None:
        """T-013: the advice sought a section number's text from its line's start, so on a line that writes
        `section 1` after SPEC_METHOD and again after ACTIVATION, or on a one-line JSON page that writes it in
        two strings, or wrapping the second onto the next line, the second took the first's member and lost the
        heading the map gives. The scan's report carries where it found the number (`Breach.span`), a JSON
        string's escapes as written, a wrapped one from where it opens to its line's end."""
        pages = {
            "README.md": "# Legacy\n\nSPEC_METHOD and section 1 differ, ACTIVATION and section 1 agree.\n",
            # the second wraps onto the next line: it opens on the line after ACTIVATION, not at the first
            "wrapped.md": "# Legacy\n\nSPEC_METHOD section 1 differs, while ACTIVATION section\n1 agrees.\n",
            "data.json": json.dumps({"a": "SPEC_METHOD and section 1 differ", "b": "ACTIVATION and section 1 agree"}),
            # escapes before the member: the value's offsets and the line's differ
            "escaped.json": ('{"a": "SPEC_METHOD and section 1 differ", '
                             '"b": "' + "\\u0026" * 8 + ' ACTIVATION and section 1 agree"}'),
        }
        standards = dict(self.STANDARDS)
        standards["../../plugins/spec/references/HEADING_MAP.md"] = self.MAP.encode()
        for name, text in pages.items():
            with self.subTest(page=name), tempfile.TemporaryDirectory() as temporary:
                project, definition, store = new_project(Path(temporary), lawful_templates(), standards)
                write(project / "specification/requirements" / name, text)
                report = check_references(definition, store=store)
                found = sorted("ACTIVATION, The step" in item["instead"] for item in report["notes"]
                               if item["kind"] == "section-number" and item["path"].endswith(name))
                self.assertEqual(found, [False, True], report["notes"])

    def test_a_number_after_a_member_the_basis_lists_is_a_section(self) -> None:
        """The fourth cold review's 2c: the basis's member list decides, not the shape of the
        name: a one-part number after a member in capitals, and the plain form with a numbered
        heading's number, are section numbers; a name the basis lists as no member is none."""
        found = {(item["line"], item["text"]): item["instead"] for item in self.sections(True)
                 if item["line"] in (15, 16)}
        self.assertEqual(sorted(found), [(15, "ACTIVATION 1"), (15, "SPEC_METHOD, 9")])
        self.assertIn("SPEC_METHOD, Evidence of claims", found[(15, "SPEC_METHOD, 9")])
        self.assertIn("ACTIVATION, The step", found[(15, "ACTIVATION 1")])

    def advice(self, with_map: bool) -> dict[tuple[int, str], str]:
        standards = dict(self.STANDARDS)
        if with_map:
            standards["../../plugins/spec/references/HEADING_MAP.md"] = self.MAP.encode()
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates(), standards)
            document = json.loads(definition.read_text())
            document["constitution"]["stdo"]["source"] = {"repository": "https://github.com/example/method.git"}
            write(definition, json.dumps(document, indent=2) + "\n")
            write(project / "specification/requirements/README.md", self.LEGACY)
            report = check_references(definition, store=store)
            # every section number is a note; beside a member the basis lists it is read from its form, beside
            # none it is a guess at whether it cites a place
            self.assertFalse([item for item in report["breaches"] if item["kind"] == "section-number"])
            self.assertEqual(sorted({item["line"] for item in report["notes"]
                                     if item["kind"] == "section-number" and "cannot tell" in item["instead"]}),
                             [3, 8])
            return {(item["line"], item["kind"]): item["instead"] for item in reports_of(report)}

    def test_the_paragraph_around_a_line_is_read_once_for_the_section_numbers_on_it(self) -> None:
        """A section number's message reads the paragraph around its line, for a member named on the line
        before and the words after the number (`Before.around`): once for each line, however many numbers
        stand on it, line 15 holding two, and on no line a section number does not stand on."""
        from unittest import mock
        readings: collections.Counter[tuple[str, int]] = collections.Counter()

        def counted(name: str) -> Any:
            read = getattr(reference_binding, name)

            def reading(page: Any, number: int) -> str:
                readings[(name, number)] += 1
                return read(page, number)
            return reading

        with mock.patch.object(reference_binding, "_paragraph_before", counted("_paragraph_before")), \
                mock.patch.object(reference_binding, "_paragraph_after", counted("_paragraph_after")):
            advice = self.advice(True)
        lines = sorted({line for line, kind in advice if kind == "section-number"})
        self.assertIn(15, lines)
        self.assertEqual(readings, {(name, line): 1 for line in lines
                                    for name in ("_paragraph_before", "_paragraph_after")})

    def test_a_map_of_five_columns_still_reads(self) -> None:
        """A basis whose map has no present-page column, as a release before this one shipped."""
        five = ("| Member | Earlier heading | Earlier anchor | Present heading | Present anchor |\n|---|---|---|---|---|\n"
                "| SPEC_METHOD | 9. Evidence | `9-evidence` | Evidence of claims | `evidence-of-claims` |\n")
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            write(root / reference_binding.HEADING_MAP, five)
            self.assertEqual(reference_binding._heading_map(root),
                             {("SPEC_METHOD", "9-evidence"): ("SPEC_METHOD, Evidence of claims", "9")})

    def test_the_messages_name_the_map_the_basis_ships(self) -> None:
        advice = self.advice(True)
        # REPAIR11 A8: the map is named only where a member is named and the map has the number
        self.assertNotIn("HEADING_MAP", advice[(3, "section-number")])
        self.assertIn("SPEC_METHOD, Evidence of claims, as the basis's plugins/spec/references/HEADING_MAP.md",
                      advice[(6, "section-number")])
        self.assertNotIn("HEADING_MAP", advice[(7, "section-number")])
        # REPAIR11 B5: a bare number that names no member is told so; a number below a mapped
        # heading is given that heading, and the map is not said to hold the number itself
        self.assertIn("the line names no member", advice[(8, "section-number")])
        self.assertNotIn("HEADING_MAP", advice[(8, "section-number")])
        self.assertIn("SPEC_METHOD's earlier numbered heading 9 is now SPEC_METHOD, Evidence of claims", advice[(9, "section-number")])
        self.assertIn("no heading numbered 9.2", advice[(9, "section-number")])
        # a frame's numbered heading maps to the member's heading that holds the section now
        self.assertIn("cite the standard in plain words, PRODUCT_DEFINITION, Required definition relations",
                      advice[(10, "numbered-anchor")])
        # the line's own words after the number name a heading the member holds: that is the target
        self.assertIn("ACTIVATION, Applicability, the heading the line names after the number",
                      advice[(11, "section-number")])
        # a dead citation that names no numbered heading is not sent to the map
        self.assertNotIn("HEADING_MAP", advice[(12, "dead-citation")])
        self.assertIn("cite the standard in plain words, SPEC_METHOD, Evidence of claims", advice[(4, "numbered-anchor")])
        self.assertIn("the method's release is named only at the basis", advice[(5, "release-version")])
        self.assertIn("cite the standard in plain words, SPEC_METHOD, Evidence of claims", advice[(5, "numbered-anchor")])
        without = self.advice(False)
        self.assertNotIn("HEADING_MAP", without[(3, "section-number")])
        self.assertNotIn("HEADING_MAP", without[(6, "section-number")])
        self.assertIn("cite the standard in plain words, SPEC_METHOD, <heading words>", without[(4, "numbered-anchor")])


class MethodTreeLinksAndWrappedWords(unittest.TestCase):
    """The rc.11 cut's moved rc.7 Product: a link written in the method's own tree, `../TICKETS.md`
    from a Product page, names a standard the Product holds no page of, so `stdo retarget` cannot
    apply: the message gives the plain form with the heading. A section number's words may wrap
    across a line: the message names what the line names, not the section that contains it."""

    MAP = (
        "# Earlier headings\n\n| Page | Earlier heading | Earlier anchor | Present page | Present heading | Present anchor |\n"
        "|---|---|---|---|---|---|\n"
        "| ACTIVATION | 2. Context construction under an envelope | `2-context-construction-under-an-envelope` "
        "| ACTIVATION | Context construction under an envelope | `context-construction-under-an-envelope` |\n"
        "| EVALUATION | 5. Acceptance | `5-acceptance` | EVALUATION | Acceptance | `acceptance` |\n"
    )
    STANDARDS = {
        "SPEC_METHOD.md": b"# Spec Method\n\n## Reference binding\n\nThe rule.\n",
        "TICKETS.md": b"# Tickets\n\n## From carrier to execution\n\n### Carrier selection\n\nC.\n",
        "ACTIVATION.md": b"# Activation\n\n## Context construction under an envelope\n\nE.\n",
        "EVALUATION.md": b"# Evaluation\n\n## Acceptance\n\nA.\n\n### When a finding blocks promotion\n\nB.\n",
        "../../plugins/spec/references/HEADING_MAP.md": MAP.encode(),
    }
    PAGE = (
        "# Requirements\n\n"
        "These apply [TICKETS carriers](../TICKETS.md#carrier-selection).\n"  # 3
        "And [the envelope](../ACTIVATION.md#2-context-construction-under-an-envelope).\n"  # 4
        "A blocker is decided by `EVALUATION.md` section 5, When a finding blocks\n"  # 5
        "promotion.\n"  # 6
        "\nEach change is recorded as a changed basis (`ACTIVATION.md`\n"  # 8
        "section 2).\n"  # 9
    )

    def report(self, root: Path) -> tuple[Path, Store, dict]:
        project, definition, store = new_project(root, lawful_templates(), self.STANDARDS)
        write(project / "specification/requirements/links.md", self.PAGE)
        return definition, store, check_references(definition, store=store)

    def test_a_link_to_a_standard_from_the_methods_tree_is_told_the_plain_form(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            definition, store, report = self.report(Path(temporary))
            advice = {(item["line"], item["kind"]): item["instead"] for item in report["breaches"]}
            self.assertNotIn("retarget", advice[(3, "dead-citation")])
            self.assertIn("cite the standard of the method in plain words, such as TICKETS, Carrier selection",
                          advice[(3, "dead-citation")])
            self.assertNotIn("retarget", advice[(4, "dead-citation")])
            self.assertIn("ACTIVATION, Context construction under an envelope", advice[(4, "dead-citation")])
            self.assertIn("cite the standard in plain words, ACTIVATION, Context construction under an envelope",
                          advice[(4, "numbered-anchor")])
            # the repair the messages name: the plain form with the heading; the check is then 0
            page = definition.parent / "specification/requirements/links.md"
            write(page, self.PAGE.replace("[TICKETS carriers](../TICKETS.md#carrier-selection)",
                                          "TICKETS, Carrier selection").replace(
                "[the envelope](../ACTIVATION.md#2-context-construction-under-an-envelope)",
                "ACTIVATION, Context construction under an envelope").replace(
                "`EVALUATION.md` section 5, When a finding blocks\npromotion",
                "EVALUATION, When a finding blocks\npromotion").replace(
                "(`ACTIVATION.md`\nsection 2)", "(ACTIVATION, Context construction under an\nenvelope)"))
            report = check_references(definition, store=store)
            self.assertEqual((report["valid"], report["invalid"]), (True, []), render_text(report))

    def test_a_section_numbers_words_that_wrap_name_the_heading(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            _, _, report = self.report(Path(temporary))
            advice = {(item["line"], item["kind"]): item["instead"] for item in report["notes"]}
            # the member's name in a code span names the member before the number: a note read from its form
            self.assertEqual(sorted((item["line"], item["kind"]) for item in report["breaches"]),
                             [(3, "dead-citation"), (4, "dead-citation"), (4, "numbered-anchor")])
            self.assertNotIn("cannot tell", advice[(5, "section-number")])
            self.assertIn("EVALUATION, When a finding blocks promotion, the heading the line names after the number",
                          advice[(5, "section-number")])

    def test_a_member_named_at_the_end_of_the_line_before_the_number_is_the_lines(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            _, _, report = self.report(Path(temporary))
            advice = {(item["line"], item["kind"]): item["instead"] for item in report["notes"]}
            self.assertNotIn("the line names no member", advice[(9, "section-number")])
            self.assertIn("ACTIVATION, Context construction under an envelope", advice[(9, "section-number")])


class PositionsInCode(unittest.TestCase):
    """The second cold review's finding 7, its code part: a position kind is not reported inside a
    code span or a fenced block, where a citation is not resolved either; an exact value is."""

    def test_code_holds_domain_numbers_and_still_no_exact_value(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            write(root / "specification/requirements/README.md", (
                "# Requirements\n\n"
                "Store it in `freezer section 2`, the `first row` and `recipe step 1`, from `lot log line 12`.\n"  # 3
                "```text\nfreezer section 2, recipe step 1, the table below\n```\n"  # 4-6
                "Pinned to `release 3.3.0-rc.7` and `ab12cd34ef`.\n"  # 7
                "Outside code: the table below.\n"  # 8
            ))
            self.assertEqual(
                [(line, kind) for _, line, kind, _ in lines_of(check_references(definition))],
                [(7, "release-version"), (7, "content-digest"), (8, "ordinal")],
            )


class MissedVersionForms(unittest.TestCase):
    """The second cold review's finding 6, the forms that are one pattern each: a one-part
    version with a leading `v`, one part before "or later", a file name with a two-part number and
    a line range written `L10-L20`, each beside its nearest lawful text."""

    def test_each_form_is_reported_and_its_neighbour_is_not(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            write(root / "specification/requirements/README.md", (
                "# Requirements\n\n"
                "Larder v2 runs on SQLite v3.\n"  # 3
                "It needs SQLite 3 or later.\n"  # 4
                "The rules are in larder-1.2.md.\n"  # 5
                "The claim rests on L10-L20 of the log.\n"  # 6
                "The `stateDiagram-v2` model, laws L2 and L5, a score of 3 or more and larder-notes.md hold.\n"  # 7
                "The frame urn:larder:frame:shelf:v1 holds.\n"  # 8
            ))
            self.assertEqual(
                [(line, kind, text) for _, line, kind, text in lines_of(check_references(definition))],
                [(3, "release-version", "v2"), (3, "release-version", "v3"), (4, "release-version", "3"),
                 (5, "version-in-name", "larder-1.2.md"), (6, "line-range", "L10-L20")],
            )


class OneHeadingPerCitation(unittest.TestCase):
    """The independent review's rename finding: with headings Change record and Change record
    owner in one member, a plain citation binds to exactly one heading, the longest whose words
    it carries in full; `--cited` lists it under that heading only; words that two headings of
    one member hold are reported, not bound to the first; a renamed heading with its alias keeps
    the citation."""

    LEDGER = (
        "# Ledger\n\n## Change record\n\nThe record.\n\n"
        "## Change record owner\n\nThe owner.\n"
    )

    def project(self, root: Path, ledger: str) -> tuple[Path, Path, Store, Path]:
        standards = dict(BASIS_STANDARDS)
        standards["LEDGER.md"] = ledger.encode()
        project, definition, store = new_project(root, lawful_templates(), standards)
        page = write(
            project / "specification/requirements/owners.md",
            "# Owners\n\nLEDGER, Change record owner names who signs a change.\n\n"
            "LEDGER, Change record holds each change.\n",
        )
        return project, definition, store, page

    def listed(self, definition: Path, store: Store, target: str) -> list[int]:
        return [item["line"] for item in cited_by(definition, target, store=store)["citations"]
                if item["path"] == "specification/requirements/owners.md"]

    def test_a_plain_citation_is_listed_under_the_longest_heading_it_carries(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            _, definition, store, _ = self.project(Path(temporary), self.LEDGER)
            report = check_references(definition, store=store)
            self.assertEqual([b for b in lines_of(report) if b[0].endswith("owners.md")], [])
            self.assertEqual(self.listed(definition, store, "LEDGER#Change record owner"), [3])
            self.assertEqual(self.listed(definition, store, "LEDGER#Change record"), [5])

    def test_a_renamed_heading_keeps_its_citation_by_its_alias(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            renamed = self.LEDGER.replace(
                "## Change record owner\n", '## Record owner\n<a id="change-record-owner"></a>\n')
            _, definition, store, _ = self.project(Path(temporary), renamed)
            report = check_references(definition, store=store)
            self.assertEqual([b for b in lines_of(report) if b[0].endswith("owners.md")], [])
            self.assertEqual(self.listed(definition, store, "LEDGER#Record owner"), [3])
            self.assertEqual(self.listed(definition, store, "LEDGER#Change record"), [5])

    def test_the_rule_is_stated(self) -> None:
        words = ShippedPagesKeepTheRule.words("standards/PRODUCT_DEFINITION.md")
        self.assertIn("A plain citation binds one heading: the longest whose words it carries in full", words)
        self.assertIn("Words that two headings of one member hold cite neither", words)

    def test_repeated_words_are_ambiguous_whatever_anchor_their_first_heading_takes(self) -> None:
        """The review of 14 Dec (replay `ambiguous`): with headings Notes, Notes, Notes 1, Notes 1, the second Notes
        holds `notes-1`, so the first Notes 1 holds `notes-1-1`; the group was looked up by the bound anchor, which is
        no group's words, and `LEDGER, Notes 1` resolved to the first of two headings. The group is the words' own,
        so the citation is dead, as words two headings hold are; `LEDGER, Notes` stays dead too."""
        ledger = "# Ledger\n\n## Notes\n\nA\n\n## Notes\n\nB\n\n## Notes 1\n\nC\n\n## Notes 1\n\nD\n"
        for words, held in (("Notes 1", "notes-1-1 and notes-1-2"), ("Notes", "notes and notes-1")):
            with self.subTest(words=words), tempfile.TemporaryDirectory() as temporary:
                _, definition, store, page = self.project(Path(temporary), ledger)
                page.write_text(f"# Owners\n\nLEDGER, {words}.\n")
                report = check_references(definition, store=store)
                found = [item for item in report["breaches"] if item["path"].endswith("owners.md")]
                self.assertEqual([(item["line"], item["kind"], item["text"]) for item in found],
                                 [(3, "dead-citation", f"LEDGER, {words}")], render_text(report))
                self.assertIn(f"2 headings with these words, {held}", found[0]["instead"])

    def test_words_two_headings_hold_are_reported_not_bound_to_the_first(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            twice = self.LEDGER + "\n## Change record\n\nThe second record.\n"
            _, definition, store, _ = self.project(Path(temporary), twice)
            report = check_references(definition, store=store)
            found = [item for item in report["breaches"] if item["path"].endswith("owners.md")]
            self.assertEqual([(item["line"], item["kind"], item["text"]) for item in found],
                             [(5, "dead-citation", "LEDGER, Change record")])
            self.assertIn("2 headings with these words, change-record and change-record-1", found[0]["instead"])
            # the longer heading is held once and stays bound
            self.assertEqual(self.listed(definition, store, "LEDGER#Change record owner"), [3])


class BasisNamesAcrossAMove(unittest.TestCase):
    """The third cold review's 3i-B (REPAIR11 A3): the basis's next release renames a heading
    without its alias, and a plain citation of it would bind a shorter heading its words open
    with. The names record lists each name of the basis a plain citation binds, so the move is
    reported at the citer and at the record, never bound to the shorter heading."""

    ACTIVATION = (
        "# Activation\n\n## Admission\n\nWork is admitted.\n\n"
        "## Admission and activation\n\nAdmitted work is activated.\n\n## Closing\n\nWork closes.\n"
    )
    START = (
        "# Start\n\nACTIVATION, Admission and activation governs the start of a night.\n\n"
        "ACTIVATION, Admission governs the queue.\n"
    )

    def project(self, root: Path) -> tuple[Path, Path, Store]:
        standards = dict(BASIS_STANDARDS)
        standards["ACTIVATION.md"] = self.ACTIVATION.encode()
        project, definition, store = new_project(root, lawful_templates(), standards)
        record_adoption(definition)
        write(project / "specification/requirements/start.md", self.START)
        record_names(definition, write=True, store=store)
        return project, definition, store

    def move(self, definition: Path, store: Store, heading: str) -> None:
        """The next release of the basis, with `heading` in place of Admission and activation."""
        repository = Path(json.loads(definition.read_text())["constitution"]["stdo"]["source"]["repository"])
        write(repository / "specification/standards/ACTIVATION.md",
              self.ACTIVATION.replace("## Admission and activation\n", heading))
        run_git(repository, "add", ".")
        run_git(repository, "commit", "-qm", "release three")
        run_git(repository, "tag", "-a", "v1.0.0-rc.3", "-m", "RC3")
        run_git(repository, "tag", "-fa", "v1.0.0", "-m", "line three")
        code, text = run_main_as_found("--store", str(store.root), "adopt", "--definition", str(definition), "--dry-run")
        self.assertEqual(code, 0, text)
        code, text = run_main_as_found(
            "--store", str(store.root), "adopt", "--definition", str(definition),
            "--accept-plan-sha256", json.loads(text)["plan_sha256"],
        )
        self.assertEqual(code, 0, text)

    def listed(self, definition: Path, store: Store, target: str) -> list[int]:
        return [item["line"] for item in cited_by(definition, target, store=store)["citations"]]

    def test_the_rule_is_stated(self) -> None:
        words = ShippedPagesKeepTheRule.words("standards/PRODUCT_DEFINITION.md")
        self.assertIn("every name of a standard of the basis that a plain citation binds", words)
        self.assertIn("a basis moved to a release that renamed a cited heading without an alias", words)
        self.assertIn("`--drop <standard>#<anchor>`", words)
        self.assertIn("or in a cited standard of a basis it moves to",
                      ShippedPagesKeepTheRule.words("release/release-note.md"))

    def test_the_record_lists_the_basis_names_its_citations_bind(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = self.project(Path(temporary))
            basis = json.loads(names_path(definition).read_text())["basis"]
            self.assertEqual(basis["ACTIVATION"], ["admission", "admission-and-activation"])
            self.assertTrue(check_as_found(definition, store=store)["valid"])
            # a citation of a basis name the record does not list leaves the record not current
            write(project / "specification/requirements/start.md", self.START + "\nACTIVATION, Closing ends it.\n")
            report = check_as_found(definition, store=store)
            self.assertEqual([item["path"] for item in report["invalid"]], ["stdo_default.names.json"])
            self.assertIn("1 names the pages cite in the basis are not recorded, such as ACTIVATION#closing; "
                          "`stdo record-names --definition stdo_default.json --write` records them",
                          report["invalid"][0]["reason"])

    def test_a_basis_heading_renamed_without_its_alias_is_reported_not_rebound(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = self.project(Path(temporary))
            self.move(definition, store, "## Activation of admitted work\n")
            found = sorted((path, line, kind, text) for path, line, kind, text in lines_of(check_as_found(definition, store=store)))
            self.assertEqual([(path, kind, text) for path, _, kind, text in found], [
                ("specification/requirements/start.md", "dead-citation", "ACTIVATION, Admission and activation"),
                ("stdo_default.names.json", "dead-citation", "ACTIVATION#admission-and-activation"),
            ])
            self.assertEqual(found[0][1], 3)
            # the shorter heading keeps its own citer only; the gone name lists the stale one
            self.assertEqual(self.listed(definition, store, "ACTIVATION#Admission"), [5])
            self.assertEqual(self.listed(definition, store, "ACTIVATION#admission-and-activation"), [3])
            # the command keeps the gone name, refuses to drop it while it is cited, and drops it after
            self.assertIn("ACTIVATION#admission-and-activation", record_names(definition, write=True, store=store)["kept"])
            refused = record_names(definition, write=True, drop=["ACTIVATION#admission-and-activation"], store=store)
            self.assertEqual(refused["dropped"], [])
            self.assertIn("still cited at specification/requirements/start.md:3", refused["refused"][0])
            write(project / "specification/requirements/start.md",
                  self.START.replace("Admission and activation", "Activation of admitted work"))
            dropped = record_names(definition, write=True, drop=["ACTIVATION#admission-and-activation"], store=store)
            self.assertEqual(dropped["dropped"], ["ACTIVATION#admission-and-activation"])
            self.assertTrue(check_as_found(definition, store=store)["valid"])
            self.assertEqual(json.loads(names_path(definition).read_text())["basis"]["ACTIVATION"],
                             ["activation-of-admitted-work", "admission"])

    def test_a_basis_heading_renamed_with_its_alias_keeps_its_citation(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            _, definition, store = self.project(Path(temporary))
            before = names_path(definition).read_bytes()
            self.move(definition, store, '## Activation of admitted work\n<a id="admission-and-activation"></a>\n')
            self.assertTrue(check_as_found(definition, store=store)["valid"])
            self.assertTrue(record_names(definition, store=store)["current"])
            self.assertEqual(names_path(definition).read_bytes(), before)
            self.assertEqual(self.listed(definition, store, "ACTIVATION#Admission"), [5])

    def test_a_merged_record_keeps_the_basis_names_either_side_lists(self) -> None:
        """One side kept a name of the basis that the basis no longer holds; the merge left the
        record unreadable; the command keeps that name, since its citers cannot all be listed while
        the record is merged; then, nothing citing it, the check reads the record as not current and
        the next write drops it."""
        with tempfile.TemporaryDirectory() as temporary:
            _, definition, store = self.project(Path(temporary))
            text = names_path(definition).read_text()
            listed = '      "admission-and-activation"\n'
            self.assertEqual(text.count(listed), 1)
            names_path(definition).write_text(text.replace(listed, (
                '<<<<<<< ours\n      "admission-and-activation",\n      "retired-step"\n=======\n'
                + listed + ">>>>>>> theirs\n")))
            self.assertEqual(check_as_found(definition, store=store)["invalid"][0]["path"], "stdo_default.names.json")
            self.assertTrue(record_names(definition, write=True, store=store)["written"])
            basis = json.loads(names_path(definition).read_text())["basis"]
            self.assertEqual(basis["ACTIVATION"], ["admission", "admission-and-activation", "retired-step"])
            report = check_as_found(definition, store=store)
            self.assertEqual(lines_of(report), [])
            self.assertIn("nothing outside a record cites, ACTIVATION#retired-step", report["invalid"][0]["reason"])
            record_names(definition, write=True, store=store)
            basis = json.loads(names_path(definition).read_text())["basis"]
            self.assertEqual(basis["ACTIVATION"], ["admission", "admission-and-activation"])


class EveryHeadingOfTheStandards(unittest.TestCase):
    """The owner's independent review of rc.10, finding 1: a plain citation is resolved against
    the headings its member really holds, longest first, the heading's own punctuation included,
    never by a pattern that guesses where a heading ends. Every heading of every standard the
    payload ships, cited as written, binds that heading, and `--cited` lists it there."""

    def project(self, root: Path) -> tuple[Path, Path, list[tuple[str, int, str, str]]]:
        definition = product(root)
        with_tenant(definition, implementation=["./build_tenants/main/src/#code", "./build_tenants/main/payload/"])
        standards = root / "build_tenants/main/payload/standards"
        expected: list[tuple[str, int, str, str]] = []
        lines = ["# Citations", ""]
        for page in sorted((SOURCE / "standards").glob("*.md")):
            text = page.read_text(encoding="utf-8")
            write(standards / page.name, text)
            seen: dict[str, int] = {}
            for _, title in reference_binding._headings(page_model.of(text)):
                base = reference_binding._anchor_slug(title)
                seen[base] = seen.get(base, 0) + 1
                lines.append(f"See {page.stem}, {title}.")
                expected.append((page.stem, len(lines), title, base))
        page = write(root / "specification/requirements/CITES.md", "\n".join(lines) + "\n")
        repeated = {(member, base) for member, _, _, base in expected
                    if sum(1 for other, _, _, b in expected if (other, b) == (member, base)) > 1}
        return definition, page, [item for item in expected if (item[0], item[3]) not in repeated]

    def test_every_heading_cited_as_written_binds_that_heading(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            definition, page, expected = self.project(Path(temporary))
            self.assertGreater(len(expected), 700)
            report = check_references(definition)
            self.assertEqual([item for item in report["breaches"] if item["path"].endswith("CITES.md")], [])
            bound = reference_binding.definition_surfaces(definition)
            pages = reference_binding._read_pages(bound)
            member = reference_binding._members(pages.labels, None, bound.root, bound)
            targets = reference_binding._Targets()
            citations, _ = reference_binding._citations(bound, pages, page.resolve(), None, member, targets)
            found = {(citation.target.stem, citation.line): targets.bound(citation) for citation in citations}
            self.assertEqual({(stem, line): base for stem, line, _, base in expected},
                             {key: found.get(key) for stem, line, _, _ in expected for key in [(stem, line)]})

    def test_a_heading_with_a_colon_or_a_parenthesis_is_listed_by_cited(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            definition, _, expected = self.project(Path(temporary))
            marked = [item for item in expected if re.search(r"[:(]", item[2])]
            self.assertEqual(len(marked), 25)
            for stem, line, title, _ in marked + [item for item in expected if item[2] in {
                    "QA cadence and repair rechecks", "WHAT, HOW and work carriers", "UX", "Procedures"}]:
                with self.subTest(f"{stem}, {title}"):
                    code, output = run_main("check-references", "--definition", str(definition),
                                            "--cited", f"{stem}#{title}")
                    self.assertEqual(code, 0, output)
                    self.assertIn(f"specification/requirements/CITES.md:{line}: plain: {stem}, {title}\n", output)

    def test_text_after_a_member_that_opens_with_no_small_letter_binds_a_heading_or_cites_nothing(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            with_tenant(definition, implementation=["./build_tenants/main/src/#code", "./build_tenants/main/payload/"])
            write(root / "build_tenants/main/payload/standards/SPEC_METHOD.md",
                  "# Spec Method\n\n## Foundation to law: change management and ambiguity\n\n"
                  "## Foundation to law: chain, outcome and build-tenant binding\n\n## QA cadence\n\n## Procedures\n")
            write(root / "specification/requirements/CITES.md", (
                "# Cites\n\n"
                "See SPEC_METHOD, Foundation to law: change management and ambiguity.\n"  # 3
                "See SPEC_METHOD, QA cadence, and JSON, Markdown and text.\n"  # 4
                "See SPEC_METHOD, P3 and P5; SPEC_METHOD, Procedures Before Work.\n"  # 5
                "See SPEC_METHOD, Foundation to law for its premises.\n"  # 6
            ))
            report = check_references(definition)
            dead = [(item["line"], item["text"]) for item in report["breaches"] if item["path"].endswith("CITES.md")]
            self.assertEqual(dead, [(5, "SPEC_METHOD, Procedures Before Work"), (6, "SPEC_METHOD, Foundation to law for its premises")])
            listing = cited_by(definition, "SPEC_METHOD#Foundation to law: change management and ambiguity")
            self.assertEqual([item["line"] for item in listing["citations"]], [3])
            listing = cited_by(definition, "SPEC_METHOD#Foundation to law: chain, outcome and build-tenant binding")
            self.assertEqual(listing["citations"], [])
            listing = cited_by(definition, "SPEC_METHOD#QA cadence")
            self.assertEqual([(item["line"], item["text"]) for item in listing["citations"]], [(4, "SPEC_METHOD, QA cadence")])


class InvisibleTargets(unittest.TestCase):
    """The independent review's finding: a target declared inside a fenced block, a code span
    or an HTML comment declares nothing. A link whose only target is such a heading, anchor,
    alias or id is a dead citation, and a row declared only in an example is no row."""

    STOCK = (
        "# Stock\n\n"  # 1
        "## Shelves\n\n"  # 3
        "<!--\n## Hidden shelf\n-->\n\n"  # 5-7
        "```markdown\n## Fenced shelf\n<a id=\"fenced-anchor\"></a>\n\n## Renamed shelf\n<a id=\"old-shelf\"></a>\n"
        "| Id | Item |\n|---|---|\n| SH-002 | Jar |\n```\n\n"  # 9-18
        "Write `<a id=\"spanned-anchor\"></a>` to keep a name.\n\n"  # 20
        "| Id | Item |\n|---|---|\n| SH-001 | Tin |\n\n"  # 22-24
        "- `SH-003`: a jar, its id written in code.\n"  # 26
    )
    CITERS = (
        "# Shopping\n\n"
        "See [hidden](stock.md#hidden-shelf).\n"  # 3
        "See [fenced](stock.md#fenced-shelf).\n"  # 4
        "See [anchor](stock.md#fenced-anchor).\n"  # 5
        "See [alias](stock.md#old-shelf).\n"  # 6
        "See [span](stock.md#spanned-anchor).\n"  # 7
        "See SH-002 and SH-001.\n"  # 8
        "See [shelves](stock.md#shelves).\n"  # 9
        "See SH-003.\n"  # 10
    )

    def test_a_target_inside_a_fence_a_code_span_or_a_comment_declares_nothing(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            requirements = root / "specification/requirements"
            write(requirements / "stock.md", self.STOCK)
            write(requirements / "shopping.md", self.CITERS)
            report = check_references(definition)
            self.assertEqual(report["invalid"], [])
            dead = [(item["line"], item["text"]) for item in report["breaches"]
                    if item["path"].endswith("shopping.md") and item["kind"] == "dead-citation"]
            self.assertEqual(dead, [
                (3, "stock.md#hidden-shelf"), (4, "stock.md#fenced-shelf"), (5, "stock.md#fenced-anchor"),
                (6, "stock.md#old-shelf"), (7, "stock.md#spanned-anchor"), (8, "SH-002"), (10, "SH-003"),
            ])
            # a heading the page does not hold is listed by its dead citations (rc.16, item 2); one that
            # nothing the check reads names is an error
            listing = cited_by(definition, "specification/requirements/stock.md#hidden-shelf")
            self.assertEqual([(item["path"], item["line"]) for item in listing["citations"]],
                             [("specification/requirements/shopping.md", 3)])
            with self.assertRaises(StdoError):
                cited_by(definition, "specification/requirements/stock.md#no-such-shelf")


class CommonMarkCode(unittest.TestCase):
    """The owner's independent review of rc.10, finding 2: code is read by CommonMark's rules,
    by every reader of the check and by --cited alike. A fence closes only on its own character,
    at least as long, with no info string; a tilde fence is a fence; an indented code block, not
    a list item's continuation, is code; an HTML comment over several lines is no text; a code
    span closes on a run of as many backticks as opened it. Each case both ways: a target
    written only inside the code declares nothing, and a real target after it resolves and is
    listed."""

    CASES = {
        "nested-backticks": "````markdown\n```\n## Hidden\n- REQ-HID-001: an example.\n```\n````\n\n## Real\n",
        "backticks-in-tildes": "~~~\n```\n## Hidden\n~~~\n\n## Real\n",
        "tildes-in-backticks": "```\n~~~\n## Hidden\n```\n\n## Real\n",
        "longer-close": "```\n## Hidden\n`````\n\n## Real\n",
        "info-string-is-no-close": "```text\n```text\n## Hidden\n```\n\n## Real\n",
        "indented-code": (
            "Text.\n\n    <a id=\"hidden\"></a>\n    - REQ-HID-001: an example, the table below.\n\n"
            "- An item.\n\n    A line that goes on with it, <a id=\"real\"></a>, under the item.\n"
        ),
        "comment-over-lines": "<!-- a note\n## Hidden\nends here --> and <a id=\"real\"></a> after it.\n",
        "code-span-of-two": "Write `` <a id=\"hidden\"></a> ` `` here, and <a id=\"real\"></a> there.\n",
    }
    CITER = "# Control\n\nSee [hidden](policy.md#hidden) and REQ-HID-001.\nSee [real](policy.md#real) and REQ-HID-002.\n"

    def test_each_kind_of_code_hides_its_targets_and_not_the_targets_after_it(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            requirements = root / "specification/requirements"
            write(requirements / "control.md", self.CITER)
            for name, body in self.CASES.items():
                with self.subTest(name):
                    write(requirements / "policy.md", "# Policy\n\n" + body + "\n- REQ-HID-002: a real one.\n")
                    report = check_references(definition)
                    self.assertEqual(report["invalid"], [])
                    found = [(item["path"].rpartition("/")[2], item["line"], item["kind"], item["text"])
                             for item in report["breaches"]]
                    self.assertEqual(found, [
                        ("control.md", 3, "dead-citation", "policy.md#hidden"),
                        ("control.md", 3, "dead-citation", "REQ-HID-001"),
                    ])
                    listing = cited_by(definition, "specification/requirements/policy.md#real")
                    self.assertEqual([(item["path"], item["line"]) for item in listing["citations"]],
                                     [("specification/requirements/control.md", 4)])
                    # the hidden anchor is no anchor of the page: its citer is listed, dead (rc.16, item 2)
                    listing = cited_by(definition, "specification/requirements/policy.md#hidden")
                    self.assertEqual([(item["path"], item["line"]) for item in listing["citations"]],
                                     [("specification/requirements/control.md", 3)])
                    with self.assertRaises(StdoError):
                        cited_by(definition, "specification/requirements/policy.md#no-such-anchor")

    def test_a_position_in_code_is_not_reported_and_one_after_it_is(self) -> None:
        text = "# Page\n\n````\n```\nthe table below\n````\nthe table below\n\nText.\n\n    the row above\n"
        found = [(breach.line, breach.text) for breach in scan_page(text)]
        self.assertEqual(found, [(7, "table below")])


class LocatedOutsideSurfaces(unittest.TestCase):
    """The second cold review's finding 8: a page `what.dependencies` locates outside every
    declared surface is read as the binding place it is."""

    def test_a_dependency_page_outside_the_surfaces_is_read(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            document = json.loads(definition.read_text())
            document["what"]["dependencies"] = ["./DEPENDENCIES.md"]
            write(definition, json.dumps(document, indent=2) + "\n")
            write(root / "DEPENDENCIES.md", "# Dependencies\n\nSQLite 3.45 or later, under STDO 1.0.\n")
            report = check_references(definition)
            # the frame basis the fixture locates in PRODUCT.md is another located page
            self.assertEqual(report["places"]["located-binding-place"], ["DEPENDENCIES.md", "specification/PRODUCT.md"])
            # the page is read: the method's line is reported there, a note read from its form
            self.assertEqual(report["breaches"], [])
            self.assertEqual([(item["path"], item["text"]) for item in report["notes"]
                              if item["path"] == "DEPENDENCIES.md"], [("DEPENDENCIES.md", "STDO 1.0")])

    def test_the_template_and_the_guides_show_the_field(self) -> None:
        template = json.loads((SOURCE / "standards/templates/PRODUCT_DEFINITION_TEMPLATE.json").read_text())
        self.assertEqual(template["what"]["dependencies"], [])
        for relative in ("standards/templates/README.md", "plugins/spec/references/GETTING_STARTED.md"):
            self.assertIn("what.dependencies", ShippedPagesKeepTheRule.words(relative), relative)


class SmallMatters(unittest.TestCase):
    """The second cold review's finding 12, the parts this repair takes: the summary says the
    places are a count of files, and `stdo --help` names where the documentation is."""

    def test_the_summary_counts_files_by_place_and_help_names_the_documentation(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            definition = product(Path(temporary))
            code, text = run_main("check-references", "--definition", str(definition))
            summary = next(line for line in text.splitlines() if line.startswith("0 breaches"))
            self.assertIn("; checked files by place: authored ", summary)
            self.assertNotIn("(by place:", summary)
        output = io.StringIO()
        with contextlib.redirect_stdout(output), self.assertRaises(SystemExit):
            main(["--help"])
        self.assertIn("standards/README.md", output.getvalue())
        self.assertIn("GETTING_STARTED.md", output.getvalue())


class NamesRecord(unittest.TestCase):
    """The check's history: `stdo record-names` writes, beside the Product Definition, every
    heading anchor, alias and id attribute of the Product's pages and every id they declare.
    A name the record lists that the pages no longer hold is reported at the record, even
    where no citation shows it, and a plain citation that carries it binds it rather than a
    shorter heading. Writing again keeps it; only an alias or an explicit drop, refused while a
    citer remains, removes the report. A predicate needs the record current."""

    STOCK = (
        "# Stock\n\n## Change record\n\nEach change is recorded.\n\n"
        "## Change record owner\n\nThe owner signs it.\n\n"
        "| Id | Rule |\n|----|------|\n| AK-1 | A lot carries a date. |\n| AK-2 | A lot carries a place. |\n"
    )
    CITERS = (
        "# Shopping\n\n"
        "The owner is named in the Change record owner section of the stock page.\n"  # 3: not a form the check reads
        "A lot follows AK-2.\n"  # 4
    )

    def project(self, root: Path) -> Path:
        definition = product(root)
        record_adoption(definition)
        write(root / "specification/requirements/STOCK.md", self.STOCK)
        write(root / "specification/requirements/SHOPPING.md", self.CITERS)
        return definition

    def test_a_predicate_needs_its_record_written_and_current(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            report = check_as_found(definition)
            self.assertEqual([item["path"] for item in report["invalid"]], ["stdo_default.names.json"])
            self.assertIn("stdo record-names --definition stdo_default.json --write", report["invalid"][0]["reason"])
            dry = record_names(definition)
            self.assertFalse(dry["written"])
            self.assertIn("specification/requirements/STOCK.md#change-record-owner", dry["added"])
            self.assertFalse(names_path(definition).exists())
            self.assertTrue(record_names(definition, write=True)["written"])
            self.assertTrue(check_as_found(definition)["valid"])
            self.assertTrue(record_names(definition)["current"])
            # a heading added is a name not yet recorded: the record is not current until written
            page = root / "specification/requirements/STOCK.md"
            page.write_text(page.read_text() + "\n## Lot dates\n\nDates.\n")
            report = check_as_found(definition)
            self.assertIn("not current: 1 names the pages hold are not recorded, such as "
                          "specification/requirements/STOCK.md#lot-dates", report["invalid"][0]["reason"])
            record_names(definition, write=True)
            self.assertTrue(check_as_found(definition)["valid"])

    def test_a_generated_region_names_nothing_the_record_keeps(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            write(root / "AGENTS.md", "# Agents\n\nOwned text.\n\n" + SECTION_SIGN_BLOCK.replace("§4 ", ""))
            record_names(definition, write=True)
            self.assertEqual(json.loads(names_path(definition).read_text())["pages"]["AGENTS.md"], ["agents"])
            # the generator renames its heading: nothing to report
            write(root / "AGENTS.md", "# Agents\n\nOwned text.\n\n" + SECTION_SIGN_BLOCK.replace(
                "§4 ", "").replace("## STDO Bootstrap", "## STDO bootstrap block"))
            self.assertTrue(check_as_found(definition)["valid"])

    def test_a_measure_notes_a_missing_record(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            record_adoption(definition, [])
            report = check_as_found(definition)
            self.assertEqual((report["invalid"], report["names_record"]["read"]), ([], False))
            self.assertIn("names: no names record", render_text(report))

    def test_a_rename_without_its_alias_is_reported_though_no_citation_shows_it(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            record_names(definition, write=True)
            page = root / "specification/requirements/STOCK.md"
            page.write_text(page.read_text().replace("## Change record owner\n", "## Ownership of changes\n"))
            report = check_as_found(definition)
            # nothing citing it, the earlier anchor is no breach (rc.22): the record is read as not current, naming
            # it, the write, and the line written back, which keeps it
            self.assertEqual(lines_of(report), [])
            reason = report["invalid"][0]["reason"]
            self.assertIn("specification/requirements/STOCK.md#change-record-owner; `stdo record-names", reason)
            self.assertIn("writing its line back as the page's history holds it keeps it", reason)
            # cited, it is reported at the record, its message giving the alias
            write(root / "specification/requirements/owners.md", "# Owners\n\nSee [the owner](STOCK.md#change-record-owner).\n")
            report = check_as_found(definition)
            found = [item for item in report["breaches"] if item["path"] == "stdo_default.names.json"]
            self.assertEqual([item["text"] for item in found], ["specification/requirements/STOCK.md#change-record-owner"])
            self.assertTrue(found[0]["instead"].startswith(
                'where the heading was renamed, write its earlier anchor as an alias, <a id="change-record-owner"></a>'))
            # writing again keeps the name, so the report stays, at the citation and the record, until the alias
            # restores it
            result = record_names(definition, write=True)
            self.assertEqual(result["kept"], ["specification/requirements/STOCK.md#change-record-owner"])
            self.assertEqual(len(lines_of(check_as_found(definition))), 2)
            page.write_text(page.read_text().replace(
                "## Ownership of changes\n", '## Ownership of changes\n<a id="change-record-owner"></a>\n'))
            record_names(definition, write=True)
            self.assertTrue(check_as_found(definition)["valid"])

    def test_the_last_id_of_a_shape_removed_is_reported_with_its_citer(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            record_names(definition, write=True)
            page = root / "specification/requirements/STOCK.md"
            page.write_text(page.read_text().split("| Id |")[0])
            report = check_as_found(definition)
            found = sorted((path, kind, text) for path, _, kind, text in lines_of(report))
            # AK-2, still cited, is held and reported with its citer; AK-1, which nothing cites, is withdrawn at the
            # next write, so the record is read as not current until then (the owner's decision of 6 December)
            self.assertEqual(found, [
                ("specification/requirements/SHOPPING.md", "dead-citation", "AK-2"),
                ("stdo_default.names.json", "dead-citation", "AK-2"),
            ])
            reasons = [item["reason"] for item in report["invalid"] if item["path"] == "stdo_default.names.json"]
            self.assertEqual([reason.split(";")[0].rsplit(", ", 1)[-1] for reason in reasons], ["AK-1"])
            # a drop is refused while a citer remains, and takes the name once none does
            refused = record_names(definition, write=True, drop=["AK-1", "AK-2"])
            self.assertEqual((refused["written"], [item.split(":")[0] for item in refused["refused"]]), (False, ["AK-2"]))
            self.assertIn("specification/requirements/SHOPPING.md:4", refused["refused"][0])
            write(root / "specification/requirements/SHOPPING.md", self.CITERS.replace("A lot follows AK-2.\n", ""))
            self.assertEqual(record_names(definition, write=True, drop=["AK-1", "AK-2"])["dropped"], ["AK-1", "AK-2"])
            self.assertTrue(check_as_found(definition)["valid"])

    def test_a_drop_is_refused_where_the_citers_cannot_all_be_listed(self) -> None:
        """A page the check cannot read may cite the name: the drop fails closed."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            record_names(definition, write=True)
            page = root / "specification/requirements/STOCK.md"
            page.write_text(page.read_text().split("| Id |")[0])
            write(root / "specification/requirements/SHOPPING.md", self.CITERS.replace("A lot follows AK-2.\n", ""))
            (root / "specification/requirements/LEGACY.md").write_bytes(b"# Legacy\n\nAK-1 \xff\n")
            before = names_path(definition).read_bytes()
            result = record_names(definition, write=True, drop=["AK-1"])
            self.assertEqual((result["written"], result["dropped"]), (False, []))
            self.assertIn("AK-1: its citers cannot all be listed: specification/requirements/LEGACY.md", result["refused"][0])
            self.assertEqual(names_path(definition).read_bytes(), before)

    def test_a_plain_citation_of_a_removed_longer_heading_does_not_rebind(self) -> None:
        """In the method's own source project a plain citation names the source tree's standard;
        the shorter heading its words open with does not take it over."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            with_tenant(definition, implementation=["./build_tenants/main/src/#code", "./build_tenants/main/payload/"])
            write(root / "build_tenants/main/payload/standards/SPEC_METHOD.md",
                  "# SPEC_METHOD\n\n## Change record\n\nA.\n\n## Change record owner\n\nB.\n")
            write(root / "specification/requirements/README.md", "# Requirements\n\nSee SPEC_METHOD, Change record owner.\n")
            record_names(definition, write=True)
            self.assertEqual(lines_of(check_as_found(definition)), [])
            standard = root / "build_tenants/main/payload/standards/SPEC_METHOD.md"
            standard.write_text(standard.read_text().replace("## Change record owner\n", "## Signing\n"))
            found = sorted((path, kind, text) for path, _, kind, text in lines_of(check_as_found(definition)))
            self.assertEqual(found, [
                ("specification/requirements/README.md", "dead-citation", "SPEC_METHOD, Change record owner"),
                ("stdo_default.names.json", "dead-citation",
                 "build_tenants/main/payload/standards/SPEC_METHOD.md#change-record-owner"),
            ])
            listing = cited_by(definition, "build_tenants/main/payload/standards/SPEC_METHOD.md#change-record-owner")
            self.assertEqual([(item["path"], item["line"]) for item in listing["citations"]],
                             [("specification/requirements/README.md", 3)])

    def test_the_command_from_the_command_line(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            code, text = run_main("record-names", "--definition", str(definition))
            self.assertEqual(code, 0, text)
            self.assertIn("add: specification/requirements/STOCK.md#change-record-owner", text)
            self.assertEqual(text.splitlines()[-1], "dry run: stdo_default.names.json not written; --write writes it")
            code, text = run_main("record-names", "--definition", str(definition), "--write")
            self.assertEqual((code, text.splitlines()[-1].split(":")[0]), (0, "stdo_default.names.json written"))
            record = json.loads(names_path(definition).read_text())
            self.assertEqual((record["kind"], record["definition"]), ("stdo.reference-names", "stdo_default.json"))
            self.assertIn("never by hand", record["generated"])
            code, text = run_main("record-names", "--definition", str(definition), "--write", "--drop", "AK-1")
            self.assertEqual(code, 1, text)
            self.assertIn("refused: AK-1: the names record lists no name of that kind the pages no longer hold", text)
            code, text = run_main_as_found("check-references", "--definition", str(definition))
            self.assertEqual(code, 0, text)
            # a hand-made record is not one the check reads
            names_path(definition).write_text(json.dumps({"kind": "stdo.reference-names"}) + "\n")
            code, text = run_main_as_found("check-references", "--definition", str(definition))
            self.assertEqual(code, 2, text)
            self.assertIn("not a names record that stdo record-names writes", text)
            output = io.StringIO()
            with contextlib.redirect_stdout(output), self.assertRaises(SystemExit):
                main(["--help"])
            self.assertIn("record-names", output.getvalue())

    def test_a_session_that_forgets_the_record_is_told_the_one_command(self) -> None:
        """REPAIR11 R-B1: a heading added and the record not written: the check's text names
        the one command to run, and running it is all the repair."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            record_names(definition, write=True)
            page = root / "specification/requirements/STOCK.md"
            page.write_text(page.read_text() + "\n## Lot dates\n\nDates.\n")
            code, text = run_main_as_found("check-references", "--definition", str(definition))
            self.assertEqual(code, 2, text)
            command = f"`stdo record-names --definition {definition.name} --write`"
            self.assertEqual(len([line for line in text.splitlines() if command in line]), 1, text)
            self.assertEqual(run_main_as_found("record-names", "--definition", str(definition), "--write")[0], 0)
            self.assertEqual(run_main_as_found("check-references", "--definition", str(definition))[0], 0)

    def test_a_merge_of_two_rewritten_records_is_repaired_by_the_command(self) -> None:
        """REPAIR11 R-B1: two branches each edit pages and rewrite the record; their merge,
        conflicted or not, is repaired by running the command again, never by hand. A name one
        branch removed without its alias, which nothing cites, leaves the record (rc.22): by that
        branch's own write where the merge takes its side, or, where a conflict keeps it, by the
        write after the repair, the check reading the repaired record as not current until then."""
        for second in ("## Lot dates\n\nDates.\n", None):
            with self.subTest(conflict=second is not None), tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary)
                definition = self.project(root)
                record_names(definition, write=True)
                run_git(root, "init", "-q")
                run_git(root, "config", "user.name", "Test")
                run_git(root, "config", "user.email", "test@example.invalid")
                run_git(root, "add", "-A")
                run_git(root, "commit", "-qm", "base")
                run_git(root, "checkout", "-qb", "other")
                page = root / "specification/requirements/STOCK.md"
                if second is not None:
                    # a heading added beside the name the first branch renames: both rewrite one list
                    page.write_text(page.read_text() + "\n" + second)
                else:
                    # an id added: each branch rewrites a different list of the record
                    page.write_text(page.read_text() + "| AK-3 | A lot carries a weight. |\n")
                record_names(definition, write=True)
                run_git(root, "commit", "-qam", "other")
                run_git(root, "checkout", "-q", "-")
                page.write_text(page.read_text().replace("## Change record owner\n", "## Ownership of changes\n"))
                record_names(definition, write=True)
                run_git(root, "commit", "-qam", "renamed without its alias")
                merged = subprocess.run(["git", "merge", "-q", "other"], cwd=root, capture_output=True, text=True)
                record = names_path(definition).read_text()
                self.assertEqual("<<<<<<<" in record, second is not None, (merged.stdout, record))
                self.assertNotIn("<<<<<<<", page.read_text())
                # the merged record is not current; the check says so and names the command
                if second is not None:
                    report = check_as_found(definition)
                    self.assertEqual([item["path"] for item in report["invalid"]], ["stdo_default.names.json"])
                    self.assertIn("stdo record-names --definition stdo_default.json --write",
                                  report["invalid"][0]["reason"])
                result = record_names(definition, write=True)
                self.assertTrue(result["written"] or result["current"], result)
                held = json.loads(names_path(definition).read_text())
                stock = held["pages"]["specification/requirements/STOCK.md"]
                self.assertIn("ownership-of-changes", stock)
                if second is not None:
                    self.assertIn("lot-dates", stock)
                    # the conflict kept the name the renaming branch dropped; nothing cites it, so the check reads
                    # the repaired record as not current, and the next write drops it
                    self.assertIn("change-record-owner", stock)
                    report = check_as_found(definition)
                    self.assertEqual(lines_of(report), [])
                    self.assertIn("STOCK.md#change-record-owner", report["invalid"][0]["reason"])
                    record_names(definition, write=True)
                    stock = json.loads(names_path(definition).read_text())["pages"]["specification/requirements/STOCK.md"]
                else:
                    self.assertIn("AK-3", held["ids"])
                self.assertNotIn("change-record-owner", stock)
                report = check_as_found(definition)
                self.assertEqual((report["invalid"], lines_of(report)), ([], []))
                # running it again changes nothing
                self.assertTrue(record_names(definition, write=True)["current"])


class ThePayloadAsAProduct(unittest.TestCase):
    """REPAIR11 A11, from the third cold review's self-check: the payload checked as a Product,
    standards as its WHAT and plugins and the release as its common HOW, on the basis of its own
    release. The method's version in its own plugin manifests is the method's own version in
    its own package manifest; the frame manifest carries, in its own text, the mark of the tool
    that writes it. Another Product's manifest naming the basis, a plugin manifest deeper under
    the payload's plugins, and a record without the mark are still reported."""

    def payload(self, root: Path, basis: str) -> Path:
        definition = product(root)
        record_adoption(definition)
        document = json.loads(definition.read_text(encoding="utf-8"))
        document["constitution"]["stdo"]["basis"]["uri"] = f"stdo://releases/v{basis}/"
        document["what"]["specification"] = ["./payload/standards/"]
        document["how"]["common"] = ["./payload/plugins/"]
        write(definition, json.dumps(document, indent=2) + "\n")
        write(root / "payload/standards/SPEC_METHOD.md", "# Spec Method\n\n## Reference binding\n\nThe rule.\n")
        manifest = {"name": "spec", "version": basis, "description": "Skills."}
        for directory in (".claude-plugin", ".codex-plugin"):
            write(root / f"payload/plugins/spec/{directory}/plugin.json", json.dumps(manifest, indent=2) + "\n")
        write(root / "payload/standards/frames/FRAME_INPUTS.json", json.dumps({
            "kind": "reference_frame_declarations",
            "generated": "generated by generate_frames.py, which records each section digest and size",
            "frames": [{"id": "bootstrap", "sha256": "ab" * 32}],
        }, indent=2) + "\n")
        return definition

    def test_the_payload_reports_none_of_its_own_marked_places(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.payload(root, "3.3.0-rc.10")
            report = check_references(definition)
            self.assertEqual((lines_of(report), report["invalid"]), ([], []))
            self.assertIn("payload/standards/frames/FRAME_INPUTS.json", report["places"]["generated-record"])

    def test_the_shipped_payload_reports_nothing_as_common_pages_or_as_a_tenant(self) -> None:
        """The rc.11 cut, item 4: the shipped standards, plugins and release checked as a Product a
        user declares, with the plugins and the release as common HOW pages or as a build tenant's
        implementation: the plugin's licence is the one its manifests declare, and the release
        note declares itself, so neither is read as an authored page."""
        for layout in ("common", "tenant"):
            with self.subTest(layout=layout), tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary)
                definition = product(root)
                record_adoption(definition)
                document = json.loads(definition.read_text(encoding="utf-8"))
                document["constitution"]["stdo"]["selector"] = "stdo://channels/3.3.0"
                document["constitution"]["stdo"]["basis"]["uri"] = "stdo://releases/v3.3.0-rc.10/"
                document["what"]["specification"] = ["./payload/standards/"]
                if layout == "common":
                    document["how"]["common"] = ["./payload/plugins/", "./payload/release/"]
                else:
                    document["how"]["build_tenants"].append({
                        "id": "urn:payload:build-tenant:payload", "root": "./payload/", "design": [],
                        "implementation": ["./payload/plugins/", "./payload/release/"],
                    })
                write(definition, json.dumps(document, indent=2) + "\n")
                for part in ("standards", "plugins", "release"):
                    shutil.copytree(SOURCE / part, root / "payload" / part,
                                    ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))
                report = check_references(definition)
                self.assertEqual((lines_of(report), report["invalid"]), ([], []))
                self.assertIn("payload/plugins/spec/LICENSE", report["places"]["third-party-text"])
                self.assertIn("payload/release/release-note.md", report["places"]["release-record"])

    def test_another_products_manifest_and_an_unmarked_record_are_reported(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.payload(root, "3.3.0-rc.10")
            write(root / "build_tenants/main/src/.claude-plugin/plugin.json",
                  json.dumps({"name": "mine", "version": "3.3.0-rc.10"}, indent=2) + "\n")
            write(root / "payload/plugins/spec/vendor/x/.claude-plugin/plugin.json",
                  json.dumps({"name": "x", "version": "3.3.0-rc.10"}, indent=2) + "\n")
            inputs = root / "payload/standards/frames/FRAME_INPUTS.json"
            document = json.loads(inputs.read_text())
            del document["generated"]
            inputs.write_text(json.dumps(document, indent=2) + "\n")
            found = sorted((path, kind) for path, _, kind, _ in lines_of(check_references(definition)))
            self.assertEqual(found, [
                ("build_tenants/main/src/.claude-plugin/plugin.json", "release-version"),
                ("payload/plugins/spec/vendor/x/.claude-plugin/plugin.json", "release-version"),
                ("payload/standards/frames/FRAME_INPUTS.json", "content-digest"),
            ])


    def test_a_standards_folder_through_a_symlink_holds_no_payload(self) -> None:
        """T-012's third recheck, N1's other stats: a `standards` folder that is a symlink below the root, holding
        SPEC_METHOD, made the surface beside it the method's payload tree and a plugin manifest beside it the
        method's own, each by a stat through the symlink, so the method's version in that manifest was exempt and
        a member citation was taken for one of the payload's standards, through the symlink. Such a folder holds no payload: the report is as where
        no `standards` folder is, but for listing the symlink as not read; a real folder still holds it."""
        def report_of(layout: str) -> dict:
            with tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary) / "product"
                definition = product(root)
                design = root / "build_tenants/main/design"
                write(design / "notes.md", "# Notes\n\nAs SPEC_METHOD, No such section requires.\n")
                write(design / "plugins/p/.claude-plugin/plugin.json",
                      json.dumps({"name": "p", "version": "1.0.0"}, indent=2) + "\n")
                member = "# Spec Method\n\n## Reference binding\n\nThe rule.\n"
                if layout == "symlink":
                    write(Path(temporary) / "elsewhere/SPEC_METHOD.md", member)
                    (design / "standards").symlink_to(Path(temporary) / "elsewhere")
                elif layout == "folder":
                    write(design / "standards/SPEC_METHOD.md", member)
                record_names(definition, write=True)
                return check_references(definition)

        none, linked, folder = report_of("none"), report_of("symlink"), report_of("folder")
        self.assertIn(("build_tenants/main/design/plugins/p/.claude-plugin/plugin.json", "release-version"),
                      [(path, kind) for path, _, kind, _ in lines_of(none)])
        self.assertNotIn(("build_tenants/main/design/plugins/p/.claude-plugin/plugin.json", "release-version"),
                         [(path, kind) for path, _, kind, _ in lines_of(folder)])
        self.assertEqual(linked["not_read"], none["not_read"] + [
            {"path": "build_tenants/main/design/standards", "reason": "symlink"}])
        self.assertEqual((lines_of(linked), linked["invalid"], linked["citations_unresolved"]),
                         (lines_of(none), none["invalid"], none["citations_unresolved"]))


class LabelsUnderAHeading(unittest.TestCase):
    """REPAIR11 A10, from the third cold review's label probe: "ID (x)" looks for the label in
    the section ID's heading opens and in each section under that heading, so a criterion
    under an Acceptance sub-heading is found; the message names where it looked. A label is
    held by the section of the nearest heading above it, of any level."""

    LABELS = (
        "# Labels\n\n**Family**: REQ-LBL-*\n\n## Requirements\n\n"
        "### REQ-LBL-001 Label in a subsection list\n\nText.\n\n#### Acceptance\n\n"
        "- (a) First criterion.\n- (b) Second criterion.\n\n"
        "### REQ-LBL-002 Label in the section's own list\n\nText.\n\n- (a) First criterion.\n- (b) Second criterion.\n\n"
        "### REQ-LBL-004 Label in a subsection paragraph\n\nText.\n\n#### Acceptance\n\n(a) First criterion. (b) Second.\n\n"
        "### REQ-LBL-005 Two lists\n\n- (a) One.\n\n#### Edge cases\n\n- (a) Two.\n\n"
        "## Citations\n\n"
        "- Cites REQ-LBL-001 (b).\n"  # 41
        "- Cites REQ-LBL-002 (b).\n"  # 42
        "- Cites REQ-LBL-004 (b).\n"  # 43
        "- Cites REQ-LBL-002 (c).\n"  # 44: written nowhere under it
        "- Cites REQ-LBL-001 (c).\n"  # 45: written nowhere under it, which has a sub-section
        "- Cites REQ-LBL-005 (a).\n"  # 46: written twice under it
        "- And premise (d) here.\n"  # 47: a lettered citation of its own section
    )

    def test_a_label_under_a_sub_heading_resolves_and_the_message_says_where_it_looked(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            write(root / "specification/requirements/labels.md", self.LABELS)
            report = check_references(definition)
            advice = {item["line"]: item["instead"] for item in report["breaches"]}
            self.assertEqual(sorted(advice), [44, 45, 46, 47], advice)
            self.assertEqual(advice[44], "cite a label the section REQ-LBL-002 opens writes, or the element's own id: "
                             "req-lbl-002-label-in-the-sections-own-list writes no label (c) at an element")
            self.assertEqual(advice[45], "cite a label the section REQ-LBL-001 opens writes, or the element's own id: "
                             "req-lbl-001-label-in-a-subsection-list and the sections under its heading, acceptance, "
                             "write no label (c) at an element")
            self.assertEqual(advice[46], "give each label under REQ-LBL-005's heading its own letter, or cite the "
                             "element's own id: the sections req-lbl-005-two-lists, edge-cases each write (a)")
            self.assertEqual(advice[47], "cite a label the section citations writes, or the element's id: the section "
                             "citations, from its heading to the next heading of any level, holds this citation and "
                             "writes no label (d) at an element")


class Narrowing(unittest.TestCase):
    """REPAIR11 A12: `--cited` honours path narrowing, and narrowing to a located page, a
    binding place the definition locates, checks that page."""

    def test_cited_lists_only_the_citers_under_the_paths(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / "specification/requirements/README.md", "# Requirements\n\nSee [frames](../PRODUCT.md#frames).\n")
            write(root / "build_tenants/main/design/README.md",
                  "# Design\n\nSee [frames](../../../specification/PRODUCT.md#frames).\n")
            whole = cited_by(definition, "specification/PRODUCT.md#frames")
            self.assertEqual(len(whole["citations"]), 3)
            narrowed = cited_by(definition, "specification/PRODUCT.md#frames", paths=[root / "build_tenants"])
            self.assertEqual([item["path"] for item in narrowed["citations"]], ["build_tenants/main/design/README.md"])
            code, text = run_main("check-references", "--definition", str(definition), "--cited",
                                  "specification/PRODUCT.md#frames", str(root / "build_tenants"))
            self.assertEqual(code, 0, text)
            self.assertEqual(text.splitlines()[-1], "1 citations of specification/PRODUCT.md#frames under build_tenants")
            code, text = run_main("check-references", "--definition", str(definition), "--cited",
                                  "specification/PRODUCT.md#frames", str(root / "absent"))
            self.assertEqual(code, 2, text)

    def test_narrowing_to_a_located_page_checks_it(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            report = check_references(definition, [root / "specification/PRODUCT.md"])
            self.assertEqual((report["invalid"], report["places"], exit_status(report)),
                             ([], {"located-binding-place": ["specification/PRODUCT.md"]}, 0))
            write(root / "specification/PRODUCT.md", "# Product\n\n## Frames\n\n## 2. Steps\n")
            report = check_references(definition, [root / "specification/PRODUCT.md"])
            self.assertEqual((lines_of(report), exit_status(report)),
                             ([("specification/PRODUCT.md", 5, "numbered-heading", "## 2. Steps")], 1))


class DefinitionGaps(unittest.TestCase):
    """REPAIR11 A6: a template's placeholder is listed as not read, with its reason; a declared
    page that a mistyped path hides is reported at the names record once the record holds it,
    and listed by record-names before; a basis uri with no fragment cites its file."""

    def test_a_placeholder_is_listed_as_not_read(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            document = json.loads(definition.read_text(encoding="utf-8"))
            document["product"]["bounded_context"] = {
                "id": "urn:stdo:bounded-context:replace-me",
                "definition": "./specification/PRODUCT.md#replace-with-term",
            }
            write(definition, json.dumps(document, indent=2) + "\n")
            write(root / "specification/requirements/README.md",
                  "# Requirements\n\nSee [the term](../PRODUCT.md#replace-with-term) and [the frames](../PRODUCT.md#frames).\n")
            report = check_references(definition)
            self.assertEqual(
                [(item["path"], item["line"], item["text"]) for item in report["citations_unresolved"]],
                [("specification/requirements/README.md", 3, "../PRODUCT.md#replace-with-term"),
                 ("stdo_default.json", 10, "./specification/PRODUCT.md#replace-with-term")],
            )
            self.assertIn("unresolved: stdo_default.json:10: ./specification/PRODUCT.md#replace-with-term: a template's "
                          "placeholder, which names no place until it is replaced, so not read", render_text(report))
            # a urn that a template fills is no citation
            self.assertNotIn("urn:stdo:bounded-context:replace-me", render_text(report))

    def test_a_basis_uri_without_a_fragment_cites_its_file(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates(), BASIS_STANDARDS)
            document = json.loads(definition.read_text(encoding="utf-8"))
            document["constitution"]["entrypoints"] = [
                {"basis": "#/constitution/stdo/basis", "uri": "standards/SPEC_METHOD.md"},
                {"basis": "#/constitution/stdo/basis", "uri": "standards/NO_SUCH.md"},
            ]
            write(definition, json.dumps(document, indent=2) + "\n")
            report = check_references(definition, store=store)
            dead = [(item["text"], item["instead"]) for item in report["breaches"] if item["kind"] == "dead-citation"]
            self.assertEqual(dead, [("standards/NO_SUCH.md", "name a file the basis holds: the basis's "
                                     "standards/NO_SUCH.md, which the field's path names, does not exist")])

    def test_a_mistyped_path_is_listed_when_recording_and_reported_after(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            document = json.loads(definition.read_text(encoding="utf-8"))
            document["what"]["intent"] = "./specification/INTENTZ.md"
            write(definition, json.dumps(document, indent=2) + "\n")
            result = record_names(definition)
            self.assertEqual(result["unwritten"], ["specification/INTENTZ.md"])
            code, text = run_main_as_found("record-names", "--definition", str(definition))
            self.assertIn("declared, not yet written, so no names recorded: specification/INTENTZ.md", text)
            # recorded with the path right, the page a later typo hides is reported
            document["what"]["intent"] = "./specification/INTENT.md"
            write(definition, json.dumps(document, indent=2) + "\n")
            record_names(definition, write=True)
            document["what"]["intent"] = "./specification/INTENTZ.md"
            write(definition, json.dumps(document, indent=2) + "\n")
            report = check_as_found(definition)
            self.assertEqual([(item["path"], item["text"]) for item in report["breaches"]],
                             [("stdo_default.names.json", "specification/INTENT.md")])
            self.assertTrue(report["breaches"][0]["instead"].startswith(
                "where the definition's path to it is mistyped, correct it"))


class Retarget(unittest.TestCase):
    """A move costs one command: `stdo retarget` rewrites every citation the check reads of the
    old place, from the spans the check records as it reads, and lists what it cannot change.
    The check is the oracle: after `--write` it reports no dead citation of the old place, and
    a second run changes nothing."""

    BILLING = (
        "# Billing\n\n## Fee bands\n\nBands.\n\n## Fee bands for visitors\n\n"
        "Visitors; see [safety](safety.md#mooring-safety) and [the intent](../INTENT.md).\n"
    )
    SAFETY = (
        "# Safety\n\n## Mooring safety\n\nSafe.\n\n"
        "Fees follow [billing, Fee bands](billing.md#fee-bands).\n"  # 7
        "All of [billing](billing.md) applies.\n"  # 8
        "[bands]: billing.md#fee-bands\n"  # 9
    )
    DESIGN = (
        "# Design\n\nThe [billing, Fee bands for visitors]"
        "(../../../specification/requirements/billing.md#fee-bands-for-visitors) apply.\n"
    )
    EVIDENCE = "# Review\n\nJudged [billing](../../../../specification/requirements/billing.md).\n"

    def project(self, root: Path) -> Path:
        definition = product(root)
        record_adoption(definition)
        document = json.loads(definition.read_text(encoding="utf-8"))
        document["product"]["bounded_context"] = {
            "id": "urn:stdo:bounded-context:moor",
            "definition": "./specification/requirements/billing.md#fee-bands",
        }
        write(definition, json.dumps(document, indent=2) + "\n")
        requirements = root / "specification/requirements"
        write(requirements / "billing.md", self.BILLING)
        write(requirements / "safety.md", self.SAFETY)
        write(root / "build_tenants/main/design/README.md", self.DESIGN)
        write(root / "build_tenants/main/src/evidence/REVIEW.md", self.EVIDENCE)
        write(root / ".gitattributes", "build_tenants/main/src/evidence/** stdo-evidence\n")
        record_names(definition, write=True)
        self.assertTrue(check_as_found(definition)["valid"])
        return definition

    def dead(self, definition: Path) -> list[tuple[str, int, str]]:
        return [(path, line, text) for path, line, kind, text in lines_of(check_as_found(definition))
                if kind == "dead-citation"]

    def test_a_renamed_page_costs_one_command(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            requirements = root / "specification/requirements"
            (requirements / "billing.md").rename(requirements / "fees.md")
            self.assertEqual(len(self.dead(definition)), 6)
            before = {path: path.read_bytes() for path in root.rglob("*.md")}
            dry = retarget(definition, "specification/requirements/billing.md", "specification/requirements/fees.md")
            self.assertEqual(({path: path.read_bytes() for path in root.rglob("*.md")}, dry["written"]), (before, []))
            self.assertEqual(
                [(item["path"], item["line"], item["to"]) for item in dry["changes"]],
                [
                    ("build_tenants/main/design/README.md", 3,
                     "../../../specification/requirements/fees.md#fee-bands-for-visitors"),
                    ("specification/requirements/safety.md", 7, "fees.md#fee-bands"),
                    ("specification/requirements/safety.md", 8, "fees.md"),
                    ("specification/requirements/safety.md", 9, "fees.md#fee-bands"),
                    ("stdo_default.json", 10, "./specification/requirements/fees.md#fee-bands"),
                ],
            )
            self.assertEqual(dry["changes"][1]["label"], "fees, Fee bands")
            self.assertEqual([item["path"] for item in dry["kept"]], ["build_tenants/main/src/evidence/REVIEW.md"])
            # rc.18: the names record's changes, each listed, the page it became recorded as it stands
            recorded = ["specification/requirements/fees.md"] + [
                f"specification/requirements/fees.md#{name}" for name in ("billing", "fee-bands", "fee-bands-for-visitors")]
            self.assertEqual((dry["not_changed"], dry["names_record"]),
                             ([], {"would_drop": ["specification/requirements/billing.md"], "would_record": recorded,
                                   "refused": []}))
            done = retarget(definition, "specification/requirements/billing.md", "specification/requirements/fees.md",
                            write=True)
            self.assertEqual(len(done["written"]), 3)
            self.assertEqual(done["names_record"], {"dropped": ["specification/requirements/billing.md"],
                                                    "recorded": recorded, "refused": []})
            self.assertIn("Fees follow [fees, Fee bands](fees.md#fee-bands).",
                          (requirements / "safety.md").read_text())
            # the record keeps the history it cites; the check reads it as such
            self.assertIn("billing.md", (root / "build_tenants/main/src/evidence/REVIEW.md").read_text())
            report = check_as_found(definition)
            self.assertEqual((report["valid"], report["invalid"]), (True, []))
            again = retarget(definition, "specification/requirements/billing.md", "specification/requirements/fees.md")
            self.assertEqual((again["changes"], again["not_changed"]), ([], []))

    def test_what_it_cannot_change_it_lists_and_exits_one(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            requirements = root / "specification/requirements"
            write(requirements / "safety.md", self.SAFETY + "In prose, see billing.md for the bands.\n"
                  "In code, `[x](billing.md#fee-bands)`.\n")
            record_names(definition, write=True)
            (requirements / "billing.md").rename(requirements / "fees.md")
            code, text = run_main_as_found("retarget", "--definition", str(definition),
                                           "specification/requirements/billing.md", "specification/requirements/fees.md")
            self.assertEqual(code, 1, text)
            # a bare path in prose is a citation the check reads (REPAIR11 A9), a link in code is not
            self.assertIn("change: specification/requirements/safety.md:10: billing.md -> fees.md", text)
            self.assertIn("not changed: specification/requirements/safety.md:11: billing.md#fee-bands: a form the "
                          "check does not read, so not changed; rewrite it by hand where it names the old place", text)
            self.assertEqual(text.splitlines()[-1],
                             "dry run: 6 citations in 3 files not rewritten; --write rewrites them")
            code, text = run_main_as_found("retarget", "--definition", str(definition), "--write",
                                           "specification/requirements/billing.md", "specification/requirements/fees.md")
            self.assertEqual(code, 1, text)
            self.assertEqual(text.splitlines()[-1], "6 citations rewritten in 3 files")
            self.assertIn("In prose, see fees.md for the bands.", (requirements / "safety.md").read_text())
            self.assertIn("names record: kept specification/requirements/billing.md: still named, in a form the check "
                          "does not read, at specification/requirements/safety.md:11", text)
            # the mention it listed is the author's, in code: the names record keeps the page, and the
            # check reports it, naming the mention, until it is rewritten by hand
            [(path, _, name)] = self.dead(definition)
            self.assertEqual((path, name), ("stdo_default.names.json", "specification/requirements/billing.md"))
            [gone] = [item for item in check_as_found(definition)["breaches"] if item["path"] == path]
            self.assertIn("specification/requirements/safety.md:11", gone["instead"])
            text = (requirements / "safety.md").read_text()
            write(requirements / "safety.md", text.replace("`[x](billing.md#fee-bands)`", "`[x](fees.md#fee-bands)`"))
            command = repair_from(gone["instead"], new_page="specification/requirements/fees.md")
            code, text = run_main_as_found(*command[:1], "--definition", str(definition), *command[3:])
            self.assertEqual(code, 0, text)
            self.assertEqual(self.dead(definition), [])

    def test_a_split_page_costs_one_command_without_naming_the_new_page(self) -> None:
        """The third cold review's change 3f: a section moved to a page in another directory;
        each citation goes to the one other page that holds its anchor, and the moved section's
        own links, which named their pages from the old place, are rewritten."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            requirements = root / "specification/requirements"
            write(requirements / "billing.md", self.BILLING.split("## Fee bands for visitors")[0])
            write(requirements / "visitors/visiting.md", "# Visiting\n\n## Fee bands for visitors"
                  + self.BILLING.split("## Fee bands for visitors")[1])
            self.assertEqual(sorted((path, text) for path, _, text in self.dead(definition)), [
                ("build_tenants/main/design/README.md",
                 "../../../specification/requirements/billing.md#fee-bands-for-visitors"),
                ("specification/requirements/visitors/visiting.md", "../INTENT.md"),
                ("specification/requirements/visitors/visiting.md", "safety.md#mooring-safety"),
                ("stdo_default.names.json", "specification/requirements/billing.md#fee-bands-for-visitors"),
            ])
            result = retarget(definition, "specification/requirements/billing.md", write=True)
            self.assertEqual([(item["path"], item["to"]) for item in result["changes"]], [
                ("build_tenants/main/design/README.md",
                 "../../../specification/requirements/visitors/visiting.md#fee-bands-for-visitors"),
                ("specification/requirements/visitors/visiting.md", "../safety.md#mooring-safety"),
                ("specification/requirements/visitors/visiting.md", "../../INTENT.md"),
            ])
            self.assertEqual(result["changes"][0]["label"], "visiting, Fee bands for visitors")
            self.assertEqual((result["not_changed"], self.dead(definition)), ([], []))
            self.assertTrue(check_as_found(definition)["valid"])

    def test_a_moved_heading_and_the_heading_an_id_opens(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            requirements = root / "specification/requirements"
            # a section moved and renamed: named old and new
            write(requirements / "billing.md", self.BILLING.replace("## Fee bands\n\nBands.\n\n", ""))
            write(requirements / "rates.md", "# Rates\n\n## Mooring rates\n\nBands.\n")
            result = retarget(definition, "specification/requirements/billing.md#fee-bands",
                              "specification/requirements/rates.md#mooring-rates", write=True)
            self.assertEqual([(item["path"], item["line"], item["to"]) for item in result["changes"]], [
                ("specification/requirements/safety.md", 7, "rates.md#mooring-rates"),
                ("specification/requirements/safety.md", 9, "rates.md#mooring-rates"),
                ("stdo_default.json", 10, "./specification/requirements/rates.md#mooring-rates"),
            ])
            self.assertEqual(self.dead(definition), [])
            # an id never renamed: the links to the heading it opens follow the heading
            write(requirements / "rates.md", "# Rates\n\n## Mooring rates\n\nBands.\n\n### RATE-001 Day rate\n\nA day.\n")
            write(requirements / "README.md", "# Requirements\n\nSee [the day rate](rates.md#rate-001-day-rate).\n")
            record_names(definition, write=True)
            write(requirements / "rates.md", "# Rates\n\n## Mooring rates\n\nBands.\n")
            write(requirements / "days.md", "# Days\n\n### RATE-001 Rate per day\n\nA day.\n")
            result = retarget(definition, "RATE-001", write=True)
            self.assertEqual([(item["path"], item["to"]) for item in result["changes"]],
                             [("specification/requirements/README.md", "days.md#rate-001-rate-per-day")])
            self.assertEqual(result["names_record"]["dropped"], ["specification/requirements/rates.md#rate-001-day-rate"])
            self.assertEqual(self.dead(definition), [])

    def test_it_refuses_what_it_cannot_do_soundly(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            for arguments, words in [
                # the new place does not exist (the rc.11 cut: the message now says so, and a page that
                # exists off every surface is refused with its own reason, DeclaredPageMoves)
                (("specification/requirements/billing.md", "specification/requirements/fees.md"),
                 "specification/requirements/fees.md does not exist; move the text first"),
                (("specification/requirements/billing.md#fee-bands", "specification/requirements/safety.md"),
                 "both pages or both a page and a heading"),
                (("specification/requirements/billing.md#fee-bands", "specification/requirements/safety.md#tides"),
                 "names no heading, alias or id"),
                (("REQ-MOOR-001", "REQ-MOOR-002"), "an id is never renamed"),
            ]:
                code, text = run_main_as_found("retarget", "--definition", str(definition), *arguments)
                self.assertEqual(code, 2, text)
                self.assertIn(words, text)
            output = io.StringIO()
            with contextlib.redirect_stdout(output), self.assertRaises(SystemExit):
                main(["--help"])
            self.assertIn("retarget", output.getvalue())


class RepairsTheMessagesName(unittest.TestCase):
    """The rc.11 cut's sweep: every repair a check message names, `stdo retarget`, `stdo
    record-names --write` with or without `--drop`, an alias line and the plain form, performed
    as the message writes it on the case it reports; the check is then 0. The repair is read from
    the message, never written by hand in the test."""

    REQUIREMENTS = (
        "# Billing\n\n## Fee bands\n\nBands.\n\n## Mooring rates\n\nRates.\n\n### RATE-001 Day rate\n\nA day.\n"
    )
    SAFETY = (
        "# Safety\n\nFees follow [the bands](billing.md#fee-bands); rates, [rates](billing.md#mooring-rates);\n"
        "all of [billing](billing.md) applies.\n"
    )

    def project(self, root: Path) -> Path:
        definition = product(root)
        record_adoption(definition)
        write(root / "specification/requirements/billing.md", self.REQUIREMENTS)
        write(root / "specification/requirements/safety.md", self.SAFETY)
        record_names(definition, write=True)
        report = check_as_found(definition)
        self.assertEqual((report["valid"], report["invalid"]), (True, []), render_text(report))
        return definition

    def messages(self, definition: Path, **options: object) -> dict[tuple[str, int], str]:
        report = check_as_found(definition, **options)
        found = {(item["path"], item["line"]): item["instead"] for item in report["breaches"]}
        found.update({(item["path"], 0): item["reason"] for item in report["invalid"]})
        return found

    def perform(self, definition: Path, command: list[str], store: Store | None = None) -> str:
        """Run a command a message names, with the definition's path the test holds."""
        arguments = [*command[:1], "--definition", str(definition), *command[3:]]
        if store is not None:
            arguments = ["--store", str(store.root), *arguments]
        code, text = run_main_as_found(*arguments)
        self.assertEqual(code, 0, text)
        return text

    def passes(self, definition: Path, **options: object) -> None:
        report = check_as_found(definition, **options)
        self.assertEqual((report["valid"], report["invalid"]), (True, []), render_text(report))

    def test_retarget_a_moved_page_from_the_links_message_and_from_the_records(self) -> None:
        for source in ("link", "record"):
            with self.subTest(source=source), tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary)
                definition = self.project(root)
                requirements = root / "specification/requirements"
                (requirements / "billing.md").rename(requirements / "fees.md")
                messages = self.messages(definition)
                key = (("specification/requirements/safety.md", 3) if source == "link"
                       else ("stdo_default.names.json", next(line for path, line in messages
                                                             if path == "stdo_default.names.json")))
                self.perform(definition, repair_from(messages[key], new_page="specification/requirements/fees.md"))
                self.passes(definition)

    def test_the_commands_retarget_names_run_as_written(self) -> None:
        """The rc.12 rehearsal: the commands `stdo retarget` names in its own reasons and errors
        lacked the `--definition` the command requires, so none ran as written. Each now names the
        definition and quotes a path a shell would split."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            requirements = root / "specification/requirements"
            (requirements / "billing.md").rename(requirements / "fee rules.md")
            result = retarget(definition, "specification/requirements/billing.md")
            [reason] = [item["reason"] for item in result["not_changed"]]
            self.assertIn("`stdo retarget --definition stdo_default.json specification/requirements/billing.md "
                          "<new page> --write`", reason)
            self.perform(definition, repair_from(reason, new_page="specification/requirements/fee rules.md"))
            keep_names_current(definition)
            self.passes(definition)
            # a page the names record does not list: since recheck-2 R5 no command, the check's correction by hand
            write(requirements / "probe.md", "# Probe\n\nSee [ponds](../ponds.md#pond-water).\n")
            keep_names_current(definition)
            [reason] = [item["reason"] for item in retarget(definition, "specification/ponds.md")["not_changed"]]
            self.assertEqual(reason, "correct the path to the page meant, or remove the citation: specification/ponds.md, "
                             "which the link's path names, does not exist and the names record does not list it, so no "
                             "move of it is known")
            # an id given a new place
            code, text = run_main_as_found("retarget", "--definition", str(definition), "REQ-MOOR-001", "REQ-MOOR-002")
            self.assertEqual(code, 2, text)
            self.assertIn("`stdo retarget --definition stdo_default.json REQ-MOOR-001`", text)

    def test_a_move_into_a_path_with_a_space_by_the_command_the_message_writes(self) -> None:
        """The rc.12 rehearsal's defect: a command a message writes names a path with a space as one
        shell word, so the command runs as the message writes it, with no word for the author to add."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            requirements = root / "specification/requirements"
            (requirements / "fee rules").mkdir()
            (requirements / "billing.md").rename(requirements / "fee rules/billing.md")
            messages = self.messages(definition)
            advice = messages[("specification/requirements/safety.md", 3)]
            self.assertIn("'specification/requirements/fee rules/billing.md' --write`", advice)
            self.perform(definition, repair_from(advice))
            self.passes(definition)

    def test_a_page_split_among_pages_by_the_messages_in_turn(self) -> None:
        """Each heading of the gone page now in another page: a heading link's message names no
        new page, so its retarget sends each heading to the page that holds it and lists the link
        to the page alone, whose message asks the author which page it became."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            requirements = root / "specification/requirements"
            (requirements / "billing.md").unlink()
            write(requirements / "fees.md", "# Fees\n\n## Fee bands\n\nBands.\n")
            write(requirements / "rates.md", "# Rates\n\n## Mooring rates\n\nRates.\n\n### RATE-001 Day rate\n\nA day.\n")
            messages = self.messages(definition)
            first = messages[("specification/requirements/safety.md", 3)]
            self.assertNotIn("fees.md --write", first)
            self.assertNotIn("rates.md --write", first)
            command = repair_from(first)
            code, text = run_main_as_found(*command[:1], "--definition", str(definition), *command[3:])
            self.assertEqual(code, 1, text)
            self.assertIn("billing.md#mooring-rates -> rates.md#mooring-rates", text)
            self.assertIn("billing.md#fee-bands -> fees.md#fee-bands", text)
            self.assertIn("not changed: specification/requirements/safety.md:4", text)
            messages = self.messages(definition)
            self.perform(definition, repair_from(messages[("specification/requirements/safety.md", 4)],
                                                 new_page="specification/requirements/fees.md"))
            self.passes(definition)

    def test_retarget_a_section_moved_from_the_links_message_and_from_the_records(self) -> None:
        for source in ("link", "record"):
            with self.subTest(source=source), tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary)
                definition = self.project(root)
                requirements = root / "specification/requirements"
                write(requirements / "billing.md", self.REQUIREMENTS.split("## Mooring rates")[0])
                write(requirements / "rates.md", "# Rates\n\n## Mooring rates" + self.REQUIREMENTS.split("## Mooring rates")[1])
                messages = self.messages(definition)
                if source == "link":
                    advice = [messages[("specification/requirements/safety.md", 3)]]
                    self.assertIn("rates.md#mooring-rates", advice[0])
                else:
                    # the cited name that moved with the section, its heading; the id's heading under it, which
                    # nothing cites, leaves the record at the next write (rc.22), the record read as not current
                    advice = [text for (path, line), text in sorted(messages.items())
                              if path == "stdo_default.names.json" and line]
                    self.assertEqual(len(advice), 1, messages)
                    self.assertIn("billing.md#rate-001-day-rate", messages[("stdo_default.names.json", 0)])
                    advice.append(messages[("stdo_default.names.json", 0)])
                for text in advice:
                    self.perform(definition, repair_from(text))
                self.passes(definition)

    def test_an_alias_from_the_links_message_and_from_the_records(self) -> None:
        for source in ("link", "record"):
            with self.subTest(source=source), tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary)
                definition = self.project(root)
                page = root / "specification/requirements/billing.md"
                write(page, self.REQUIREMENTS.replace("## Fee bands\n", "## Fee scales\n"))
                messages = self.messages(definition)
                advice = (messages[("specification/requirements/safety.md", 3)] if source == "link" else next(
                    text for (path, _), text in messages.items()
                    if path == "stdo_default.names.json" and "fee-bands" in text))
                alias = re.search(r'(<a id="[^"]+"></a>), on the line directly after it in (\S+\.md)', advice)
                self.assertIsNotNone(alias, advice)
                self.assertTrue(page.as_posix().endswith(alias[2]), advice)
                write(page, page.read_text().replace("## Fee scales\n", f"## Fee scales\n{alias[1]}\n"))
                keep_names_current(definition)
                self.passes(definition)

    def test_record_names_from_the_reports_reason(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            write(root / "specification/requirements/billing.md", self.REQUIREMENTS + "\n## Winter rates\n\nW.\n")
            reason = self.messages(definition)[("stdo_default.names.json", 0)]
            self.perform(definition, repair_from(reason))
            self.passes(definition)

    def test_drop_a_page_a_heading_and_an_id_removed_on_purpose(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            requirements = root / "specification/requirements"
            # removed on purpose, and the citers repaired as `--cited` lists them
            (requirements / "billing.md").unlink()
            write(requirements / "safety.md", "# Safety\n\nFees and rates follow the harbour's tariff.\n")
            messages = self.messages(definition)
            records = [text for (path, _), text in messages.items() if path == "stdo_default.names.json"]
            # the page, whose names go with it, and the record read as not current for the id it declared, which
            # nothing cites and the next write withdraws (the owner's decision of 6 December)
            self.assertEqual(len(records), 2, messages)
            for advice in records:
                self.perform(definition, repair_from(advice.split("where it was removed on purpose")[1]
                                                     if "where it was removed on purpose" in advice else advice))
            self.passes(definition)
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            requirements = root / "specification/requirements"
            write(requirements / "billing.md", "# Billing\n\n## Fee bands\n\nBands.\n")
            write(requirements / "safety.md", "# Safety\n\nFees follow [the bands](billing.md#fee-bands).\n")
            messages = self.messages(definition)
            records = sorted(text for (path, _), text in messages.items() if path == "stdo_default.names.json")
            # the cited heading is kept; the record is read as not current for the id and the two headings nothing
            # cites, which the next write withdraws and drops (rc.22)
            self.assertEqual(len(records), 1, messages)
            self.assertIn("it holds 1 id that no page whose names it keeps declares and nothing outside a record "
                          "cites, RATE-001, and it holds 2 names", records[0])
            for advice in records:
                self.perform(definition, repair_from(advice.split("where it was removed on purpose")[1]
                                                     if "where it was removed on purpose" in advice else advice))
            self.passes(definition)

    def test_record_names_for_a_forgotten_and_an_unreadable_record(self) -> None:
        for case in ("forgotten", "unreadable"):
            with self.subTest(case=case), tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary)
                definition = self.project(root)
                record = root / "stdo_default.names.json"
                if case == "forgotten":
                    record.unlink()
                else:
                    write(record, record.read_text().replace('"kind"', '"kinds"', 1))
                reason = self.messages(definition)[("stdo_default.names.json", 0)]
                if case == "unreadable":
                    # rc.20's review: the one command it names is the rebuild that says what it forgets, after the
                    # restore from version control
                    self.assertIn("git restore --source=<commit> -- stdo_default.names.json", reason)
                    self.assertEqual(re.findall(r"`(stdo [^`]*)`", reason),
                                     ["stdo record-names --definition stdo_default.json --write --rebuild-without-withdrawn"])
                self.perform(definition, repair_from(reason))
                self.passes(definition)

    def test_a_same_page_link_and_a_paragraph_id_as_the_message_writes_them(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            page = root / "specification/requirements/billing.md"
            write(page, self.REQUIREMENTS + "\n## Notes\n\nNotice periods: a month.\n\nAs Fee bands above say, and as "
                  "Notice periods below say.\n")
            report = check_as_found(definition)
            # a heading's or lead-in's words with a direction are read from prose: notes, whose
            # message names the same-page link to write where the words cite a place
            found = [item for item in report["notes"] if item["path"] == "specification/requirements/billing.md"]
            self.assertEqual(len(found), 2, render_text(report))
            text = page.read_text()
            for item in found:
                link = re.search(r"(\[[^\]]+\]\(#[^)]+\))", item["instead"])
                self.assertIsNotNone(link, item["instead"])
                text = text.replace(item["text"], link[1], 1)
                opening = re.search(r'give the paragraph that opens with (.+?) an id, `(<a id="[^"]+"></a>)` at its opening',
                                    item["instead"])
                if opening:
                    text = text.replace(f"\n{opening[1]}", f"\n{opening[2]}{opening[1]}", 1)
            write(page, text)
            keep_names_current(definition)
            self.passes(definition)

    def test_sync_from_the_reports_reason(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, _ = new_project(Path(temporary), lawful_templates(), BASIS_STANDARDS)
            record_adoption(definition)
            empty = Store(Path(temporary) / "another-store")
            report = check_references(definition, store=empty)
            reason = next(item["reason"] for item in report["invalid"] if item["path"] == "stdo_default.json")
            command = re.search(r"`stdo (sync [^`]+)`", reason)
            self.assertIsNotNone(command, reason)
            arguments = command[1].split()
            arguments[arguments.index("--definition") + 1] = str(definition)
            code, text = run_main_as_found("--store", str(empty.root), *arguments)
            self.assertEqual(code, 0, text)
            self.passes(definition, store=empty)

    def test_the_plain_form_as_the_message_writes_it(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates(), BASIS_STANDARDS)
            page = project / "specification/requirements/README.md"
            original = page.read_text()
            for written in ("SPEC_METHOD, reference binding", "spec_method, Reference binding"):
                with self.subTest(written=written):
                    write(page, original + f"\nAs {written} says.\n")
                    report = check_references(definition, store=store)
                    advice = [item["instead"] for item in report["breaches"] if item["kind"] == "dead-citation"]
                    self.assertEqual(len(advice), 1, render_text(report))
                    form = re.search(r"([A-Z][A-Z0-9_]*, [A-Z][^:]*?): the plain form", advice[0])
                    self.assertIsNotNone(form, advice[0])
                    write(page, original + f"\nAs {form[1]} says.\n")
                    self.passes(definition, store=store)


    # The fourth cold review's repairs; FourthColdReview performs the others its messages name:
    # the first namesake's alias, a list item's declaring form, a page never read named by
    # `stdo retarget` with its new page, and the drop of a numbered name the record lists.

    def test_a_link_that_renders_as_text_in_the_angle_form_the_message_writes(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            write(root / "specification/requirements/fee rules.md", "# Fee rules\n\n## Night fees\n\nNight.\n")
            page = root / "specification/requirements/safety.md"
            write(page, self.SAFETY + "Nights follow [the night fees](fee rules.md#night-fees).\n")
            keep_names_current(definition)
            advice = self.messages(definition)[("specification/requirements/safety.md", 5)]
            link = re.search(r"(\[[^\]]+\]\(<[^>]+>\))", advice)
            self.assertIsNotNone(link, advice)
            write(page, page.read_text().replace("[the night fees](fee rules.md#night-fees)", link[1]))
            self.passes(definition)

    def test_a_numbered_anchor_by_the_present_anchor_the_message_names(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            page = root / "specification/requirements/safety.md"
            write(page, self.SAFETY + "Bands follow [the bands](billing.md#2-fee-bands).\n")
            advice = [text for (path, line), text in self.messages(definition).items()
                      if path == "specification/requirements/safety.md" and "present anchor" in text]
            self.assertEqual(len(advice), 1)
            present = re.match(r"cite the heading by its present anchor, (#\S+), which", advice[0])
            self.assertIsNotNone(present, advice[0])
            write(page, page.read_text().replace("#2-fee-bands", present[1]))
            self.passes(definition)

    def test_a_numbered_alias_removed_as_the_message_says(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            page = root / "specification/requirements/billing.md"
            write(page, self.REQUIREMENTS.replace("## Fee bands\n", '## Fee bands\n<a id="2-fee-bands"></a>\n'))
            report = check_as_found(definition)
            found = [item for item in report["breaches"] if item["path"] == "specification/requirements/billing.md"]
            self.assertEqual(len(found), 1, render_text(report))
            self.assertTrue(found[0]["instead"].startswith("remove this alias"), found[0]["instead"])
            write(page, page.read_text().replace(found[0]["text"] + "\n", ""))
            keep_names_current(definition)
            self.passes(definition)

    def test_a_lost_id_declaration_restored_as_the_message_says(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            page = root / "specification/requirements/billing.md"
            original = page.read_text()
            # cited, the id is held and the record's message says to restore its declaration
            safety = root / "specification/requirements/safety.md"
            write(safety, self.SAFETY + "\nA day follows RATE-001.\n")
            write(page, original.replace("### RATE-001 Day rate\n\nA day.\n", ""))
            advice = next(text for (path, _), text in self.messages(definition).items()
                          if path == "stdo_default.names.json" and "RATE-001" in text and "restore" in text)
            self.assertTrue(advice.startswith("where its declaration was deleted by mistake, restore that line as the "
                                              "page's history holds it, at the element it declared"), advice)
            self.assertNotIn("again at its element", advice)
            write(page, original)  # the line as the page's history holds it
            self.passes(definition)
            # nothing citing it, the record is read as not current, naming the id the next write would withdraw
            # (the owner's decision of 6 December); the line restored before any write, the check passes
            write(safety, self.SAFETY)
            write(page, original.replace("### RATE-001 Day rate\n\nA day.\n", ""))
            self.assertIn("RATE-001, and it holds 1 name its page no longer holds and nothing outside a record cites, "
                          "specification/requirements/billing.md#rate-001-day-rate; `stdo record-names",
                          self.messages(definition)[("stdo_default.names.json", 0)])
            write(page, original)
            self.passes(definition)

    def test_a_member_section_number_by_the_heading_the_message_gives(self) -> None:
        standards = dict(EarlierHeadingMap.STANDARDS)
        standards["../../plugins/spec/references/HEADING_MAP.md"] = EarlierHeadingMap.MAP.encode()
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates(), standards)
            page = project / "specification/requirements/README.md"
            original = page.read_text()
            write(page, original + "\nRecords follow SPEC_METHOD, 9. Evidence, and the step ACTIVATION 1.\n")
            report = check_references(definition, store=store)
            found = [item for item in report["notes"] if item["path"] == "specification/requirements/README.md"]
            self.assertEqual(sorted(item["text"] for item in found), ["ACTIVATION 1", "SPEC_METHOD, 9"])
            text = page.read_text()
            for item in found:
                form = re.search(r"cite the section by its heading: ([A-Z][A-Z0-9_]*, [A-Z][\w ]*?)(?:,|$)",
                                 item["instead"])
                self.assertIsNotNone(form, item["instead"])
                written = "SPEC_METHOD, 9. Evidence" if item["text"].startswith("SPEC_METHOD") else item["text"]
                text = text.replace(written, form[1])
            write(page, text)
            keep_names_current(definition, store=store)
            self.passes(definition, store=store)
            # the repair the message names leaves no note behind
            self.assertEqual([item for item in check_as_found(definition, store=store)["notes"]
                              if item["path"] == "specification/requirements/README.md"], [])

    def test_a_same_word_heading_by_the_authors_choice(self) -> None:
        """The fifth review's second defect: the message lists the headings with these words and
        names none. The author chooses the one meant, here not the one the link's anchor has
        now, gives it an alias of its own in the form the message writes, and links that; an
        insert of a same-word section above leaves the link on the heading chosen."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            page = root / "specification/requirements/billing.md"
            write(page, page.read_text() + "\n## Refunds\n\n### Notes\n\nRefund notes.\n\n## Waivers\n\n### Notes\n\n"
                                           "Waiver notes.\n")
            safety = root / "specification/requirements/safety.md"
            write(safety, safety.read_text() + "Waivers keep [the notes](billing.md#notes).\n")
            keep_names_current(definition)
            advice = self.messages(definition)[("specification/requirements/safety.md", 5)]
            candidates = SameWordHeadingsAreTheAuthorsChoice.CANDIDATE.findall(advice)
            self.assertEqual([parent for _, _, parent in candidates], ["Refunds", "Waivers"], advice)
            # the author's choice: the waiver notes, which the link's anchor does not name now
            line = next(int(number) for _, number, parent in candidates if parent == "Waivers")
            form = re.search(r'(<a id="<alias>"></a>) on the line directly after it', advice)
            self.assertIsNotNone(form, advice)
            lines = page.read_text().splitlines()
            lines.insert(line, form[1].replace("<alias>", "waiver-notes"))
            write(page, "\n".join(lines) + "\n")
            write(safety, safety.read_text().replace("billing.md#notes", "billing.md#waiver-notes"))
            keep_names_current(definition)
            self.passes(definition)
            write(page, page.read_text().replace("## Refunds", "## Credits\n\n### Notes\n\nCredit notes.\n\n## Refunds"))
            keep_names_current(definition)
            self.passes(definition)
            lines = page.read_text().splitlines()
            at = lines.index('<a id="waiver-notes"></a>')
            self.assertEqual(lines[at - 3 : at], ["## Waivers", "", "### Notes"])

def field_line(definition: Path, value: str) -> int:
    """The line of the Product Definition that holds a field's value."""
    lines = definition.read_text(encoding="utf-8").splitlines()
    found = [number for number, line in enumerate(lines, 1) if json.dumps(value) in line]
    assert len(found) == 1, (value, found)
    return found[0]


def repair_from(advice: str, **substitutions: str) -> list[str]:
    """The command a message names, as the message writes it in backticks, each placeholder
    replaced: the arguments `main` takes, the leading `stdo` dropped."""
    commands = re.findall(r"`(stdo (?:retarget|record-names)[^`]*)`", advice)
    assert commands, advice
    command = commands[0]
    for placeholder, value in substitutions.items():
        command = command.replace(f"<{placeholder.replace('_', ' ')}>", shlex.quote(value))
    assert "<" not in command, command
    # as a shell reads the command the message writes: a quoted path is one word
    return shlex.split(command)[1:]


class DeclaredPageMoves(unittest.TestCase):
    """The rc.11 cut's stop: a page the Product Definition locates moves by the documented route.
    A field that locates a page cites it: `--cited` lists it, `stdo retarget <old> <new>` accepts a
    new place that exists and rewrites the fields with the citers, the names record follows and
    the predicate is 0. The names record tells a declared page not yet written, which it never
    listed, from one that moved, which it lists."""

    BASIS = (
        "# Project Reference-Frame Basis\n\n## Evaluation inventory\n\n"
        "The [product's frames](PRODUCT.md#frames) and the [inventory](#evaluation-inventory) bind.\n"
    )
    PRODUCT = "# Product\n\n## Frames\n\nThe frames, as the [inventory](REFERENCE_FRAME_BASIS.md#evaluation-inventory) lists.\n"

    def project(self, root: Path, adopted: bool = True) -> Path:
        definition = product(root)
        document = json.loads(definition.read_text(encoding="utf-8"))
        document["reference_frame_bases"].insert(0, {
            "uri": "./specification/REFERENCE_FRAME_BASIS.md",
            "authority": ["./specification/PRODUCT.md"],
            "applies_to": ["urn:test:product-definition:one"],
        })
        write(definition, json.dumps(document, indent=2) + "\n")
        if adopted:
            record_adoption(definition)
        write(root / "specification/REFERENCE_FRAME_BASIS.md", self.BASIS)
        write(root / "specification/PRODUCT.md", self.PRODUCT)
        if adopted:
            record_names(definition, write=True)
        report = check_as_found(definition)
        self.assertEqual((report["valid"], report["invalid"]), (True, []), render_text(report))
        return definition

    def dead(self, definition: Path) -> list[tuple[str, int, str, str]]:
        return [(item["path"], item["line"], item["text"], item["instead"])
                for item in check_as_found(definition)["breaches"] if item["kind"] == "dead-citation"]

    def test_a_field_rewrite_replaces_its_own_occurrence_whatever_the_line_ends(self) -> None:
        """The review of 14 Dec (replay `json`): `product.name` and `reference_frame_bases[0].uri` held the same path;
        on one line, or with a carriage return alone ending each line, `retarget` found the field's text by its value
        from its line's start and rewrote the name, leaving the locator dead. Each string is its own occurrence, its
        path and its span (`_json_strings`): the locator, escaped or not, is rewritten at its span, the name, which
        locates nothing, stays a mention, and every other byte is kept."""
        old, new = "specification/REFERENCE_FRAME_BASIS.md", "specification/FRAME.md"
        for case, indent, ending, written in (("LF", 2, "\n", "./" + old), ("CR", 2, "\r", "./" + old),
                                               ("CR LF", 2, "\r\n", "./" + old), ("one line", None, "", "./" + old),
                                               ("escaped", 2, "\n", "./" + old.replace(".md", "\\u002emd"))):
            with self.subTest(case=case), tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary)
                definition = self.project(root)
                document = json.loads(definition.read_text(encoding="utf-8"))
                document["product"]["name"] = "./" + old
                document["reference_frame_bases"][0]["uri"] = "@URI@"
                template = json.dumps(document, indent=indent) + "\n"
                if ending:
                    template = template.replace("\n", ending)
                definition.write_bytes(template.replace("@URI@", written).encode())
                (root / old).rename(root / new)
                result = retarget(definition, old, new, write=True)
                self.assertEqual(definition.read_bytes(), template.replace("@URI@", "./" + new).encode(), case)
                self.assertEqual(json.loads(definition.read_bytes())["product"]["name"], "./" + old)
                self.assertEqual([item["rule"] for item in result["not_changed"]], ["mention"], result)

    def test_a_path_a_json_string_writes_with_escapes_is_read_as_its_plain_spelling(self) -> None:
        """The closing review's R1: `product.name` and `reference_frame_bases[0].uri` named the same page, one
        written with escaped slashes. A mention was matched in the raw text, where `\\/` breaks the path, so the
        escaped name was no mention: `retarget` listed nothing, dropped the page from the names record and
        exited 0, and the check after passed, while the raw spelling lists the mention, keeps the record's
        entry and exits 1. An escaped locator lost its `./`. Every JSON spelling of the same values, normal or
        minified, now gives the raw spelling's outcome, and only the locator's bytes change."""
        new = "specification/FRAME.md"

        def spell(path: str, how: str) -> str:
            plain = json.dumps(path, ensure_ascii=False)[1:-1]
            return {"raw": plain, "slash": plain.replace("/", "\\/"), "u002f": plain.replace("/", "\\u002f"),
                    "letter": plain.replace("specification", "\\u0073pecification", 1),
                    "ascii": json.dumps(path)[1:-1]}[how]

        def outcome(old: str, name: str, uri: str, indent: int | None) -> tuple:
            with tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary)
                definition = self.project(root)
                basis = "specification/REFERENCE_FRAME_BASIS.md"
                if old != basis:
                    (root / basis).rename(root / old)
                    retarget(definition, basis, old, write=True)
                document = json.loads(definition.read_text(encoding="utf-8"))
                document["product"]["name"] = "@NAME@"
                document["reference_frame_bases"][0]["uri"] = "@URI@"
                template = json.dumps(document, indent=indent, ensure_ascii=False) + "\n"
                definition.write_bytes(template.replace("@NAME@", spell("./" + old, name))
                                       .replace("@URI@", spell("./" + old, uri)).encode())
                self.assertEqual(json.loads(definition.read_bytes())["product"]["name"], "./" + old)
                record = names_path(definition).read_bytes()
                (root / old).rename(root / new)
                line = template.splitlines().index(next(text for text in template.splitlines() if "@NAME@" in text)) + 1
                dry = retarget(definition, old, new)
                done = retarget(definition, old, new, write=True)
                # the plan the dry run lists is the one the write makes, and the write changes the locator alone
                self.assertEqual((dry["changes"], dry["not_changed"]), (done["changes"], done["not_changed"]))
                self.assertEqual(definition.read_bytes(), template.replace("@NAME@", spell("./" + old, name))
                                 .replace("@URI@", "./" + new).encode())
                self.assertEqual(names_path(definition).read_bytes(), record)
                report = check_as_found(definition)
                advice = [item["instead"] for item in report["breaches"]
                          if item["kind"] == "dead-citation" and item["text"] == old]
                return (
                    retarget_exit(dry), retarget_exit(done), dry["names_record"], done["names_record"],
                    [(item["path"], item["line"], item["form"]) for item in done["changes"]],
                    [(item["rule"], item["path"], item["line"], json.loads('"' + item["text"] + '"'))
                     for item in done["not_changed"]],
                    report["valid"], [f"stdo_default.json:{line}" in text for text in advice], line)

        for indent in (2, None):
            for old in ("specification/REFERENCE_FRAME_BASIS.md", "specification/RÉFÉRENCE frame.md"):
                plain = outcome(old, "raw", "raw", indent)
                self.assertEqual(plain[:2], (1, 1), plain)
                self.assertEqual([entry[0] for entry in plain[5]], ["mention"], plain)
                self.assertEqual(plain[7], [True], plain)
                for name, uri in (("slash", "raw"), ("raw", "slash"), ("slash", "slash"), ("u002f", "u002f"),
                                  ("letter", "raw"), ("ascii", "ascii")):
                    with self.subTest(indent=indent, old=old, name=name, uri=uri):
                        self.assertEqual(outcome(old, name, uri, indent), plain)

    def move_by_the_message(self, root: Path, definition: Path, old: str, new: str) -> dict:
        """Move a page, read the check's message at the definition's field, and run the repair it
        names, a dry run first: every file stays until `--write`, then the predicate is 0."""
        line = [number for number, text in enumerate(definition.read_text().splitlines(), 1)
                if json.dumps("./" + old) in text][0]
        (root / new).parent.mkdir(parents=True, exist_ok=True)
        (root / old).rename(root / new)
        report = check_as_found(definition)
        self.assertIn({"path": old, "reason": reference_binding.DECLARED_GONE}, report["not_read"])
        self.assertFalse([line for line in render_text(report).splitlines()
                          if line.startswith("declared, not yet written") and old in line])
        messages = {(item["path"], item["line"]): item["instead"] for item in report["breaches"]
                    if item["kind"] == "dead-citation"}
        advice = messages[("stdo_default.json", line)]
        command = repair_from(advice, new_page=new)
        before = {path: path.read_bytes() for path in root.rglob("*") if path.is_file()}
        dry = [argument for argument in command if argument != "--write"]
        code, text = run_printed(advice, *dry[:1], "--definition", str(definition), *dry[3:])
        self.assertEqual(code, 0, text)
        self.assertIn(f"stdo_default.json:{line}: ./{old} -> ./{new}", text)
        self.assertEqual({path: path.read_bytes() for path in root.rglob("*") if path.is_file()}, before)
        code, text = run_printed(advice, *command[:1], "--definition", str(definition), *command[3:])
        self.assertEqual(code, 0, text)
        report = check_as_found(definition)
        self.assertEqual((report["valid"], report["invalid"], report["standing"]), (True, [], "predicate"),
                         render_text(report))
        self.assertNotIn(old, json.loads(names_path(definition).read_text())["pages"])
        self.assertIn(new, json.loads(names_path(definition).read_text())["pages"])
        return report

    def test_cited_lists_the_fields_that_locate_a_page(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            listing = cited_by(definition, "specification/REFERENCE_FRAME_BASIS.md")
            self.assertEqual(
                [(item["path"], item["line"], item["form"]) for item in listing["citations"]],
                [("specification/PRODUCT.md", 5, "link"),
                 ("specification/REFERENCE_FRAME_BASIS.md", 5, "link"),
                 ("stdo_default.json", field_line(definition, "./specification/REFERENCE_FRAME_BASIS.md"), "field")],
            )
            listing = cited_by(definition, "specification/PRODUCT.md")
            text = definition.read_text(encoding="utf-8").splitlines()
            fields = sorted(number for number, line in enumerate(text, 1) if "./specification/PRODUCT.md" in line)
            self.assertEqual(len(fields), 4)  # two authorities, the product and the frame basis's section
            self.assertEqual(
                sorted(item["line"] for item in listing["citations"] if item["path"] == "stdo_default.json"), fields)
            self.assertIn(("specification/REFERENCE_FRAME_BASIS.md", 5),
                          [(item["path"], item["line"]) for item in listing["citations"]])

    def test_a_located_page_moved_into_a_directory(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            self.move_by_the_message(root, definition, "specification/REFERENCE_FRAME_BASIS.md",
                                     "specification/frames/REFERENCE_FRAME_BASIS.md")
            moved = (root / "specification/frames/REFERENCE_FRAME_BASIS.md").read_text()
            # its own link to a sibling, dead where it stands now, is rewritten; its same-page link stays
            self.assertIn("[product's frames](../PRODUCT.md#frames)", moved)
            self.assertIn("[inventory](#evaluation-inventory)", moved)
            self.assertIn("(frames/REFERENCE_FRAME_BASIS.md#evaluation-inventory)",
                          (root / "specification/PRODUCT.md").read_text())
            located = json.loads(definition.read_text())["reference_frame_bases"][0]["uri"]
            self.assertEqual(located, "./specification/frames/REFERENCE_FRAME_BASIS.md")

    def test_a_located_page_renamed_in_its_directory(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            self.move_by_the_message(root, definition, "specification/REFERENCE_FRAME_BASIS.md",
                                     "specification/FRAME_BASIS.md")
            self.assertIn("(FRAME_BASIS.md#evaluation-inventory)", (root / "specification/PRODUCT.md").read_text())

    def test_the_product_page_moves_with_every_field_that_locates_it(self) -> None:
        """PRODUCT.md is a declared surface, both frame bases' authority, and the section a frame
        basis locates by a fragment; a page of the Product cites it too."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            self.move_by_the_message(root, definition, "specification/PRODUCT.md",
                                     "specification/product/PRODUCT.md")
            document = json.loads(definition.read_text())
            self.assertEqual(document["what"]["product"], "./specification/product/PRODUCT.md")
            self.assertEqual([basis["authority"] for basis in document["reference_frame_bases"]],
                             [["./specification/product/PRODUCT.md"]] * 2)
            self.assertEqual(document["reference_frame_bases"][1]["uri"], "./specification/product/PRODUCT.md#frames")
            self.assertIn("(product/PRODUCT.md#frames)", (root / "specification/REFERENCE_FRAME_BASIS.md").read_text())
            self.assertIn("(../REFERENCE_FRAME_BASIS.md#evaluation-inventory)",
                          (root / "specification/product/PRODUCT.md").read_text())

    def test_the_names_record_tells_a_page_not_yet_written_from_one_gone(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            document = json.loads(definition.read_text())
            document["what"]["dependencies"] = ["./specification/DEPENDENCIES.md"]
            write(definition, json.dumps(document, indent=2) + "\n")
            report = check_as_found(definition)
            # declared and never written: listed as not yet written, no breach
            self.assertEqual(report["valid"], True, render_text(report))
            self.assertIn({"path": "specification/DEPENDENCIES.md", "reason": reference_binding.NOT_YET_WRITTEN},
                          report["not_read"])
            write(root / "specification/DEPENDENCIES.md", "# Dependencies\n\nNone.\n")
            record_names(definition, write=True)
            self.assertTrue(check_as_found(definition)["valid"])
            (root / "specification/DEPENDENCIES.md").unlink()
            report = check_as_found(definition)
            self.assertIn({"path": "specification/DEPENDENCIES.md", "reason": reference_binding.DECLARED_GONE},
                          report["not_read"])
            self.assertEqual(
                sorted((path, text) for path, _, text, _ in self.dead(definition)),
                [("stdo_default.json", "./specification/DEPENDENCIES.md"),
                 ("stdo_default.names.json", "specification/DEPENDENCIES.md")],
            )
            names = record_names(definition)
            self.assertEqual((names["unwritten"], names["kept"]), ([], ["specification/DEPENDENCIES.md"]))

    def test_a_moved_declared_page_is_retargeted_without_a_names_record(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root, adopted=False)
            (root / "specification/product").mkdir()
            (root / "specification/PRODUCT.md").rename(root / "specification/product/PRODUCT.md")
            # T-013: the page's own links would be re-based, and with no names record nothing shows they still stand
            # as written at the old place, so the run holds and writes nothing, the definition's field listed among
            # the citations it would rewrite; the record written at the old place, the move goes through
            files = {path: path.read_bytes() for path in sorted(root.rglob("*")) if path.is_file()}
            with self.assertRaises(StdoError) as held:
                retarget(definition, "specification/PRODUCT.md", "specification/product/PRODUCT.md", write=True)
            self.assertEqual(held.exception.listing["hold"], "missing", str(held.exception))
            self.assertIn(("stdo_default.json", "./specification/PRODUCT.md"),
                          [(item["path"], item["text"]) for item in held.exception.listing["rewrite"]])
            self.assertEqual({path: path.read_bytes() for path in sorted(root.rglob("*")) if path.is_file()}, files)
            (root / "specification/product/PRODUCT.md").rename(root / "specification/PRODUCT.md")
            record_names(definition, write=True)
            (root / "specification/PRODUCT.md").rename(root / "specification/product/PRODUCT.md")
            result = retarget(definition, "specification/PRODUCT.md", "specification/product/PRODUCT.md", write=True)
            self.assertEqual(result["not_changed"], [])
            self.assertNotIn("./specification/PRODUCT.md", definition.read_text())
            self.assertEqual(self.dead(definition), [])

    def test_it_refuses_a_new_place_no_surface_reads_or_that_does_not_exist(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            # a page only cited, moved off every declared surface: the check would not read it there
            write(root / "notes/README.md", (root / "specification/requirements/README.md").read_text())
            (root / "specification/requirements/README.md").unlink()
            code, text = run_main_as_found("retarget", "--definition", str(definition),
                                           "specification/requirements/README.md", "notes/README.md")
            self.assertEqual(code, 2, text)
            self.assertIn("is no page a declared surface reads, so the check would not read the text there", text)
            code, text = run_main_as_found("retarget", "--definition", str(definition),
                                           "specification/PRODUCT.md", "specification/product/PRODUCT.md")
            self.assertEqual(code, 2, text)
            self.assertIn("does not exist; move the text first", text)


class LawfulTexts(unittest.TestCase):
    """The guard against the opposite failure: text the rule allows, each a page of a Product
    that has adopted the rule, is never reported. The cold reviewers' lawful probes (rc.10's
    L01 to L20, rc.9's r01, and r03's domain numbers in code) and the lines of Builder that name
    their own things with numbers and directions."""

    # rc.10's lawful probes, each page's text as the reviewer wrote it
    PROBES = {
        "L01": "Moorings Outer 12 and Pontoon C4 take vessels up to 14 m; berth 4 is reserved.",
        "L02": "Exports go to the folder above the repository root; logs stay in the folder below it.",
        "L03": "A draught above 2 m needs the outer basin; fees below the cutoff are waived; the level is below minimum.",
        "L04": "Times are ISO 8601 in UTF-8; digests are SHA-256; the radio is VHF channel 16; the office uses IPv4.",
        "L05": "Pontoons meet AS 3962-2020, the Australian standard for marina design.",
        "L06": "Finger widths follow clause 4.2 of the marina design standard.",
        "L07": "Closures follow section 34 of the Marine Safety Act.",
        "L08": "The crew moors a vessel in two steps; in step 2 they double the stern line.",
        "L09": "Each vessel holds insurance policy version 2 or a later policy.",
        "L10": "The season runs from 2026-10-01 to 2027-04-30; high water at 04:30 is 1.8 m.",
        "L11": "Requests are served first come, first served; the second vessel waits.",
        "L12": "After checking the tide, the next step of the procedure allocates the mooring.",
        "L13": "Vessels keep a look-out under Rule 5 of the collision regulations.",
        "L14": "The surcharge is 12.5 percent; a draught of 2.4 m clears 3.1 m at high water.",
        "L15": "Predictions come from tide station 60370 of the national tide service.",
        "L16": "Release 2 moorings when the closure ends.",
        "L17": "Call 07 3456 7890 between 8.30 and 17.00.",
        "L18": "Vessels built after 1990 need a hull survey every 2 years.",
        "L19": "The harbour bylaws of 2019, revision 3, set the speed limit at 4 knots.",
        "L20": "The ledger stores amounts as decimal(10,2).",
        # the rule's own example of a numbered part a noun before it owns
        "freezer-row": "Store fish in freezer row 2.",
        # rc.9's r01: numbers that name the household's own things
        "r01": (
            "Store meat in freezer section 2.\n\nEggs go in the first row of the egg carton.\n\n"
            "A recipe card lists step 1 as washing the rice.\n\nStore lots on shelf 2 of the pantry.\n\n"
            "The household prints version 2 of its paper shopping list.\n\n"
            "The first lot to expire is consumed first.\n\n"
            "Dates follow ISO 8601, and files are UTF-8 text hashed with SHA-256.\n\n"
            "The lot log line 12 records the consumption."
        ),
        # rc.9's r03 without its exact values, which code does not exempt: domain numbers in code
        "r03": (
            "Store meat in freezer `section 2`.\n\nA recipe card lists `step 1` as washing the rice.\n\n"
            "```text\nsee step 3 and section 4.2, lines 10-20\n```"
        ),
    }
    # Builder's five lines that the check reported before Builder reworded them, each in the
    # file it stood in: an opaque token beside a1, c1 and f1, twice; files numbered below the
    # next number, in a decision and a code comment; a place in the file system
    FILES = {
        "builder-token": ("build_tenants/main/src/cases/trespass.json", (
            '{"files": {"specification/requirements/FUNCTIONS.md": "a1", "build_tenants/main/code/main.ts": "c1",\n'
            ' "build_tenants/main/evaluations/build/findings.md": "f1",\n'
            ' "build_tenants/main/evaluations/build/verdict.json": "v1"},\n'
            ' "again": {"build_tenants/main/evaluations/build/verdict.json": "v1"}}\n'
        )),
        "builder-decision": ("build_tenants/main/design/DECISIONS.md", (
            "# Decisions\n\n- D50. A taker makes the next number above a greatest whose process has ended; "
            "release makes the next number `free` before it removes the files below, so the greatest never goes back.\n"
        )),
        "builder-hold": ("build_tenants/main/src/hold.ts", (
            "/**\n * Release makes the next number `free` before it removes\n"
            " * the files below, so the greatest number never goes back.\n */\nexport const hold = 1\n"
        )),
        "builder-driver": ("build_tenants/main/src/driver.ts", (
            "/**\n * A copy of the source project: the tenant's source, its installed packages\n"
            " * by a link, and the requirement files two folders above, changed by\n * `change`.\n */\n"
            "export const copy = 1\n"
        )),
    }
    # the texts the check reported before the domain-text repair (A8 of the repair list)
    DOMAIN = ("L06", "L07", "L08", "L09", "L13", "L19", "r01", "builder-token", "builder-decision",
              "builder-hold", "builder-driver")

    def reported(self, names: Iterable[str]) -> dict[str, list[tuple[int, str, str]]]:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            where: dict[str, str] = {}
            for name in names:
                if name in self.FILES:
                    relative, text = self.FILES[name]
                    write(root / relative, text)
                else:
                    relative = f"specification/requirements/probes/{name}.md"
                    write(root / relative, f"# Probe {name}\n\n{self.PROBES[name]}\n")
                where[relative] = name
            found: dict[str, list[tuple[int, str, str]]] = {}
            for path, line, kind, text in lines_of(check_references(definition)):
                found.setdefault(where.get(path, path), []).append((line, kind, text))
            return found

    def test_no_lawful_text_is_reported(self) -> None:
        self.assertEqual(self.reported(name for name in [*self.PROBES, *self.FILES] if name not in self.DOMAIN), {})

    def test_no_domain_text_is_reported(self) -> None:
        self.assertEqual(self.reported(self.DOMAIN), {})

    # The nearest lawful text to the rc.11 cut's four repairs, on a Product whose basis the
    # store holds, so a plain citation is judged, not left unresolved: a standard's one-word
    # name in small letters is an ordinary word; words after a small-letter member's name that
    # no heading of it holds; a label of an outside thing; a lone noun after a label; a label
    # placed by a link, which is not resolved; the verb "Release" with its count and object.
    NEAREST = (
        "# Nearest\n\n"
        "Before the release, acceptance criteria are read.\n"  # 3
        "In the glossary, terms are defined.\n"  # 4
        "The edge names product_definition, target_definition_id and relation.\n"  # 5
        "Records follow spec_method, which the basis holds.\n"  # 6
        "As clause (b) of the Harbours Act states, boats wait.\n"  # 7
        "Under clause (b) of the lease the fee is due.\n"  # 8
        "Item (b) of [Nearest](#nearest) holds.\n"  # 9
        "Release 2 moorings when the closure ends.\n"  # 10
    )

    def test_the_nearest_lawful_text_of_the_rc11_repairs_is_not_reported(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates(), {
                "SPEC_METHOD.md": b"# Spec Method\n\n## Reference binding\n\nThe rule.\n\n## Design records\n\nD.\n",
                "RELEASE.md": b"# Release\n\n## Acceptance criteria\n\nA.\n",
                "GLOSSARY.md": b"# Glossary\n\n## Terms\n\nT.\n",
                "PRODUCT_DEFINITION.md": b"# Product Definition\n\n## Target definition id\n\nT.\n",
            })
            page = project / "specification/requirements/nearest.md"
            write(page, self.NEAREST)
            report = check_references(definition, store=store)
            self.assertEqual((report["invalid"], report["basis_standards"]["read"]), ([], True))
            self.assertEqual([item for item in lines_of(report) if item[0].endswith("nearest.md")], [])
            # the harness scans: one breach beside them is reported
            write(page, self.NEAREST + "Records follow spec_method, design records.\n")
            self.assertEqual([item[1:3] for item in lines_of(check_references(definition, store=store))
                              if item[0].endswith("nearest.md")], [(11, "dead-citation")])


class DomainTextBesideBreaches(unittest.TestCase):
    """REPAIR11 A8: the narrowest test that separates domain text from a position or version
    of the Product or the method. Each lawful line stands beside the breaches nearest to it:
    a part or version whose sentence names an outside owner is not reported; one whose owner
    is a lone noun, a page, a heading, the Product, a member or software is."""

    PAGE = (
        "# Larder rules\n\n## Fee bands\n\n"
        "Store meat in freezer section 2.\n"  # 5 lawful
        "Store meat as section 2 says.\n"  # 6
        "Widths follow clause 4.2 of the marina design standard.\n"  # 7 lawful
        "Widths follow clause 4.2 of the guide.\n"  # 8
        "Widths follow clause 4.2 of the fees page.\n"  # 9
        "Widths follow clause 4.2 of SPEC_METHOD.\n"  # 10
        "Vessels keep a look-out under Rule 5 of the collision regulations.\n"  # 11 lawful
        "Visitors pay under Rule 5 of the fee bands.\n"  # 12
        "Each vessel holds insurance policy version 2 or a later policy.\n"  # 13 lawful
        "Version 2 adds lots.\n"  # 14
        "This is version 2 of the policy.\n"  # 15
        "The household runs Larder version 2.\n"  # 16
        "The adapter needs the tidal-predict version 2.\n"  # 17
        "The crew moors a vessel in two steps; in step 2 they double the stern line.\n"  # 18 lawful
        "In step 2, the member weighs the lot.\n"  # 19
        "A recipe card lists step 1 as washing the rice.\n"  # 20 lawful
        "The review is frozen at step 5.\n"  # 21
        "Refunds follow section 3.1.\n"  # 22
        "The lot log line 12 records the consumption.\n"  # 23 lawful
        "See line 12.\n"  # 24
        "Eggs go in the first row of the egg carton.\n"  # 25 lawful
        "Bands go in the first row of the fee table.\n"  # 26
        "The harbour bylaws of 2019, revision 3, set the speed limit.\n"  # 27 lawful
        "Release makes the number free before it removes the files below.\n"  # 28 lawful
        "The rules are in the table below.\n"  # 29
        "It reads the requirement files two folders above.\n"  # 30 lawful
        "Each family states a category (the four above).\n"  # 31
        "Refunds follow §2.4 of the fee rules.\n"  # 32
        "Step 3 of the allocation procedure checks the tide.\n"  # 33
    )

    def test_each_lawful_line_passes_and_each_breach_beside_it_is_reported(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            document = json.loads(definition.read_text(encoding="utf-8"))
            document["product"]["name"] = "Larder"
            write(definition, json.dumps(document, indent=2) + "\n")
            record_adoption(definition)
            write(root / "specification/requirements/rules.md", self.PAGE)
            write(root / "build_tenants/main/src/cases/token.json",
                  '{"files": {"verdict.json": "v1"}, "version": "v1"}\n')
            found = sorted((path, line, kind) for path, line, kind, _ in lines_of(check_references(definition)))
            page = "specification/requirements/rules.md"
            self.assertEqual(found, sorted([
                ("build_tenants/main/src/cases/token.json", 1, "release-version"),
                (page, 6, "section-number"), (page, 8, "ordinal"), (page, 9, "ordinal"), (page, 10, "ordinal"),
                (page, 12, "ordinal"), (page, 14, "release-version"), (page, 15, "release-version"),
                (page, 16, "release-version"), (page, 17, "release-version"), (page, 19, "ordinal"),
                (page, 21, "ordinal"), (page, 22, "section-number"), (page, 24, "line-range"),
                (page, 26, "ordinal"), (page, 29, "ordinal"), (page, 31, "ordinal"),
                (page, 32, "section-number"), (page, 33, "ordinal"),
            ]))


class PlacingWords(unittest.TestCase):
    """REPAIR11 A9, the positions the third cold review found missed, each one pattern beside
    the lawful text nearest to it."""

    PAGE = (
        "# Fee rules\n\n"
        "As described in 4.2, a refund names each night.\n"  # 3
        "See 3.1 for refunds.\n"  # 4
        "The limit is set at 4.2 m; a decimal 4.2 is a value; see 4.2 m of draught.\n"  # 5 lawful
        "Of the fee and the surcharge, the latter applies to visitors.\n"  # 6
        "The former harbour master set the latter half of the season; the former Z holds.\n"  # 7 lawful
        "The table above the requirements lists every band.\n"  # 8
        "The paragraph below this one explains refunds.\n"  # 9
        "As the paragraph before says, refunds name nights.\n"  # 10
        "The rule is the paragraph after the trial table.\n"  # 11
        "The level below the cutoff holds; the day before, the step after the tide check ran.\n"  # 12 lawful
        "A paragraph after the table names the sections of other members.\n"  # 13 lawful
        "The requirement that follows governs refunds.\n"  # 14
        "The step that follows checks the tide; the requirement that follows from the rule holds.\n"  # 15 lawful
        "The band defined earlier in this page applies.\n"  # 16
        "The waiver later on overrides it.\n"  # 17
        "Earlier in the season the vessel leaves; it needs git or later on your PATH.\n"  # 18 lawful
        "The entry frame is #/constitution/entrypoints/0 of the Product Definition.\n"  # 19
        "The name is at #/product/name and the list at #/constitution/entrypoints.\n"  # 20 lawful
    )

    def test_each_form_is_reported_and_its_nearest_lawful_text_is_not(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / "specification/requirements/fees.md", self.PAGE)
            found = sorted((line, kind, text) for _, line, kind, text in lines_of(check_references(definition)))
            self.assertEqual(found, sorted([
                (3, "section-number", "described in 4.2"), (4, "section-number", "See 3.1"),
                (6, "ordinal", "latter"), (8, "ordinal", "table above"), (9, "ordinal", "paragraph below"),
                (10, "ordinal", "paragraph before"), (11, "ordinal", "paragraph after"),
                (14, "ordinal", "requirement that follows"), (16, "ordinal", "earlier in this page"),
                (17, "ordinal", "waiver later on"), (19, "ordinal", "#/constitution/entrypoints/0"),
            ]))


class AnchorsByPlace(unittest.TestCase):
    """REPAIR11 A9: a link to the anchor a repeated heading has by its place among its
    namesakes, `#notes-1`, is a numbered anchor, and so, by the fourth cold review's 2a, is the
    first namesake's `#notes`, which an insert above gives to another; a heading whose own words
    end in a number and an id are not. An anchor line after a blank line under a heading is no alias, and the
    report says so; an alias line directly after its heading and an id line after text are
    lawful."""

    def test_a_place_numbered_anchor_is_reported_and_its_lawful_neighbours_are_not(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / "specification/requirements/fees.md", (
                "# Fees\n\n## Night fees\n\n### Notes\n\nFirst notes.\n\n## Refunds\n\n### Notes\n\n"
                "Second notes.\n\n## Size 1\n\nSmall.\n\n<a id=\"tide-1\"></a>\nTide text.\n\n"
                "See [the refund notes](#notes-1) and [the fee notes](#notes).\n"  # 22
                "See [size](#size-1) and [tide](#tide-1).\n"  # 23
            ))
            report = check_references(definition)
            self.assertEqual([(line, kind, text) for _, line, kind, text in lines_of(report)],
                             [(22, "numbered-anchor", "#notes-1"), (22, "numbered-anchor", "#notes")])
            self.assertEqual(report["invalid"], [])
            self.assertIn("numbered by its place among them", report["breaches"][0]["instead"])
            self.assertIn("the first of the 2 headings", report["breaches"][1]["instead"])

    def test_an_anchor_line_after_a_blank_line_under_a_heading_is_malformed(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / "specification/requirements/fees.md", (
                "# Fees\n\n## Renamed once\n\n<a id=\"old-name\"></a>\nText. See [old](#old-name).\n\n"
                "## Renamed twice\n<a id=\"older-name\"></a>\n\nText. See [older](#older-name).\n"
            ))
            report = check_references(definition)
            self.assertEqual(report["invalid"], [{
                "path": "specification/requirements/fees.md",
                "reason": "the anchor line at line 5 is not an alias: a blank line stands between it and the "
                          "heading at line 3, and an alias is on the one line directly after its heading; move it up",
            }])


class MethodAddresses(unittest.TestCase):
    """REPAIR11 A9: an address of a file or folder in the method's repository at a revision,
    bare or as a link, names a revision the basis does not bind; the message gives the plain
    form with the heading the basis holds. The repository's own address, its releases page and
    a release's download are lawful."""

    def test_an_address_at_a_revision_is_reported_and_the_repository_is_not(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates(), {
                "SPEC_METHOD.md": b"# Spec Method\n\n## Reference binding\n\nThe rule.\n",
            })
            document = json.loads(definition.read_text())
            document["constitution"]["stdo"]["source"] = {"repository": "https://github.com/example/method.git"}
            write(definition, json.dumps(document, indent=2) + "\n")
            write(project / "specification/requirements/README.md", (
                "# Requirements\n\n"
                "See https://github.com/example/method/blob/main/standards/SPEC_METHOD.md#reference-binding for it.\n"  # 3
                "See [the rule](https://github.com/example/method/blob/main/standards/SPEC_METHOD.md#reference-binding).\n"  # 4
                "See https://raw.githubusercontent.com/example/method/main/standards/SPEC_METHOD.md today.\n"  # 5
                "Clone https://github.com/example/method.git; releases are at https://github.com/example/method/releases.\n"  # 6
                "Download https://github.com/example/method/releases/download/method%2F$CUT/payload.zip.\n"  # 7
                "See https://github.com/other/thing/blob/main/README.md for another project.\n"  # 8
            ))
            report = check_references(definition, store=store)
            # each address is a note, read from its form against the repository the definition declares
            self.assertEqual(report["breaches"], [])
            mine = [item for item in report["notes"] if item["path"] == "specification/requirements/README.md"]
            self.assertEqual(sorted((item["line"], item["kind"]) for item in mine),
                             [(3, "version-in-name"), (4, "version-in-name"), (5, "version-in-name")])
            self.assertIn("cite the standard in plain words, SPEC_METHOD, Reference binding", mine[0]["instead"])


class IdsNearADeclaredForm(unittest.TestCase):
    """REPAIR11 A9: a token one letter from a declared form, in a part of three letters or
    more, is a dead citation whose message names the nearest declared id; a token of no
    declared form and near none, and a two-letter form, are not read as ids."""

    def test_a_near_form_is_reported_with_the_nearest_id(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / "specification/requirements/stock.md", (
                "# Stock\n\n### REQ-STOCK-001 Item record\n\nText.\n\n### REQ-STOCK-002 Lot entry\n\nText.\n\n"
                "### REQ-SHOP-001 Shopping list\n\nText.\n\n| Id | Band |\n|---|---|\n| FB-01 | small |\n\n"
                "Lots follow REQ-STOK-002 and REQ-SHPO-001.\n"  # 19
                "Files are hashed with SHA-256 as UTF-8 under ISO-8601; AB-12, REQ-FOO-001 and REQ-ALERT-001 pass.\n"  # 20
            ))
            report = check_references(definition)
            mine = [item for item in report["breaches"] if item["path"] == "specification/requirements/stock.md"]
            self.assertEqual([(item["line"], item["kind"], item["text"]) for item in mine],
                             [(19, "dead-citation", "REQ-SHPO-001"), (19, "dead-citation", "REQ-STOK-002")])
            self.assertTrue(mine[0]["instead"].endswith("the nearest declared id is REQ-SHOP-001"))
            self.assertTrue(mine[1]["instead"].endswith("the nearest declared id is REQ-STOCK-002"))


class NamedVersions(unittest.TestCase):
    """REPAIR11 A9: a two-part number directly after a name is that name's version, a copy
    outside the dependency's binding place, and the Product's name before a number names its
    release; a member's name before a section's number is a section number. A licence's name,
    a currency's amount, a measure, a sentence's opening word, an example and the dependency
    page are lawful."""

    PAGE = (
        "# Desk\n\n"
        "The desk runs Python 3.13 with SQLite 3.45.\n"  # 3
        "It needs macOS 14.5 and TLS 1.3.\n"  # 4
        "Larder 1.0 ships holds; Larder 2 adds fees.\n"  # 5
        "See EVALUATION 4.2 and SPEC_METHOD 9.\n"  # 6
        "The licence is the Apache License 2.0; a fee of AUD 3.50 is due.\n"  # 7 lawful
        "Over 2.5 hours pass; Mix 2.5 cups; the boat is 2.5 m wide; the larder 2 shelves hold.\n"  # 8 lawful
        "Some 2.4 and 2.5 are listed; Python 3 runs it; a form such as SQLite 3.40 is an example.\n"  # 9 lawful
    )

    def test_a_named_version_is_reported_and_its_lawful_neighbours_are_not(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            document = json.loads(definition.read_text(encoding="utf-8"))
            document["product"]["name"] = "Larder"
            document["what"]["dependencies"] = ["./DEPENDENCIES.md"]
            write(definition, json.dumps(document, indent=2) + "\n")
            record_adoption(definition)
            write(root / "DEPENDENCIES.md", "# Dependencies\n\nPython 3.13 and SQLite 3.45 run the desk.\n")
            write(root / "specification/requirements/desk.md", self.PAGE)
            found = [(path, line, kind, text) for path, line, kind, text in lines_of(check_references(definition))]
            page = "specification/requirements/desk.md"
            self.assertEqual(sorted(found), sorted([
                (page, 3, "release-version", "3.13"), (page, 3, "release-version", "3.45"),
                (page, 4, "release-version", "14.5"), (page, 4, "release-version", "1.3"),
                (page, 5, "release-version", "1.0"), (page, 5, "release-version", "Larder 2"),
                (page, 6, "section-number", "EVALUATION 4.2"), (page, 6, "section-number", "SPEC_METHOD 9"),
            ]))

    def test_a_release_word_with_a_one_part_number_names_a_release(self) -> None:
        """REPAIR11 R-B2: "Release" with a capital before a one-part number names a release, as
        the Product's name does; the verb in small letters, the verb opening a sentence with its
        count and object (the cold review's L16), a measure after the number and a release that
        names its outside owner are lawful."""
        page_text = (
            "# Desk\n\n"
            "In Release 2 the fees change. Release 5: the fee table.\n"  # 3
            "Holds stay as Release 3 states, and as in Release v4.\n"  # 4
            "Staff release 2 boats at noon; the Release notes list holds.\n"  # 5 lawful
            "Release 2 m of line from the bollard.\n"  # 6 lawful: a measure
            "The harbour keeps Release 4 of the mooring bylaws.\n"  # 7 lawful: its outside owner
            "Release 2 moorings when the closure ends. Then release 3 more.\n"  # 8 lawful: the verb
            "## Release 6\n"  # 9
        )
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / "specification/requirements/desk.md", page_text)
            found = [(line, kind, text) for _, line, kind, text in lines_of(check_references(definition))]
            self.assertEqual(sorted(found), [
                (3, "release-version", "Release 2"), (3, "release-version", "Release 5"),
                (4, "release-version", "Release 3"), (4, "release-version", "Release v4"),
                (9, "release-version", "Release 6"),
            ])


class PathsAnchorsAndSmallLetters(unittest.TestCase):
    """REPAIR11 A9: an HTML anchor and a bare path in prose that name a page of the Product are
    resolved, listed by --cited and dead where they name nothing; a path to no page of the
    Product, an address and code are not read. The plain form with the heading's words in small
    letters is not resolved where the words are a heading's of the member it names."""

    PAGE = (
        "# Requirements\n\n"
        "See fees.md#night-fees and specification/requirements/fees.md#night-fees for the fees.\n"  # 3
        "See fees.md#day-fees for the rest.\n"  # 4
        'See <a href="fees.md#day-fees">day fees</a> and <a href="fees.md#night-fees">night fees</a>.\n'  # 5
        "See missing.md#x and https://example.com/docs/fees.md#day-fees; in code `fees.md#day-fees`.\n"  # 6 lawful
        "Follow SPEC_METHOD, reference binding when citing.\n"  # 7
        "Follow SPEC_METHOD, Reference binding; SPEC_METHOD, which the basis holds, and SPEC_METHOD, "
        "evidence shows it.\n"  # 8 lawful
    )

    def test_each_form_is_resolved_and_its_lawful_neighbours_are_not_read(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates(), {
                "SPEC_METHOD.md": b"# Spec Method\n\n## Reference binding\n\nThe rule.\n\n## Evidence\n\nE.\n",
            })
            write(project / "specification/requirements/fees.md", "# Fees\n\n## Night fees\n\nText.\n")
            write(project / "specification/requirements/README.md", self.PAGE)
            report = check_references(definition, store=store)
            mine = [item for item in report["breaches"] if item["path"] == "specification/requirements/README.md"]
            self.assertEqual([(item["line"], item["kind"], item["text"]) for item in mine], [
                (4, "dead-citation", "fees.md#day-fees"),
                (5, "dead-citation", "fees.md#day-fees"),
                (7, "dead-citation", "SPEC_METHOD, reference binding"),
            ])
            self.assertIn("the bare path names", mine[0]["instead"])
            self.assertIn("capitals included, SPEC_METHOD, Reference binding", mine[2]["instead"])
            listing = cited_by(definition, "specification/requirements/fees.md#night-fees", store=store)
            self.assertEqual([(item["line"], item["form"]) for item in listing["citations"]],
                             [(3, "path"), (3, "path"), (5, "link")])


class MemberNamesInSmallLetters(unittest.TestCase):
    """The rc.11 cut, item 1: the plain form with the member's name not in capitals, such as
    `spec_method, design records`, names no member as written: a dead citation whose message
    gives the member and the heading as written. Only a standard's name of the basis with its
    underscore, in any case, before words a heading of it holds is read so; a one-word
    standard's name in small letters is an ordinary word, and the words after a name that no
    heading holds cite nothing."""

    PAGE = (
        "# Requirements\n\n"
        "Records follow spec_method, design records.\n"  # 3
        "Pages follow Spec_Method, Reference binding; see `spec_method`, design records in code.\n"  # 4
        "Before the release, acceptance criteria are read; in the glossary, terms are defined.\n"  # 5 lawful
        "Records follow spec_method, which the basis holds, and SPEC_METHOD, Design records.\n"  # 6 lawful
    )

    def test_a_small_letter_member_name_is_dead_and_an_ordinary_word_is_not(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates(), {
                "SPEC_METHOD.md": b"# Spec Method\n\n## Reference binding\n\nThe rule.\n\n## Design records\n\nD.\n",
                "RELEASE.md": b"# Release\n\n## Acceptance criteria\n\nA.\n",
                "GLOSSARY.md": b"# Glossary\n\n## Terms\n\nT.\n",
            })
            write(project / "specification/requirements/README.md", self.PAGE)
            report = check_references(definition, store=store)
            mine = [item for item in report["breaches"] if item["path"] == "specification/requirements/README.md"]
            self.assertEqual([(item["line"], item["kind"], item["text"]) for item in mine], [
                (3, "dead-citation", "spec_method, design records"),
                (4, "dead-citation", "Spec_Method, Reference binding"),
            ])
            self.assertIn("SPEC_METHOD, Design records", mine[0]["instead"])
            self.assertIn("SPEC_METHOD, Reference binding", mine[1]["instead"])


class LabelsPlacedByAnotherPlace(unittest.TestCase):
    """The rc.11 cut, item 2: a lettered or roman label after point, item, clause or criterion,
    placed by "of" and a page or section of the Product or a member, such as `point (iii) of the
    safety page`, is a position, also where it wraps: the label is the element's id only in the
    section that writes it. Its message says to give the element an id and cite it. A label of
    an outside thing, a lone noun that names no part of a page, and a label placed by a link,
    which is not resolved, are lawful; the citing section writes none of these labels."""

    PAGE = (
        "# Fees\n\n"
        "As point (iii) of the safety page states, boats wait.\n"  # 3
        "Item (b) of SPEC_METHOD holds; criterion (a) of the fees section holds.\n"  # 4
        "As clause (b) of the Harbours Act states, boats wait.\n"  # 5 lawful
        "Under clause (b) of the lease the fee is due.\n"  # 6 lawful
        "Item (b) of [Rules](safety.md#rules) holds.\n"  # 7 lawful: placed by a link, not resolved
        "As point (ii) of the safety\npage states, boats wait.\n"  # 8, wrapped
    )

    def test_a_label_placed_by_a_page_is_a_position_and_one_of_an_outside_thing_is_not(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / "specification/requirements/safety.md",
                  "# Safety\n\n## Rules\n\n- (i) Wear a vest.\n- (ii) Stay clear.\n- (iii) Wait.\n")
            write(root / "specification/requirements/fees.md", self.PAGE)
            report = check_references(definition)
            # a label placed by a page is read from prose: a note, whose message names the repair
            mine = [item for item in report["notes"] if item["path"] == "specification/requirements/fees.md"]
            self.assertEqual(sorted((item["line"], item["kind"], item["text"]) for item in mine), [
                (3, "ordinal", "point (iii)"), (4, "ordinal", "Item (b)"), (4, "ordinal", "criterion (a)"),
                (8, "ordinal", "point (ii)"),
            ])
            for item in mine:
                self.assertIn("; if it does, give the element an id", item["instead"])
            self.assertEqual(reference_binding._lettered(self.PAGE)[0], set())


class LicenceAndReleaseNoteByDeclaration(unittest.TestCase):
    """The rc.11 cut, item 4: on a surface where no name exempts a page, a file named as a
    licence or notice is third-party text where the package manifest of the package that holds
    it declares the package's licence in a `license` field, as the method's plugin manifests and
    Builder's `package.json` do; a page on a common HOW or implementation surface that declares
    `Kind: release note` near its top is the release's record, one in a Product. A licence no
    manifest declares, a note that declares nothing, a declaration on a WHAT page and a second
    declaring page are not."""

    LICENCE = "\n   Apache License\n   Version 2.0, January 2004\n\n   1. Definitions, Sections 1 through 9.\n"
    NOTE = ("# Widget 2.4.0\n\nKind: release note\n\nIts predecessor is 2.3.1 (commit "
            "`b2e21ad0a2bab04e59afd5246b990da992417047`); see the table above.\n")

    def product(self, root: Path) -> Path:
        definition = product(root)
        record_adoption(definition)
        document = json.loads(definition.read_text(encoding="utf-8"))
        document["how"]["common"] = ["./payload/plugins/", "./payload/release/"]
        write(definition, json.dumps(document, indent=2) + "\n")
        write(root / "payload/plugins/spec/.claude-plugin/plugin.json",
              json.dumps({"name": "spec", "license": "Apache-2.0"}, indent=2) + "\n")
        write(root / "payload/plugins/spec/LICENSE", self.LICENCE)
        write(root / "payload/plugins/bare/.claude-plugin/plugin.json", json.dumps({"name": "bare"}, indent=2) + "\n")
        write(root / "payload/plugins/bare/LICENSE", self.LICENCE)
        write(root / "payload/release/release-note.md", self.NOTE)
        write(root / "payload/release/CHANGELOG.md", "# Changes\n\nWidget 2.4.0 follows 2.3.1.\n")
        return definition

    def test_a_declared_licence_and_note_have_their_standing_and_the_others_do_not(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            report = check_references(definition)
            self.assertEqual(report["invalid"], [])
            self.assertIn("payload/plugins/spec/LICENSE", report["places"]["third-party-text"])
            self.assertIn("payload/release/release-note.md", report["places"]["release-record"])
            self.assertEqual(sorted((path, line, kind) for path, line, kind, _ in lines_of(report)), [
                ("payload/plugins/bare/LICENSE", 3, "release-version"),
                ("payload/plugins/bare/LICENSE", 5, "section-number"),
                ("payload/release/CHANGELOG.md", 3, "release-version"),
                ("payload/release/CHANGELOG.md", 3, "release-version"),
                ("payload/release/release-note.md", 5, "ordinal"),
            ])

    def test_a_package_manifest_through_a_symlink_declares_no_licence(self) -> None:
        """T-012's recheck, R2: a package manifest that was a symlink below the root was read through it, so the
        report listed it as not read while its target's `license` field exempted the licence beside it, and a breach
        there passed. A manifest that is a symlink below the root, or lies below one, declares nothing, wherever it
        points: the package declares no licence, the licence file is checked, and the symlink is listed as not read."""
        declaring = json.dumps({"name": "vendor", "license": "Apache-2.0"}) + "\n"
        for case, link, target in (
                ("a package.json to a manifest outside the root", "package.json", "../elsewhere/package.json"),
                ("a package.json to a declaring manifest inside the root", "package.json",
                 "../spec/.claude-plugin/plugin.json"),
                ("a plugin directory that is a symlink", ".claude-plugin", "../spec/.claude-plugin")):
            with self.subTest(case=case), tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary) / "product"
                definition = self.product(root)
                write(Path(temporary) / "elsewhere/package.json", declaring)
                vendor = root / "payload/plugins/vendor"
                write(vendor / "LICENSE", self.LICENCE)
                (vendor / link).symlink_to(target if "outside" not in case else Path(temporary) / "elsewhere/package.json")
                self.assertTrue((vendor / link).resolve().exists(), case)
                report = check_references(definition)
                self.assertEqual(report["invalid"], [])
                self.assertIn({"path": f"payload/plugins/vendor/{link}", "reason": "symlink"}, report["not_read"])
                self.assertNotIn("payload/plugins/vendor/LICENSE", report["places"]["third-party-text"])
                self.assertIn("payload/plugins/spec/LICENSE", report["places"]["third-party-text"])
                self.assertEqual(sorted((line, kind) for path, line, kind, _ in lines_of(report)
                                        if path == "payload/plugins/vendor/LICENSE"),
                                 [(3, "release-version"), (5, "section-number")])

    def test_a_declaration_on_a_what_page_and_a_second_declaring_page_are_not_the_record(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            write(root / "specification/requirements/notes.md", self.NOTE)
            found = sorted((path, kind) for path, _, kind, _ in lines_of(check_references(definition)))
            self.assertIn(("specification/requirements/notes.md", "release-version"), found)
            self.assertIn(("specification/requirements/notes.md", "content-digest"), found)
            write(root / "payload/release/second/release-note.md", self.NOTE)
            report = check_references(definition)
            self.assertEqual(report["invalid"], [{
                "path": "payload/release/second/release-note.md",
                "reason": "a second page declares Kind: release note, after payload/release/release-note.md; "
                          "a Product's pages hold one release note, so remove the declaration from one of them",
            }])


class ShippedPagesKeepTheRule(unittest.TestCase):
    """The second cold review's findings 1, 3, 10, 11 and 12 on the shipped pages: the work loop
    names the check, no page shows a form the rule forbids, the interpreter is stated once, the
    rule's wording is true, and the small matters are repaired."""

    @staticmethod
    def words(relative: str) -> str:
        return " ".join((SOURCE / relative).read_text(encoding="utf-8").split())

    @staticmethod
    def section(relative: str, anchor: str) -> str:
        read = page_model.of((SOURCE / relative).read_text(encoding="utf-8"))
        lines = read.lines
        inside = read.sections({anchor})
        return " ".join(" ".join(line for number, line in enumerate(lines, 1) if number in inside).split())

    def test_the_work_loop_names_the_check(self) -> None:
        for relative, anchor in (
            ("standards/SDLC_DEFAULTS.md", "verification-and-stopping"),
            ("plugins/spec/skills/stdo-work/SKILL.md", "construct-and-prove"),
            ("plugins/spec/skills/stdo-ticket/SKILL.md", "procedure"),
            ("plugins/spec/skills/stdo-review/SKILL.md", "evaluate"),
        ):
            text = self.section(relative, anchor)
            self.assertIn("check-references", text, relative)
            self.assertIn("--cited", text, relative)
        frames = json.loads((SOURCE / "standards/frames/FRAME_INPUTS.json").read_text())
        routes = {route["anchor"]: route["acquire"]
                  for frame in frames["frames"] if frame["id"] == "ticket-build" for route in frame["routes"]}
        self.assertEqual(routes.get("citing-and-checking"), "read_first")

    def test_the_building_frames_read_citing_and_checking_first_within_the_limits(self) -> None:
        """REPAIR11 B7 and R-B4: ticket-build and member-build-assess read SPEC_METHOD, Citing and
        checking first, and each stays within the limits the frame index states (20000 bytes read
        first, 44000 adopted alone), which are not raised."""
        inputs = json.loads((SOURCE / "standards/frames/FRAME_INPUTS.json").read_text(encoding="utf-8"))
        self.assertIn("A read-first set holds at most 20000 bytes.", inputs["limits"])
        self.assertIn("Adopting a declaration alone reads at most 44000 bytes: the common parts, its page and its "
                      "read-first set.", inputs["limits"])
        frames = {frame["id"]: frame for frame in inputs["frames"]}
        for name in ("ticket-build", "member-build-assess"):
            with self.subTest(frame=name):
                frame = frames[name]
                acquire = {route["anchor"]: route["acquire"] for route in frame["routes"]}
                self.assertEqual(acquire.get("citing-and-checking"), "read_first")
                self.assertLessEqual(frame["size"]["read_first_bytes"], 20000)
                self.assertLessEqual(frame["size"]["adopt_alone_bytes"], 44000)
        self.assertIn("the `bootstrap`, `ticket-build` and `member-build-assess` frames",
                      self.words("release/release-note.md"))

    def test_the_agent_route_keeps_the_alias_and_the_names_record(self) -> None:
        """REPAIR11 B1 and R-B1: each route that tells an actor to edit pages and run the check
        says, in one sentence, that a renamed heading keeps its earlier anchor as an alias on the
        line after it, so no citer changes, and that `stdo retarget` rewrites the citers of a
        moved or renamed page; and each place that tells it to run the check says to run
        `stdo record-names --write`, then the check."""
        guide = (SOURCE / "plugins/spec/references/GETTING_STARTED.md").read_text(encoding="utf-8")
        opening = " ".join(guide[:guide.index("\n## Contents\n")].split())
        edits = {
            "SDLC default": self.section("standards/SDLC_DEFAULTS.md", "verification-and-stopping"),
            "work skill": self.section("plugins/spec/skills/stdo-work/SKILL.md", "construct-and-prove"),
            "New Project": self.section("plugins/spec/references/GETTING_STARTED.md", "new-project"),
        }
        checks = {
            **edits,
            "existing Product": opening,
            "release note": self.section("release/release-note.md", "pages-bind-by-name"),
        }
        for name, text in edits.items():
            with self.subTest(route=name):
                self.assertRegex(text, r"renamed heading keeps its earlier anchor as an alias on the line "
                                       r"directly after it, so no citer changes", name)
                self.assertRegex(text, r"`stdo retarget[^`]*` rewrites the citers of a moved or renamed page", name)
        for name, text in checks.items():
            with self.subTest(route=name):
                self.assertRegex(text, r"runs? `stdo record-names[^`]*--write`, then `stdo check-references", name)

    def test_no_shipped_page_shows_a_forbidden_form(self) -> None:
        report = check_references(SOURCE.parents[1] / "stdo_3.json", [SOURCE])
        self.assertEqual([(item["path"], item["line"], item["text"]) for item in report["breaches"]], [])
        self.assertNotIn("step 5B", self.words("standards/EXECUTIVE_BASELINE.md") + self.words("standards/EVALUATION.md"))
        self.assertNotRegex(self.words("standards/README.md"), r"how one project binds to the method: 1 overlay")

    def test_the_interpreter_is_stated_once(self) -> None:
        guide = (SOURCE / "plugins/spec/references/GETTING_STARTED.md").read_text(encoding="utf-8")
        self.assertNotRegex(guide, r"python3\.\d+|CPython 3\.\d+|Python 3\.\d+")
        prerequisites = self.section("plugins/spec/references/GETTING_STARTED.md", "prerequisites")
        for word in ("macOS", "Linux", "--version", "STDO_PYTHON"):
            self.assertIn(word, prerequisites)
        self.assertIn("release-note.md#distribution", prerequisites)
        self.assertNotRegex(self.words("plugins/spec/references/COORDINATED_HANDOFF.md"), r"Python 3\.\d+")
        self.assertNotIn("also runs on the system Python", self.words("release/release-note.md"))
        # the one binding place: the release note's Distribution names the CPython and what else runs
        distribution = self.section("release/release-note.md", "distribution")
        self.assertEqual(len(re.findall(r"CPython 3\.\d+", self.words("release/release-note.md"))), 1)
        self.assertRegex(distribution, r"CPython 3\.\d+")
        self.assertRegex(distribution, r"template copy.*basis bind.*read_basis\.py")

    def test_the_rule_wording_is_true(self) -> None:
        for relative in ("standards/SPEC_METHOD.md", "plugins/spec/references/GETTING_STARTED.md",
                         "standards/templates/README.md", "release/release-note.md"):
            text = self.words(relative)
            self.assertIn("two ways to cite a place", text, relative)
            self.assertNotRegex(text, r"two (?:citation )?forms", relative)
            self.assertNotIn("[PRODUCT, Product terms]", text, relative)
        self.assertIn("heading's words as written, capitals included", self.words("standards/SPEC_METHOD.md"))

    def test_the_small_matters(self) -> None:
        # REPAIR11 B2: the New Project route sends an author to Citing and checking, not to the
        # Reference check, which states what the check reads
        new_project = self.section("plugins/spec/references/GETTING_STARTED.md", "new-project")
        self.assertIn("SPEC_METHOD.md#citing-and-checking)", new_project)
        self.assertNotIn("PRODUCT_DEFINITION.md#reference-check", new_project)
        template = self.words("standards/templates/requirements/README_TEMPLATE.md")
        self.assertNotIn("00-starter.md", template)
        self.assertNotIn("`SPEC_METHOD.md`", template)
        self.assertIn("SPEC_METHOD, Requirement categories and classification", template)

    # The forms the rule forbids that the Reference check shows as examples, from the third cold
    # review's list of examples a model could copy (rc.10-cold, selfcheck-bad-examples.txt) and the
    # forms the section names since.
    FORBIDDEN_EXAMPLES = (
        "REQ-LOAN-099", "REQ-LOAN-001", "REQ-STOK-002", "REQ-STOCK-002", "REQ-FOO-001", "GLOSARY",
        "the former", "the latter", "Release 2", "#9-evidence", "#notes-1", "SPEC_METHOD 9", "EVALUATION 4.2",
        "as described in 4.2", "see 3.1", "Larder 2", "SQLite v3", "larder-1.2.md", "L10-L20",
        "#/constitution/entrypoints/0", "the paragraph before", "the table above the requirements",
        "the requirement that follows", "earlier in this page", "the waiver later on", "the value listed first",
        "Python 3.13", "SQLite 3.45", "macOS 14.5", "Larder 1.0", "the third alert kind",
        "step 3 of the allocation procedure", "the files below", "stable-v1",
        "spec_method, design records", "point (iii) of the safety page",
    )

    def test_the_reference_check_shows_each_forbidden_form_in_code(self) -> None:
        """REPAIR11 B2 and the Executive's ruling on the section's shape: in PRODUCT_DEFINITION,
        Reference check, a forbidden form is described in words, and shown only in the one bounded
        part titled as the forms the check reports, there in a code span, never in running prose a
        model could copy."""
        text = self.section("standards/PRODUCT_DEFINITION.md", "reference-check")
        bounded = self.section("standards/PRODUCT_DEFINITION.md", "forms-the-check-reports")
        self.assertTrue(bounded and text.endswith(bounded), "the bounded part closes the section")
        outside = text[: len(text) - len(bounded)]
        self.assertEqual([example for example in self.FORBIDDEN_EXAMPLES if example in outside], [])
        spans = [match.span(2) for match in re.finditer(r"(`+)(.+?)\1", bounded)]
        prose = []
        for example in self.FORBIDDEN_EXAMPLES:
            for match in re.finditer(re.escape(example), bounded):
                if not any(start <= match.start() and match.end() <= end for start, end in spans):
                    prose.append(bounded[max(0, match.start() - 40): match.end() + 20])
        self.assertEqual(prose, [])
        # what an author writes and what fails come first: the two classes, then the table of kinds
        self.assertLess(text.index("A note is what the check finds by matching words or values in free text"),
                        text.index("| Kind | A breach | A note |"))
        self.assertIn("repair each breach and read each note once",
                      self.section("standards/SPEC_METHOD.md", "citing-and-checking"))

    def test_no_known_limit_remains_but_the_two_the_executive_accepted(self) -> None:
        """REPAIR11 B4 and R-B2: what was stated as a known limit is built; the check's scope,
        code and data that are not prose, is stated once in present tense; the two things the
        check does not decide are stated in two sentences with what an author does instead, and
        in the release note in one; "Release 2" is reported."""
        guide = SOURCE / "standards/PRODUCT_DEFINITION.md"
        self.assertNotIn("known-limits", {
            reference_binding._anchor_slug(title) for _, title in reference_binding._headings(page_model.of(guide.read_text()))
        })
        check = self.section("standards/PRODUCT_DEFINITION.md", "reference-check")
        note = self.words("release/release-note.md")
        for text in (check, note):
            self.assertNotRegex(text.lower(), r"known limit|these limits|pass unreported|stay the author's")
        self.assertIn("a citation written whole inside code, a comment in a code file and a string in a JSON file "
                      "other than a Product Definition are code or data", check)
        accepted = re.search(r"Two things only meaning tells apart from domain prose, and the check does not decide "
                             r"them: ([^.]*)\. (An author cites such a thing by its id or by a link to its heading[^.]*)\.",
                             check)
        self.assertIsNotNone(accepted)
        self.assertIn("`the third alert kind`", accepted[1])
        self.assertIn("prose that names a section's subject without a citation form", accepted[1])
        self.assertRegex(note, r"The check does not decide two things that only meaning tells apart from domain prose, "
                               r"[^.]*; an author cites such a thing by its id or by a link")
        self.assertIn("`Release 2`", check)
        self.assertIn("`a recipe card lists step 1`", check)
        self.assertIn("stdo record-names --definition <definition> --write", check)
        self.assertNotIn("#known-limits", note)

    def test_the_release_note_and_the_plugin_licence_carry_their_standing(self) -> None:
        """The rc.11 cut, item 4: the shipped release note declares itself the release's note,
        each plugin manifest declares the licence its package holds, and Reference check states
        both standings."""
        self.assertTrue(reference_binding._declares_release_note((SOURCE / "release/release-note.md").read_text()))
        for directory in (".claude-plugin", ".codex-plugin"):
            manifest = json.loads((SOURCE / "plugins/spec" / directory / "plugin.json").read_text())
            self.assertEqual(manifest["license"], "Apache-2.0")
        check = self.section("standards/PRODUCT_DEFINITION.md", "reference-check")
        self.assertIn("declares `Kind: release note` near its top", check)
        self.assertIn("declares the package's licence in a `license` field", check)

    def test_the_heading_map_is_shipped_generated_and_current(self) -> None:
        """Finding 9: the payload ships the map from the predecessor's numbered headings,
        marked generated, with how it is generated stated, and its generator finds it current."""
        v3 = SOURCE.parents[1]
        shipped = SOURCE / "plugins/spec/references/HEADING_MAP.md"
        text = shipped.read_text(encoding="utf-8")
        self.assertIn("| SPEC_METHOD | 9. Evidence | `9-evidence` | SPEC_METHOD | Evidence of claims | `evidence-of-claims` |",
                      text)
        # REPAIR11 B5: every numbered heading of the predecessor, at every level, of its standards,
        # its frame pages and its plugin pages, has a row
        self.assertIn("| frames/bootstrap | 2. Required definition relations | `2-required-definition-relations` "
                      "| PRODUCT_DEFINITION | Required definition relations | `required-definition-relations` |", text)
        self.assertIn("| EXECUTIVE_BASELINE | 5A. Candidate does not require independent review |", text)
        self.assertIn("| plugins/spec/references/GETTING_STARTED | 1. Get Ready To Work | `1-get-ready-to-work` |", text)
        numbered = re.compile(r"^#{1,6}[ \t]+(?:\d+(?:\.\d+)+[A-Z]?[.)]?|\d+[A-Z]?[.)]|\d+)\s")
        tag, repository = "specification_methodology/v3.1.0-rc.3", v3.parents[1]
        tree = subprocess.run(["git", "-C", str(repository), "ls-tree", "-r", "--name-only", tag, "--",
                               "specification_methodology/v3/standards", "specification_methodology/v3/plugins"],
                              capture_output=True, text=True, check=True).stdout.split()
        expected = 0
        for name in tree:
            if name.endswith(".md"):
                shown = subprocess.run(["git", "-C", str(repository), "show", f"{tag}:{name}"],
                                       capture_output=True, text=True, check=True).stdout
                fence = None
                for line in shown.splitlines():
                    mark = re.match(r"^ {0,3}(`{3,}|~{3,})", line)
                    if mark:
                        fence = mark[1][0] if fence is None else (None if fence == mark[1][0] else fence)
                    elif fence is None and numbered.match(line):
                        expected += 1
        self.assertEqual(text.count("\n| ") - 1, expected)
        self.assertIn("generate_heading_map.py", text)
        attributes = (v3 / ".gitattributes").read_text(encoding="utf-8")
        self.assertIn("build_tenants/common/plugins/spec/references/HEADING_MAP.md linguist-generated", attributes)
        generator = v3 / ".ai-workspace/common-build/heading-map/generate_heading_map.py"
        completed = subprocess.run([sys.executable, "-B", str(generator), "--check"],
                                   capture_output=True, text=True, timeout=120, check=False)
        self.assertEqual(completed.returncode, 0, completed.stderr)
        self.assertIn("HEADING_MAP", self.words("standards/PRODUCT_DEFINITION.md"))



    def test_the_signature_clause_reference_names_the_present_anchor(self) -> None:
        """The fourth cold review's 5, as the Executive ruled: the value TRAVERSAL_OCCURRENCE fixes
        for `calculus_signature_schema_clause_ref` ends with the anchor AXIOMATIC_CALCULUS's
        Signature heading has now, never the numbered anchor of the earlier release."""
        targets = reference_binding._Targets()
        self.assertIn("signature", targets.anchors(SOURCE / "standards/AXIOMATIC_CALCULUS.md") or ())
        clause = re.sub(r"\s+", " ", (SOURCE / "standards/TRAVERSAL_OCCURRENCE.md").read_text(encoding="utf-8"))
        self.assertIn("`calculus_signature_schema_clause_ref` is that exact member URI plus `#signature`", clause)
        self.assertNotIn("#2-signature", clause)

    def test_fragments_in_the_shipped_pages_code_spans_resolve(self) -> None:
        """The fourth cold review's 5: a code span that names a standard's heading,
        `MEMBER.md#anchor`, names one the standard holds; a numbered anchor in a code span stands
        only as the earlier release's anchor the heading map describes or as a form the
        part of Reference check that shows the forms the check reports."""
        standards = SOURCE / "standards"
        targets = reference_binding._Targets()
        found: list[tuple[str, int, str]] = []
        for page in sorted(SOURCE.rglob("*.md")):
            relative = page.relative_to(SOURCE).as_posix()
            text = page.read_text(encoding="utf-8")
            forms = (page_model.of(text).sections({"forms-the-check-reports"})
                     if relative == "standards/PRODUCT_DEFINITION.md" else set())
            for match in re.finditer(r"`([^`\n]*#[A-Za-z0-9][\w.-]*)`", text):
                line = text.count("\n", 0, match.start()) + 1
                path, _, anchor = match[1].rpartition("#")
                member = re.fullmatch(r"(?:\.\./)*(?:standards/)?([A-Z][A-Z0-9_]*)\.md", path)
                if member and (standards / f"{member[1]}.md").is_file():
                    if anchor not in (targets.anchors(standards / f"{member[1]}.md") or ()):
                        found.append((relative, line, match[1]))
                elif not path and re.match(r"\d", anchor):
                    if relative == "plugins/spec/references/HEADING_MAP.md" or line in forms:
                        continue
                    found.append((relative, line, match[1]))
        self.assertEqual(found, [])

    def test_getting_started_lists_its_sections_in_their_order(self) -> None:
        """The fourth cold review's smaller findings: the contents list of Getting Started names
        each of its sections, in the order the page holds them."""
        read = page_model.of((SOURCE / "plugins/spec/references/GETTING_STARTED.md").read_text(encoding="utf-8"))
        lines = read.lines
        contents = read.sections({"contents"})
        listed = [anchor for number in sorted(contents) for anchor in re.findall(r"\]\(#([\w-]+)\)", lines[number - 1])]
        at = {anchor: number for number, anchor, _ in reference_binding._heading_names(read)}
        self.assertEqual(listed, sorted(listed, key=lambda anchor: at[anchor]))
        top = [anchor for number, anchor, _ in reference_binding._heading_names(read)
               if lines[number - 1].startswith("## ") and anchor != "contents"]
        self.assertEqual([anchor for anchor in listed if anchor in top], top)

    def test_the_bootstrap_block_names_the_two_commands_of_the_route(self) -> None:
        """The fourth cold review's 7: the block bootstrap writes into AGENTS.md and CLAUDE.md
        names `stdo record-names --write`, then `stdo check-references`, and stays small."""
        blocks = []
        for name in ("AGENTS_TEMPLATE.md", "CLAUDE_TEMPLATE.md"):
            text = (SOURCE / "standards/templates" / name).read_text(encoding="utf-8")
            blocks.append(text[text.index(BOOTSTRAP_START) : text.index(BOOTSTRAP_END) + len(BOOTSTRAP_END)])
        self.assertEqual(blocks[0], blocks[1])
        block = " ".join(blocks[0].split())
        written = block.index("`stdo record-names --definition <definition> --write`")
        self.assertLess(written, block.index("`stdo check-references --definition <definition>`"))
        self.assertLessEqual(len(blocks[0].encode("utf-8")), 2048)

    def test_the_migration_names_the_selector_and_the_construction_basis_is_explained(self) -> None:
        """The fourth cold review's smaller findings: the migration's first step gives the
        selector's literal value, in the form Getting Started's New Project binds, and the
        release note says what its construction basis means for a Product."""
        note = self.words("release/release-note.md")
        line = re.match(r"# STDO (\d+\.\d+\.\d+)", (SOURCE / "release/release-note.md").read_text())[1]
        moving = self.section("release/release-note.md", "moving-an-existing-product")
        self.assertIn(f"set `constitution.stdo.selector` to this line's selector, `stdo://channels/{line}`, by hand",
                      moving)
        self.assertIn('stdo["selector"] = "stdo://channels/" + line',
                      (SOURCE / "plugins/spec/references/GETTING_STARTED.md").read_text())
        self.assertIn("The method's construction basis remains STDO 3.0.4: the method's own source project follows "
                      "that release's rules while it builds this one, and a Product that adopts this release binds "
                      "this release alone.", note)

class LinkSyntax(unittest.TestCase):
    """The owner's independent reviewer's link findings: the check, `--cited`, `stdo retarget`
    and `stdo record-names` read links by one reader, by CommonMark's rules. A label that holds
    brackets, a destination in angle brackets, an escaped bracket and a reference link are links
    like any other; text written as a link that CommonMark reads as plain text, such as a path
    with a space outside angle brackets, is reported with the angle form; and a move to a path
    with a space is rewritten as a link that the check resolves."""

    PRODUCT = "# Product\n\n## Frames\n\nThe frames.\n\n## Product Owner\n\nThe secretary.\n\n## Notes\n\nOn paper.\n"

    def project(self, root: Path, page: str) -> Path:
        definition = product(root)
        record_adoption(definition)
        write(root / "specification/PRODUCT.md", self.PRODUCT)
        write(root / "specification/requirements/probe.md", page)
        record_names(definition, write=True)
        return definition

    def test_a_label_with_brackets_cites_as_any_link(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root, (
                "# Probe\n\nThe [Owner [draft]](#absent) holds.\n\nThe [Owner [draft]](../missing.md) holds.\n\n"
                "The [Owner [draft]](../PRODUCT.md#product-owner) holds.\n\n"
                "An [escaped \\] label](../PRODUCT.md#nowhere) holds.\n\n"
                "A [reference][owner] holds.\n\n[owner]: ../PRODUCT.md#gone-owner\n"
            ))
            report = check_as_found(definition)
            self.assertEqual(
                [(line, text) for path, line, kind, text in lines_of(report) if kind == "dead-citation"],
                [(3, "#absent"), (5, "../missing.md"), (9, "../PRODUCT.md#nowhere"), (13, "../PRODUCT.md#gone-owner")],
            )
            listing = cited_by(definition, "specification/PRODUCT.md#product-owner")
            self.assertEqual([(item["path"], item["line"], item["form"]) for item in listing["citations"]],
                             [("specification/requirements/probe.md", 7, "link")])

    def test_an_angle_bracket_link_is_one_citation_that_retarget_rewrites(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root, (
                "# Probe\n\nAn [owner](<../PRODUCT.md#product-owner>) and [notes](<../PRODUCT.md#notes> \"Notes\").\n"
            ))
            listing = cited_by(definition, "specification/PRODUCT.md")
            self.assertEqual([(item["line"], item["text"]) for item in listing["citations"]
                              if item["path"] == "specification/requirements/probe.md"],
                             [(3, "../PRODUCT.md#product-owner"), (3, "../PRODUCT.md#notes")])
            (root / "specification/product").mkdir()
            (root / "specification/PRODUCT.md").rename(root / "specification/product/PRODUCT.md")
            result = retarget(definition, "specification/PRODUCT.md", "specification/product/PRODUCT.md", write=True)
            self.assertEqual(result["not_changed"], [])
            self.assertIn("[owner](<../product/PRODUCT.md#product-owner>) and [notes](<../product/PRODUCT.md#notes> "
                          '"Notes")', (root / "specification/requirements/probe.md").read_text())
            report = check_as_found(definition)
            self.assertEqual((report["valid"], report["invalid"]), (True, []), render_text(report))

    def test_a_move_to_a_path_with_a_space_is_written_as_a_link(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root, "# Probe\n\nAn [owner](../PRODUCT.md#product-owner) holds.\n")
            (root / "specification/product page").mkdir()
            (root / "specification/PRODUCT.md").rename(root / "specification/product page/PRODUCT.md")
            report = check_as_found(definition)
            advice = next(item["instead"] for item in report["breaches"]
                          if item["path"] == "stdo_default.json" and item["kind"] == "dead-citation")
            # the command the message names, with the new page as one argument
            self.assertIn("retarget --definition stdo_default.json specification/PRODUCT.md <new page> --write", advice)
            result = retarget(definition, "specification/PRODUCT.md", "specification/product page/PRODUCT.md", write=True)
            self.assertEqual(result["not_changed"], [])
            self.assertIn("[owner](<../product page/PRODUCT.md#product-owner>)",
                          (root / "specification/requirements/probe.md").read_text())
            self.assertEqual(json.loads(definition.read_text())["what"]["product"],
                             "./specification/product page/PRODUCT.md")
            report = check_as_found(definition)
            self.assertEqual((report["valid"], report["invalid"]), (True, []), render_text(report))

    def test_text_written_as_a_link_that_renders_as_plain_text_is_reported(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            (root / "specification/product page").mkdir(parents=True)
            definition = self.project(root, "# Probe\n\nAn [owner](../product page/PRODUCT.md#product-owner) holds.\n")
            write(root / "specification/product page/PRODUCT.md", self.PRODUCT)
            document = json.loads(definition.read_text())
            document["what"]["specification"].append("./specification/product page/")
            write(definition, json.dumps(document, indent=2) + "\n")
            record_names(definition, write=True)
            found = [item for item in check_as_found(definition)["breaches"]
                     if item["path"] == "specification/requirements/probe.md"]
            self.assertEqual([(item["line"], item["kind"]) for item in found], [(3, "dead-citation")])
            self.assertIn("[owner](<../product page/PRODUCT.md#product-owner>)", found[0]["instead"])

    def test_text_written_as_a_link_is_listed_and_moved_with_its_page(self) -> None:
        """Text written as a link to a page is a citation of it, dead as written: `--cited` lists
        it and `stdo retarget` rewrites it, fragment and title kept, as a link that resolves."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            write(root / "specification/requirements/fee rules.md", "# Fee rules\n\n## Night fees\n\nNight.\n")
            definition = self.project(root, (
                '# Probe\n\nSee [nights](fee rules.md#night-fees "Nights") and [all](fee rules.md).\n'))
            listing = cited_by(definition, "specification/requirements/fee rules.md")
            self.assertEqual([(item["line"], item["text"]) for item in listing["citations"]],
                             [(3, "fee rules.md#night-fees"), (3, "fee rules.md")])
            (root / "specification/requirements/fee rules.md").rename(root / "specification/requirements/fee scales.md")
            result = retarget(definition, "specification/requirements/fee rules.md",
                              "specification/requirements/fee scales.md", write=True)
            self.assertEqual(result["not_changed"], [])
            self.assertIn('[nights](<fee scales.md#night-fees> "Nights") and [all](<fee scales.md>)',
                          (root / "specification/requirements/probe.md").read_text())
            record_names(definition, write=True)
            report = check_as_found(definition)
            self.assertEqual((report["valid"], report["invalid"]), (True, []), render_text(report))

    def test_heading_anchors_of_the_shipped_pages_are_unchanged_by_the_reader(self) -> None:
        """The reader reads a heading's links as their text, as the frame generator's rule did:
        every heading anchor of every shipped page is the anchor the earlier pattern gave."""
        import html as html_module
        import unicodedata

        earlier = re.compile(r"!?\[([^\]]*)\]\([^)]*\)")

        def before(title: str) -> str:
            value = earlier.sub(r"\1", html_module.unescape(title))
            value = re.sub(r"<[^>]*>", "", value).replace("`", "").lower()
            value = unicodedata.normalize("NFC", value)
            return re.sub(r"\s", "-", re.sub(r"[^\w\-\s]", "", value))

        count = 0
        for page in sorted(SOURCE.rglob("*.md")):
            for _, title in reference_binding._headings(page_model.of(page.read_text(encoding="utf-8"))):
                count += 1
                self.assertEqual(reference_binding._anchor_slug(title), before(title), (page, title))
        self.assertGreater(count, 1000)



class ReferenceFields(unittest.TestCase):
    """T-013 item 6 (F13): which strings of a Product Definition name a place, and how, is one table, generated
    from the schema of the Product's verified basis, or, without one, the table generated from the method's
    source schema and shipped with the manager; the check, --cited, retarget's plan and its rewrite read it."""

    rf = reference_fields
    SCHEMA = SOURCE / "standards/schemas/product-definition.schema.json"
    # the v2 source project's own schema, which types 42 fields as references, as v3.0.4's does
    EARLIER = Path(__file__).resolve().parents[1] / "specification/standards/schemas/product-definition.schema.json"
    NONE_OF_THE_PRODUCT = {("$schema",), ("constitution", "stdo", "source", "repository"),
                           ("constitution", "entrypoints", "*", "uri"), ("constitution", "agent_bootstrap", "entrypoint"),
                           ("local_constitution", "overrides", "*", "overrides", "*")}

    def test_the_shipped_table_is_the_one_the_reader_generates_from_the_source_schema(self) -> None:
        from stdo_toolchain import reference_fields_shipped
        generated = self.rf.module_text(self.rf.fields(json.loads(self.SCHEMA.read_text(encoding="utf-8"))))
        self.assertEqual(generated, Path(reference_fields_shipped.__file__).read_text(encoding="utf-8"))
        output = io.StringIO()
        with contextlib.redirect_stdout(output):
            self.rf.main([str(self.SCHEMA)])
        self.assertEqual(output.getvalue(), generated)

    def test_each_schema_the_method_ships_gives_each_role_and_no_place_to_the_non_locators(self) -> None:
        for schema, count, locators in ((self.SCHEMA, 45, 40), (self.EARLIER, 42, 37)):
            with self.subTest(schema=schema):
                table = self.rf.FieldRoles(self.rf.fields(json.loads(schema.read_text(encoding="utf-8"))))
                self.assertEqual(len(table.fields), count)
                at = lambda path: tuple(0 if part == "*" else part for part in path)  # noqa: E731
                self.assertEqual(sum(table.locates(at(item.path)) for item in table.fields), locators)
                for item in table.fields:
                    self.assertEqual(table.locates(at(item.path)), item.path not in self.NONE_OF_THE_PRODUCT, item)
                # every role the table keys names a field the schema declares, where it declares it
                keys = {(item.carrier, item.local) for item in table.fields}
                absent = set(self.rf._ROLES) - keys
                self.assertEqual(absent, set() if count == 45 else {("#", ("what", "dependencies", "*")),
                                                                     ("buildTenant", ("fixtures", "*"))})
        surfaces = {item.path for item in self.rf.shipped().fields if item.role == self.rf.SURFACE}
        self.assertEqual(surfaces, {
            ("ticketing", "goals"), ("what", "intent"), ("what", "product"), ("what", "specification", "*"),
            ("what", "dependencies", "*"), ("how", "common", "*"), ("how", "build_tenants", "*", "design", "*"),
            ("how", "build_tenants", "*", "implementation", "*"), ("how", "build_tenants", "*", "fixtures", "*"),
            ("reference_frame_bases", "*", "uri"), ("constitution", "agent_bootstrap", "targets", "*"),
            ("composition", "*", "contracts", "*")})
        # a field no schema types as a reference is data
        self.assertIsNone(self.rf.shipped().role(("product", "name")))
        self.assertIsNone(self.rf.shipped().role(("what", "intent", 0)))

    def test_a_schema_the_reader_does_not_follow_is_refused_and_no_schema_falls_back(self) -> None:
        base = json.loads(self.SCHEMA.read_text(encoding="utf-8"))
        cases = {
            "patternProperties": {"patternProperties": {"^x": {"$ref": "#/$defs/referenceUri"}}},
            "prefixItems": {"prefixItems": [{"$ref": "#/$defs/referenceUri"}]},
            "if": {"if": {"type": "object"}},
            "not": {"not": {"type": "null"}},
            "a schema as `additionalProperties`": {"additionalProperties": {"$ref": "#/$defs/referenceUri"}},
            "the reference 'other.json#/x'": {"$ref": "other.json#/x"},
            "the reference '#/$defs/missing'": {"$ref": "#/$defs/missing"},
        }
        for words, extra in cases.items():
            with self.subTest(words=words):
                schema = json.loads(json.dumps(base))
                schema["properties"]["what"]["properties"]["extra"] = extra
                with self.assertRaisesRegex(ValueError, re.escape(words)):
                    self.rf.fields(schema)
                with tempfile.TemporaryDirectory() as temporary:
                    basis = Path(temporary)
                    write(basis / self.rf.SCHEMA_MEMBER, json.dumps(schema))
                    with self.assertRaisesRegex(StdoError, "is not one the reference reader reads"):
                        self.rf.for_basis(basis)
        self.assertIs(self.rf.for_basis(None), self.rf.shipped())
        with tempfile.TemporaryDirectory() as temporary:
            self.assertIs(self.rf.for_basis(Path(temporary)), self.rf.shipped())  # a basis that ships no schema

    def test_a_verified_basis_decides_which_fields_name_a_place_read_once_in_the_check_cited_and_retarget(self) -> None:
        """The basis's schema types a field the shipped table does not know, `what.glossary`: with the store
        that holds the basis verified, the check, --cited and retarget read it as a page of the Product; without
        a store it is data, as the shipped table reads it. The schema is read once in the check."""
        from unittest import mock
        from stdo_toolchain import util
        schema = json.loads(self.SCHEMA.read_text(encoding="utf-8"))
        schema["properties"]["what"]["properties"]["glossary"] = {"$ref": "#/$defs/referenceUri"}
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates(), BASIS_STANDARDS,
                                                     schema=(json.dumps(schema, indent=2) + "\n").encode())
            document = json.loads(definition.read_text(encoding="utf-8"))
            document["what"]["glossary"] = "./specification/requirements/glossary.md"
            write(definition, json.dumps(document, indent=2) + "\n")
            line = definition.read_text(encoding="utf-8").splitlines().index(
                '    "glossary": "./specification/requirements/glossary.md"') + 1
            shown = definition.relative_to(project).as_posix()
            self.rf._from_text.cache_clear()
            reads: collections.Counter[str] = collections.Counter()
            classified = util.classified_bytes

            def counted(path: Path) -> Any:
                reads[str(path)] += 1
                return classified(path)

            keep_names_current(definition, store)
            with mock.patch.object(util, "classified_bytes", counted):
                report = check_as_found(definition, store=store)  # one command
            schema_path = [path for path in reads if path.endswith(self.rf.SCHEMA_MEMBER)]
            self.assertEqual([reads[path] for path in schema_path], [1])
            self.assertEqual(self.rf._from_text.cache_info().misses, 1)
            self.assertIn((shown, line, "dead-citation", "./specification/requirements/glossary.md"), lines_of(report))
            self.assertNotIn(line, [item["line"] for item in check_references(definition)["breaches"]
                                    if item["path"] == shown])
            write(project / "specification/requirements/glossary.md", "# Glossary\n\nTerms.\n")
            listing = cited_by(definition, "specification/requirements/glossary.md", store=store)
            self.assertEqual([(item["path"], item["line"]) for item in listing["citations"]], [(shown, line)])
            self.assertEqual(cited_by(definition, "specification/requirements/glossary.md")["citations"], [])
            # retarget plans and writes the move of the field the basis types, and without the store leaves it, data
            (project / "specification/requirements/glossary.md").rename(project / "specification/requirements/terms.md")
            fields = lambda result: [item["line"] for item in result["changes"] if item["path"] == shown]  # noqa: E731
            self.assertEqual(fields(retarget(definition, "specification/requirements/glossary.md",
                                             "specification/requirements/terms.md")), [])
            self.assertEqual(fields(retarget(definition, "specification/requirements/glossary.md",
                                             "specification/requirements/terms.md", store=store)), [line])
            result = retarget(definition, "specification/requirements/glossary.md", "specification/requirements/terms.md",
                              write=True, store=store)
            self.assertIn(shown, result["written"])
            self.assertEqual(json.loads(definition.read_text())["what"]["glossary"], "./specification/requirements/terms.md")
            self.assertEqual(lines_of(check_references(definition, store=store)), [])


class MessageFunction(unittest.TestCase):
    """T-013 item 6 (F12): detection records each report's cause and writes no words; one function, `remedy`,
    writes every message from the cause and the state the check read before it, a case for each cause, and the
    text report and --json print that one message. Each branch's words are pinned here as they were written at
    detection before the cause was typed."""

    rb = reference_binding
    NAMES = {"_Scanned", "_NumberedHeading", "_OwnCitation", "_Dead", "_Namesake", "_DeadId", "_Double",
             "_GonePage", "_GoneName", "_GoneId", "_GoneBasis"}

    def message(self, cause: object, kind: str = "dead-citation", text: str = "FEE-009", finder: str = "citation",
                guess: bool = False, line: int = 3, before: object = None) -> str:
        report = self.rb.Breach("p.md", line, kind, text, False, cause, finder, guess)
        return self.rb.remedy(report, before if before is not None else self.rb.Before())

    def test_every_cause_has_a_case_and_any_other_value_raises(self) -> None:
        causes = set(self.rb.Cause.__args__)
        self.assertEqual({cause.__name__ for cause in causes}, self.NAMES)
        source = __import__("inspect").getsource(self.rb.remedy)
        for cause in causes:
            self.assertIn(f"case {cause.__name__}(", source)

        class Unhandled:
            pass

        with self.assertRaisesRegex(TypeError, "no message is written for the cause"):
            self.message(Unhandled())
        with self.assertRaisesRegex(TypeError, "dead id of the form 'other'"):
            self.message(self.rb._DeadId("other", "FEE-009"))
        with self.assertRaisesRegex(TypeError, "citation's reason of the form 'other'"):
            self.rb._why_advice(self.rb._Why("other", "x"))
        # a report read before its message is written is a defect, never a message
        report = self.rb.Breach("p.md", 1, "dead-citation", "x", False, self.rb._GoneId("x"), "citation")
        with self.assertRaisesRegex(ValueError, "no message is written"):
            report.as_dict()

    def test_an_unhandled_cause_stops_the_check_as_a_defect_of_the_manager(self) -> None:
        from unittest import mock

        class Unhandled:
            pass

        scan = self.rb.scan_page

        def scanning(text: str, **options: Any) -> list[Any]:
            found = scan(text, **options)
            return found + [self.rb.Breach(options.get("shown", ""), 1, "ordinal", "x", False, Unhandled(), "text")]

        with tempfile.TemporaryDirectory() as temporary:
            definition = product(Path(temporary))
            with mock.patch.object(self.rb, "scan_page", scanning), contextlib.redirect_stderr(io.StringIO()):
                code, output = run_main_as_found("check-references", "--definition", str(definition), "--json")
        self.assertEqual(code, 2, output)
        self.assertIn("a defect of the manager, not of the Product, so nothing is judged: TypeError: no message is "
                      "written for the cause", output)

    def test_each_scan_report_shares_its_cause(self) -> None:
        text = ("# Notes\n\n## 1. Scope\n\nThe tool v1.2.3 and v2.0.1 and the first row and the second row.\n"
                "See section 2.4 and section 3.1.\n")
        found = scan_page(text, page=Path("notes.md"))
        self.assertGreater(len(found), 5)
        shared = {id(self.rb._SCANNED), id(self.rb._SCANNED_METHOD), id(self.rb._NUMBERED_HEADING)}
        self.assertTrue(all(id(report.cause) in shared for report in found), [report.cause for report in found])
        self.assertEqual([report.message for report in found], [""] * len(found))  # written by the check, once

    def test_each_branch_writes_its_words(self) -> None:
        rb, lead = self.rb, self.rb.NOTE_LEAD
        version = ("a third party's version lives in its binding place, a package manifest or the page "
                   "what.dependencies locates, and this Product's own version in its package manifest; name the "
                   "place, not the value")
        method = ("the method's release is named only at the basis, constitution.stdo of the Product Definition; "
                  "call it the basis, or cite its standard by name")
        doubt = "the check cannot tell from the words whose version this is; if the Product depends on it, "
        place = "the check cannot tell from the words whether this cites a place; if it does, "
        scanned = [
            (rb._SCANNED, "release-version", "v1.2.3", False, lead + version),
            (rb._SCANNED, "release-version", "v1.2.3", True, lead + doubt + version),
            (rb._SCANNED_METHOD, "release-version", "v1.2.3", True, lead + doubt + method),
            (rb._SCANNED, "release-version", "stdo v1.2.3", False, lead + method),
            (rb._SCANNED, "ordinal", "the first row", True, lead + place + rb.KINDS["ordinal"]),
            (rb._SCANNED, "ordinal", "item (b)", False, lead + rb._LABEL_ADVICE),
        ]
        for cause, kind, text, guess, words in scanned:
            with self.subTest(kind=kind, text=text, guess=guess, cause=cause):
                self.assertEqual(self.message(cause, kind, text, "text", guess), words)
        self.assertEqual(self.message(rb._SCANNED, "release-version", "4.5.6", "text", False,
                                      before=rb.Before(held_apart=frozenset({"4.5.6"}))),
                         lead + "a binding place of this Product holds 4.5.6; name that place, such as its package "
                         "manifest, not the value")
        self.assertEqual(self.message(rb._SCANNED, "numbered-anchor", '<a id="2-notes"></a>', "anchor"),
                         "remove this alias and cite the heading by its present anchor: a heading names its section "
                         "without a number, so a numbered anchor is kept as no alias")
        # a numbered heading: the rule's words, or, where its words alone are another heading's, words no other holds
        alone = rb.Before(page=page_model.of("# Notes\n\n## 1. Scope\n\nText.\n"))
        self.assertEqual(self.message(rb._NUMBERED_HEADING, "numbered-heading", "## 1. Scope", "heading",
                                      before=alone), rb.KINDS["numbered-heading"])
        taken = rb.Before(page=page_model.of("# Notes\n\n## 1. Scope\n\n## Scope\n\nText.\n"))
        words = self.message(rb._NUMBERED_HEADING, "numbered-heading", "## 1. Scope", "heading", before=taken)
        self.assertTrue(words.startswith(rb.KINDS["numbered-heading"] + ", in words no other heading of the page "
                                         "holds: written without its number, as Scope, "), words)
        own = [
            (rb._OwnCitation("Intake", "intake", True, True), "ordinal", place,
             "cite this page's heading by a same-page link, [Intake](#intake), which the check resolves and an alias "
             "keeps through a rename; a direction names a place an edit moves"),
            (rb._OwnCitation("Intake", "intake", True, False), "unlinked-citation",
             "the check cannot tell from the words whether this cites the heading; if it does, ",
             "cite this page's heading by a same-page link, [Intake](#intake), which the check resolves and an alias "
             "keeps through a rename"),
            (rb._OwnCitation("Exact fees", "exact-fees", False, True), "ordinal", place,
             'give the paragraph that opens with Exact fees an id, `<a id="exact-fees"></a>` at its opening, and '
             "cite it by a same-page link, [Exact fees](#exact-fees)"),
        ]
        for cause, kind, doubt_words, words in own:
            with self.subTest(cause=cause):
                self.assertEqual(self.message(cause, kind, "x", "text", True), lead + doubt_words + words)
        dead = [
            (rb._DeadId("label", "FEE-001", letter="c", under=("fees",)),
             "cite a label the section FEE-001 opens writes, or the element's own id: fees writes no label (c) at an "
             "element"),
            (rb._DeadId("label", "FEE-001", letter="c", under=("fees", "night-fees", "day-fees")),
             "cite a label the section FEE-001 opens writes, or the element's own id: fees and the sections under "
             "its heading, night-fees, day-fees, write no label (c) at an element"),
            (rb._DeadId("label", "FEE-001", letter="c", under=("fees", "a", "b"), writing=("a", "b")),
             "give each label under FEE-001's heading its own letter, or cite the element's own id: the sections a, "
             "b each write (c)"),
            (rb._DeadId("withdrawn", "FEE-009"),
             "cite an id a page declares: FEE-009 was withdrawn, as the names record lists, and an id once withdrawn "
             "is never declared again"),
            (rb._DeadId("near", "FEX-009", other="FEE-001"),
             "cite an id a page declares: no page of this Product declares FEX-009, whose form is one letter from a "
             "declared form; the nearest declared id is FEE-001"),
            (rb._DeadId("item", "FEE-009", other="- FEE-009: night", example="FEE-001"),
             "write the list item as `- FEE-009: night`, the form that declares an id at a list item, its id "
             "followed by a colon; or cite an id a page declares: no page of this Product declares FEE-009, an id "
             "of the form of FEE-001"),
            (rb._DeadId("undeclared", "FEE-009", example="FEE-001"),
             "cite an id a page declares, or declare this one at its element, a heading, a list item or a table's "
             "Id column: no page of this Product declares FEE-009, an id of the form of FEE-001"),
        ]
        for cause, words in dead:
            with self.subTest(cause=cause):
                self.assertEqual(self.message(cause), words)
        # in a heading's words, the heading's remedy, the alias first, before the same correction
        heading = page_model.of("# Notes\n\n## Fees under FEE-009\n\nText.\n")
        words = self.message(rb._DeadId("undeclared", "FEE-009", example="FEE-001", reading="fees-under-fee-009",
                                        written="FEE-009"), line=3, before=rb.Before(page=heading))
        self.assertIn('<a id="fees-under-fee-009"></a>', words)
        self.assertIn("no page of this Product declares FEE-009, an id of the form of FEE-001", words)
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            self.assertEqual(self.message(rb._Double(root / "specification/a.md", 4), "double-declaration", "FEE-001",
                                          "declaration", before=rb.Before(root=root)),
                             "cite it here, in a list item as `- FEE-001,`, and declare it once, at its element: "
                             "FEE-001 is declared also at specification/a.md:4")
        self.assertEqual(self.message(rb._Double(), "double-declaration", "FEE-001", "declaration"),
                         "give this element a new id, one no page declares and the names record does not list: "
                         "FEE-001 was withdrawn, as the names record lists, and an id once withdrawn is never "
                         "declared again")
        record = rb.Before(definition="stdo_default.json", holders={"fees": ["specification/b.md"]})
        gone = [
            (rb._GoneId("FEE-009"),
             "where its declaration was deleted by mistake, restore that line as the page's history holds it, at the "
             "element it declared, since an id is never renamed or reused and so is never declared at another "
             "element; where it was removed on purpose, repair the citers `--cited FEE-009` lists and drop it here "
             "with `stdo record-names --definition stdo_default.json --write --drop FEE-009`: the names record lists "
             "FEE-009 and no page declares it"),
            (rb._GoneBasis("TICKETS", "old-words"),
             "cite the heading of TICKETS that now holds what its citers rely on, `--cited TICKETS#old-words` lists "
             "them, and drop it here with `stdo record-names --definition stdo_default.json --write --drop "
             "TICKETS#old-words`: the names record lists old-words, which the basis's TICKETS holds under no name, "
             "and its citers' words bind no shorter heading of it"),
            (rb._GonePage("specification/a.md"),
             "where the definition's path to it is mistyped, correct it; where the page moved, `stdo retarget "
             "--definition stdo_default.json specification/a.md <new page> --write` rewrites its citers, the "
             "definition's fields among them, and drops it here; where that move re-bases the moved text's own "
             "relative links, add `--from-record` with the value `record-names --write --receipt specification/a.md` "
             "gave before the move, without which it holds and writes nothing; where it was removed on purpose, "
             "repair the citers "
             "`--cited specification/a.md` lists and drop it with `stdo record-names --definition stdo_default.json "
             "--write --drop specification/a.md`: the names record lists specification/a.md, which no declared "
             "surface reads now"),
            (rb._GonePage("specification/a.md", ("design/x.md:4",), ("design/y.md:2",),
                          (("design/z.md:7", "where its words would take #a"),)),
             "rewrite by hand each place that names it in the words of a heading, design/y.md:2, after writing that "
             "heading's anchor as an alias, <a id=\"<earlier anchor>\"></a>, on the line directly after it, beside any "
             "alias already there, since no command rewrites the words an anchor is made from; and each heading "
             "whose words name it where a rewrite of those words would take or move an address, keeping the words "
             "its anchor is made from, as a link whose label is those words does: design/z.md:7, where its words "
             "would take #a; and each place that names it in a form the check does not read, design/x.md:4; then, "
             "where the page moved, `stdo retarget --definition stdo_default.json specification/a.md <new page> "
             "--write` rewrites its citers and drops it here; where that move re-bases the moved text's own relative "
             "links, add `--from-record` with the value `record-names --write --receipt specification/a.md` gave "
             "before the move, without which it holds and writes nothing, and where it was removed on purpose, `stdo "
             "record-names --definition stdo_default.json --write --drop specification/a.md` drops it: the names "
             "record lists specification/a.md, which no declared surface reads now"),
            (rb._GoneName("specification/a.md", "fees"),
             "`stdo retarget --definition stdo_default.json specification/a.md#fees specification/b.md#fees --write` "
             "rewrites its citers and drops it here; where that move re-bases the moved text's own relative links, "
             "add `--from-record` with the value `record-names --write --receipt specification/a.md` gave before the "
             "move, without which it holds and writes nothing: fees is now in specification/b.md, and an alias names "
             "a place in its own page only"),
            (rb._GoneName("specification/a.md", "dues"),
             "where the heading was renamed, write its earlier anchor as an alias, <a id=\"dues\"></a>, on the line "
             "directly after it in specification/a.md, beside any alias already there, and every citer resolves; "
             "where it was removed on purpose, repair the citers `--cited specification/a.md#dues` lists and drop "
             "it here with `stdo record-names --definition stdo_default.json --write --drop specification/a.md#dues`: "
             "the names record lists dues, which specification/a.md holds under no name"),
        ]
        for cause, words in gone:
            with self.subTest(cause=cause):
                self.assertEqual(self.message(cause, finder="names-record", before=record), words)
        why = [
            (rb._Why("written", "the fees", "fees list.md"),
             "write the destination in angle brackets, [the fees](<fees list.md>): as written it is no link, since a "
             "link's destination holds a space only inside angle brackets, so it renders as plain text and cites "
             "nothing"),
            (rb._Why("own-page", "FEES", "../FEES.md", "the basis"),
             "FEES is no standard of the basis; a page of this Product is cited by a relative Markdown link, such as "
             "[FEES, <heading>](../FEES.md#<anchor>)"),
            (rb._Why("near", "TICKET", "TICKETS", "the basis"),
             "TICKET is no standard of the basis; the nearest is TICKETS"),
            (rb._Why("lower", "TICKETS", "Ticket States"),
             "write the heading's words as the heading writes them, capitals included, TICKETS, Ticket States: the "
             "plain form names a heading by its words as written"),
            (rb._Why("small", "TICKETS", "Ticket States"),
             "write the member's name in capitals and the heading's words as the heading writes them, TICKETS, "
             "Ticket States: the plain form names a member by its name as written"),
        ]
        for reason, words in why:
            with self.subTest(reason=reason):
                self.assertEqual(rb._why_advice(reason), words)
        self.assertEqual(rb._why_reason(why[0][0]), why[0][1].partition("): ")[2])

    def test_one_check_writes_each_cause_once_and_text_and_json_agree(self) -> None:
        from unittest import mock
        seen: list[str] = []
        written = self.rb.remedy

        def recording(report: Any, before: Any) -> str:
            seen.append(type(report.cause).__name__)
            return written(report, before)

        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / "specification/PRODUCT.md",
                  "# Product\n\n## Frames\n\nThe frames.\n\n## Notes\n\nOne.\n\n## Notes\n\nTwo.\n\n"
                  "## Gone soon\n\nText.\n")
            write(root / "specification/requirements/fees.md",
                  "# Fees\n\n- FEE-001: one fee\n- FEE-002: another\n\n## 1. Scope\n\nThe tool v1.2.3 is used (Frames).\n")
            write(root / "specification/requirements/old.md", "# Old\n\nText.\n")
            record_names(definition, write=True)
            write(root / "specification/PRODUCT.md",
                  "# Product\n\n## Frames\n\nThe frames.\n\n## Notes\n\nOne.\n\n## Notes\n\nTwo, as said (Frames).\n")
            write(root / "specification/requirements/fees.md",
                  "# Fees\n\n- FEE-001: one fee\n\n## 1. Scope\n\nThe tool v1.2.3 is used (Frames).\n")
            (root / "specification/requirements/old.md").unlink()
            write(root / "specification/requirements/more.md",
                  "# More\n\n- FEE-001: again\n\nSee [one](../PRODUCT.md#notes) and [two](../PRODUCT.md#notes-1), "
                  "[gone](missing.md), [soon](../PRODUCT.md#gone-soon), [old](old.md), FEE-002, FEE-007 and the "
                  "first row below.\n")
            with mock.patch.object(self.rb, "remedy", recording):
                code, text = run_main_as_found("check-references", "--definition", str(definition))
                json_code, output = run_main_as_found("check-references", "--definition", str(definition), "--json")
        self.assertEqual((code, json_code), (2, 2), text)
        report = json.loads(output)
        lines = text.splitlines()
        for item in report["breaches"] + report["notes"]:
            with self.subTest(item=item):
                written_line = f"{item['path']}:{item['line']}: {item['kind']}: {item['text']}: {item['instead']}"
                self.assertIn(written_line if item in report["breaches"] else "note: " + written_line,
                              [line.strip() for line in lines], text)
        # each report's message written once in each run, by `remedy`
        self.assertEqual(len(seen), 2 * (report["breach_count"] + report["note_count"]))
        self.assertEqual(set(seen), self.NAMES - {"_GoneBasis"})


class FourthColdReview(unittest.TestCase):
    """The fourth cold review of rc.11: a repair the check names never changes meaning and then
    passes, an ordinary edit that breaks a citation is reported, and lawful text in a code file
    is not reported."""

    PRODUCT = "# Product\n\n## Frames\n\nThe frames.\n\n## Product Owner\n\nThe secretary.\n\n## Notes\n\nOn paper.\n"

    def project(self, root: Path, pages: dict[str, str]) -> Path:
        definition = product(root)
        record_adoption(definition)
        write(root / "specification/PRODUCT.md", self.PRODUCT)
        for relative, text in pages.items():
            write(root / relative, text)
        record_names(definition, write=True)
        return definition

    def found(self, definition: Path, path: str) -> list[dict[str, Any]]:
        return [item for item in check_as_found(definition)["breaches"] if item["path"] == path]

    def passes(self, definition: Path) -> None:
        report = check_as_found(definition)
        self.assertEqual((report["valid"], report["invalid"]), (True, []), render_text(report))

    def test_a_page_never_read_is_not_said_to_have_moved(self) -> None:
        """1b: a link to a page that never existed, whose fragment another page holds, is told
        what is known: the page is not there and the names record does not list it. No other page
        is given as where it went, and `stdo retarget` without a new page refuses to guess, its reason
        the message's own. Since recheck-2 R5 neither names a command: a page the record does not list and a page
        another run already moved look alike, and a rerun of that move would re-base the moved
        page's own links again. `stdo retarget` given the page meant still rewrites the link; the
        message's own repair is the correction by hand."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            page = "specification/requirements/probe.md"
            definition = self.project(root, {
                "specification/requirements/water.md": "# Water\n\n## Pond water\n\nClear.\n",
                page: "# Probe\n\nSee [pond water](../ponds.md#pond-water).\n",
            })
            found = self.found(definition, page)
            self.assertEqual([(item["line"], item["kind"]) for item in found], [(3, "dead-citation")])
            advice = found[0]["instead"]
            self.assertNotIn("is now in", advice)
            self.assertNotIn("write [pond water](water.md", advice)
            self.assertTrue(advice.startswith("correct the path to the page meant"), advice)
            self.assertIn("the names record does not list it, so no move of it is known", advice)
            self.assertNotIn("water.md", advice)  # no other page is offered as the one meant
            self.assertNotIn("stdo retarget", advice)  # no move of it is known, so none is repeated
            before = (root / page).read_text()
            result = retarget(definition, "specification/ponds.md", write=True)
            self.assertEqual((result["changes"], result["written"]), ([], []))
            # its reason is the check's message, the correction by hand, from one function, and names no command
            self.assertEqual([(item["rule"], item["reason"]) for item in result["not_changed"]], [("no-move", advice)])
            self.assertEqual((root / page).read_text(), before)
            # the page meant is the author's: the correction by hand the message names, performed
            write(root / page, before.replace("../ponds.md#pond-water", "water.md#pond-water"))
            self.passes(definition)
            # and `stdo retarget` given that page rewrites the link as well, on the page as it stood
            write(root / page, before)
            code, text = run_main_as_found("retarget", "--definition", str(definition), "specification/ponds.md",
                                           "specification/requirements/water.md", "--write")
            self.assertEqual(code, 0, text)
            self.assertIn("[pond water](water.md#pond-water)", (root / page).read_text())
            self.passes(definition)

    def test_without_a_names_record_no_move_is_guessed(self) -> None:
        """1b, no record read: nothing says the page was ever read, so `stdo retarget` without a
        new page takes no page that holds the anchor as where it went."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            page = "specification/requirements/probe.md"
            definition = self.project(root, {
                "specification/requirements/water.md": "# Water\n\n## Pond water\n\nClear.\n",
                page: "# Probe\n\nSee [pond water](../ponds.md#pond-water).\n",
            })
            (root / "stdo_default.names.json").unlink()
            before = (root / page).read_text()
            result = retarget(definition, "specification/ponds.md", write=True)
            self.assertEqual((result["changes"], result["written"]), ([], []))
            self.assertIn("no names record is read to list specification/ponds.md, so no move of it is known",
                          " ".join(item["reason"] for item in result["not_changed"]))
            self.assertEqual((root / page).read_text(), before)

    def test_a_numbered_anchor_is_never_offered_or_kept_as_an_alias(self) -> None:
        """1c: a dead numbered anchor is told to cite the heading by its present anchor, never to
        write the numbered one as an alias; an alias line that is a numbered anchor is reported;
        and the names record's leftover numbered name leads with a lawful repair."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            page = "specification/requirements/probe.md"
            definition = self.project(root, {page: "# Probe\n\nSee [the notes](../PRODUCT.md#2-notes).\n"})
            found = self.found(definition, page)
            self.assertEqual([(item["line"], item["kind"]) for item in found],
                             [(3, "numbered-anchor"), (3, "dead-citation")])
            advice = found[1]["instead"]
            self.assertNotIn('<a id="2-notes">', advice)
            present = re.match(r"cite the heading by its present anchor, #(\S+), which specification/PRODUCT.md holds",
                               advice)
            self.assertIsNotNone(present, advice)
            write(root / page, f"# Probe\n\nSee [the notes](../PRODUCT.md#{present[1]}).\n")
            self.passes(definition)
            # a numbered alias line is no lawful repair
            write(root / "specification/PRODUCT.md", self.PRODUCT.replace("## Notes\n", '## Notes\n<a id="2-notes"></a>\n'))
            write(root / page, "# Probe\n\nSee [the notes](../PRODUCT.md#2-notes).\n")
            found = self.found(definition, "specification/PRODUCT.md")
            self.assertEqual([(item["line"], item["kind"], item["text"]) for item in found],
                             [(12, "numbered-anchor", '<a id="2-notes"></a>')])
            self.assertTrue(found[0]["instead"].startswith("remove this alias"), found[0]["instead"])
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root, {})
            # the record listed a numbered heading's anchor, and the heading lost its number
            write(root / "specification/PRODUCT.md", self.PRODUCT.replace("## Notes", "## 2. Notes"))
            record_names(definition, write=True)
            write(root / "specification/PRODUCT.md", self.PRODUCT)
            # nothing citing it, the leftover numbered name is no breach: the record is read as not current, naming it,
            # and the write it names drops it (rc.22, the Executive's ruling extending the one-step withdrawal)
            self.assertEqual([item for item in self.found(definition, "stdo_default.names.json")
                              if "2-notes" in item["text"]], [])
            reasons = [item["reason"] for item in check_as_found(definition)["invalid"]]
            self.assertEqual(len(reasons), 1, reasons)
            self.assertIn("specification/PRODUCT.md#2-notes; `stdo record-names", reasons[0])
            self.assertNotIn('<a id="2-notes">', reasons[0])
            code, text = run_main_as_found(*[*repair_from(reasons[0])[:1], "--definition", str(definition),
                                             *repair_from(reasons[0])[3:]])
            self.assertEqual(code, 0, text)
            self.passes(definition)

    def test_a_number_with_a_letter_is_a_section_number_only_beside_the_words_without_it(self) -> None:
        """A heading's words that open with a number and a letter, as "3D printing", keep a lawful
        rename alias; "5B. Notes" is a numbered heading, its alias beside "Notes" reported."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            page = "specification/requirements/probe.md"
            definition = self.project(root, {
                "specification/requirements/making.md": "# Making\n\n## Printing in three dimensions\n"
                                                        '<a id="3d-printing"></a>\n\nLayers.\n',
                page: "# Probe\n\nSee [printing](making.md#3d-printing).\n",
            })
            self.passes(definition)
            write(root / "specification/PRODUCT.md", self.PRODUCT.replace("## Notes\n", '## Notes\n<a id="5b-notes"></a>\n'))
            found = self.found(definition, "specification/PRODUCT.md")
            self.assertEqual([(item["kind"], item["text"]) for item in found],
                             [("numbered-anchor", '<a id="5b-notes"></a>')])


    def test_a_link_to_the_first_of_same_word_headings_is_a_position(self) -> None:
        """2a: a link to the anchor the first of two same-word headings has is reported, since an
        insert above gives it to another. The message names none of them (the fifth review); the
        alias the author gives the heading chosen, in the form the message writes, passes and
        keeps the link on its heading through an insert above."""
        storage = "# Storage\n\n## Cold store\n\n### Acceptance\n\nCold.\n\n## Dry store\n\n### Acceptance\n\nDry.\n"
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            page = "specification/requirements/probe.md"
            definition = self.project(root, {
                "specification/requirements/storage.md": storage,
                page: "# Probe\n\nCold goods meet [acceptance](storage.md#acceptance); dry goods "
                      "[acceptance](storage.md#acceptance-1).\n",
            })
            found = sorted(self.found(definition, page), key=lambda item: item["text"])
            self.assertEqual([(item["line"], item["kind"], item["text"]) for item in found], [
                (3, "numbered-anchor", "storage.md#acceptance"), (3, "numbered-anchor", "storage.md#acceptance-1")])
            advice = found[0]["instead"]
            self.assertEqual(SameWordHeadingsAreTheAuthorsChoice.CANDIDATE.findall(advice),
                             [("Acceptance", "5", "Cold store"), ("Acceptance", "11", "Dry store")], advice)
            form = re.match(r'choose the heading meant and give it an alias of its own, (<a id="<alias>"></a>) on '
                            r"the line directly after it", advice)
            self.assertIsNotNone(form, advice)
            # the author's choice: the cold store's acceptance, by an alias the author names
            alias = [form[1].replace("<alias>", "cold-store-acceptance"), "", "cold-store-acceptance"]
            write(root / "specification/requirements/storage.md",
                  storage.replace("### Acceptance\n\nCold.", f"### Acceptance\n{alias[0]}\n\nCold."))
            write(root / page, f"# Probe\n\nCold goods meet [acceptance](storage.md#{alias[2]}).\n")
            keep_names_current(definition)
            self.passes(definition)
            # an insert above leaves the link on its heading
            write(root / "specification/requirements/storage.md",
                  (root / "specification/requirements/storage.md").read_text().replace(
                      "## Cold store", "## Intake\n\n### Acceptance\n\nIn.\n\n## Cold store"))
            keep_names_current(definition)
            self.passes(definition)
            lines = (root / "specification/requirements/storage.md").read_text().splitlines()
            self.assertEqual(lines[lines.index(alias[0]) - 1:lines.index(alias[0]) + 3],
                             ["### Acceptance", alias[0], "", "Cold."])


    # Each field of the schema typed as a reference that resolves against a constitutional basis or
    # names the method's repository, and so locates no page of the Product.
    NOT_LOCATORS = {
        "constitution/stdo/source/repository", "constitution/entrypoints/*/uri",
        "constitution/agent_bootstrap/entrypoint", "local_constitution/overrides/*/overrides/*",
    }

    def test_every_reference_field_of_the_schema_locates_a_page_or_resolves_in_a_basis(self) -> None:
        """2b, the sweep: each field the shipped schema types as a reference is a field the check
        reads as locating a page of the Product, or one that resolves against a basis."""
        schema = json.loads((SOURCE / "standards/schemas/product-definition.schema.json").read_text())
        definitions = schema["$defs"]
        found: set[str] = set()

        def walk(node: Any, path: tuple[str, ...], seen: tuple[str, ...]) -> None:
            if not isinstance(node, dict):
                return
            reference = node.get("$ref", "").rpartition("/")[2]
            if reference == "referenceUri":
                found.add("/".join(path))
                return
            if reference in definitions and reference not in seen:
                walk(definitions[reference], path, seen + (reference,))
            for key in ("allOf", "anyOf", "oneOf"):
                for part in node.get(key, []):
                    walk(part, path, seen)
            for key, part in node.get("properties", {}).items():
                walk(part, path + (key,), seen)
            if "items" in node:
                walk(node["items"], path + ("*",), seen)

        walk(schema, (), ())
        found.discard("$schema")
        self.assertGreater(len(found), 40)
        for field in sorted(found):
            with self.subTest(field=field):
                path = tuple(0 if part == "*" else part for part in field.split("/"))
                # the one table the check reads (`reference_fields`), held to this walk of the schema
                self.assertNotEqual(reference_fields.shipped().locates(path), field in self.NOT_LOCATORS)

    def test_a_moved_page_is_rewritten_in_every_field_and_a_field_naming_no_page_is_reported(self) -> None:
        """2b: `stdo retarget` rewrites every field of the definition that names the moved page,
        the disambiguation's basis among them, as the shipped template writes it; a field other
        than a declared surface that names a page no file holds is reported."""
        terms = "./specification/requirements/terms.md"
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary) / "product"
            root.mkdir()
            # the composed Product's definition, which a field naming a file of any kind requires
            write(Path(temporary) / "other/stdo_default.json", "{}\n")
            definition = product(root)
            record_adoption(definition)
            document = json.loads(definition.read_text(encoding="utf-8"))
            document["product"]["bounded_context"] = {"id": "urn:stdo:bounded-context:moor", "definition": terms}
            document["constitution"]["additional_authorities"] = [terms]
            document["constitution"]["entrypoints"].append({"basis": terms, "uri": "harbour"})
            document["local_constitution"] = {
                "axioms": [{"uri": terms, "authority": [terms], "applies_to": [terms]}],
                "overrides": [{"uri": terms, "basis": terms, "overrides": [terms + "#harbour"], "authority": [terms],
                               "applies_to": [terms]}],
                "disambiguations": [{
                    "uri": terms, "term": "Harbour", "context": "urn:stdo:bounded-context:moor",
                    "disambiguates": [terms], "resolves_to": terms, "authority": [terms],
                    "basis": ["#/constitution/stdo/basis", terms], "applies_to": [terms],
                }],
            }
            document["reference_frame_bases"][0]["authority"].append(terms)
            document["reference_frame_bases"][0]["applies_to"].append(terms)
            document["composition"] = [{"product_definition": "../other/stdo_default.json",
                                        "target_definition_id": "urn:other:product-definition:one",
                                        "relation": terms, "contracts": [terms]}]
            write(definition, json.dumps(document, indent=2) + "\n")
            write(root / "specification/requirements/terms.md", "# Terms\n\n## Harbour\n\nThe basin.\n")
            record_names(definition, write=True)
            self.passes(definition)
            fields = [number for number, line in enumerate(definition.read_text().splitlines(), 1) if terms in line]
            self.assertEqual(len(fields), 21)
            (root / "specification/glossary").mkdir()
            (root / "specification/requirements/terms.md").rename(root / "specification/glossary/terms.md")
            dead = sorted(item["line"] for item in self.found(definition, "stdo_default.json")
                          if item["kind"] == "dead-citation")
            self.assertEqual(dead, fields)
            result = retarget(definition, "specification/requirements/terms.md", "specification/glossary/terms.md",
                              write=True)
            self.assertEqual(result["not_changed"], [])
            self.assertNotIn("requirements/terms.md", definition.read_text())
            self.assertEqual(definition.read_text().count("./specification/glossary/terms.md"), 21)
            self.passes(definition)
            # a field that names a page no file holds, other than a declared surface, is reported
            document = json.loads(definition.read_text(encoding="utf-8"))
            document["local_constitution"]["disambiguations"][0]["basis"][1] = "./specification/requirements/glosary.md"
            document["what"]["specification"].append("./specification/later.md")
            write(definition, json.dumps(document, indent=2) + "\n")
            found = self.found(definition, "stdo_default.json")
            self.assertEqual([(item["kind"], item["text"]) for item in found],
                             [("dead-citation", "./specification/requirements/glosary.md")])


    def test_record_names_reports_every_name_that_leaves_the_record(self) -> None:
        """6: a superseded record's names and id leave the names record, which keeps no record's
        names; `stdo record-names --write` names each as dropped, with why, and counts them."""
        adr = "build_tenants/main/design/adrs/ADR-001-event-ledger.md"
        text = ("# ADR-001 Event ledger\n\n| Field | Value |\n|-------|-------|\n| `Status:` | `{status}` |\n\n"
                "## Decision\n\nThe ledger holds events.\n\n- DEC-001: one ledger.\n")
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root, {adr: text.format(status="active")})
            recorded = json.loads((root / "stdo_default.names.json").read_text())
            self.assertIn(adr, recorded["pages"])
            self.assertIn("DEC-001", recorded["ids"])
            write(root / adr, text.format(status="superseded"))
            code, output = run_main_as_found("record-names", "--definition", str(definition), "--write")
            self.assertEqual(code, 0, output)
            self.assertIn(f"drop, no longer kept: {adr}: {adr} is read as a superseded-record now", output)
            self.assertIn("drop, no longer kept: DEC-001: no page whose names the record keeps declares it now",
                          output)
            self.assertIn("drop, no longer kept: ADR-001: no page whose names the record keeps declares it now",
                          output)
            self.assertIn("stdo_default.names.json written: 0 added, 3 dropped", output)
            recorded = json.loads((root / "stdo_default.names.json").read_text())
            self.assertNotIn(adr, recorded["pages"])
            self.assertNotIn("DEC-001", recorded["ids"])
            self.passes(definition)

    def test_code_comments_are_code(self) -> None:
        """4a: a comment in a code file is code, so no position, section number or line range
        is reported from it; an exact value, a commit's digest, still is."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root, {
                "build_tenants/main/src/fees.py": (
                    "# Step 1: skip the first row; Step 2: read the query below.\n"
                    "def fees(rows):\n    # See the helper above, SPEC_METHOD 9 and lines 10-20.\n"
                    "    return rows[1:]  # made at commit 6a81893c4\n"
                ),
                "build_tenants/main/src/grid.js": "// The first column holds the key; see the function above.\n",
            })
            report = check_as_found(definition)
            found = [(item["path"], item["line"], item["kind"]) for item in report["breaches"] + report["notes"]]
            self.assertEqual(found, [("build_tenants/main/src/fees.py", 4, "content-digest")])
            # a short hexadecimal token that opens no value a binding place holds is a note
            self.assertEqual(report["breaches"], [])

    def test_a_list_item_id_message_names_the_declaring_form_and_a_revision_coordinate_passes(self) -> None:
        """4e: a list item that opens with an id but no colon is told the exact declaring form,
        which passes as written; 4d: the frame basis's revision coordinate holds `revision 1`."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            page = "specification/requirements/zones.md"
            definition = self.project(root, {page: "# Zones\n\n- ZONE-001: north zone.\n- ZONE-002 south zone.\n"
                                                    "- ZONE-003 - east zone.\n\nZONE-002 and ZONE-003 are mapped.\n"})
            found = self.found(definition, page)
            self.assertEqual([(item["line"], item["text"]) for item in found],
                             [(4, "ZONE-002"), (5, "ZONE-003"), (7, "ZONE-002"), (7, "ZONE-003")])
            text = (root / page).read_text()
            for item in found[:2]:
                form = re.match(r"write the list item as `([^`]+)`, the form that declares an id at a list item",
                                item["instead"])
                self.assertIsNotNone(form, item["instead"])
                text = text.replace(text.splitlines()[item["line"] - 1], form[1])
            self.assertIn("- ZONE-002: south zone.\n- ZONE-003: east zone.\n", text)
            write(root / page, text)
            keep_names_current(definition)
            self.passes(definition)
        template = (SOURCE / "standards/templates/PROJECT_REFERENCE_FRAME_BASIS_TEMPLATE.md").read_text()
        line = next(line for line in template.splitlines() if "declaration revision coordinate" in line)
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root, {})
            document = json.loads(definition.read_text())
            document["reference_frame_bases"].insert(0, {
                "uri": "./specification/REFERENCE_FRAME_BASIS.md", "authority": ["./specification/PRODUCT.md"],
                "applies_to": ["urn:test:product-definition:one"],
            })
            write(definition, json.dumps(document, indent=2) + "\n")
            for value in ("revision 1", "rev. 2", "`1`"):
                with self.subTest(value=value):
                    filled = re.sub(r"`<revision>`", value, line)
                    self.assertNotEqual(filled, line)
                    write(root / "specification/REFERENCE_FRAME_BASIS.md",
                          f"# Project Reference-Frame Basis\n\n## Declaration And Authority\n\n{filled}\n")
                    keep_names_current(definition)
                    self.passes(definition)
            # a version written as a revision is still read as a release name: a note, since it copies
            # nothing a binding place holds
            for value in ("revision v3", "rev. v2"):
                with self.subTest(value=value):
                    write(root / "specification/REFERENCE_FRAME_BASIS.md",
                          f"# Project Reference-Frame Basis\n\n## Declaration And Authority\n\n"
                          f"{re.sub(r'`<revision>`', value, line)}\n")
                    keep_names_current(definition)
                    report = check_as_found(definition)
                    self.assertEqual([item["kind"] for item in report["notes"]
                                      if item["path"] == "specification/REFERENCE_FRAME_BASIS.md"], ["release-version"])
                    self.passes(definition)


class BreachesAndNotes(unittest.TestCase):
    """The check reports two classes. A breach is found in what the Product declares, a citation
    in a form the check resolves, a declaration, a heading, a link's anchor or a JSON Pointer of the
    definition, and fails a predicate. A note is what the scan of text finds, in prose, code or a
    value: it is listed and counted apart and never changes the exit status, in a measure or a
    predicate (the owner's ruling "notes" on F11 of the rc.31 code review)."""

    STANDARDS = {
        "SPEC_METHOD.md": b"# Spec Method\n\n## Procedures\n\n## Evidence\n\n## Reference binding\n\nThe rule.\n",
        "TICKETS.md": b"# Tickets\n\n## Ticket rules\n",
    }
    HEAD = ("# Requirements\n\n## REQ-NEW-001 First requirement\n\nIt holds.\n\n## Intake\n\nThe form.\n\n"
            "## Plot\n\nBeds.\n\n")
    PAGE = "specification/requirements/README.md"

    # Each line alone in its paragraph, with the reports it draws.
    NOTES = [
        ("Read the third row first.", [("ordinal", "third row")]),
        ("The table below holds it.", [("ordinal", "table below")]),
        ("The former applies.", [("ordinal", "former")]),
        ("Then step 3 runs.", [("ordinal", "step 3")]),
        ("The value is in row 4.", [("ordinal", "row 4")]),
        ("Under section 2 of the guide.", [("section-number", "section 2")]),
        ("As described in 4.2, it holds.", [("section-number", "described in 4.2")]),
        ("As §4 requires.", [("section-number", "§4")]),
        ("The claim rests on lines 10-20.", [("line-range", "lines 10-20")]),
        ("It spans L10-L20.", [("line-range", "L10-L20")]),
        ("It needs Python 3.13 or later.", [("release-version", "3.13")]),
        ("It ships in Release 2.", [("release-version", "Release 2")]),
        ("Its version is 2.5.1 today.", [("release-version", "2.5.1")]),
        ("Made at commit 6a81893c4.", [("content-digest", "6a81893c4")]),
        ("The form (Intake) is kept.", [("unlinked-citation", "(Intake)")]),
    ]
    # What the scan reads by the form of the text alone, a breach before the ruling: each a note.
    MOVED = [
        ("Built on STDO 3.3 for now.", [("release-version", "STDO 3.3")]),
        ("The basis 1.0.0-rc.2 is bound once.", [("release-version", "1.0.0-rc.2")]),
        ("Its manifest digest is " + "ab12" * 16 + ".", [("content-digest", "ab12" * 16)]),
        ("Download larder-1.2.md first.", [("version-in-name", "larder-1.2.md")]),
        ("The pointer is `policy-v1`.", [("version-in-name", "policy-v1")]),
        ("As TICKETS 4 requires.", [("section-number", "TICKETS 4")]),
        ("As SPEC_METHOD 9 states.", [("section-number", "SPEC_METHOD 9")]),
        ("As SPEC_METHOD, 9. Evidence states.", [("section-number", "SPEC_METHOD, 9")]),
        ("As SPEC_METHOD section 9 states.", [("section-number", "section 9")]),
        ("As SPEC_METHOD §4 requires.", [("section-number", "§4")]),
        ("Its warning is at GETTING_STARTED.md:864.", [("line-range", "GETTING_STARTED.md:864")]),
    ]
    BREACHES = [
        ("## 4. Procedures", [("numbered-heading", "## 4. Procedures")]),
        ("See [Scope](../PRODUCT.md#scope).", [("dead-citation", "../PRODUCT.md#scope")]),
        ("See SPEC_METHOD, Scope of work.", [("dead-citation", "SPEC_METHOD, Scope of work")]),
        ("- REQ-NEW-001: declared again.", [("double-declaration", "REQ-NEW-001")]),
    ]

    def check(self, lines: list[str]) -> dict[str, Any]:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates(), self.STANDARDS)
            write(project / self.PAGE, self.HEAD + "".join(line + "\n\n" for line in lines))
            report = check_references(definition, store=store)
            report["exit"] = exit_status(report)
            report["text"] = render_text(report)
            return report

    @staticmethod
    def kinds(items: list[dict[str, Any]]) -> list[tuple[str, str]]:
        return [(item["kind"], item["text"]) for item in items]

    def test_each_note_kind_is_listed_and_a_predicate_with_only_notes_exits_0(self) -> None:
        for line, expected in self.NOTES:
            with self.subTest(line=line):
                report = self.check([line])
                self.assertTrue(report["adoption_recorded"])
                self.assertEqual((report["breaches"], self.kinds(report["notes"])), ([], expected), report["text"])
                self.assertEqual((report["exit"], report["valid"], report["breach_count"], report["note_count"]),
                                 (0, True, 0, len(expected)))
                self.assertEqual(sum(report["note_totals"].values()), len(expected))
                self.assertEqual(sum(report["totals"].values()), 0)
        report = self.check([line for line, _ in self.NOTES])
        self.assertEqual((report["exit"], report["breaches"]), (0, []))
        self.assertEqual(self.kinds(report["notes"]), [found for _, reports in self.NOTES for found in reports])
        for item in report["notes"]:
            self.assertEqual(set(item), {"path", "line", "kind", "text", "in_code", "instead"})
            self.assertTrue(item["instead"].startswith("a note, not a breach: "), item["instead"])
            self.assertIn("; if ", item["instead"])
        # the text keeps the notes apart: each opens with "note:", and the summary counts both classes
        lines = report["text"].splitlines()
        self.assertEqual(sum(line.startswith("note: ") for line in lines), len(report["notes"]))
        self.assertTrue(any(line.startswith(f"0 breaches in 0 of ") and f"; {len(report['notes'])} notes" in line
                            for line in lines), report["text"])

    def test_each_breach_kind_still_exits_1(self) -> None:
        for line, expected in self.BREACHES:
            with self.subTest(line=line):
                report = self.check([line])
                self.assertEqual(self.kinds(report["breaches"]), expected, report["text"])
                self.assertEqual((report["exit"], report["valid"], report["breach_count"]), (1, False, len(expected)))
                self.assertFalse(any(item["instead"].startswith("a note") for item in report["breaches"]))
                self.assertFalse(any(line.startswith("note: ") for line in report["text"].splitlines()))

    def test_a_measure_lists_both_classes_and_exits_0(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates(), self.STANDARDS)
            record_adoption(definition, [])
            write(project / self.PAGE, self.HEAD + "## 4. Procedures\n\nAs TICKETS 4 requires.\n\nThe table below holds it.\n")
            report = check_as_found(definition, store=store)
            self.assertEqual((report["standing"], exit_status(report)), ("measure", 0))
            self.assertEqual((self.kinds(report["breaches"]), self.kinds(report["notes"])),
                             ([("numbered-heading", "## 4. Procedures")],
                              [("section-number", "TICKETS 4"), ("ordinal", "table below")]))

    def test_the_cold_reviews_lawful_sentences_draw_no_breach_wrapped_or_not(self) -> None:
        sentences = [
            "Freezer section 2 holds the brassicas.",
            "Plot row 4 holds the beans.",
            "Hedges follow section 8 of the Allotments Act 1950 in every bed.",
            "Hedges follow section 8 of the\nAllotments Act 1950 in every bed.",
            "Hedges follow section\n8 of the Allotments Act 1950 in every bed.",
            "The seed packet lists step 1.",
            "The seed packet\nlists step 1.",
        ]
        for sentence in sentences:
            with self.subTest(sentence=sentence):
                report = self.check([sentence])
                self.assertEqual((report["breaches"], report["exit"]), ([], 0), report["text"])

    def test_a_section_number_after_a_member_is_a_note_wrapped_or_not(self) -> None:
        for sentence, text in (("As the rule of SPEC_METHOD 9 states.", "SPEC_METHOD 9"),
                               ("As the rule of SPEC_METHOD\n9 states.", "SPEC_METHOD 9"),
                               ("As the rule of SPEC_METHOD\nsection 9 states.", "section 9"),
                               ("As the rule of TICKETS,\n4. Ticket rules states.", "TICKETS, 4"),
                               ("As section 9 of SPEC_METHOD states.", "section 9"),
                               ("As section 9 of\nSPEC_METHOD states.", "section 9"),
                               ("As `TICKETS.md` section 4 states.", "section 4")):
            with self.subTest(sentence=sentence):
                report = self.check([sentence])
                self.assertEqual((report["breaches"], self.kinds(report["notes"]), report["exit"]),
                                 ([], [("section-number", text)], 0), report["text"])
                # the member's name gives the number its reading: the message carries no doubt
                self.assertNotIn("cannot tell from the words", report["notes"][0]["instead"])
        for sentence in ("As section 9 of the method states.", "As section 9 of LEDGER states.",
                         "As LEDGER section 9 states."):
            with self.subTest(sentence=sentence):
                report = self.check([sentence])
                self.assertEqual((report["breaches"], self.kinds(report["notes"]), report["exit"]),
                                 ([], [("section-number", "section 9")], 0), report["text"])
                self.assertIn("cannot tell from the words", report["notes"][0]["instead"])
        # without the basis's member list the check cannot tell a member's name: a note
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / "specification/PRODUCT.md", "# Product\n\n## Frames\n\nAs SPEC_METHOD 9.2 states.\n")
            report = check_references(definition)
            self.assertEqual((report["breaches"], self.kinds(report["notes"])),
                             ([], [("section-number", "SPEC_METHOD 9.2")]), render_text(report))

    def test_a_json_pointer_with_an_index_in_the_definition_is_a_breach(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            document = json.loads(definition.read_text())
            document["local_constitution"] = {"disambiguations": [{"term": "x", "basis": ["#/constitution/entrypoints/0"]}]}
            write(definition, json.dumps(document, indent=2) + "\n")
            report = check_references(definition)
            self.assertIn(("ordinal", "#/constitution/entrypoints/0"), self.kinds(report["breaches"]), render_text(report))
            # in prose the same form is a note
            write(root / "specification/PRODUCT.md", "# Product\n\n## Frames\n\nIt reads #/constitution/entrypoints/0 first.\n")
            report = check_references(definition)
            self.assertIn(("ordinal", "#/constitution/entrypoints/0"), self.kinds(report["notes"]), render_text(report))

    def test_the_command_line_exit_and_json_keep_the_classes_apart(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / "specification/PRODUCT.md", "# Product\n\n## Frames\n\nThe table below holds it.\n")
            code, output = run_main("check-references", "--definition", str(definition), "--json")
            report = json.loads(output)
            self.assertEqual((code, report["breach_count"], report["note_count"]), (0, 0, 1))
            self.assertEqual(report["notes"][0]["kind"], "ordinal")
            code, output = run_main("check-references", "--definition", str(definition))
            self.assertEqual(code, 0)
            self.assertIn("note: specification/PRODUCT.md:5: ordinal: table below: a note, not a breach: ", output)


class ScannerFindingsAreNotes(unittest.TestCase):
    """The owner's ruling "notes" on F11 of the rc.31 code review: what the scan of text finds, by
    patterns and word lists no declared type bounds, is a note and never changes the verdict or the
    exit; a breach is found in what the Product declares. One owner decides the class, by the
    report's finder (`reference_binding.FINDERS`, `_is_note`)."""

    STANDARDS = BreachesAndNotes.STANDARDS
    HEAD = BreachesAndNotes.HEAD
    PAGE = BreachesAndNotes.PAGE
    STRUCTURE = {"citation", "declaration", "names-record", "heading", "anchor", "pointer"}
    SCAN = {"text", "value"}

    def check(self, lines: list[str], **pages: str) -> dict[str, Any]:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates(), self.STANDARDS)
            write(project / self.PAGE, self.HEAD + "".join(line + "\n\n" for line in lines))
            for page, text in pages.items():
                write(project / page.replace("__", "/"), text)
            report = check_references(definition, store=store)
            report["exit"] = exit_status(report)
            report["text"] = render_text(report)
            return report

    kinds = staticmethod(BreachesAndNotes.kinds)

    def test_the_finder_alone_decides_the_class(self) -> None:
        self.assertEqual(set(reference_binding.FINDERS), self.STRUCTURE | self.SCAN)
        self.assertEqual({finder for finder, declared in reference_binding.FINDERS.items() if declared}, self.STRUCTURE)
        for finder in reference_binding.FINDERS:
            for guess in (False, True):
                report = reference_binding.Breach("p.md", 1, "ordinal", "x", False, reference_binding._SCANNED, finder,
                                                  guess)
                self.assertEqual(report.note, finder in self.SCAN, (finder, guess))
                self.assertEqual(report.note, reference_binding._is_note(finder))
        # every report names its finder: none, or one outside the set, is an error, never a breach or a note
        for finder in ("", "prose", "Citation"):
            with self.subTest(finder=finder), self.assertRaises(ValueError):
                reference_binding.Breach("p.md", 1, "ordinal", "x", False, reference_binding._SCANNED, finder)

    def test_each_finding_the_scan_made_a_breach_is_a_note_and_a_predicate_exits_0(self) -> None:
        for line, expected in BreachesAndNotes.MOVED:
            with self.subTest(line=line):
                report = self.check([line])
                self.assertTrue(report["adoption_recorded"])
                self.assertEqual((report["breaches"], self.kinds(report["notes"])), ([], expected), report["text"])
                self.assertEqual((report["exit"], report["valid"], report["breach_count"], report["note_count"]),
                                 (0, True, 0, len(expected)))
                # a reading of the form alone says it is a note and gives its advice, and no doubt it does not have
                for item in report["notes"]:
                    self.assertTrue(item["instead"].startswith(reference_binding.NOTE_LEAD), item["instead"])
                    self.assertNotIn("cannot tell from the words", item["instead"])
                self.assertTrue(all(line.startswith("note: ") for line in report["text"].splitlines()
                                    if ": " + expected[0][0] + ": " in line))

    def test_a_note_beside_a_breach_leaves_the_exit_1_and_notes_alone_exit_0_on_the_command_line(self) -> None:
        moved = [line for line, _ in BreachesAndNotes.MOVED]
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates(), self.STANDARDS)
            page = project / self.PAGE
            write(page, self.HEAD + "".join(line + "\n\n" for line in moved))
            command = ("--store", str(store.root), "check-references", "--definition", str(definition))
            code, output = run_main(*command, "--json")
            report = json.loads(output)
            self.assertEqual((code, report["breach_count"], report["valid"]), (0, 0, True))
            self.assertEqual(report["note_count"], sum(len(found) for _, found in BreachesAndNotes.MOVED))
            code, text = run_main(*command)
            self.assertEqual(code, 0, text)
            # a breach found in what the Product declares, beside the same notes: the exit is the breach's
            write(page, page.read_text() + "See [Scope](../PRODUCT.md#scope).\n")
            code, output = run_main(*command, "--json")
            report = json.loads(output)
            self.assertEqual((code, report["valid"]), (1, False))
            self.assertEqual(self.kinds(report["breaches"]), [("dead-citation", "../PRODUCT.md#scope")])
            self.assertEqual(report["note_count"], sum(len(found) for _, found in BreachesAndNotes.MOVED))

    def test_a_numbered_anchor_is_a_breach_in_a_link_or_an_alias_and_a_note_outside_a_link(self) -> None:
        guide = "# Guide\n\n## 7. Scope\n\nThe scope.\n\n## Terms\n<a id=\"4-terms\"></a>\n\nThe terms.\n"
        link = "See [the scope](GUIDE.md#7-scope)."
        bare = "See GUIDE.md#7-scope for it."
        report = self.check([link], **{"specification__requirements__GUIDE.md": guide})
        self.assertIn(("numbered-anchor", "GUIDE.md#7-scope"), self.kinds(report["breaches"]), report["text"])
        self.assertIn(("numbered-anchor", '<a id="4-terms"></a>'), self.kinds(report["breaches"]), report["text"])
        self.assertEqual(report["exit"], 1)
        report = self.check([bare], **{"specification__requirements__GUIDE.md": guide.replace("\n<a id=\"4-terms\"></a>", "")})
        self.assertEqual(self.kinds(report["notes"]), [("numbered-anchor", "GUIDE.md#7-scope")], report["text"])
        self.assertEqual([item["kind"] for item in report["breaches"]], ["numbered-heading"], report["text"])
        # in a page that is no Markdown, text the parser would read as a link is text: a note; an HTML page's
        # link is a link, as the resolver reads it, and its text outside a link is text
        report = self.check([], **{
            "specification__requirements__GUIDE.md": guide.replace("\n<a id=\"4-terms\"></a>", ""),
            "specification__requirements__notes.txt": "See [the scope](GUIDE.md#7-scope).\n",
            "specification__requirements__page.html": (
                "<html><body>\n<p>See <a href=\"GUIDE.md#7-scope\">the scope</a>.</p>\n"
                "<p>Or GUIDE.md#7-scope, written out.</p>\n</body></html>\n"),
        })
        self.assertEqual(sorted((item["path"], item["kind"]) for item in report["breaches"]), [
            ("specification/requirements/GUIDE.md", "numbered-heading"),
            ("specification/requirements/page.html", "numbered-anchor"),
        ], report["text"])
        self.assertEqual([item["line"] for item in report["breaches"] if item["kind"] == "numbered-anchor"], [2])
        self.assertEqual(sorted((item["path"], item["line"], item["kind"], item["text"]) for item in report["notes"]), [
            ("specification/requirements/notes.txt", 1, "numbered-anchor", "GUIDE.md#7-scope"),
            ("specification/requirements/page.html", 3, "numbered-anchor", "GUIDE.md#7-scope"),
        ], report["text"])

    def test_a_numbered_anchor_in_a_definition_is_decided_at_its_own_occurrence(self) -> None:
        """The review of 14 Dec: a match in a Product Definition was declared, a breach, where any string on its line
        held the same text whole, so on one line a name that held the anchor inside other words was a breach too.
        The field that holds the anchor whole is a breach, and the same text inside another string a note, on one
        line as on many."""
        for indent in (2, None):
            with self.subTest(indent=indent), tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary)
                definition = product(root)
                record_adoption(definition)
                write(root / "specification/GUIDE.md", "# Guide\n\n## 7. Scope\n\nThe scope.\n")
                document = json.loads(definition.read_text(encoding="utf-8"))
                document["reference_frame_bases"].insert(0, {
                    "uri": "./specification/GUIDE.md#7-scope",
                    "authority": ["./specification/PRODUCT.md"],
                    "applies_to": ["urn:test:product-definition:one"],
                })
                document["product"]["name"] = "see ./specification/GUIDE.md#7-scope for the scope"
                write(definition, json.dumps(document, indent=indent) + "\n")
                record_names(definition, write=True)
                report = check_references(definition)
                anchors = [(item["path"], item["kind"]) for item in report["breaches"] + report["notes"]
                           if item["kind"] == "numbered-anchor"]
                self.assertEqual(sorted((item["path"], item["kind"]) for item in report["breaches"]
                                        if item["kind"] == "numbered-anchor"),
                                 [("stdo_default.json", "numbered-anchor")], render_text(report))
                self.assertEqual(sorted((item["path"], item["kind"]) for item in report["notes"]
                                        if item["kind"] == "numbered-anchor"),
                                 [("stdo_default.json", "numbered-anchor")], render_text(report))
                self.assertEqual(len(anchors), 2)

    # CR-1 of the T-013 close review: one form gave two classes, an angle path to a namesake's anchor a breach and one
    # to a numbered heading's a note, an element's destination in a Markdown page to a numbered heading's anchor no
    # report, and a namesake's anchor in a bare path or a field no report. One decision over the destinations the
    # resolver reads (`_anchor_finder`) now gives both kinds their class by the form alone. Three kinds, each with
    # only the targets it needs: a numbered heading's anchor (its heading is a numbered-heading breach of its own, at
    # TARGET.md), the anchor a namesake has by its place, and the first namesake's anchor.
    NAMESAKES = {
        "specification__requirements__TWIN.md": "# Twin\n\n## Procedures\n\nA.\n\n## Procedures\n\nB.\n",
        "specification__requirements__MY TWIN.md": "# My twin\n\n## Procedures\n\nA.\n\n## Procedures\n\nB.\n",
    }
    ANCHOR_KINDS = {
        "numbered": ("TARGET.md#4-procedures", {
            "specification__requirements__TARGET.md": "# Target\n\n## 4. Procedures\n\nSteps.\n",
            "specification__requirements__MY TARGET.md": "# My target\n\n## 4. Procedures\n\nSteps.\n"}),
        "namesake": ("TWIN.md#procedures-1", NAMESAKES),
        "first": ("TWIN.md#procedures", NAMESAKES),
    }
    # Each form a page writes a destination in: the citing page ("" for the requirements page `check` writes), the
    # line or page with the destination at {}, the text reported, and the class of its numbered-anchor report. A
    # shape the page declares gives a breach and a bare path a note, for each kind alike.
    ANCHOR_FORMS = {
        "inline link": ("", "See [it]({}).", "{}", "breach"),
        "image": ("", "See ![it]({}).", "{}", "breach"),
        "reference definition": ("", "See [it][r].\n\n[r]: {}", "{}", "breach"),
        "path in angle brackets": ("", "See <{}> here.", "{}", "breach"),
        "path in angle brackets from its folder": ("", "See <./{}> here.", "./{}", "breach"),
        "href in a Markdown page": ("", 'See <a href="{}">it</a> here.', "{}", "breach"),
        "src in a Markdown page": ("", 'See <img src="{}" alt="it"> here.', "{}", "breach"),
        "href in an HTML page": ("specification/requirements/page.html",
                                 '<html><body><p>See <a href="{}">it</a>.</p></body></html>\n', "{}", "breach"),
        "bare path": ("", "See {} in prose.", "{}", "note"),
    }

    def anchor_reports(self, report: dict[str, Any], page: str = "") -> list[tuple[str, str, str]]:
        """The citing page's reports, but the release version its template holds, as (class, kind, text)."""
        page = page or self.PAGE
        return sorted([("breach", item["kind"], item["text"]) for item in report["breaches"] if item["path"] == page]
                      + [("note", item["kind"], item["text"]) for item in report["notes"]
                         if item["path"] == page and item["kind"] != "release-version"])

    def check_form(self, kind: str, form: str, written: str | None = None) -> tuple[dict[str, Any], str, str]:
        destination, targets = self.ANCHOR_KINDS[kind]
        page, line, text, _ = self.ANCHOR_FORMS[form]
        line = line.format(written or destination)
        if page:
            report = self.check([], **targets, **{page.replace("/", "__"): line})
        else:
            report = self.check([line], **targets)
        return report, page, text.format(written or destination)

    def test_each_anchor_kind_takes_its_class_from_the_form_alone(self) -> None:
        for kind in self.ANCHOR_KINDS:
            for form, (_, _, _, expected) in self.ANCHOR_FORMS.items():
                with self.subTest(kind=kind, form=form):
                    report, page, text = self.check_form(kind, form)
                    self.assertEqual(self.anchor_reports(report, page), [(expected, "numbered-anchor", text)],
                                     report["text"])
                    if kind != "numbered":
                        # nothing else in the Product fails, so the exit is the anchor's own
                        self.assertEqual(report["exit"], 1 if expected == "breach" else 0, report["text"])

    def test_a_namesakes_anchor_in_a_definitions_field_is_a_breach_as_a_numbered_headings_is(self) -> None:
        for kind, (destination, targets) in self.ANCHOR_KINDS.items():
            with self.subTest(kind=kind), tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary)
                definition = product(root)
                record_adoption(definition)
                for page, text in targets.items():
                    write(root / page.replace("__", "/"), text)
                document = json.loads(definition.read_text(encoding="utf-8"))
                uri = "./specification/requirements/" + destination
                document["reference_frame_bases"].insert(0, {
                    "uri": uri, "authority": ["./specification/PRODUCT.md"],
                    "applies_to": ["urn:test:product-definition:one"],
                })
                write(definition, json.dumps(document, indent=2) + "\n")
                record_names(definition, write=True)
                report = check_references(definition)
                self.assertEqual(self.anchor_reports(report, "stdo_default.json"),
                                 [("breach", "numbered-anchor", uri)], render_text(report))
                if kind != "numbered":
                    self.assertEqual(exit_status(report), 1, render_text(report))

    def test_text_written_as_a_link_is_a_dead_citation_and_a_numbered_headings_anchor_in_it_a_breach(self) -> None:
        # CommonMark reads no link in `[it](MY TARGET.md#...)`: the citation is dead whatever it names, so a namesake's
        # anchor there is not resolved, and its breach is the dead citation
        for kind in self.ANCHOR_KINDS:
            destination = "MY " + self.ANCHOR_KINDS[kind][0]
            with self.subTest(kind=kind):
                report, _, _ = self.check_form(kind, "inline link", destination)
                expected = [("breach", "dead-citation", destination)]
                if kind == "numbered":
                    expected.append(("breach", "numbered-anchor", destination))
                self.assertEqual(self.anchor_reports(report), sorted(expected), report["text"])

    def test_an_autolink_names_a_page_not_read_so_a_numbered_anchor_in_it_is_one_by_its_form(self) -> None:
        # an autolink has a scheme; as a link to the same address, it is a breach; a namesake's anchor cannot be told
        for line, expected in (
            ("See <https://example.org/TARGET.md#4-procedures> here.",
             [("breach", "numbered-anchor", "https://example.org/TARGET.md#4-procedures")]),
            ("See [it](https://example.org/TARGET.md#4-procedures).",
             [("breach", "numbered-anchor", "https://example.org/TARGET.md#4-procedures")]),
            ("See <https://example.org/TWIN.md#procedures-1> here.", []),
        ):
            with self.subTest(line=line):
                report = self.check([line])
                self.assertEqual(self.anchor_reports(report), expected, report["text"])

    def test_one_line_holds_one_report_for_each_form_its_own_class(self) -> None:
        targets = {**self.ANCHOR_KINDS["numbered"][1], **self.NAMESAKES}
        for line, expected in (
            ("See <TARGET.md#4-procedures> and TARGET.md#4-procedures here.",
             [("breach", "numbered-anchor", "TARGET.md#4-procedures"),
              ("note", "numbered-anchor", "TARGET.md#4-procedures")]),
            ("See TWIN.md#procedures-1 and [it](TWIN.md#procedures-1) here.",
             [("breach", "numbered-anchor", "TWIN.md#procedures-1"), ("note", "numbered-anchor", "TWIN.md#procedures-1")]),
        ):
            with self.subTest(line=line):
                report = self.check([line], **targets)
                self.assertEqual(self.anchor_reports(report), expected, report["text"])

    def test_the_anchor_forms_controls_keep_their_reports(self) -> None:
        # a dead fragment in each form is a dead citation, and a heading's plain anchor is none; code and a text
        # file's prose cite nothing, so there a namesake's anchor is no report and a numbered heading's a note
        plain = {"specification__requirements__PLAIN.md": "# Plain\n\n## Scope\n\nS.\n", **self.NAMESAKES}
        for form, (page, line, text, _) in self.ANCHOR_FORMS.items():
            for destination, expected in (("TWIN.md#no-such-heading", "dead-citation"), ("PLAIN.md#scope", None)):
                with self.subTest(form=form, destination=destination):
                    written = line.format(destination)
                    report = (self.check([], **plain, **{page.replace("/", "__"): written}) if page
                              else self.check([written], **plain))
                    self.assertEqual(self.anchor_reports(report, page),
                                     [("breach", expected, text.format(destination))] if expected else [],
                                     report["text"])
        for kind, (destination, targets) in self.ANCHOR_KINDS.items():
            with self.subTest(code=kind):
                report = self.check([f"See `{destination}` in code."], **targets)
                self.assertEqual(self.anchor_reports(report), [], report["text"])
            with self.subTest(text_file=kind):
                report = self.check([], **targets, **{
                    "specification__requirements__notes.txt": f"See {destination} and [it]({destination}).\n"})
                self.assertEqual(
                    self.anchor_reports(report, "specification/requirements/notes.txt"),
                    [("note", "numbered-anchor", destination)] * 2 if kind == "numbered" else [], report["text"])

    def test_a_page_whose_citations_the_check_does_not_resolve_takes_the_same_decision(self) -> None:
        # a record, and the scan alone: the resolver reads the page there for its anchors, and a destination it cannot
        # read is listed, not an error
        text = ("# Old\n\nStatus: superseded\n\nSee [it](GUIDE.md#7-scope), <GUIDE.md#7-scope>, "
                '<a href="GUIDE.md#7-scope">it</a> and GUIDE.md#7-scope.\n\nSee [x](http://[::1/GUIDE.md#7-scope).\n')
        expected = [(5, "numbered-anchor", "GUIDE.md#7-scope", False)] * 3 + [
            (5, "numbered-anchor", "GUIDE.md#7-scope", True), (7, "numbered-anchor", "http://[::1/GUIDE.md#7-scope", False)]
        for page in (Path("/nowhere/design/old.md"), None):
            with self.subTest(page=page):
                found = scan_page(text, page=page, place="superseded-record")
                self.assertEqual([(item.line, item.kind, item.text, item.note) for item in found
                                  if item.kind == "numbered-anchor"], expected)

    def test_one_typed_decision_gives_an_anchor_reports_class_from_the_resolvers_shape(self) -> None:
        declared, text = reference_binding._DECLARED_SHAPES, reference_binding._TEXT_SHAPES
        self.assertFalse(declared & text)
        for shape in declared:
            for finder in ("anchor", "citation"):
                self.assertEqual(reference_binding._anchor_finder(shape, finder), finder, shape)
                self.assertFalse(reference_binding._is_note(reference_binding._anchor_finder(shape, finder)))
        for shape in text:
            self.assertEqual(reference_binding._anchor_finder(shape, "anchor"), "text", shape)
            self.assertTrue(reference_binding._is_note(reference_binding._anchor_finder(shape, "citation")))
        # a shape no reader gives is an error, never a class
        for shape in ("Angle", "link", "prose"):
            with self.subTest(shape=shape), self.assertRaises(KeyError):
                reference_binding._anchor_finder(shape, "anchor")
        # each shape the resolver gives a Markdown page's destination, a citation's or one it lists, is one the
        # decision knows
        page = Path("/nowhere/specification/x.md")
        text_of_page = ("# X\n\nSee [a](a.md#4-x), ![b](b.png), [c][d], <e.md#4-x>, <https://example.org/f.md>,\n"
                        '<a href="g.md#4-x">g</a>, <img src="h.png"> and [i](my i.md).\n\n[d]: c.md#4-x\n')
        citations, listed = reference_binding._page_citations(text_of_page, page, lambda name, at: (None, "", None))
        shapes = {citation.shape for citation in citations} | {item["shape"] for item in listed if "shape" in item}
        self.assertEqual({"inline", "image", "definition", "angle", "href", "src", "written", "autolink"}, shapes)
        self.assertLessEqual(shapes, declared | text, shapes)

    def test_a_json_pointer_of_the_definition_stays_a_breach_and_a_json_value_the_scan_finds_is_a_note(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / "specification/requirements/data.json",
                  json.dumps({"manifest_sha256": "ab12" * 16, "name": "larder-1.2.md"}) + "\n")
            report = check_references(definition)
            mine = [item for item in report["notes"] if item["path"] == "specification/requirements/data.json"]
            self.assertEqual(sorted((item["kind"], item["text"]) for item in mine),
                             [("content-digest", "ab12" * 16), ("version-in-name", "larder-1.2.md")], render_text(report))
            self.assertEqual((report["breaches"], exit_status(report)), ([], 0), render_text(report))
            document = json.loads(definition.read_text())
            document["local_constitution"] = {"disambiguations": [{"term": "x", "basis": ["#/constitution/entrypoints/0"]}]}
            write(definition, json.dumps(document, indent=2) + "\n")
            report = check_references(definition)
            self.assertEqual(self.kinds(report["breaches"]), [("ordinal", "#/constitution/entrypoints/0")],
                             render_text(report))
            self.assertEqual(exit_status(report), 1)
            # a field of the definition that holds a numbered anchor whole is a destination the check resolves: a
            # breach; the same value in a data file is text the scan finds: a note
            write(root / "specification/requirements/GUIDE.md", "# Guide\n\n## 7. Scope\n\nThe scope.\n")
            write(root / "specification/requirements/data.json", json.dumps({"see": "./GUIDE.md#7-scope"}) + "\n")
            document["constitution"]["additional_authorities"] = ["./specification/requirements/GUIDE.md#7-scope"]
            write(definition, json.dumps(document, indent=2) + "\n")
            report = check_references(definition)
            self.assertEqual(sorted((item["path"], item in report["notes"]) for item in report["breaches"] + report["notes"]
                                    if item["kind"] == "numbered-anchor"),
                             [("specification/requirements/data.json", True), ("stdo_default.json", False)],
                             render_text(report))

    def test_an_address_into_the_methods_repository_and_the_version_in_it_are_notes(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates(), self.STANDARDS)
            document = json.loads(definition.read_text())
            document["constitution"]["stdo"]["source"] = {"repository": "https://github.com/example/method.git"}
            write(definition, json.dumps(document, indent=2) + "\n")
            write(project / self.PAGE, self.HEAD + (
                "See https://github.com/example/method/blob/v9.8.7/standards/SPEC_METHOD.md#reference-binding.\n"))
            report = check_references(definition, store=store)
            self.assertEqual((report["breaches"], exit_status(report)), ([], 0), render_text(report))
            found = {(item["kind"], item["instead"].startswith(reference_binding.NOTE_LEAD)) for item in report["notes"]}
            self.assertEqual(found, {("version-in-name", True), ("release-version", True)}, render_text(report))
            version = next(item for item in report["notes"] if item["kind"] == "release-version")
            # the address names whose version it is: the message says it is the method's, with no doubt
            self.assertEqual(version["instead"], reference_binding.NOTE_LEAD + reference_binding._METHOD_ADVICE)
            # T-013: the same version written in prose before the address is read at its own occurrence, which no
            # address holds: the message does not call it the method's
            write(project / self.PAGE, self.HEAD + (
                "Acme release v9.8.7 runs; see "
                "https://github.com/example/method/blob/v9.8.7/standards/SPEC_METHOD.md#reference-binding.\n"))
            report = check_references(definition, store=store)
            self.assertEqual(sorted(item["instead"] == reference_binding.NOTE_LEAD + reference_binding._METHOD_ADVICE
                                    for item in report["notes"] if item["kind"] == "release-version"),
                             [False, True], render_text(report))


class ScanCost(unittest.TestCase):
    """T-013: the scan maps each report in a JSON string to its place as written. At d3d558a4a it rebuilt the
    whole string's offset table for each report, so one string's reports cost its length once each: the large
    Product's check did not finish. The string's escapes are read once, for all of its reports (`_Written`)."""

    DIGEST = "ab" * 32

    @staticmethod
    def written_places(written: str) -> list[int]:
        """Where each character of a JSON string's value opens in its text as written, and its end, read
        character by character, as the JSON reader reads it."""
        places, at = [], 0
        while at < len(written):
            places.append(at)
            if written[at] != "\\":
                at += 1
            elif written[at + 1] != "u":
                at += 2
            else:
                high = 0xD800 <= int(written[at + 2 : at + 6], 16) < 0xDC00
                at += 6
                if high and re.match(r"\\u[dD][c-fC-F]", written[at : at + 6]):
                    at += 6
        return places + [at]

    def expected(self, text: str) -> list[tuple[int, int]]:
        """The span on its one line of each digest each string of `text` holds, from the strings as written."""
        spans = []
        for token in re.finditer(r'"((?:[^"\\]|\\.)*)"', text):
            written = token.group(1)
            value = json.loads(token.group(0))
            places = self.written_places(written)
            self.assertEqual(len(places), len(value) + 1)
            start = value.find(self.DIGEST)
            while start >= 0:
                spans.append((token.start(1) + places[start], token.start(1) + places[start + len(self.DIGEST)]))
                start = value.find(self.DIGEST, start + 1)
        return sorted(spans)

    def test_each_report_in_a_json_string_stands_at_its_own_written_place(self) -> None:
        digest = self.DIGEST
        values = {
            "unescaped": f"{digest} and {digest}",
            "line feeds": f"{digest}\n{digest}\n",
            "a path": f"./specification/{digest}/frames/X.md",
            "non-ASCII": f"été {digest}   {digest}",
            "surrogate pairs": f"\U0001F600 {digest} \U0001F600\U0001F600 {digest}",
            "quotes and backslashes": f'"{digest}" \\ {digest}',
        }
        texts = {}
        for name, value in values.items():
            for ascii_only in (True, False):
                # the same value in two strings on one line, so each report is its own occurrence
                one = json.dumps(value, ensure_ascii=ascii_only)
                text = '{"a": ' + one + ', "b": [' + one + "]}"
                texts[f"{name}, ascii {ascii_only}"] = text
                texts[f"{name}, ascii {ascii_only}, slash escaped"] = text.replace("/", "\\/")
                texts[f"{name}, ascii {ascii_only}, slash as \\u002f"] = text.replace("/", "\\u002f")
        # a lone surrogate is one character, and so is a high one before an escape that is no low one
        texts["lone surrogates"] = '{"a": "\\ud800 ' + digest + ' \\udc00\\ud83d\\u0041 ' + digest + '"}'
        for name, text in texts.items():
            with self.subTest(text=name):
                self.assertEqual(json.loads(text), json.loads(text))
                reports = scan_page(text, page=Path("data.json"))
                found = sorted(report.span for report in reports
                               if report.kind == "content-digest" and report.text == digest)
                self.assertEqual(found, self.expected(text))
                self.assertTrue(found)
                for start, end in found:
                    self.assertEqual(json.loads('"' + text[start:end] + '"'), digest)

    def test_a_json_strings_reports_cost_its_length_once(self) -> None:
        """The work of the scan, counted as the calls it makes, which a run repeats exactly: four times the
        string and four times its reports cost about four times the work, where the product would cost
        sixteen. At d3d558a4a the ratio was about sixteen."""
        def work(entries: int) -> int:
            text = json.dumps({"log": "".join(f"{index:064x}\n" for index in range(entries))})
            calls = [0]

            def count(frame: object, event: str, arg: object) -> None:
                calls[0] += 1

            sys.setprofile(count)
            try:
                reports = scan_page(text, page=Path("probe.json"))
            finally:
                sys.setprofile(None)
            self.assertEqual(sum(report.kind == "content-digest" for report in reports), entries)
            self.assertTrue(all(report.span is not None for report in reports))
            return calls[0]

        work(8)  # the patterns a first scan compiles are compiled once
        small, large = work(40), work(160)
        self.assertLess(large / small, 6, (small, large))


class DefinitionsWhereCommonMarkReadsThem(unittest.TestCase):
    """The fifth review's first defect: a link reference definition stands wherever CommonMark
    lets it, inside a blockquote, in a list item and after a thematic break as at the top of a
    page. Each is a citation: a dead one is reported at its line, a live one is listed by
    --cited, and `stdo retarget` rewrites the definition line."""

    PAGE = (
        "# Probe\n\n"
        "> Pond rules follow [the pond][quoted].\n>\n> [quoted]: water.md#pond-water\n\n"  # 5
        "- Pond care follows [the pond][listed].\n\n  [listed]: water.md#pond-water\n\n"  # 9
        "***\n[ruled]: water.md#pond-water\n\n"  # 12
        "Pond levels follow [ruled].\n"
    )

    def project(self, root: Path, page: str) -> Path:
        definition = product(root)
        record_adoption(definition)
        write(root / "specification/requirements/water.md", "# Water\n\n## Pond water\n\nClear.\n")
        write(root / "specification/requirements/probe.md", page)
        record_names(definition, write=True)
        return definition

    def test_a_dead_definition_in_each_container_is_reported(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root, self.PAGE.replace("#pond-water", "#pond-weed"))
            report = check_as_found(definition)
            self.assertEqual([(item["line"], item["kind"], item["text"]) for item in report["breaches"]
                              if item["path"] == "specification/requirements/probe.md"],
                             [(5, "dead-citation", "water.md#pond-weed"), (9, "dead-citation", "water.md#pond-weed"),
                              (12, "dead-citation", "water.md#pond-weed")])

    def test_a_live_definition_in_each_container_is_listed_and_moved(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root, self.PAGE)
            self.assertEqual(check_as_found(definition)["breaches"], [])
            listing = cited_by(definition, "specification/requirements/water.md#pond-water")
            self.assertEqual([(item["path"], item["line"]) for item in listing["citations"]],
                             [("specification/requirements/probe.md", line) for line in (5, 9, 12)])
            requirements = root / "specification/requirements"
            (requirements / "water.md").rename(requirements / "pond water.md")
            result = retarget(definition, "specification/requirements/water.md",
                              "specification/requirements/pond water.md", write=True)
            self.assertEqual(result["not_changed"], [], result)
            self.assertEqual((requirements / "probe.md").read_text(), self.PAGE.replace(
                "water.md#pond-water", "<pond water.md#pond-water>"))
            keep_names_current(definition)
            self.assertEqual(check_as_found(definition)["breaches"], [])


class AnchorsWhereAPageRendersOne(unittest.TestCase):
    """The fifth review's third defect: an anchor exists only where a rendered page has one, a
    heading's, or the `id` of an HTML element outside code, or the `name` of an `a` element there,
    as PRODUCT_DEFINITION, Reference check, and the alias line state. Escaped HTML, HTML shown in
    code, a `data-id` attribute and a `name` on any other element declare none: a link to it is a
    dead citation, and the names record records nothing for it."""

    def test_escaped_html_code_and_data_id_declare_no_anchor(self) -> None:
        hidden = {
            "escaped": "An example: \\<a id=\"sample\"></a> shows the form.\n",
            "entities": "An example: &lt;a id=\"sample\"&gt;&lt;/a&gt; shows the form.\n",
            "code span": "An example: `<a id=\"sample\"></a>` shows the form.\n",
            "fence": "An example:\n\n```html\n<a id=\"sample\"></a>\n```\n",
            "data-id": "<div data-id=\"sample\">An example.</div>\n",
            "data-id inline": "An <span data-id=\"sample\">example</span>.\n",
            # a name is an anchor only on an `a` element
            "name on a div": "<div name=\"sample\">An example.</div>\n",
            "name on a span": "An <span name=\"sample\">example</span>.\n",
        }
        for name, body in hidden.items():
            with self.subTest(name=name), tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary)
                definition = product(root)
                record_adoption(definition)
                write(root / "specification/requirements/samples.md", "# Samples\n\n" + body)
                write(root / "specification/requirements/probe.md", "# Probe\n\nSee [the sample](samples.md#sample).\n")
                record_names(definition, write=True)
                record = json.loads(names_path(definition).read_text())
                self.assertNotIn("sample", record["pages"].get("specification/requirements/samples.md", []))
                report = check_as_found(definition)
                self.assertEqual([(line, kind) for path, line, kind, _ in lines_of(report)
                                  if path == "specification/requirements/probe.md"], [(3, "dead-citation")])

    def test_an_id_on_an_element_outside_code_is_an_anchor(self) -> None:
        for body in ("<a id=\"sample\"></a>\nAn example.\n", "<div id=\"sample\">An example.</div>\n",
                     "An <span id=\"sample\">example</span>.\n", "<a name=\"sample\"></a>\nAn example.\n"):
            with self.subTest(body=body), tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary)
                definition = product(root)
                record_adoption(definition)
                write(root / "specification/requirements/samples.md", "# Samples\n\n" + body)
                write(root / "specification/requirements/probe.md", "# Probe\n\nSee [the sample](samples.md#sample).\n")
                record_names(definition, write=True)
                self.assertIn("sample", json.loads(names_path(definition).read_text())["pages"][
                    "specification/requirements/samples.md"])
                self.assertEqual(check_as_found(definition)["breaches"], [])


class SameWordHeadingsAreTheAuthorsChoice(unittest.TestCase):
    """The fifth review's second defect: a link to the anchor one of a page's same-word headings
    has is reported, and the repair is the author's: the message lists every heading with these
    words by its line and its parent heading's words, tells the author to choose the one meant
    and give it an alias of its own, and names none; `stdo retarget` proposes nothing."""

    STORAGE = "# Storage\n\n## Cold store\n\n### Acceptance\n\nCold.\n\n## Dry store\n\n### Acceptance\n\nDry.\n"
    PROBE = ("# Probe\n\nCold goods meet [acceptance](storage.md#acceptance); dry goods "
             "[acceptance](storage.md#acceptance-1).\n")
    INSERT = ("## Cold store", "## Intake\n\n### Acceptance\n\nIn.\n\n## Cold store")
    CANDIDATE = re.compile(r'"([^"]+)" at line (\d+), (?:under "([^"]+)"|at the top of the page)')

    def project(self, root: Path) -> Path:
        definition = product(root)
        record_adoption(definition)
        write(root / "specification/requirements/storage.md", self.STORAGE)
        write(root / "specification/requirements/probe.md", self.PROBE)
        record_names(definition, write=True)
        return definition

    def messages(self, definition: Path) -> list[str]:
        report = check_as_found(definition)
        return [item["instead"] for item in report["breaches"] if item["path"] == "specification/requirements/probe.md"]

    def assert_chooses_none(self, advice: str, candidates: list[tuple[str, str, str]]) -> None:
        self.assertEqual(self.CANDIDATE.findall(advice), candidates, advice)
        self.assertIn("choose the heading meant", advice)
        self.assertIn("give it an alias of its own", advice)
        # the alias's form, with no name written for one of them
        self.assertEqual(re.findall(r'<a id="([^"]*)"></a>', advice), ["<alias>"], advice)
        self.assertNotIn("stdo retarget", advice)

    def test_each_message_lists_every_namesake_and_names_none(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            messages = self.messages(definition)
            self.assertEqual(len(messages), 2)
            for advice in messages:
                self.assert_chooses_none(advice, [("Acceptance", "5", "Cold store"), ("Acceptance", "11", "Dry store")])
            for anchor in ("acceptance", "acceptance-1"):
                result = retarget(definition, f"specification/requirements/storage.md#{anchor}", write=True)
                self.assertEqual((result["changes"], result["written"]), ([], []), result)
            self.assertEqual((root / "specification/requirements/probe.md").read_text(), self.PROBE)

    def test_an_insert_above_never_turns_a_message_into_a_recommendation(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            before = self.messages(definition)
            storage = root / "specification/requirements/storage.md"
            write(storage, storage.read_text().replace(*self.INSERT))
            keep_names_current(definition)
            after = self.messages(definition)
            self.assertEqual(len(after), len(before))
            for advice in after:
                self.assert_chooses_none(advice, [("Acceptance", "5", "Intake"), ("Acceptance", "11", "Cold store"),
                                                  ("Acceptance", "17", "Dry store")])
            for anchor in ("acceptance", "acceptance-1", "acceptance-2"):
                result = retarget(definition, f"specification/requirements/storage.md#{anchor}", write=False)
                self.assertEqual(result["changes"], [], result)

    def test_retarget_guesses_no_move_while_the_page_still_holds_the_anchor(self) -> None:
        """The rc.12 rehearsal's defect: another page holding a heading with the same words made
        `stdo retarget storage.md#acceptance` move the link there, though storage.md still holds
        #acceptance. A heading the old page still holds has not moved: retarget proposes nothing
        and says why."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / "specification/requirements/storage.md", self.STORAGE)
            write(root / "specification/requirements/plots.md", "# Plots\n\n## Acceptance\n\nLet.\n")
            write(root / "specification/requirements/probe.md", self.PROBE)
            record_names(definition, write=True)
            for anchor in ("acceptance", "acceptance-1"):
                result = retarget(definition, f"specification/requirements/storage.md#{anchor}", write=True)
                self.assertEqual((result["changes"], result["written"]), ([], []), result)
                [item] = result["not_changed"]
                self.assertIn(f"specification/requirements/storage.md still holds {anchor}", item["reason"])
                self.assertIn(f"`stdo retarget --definition stdo_default.json specification/requirements/storage.md#"
                              f"{anchor} <new page>#<anchor> --write`", item["reason"])
            self.assertEqual((root / "specification/requirements/probe.md").read_text(), self.PROBE)

    def test_the_listing_names_the_alias_chosen_not_a_position(self) -> None:
        """The rc.12 rehearsal: after the author's alias and an insert above, `--cited` of the alias
        summed up its citations under the heading's anchor, #acceptance-1, a position among the
        same-word headings, which the check never offers. The listing names the alias asked."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.project(root)
            storage = root / "specification/requirements/storage.md"
            write(storage, storage.read_text().replace(
                "### Acceptance\n\nCold.", '### Acceptance\n<a id="cold-store-acceptance"></a>\n\nCold.').replace(
                *self.INSERT))
            write(root / "specification/requirements/probe.md",
                  "# Probe\n\nCold goods meet [acceptance](storage.md#cold-store-acceptance).\n")
            keep_names_current(definition)
            self.assertEqual(check_as_found(definition)["breaches"], [])
            listing = cited_by(definition, "specification/requirements/storage.md#cold-store-acceptance")
            self.assertEqual(listing["target"], "specification/requirements/storage.md#cold-store-acceptance")
            self.assertEqual([(item["path"], item["line"]) for item in listing["citations"]],
                             [("specification/requirements/probe.md", 3)])

    def test_a_namesake_at_the_top_of_the_page(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / "specification/requirements/notes.md", "# Notes\n\nOne.\n\n# Notes\n\nTwo.\n")
            write(root / "specification/requirements/probe.md", "# Probe\n\nSee [the notes](notes.md#notes).\n")
            record_names(definition, write=True)
            [advice] = self.messages(definition)
            self.assertEqual(self.CANDIDATE.findall(advice), [("Notes", "1", ""), ("Notes", "5", "")], advice)

class LinkFormsByPlace(unittest.TestCase):
    """The fifth review's table: each link form in each place a page can hold it. In a
    container a dead target is a breach at the line that writes the destination, and a live one
    is listed by --cited and moved by `stdo retarget`, save a path in angle brackets written as a
    heading's words, which makes the heading's anchor: no rewrite renames an anchor, so it is
    listed as not changed and corrected by hand. In a hiding place the link is nothing: no
    breach, not listed, not moved (the command lists it as a mention for the author to read). An
    escaped or entity-written link renders as its text: it is no link, and the one path it leaves
    in prose is read once by the path rules, as any path written in prose is. `grid` holds each
    cell's outcome after the test."""

    FORMS = {
        "inline": ("[the pond]({d})", ""),
        "angle-bracketed": ("[the pond](<{d}>)", ""),
        "full reference": ("[the pond][pond]", "[pond]: {d}"),
        "collapsed reference": ("[pond][]", "[pond]: {d}"),
        "shortcut reference": ("[pond]", "[pond]: {d}"),
        "html anchor": ('<a href="{d}">the pond</a>', ""),
        "path in angle brackets": ("<{d}>", ""),
    }
    # each place, a line holding {D} dropped where the form has no definition
    CONTAINERS = {
        "top level": "Pond care follows {L}.\n\n{D}\n",
        "blockquote": "> Pond care follows {L}.\n>\n> {D}\n",
        "list item": "- Pond care follows {L}.\n\n  {D}\n",
        "nested list": "- Ponds\n  - Pond care follows {L}.\n\n    {D}\n",
        "table cell": "| Rule | Text |\n|---|---|\n| care | follows {L} |\n\n{D}\n",
        "heading text": "## Care follows {L}\n\n{D}\n",
        "after a thematic break": "***\nPond care follows {L}.\n\n***\n{D}\n",
        "after an HTML block": "<div>\nAside.\n</div>\n\nPond care follows {L}.\n\n<div>\nAside.\n</div>\n\n{D}\n",
        "inside emphasis": "*Pond care follows {L}.*\n\n{D}\n",
    }
    HIDING = {
        "code span": "Pond care follows `{L}`.\n\n`{D}`\n",
        "fenced code, backticks": "```\nPond care follows {L}.\n{D}\n```\n",
        "fenced code, tildes": "~~~\nPond care follows {L}.\n{D}\n~~~\n",
        "fenced code, nested": "````\n```\nPond care follows {L}.\n{D}\n```\n````\n",
        "indented code": "    Pond care follows {L}.\n    {D}\n",
        "HTML comment, a block": "<!--\nPond care follows {L}.\n{D}\n-->\n",
        "HTML comment, in a paragraph": "Pond care follows <!-- {L} --> today.\n\nAnd <!-- {D} --> too.\n",
        "HTML block": "<div>\nPond care follows {L}.\n{D}\n</div>\n",
    }
    # the first character of the link and of its definition written so that it is text
    TEXT = {"escaped characters": {"[": "\\[", "<": "\\<"}, "entity references": {"[": "&#91;", "<": "&lt;"}}
    # what reads the path an escaped or entity-written link leaves in prose: a path in angle
    # brackets is read as one, any other as a bare path
    ANGLE = {("escaped characters", "angle-bracketed"), ("escaped characters", "path in angle brackets"),
             ("entity references", "angle-bracketed")}
    LIVE, DEAD = "water.md#pond-water", "water.md#pond-weed"
    REQUIREMENTS = "specification/requirements"
    grid: dict[tuple[str, str], str] = {}

    def page(self, place: str, form: str, destination: str) -> str:
        template = {**self.CONTAINERS, **self.HIDING}.get(place, self.CONTAINERS["top level"])
        link, definition = (part.replace("{d}", destination) for part in self.FORMS[form])
        if place in self.TEXT:
            link, definition = (self.TEXT[place][part[0]] + part[1:] if part else part for part in (link, definition))
        lines = [line for line in template.split("\n") if definition or "{D}" not in line]
        return "# Probe\n\n" + "\n".join(lines).replace("{L}", link).replace("{D}", definition)

    def expected(self, place: str, form: str) -> str:
        """The form of the page's one citation, a link or a bare path, or nothing."""
        if place in self.TEXT:
            return "link" if (place, form) in self.ANGLE else "path"
        if place in self.HIDING and not (place == "HTML block" and form == "html anchor"):
            return "nothing"
        return "link"  # an HTML element in an HTML block is HTML the page renders

    def product(self, root: Path, place: str, destination: str) -> tuple[Path, dict[str, str]]:
        definition = product(root)
        record_adoption(definition)
        write(root / self.REQUIREMENTS / "water.md", "# Water\n\n## Pond water\n\nClear.\n")
        pages = {}
        for number, form in enumerate(self.FORMS, 1):
            pages[form] = f"{self.REQUIREMENTS}/probe-{number}.md"
            write(root / pages[form], self.page(place, form, destination))
        record_names(definition, write=True)
        return definition, pages

    @staticmethod
    def line_of(text: str) -> int:
        return next(number for number, line in enumerate(text.splitlines(), 1) if "water.md" in line)

    def test_each_form_in_each_place(self) -> None:
        failed: list[str] = []
        for place in [*self.CONTAINERS, *self.HIDING, *self.TEXT]:
            with self.subTest(place=place), tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary)
                outcome: dict[str, list[str]] = {form: [] for form in self.FORMS}
                # a dead target
                definition, pages = self.product(root / "dead", place, self.DEAD)
                report = check_as_found(definition)
                for form, path in pages.items():
                    found = [(item["line"], item["kind"]) for item in report["breaches"] if item["path"] == path]
                    line = self.line_of((root / "dead" / path).read_text())
                    want = [] if self.expected(place, form) == "nothing" else [(line, "dead-citation")]
                    outcome[form].append("breach" if found else "no breach")
                    if found != want:
                        failed.append(f"{place} / {form} / dead: {found} != {want}")
                # a live target, listed and moved
                definition, pages = self.product(root / "live", place, self.LIVE)
                written = {form: (root / "live" / path).read_text() for form, path in pages.items()}
                if check_as_found(definition)["breaches"]:
                    failed.append(f"{place} / live: {render_text(check_as_found(definition))}")
                listing = cited_by(definition, f"{self.REQUIREMENTS}/water.md#pond-water")["citations"]
                for form, path in pages.items():
                    found = [(item["line"], item["form"]) for item in listing if item["path"] == path]
                    expected = self.expected(place, form)
                    want = [] if expected == "nothing" else [(self.line_of(written[form]), expected)]
                    outcome[form].append(f"listed as a {found[0][1]}" if found else "not listed")
                    if found != want:
                        failed.append(f"{place} / {form} / listed: {found} != {want}")
                (root / "live" / self.REQUIREMENTS / "water.md").rename(root / "live" / self.REQUIREMENTS / "ponds.md")
                result = retarget(definition, f"{self.REQUIREMENTS}/water.md", f"{self.REQUIREMENTS}/ponds.md",
                                  write=True)
                mentioned = sorted(item["path"] for item in result["not_changed"] if item["form"] == "mention")
                hidden = sorted(path for form, path in pages.items() if self.expected(place, form) == "nothing")
                # a path in angle brackets written as a heading's words makes the heading's anchor, and
                # no rewrite renames an anchor: it is listed as not changed, for the author's hand;
                # every other form's destination makes no anchor and is rewritten
                worded = sorted(path for form, path in pages.items()
                                if place == "heading text" and form == "path in angle brackets")
                in_words = sorted(item["path"] for item in result["not_changed"] if item["form"] == "link"
                                  and "stands in the words of a heading" in item["reason"])
                if (mentioned != hidden or in_words != worded
                        or len(result["not_changed"]) != len(mentioned) + len(in_words)):
                    failed.append(f"{place} / moved: not changed {result['not_changed']}")
                for form, path in pages.items():
                    after = (root / "live" / path).read_text()
                    want = (written[form] if self.expected(place, form) == "nothing" or path in worded
                            else written[form].replace("water.md#", "ponds.md#"))
                    outcome[form].append("moved" if after != written[form] else
                                         "not moved, a mention" if path in mentioned else "not moved")
                    if after != want:
                        failed.append(f"{place} / {form} / moved: {after!r} != {want!r}")
                keep_names_current(definition)
                after = check_as_found(definition)
                # a path written as a heading's words stays as written: it is reported dead at its line,
                # with the heading's remedy, the alias first, and no anchor of the heading is renamed
                unwritten = [item for item in after["breaches"] if item["path"] in worded
                             and item["kind"] == "dead-citation"
                             and item["instead"].startswith("first keep the heading's anchor: write <a id=")]
                # a mention, or a path left in a heading's words, leaves the page in the names record,
                # reported until it is rewritten by hand
                kept = [item for item in after["breaches"] if item["path"] == "stdo_default.names.json"
                        and item["text"] == f"{self.REQUIREMENTS}/water.md"]
                if ([item for item in after["breaches"] if item not in unwritten + kept]
                        or bool(worded) != bool(unwritten) or bool(mentioned or worded) != bool(kept)
                        or bool(mentioned) != bool(result["names_record"].get("kept"))):
                    failed.append(f"{place} / after the move: {render_text(after)}")
                for form in self.FORMS:
                    self.grid[(place, form)] = ", ".join(outcome[form])
        self.assertEqual(failed, [])


class PlacesTheParserReads(unittest.TestCase):
    """Every reader takes a page's structure at the offsets the parser read, and the reading
    verifies each link's place against the page. Where the two disagree, the page is reported and
    no part of it is read: the check is invalid and `stdo retarget` refuses, so no citation is
    skipped and none is rewritten at a wrong place."""

    def test_a_place_that_does_not_agree_is_reported_never_skipped(self) -> None:
        from stdo_toolchain import commonmark

        placer = commonmark._Placer

        class Shifted(placer):  # type: ignore[misc, valid-type]
            def __call__(self, offset: int) -> int:
                return super().__call__(offset) + 1

        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / "specification/requirements/water.md", "# Water\n\n## Pond water\n\nClear.\n")
            probe = write(root / "specification/requirements/probe.md", "# Probe\n\nSee [the pond](water.md#pond-water).\n")
            record_names(definition, write=True)
            before = probe.read_text()
            commonmark.parse.cache_clear()
            commonmark._Placer = Shifted
            try:
                code, output = run_main_as_found("check-references", "--definition", str(definition), "--json")
                report = json.loads(output)
                reasons = {item["path"]: item["reason"] for item in report["invalid"]}
                self.assertEqual(code, 2, output)
                self.assertIn("could not place what it read (markdown: the link at line 3 could not be placed)",
                              reasons["specification/requirements/probe.md"])
                code, output = run_main_as_found(
                    "retarget", "--definition", str(definition), "specification/requirements/water.md",
                    "specification/requirements/ponds.md", "--write")
                self.assertEqual(code, 2, output)
                self.assertIn("specification/requirements/probe.md: the check reads the page as CommonMark",
                              json.loads(output)["error"])
            finally:
                commonmark._Placer = placer
                commonmark.parse.cache_clear()
            self.assertEqual(probe.read_text(), before)
            self.assertEqual(check_as_found(definition)["invalid"], [])


class ParsedOnce(unittest.TestCase):
    """rc.23's statement read (U1): the parser kept 512 texts, so a check over more pages parsed some of them
    again. Each page's text is parsed once per process, one command: a check over more Markdown pages than that
    cache held, and more HTML pages than the HTML page cache held, each HTML page cited by its anchor, parses each
    text it reads once, counted at the parser itself, not at its cache."""

    def test_each_page_text_is_parsed_once_per_process(self) -> None:
        import collections
        from unittest import mock
        from stdo_toolchain import commonmark

        markdown: collections.Counter[str] = collections.Counter()
        html: collections.Counter[str] = collections.Counter()
        read, places = commonmark._Reader.read, commonmark._html_places

        def reading(reader, text, *args, **kwargs):
            markdown[text] += 1
            return read(reader, text, *args, **kwargs)

        def placing(text, at, *args, **kwargs):
            if not isinstance(at, commonmark._Placer):
                html[text] += 1  # an HTML page's own parse, which `html_page` makes; a block's is the Markdown page's
            return places(text, at, *args, **kwargs)

        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            for n in range(600):
                # each page cites the next page's heading and an HTML page's element, whose anchors the check reads
                # from the HTML page's text again where it resolves the citation
                write(root / f"{REQUIREMENTS}/p{n}.md", f"# P{n}\n\nSee [the next](p{(n + 1) % 600}.md#p{(n + 1) % 600}) "
                                                         f"and [its page](h{n % 80}.html#h{n % 80}).\n")
            for n in range(80):
                write(root / f"{REQUIREMENTS}/h{n}.html",
                      f'<html><body>\n<p id="h{n}"><a href="p{n}.md#p{n}">p</a></p>\n</body></html>\n')
            record_names(definition, write=True)
            commonmark.parse.cache_clear()
            commonmark.html_page.cache_clear()
            with mock.patch.object(commonmark._Reader, "read", reading), \
                    mock.patch.object(commonmark, "_html_places", placing):
                report = check_as_found(definition)
        self.assertEqual((report["breaches"], report["invalid"]), ([], []))
        self.assertGreater(len(markdown), 600)
        self.assertGreaterEqual(len(html), 80)
        # each text the check parsed, parsed once: a text parsed twice is named by its opening
        self.assertEqual({text[:80] for text, count in markdown.items() if count > 1}, set())
        self.assertEqual({text[:80] for text, count in html.items() if count > 1}, set())


REQUIREMENTS = "specification/requirements"
# a binary file: a PNG's signature, which holds a NUL byte
PNG = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR"


class DeadLinksToAnyFile(unittest.TestCase):
    """The rc.12 review's first defect: a Markdown link to a missing `delivery-instructions.json`,
    and one to a missing `.txt` file, passed the predicate with 0 breaches and 0 notes, and once
    the files existed `--cited` did not list the link. Every relative link or image of a checked
    page cites its target, whatever the target's suffix or kind, a file or a folder: a target that
    does not exist is a dead citation, `--cited` lists the citers of one that does, its fragment is
    read only where the target is a Markdown or HTML page, and a query never names the file."""

    maxDiff = None

    def test_the_reviewers_reproduction(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / REQUIREMENTS / "delivery.md",
                  "# Delivery\n\nFollow [the delivery instructions](delivery-instructions.json).\n\n"
                  "Keep [the notes](notes.txt).\n")
            record_names(definition, write=True)
            code, text = run_main_as_found("check-references", "--definition", str(definition), "--json")
            report = json.loads(text)
            self.assertEqual(code, 1, text)
            self.assertEqual([(item["path"], item["line"], item["kind"], item["text"]) for item in report["breaches"]], [
                (f"{REQUIREMENTS}/delivery.md", 3, "dead-citation", "delivery-instructions.json"),
                (f"{REQUIREMENTS}/delivery.md", 5, "dead-citation", "notes.txt"),
            ])
            self.assertEqual(report["note_count"], 0)
            write(root / REQUIREMENTS / "delivery-instructions.json", '{"steps": []}\n')
            write(root / REQUIREMENTS / "notes.txt", "Notes.\n")
            code, text = run_main_as_found("check-references", "--definition", str(definition))
            self.assertEqual(code, 0, text)
            for target, line in ((f"{REQUIREMENTS}/delivery-instructions.json", 3), ("notes.txt", 5)):
                code, text = run_main_as_found("check-references", "--definition", str(definition), "--cited", target,
                                               "--json")
                self.assertEqual(code, 0, text)
                self.assertEqual([(item["path"], item["line"], item["form"]) for item in json.loads(text)["citations"]],
                                 [(f"{REQUIREMENTS}/delivery.md", line, "link")])

    def test_a_special_file_opens_no_read_and_decides_alike_whole_and_by_fragment(self) -> None:
        """The review of 14 Dec (replay `pipe`): a page citing a named pipe `other/notes.md`, inside the Product and
        outside its surfaces, held the check forever, since the read opened the pipe and waited for a writer. The read
        takes a path's kind before it opens it and opens only a regular file, so a special file is never opened: as
        a page that is there and cannot be read, it resolves cited whole, and cited by a fragment it makes the report
        invalid, naming it; `--cited` lists it; on a declared surface it is invalid as the walker says. A page the
        process cannot read is decided the same way, with the error."""
        import signal

        def stalled(*_):
            raise AssertionError("a read waited on a special file")

        previous = signal.signal(signal.SIGALRM, stalled)
        try:
            for case in ("pipe", "unreadable page"):
                if case == "unreadable page" and os.geteuid() == 0:
                    continue  # the superuser reads every file
                with self.subTest(case=case), tempfile.TemporaryDirectory() as temporary:
                    root = Path(temporary)
                    definition = product(root)
                    record_adoption(definition)
                    target = root / "other/notes.md"
                    target.parent.mkdir()
                    citing = root / REQUIREMENTS / "in.md"
                    written = os.path.relpath(target, citing.parent)
                    write(citing, f"# In\n\nSee [the notes]({written}).\n")
                    record_names(definition, write=True)
                    if case == "pipe":
                        os.mkfifo(target)
                        reason = "not a regular file or directory"
                    else:
                        write(target, "# Notes\n\n## Part\n\nPart.\n")
                        target.chmod(0)
                        reason = "cannot be read: Permission denied"
                    try:
                        signal.alarm(10)
                        code, text = run_main_as_found("check-references", "--definition", str(definition), "--json")
                        report = json.loads(text)
                        self.assertEqual((code, report["breaches"], report["invalid"]), (0, [], []), text)
                        code, text = run_main_as_found("check-references", "--definition", str(definition), "--cited",
                                                       "other/notes.md", "--json")
                        self.assertEqual(code, 0, text)
                        self.assertEqual([item["path"] for item in json.loads(text)["citations"]],
                                         [f"{REQUIREMENTS}/in.md"])
                        write(citing, f"# In\n\nSee [the notes]({written}#part).\n")
                        code, text = run_main_as_found("check-references", "--definition", str(definition), "--json")
                        report = json.loads(text)
                        self.assertEqual(code, 2, text)
                        self.assertEqual([(item["path"], item["reason"]) for item in report["invalid"]],
                                         [("other/notes.md", reason)], text)
                        if case == "pipe":
                            os.mkfifo(root / REQUIREMENTS / "pipe.md")
                            code, text = run_main_as_found("check-references", "--definition", str(definition),
                                                           "--json")
                            self.assertEqual(code, 2, text)
                            self.assertIn((f"{REQUIREMENTS}/pipe.md", reason),
                                          [(item["path"], item["reason"]) for item in json.loads(text)["invalid"]])
                    finally:
                        signal.alarm(0)
                        if case != "pipe":
                            target.chmod(0o644)
        finally:
            signal.signal(signal.SIGALRM, previous)

    # each form a page writes a link or image in, an HTML element's `href` or an image's `src` among them;
    # `.html` is a page of its own
    FORMS = {
        "inline link": ("md", "See [it]({d}).\n"),
        "image": ("md", "See ![it]({d}).\n"),
        "reference definition": ("md", "See [it][it].\n\n[it]: {d}\n"),
        "definition in a blockquote": ("md", "> See [it][it].\n>\n> [it]: {d}\n"),
        "href in a Markdown page": ("md", 'See <a href="{d}">it</a>.\n'),
        "href in an HTML page": ("html", '<html><body>\n<p><a href="{d}">it</a></p>\n</body></html>\n'),
        "image element in a Markdown page": ("md", 'See <img src="{d}" alt="it">.\n'),
        "image element in an HTML page": ("html", '<html><body>\n<p><img src="{d}" alt="it"></p>\n</body></html>\n'),
    }
    # each target, from the citing page's folder, and the path from the root `--cited` names it by
    TARGETS = {
        "JSON file": ("delivery.json", "delivery.json"),
        "text file": ("notes.txt", "notes.txt"),
        "binary image": ("diagram.png", "diagram.png"),
        "file without a suffix": ("CHANGES", "CHANGES"),
        "folder": ("assets", "assets"),
        "folder with a slash": ("assets/", "assets"),
    }
    DECORATIONS = ("", "#part", "?v=1", "?v=1#part")

    def table(self, root: Path, existing: bool) -> tuple[Path, dict[str, tuple[str, str, int]]]:
        """A Product whose pages each hold one form, target and decoration; each page's path with
        its target's name, its destination and the line that writes it."""
        definition = product(root)
        record_adoption(definition)
        folder = root / REQUIREMENTS
        if existing:
            write(folder / "delivery.json", '{"part": 1}\n')
            write(folder / "notes.txt", "Notes.\n")
            (folder / "diagram.png").write_bytes(PNG)
            write(folder / "CHANGES", "Changes.\n")
            write(folder / "assets/logo.txt", "Logo.\n")
        pages: dict[str, tuple[str, str, int]] = {}
        number = 0
        for form, (suffix, template) in self.FORMS.items():
            for target, (written, _) in self.TARGETS.items():
                for decoration in self.DECORATIONS:
                    number += 1
                    destination = written + decoration
                    text = template.replace("{d}", destination)
                    if suffix == "md":
                        text = f"# Probe {number}\n\n" + text
                    path = f"{REQUIREMENTS}/probe-{number}.{suffix}"
                    write(root / path, text)
                    line = next(at for at, held in enumerate(text.splitlines(), 1) if destination in held)
                    pages[path] = (target, destination, line)
        record_names(definition, write=True)
        return definition, pages

    def test_each_form_to_each_kind_of_target(self) -> None:
        failed: list[str] = []
        with tempfile.TemporaryDirectory() as temporary:
            definition, pages = self.table(Path(temporary) / "missing", existing=False)
            report = check_as_found(definition)
            for path, (target, destination, line) in pages.items():
                found = [(item["line"], item["kind"], item["text"]) for item in report["breaches"] if item["path"] == path]
                if found != [(line, "dead-citation", destination)]:
                    failed.append(f"missing / {path} / {target} / {destination}: {found}")
            if report["note_count"]:
                failed.append(f"missing / notes: {render_text(report)}")
            definition, pages = self.table(Path(temporary) / "existing", existing=True)
            report = check_as_found(definition)
            if report["breaches"] or report["invalid"]:
                failed.append(f"existing: {render_text(report)}")
            for target, (_, cited) in self.TARGETS.items():
                try:
                    listing = cited_by(definition, f"{REQUIREMENTS}/{cited}")
                except StdoError as error:
                    failed.append(f"--cited {cited}: {error}")
                    continue
                found = sorted((item["path"], item["line"]) for item in listing["citations"])
                want = sorted((path, line) for path, (named, _, line) in pages.items()
                              if self.TARGETS[named][1] == cited)
                if found != want:
                    failed.append(f"--cited {cited}: {len(found)} listed, {len(want)} cite it")
        self.assertEqual(failed, [])

    def test_a_query_names_no_part_of_the_path(self) -> None:
        """A link's query is no part of the path it names: `report.html?team=sales#summary` names
        report.html and its anchor; a fragment of a page is still read with a query before it."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / REQUIREMENTS / "report.html", '<html><body><h2 id="summary">Summary</h2></body></html>\n')
            write(root / REQUIREMENTS / "water.md", "# Water\n\n## Pond water\n\nClear.\n")
            write(root / REQUIREMENTS / "probe.md",
                  "# Probe\n\nSee [the report](report.html?team=sales#summary).\n\n"
                  "See [the totals](report.html?team=sales#totals).\n\n"
                  "See [the pond](water.md?x=1#pond-water).\n\n"
                  "See [the weed](water.md?x=1#pond-weed).\n")
            record_names(definition, write=True)
            report = check_as_found(definition)
            self.assertEqual([(item["line"], item["kind"], item["text"]) for item in report["breaches"]], [
                (5, "dead-citation", "report.html?team=sales#totals"),
                (9, "dead-citation", "water.md?x=1#pond-weed"),
            ])
            listing = cited_by(definition, f"{REQUIREMENTS}/report.html#summary")
            self.assertEqual([(item["path"], item["line"]) for item in listing["citations"]],
                             [(f"{REQUIREMENTS}/probe.md", 3)])

    def test_cited_refuses_a_fragment_the_check_does_not_read(self) -> None:
        """A fragment of a file that is no Markdown or HTML page names nothing the check reads, so
        `--cited` of one is an error, never an empty list."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            write(root / REQUIREMENTS / "delivery.json", '{"part": 1}\n')
            write(root / REQUIREMENTS / "probe.md", "# Probe\n\nSee [the part](delivery.json#/part).\n")
            code, text = run_main_as_found("check-references", "--definition", str(definition), "--cited",
                                           f"{REQUIREMENTS}/delivery.json#part")
            self.assertEqual(code, 2, text)
            self.assertIn("is no Markdown or HTML page", json.loads(text)["error"])
            code, text = run_main_as_found("check-references", "--definition", str(definition), "--cited",
                                           f"{REQUIREMENTS}/delivery.json", "--json")
            self.assertEqual((code, json.loads(text)["count"]), (0, 1), text)


class RetargetChangesOnlyThePath(unittest.TestCase):
    """The rc.12 review's second defect: after a report moved, the `stdo retarget` the message
    named rewrote `report.html?team=sales#summary` without `?team=sales`, and both it and the next
    check exited 0. A rewrite changes only the path it was asked to move, and the fragment only
    where a heading moved: the query, the rest of the fragment, the title, angle brackets,
    escapes and percent-encoding stay byte for byte, in an inline link, an image, a reference
    definition, an HTML element's `href` and a field of the Product Definition."""

    maxDiff = None

    # (case, as written, after the page moved, after its heading moved)
    CASES = [
        ("query", "[w](water.md?team=sales#pond-water)",
         "[w](still/ponds.md?team=sales#pond-water)", "[w](still/ponds.md?team=sales#still-water)"),
        ("query of a page alone", "[w](water.md?team=sales)", "[w](still/ponds.md?team=sales)", None),
        ("title in double quotes", '[w](water.md#pond-water "Pond water")',
         '[w](still/ponds.md#pond-water "Pond water")', '[w](still/ponds.md#still-water "Pond water")'),
        ("title in single quotes", "[w](water.md#pond-water 'Pond water')",
         "[w](still/ponds.md#pond-water 'Pond water')", "[w](still/ponds.md#still-water 'Pond water')"),
        ("title in parentheses", "[w](water.md#pond-water (Pond water))",
         "[w](still/ponds.md#pond-water (Pond water))", "[w](still/ponds.md#still-water (Pond water))"),
        ("angle brackets", "[w](<water.md?team=sales#pond-water>)",
         "[w](<still/ponds.md?team=sales#pond-water>)", "[w](<still/ponds.md?team=sales#still-water>)"),
        ("an escape in the query", "[w](water.md?a=1\\&b=2#pond-water)",
         "[w](still/ponds.md?a=1\\&b=2#pond-water)", "[w](still/ponds.md?a=1\\&b=2#still-water)"),
        ("an escape in the fragment", "[w](water.md#pond\\-water)",
         "[w](still/ponds.md#pond\\-water)", "[w](still/ponds.md#still-water)"),
        ("an escaped query mark", "[w](water.md\\?team=sales#pond-water)",
         "[w](still/ponds.md\\?team=sales#pond-water)", "[w](still/ponds.md\\?team=sales#still-water)"),
        ("%20 in the query", "[w](water.md?q=a%20b#pond-water)",
         "[w](still/ponds.md?q=a%20b#pond-water)", "[w](still/ponds.md?q=a%20b#still-water)"),
        ("%28 in the query", "[w](water.md?q=%28a%29#pond-water)",
         "[w](still/ponds.md?q=%28a%29#pond-water)", "[w](still/ponds.md?q=%28a%29#still-water)"),
        ("non-ASCII percent-encoding", "[w](water.md?q=caf%C3%A9#pond-water)",
         "[w](still/ponds.md?q=caf%C3%A9#pond-water)", "[w](still/ponds.md?q=caf%C3%A9#still-water)"),
        ("a percent-encoded fragment", "[w](water.md#pond%2Dwater)",
         "[w](still/ponds.md#pond%2Dwater)", "[w](still/ponds.md#still-water)"),
        ("an entity in the fragment", "[w](water.md#pond&#45;water)",
         "[w](still/ponds.md#pond&#45;water)", "[w](still/ponds.md#still-water)"),
        ("image with a query and a title", '![w](water.md?v=1#pond-water "Pond")',
         '![w](still/ponds.md?v=1#pond-water "Pond")', '![w](still/ponds.md?v=1#still-water "Pond")'),
        ("reference definition", '[w][d1]\n\n[d1]: water.md?team=sales#pond-water "Pond water"',
         '[w][d1]\n\n[d1]: still/ponds.md?team=sales#pond-water "Pond water"',
         '[w][d1]\n\n[d1]: still/ponds.md?team=sales#still-water "Pond water"'),
        ("definition in angle brackets", "[w][d2]\n\n[d2]: <water.md?team=sales#pond%2Dwater> 'Pond water'",
         "[w][d2]\n\n[d2]: <still/ponds.md?team=sales#pond%2Dwater> 'Pond water'",
         "[w][d2]\n\n[d2]: <still/ponds.md?team=sales#still-water> 'Pond water'"),
        ("href with an entity", '<a href="water.md?a=1&amp;b=2#pond-water">w</a>',
         '<a href="still/ponds.md?a=1&amp;b=2#pond-water">w</a>',
         '<a href="still/ponds.md?a=1&amp;b=2#still-water">w</a>'),
    ]
    # the bounded context's definition, a field that locates a page with a fragment
    FIELD = ("./specification/requirements/water.md#pond%2Dwater",
             "./specification/requirements/still/ponds.md#pond%2Dwater",
             "./specification/requirements/still/ponds.md#still-water")

    def project(self, root: Path) -> tuple[Path, Path]:
        definition = product(root)
        record_adoption(definition)
        document = json.loads(definition.read_text(encoding="utf-8"))
        document["product"]["bounded_context"] = {"id": "urn:stdo:bounded-context:pond", "definition": self.FIELD[0]}
        write(definition, json.dumps(document, indent=2) + "\n")
        write(root / REQUIREMENTS / "water.md", "# Water\n\n## Pond water\n\nClear.\n")
        page = write(root / REQUIREMENTS / "probe.md",
                     "# Probe\n\n" + "".join(f"{case}:\n{written}\n\n" for case, written, _, _ in self.CASES))
        record_names(definition, write=True)
        report = check_as_found(definition)
        self.assertEqual((report["breaches"], report["invalid"]), ([], []), render_text(report))
        return definition, page

    def compare(self, root: Path, definition: Path, page: Path, column: int, failed: list[str], move: str) -> None:
        text = page.read_text()
        heads = [text.find(f"\n{case}:\n") for case, *_ in self.CASES] + [len(text)]
        for number, (case, *written) in enumerate(self.CASES):
            want = written[column] or written[0]
            found = text[heads[number] + len(case) + 3 : heads[number + 1]].rstrip("\n") if heads[number] >= 0 else None
            if found != want:
                failed.append(f"{move} / {case}: {found!r} != {want!r}")
        want = "\n".join(f"{case}:\n{written[column] or written[0]}\n" for case, *written in self.CASES)
        if text != "# Probe\n\n" + want + "\n":
            failed.append(f"{move}: the page differs outside the cases")
        field = json.loads(definition.read_text(encoding="utf-8"))["product"]["bounded_context"]["definition"]
        if field != self.FIELD[column]:
            failed.append(f"{move} / field: {field!r} != {self.FIELD[column]!r}")
        keep_names_current(definition)
        report = check_as_found(definition)
        if report["breaches"] or report["invalid"]:
            failed.append(f"{move} / after: {render_text(report)}")

    def test_each_part_of_a_destination_survives_a_move(self) -> None:
        failed: list[str] = []
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary) / "page"
            definition, page = self.project(root)
            (root / REQUIREMENTS / "still").mkdir()
            (root / REQUIREMENTS / "water.md").rename(root / REQUIREMENTS / "still/ponds.md")
            result = retarget(definition, f"{REQUIREMENTS}/water.md", f"{REQUIREMENTS}/still/ponds.md", write=True)
            if result["not_changed"]:
                failed.append(f"page / not changed: {result['not_changed']}")
            self.compare(root, definition, page, 1, failed, "page")
            root = Path(temporary) / "heading"
            definition, page = self.project(root)
            write(root / REQUIREMENTS / "water.md", "# Water\n\nOther.\n")
            write(root / REQUIREMENTS / "still/ponds.md", "# Ponds\n\n## Still water\n\nClear.\n")
            result = retarget(definition, f"{REQUIREMENTS}/water.md#pond-water",
                              f"{REQUIREMENTS}/still/ponds.md#still-water", write=True)
            if result["not_changed"]:
                failed.append(f"heading / not changed: {result['not_changed']}")
            self.compare(root, definition, page, 2, failed, "heading")
        self.assertEqual(failed, [])

    def test_the_reviewers_reproduction(self) -> None:
        """The report moved; the check names `stdo retarget`, which run as the message writes it
        keeps `?team=sales` and `#summary`, and the check after it is 0."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / REQUIREMENTS / "report.html", '<html><body><h2 id="summary">Summary</h2></body></html>\n')
            page = write(root / REQUIREMENTS / "sales.md", "# Sales\n\nSee [the report](report.html?team=sales#summary).\n")
            record_names(definition, write=True)
            self.assertEqual(run_main_as_found("check-references", "--definition", str(definition))[0], 0)
            (root / REQUIREMENTS / "reports").mkdir()
            (root / REQUIREMENTS / "report.html").rename(root / REQUIREMENTS / "reports/report.html")
            code, text = run_main_as_found("check-references", "--definition", str(definition), "--json")
            self.assertEqual(code, 1, text)
            [breach] = json.loads(text)["breaches"]
            command = repair_from(breach["instead"], new_page=f"{REQUIREMENTS}/reports/report.html")
            code, text = run_main_as_found(*command[:1], "--definition", str(definition), *command[3:])
            self.assertEqual(code, 0, text)
            self.assertEqual(page.read_text(), "# Sales\n\nSee [the report](reports/report.html?team=sales#summary).\n")
            self.assertEqual(run_main_as_found("check-references", "--definition", str(definition))[0], 0)

    def test_a_moved_pages_own_link_keeps_its_query(self) -> None:
        """A moved page's own relative link, which named its page from the old place, is rewritten
        from where the page now stands, its query and fragment kept."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / REQUIREMENTS / "safety.md", "# Safety\n\n## Mooring safety\n\nSafe.\n")
            write(root / REQUIREMENTS / "billing.md",
                  "# Billing\n\nSee [safety](safety.md?v=1#mooring-safety) and [the data](rates.json?v=2#/day).\n")
            write(root / REQUIREMENTS / "rates.json", '{"day": 1}\n')
            write(root / REQUIREMENTS / "README.md", "# Requirements\n\nSee [billing](billing.md).\n")
            record_names(definition, write=True)
            (root / REQUIREMENTS / "visitors").mkdir()
            (root / REQUIREMENTS / "billing.md").rename(root / REQUIREMENTS / "visitors/billing.md")
            result = retarget(definition, f"{REQUIREMENTS}/billing.md", f"{REQUIREMENTS}/visitors/billing.md", write=True)
            self.assertEqual(result["not_changed"], [])
            self.assertEqual((root / REQUIREMENTS / "visitors/billing.md").read_text(),
                             "# Billing\n\nSee [safety](../safety.md?v=1#mooring-safety) and "
                             "[the data](../rates.json?v=2#/day).\n")
            keep_names_current(definition)
            self.assertTrue(check_as_found(definition)["valid"], render_text(check_as_found(definition)))

    def test_the_link_a_message_gives_keeps_its_query(self) -> None:
        """A heading moved to another page: the message writes the link to it with the query the
        link wrote, and the command it names keeps the query too."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / REQUIREMENTS / "water.md", "# Water\n\n## Pond water\n\nClear.\n")
            page = write(root / REQUIREMENTS / "probe.md", "# Probe\n\nSee [the pond](water.md?team=sales#pond-water).\n")
            record_names(definition, write=True)
            write(root / REQUIREMENTS / "water.md", "# Water\n\nOther.\n")
            write(root / REQUIREMENTS / "ponds.md", "# Ponds\n\n## Pond water\n\nClear.\n")
            report = check_as_found(definition)
            [advice] = [item["instead"] for item in report["breaches"] if item["path"] == f"{REQUIREMENTS}/probe.md"]
            self.assertIn("write [the pond](ponds.md?team=sales#pond-water)", advice)
            command = repair_from(advice)
            code, text = run_main_as_found(*command[:1], "--definition", str(definition), *command[3:])
            self.assertEqual(code, 0, text)
            self.assertEqual(page.read_text(), "# Probe\n\nSee [the pond](ponds.md?team=sales#pond-water).\n")


class RetargetMovesLinksToAnyFile(unittest.TestCase):
    """A link to a file of any kind, or to a folder, moves with it: the check's message names
    `stdo retarget`, which run as the message writes it rewrites the link's path and nothing
    else, and the check after it is 0."""

    maxDiff = None

    def test_a_moved_file_image_and_folder_by_the_command_the_message_writes(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            folder = root / REQUIREMENTS
            write(folder / "delivery-instructions.json", '{"steps": []}\n')
            (folder / "diagram.png").write_bytes(PNG)
            write(folder / "assets/logo.txt", "Logo.\n")
            page = write(folder / "delivery.md",
                         "# Delivery\n\nFollow [the steps](delivery-instructions.json#/steps) and "
                         "[the instructions](delivery-instructions.json?v=2).\n\n"
                         '![the map](diagram.png "Map") <img src="diagram.png?v=3&amp;w=2" alt="Map">\n\n'
                         'Keep [the assets](assets/).\n')
            record_names(definition, write=True)
            self.assertTrue(check_as_found(definition)["valid"])
            moves = [
                ("delivery-instructions.json", "delivery/instructions.json", 3),
                ("diagram.png", "img/diagram.png", 5),
                ("assets", "media", 7),
            ]
            for old, new, line in moves:
                with self.subTest(old=old):
                    (folder / new).parent.mkdir(parents=True, exist_ok=True)
                    (folder / old).rename(folder / new)
                    report = check_as_found(definition)
                    found = [item for item in report["breaches"] if item["path"] == f"{REQUIREMENTS}/delivery.md"]
                    self.assertEqual({item["line"] for item in found}, {line}, render_text(report))
                    command = repair_from(found[0]["instead"], new_page=f"{REQUIREMENTS}/{new}")
                    code, text = run_main_as_found(*command[:1], "--definition", str(definition), *command[3:])
                    self.assertEqual(code, 0, text)
                    keep_names_current(definition)
                    report = check_as_found(definition)
                    self.assertEqual((report["breaches"], report["invalid"]), ([], []), render_text(report))
            self.assertEqual(page.read_text(),
                             "# Delivery\n\nFollow [the steps](delivery/instructions.json#/steps) and "
                             "[the instructions](delivery/instructions.json?v=2).\n\n"
                             '![the map](img/diagram.png "Map") <img src="img/diagram.png?v=3&amp;w=2" alt="Map">\n\n'
                             'Keep [the assets](media/).\n')

    def test_retarget_without_a_new_place_says_why(self) -> None:
        """The names record lists Markdown pages only, so a file of another kind that is gone is no
        page it lists: retarget asks for the new place, by a command that runs as written."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            write(root / REQUIREMENTS / "delivery-instructions.json", '{"steps": []}\n')
            write(root / REQUIREMENTS / "delivery.md", "# Delivery\n\nFollow [the steps](delivery-instructions.json).\n")
            record_names(definition, write=True)
            (root / REQUIREMENTS / "delivery-instructions.json").rename(root / REQUIREMENTS / "steps.json")
            result = retarget(definition, f"{REQUIREMENTS}/delivery-instructions.json")
            [reason] = [item["reason"] for item in result["not_changed"]]
            self.assertIn("is no Markdown page, which alone the names record lists", reason)
            command = repair_from(reason, new_page=f"{REQUIREMENTS}/steps.json")
            code, text = run_main_as_found(*command[:1], "--definition", str(definition), *command[3:])
            self.assertEqual(code, 0, text)
            self.assertTrue(check_as_found(definition)["valid"])


class WithdrawnIds(unittest.TestCase):
    """SPEC_METHOD, Reference binding: an id is never renumbered or reused. The names record keeps
    each id that leaves its ids in a withdrawn set: one `--drop` names, or, unasked at the next write,
    one no page whose names the record keeps declares and nothing outside a record cites, as after its
    declaration or page is removed or its design record becomes superseded; an id still cited stays
    held. A declaration of a withdrawn id on a page of the Product is a double
    declaration whose remedy is a new id; a citation of one is dead and names no command that would
    declare it again; its form stays known; and only `--restore` takes it out of the set."""

    LOANS = "# Loans\n\n## REQ-LOAN-001 Fees\n\nFees.\n\n## REQ-LOAN-002 Terms\n\nTerms.\n"
    KEPT = "# Loans\n\n## REQ-LOAN-001 Fees\n\nFees.\n"
    # line 7 declares the withdrawn id at another element
    REUSED = KEPT + "\n## REQ-LOAN-002 Penalties\n\nOther.\n"

    def product(self, root: Path) -> Path:
        definition = product(root)
        record_adoption(definition)
        write(root / REQUIREMENTS / "loans.md", self.LOANS)
        write(root / REQUIREMENTS / "other.md", "# Other\n\n## OPS-001 Only\n\nOnly.\n")
        write(root / REQUIREMENTS / "cite.md", "# Cite\n\nUnder REQ-LOAN-001.\n")
        record_names(definition, write=True)
        return definition

    def withdraw(self, root: Path, definition: Path) -> dict:
        """REQ-LOAN-002's element removed on purpose, its id dropped; its heading's anchor, which nothing
        cites, leaves by the same write."""
        write(root / REQUIREMENTS / "loans.md", self.KEPT)
        result = record_names(definition, write=True, drop=["REQ-LOAN-002"])
        self.assertEqual(result["refused"], [])
        self.assertNotIn("req-loan-002-terms", self.recorded(definition)["pages"][f"{REQUIREMENTS}/loans.md"])
        return result

    @staticmethod
    def recorded(definition: Path) -> dict:
        return json.loads(names_path(definition).read_text(encoding="utf-8"))

    def test_a_dropped_id_is_withdrawn_and_declaring_it_again_is_a_breach(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            # before the drop the id is held, and a declaration of it anywhere reads as its element
            # restored: the record keeps no identity of an element to compare it with
            write(root / REQUIREMENTS / "loans.md", self.REUSED)
            self.assertEqual([item for item in check_references(definition)["breaches"] if item["text"] == "REQ-LOAN-002"],
                             [])
            self.withdraw(root, definition)
            self.assertEqual(self.recorded(definition).get("withdrawn"), ["REQ-LOAN-002"])
            self.assertNotIn("REQ-LOAN-002", self.recorded(definition)["ids"])
            write(root / REQUIREMENTS / "loans.md", self.REUSED)
            report = check_references(definition)
            found = [item for item in report["breaches"] if item["text"] == "REQ-LOAN-002"]
            self.assertEqual([(item["path"], item["line"], item["kind"]) for item in found],
                             [(f"{REQUIREMENTS}/loans.md", 7, "double-declaration")], render_text(report))
            self.assertIn("give this element a new id", found[0]["instead"])
            self.assertIn("REQ-LOAN-002 was withdrawn", found[0]["instead"])
            self.assertNotIn("`stdo", found[0]["instead"])
            # record-names keeps it withdrawn, lists where it is declared again, and exits 1
            code, output = run_main_as_found("record-names", "--definition", str(definition), "--write")
            self.assertEqual(code, 1, output)
            self.assertIn(f"declared again though withdrawn: REQ-LOAN-002 at {REQUIREMENTS}/loans.md:7", output)
            self.assertEqual(self.recorded(definition).get("withdrawn"), ["REQ-LOAN-002"])
            self.assertNotIn("REQ-LOAN-002", self.recorded(definition)["ids"])

    def test_an_id_no_kept_page_declares_and_nothing_cites_is_withdrawn_at_the_next_write(self) -> None:
        """The owner's decision of 6 December: removing a declaration withdraws the id in one step. An id no
        page whose names the record keeps declares, and that nothing outside a record cites, is withdrawn
        at the next `record-names --write` and listed, with no `--drop`; without `--write` the same
        withdrawal is listed and nothing is written. Its declaration removed, its page removed, and its
        page's entry dropped by its path alike; `--drop <id>` stays the explicit form."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            before = names_path(definition).read_bytes()
            write(root / REQUIREMENTS / "loans.md", self.KEPT)
            dry = record_names(definition)
            self.assertEqual((dry["withdrawn"], dry["written"]), (["REQ-LOAN-002"], False))
            self.assertEqual(names_path(definition).read_bytes(), before)
            code, output = run_main_as_found("record-names", "--definition", str(definition), "--write")
            self.assertEqual(code, 0, output)
            self.assertIn("drop, no longer kept: REQ-LOAN-002: no page whose names the record keeps declares it "
                          "now, and nothing outside a record cites it", output)
            self.assertIn("withdraw, never declared again: REQ-LOAN-002", output)
            self.assertNotIn("keep, no longer held and reported by the check: REQ-LOAN-002", output)
            held = self.recorded(definition)
            self.assertEqual(held.get("withdrawn"), ["REQ-LOAN-002"])
            self.assertNotIn("REQ-LOAN-002", held["ids"])
            # the heading that declared it held an anchor, which nothing cites: it leaves by the same write
            self.assertIn(f"drop, no longer kept: {REQUIREMENTS}/loans.md#req-loan-002-terms: its page no longer "
                          "holds it, and nothing outside a record cites it", output)
            report = check_as_found(definition)
            self.assertEqual((report["invalid"], report["breaches"]), ([], []), render_text(report))
        # its page removed: the id nothing cites is withdrawn, the one a page still cites is held
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            (root / REQUIREMENTS / "loans.md").unlink()
            result = record_names(definition, write=True)
            self.assertEqual(result["withdrawn"], ["REQ-LOAN-002"])
            held = self.recorded(definition)
            self.assertIn("REQ-LOAN-001", held["ids"])
            self.assertIn(f"{REQUIREMENTS}/loans.md", held["pages"])
        # its page's entry dropped by its path in the first write after the page is removed
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            write(root / REQUIREMENTS / "cite.md", "# Cite\n\nNone.\n")
            record_names(definition, write=True)
            (root / REQUIREMENTS / "loans.md").unlink()
            result = record_names(definition, write=True, drop=[f"{REQUIREMENTS}/loans.md"])
            self.assertEqual((result["refused"], result["withdrawn"]), ([], ["REQ-LOAN-001", "REQ-LOAN-002"]))
            held = self.recorded(definition)
            self.assertNotIn(f"{REQUIREMENTS}/loans.md", held["pages"])
            self.assertEqual(held["withdrawn"], ["REQ-LOAN-001", "REQ-LOAN-002"])
        # `--drop <id>` stays the explicit form, and the id is listed once; its heading's anchor leaves unasked
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            write(root / REQUIREMENTS / "loans.md", self.KEPT)
            result = record_names(definition, write=True, drop=["REQ-LOAN-002"])
            self.assertEqual((result["refused"], result["dropped"], result["withdrawn"],
                              [item["name"] for item in result["released"]]),
                             ([], ["REQ-LOAN-002"], ["REQ-LOAN-002"], [f"{REQUIREMENTS}/loans.md#req-loan-002-terms"]))
            self.assertEqual(self.recorded(definition)["withdrawn"], ["REQ-LOAN-002"])

    def test_an_id_still_cited_stays_held_until_its_citation_is_removed(self) -> None:
        """Where something outside a record still cites the id, it is not withdrawn: where no page declares it,
        the citation is the dead citation the check reports, and the record's entry too; it is withdrawn at
        the first write after the citation is removed. Where its citers cannot all be listed, it is held. A
        design record's id, the record superseded and the id still cited, is held, its citation resolving."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            write(root / REQUIREMENTS / "cite.md", "# Cite\n\nUnder REQ-LOAN-001 and REQ-LOAN-002.\n")
            record_names(definition, write=True)
            write(root / REQUIREMENTS / "loans.md", self.KEPT)
            result = record_names(definition, write=True)
            self.assertEqual(result["withdrawn"], [])
            self.assertIn("REQ-LOAN-002", result["kept"])
            self.assertIn("REQ-LOAN-002", self.recorded(definition)["ids"])
            report = check_as_found(definition)
            found = sorted((item["path"], item["kind"]) for item in report["breaches"] if item["text"] == "REQ-LOAN-002")
            self.assertEqual(found, sorted([(f"{REQUIREMENTS}/cite.md", "dead-citation"),
                                            (names_path(definition).name, "dead-citation")]), render_text(report))
            write(root / REQUIREMENTS / "cite.md", "# Cite\n\nUnder REQ-LOAN-001.\n")
            result = record_names(definition, write=True)
            self.assertEqual(result["withdrawn"], ["REQ-LOAN-002"])
            self.assertEqual(self.recorded(definition)["withdrawn"], ["REQ-LOAN-002"])
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            write(root / REQUIREMENTS / "loans.md", self.KEPT)
            (root / REQUIREMENTS / "unread.md").write_bytes(b"# Unread\n\n\xff\xfe REQ-LOAN-002\n")
            result = record_names(definition, write=True)
            self.assertEqual(result["withdrawn"], [])
            self.assertIn("REQ-LOAN-002", self.recorded(definition)["ids"])
        adr = "build_tenants/main/design/adrs/ADR-001-event-ledger.md"
        text = ("# ADR-001 Event ledger\n\n| Field | Value |\n|-------|-------|\n| `Status:` | `{status}` |\n\n"
                "## Decision\n\nThe ledger holds events.\n\n- DEC-001: one ledger.\n")
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            write(root / adr, text.format(status="active"))
            write(root / REQUIREMENTS / "cite.md", "# Cite\n\nUnder REQ-LOAN-001 and DEC-001.\n")
            record_names(definition, write=True)
            write(root / adr, text.format(status="superseded"))
            result = record_names(definition, write=True)
            self.assertEqual(result["withdrawn"], ["ADR-001"])
            self.assertIn("DEC-001", self.recorded(definition)["ids"])
            report = check_as_found(definition)
            self.assertEqual((report["invalid"], report["breaches"]), ([], []), render_text(report))
            write(root / REQUIREMENTS / "cite.md", "# Cite\n\nUnder REQ-LOAN-001.\n")
            result = record_names(definition, write=True)
            self.assertEqual(result["withdrawn"], ["DEC-001"])
            self.assertEqual(self.recorded(definition)["withdrawn"], ["ADR-001", "DEC-001"])

    def test_the_check_reads_a_record_holding_an_id_to_withdraw_as_not_current(self) -> None:
        """Before the write, the check reads a record that holds an id `record-names` would withdraw as not
        current: no breach at the record for it, the report invalid, exit 2, its reason naming the command,
        which, run as written, withdraws it."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            write(root / REQUIREMENTS / "loans.md", self.LOANS + "\n- REQ-LOAN-003: the charges.\n")
            record_names(definition, write=True)
            write(root / REQUIREMENTS / "loans.md", self.LOANS)
            report = check_as_found(definition)
            self.assertEqual(report["breaches"], [], render_text(report))
            reasons = [item["reason"] for item in report["invalid"] if item["path"] == names_path(definition).name]
            self.assertEqual(len(reasons), 1, render_text(report))
            self.assertRegex(reasons[0], r"\Athe names record is not current: it holds 1 id that no page whose names "
                                         r"it keeps declares and nothing outside a record cites, REQ-LOAN-003; `stdo "
                                         r"record-names --definition \S+ --write` withdraws it, or, where it was "
                                         r"removed by mistake, writing its line back as the page's history holds it "
                                         r"keeps it\Z")
            self.assertEqual(exit_status(report), 2)
            code, output = run_main_as_found("record-names", "--definition", str(definition), "--write")
            self.assertEqual(code, 0, output)
            report = check_as_found(definition)
            self.assertEqual((report["invalid"], report["breaches"]), ([], []), render_text(report))

    def test_retarget_withdraws_no_id(self) -> None:
        """`retarget` changes no id and no withdrawn id: a record holding an id to withdraw stays so, read as not
        current, until `record-names` writes it."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            write(root / REQUIREMENTS / "notes.md", "# Notes\n\nSee [the citer](cite.md).\n")
            record_names(definition, write=True)
            write(root / REQUIREMENTS / "loans.md", self.KEPT)
            before = self.recorded(definition)
            (root / REQUIREMENTS / "cite.md").rename(root / REQUIREMENTS / "moved.md")
            for written in (False, True):
                retarget(definition, f"{REQUIREMENTS}/cite.md", f"{REQUIREMENTS}/moved.md", write=written)
            after = self.recorded(definition)
            self.assertEqual((after["ids"], after.get("withdrawn")), (before["ids"], before.get("withdrawn")))
            self.assertIn("REQ-LOAN-002", after["ids"])
            reasons = [item["reason"] for item in check_as_found(definition)["invalid"]
                       if item["path"] == names_path(definition).name]
            self.assertEqual([reason.split(":")[0] for reason in reasons], ["the names record is not current"])

    def test_an_id_only_a_page_the_record_keeps_no_names_of_declares_is_withdrawn_unasked(self) -> None:
        adr = "build_tenants/main/design/adrs/ADR-001-event-ledger.md"
        text = ("# ADR-001 Event ledger\n\n| Field | Value |\n|-------|-------|\n| `Status:` | `{status}` |\n\n"
                "## Decision\n\nThe ledger holds events.\n\n- DEC-001: one ledger.\n")
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            write(root / adr, text.format(status="active"))
            record_names(definition, write=True)
            self.assertIn("DEC-001", self.recorded(definition)["ids"])
            # superseded, the record is history, whose names the names record does not keep
            write(root / adr, text.format(status="superseded"))
            result = record_names(definition, write=True)
            self.assertEqual(self.recorded(definition).get("withdrawn"), ["ADR-001", "DEC-001"])
            self.assertEqual(result["withdrawn"], ["ADR-001", "DEC-001"])
            self.assertEqual(check_references(definition)["breaches"], [])
            # a page of the Product that declares one of them again is reported; the record is not
            write(root / REQUIREMENTS / "cite.md", "# Cite\n\nUnder REQ-LOAN-001.\n\n- DEC-001: another decision.\n")
            found = [(item["path"], item["line"], item["kind"]) for item in check_references(definition)["breaches"]]
            self.assertEqual(found, [(f"{REQUIREMENTS}/cite.md", 5, "double-declaration")])

    def test_a_citation_of_a_withdrawn_id_names_no_command_that_would_declare_it(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            self.withdraw(root, definition)
            cite = f"{REQUIREMENTS}/cite.md"
            write(root / cite, "# Cite\n\nUnder REQ-LOAN-001 and REQ-LOAN-002.\n\n- REQ-LOAN-002 the terms.\n")
            report = check_references(definition)
            dead = {item["line"]: item["instead"] for item in report["breaches"]
                    if item["path"] == cite and item["kind"] == "dead-citation"}
            self.assertEqual(sorted(dead), [3, 5], render_text(report))
            for advice in dead.values():
                self.assertIn("REQ-LOAN-002 was withdrawn", advice)
                self.assertNotIn("declare this one", advice)
                self.assertNotIn("write the list item", advice)
                self.assertNotIn("`stdo", advice)
            # --cited lists its citations, and an empty listing where none is left
            listing = cited_by(definition, "REQ-LOAN-002")
            self.assertEqual([(item["path"], item["line"]) for item in listing["citations"]], [(cite, 3), (cite, 5)])
            write(root / cite, "# Cite\n\nUnder REQ-LOAN-001.\n")
            self.assertEqual(cited_by(definition, "REQ-LOAN-002")["citations"], [])

    def test_a_withdrawn_id_keeps_its_form_known(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            # the last id of its form removed and dropped
            write(root / REQUIREMENTS / "other.md", "# Other\n\nNone.\n")
            result = record_names(definition, write=True, drop=["OPS-001", f"{REQUIREMENTS}/other.md#ops-001-only"])
            self.assertEqual(result["refused"], [])
            cite = f"{REQUIREMENTS}/cite.md"
            write(root / cite, "# Cite\n\nUnder REQ-LOAN-001, OPS-001, OPS-007 and OPT-007.\n")
            report = check_references(definition)
            dead = {item["text"]: item["instead"] for item in report["breaches"]
                    if item["path"] == cite and item["kind"] == "dead-citation"}
            # OPT-007 is one letter from the withdrawn form, which names no nearest declared id
            self.assertEqual(sorted(dead), ["OPS-001", "OPS-007"], render_text(report))
            self.assertIn("OPS-001 was withdrawn", dead["OPS-001"])
            self.assertIn("no page of this Product declares OPS-007", dead["OPS-007"])

    def test_restore_takes_an_id_out_of_the_withdrawn_set_and_is_refused_for_any_other(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            self.withdraw(root, definition)
            before = names_path(definition).read_bytes()
            code, output = run_main_as_found("record-names", "--definition", str(definition), "--write",
                                             "--restore", "REQ-LOAN-001")
            self.assertEqual(code, 1, output)
            self.assertIn("refused: REQ-LOAN-001: the names record lists no withdrawn id of that name", output)
            self.assertEqual(names_path(definition).read_bytes(), before)
            # restored, an id no page declares and nothing cites is held, and the check reads the record as not
            # current, since the next write withdraws it again, until a page declares it
            result = record_names(definition, write=True, restore=["REQ-LOAN-002"])
            self.assertEqual((result["restored"], result["refused"]), (["REQ-LOAN-002"], []))
            self.assertNotIn("withdrawn", self.recorded(definition))
            self.assertIn("REQ-LOAN-002", self.recorded(definition)["ids"])
            report = check_as_found(definition)
            self.assertEqual(report["breaches"], [], render_text(report))
            self.assertEqual([item["reason"].split(";")[0] for item in report["invalid"]],
                             ["the names record is not current: it holds 1 id that no page whose names it keeps "
                              "declares and nothing outside a record cites, REQ-LOAN-002"])
            # declared again at its element, it resolves
            write(root / REQUIREMENTS / "loans.md", self.LOANS)
            self.assertEqual(check_references(definition)["breaches"], [])

    def test_a_record_without_the_withdrawn_set_reads_as_an_empty_set(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            # nothing withdrawn: the shape an earlier manager writes, current as it is
            self.assertNotIn("withdrawn", self.recorded(definition))
            self.assertTrue(record_names(definition)["current"])
            self.assertEqual(check_as_found(definition)["breaches"], [])
            # the first id to leave writes the set, before the pages
            self.withdraw(root, definition)
            self.assertEqual(list(self.recorded(definition)), ["kind", "generated", "definition", "withdrawn", "pages", "ids"])

    def test_a_merged_record_keeps_every_id_either_side_withdrew(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            base = names_path(definition).read_text(encoding="utf-8")
            # one branch withdraws REQ-LOAN-002, the other OPS-001
            self.withdraw(root, definition)
            ours = names_path(definition).read_text(encoding="utf-8")
            write(names_path(definition), base)
            write(root / REQUIREMENTS / "loans.md", self.LOANS)
            write(root / REQUIREMENTS / "other.md", "# Other\n\nNone.\n")
            record_names(definition, write=True, drop=["OPS-001", f"{REQUIREMENTS}/other.md#ops-001-only"])
            theirs = names_path(definition).read_text(encoding="utf-8")
            write(names_path(definition), f"<<<<<<< ours\n{ours}=======\n{theirs}>>>>>>> theirs\n")
            write(root / REQUIREMENTS / "loans.md", self.KEPT)
            result = record_names(definition, write=True)
            self.assertTrue(result["written"], render_names(result))
            recorded = self.recorded(definition)
            # each side still lists in its ids the id the other withdrew: withdrawn wins
            self.assertEqual(recorded.get("withdrawn"), ["OPS-001", "REQ-LOAN-002"])
            self.assertEqual(recorded["ids"], ["REQ-LOAN-001"])


class NamesAPageNoLongerHolds(unittest.TestCase):
    """The Executive's ruling of 6 December, extending the owner's one-step withdrawal from ids to every
    name the names record keeps: a name a read page no longer holds, a heading's anchor, an alias or
    another `id` or `name`, and a name of a standard of the basis that the basis no longer holds, leaves
    the record at the next `record-names --write` where nothing outside a record cites it, listed, with
    no `--drop`; without `--write` the same drops are listed and nothing is written. A name still cited
    stays, and its citation is the dead citation the check reports. A mention keeps no name. Before the
    write the check reads the record as not current, its reason naming the write and, for a removal made
    by mistake, the line written back. A page no declared surface reads keeps its entry until a drop
    names it. One predicate decides for the command and the check (`_droppable`)."""

    LOANS = '# Loans\n\n## REQ-LOAN-001 Fees\n\nFees.\n\n## REQ-LOAN-002 Rates\n<a id="rates"></a>\n\nRates.\n'
    KEPT = "# Loans\n\n## REQ-LOAN-001 Fees\n\nFees.\n"
    PAGE = f"{REQUIREMENTS}/loans.md"
    LEFT = "its page no longer holds it, and nothing outside a record cites it"

    def product(self, root: Path, citer: str = "") -> Path:
        definition = product(root)
        record_adoption(definition)
        write(root / self.PAGE, self.LOANS)
        write(root / REQUIREMENTS / "cite.md", "# Cite\n\nUnder REQ-LOAN-001.\n" + citer)
        record_names(definition, write=True)
        return definition

    @staticmethod
    def names(definition: Path, page: str) -> list[str]:
        return json.loads(names_path(definition).read_text(encoding="utf-8"))["pages"].get(page, [])

    @staticmethod
    def reasons(definition: Path, report: dict) -> list[str]:
        return [item["reason"] for item in report["invalid"] if item["path"] == names_path(definition).name]

    def test_a_heading_removed_with_its_id_leaves_in_one_write(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            before = names_path(definition).read_bytes()
            write(root / self.PAGE, self.KEPT)
            dry = record_names(definition)
            leaving = [item["name"] for item in dry["released"] if item["reason"] == self.LEFT]
            self.assertEqual(leaving, [f"{self.PAGE}#rates", f"{self.PAGE}#req-loan-002-rates"])
            self.assertEqual((dry["withdrawn"], dry["kept"], dry["written"]), (["REQ-LOAN-002"], [], False))
            self.assertEqual(names_path(definition).read_bytes(), before)
            # the check: no breach at the record, which is not current, its reason giving both ways
            report = check_as_found(definition)
            self.assertEqual(report["breaches"], [], render_text(report))
            self.assertEqual(self.reasons(definition, report), [
                "the names record is not current: it holds 1 id that no page whose names it keeps declares and "
                "nothing outside a record cites, REQ-LOAN-002, and it holds 2 names their pages no longer hold and "
                f"nothing outside a record cites, {self.PAGE}#rates and {self.PAGE}#req-loan-002-rates; `stdo "
                "record-names --definition "
                "stdo_default.json --write` withdraws the id and drops the names, or, where one was removed by "
                "mistake, writing its line back as the page's history holds it keeps it"])
            code, output = run_main_as_found("record-names", "--definition", str(definition), "--write")
            self.assertEqual(code, 0, output)
            self.assertIn(f"drop, no longer kept: {self.PAGE}#req-loan-002-rates: {self.LEFT}", output)
            self.assertIn(f"drop, no longer kept: {self.PAGE}#rates: {self.LEFT}", output)
            self.assertIn("withdraw, never declared again: REQ-LOAN-002", output)
            self.assertNotIn("keep, no longer held", output)
            self.assertEqual(self.names(definition, self.PAGE), ["loans", "req-loan-001-fees"])
            report = check_as_found(definition)
            self.assertEqual((report["invalid"], report["breaches"]), ([], []), render_text(report))

    def test_the_reason_names_the_first_five_that_would_leave_and_how_many_more(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            many = "".join(f"\n## Part {letter}\n\nText.\n" for letter in "abcdef")
            write(root / self.PAGE, self.LOANS + many)
            record_names(definition, write=True)
            write(root / self.PAGE, self.LOANS)
            reason = self.reasons(definition, check_as_found(definition))[0]
            shown = ", ".join(f"{self.PAGE}#part-{letter}" for letter in "abcde")
            self.assertIn(f"it holds 6 names their pages no longer hold and nothing outside a record cites, {shown} "
                          "and 1 more; `stdo record-names", reason)

    def test_a_name_still_cited_stays_and_leaves_after_its_citation_is_removed(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root, "\nSee [the rates](loans.md#req-loan-002-rates).\n")
            write(root / self.PAGE, self.KEPT)
            result = record_names(definition, write=True)
            self.assertEqual(result["kept"], [f"{self.PAGE}#req-loan-002-rates"])
            self.assertEqual([item["name"] for item in result["released"] if item["reason"] == self.LEFT],
                             [f"{self.PAGE}#rates"])
            self.assertIn("req-loan-002-rates", self.names(definition, self.PAGE))
            refused = record_names(definition, write=True, drop=[f"{self.PAGE}#req-loan-002-rates"])
            self.assertIn(f"still cited at {REQUIREMENTS}/cite.md:5", refused["refused"][0])
            report = check_as_found(definition)
            self.assertEqual(sorted((item["path"], item["kind"]) for item in report["breaches"]),
                             [(f"{REQUIREMENTS}/cite.md", "dead-citation"), (names_path(definition).name, "dead-citation")],
                             render_text(report))
            self.assertEqual(self.reasons(definition, report), [])
            write(root / REQUIREMENTS / "cite.md", "# Cite\n\nUnder REQ-LOAN-001.\n")
            result = record_names(definition, write=True)
            self.assertEqual([item["name"] for item in result["released"] if item["reason"] == self.LEFT],
                             [f"{self.PAGE}#req-loan-002-rates"])
            self.assertTrue(check_as_found(definition)["valid"])

    def test_a_renamed_heading_records_its_new_anchor_and_drops_the_earlier_one_nothing_cites(self) -> None:
        renamed = self.LOANS.replace("## REQ-LOAN-002 Rates", "## REQ-LOAN-002 Interest rates")
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            write(root / self.PAGE, renamed.replace('<a id="rates"></a>\n', ""))
            result = record_names(definition, write=True)
            self.assertIn(f"{self.PAGE}#req-loan-002-interest-rates", result["added"])
            self.assertEqual(sorted(item["name"] for item in result["released"]),
                             [f"{self.PAGE}#rates", f"{self.PAGE}#req-loan-002-rates"])
            self.assertEqual((result["kept"], result["withdrawn"]), ([], []))
            report = check_as_found(definition)
            self.assertEqual((report["invalid"], report["breaches"]), ([], []), render_text(report))
        # cited, the earlier anchor stays, and the citation's message gives the alias
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root, "\nSee [the rates](loans.md#req-loan-002-rates).\n")
            write(root / self.PAGE, renamed)
            result = record_names(definition, write=True)
            self.assertEqual(result["kept"], [f"{self.PAGE}#req-loan-002-rates"])
            found = [item for item in check_as_found(definition)["breaches"] if item["path"] == f"{REQUIREMENTS}/cite.md"]
            self.assertEqual(len(found), 1)
            self.assertIn('<a id="req-loan-002-rates"></a>', found[0]["instead"])

    def test_a_mention_keeps_no_name(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root, "\nThe rates were at `loans.md#req-loan-002-rates`.\n")
            write(root / self.PAGE, self.KEPT)
            result = record_names(definition, write=True)
            self.assertEqual(result["kept"], [])
            self.assertIn(f"{self.PAGE}#req-loan-002-rates", [item["name"] for item in result["released"]])
            report = check_as_found(definition)
            self.assertEqual((report["invalid"], report["breaches"]), ([], []), render_text(report))

    def test_a_line_written_back_as_the_history_holds_it_keeps_the_name(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            write(root / self.PAGE, self.LOANS.replace('<a id="rates"></a>\n', ""))
            self.assertEqual(len(self.reasons(definition, check_as_found(definition))), 1)
            write(root / self.PAGE, self.LOANS)
            report = check_as_found(definition)
            self.assertEqual((report["invalid"], report["breaches"]), ([], []), render_text(report))
            self.assertTrue(record_names(definition)["current"])

    def test_a_page_no_surface_reads_keeps_its_entry_and_its_ids_leave(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            (root / self.PAGE).unlink()
            write(root / REQUIREMENTS / "cite.md", "# Cite\n\nNone.\n")
            result = record_names(definition, write=True)
            self.assertEqual(result["withdrawn"], ["REQ-LOAN-001", "REQ-LOAN-002"])
            self.assertEqual(result["kept"], [self.PAGE])
            self.assertEqual(self.names(definition, self.PAGE),
                             ["loans", "rates", "req-loan-001-fees", "req-loan-002-rates"])
            report = check_as_found(definition)
            self.assertEqual([(item["path"], item["text"]) for item in report["breaches"]],
                             [(names_path(definition).name, self.PAGE)], render_text(report))
            result = record_names(definition, write=True, drop=[self.PAGE])
            self.assertEqual((result["refused"], result["dropped"]), ([], [self.PAGE]))

    def test_the_check_and_the_command_judge_by_one_predicate(self) -> None:
        """The names the check's reason counts are the names the command drops unasked, on a page and in the
        basis, and a check of the chosen page alone reports no breach at the record for them."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root, "\nSee [the fees](loans.md#req-loan-001-fees).\n")
            write(root / self.PAGE, "# Loans\n\n## REQ-LOAN-001 Charges\n\nFees.\n\n## REQ-LOAN-002 Rates\n\nRates.\n")
            dry = record_names(definition)
            leaving = sorted(item["name"] for item in dry["released"] if item["reason"] == self.LEFT)
            self.assertEqual(leaving, [f"{self.PAGE}#rates"])
            self.assertEqual(dry["kept"], [f"{self.PAGE}#req-loan-001-fees"])
            reason = self.reasons(definition, check_as_found(definition))[0]
            self.assertIn(f"it holds 1 name its page no longer holds and nothing outside a record cites, "
                          f"{self.PAGE}#rates;", reason)
            chosen = check_as_found(definition, [str(root / self.PAGE)])
            self.assertEqual([item["text"] for item in chosen["breaches"] if item["path"] == names_path(definition).name],
                             [f"{self.PAGE}#req-loan-001-fees"], render_text(chosen))

    def test_a_basis_name_nothing_cites_leaves_at_the_next_write(self) -> None:
        mover = BasisNamesAcrossAMove("test_the_rule_is_stated")
        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = mover.project(Path(temporary))
            mover.move(definition, store, "## Activation of admitted work\n")
            # cited, it stays; its citation rewritten, it leaves unasked
            self.assertIn("ACTIVATION#admission-and-activation", record_names(definition, store=store)["kept"])
            write(project / "specification/requirements/start.md",
                  mover.START.replace("Admission and activation", "Activation of admitted work"))
            report = check_as_found(definition, store=store)
            self.assertEqual(report["breaches"], [], render_text(report))
            self.assertIn("it holds 1 name its page no longer holds and nothing outside a record cites, "
                          "ACTIVATION#admission-and-activation", report["invalid"][0]["reason"])
            # a name of the basis is no line of the Product's own pages to write back
            self.assertNotIn("written back", report["invalid"][0]["reason"])
            result = record_names(definition, write=True, store=store)
            self.assertEqual([(item["name"], item["reason"]) for item in result["released"]], [
                ("ACTIVATION#admission-and-activation", "the basis no longer holds it, and nothing outside a record "
                                                        "cites it")])
            self.assertTrue(check_as_found(definition, store=store)["valid"])
            self.assertEqual(json.loads(names_path(definition).read_text())["basis"]["ACTIVATION"],
                             ["activation-of-admitted-work", "admission"])

    def test_a_merged_record_keeps_the_name_and_the_next_write_drops_it(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            text = names_path(definition).read_text(encoding="utf-8")
            listed = '      "rates",\n'
            self.assertEqual(text.count(listed), 1)
            write(names_path(definition), text.replace(listed, f"<<<<<<< ours\n{listed}=======\n{listed}>>>>>>> theirs\n"))
            write(root / self.PAGE, self.LOANS.replace('<a id="rates"></a>\n', ""))
            result = record_names(definition, write=True)
            self.assertTrue(result["written"], render_names(result))
            self.assertIn(f"{self.PAGE}#rates", result["kept"])
            self.assertIn("rates", self.names(definition, self.PAGE))
            report = check_as_found(definition)
            self.assertEqual(report["breaches"], [], render_text(report))
            self.assertEqual(len(self.reasons(definition, report)), 1)
            result = record_names(definition, write=True)
            self.assertEqual([item["name"] for item in result["released"]], [f"{self.PAGE}#rates"])

    def test_retarget_drops_no_name_outside_the_pages_its_move_names(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = self.product(root)
            write(root / REQUIREMENTS / "notes.md", "# Notes\n\nSee [the citer](cite.md).\n")
            record_names(definition, write=True)
            write(root / self.PAGE, self.KEPT)
            (root / REQUIREMENTS / "cite.md").rename(root / REQUIREMENTS / "moved.md")
            retarget(definition, f"{REQUIREMENTS}/cite.md", f"{REQUIREMENTS}/moved.md", write=True)
            self.assertIn("req-loan-002-rates", self.names(definition, self.PAGE))
            self.assertEqual(len(self.reasons(definition, check_as_found(definition))), 1)


class DesignCodeUnits(unittest.TestCase):
    """The source-line seam: every code unit a design page of the method names in a table's Code
    or Code unit column, by module and name, exists in the module it names, the plugin's reader or
    a module of this manager. A bare name after `module.name` in the same cell is that module's."""

    def test_every_code_unit_a_design_page_names_exists(self) -> None:
        modules = {"read_basis": plugin_reader()}
        named = 0
        for page in sorted((SOURCE.parent / "common-design").glob("*.md")):
            column = None
            for number, line in enumerate(page.read_text(encoding="utf-8").splitlines(), 1):
                if not line.startswith("|"):
                    column = None
                    continue
                cells = [cell.strip() for cell in line.strip().strip("|").split("|")]
                if column is None:
                    column = next((index for index, cell in enumerate(cells) if cell in ("Code", "Code unit")), -1)
                    continue
                owner = None
                for name in re.findall(r"`([A-Za-z_][\w.]*)`", cells[column] if 0 <= column < len(cells) else ""):
                    first, *rest = name.split(".")
                    if rest and first not in modules:
                        with contextlib.suppress(ImportError):
                            modules[first] = importlib.import_module(f"stdo_toolchain.{first}")
                    if rest and first in modules:
                        owner, parts = modules[first], rest
                    else:
                        parts = [first, *rest]
                    with self.subTest(page=page.name, line=number, name=name):
                        self.assertIsNotNone(owner, "a code unit named with no module before it")
                        value = owner
                        for part in parts:
                            value = getattr(value, part, None)
                        self.assertIsNotNone(value)
                    named += 1
        self.assertGreater(named, 100)


class PathsBelowTheRoot(unittest.TestCase):
    """T-012, package A: a path below the Product's root is there by its names as written, whatever the
    file system folds (F4); a cited target is absent, a folder, a file that is no page, a readable page
    or a page that cannot be read, each with one outcome (F5); no symlink below the root is followed or
    read (F7). Each case is a reproduction of the rc.31 code review."""

    def test_a_miscased_surface_is_not_yet_written(self) -> None:
        """F4, r08: a surface declared as ./Specification/Requirements/ over specification/requirements/
        was read on a case-insensitive file system, under the miscased path, and its live link reported
        dead. It is not yet written on every host, and nothing under it is read."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            write(root / f"{REQUIREMENTS}/README.md", "# Requirements\n\nSee [gone](gone.md) and [the intent](../INTENT.md).\n")
            document = json.loads(definition.read_text(encoding="utf-8"))
            document["what"]["specification"] = ["./Specification/Requirements/"]
            write(definition, json.dumps(document, indent=2) + "\n")
            report = check_references(definition)
            self.assertEqual((lines_of(report), report["invalid"]), ([], []))
            self.assertIn({"path": "Specification/Requirements", "reason": NOT_YET}, report["not_read"])

    def test_a_miscased_named_path_does_not_exist(self) -> None:
        """F4: a path the caller names is found as a declared surface is, by its names as written: a
        miscased path is absent on every host, for the check and for --cited."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            named = root / "Specification/Requirements/README.md"
            report = check_references(definition, [named])
            self.assertIn({"path": "Specification/Requirements/README.md", "reason": reference_binding.NAMED_ABSENT},
                          report["invalid"])
            with self.assertRaisesRegex(StdoError, reference_binding.NAMED_ABSENT):
                cited_by(definition, "specification/INTENT.md", paths=[named])

    def test_a_name_in_another_unicode_normalization_form_is_another_name(self) -> None:
        """T-013 item 8 (the 3.3.1 close review, B2): a surface declared in NFC over a folder whose name the disk
        holds in NFD was read by the cut on a file system that folds the two, and is not yet written since F4. A
        name is compared as written, its normalization form included, as its letter case is: on every file system
        the declared surface is not yet written and nothing under it is read, and a citation written in NFC of a
        page named in NFD is dead. Real names on this file system; skipped where it stores no NFD name."""
        nfc, nfd = unicodedata.normalize("NFC", "café"), unicodedata.normalize("NFD", "café")
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            (root / "specification" / nfd).mkdir()
            if nfd not in os.listdir(root / "specification"):
                self.skipTest("this file system stores no name in NFD as written")
            write(root / "specification" / nfd / "x.md", "# X\n\nSee [gone](gone.md).\n")
            write(root / f"{REQUIREMENTS}/{nfd}.md", "# Page\n\nText.\n")
            write(root / f"{REQUIREMENTS}/README.md", f"# Requirements\n\nSee [the page]({nfc}.md).\n")
            document = json.loads(definition.read_text(encoding="utf-8"))
            document["what"]["specification"] = [f"./{REQUIREMENTS}/", f"./specification/{nfc}/"]
            write(definition, json.dumps(document, indent=2) + "\n")
            report = check_references(definition)
            self.assertIn({"path": f"specification/{nfc}", "reason": NOT_YET}, report["not_read"])
            self.assertEqual([(path, kind) for path, _, kind, _ in lines_of(report)],
                             [(f"{REQUIREMENTS}/README.md", "dead-citation")])

    def test_a_page_or_package_manifest_the_process_cannot_read_makes_the_report_invalid(self) -> None:
        """T-013 item 8 (the 3.3.1 close review, B1; its recheck, B4): a page of mode 000 on a surface, and a
        package manifest of mode 000, ended as a defect of the manager. Each is a file the process cannot read:
        the report is invalid, exit 2, naming it with the error, and a manifest that cannot be read declares no
        licence, so the licence beside it is read. Real modes."""
        if os.geteuid() == 0:
            self.skipTest("the superuser reads every file")
        design = "build_tenants/main/design"
        manifests = {"npm": "package.json", "plugin": ".claude-plugin/plugin.json", "python": "pyproject.toml"}
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            locked = [write(root / f"{REQUIREMENTS}/locked.md", "# Locked\n\nText.\n")]
            for folder, name in manifests.items():
                write(root / f"{design}/{folder}/LICENSE", "MIT License\n\nCopyright.\n")
                text = '[project]\nlicense = "MIT"\n' if name.endswith(".toml") else '{"license": "MIT"}\n'
                locked.append(write(root / f"{design}/{folder}/{name}", text))
            try:
                for path in locked:
                    path.chmod(0)
                code, output = run_main_as_found("check-references", "--definition", str(definition), "--json")
            finally:
                for path in locked:
                    path.chmod(0o644)
            report = json.loads(output)
            self.assertEqual(code, 2, output)
            self.assertNotIn("error", report)
            self.assertEqual(sorted((item["path"], item["reason"]) for item in report["invalid"]),
                             sorted((path.relative_to(root).as_posix(), "cannot be read: Permission denied")
                                    for path in locked))
            self.assertEqual([item for item in report["not_read"] if item["path"].endswith("/LICENSE")], [])

    def test_a_package_manifest_is_read_by_its_own_grammar(self) -> None:
        """T-013 item 8 (the 3.3.1 recheck, B3): a TOML manifest whose lines end with a lone carriage return
        stopped declaring its licence when the reading moved to `page.read`. TOML ends a line at a line feed or a
        carriage return and line feed only, so that text is no TOML and declares nothing, unlike the page model's
        line ends; JSON reads a carriage return as white space, so a JSON manifest declares whatever its line
        ends. Where the manifest declares the licence, the licence beside it is not read."""
        design = "build_tenants/main/design"
        cases = {"toml-lf": ("pyproject.toml", '[project]\nlicense = "MIT"\n', True),
                 "toml-crlf": ("pyproject.toml", '[project]\r\nlicense = "MIT"\r\n', True),
                 "toml-cr": ("pyproject.toml", '[project]\rlicense = "MIT"\r', False),
                 "json-cr": ("package.json", '{\r  "license": "MIT"\r}\r', True)}
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            for folder, (name, text, _) in cases.items():
                write(root / f"{design}/{folder}/LICENSE", "MIT License\n\nCopyright.\n")
                (root / f"{design}/{folder}/{name}").write_bytes(text.encode())
            report = check_references(definition)
            declared = {item["path"].split("/")[-2] for item in report["not_read"]
                        if item["path"].endswith("/LICENSE")
                        and item["reason"] == "third-party text: the licence its package manifest declares"}
            self.assertEqual(declared, {folder for folder, (_, _, declares) in cases.items() if declares})

    def cite(self, intent: str, setup: Any) -> dict:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            write(root / "specification/INTENT.md", intent)
            setup(root)
            return check_references(definition)

    def test_a_page_that_cannot_be_read_cited_whole(self) -> None:
        """F5, r15: a whole citation of a page that is not UTF-8, or holds a NUL byte, ended the check with
        a defect of the manager. The citation resolves, the target is there; the page itself makes the
        report invalid, as it does uncited."""
        for data, reason in ((b"# Fees\n\nCaf\xe9 fees.\n", "page is not UTF-8 text"),
                             (b"# Fees\n\nA NUL \x00 byte.\n", "page is not UTF-8 text: it holds a NUL byte")):
            with self.subTest(reason=reason):
                report = self.cite("# Intent\n\nSee [the fees](requirements/fees.md).\n",
                                   lambda root: (root / f"{REQUIREMENTS}/fees.md").write_bytes(data))
                self.assertEqual(lines_of(report), [])
                self.assertEqual(report["invalid"], [{"path": f"{REQUIREMENTS}/fees.md", "reason": reason}])

    def test_a_fragment_of_a_page_that_cannot_be_read_makes_the_report_invalid(self) -> None:
        """F5: a page outside every surface, cited by a fragment, that cannot be read: the report is invalid,
        naming the page and its reason; cited whole, it resolves and the report holds."""
        def setup(root: Path) -> None:
            (root / "notes").mkdir()
            (root / "notes/old.md").write_bytes(b"# Old\n\nCaf\xe9.\n")

        report = self.cite("# Intent\n\nSee [the old notes](../notes/old.md#old).\n", setup)
        self.assertEqual(lines_of(report), [])
        self.assertEqual(report["invalid"], [{"path": "notes/old.md", "reason": "page is not UTF-8 text"}])
        report = self.cite("# Intent\n\nSee [the old notes](../notes/old.md).\n", setup)
        self.assertEqual((lines_of(report), report["invalid"]), ([], []))

    def test_a_folder_named_as_a_page_is_cited_whole(self) -> None:
        """F5, r15: a folder named notes.md, cited, ended the check with a defect of the manager. A folder
        cited without a fragment resolves, and a fragment of a folder is not checked."""
        for intent in ("# Intent\n\nSee [the notes](notes.md).\n", "# Intent\n\nSee [the notes](notes.md#notes).\n"):
            with self.subTest(intent=intent):
                report = self.cite(intent, lambda root: (root / "specification/notes.md").mkdir())
                self.assertEqual((lines_of(report), report["invalid"]), ([], []))

    def test_a_citation_through_a_symlink_is_listed_not_resolved(self) -> None:
        """F7, r11: the walker listed a symlinked page as not read, and yet the target reader read its
        headings through the link, so one citation resolved and another was reported dead. A citation of
        a path through a symlink below the root, a page or a folder, is listed as not resolved, with the
        reason, and neither resolves nor is dead."""
        def setup(root: Path) -> None:
            write(root / f"{REQUIREMENTS}/fees.md", "# Fees\n\n## Night fees\n\nAt night.\n")
            os.symlink("fees.md", root / f"{REQUIREMENTS}/alias.md")
            os.symlink("requirements", root / "specification/linked")

        report = self.cite(
            "# Intent\n\nSee [the alias page](requirements/alias.md#night-fees), [a heading it lacks]"
            "(requirements/alias.md#no-such), [the page](requirements/alias.md) and [the folder's page]"
            "(linked/fees.md#night-fees).\n", setup)
        self.assertEqual((lines_of(report), report["invalid"]), ([], []))
        self.assertEqual(
            [(item["path"], item["line"], item["text"], item["reason"]) for item in report["citations_unresolved"]],
            [("specification/INTENT.md", 3, text, reference_binding.SYMLINK_NOT_FOLLOWED) for text in (
                "requirements/alias.md#night-fees", "requirements/alias.md#no-such", "requirements/alias.md",
                "linked/fees.md#night-fees")])
        self.assertIn({"path": f"{REQUIREMENTS}/alias.md", "reason": "symlink"}, report["not_read"])


class FrontMatter(unittest.TestCase):
    """T-012, package A, F2: front matter as the toolchain manager design's Page model declares it,
    read as a code block is read; any other first `---` is a thematic break, as CommonMark reads it.
    Each case is a reproduction of the rc.31 code review."""

    def report(self, page: str, intent: str = "# Intent\n\nWhy.\n") -> list[tuple[str, int, str, str]]:
        """The report on a Product whose requirements page is `page` and whose intent is `intent`."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            (root / f"{REQUIREMENTS}/README.md").write_bytes(page.encode("utf-8"))
            write(root / "specification/INTENT.md", intent)
            return lines_of(check_references(definition))

    def test_a_first_rule_over_prose_is_a_thematic_break(self) -> None:
        """r01: a page opening with `---`, prose and another `---` blanked its prose, so a dead link in it
        passed and a live citation of its heading was reported dead."""
        page = ("---\n\n## Scope\n\nThe scope cites [a missing page](missing.md) and [nothing](#no-such-heading).\n\n"
                "---\n\nMore text.\n")
        self.assertEqual(self.report(page, "# Intent\n\nSee [the scope](requirements/README.md#scope).\n"), [
            ("specification/requirements/README.md", 5, "dead-citation", "missing.md"),
            ("specification/requirements/README.md", 5, "dead-citation", "#no-such-heading"),
        ])

    def test_lines_no_mapping_holds_are_markdown(self) -> None:
        """r01b: `a: b: c` is no mapping entry, so the first `---` is a thematic break and `## Scope` a heading."""
        page = "---\na: b: c\n\n## Scope\n\nThe scope cites [nothing](#no-such-heading).\n\n---\n\nMore text.\n"
        self.assertEqual(self.report(page, "# Intent\n\nSee [the scope](requirements/README.md#scope).\n"),
                         [("specification/requirements/README.md", 6, "dead-citation", "#no-such-heading")])

    def test_front_matter_holds_no_markdown(self) -> None:
        """r02: a link written in a value of front matter is no link and no text written as a link; the
        heading after it holds its anchor. A front matter closes at `---` or at `...`."""
        for closing in ("---", "..."):
            with self.subTest(closing=closing):
                page = (f"---\ntitle: Requirements\nrelated: \"[the gone page](gone.md)\"\nnotes:\n  - [a list](gone.md)\n"
                        f"# a comment\n\n{closing}\n# Requirements\n\nNone yet.\n")
                self.assertEqual(self.report(page, "# Intent\n\nSee [the requirements](requirements/README.md#requirements).\n"), [])

    def test_a_skill_page_opens_with_front_matter(self) -> None:
        """The method's own skill pages: a name and a description, then the page."""
        page = ("---\nname: stdo-help\ndescription: Explain the next lawful step. Use when entering a project; "
                "see [the gone page](gone.md).\n---\n\n# Requirements\n\nNone yet.\n")
        self.assertEqual(self.report(page, "# Intent\n\nSee [the requirements](requirements/README.md#requirements).\n"), [])

    def test_a_delimiter_may_carry_spaces_or_tabs_after_it(self) -> None:
        """T-013 item 3 (close review B3): `--- ` or `---\\t`, opening or closing, and `...` with white
        space after it delimit front matter, as the host's rule reads them; before, the block became a
        setext heading and its link a citation. The release URI in it is an exact value in code, a note."""
        from stdo_toolchain import commonmark as reader
        intent = "# Intent\n\nSee [the requirements](requirements/README.md#requirements).\n"
        for opening, closing in (("--- ", "---"), ("---", "--- "), ("---\t", "---\t"), ("--- \t ", "...\t"),
                                 ("---  ", "...  ")):
            with self.subTest(opening=opening, closing=closing):
                page = (f"{opening}\ntitle: Notes\nlink: \"[x](gone.md)\"\nrelease: stdo://releases/v1.0.0/\n{closing}\n"
                        "\n# Requirements\n\nNone yet.\n")
                self.assertEqual(reader.front_matter(page), 5)
                self.assertEqual(reader.front_matter(page.replace("\n", "\r\n")), 5)
                self.assertEqual(self.report(page, intent), [
                    ("specification/requirements/README.md", 4, "version-in-name", "stdo://releases/v1.0.0/")])

    def test_a_line_that_only_looks_like_a_delimiter_opens_no_front_matter(self) -> None:
        """T-013 item 3, controls: a space before `---`, a character after it, a fourth hyphen, or a line no
        mapping holds: no front matter, the first line is what CommonMark reads it as, and the text after it
        is Markdown, its link a citation."""
        from stdo_toolchain import commonmark as reader
        for opening, closing, body in ((" ---", "---", "title: Notes\n"), ("--- x", "---", "title: Notes\n"),
                                       ("----", "----", "title: Notes\n"), ("--- ", "---", "a: b: c\n"),
                                       ("---", "-- ", "title: Notes\n")):
            with self.subTest(opening=opening, closing=closing, body=body):
                page = f"{opening}\n{body}link: [x](gone.md)\n{closing}\n\n# Requirements\n\nNone yet.\n"
                self.assertEqual(reader.front_matter(page), 0)
                self.assertIn(("specification/requirements/README.md", 3, "dead-citation", "gone.md"), self.report(page))

    def test_a_letter_cannot_be_decided_beside_a_spaced_opening_it_could_make_front_matter(self) -> None:
        """T-013 item 3: `_letter_decidable` takes the opening line by the same rule as `front_matter`, so a
        page that opens `--- ` and is not yet front matter is read whole for each letter."""
        self.assertFalse(reference_binding._letter_decidable("--- \n: b\n---\n\nSome text.\n"))
        self.assertTrue(reference_binding._letter_decidable("--- \ntitle: Notes\n---\n\nSome text.\n"))
        self.assertFalse(reference_binding._letter_decidable("---\t\n: b\n...\n\nSome text.\n"))


class Footnotes(unittest.TestCase):
    """T-013 item 3 (rc.31 code review F8, F17): a GitHub footnote is read as GitHub reads it. Its
    definition's label and each marker cite no file; its body is Markdown, so a link written in it is a
    citation. What GitHub's parser reads as no footnote stays what CommonMark reads."""

    def report(self, page: str) -> list[tuple[str, int, str, str]]:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            write(root / f"{REQUIREMENTS}/README.md", page)
            return lines_of(check_references(definition))

    def test_a_footnote_cites_no_file(self) -> None:
        """r05: `[^1]: Ibid.` and `[^2]: Wikipedia` were two dead citations whose remedy named `stdo retarget`
        for a file that never existed (F17)."""
        page = "# Requirements\n\nThe fee rose.[^1] The tide holds.[^2]\n\n[^1]: Ibid.\n[^2]: Wikipedia\n"
        self.assertEqual(self.report(page), [])
        for where in ("> The fee rose.[^1]\n>\n> [^1]: Ibid.\n", "The fee rose.[^1]\n[^1]: Ibid.\n",
                      "See [x][^1].\n\n[^1]: Ibid.\n", "The fee rose.[^1]\n\n[^1]: gone.md\n",
                      "The fee rose.[^1]\n\n[^1]:\n    Ibid.\n", "The fee rose.[^1]\n\n  [^1]: Ibid.\n"):
            with self.subTest(where=where):
                self.assertEqual(self.report(f"# Requirements\n\n{where}"), [])

    def test_a_footnote_body_is_markdown_and_its_links_are_citations(self) -> None:
        """A link in a footnote's body, on its first line or continued four spaces in, is cited by its own
        path; before, the whole link was read as one destination, or the continuation as code that hid a
        dead link."""
        for body, line in (("[gone](gone.md)", 5), ("See [the intent](../INTENT.md) and [gone](gone.md).", 5),
                           ("First.\n\n    See [gone](gone.md).", 7), ("First,\nthen [gone](gone.md).", 6)):
            with self.subTest(body=body):
                page = f"# Requirements\n\nThe fee rose.[^1]\n\n[^1]: {body}\n"
                self.assertEqual(self.report(page), [("specification/requirements/README.md", line, "dead-citation",
                                                      "gone.md")])
                self.assertEqual(self.report(page.replace("gone.md", "../INTENT.md")), [])

    def test_what_github_reads_as_no_footnote_stays_commonmark(self) -> None:
        """Controls: a label with a space, a tab or nothing is no footnote label, so the line is a link
        reference definition; `[^1](gone.md)` is an inline link; code and an indented line are code."""
        for page, expected in (
                ("See [^ 1].\n\n[^ 1]: gone.md\n", [5]), ("Text.\n\n[^a\tb]: gone.md\n", [5]),
                ("Text.\n\n[^]: gone.md\n", [5]), ("The fee rose [^1](gone.md).\n", [3]),
                ("See [notes].\n\n[notes]: gone.md\n", [5]), ("```\n[^1]: gone.md\n```\n", []),
                ("Text.\n\n    [^1]: gone.md\n", []), ("The fee rose.[^9]\n", [])):
            with self.subTest(page=page):
                self.assertEqual(self.report(f"# Requirements\n\n{page}"),
                                 [("specification/requirements/README.md", line, "dead-citation", "gone.md")
                                  for line in expected])

    def test_the_parser_reads_no_definition_and_places_the_body_link(self) -> None:
        """The parse holds no definition for a footnote, and a link in its body at the page's own offsets."""
        from stdo_toolchain import commonmark as reader
        text = "# Requirements\n\nThe fee rose.[^1]\n\n[^1]: See [the intent](../INTENT.md \"Intent\").\n"
        read = reader.parse(text)
        self.assertEqual([(link.form, link.destination) for link in read.links], [("inline", "../INTENT.md")])
        link = read.links[0]
        self.assertEqual(text[link.span[0]:link.span[1]], "../INTENT.md")
        self.assertEqual(text[link.start:link.end], "[the intent](../INTENT.md \"Intent\")")
        self.assertEqual([(link.form, link.label) for link in reader.parse("[^ 1]: gone.md\n").links],
                         [("definition", "^ 1")])

    def test_retarget_rewrites_a_link_in_a_footnote_body(self) -> None:
        """A footnote body's link is a citation `stdo retarget` rewrites when its page moves; the label is no
        citation, so nothing else on the line changes."""
        for body in ("See [the fees]({}#fees).", "[fees]({}#fees)"):
            with self.subTest(body=body), tempfile.TemporaryDirectory() as temporary:
                root = Path(temporary)
                definition = product(root)
                write(root / f"{REQUIREMENTS}/fees.md", "# Fees\n\nThe fees.\n")
                page = "# Requirements\n\nThe fee rose.[^fees]\n\n[^fees]: {}\n"
                write(root / f"{REQUIREMENTS}/README.md", page.format(body.format("fees.md")))
                self.assertEqual(lines_of(check_references(definition)), [])
                (root / f"{REQUIREMENTS}/sub").mkdir()
                (root / f"{REQUIREMENTS}/fees.md").rename(root / f"{REQUIREMENTS}/sub/fees.md")
                result = retarget(definition, f"{REQUIREMENTS}/fees.md", f"{REQUIREMENTS}/sub/fees.md", write=True)
                self.assertEqual(result["not_changed"], [])
                self.assertEqual((root / f"{REQUIREMENTS}/README.md").read_text(),
                                 page.format(body.format("sub/fees.md")))
                self.assertEqual(lines_of(check_as_found(definition)), [])


class PageModel(unittest.TestCase):
    """T-012, package A: every reader takes a page from one value made once from its bytes (the
    toolchain manager design's Page model). A line ends at LF, CR LF or a CR alone and nowhere else;
    a byte order mark is no text; repeated headings are numbered past a held anchor; each command
    reads a file once and parses a text once. Each test is a reproduction of the rc.31 code review."""

    # each character `str.splitlines` breaks at that ends no line, by CommonMark and the parser
    NO_LINE_ENDS = ("\u2028", "\u2029", "\x85", "\x0b", "\x0c", "\x1c", "\x1d", "\x1e")

    def agents_check(self, pasted: str) -> list[tuple[str, int, str, str]]:
        """A dead link on the line after the bootstrap block of a declared target, and one inside the
        block, under a sentence that holds `pasted`."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            (root / "AGENTS.md").write_bytes((
                f"# Agents\n\nOwned text{pasted}with a character pasted in.\n\n{BOOTSTRAP_START}\n"
                f"Read [the block's page](gone-in-the-block.md).\n{BOOTSTRAP_END}\n"
                "See [the missing page](missing.md).\n").encode("utf-8"))
            return [item for item in lines_of(check_references(definition)) if item[0] == "AGENTS.md"]

    def test_a_character_that_ends_no_line_moves_no_line(self) -> None:
        """F1, r04: a U+2028 above the block shifted the region one line down, and the dead link after
        it passed. Each character `splitlines` breaks at, and CommonMark does not, leaves every line."""
        for character in self.NO_LINE_ENDS:
            with self.subTest(character=hex(ord(character))):
                self.assertEqual(self.agents_check(character),
                                 [("AGENTS.md", 8, "dead-citation", "missing.md")])

    def test_a_carriage_return_alone_ends_a_line(self) -> None:
        """F1, r18: a lone CR is a line end, to CommonMark and to the parser, so the block and the link
        after it are each one line further down, and the block's own link stays unread."""
        self.assertEqual(self.agents_check("\r"), [("AGENTS.md", 9, "dead-citation", "missing.md")])
        self.assertEqual(self.agents_check("\r\n"), [("AGENTS.md", 9, "dead-citation", "missing.md")])

    def test_a_link_on_a_line_after_a_lone_carriage_return_is_read(self) -> None:
        """A link on the line a lone CR opens is a link, at its own line: a CR is no space."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            (root / "specification/INTENT.md").write_bytes(b"# Intent\r\rWhy.\r[gone](gone.md)\r")
            self.assertEqual(lines_of(check_references(definition)),
                             [("specification/INTENT.md", 4, "dead-citation", "gone.md")])

    def test_a_paragraph_ends_at_a_blank_line_whatever_line_end_the_page_writes(self) -> None:
        """T-013 item 6: a page written with CR LF or CR alone ran a plain citation's words over the
        blank line that ends its paragraph, so `LEDGER, Change record`, a blank line and `owner is
        unknown.` was listed under `Change record owner`. Every pattern that reads across a line end
        reads the text the parser reads, each line end one line feed: the paragraph ends where it ends
        with LF, and words broken over one line end inside a paragraph still bind."""
        case = OneHeadingPerCitation()
        for name, ending in (("LF", "\n"), ("CR LF", "\r\n"), ("CR", "\r")):
            with self.subTest(line_end=name), tempfile.TemporaryDirectory() as temporary:
                _, definition, store, page = case.project(Path(temporary), case.LEDGER)
                page.write_bytes(("# Owners\n\nLEDGER, Change record\n\nowner is unknown.\n\n"
                                  "LEDGER, Change record\nowner names who signs.\n").replace("\n", ending).encode())
                self.assertEqual(case.listed(definition, store, "LEDGER#Change record owner"), [7])
                self.assertEqual(case.listed(definition, store, "LEDGER#Change record"), [3])

    def moved(self, pasted: str) -> tuple[dict, str, str]:
        """r10: retarget of a page a link inside the bootstrap block cites, two `pasted` characters
        above the block; and r09: a section moved by hand into a page whose older link sits below
        two `pasted` characters. Returns the bootstrap move's result and both pages after the writes."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            agents = (f"# Agents\n\nOwned{pasted}text{pasted}pasted.\n{BOOTSTRAP_START}\n"
                      f"Read [the fees](specification/requirements/fees.md) first.\n{BOOTSTRAP_END}\n")
            write(root / "AGENTS.md", agents)
            write(root / f"{REQUIREMENTS}/fees.md", "# Fees\n\nFees.\n\n## Night fees\n\nSee [the index](README.md).\n")
            write(root / "specification/INTENT.md", "# Intent\n\nSee [fees](requirements/fees.md#night-fees).\n")
            write(root / f"{REQUIREMENTS}/archive/README.md", "# Archive\n\nOld.\n")
            charges = (f"# Charges\n\nA sentence{pasted}that{pasted}wraps.\n\n## Other\n\nSee [index](README.md).\n")
            write(root / f"{REQUIREMENTS}/archive/charges.md", charges)
            record_adoption(definition)
            record_names(definition, write=True)
            # the section moves by hand, below the page's own older link
            write(root / f"{REQUIREMENTS}/fees.md", "# Fees\n\nFees.\n")
            write(root / f"{REQUIREMENTS}/archive/charges.md",
                  charges + "\n## Night fees\n\nSee [the index](README.md).\n")
            retarget(definition, f"{REQUIREMENTS}/fees.md#night-fees", f"{REQUIREMENTS}/archive/charges.md#night-fees",
                     write=True)
            section = (root / f"{REQUIREMENTS}/archive/charges.md").read_text(encoding="utf-8")
            (root / f"{REQUIREMENTS}/fees.md").rename(root / f"{REQUIREMENTS}/charges.md")
            result = retarget(definition, f"{REQUIREMENTS}/fees.md", f"{REQUIREMENTS}/charges.md", write=True)
            return result, (root / "AGENTS.md").read_text(encoding="utf-8"), section

    def test_retarget_rewrites_only_what_the_move_touched(self) -> None:
        """F1, r09 and r10: a U+2028 above a section or a generated region shifted retarget's section
        and region lines, so it re-based a link the move never touched and wrote inside the bootstrap
        block. Every character that ends no line, and a lone CR, leaves both untouched."""
        for character in (*self.NO_LINE_ENDS, "\r"):
            with self.subTest(character=hex(ord(character))):
                result, agents, section = self.moved(character)
                self.assertNotIn("AGENTS.md", result["written"])
                self.assertIn("Read [the fees](specification/requirements/fees.md) first.", agents)
                # the page's own older link under Other names archive/README.md, as before the move; the moved
                # section's link is re-based to the index it named from its old place
                self.assertIn("## Other\n\nSee [index](README.md).", section)
                self.assertIn("## Night fees\n\nSee [the index](../README.md).", section)

    REPEATED = "# Product\n\n## Notes\n\nFirst notes.\n\n## Notes\n\nSecond notes.\n\n## Notes 1\n\nThe last heading.\n"

    def repeated(self, fragment: str) -> list[tuple[str, int, str, str]]:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            write(root / "specification/PRODUCT.md", self.REPEATED)
            write(root / "specification/INTENT.md", f"# Intent\n\nSee [the notes](PRODUCT.md#{fragment}).\n")
            return [item for item in lines_of(check_references(definition)) if item[0] == "specification/INTENT.md"]

    def test_a_repeated_heading_is_numbered_past_a_held_anchor(self) -> None:
        """F3, r03: Notes, Notes, Notes 1 hold notes, notes-1 and notes-1-1. The second Notes holds
        notes-1 by its place, a numbered anchor; notes-1-1 is the anchor of Notes 1, whose words no other
        heading holds; the first Notes' notes names the first of two headings of the same words."""
        self.assertEqual(self.repeated("notes-1"),
                         [("specification/INTENT.md", 3, "numbered-anchor", "PRODUCT.md#notes-1")])
        self.assertEqual(self.repeated("notes-1-1"), [])
        self.assertEqual([kind for _, _, kind, _ in self.repeated("notes")], ["numbered-anchor"])
        self.assertEqual([kind for _, _, kind, _ in self.repeated("notes-2")], ["dead-citation"])

    def test_the_first_of_same_word_headings_holds_the_anchor_the_page_gives_it(self) -> None:
        """T-012, the close review's A2: `Notes`, `Notes`, `Notes 1`, `Notes 1` hold notes, notes-1, notes-1-1 and
        notes-1-2. The first `Notes 1`, whose words the second holds, holds notes-1-1, not its words' anchor notes-1,
        which the second `Notes` holds by its place. The check took the words' anchor for the first heading's, so a
        link to notes-1-1 passed and one to notes-1 was reported twice. Each of the four links is reported once, and
        the first `Notes 1`'s message names its two headings. The remedy printer reads the first heading's address
        the same way: the numbered heading `2. Notes 1`, written without its number, makes notes-1-1, the first
        `Notes 1`'s address, name the first of two headings of the same words."""
        product_page = ("# Product\n\n## Notes\n\nA.\n\n## Notes\n\nB.\n\n"
                        "## Notes 1\n\nC.\n\n## Notes 1\n\nD.\n")  # the headings at lines 3, 7, 11 and 15
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            write(root / "specification/PRODUCT.md", product_page)
            for fragment in ("notes", "notes-1", "notes-1-1", "notes-1-2"):
                with self.subTest(fragment=fragment):
                    write(root / "specification/INTENT.md", f"# Intent\n\nSee [the notes](PRODUCT.md#{fragment}).\n")
                    found = [item for item in reports_of(check_references(definition))
                             if item["path"] == "specification/INTENT.md"]
                    self.assertEqual([(item["line"], item["kind"]) for item in found], [(3, "numbered-anchor")])
                    if fragment == "notes-1-1":
                        self.assertIn("#notes-1-1 is the anchor of the first of the 2 headings", found[0]["instead"])
                        self.assertIn('none of the 2 headings of specification/PRODUCT.md with these words: "Notes 1" '
                                      'at line 11, under "Product"; "Notes 1" at line 15, under "Product".',
                                      found[0]["instead"])
            write(root / "specification/PRODUCT.md", product_page.replace("## Notes 1\n\nD.", "## 2. Notes 1\n\nD."))
            write(root / "specification/INTENT.md", "# Intent\n\nWhy.\n")
            advice = [item["instead"] for item in reports_of(check_references(definition))
                      if item["kind"] == "numbered-heading"]
            self.assertEqual(len(advice), 1, advice)
            self.assertIn("as Notes 1, notes-1-1, the address of the heading at line 11, would name the first of 2 "
                          "headings of the same words, with the heading at line 15", advice[0])

    def test_a_label_belongs_to_its_own_section_among_repeated_headings(self) -> None:
        """F9: a lettered citation in the second of two sections of the same words cites the label in
        that section, notes-1, not in the first."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            write(root / f"{REQUIREMENTS}/README.md",
                  "# Requirements\n\n## Family\n\nIts premises are: (a) one; (b) two.\n\n"
                  "## Family\n\nHere it rests on premise a.\n")
            self.assertIn((f"{REQUIREMENTS}/README.md", 9, "dead-citation", "premise a"),
                          lines_of(check_references(definition)))

    def test_a_byte_order_mark_is_no_text(self) -> None:
        """F6, r06: a byte order mark hid the first heading. It opens no text a reader sees, and a
        rewrite writes it back."""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            (root / "specification/PRODUCT.md").write_bytes(b"\xef\xbb\xbf# Product\n\n## Frames\n\nSee [fees](requirements/fees.md).\n")
            write(root / f"{REQUIREMENTS}/fees.md", "# Fees\n\nFees.\n")
            write(root / "specification/INTENT.md", "# Intent\n\nSee [the product](PRODUCT.md#product).\n")
            report = check_references(definition)
            self.assertEqual((lines_of(report), report["invalid"]), ([], []))
            (root / f"{REQUIREMENTS}/fees.md").rename(root / f"{REQUIREMENTS}/charges.md")
            retarget(definition, f"{REQUIREMENTS}/fees.md", f"{REQUIREMENTS}/charges.md", write=True)
            self.assertEqual((root / "specification/PRODUCT.md").read_bytes(),
                             b"\xef\xbb\xbf# Product\n\n## Frames\n\nSee [fees](requirements/charges.md).\n")

    def test_each_page_is_read_once_and_each_text_parsed_once(self) -> None:
        """F10: a check read each cited page again from disk and parsed a page twice, once rejoined
        from its lines. Each file a check reads is read once, and each text parsed is a page's own.
        The close review's A3: the package manifest beside a file named as a licence or notice was read
        again for each such file, outside the command's reading; it is read once, through it."""
        from unittest import mock
        from stdo_toolchain import commonmark

        reads: collections.Counter[str] = collections.Counter()
        parsed: collections.Counter[str] = collections.Counter()
        read_bytes, read_text, reading = Path.read_bytes, Path.read_text, commonmark._Reader.read

        def counted_read(path: Path) -> bytes:
            reads[str(path)] += 1
            return read_bytes(path)

        def counted_text(path: Path, *arguments: Any, **keywords: Any) -> str:
            reads[str(path)] += 1
            return read_text(path, *arguments, **keywords)

        def counted_parse(reader: Any, text: str) -> Any:
            parsed[text] += 1
            return reading(reader, text)

        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            record_adoption(definition)
            for n in range(5):
                write(root / f"{REQUIREMENTS}/p{n}.md",
                      f"# P{n}\n\nSee [the next](p{(n + 1) % 5}.md#p{(n + 1) % 5}) and [the product](../PRODUCT.md#frames).\n")
            # two vendored packages, each with a licence and a notice, whose manifest declares the licence
            design = root / "build_tenants/main/design"
            for folder, manifest, text in (("vendor", "package.json", '{"name": "vendor", "license": "MIT"}\n'),
                                           ("vendor-py", "pyproject.toml", '[project]\nname = "vendor-py"\nlicense = "MIT"\n')):
                write(design / folder / "LICENSE", "MIT License\n\nCopyright.\n")
                write(design / folder / "NOTICE", "Notice.\n")
                write(design / folder / manifest, text)
            record_names(definition, write=True)
            commonmark.parse.cache_clear()
            from stdo_toolchain import util
            classified = util.classified_bytes

            def counted_classified(path: Path) -> Any:
                # the page model's one read point, which takes a path's kind before it opens it
                reads[str(path)] += 1
                return classified(path)

            with mock.patch.object(Path, "read_bytes", counted_read), mock.patch.object(Path, "read_text", counted_text), \
                    mock.patch.object(util, "classified_bytes", counted_classified), \
                    mock.patch.object(commonmark._Reader, "read", counted_parse):
                report = check_as_found(definition)
            texts = {path.read_text(encoding="utf-8") for path in root.rglob("*") if path.is_file()}
        self.assertEqual((report["breaches"], report["invalid"]), ([], []))
        self.assertEqual(sorted((item["path"], item["reason"]) for item in report["not_read"]),
                         sorted((f"build_tenants/main/design/{folder}/{name}",
                                 "third-party text: the licence its package manifest declares")
                                for folder in ("vendor", "vendor-py") for name in ("LICENSE", "NOTICE")))
        self.assertEqual(reads[str(design / "vendor/package.json")], 1)
        self.assertEqual(reads[str(design / "vendor-py/pyproject.toml")], 1)
        self.assertEqual([path for path, count in reads.items() if count > 1], [])
        self.assertEqual([text[:40] for text, count in parsed.items() if count > 1], [])
        self.assertEqual([text[:40] for text in parsed if text not in texts], [])

    def test_each_command_verifies_the_basis_once(self) -> None:
        """T-012's recheck, R3: `retarget` verified the basis itself and again in each listing of a name's citers
        (`cited_by`), so the store read its registry and the release's manifest again and digested each file of the
        release again, and so did the check and `record-names` for each name to drop. A command verifies the basis
        once (`page.basis`), however many of its parts list citers."""
        from unittest import mock

        with tempfile.TemporaryDirectory() as temporary:
            project, definition, store = new_project(Path(temporary), lawful_templates(), dict(BASIS_STANDARDS))
            record_adoption(definition)
            fees = write(project / f"{REQUIREMENTS}/fees.md", "# Fees\n\n## Night\n\nAt night.\n\n## Day\n\nBy day.\n")
            write(project / f"{REQUIREMENTS}/cites.md", "# Cites\n\nSee [the fees](fees.md).\n")
            record_names(definition, write=True, store=store)
            verified, listed = [], []
            real_verify, real_cited = Store.verify, reference_binding.cited_by

            def verify(self: Store, *arguments: Any, **keywords: Any) -> Any:
                verified.append(self.root)
                return real_verify(self, *arguments, **keywords)

            def cited(*arguments: Any, **keywords: Any) -> Any:
                listed.append(arguments[1])
                return real_cited(*arguments, **keywords)

            def run(command: Any) -> tuple[int, int]:
                verified.clear()
                listed.clear()
                with mock.patch.object(Store, "verify", verify), mock.patch.object(reference_binding, "cited_by", cited):
                    command()
                return len(verified), len(listed)

            # two headings removed and nothing citing them: the record is not current, and record-names drops both
            fees.write_text("# Fees\n\nNone.\n", encoding="utf-8")
            self.assertEqual(run(lambda: check_as_found(definition, store=store)), (1, 2))
            self.assertEqual(run(lambda: record_names(definition, write=True, store=store)), (1, 2))
            # the page moved by hand: retarget verifies the basis itself and lists the citers of the page it drops
            write(project / f"{REQUIREMENTS}/money/fees.md", fees.read_text(encoding="utf-8"))
            fees.unlink()
            moved = (f"{REQUIREMENTS}/fees.md", f"{REQUIREMENTS}/money/fees.md")
            self.assertEqual(run(lambda: retarget(definition, *moved, write=True, store=store)), (1, 1))
            report = check_as_found(definition, store=store)
            self.assertEqual((report["breaches"], report["invalid"]), ([], []))


class LongPagesInTime(unittest.TestCase):
    """T-013, item 1: the check did not finish on a Product of 612 Markdown pages whose generated pages hold a JSON
    file of a million lines in one paragraph and an HTML page with a line of 17.6 million characters.
    Readings grew with the square of a page: placing each inline item of a paragraph, keeping a note no
    breach repeats, reading the text before each value found on a line, and reading the paragraph around
    each breach. Each test reads a small page of that shape, which took seconds before the repair and
    takes a fraction of one after; the bound stands far from both."""

    BOUND = 2.0  # seconds

    def timed(self, call: Any) -> tuple[float, Any]:
        import time
        start = time.perf_counter()
        result = call()
        return time.perf_counter() - start, result

    def test_each_inline_item_of_a_long_paragraph_is_placed_by_search(self) -> None:
        """A paragraph of 8,000 lines, each with a link and a code span: each item's offset was placed
        by walking the paragraph's lines from its first."""
        from stdo_toolchain import commonmark
        text = "A paragraph opens.\n" + "".join(f"See [a{n}](b{n}.md) and `c{n}` here.\n" for n in range(8000))
        commonmark.parse.cache_clear()
        took, page = self.timed(lambda: commonmark.parse(text))
        last = page.links[-1]
        self.assertEqual((len(page.links), len(page.code_spans)), (8000, 8000))
        self.assertEqual(text[last.span[0]:last.span[1]], "b7999.md")
        self.assertLess(took, self.BOUND)

    def test_notes_no_breach_repeats_are_kept_by_one_reading(self) -> None:
        """16,000 notes on one line: each note was compared with every report of the page."""
        took, found = self.timed(lambda: scan_page("Read the first row, " * 16000 + "\n"))
        self.assertEqual((len(found), all(breach.note for breach in found)), (16000, True))
        self.assertLess(took, self.BOUND)

    def test_the_text_before_each_value_on_a_long_line_is_read_by_search(self) -> None:
        """A long line of versions and section numbers of a listed member, one of numbered parts a
        sentence counts, and one of digests and short hexadecimal words: for each value, the text before
        it on its line was copied and searched from its start, for the method's name, an example's words,
        a member's name, the owner's words and the sentence it stands in, and each short word was compared
        with every digest of its line."""
        domain = reference_binding._Domain(names=frozenset({"harbour guide"}), product="Larder",
                                           members=frozenset({"SPEC_METHOD"}))
        lines = {
            "versions": ("The method 3.0.4, 3.0.5 and v1.2.3 in SPEC_METHOD § 3 and SPEC_METHOD section 4. " * 1800,
                         "release-version", 5400),
            "counted parts": ("In two steps, step 5 ends. " * 10000, "ordinal", 0),
            "digests": (("0123456789abcdef" * 4 + " ") * 4000 + "1a2b3c4 " * 32000, "content-digest", 36000),
        }
        for name, (line, kind, reported) in lines.items():
            with self.subTest(line=name):
                text = "# Long\n\n" + line + "\n"
                took, found = self.timed(lambda: scan_page(text, page=Path("long.md"), domain=domain))
                self.assertEqual(sum(breach.kind == kind for breach in found), reported)
                self.assertLess(took, self.BOUND)

    def test_the_paragraph_around_a_line_is_read_once_for_its_breaches(self) -> None:
        """Each report's advice read the paragraph around its line, which copies the line: on the HTML
        page, 143,000 reports on a line of 17.6 million characters each copied it. On a page this small
        the copies stay in the processor's cache and take little time, so the readings are counted. A
        message reads the paragraph, once for its line, only where its words need it (`Before.around`): no
        digest's message does, so none is read here; `EarlierHeadingMap` counts where section numbers do."""
        from unittest import mock
        readings: collections.Counter[tuple[str, int]] = collections.Counter()

        def counted(name: str) -> Any:
            read = getattr(reference_binding, name)

            def reading(page: Any, number: int) -> str:
                readings[(name, number)] += 1
                return read(page, number)
            return reading

        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            definition = product(root)
            write(root / f"{REQUIREMENTS}/digests.md", "# Digests\n\nThe values follow.\n"
                  + ("0123456789abcdef" * 4 + " 1a2b3c4 ") * 2000 + "\nThe end.\n")
            with mock.patch.object(reference_binding, "_paragraph_before", counted("_paragraph_before")), \
                    mock.patch.object(reference_binding, "_paragraph_after", counted("_paragraph_after")):
                took, report = self.timed(lambda: check_as_found(definition))
        self.assertEqual((report["breach_count"], report["note_count"]), (0, 4000))
        self.assertEqual(readings, collections.Counter())
        self.assertLess(took, self.BOUND)


if __name__ == "__main__":
    unittest.main()

"""Product release lines: immutable cuts of a product other than the method."""

from __future__ import annotations

import os
import stat
import subprocess
import tempfile
import unittest
from pathlib import Path

from stdo_toolchain.cli import _parser, run
from stdo_toolchain.errors import StdoError
from stdo_toolchain.git_source import split_cut_argument
from stdo_toolchain.store import Store

from test_toolchain import ReleaseFixture, run_git

LINE = "stdo_builder"  # example namespace only
CUT = "v0.1.0-rc.1"
ADDRESS = f"stdo://releases/{LINE}/{CUT}/"


def cli(*arguments: str):
    return run(_parser().parse_args(list(arguments)))


def write_package(root: Path, *, note: bool = True) -> Path:
    (root / "bin").mkdir(parents=True)
    (root / "bin" / "builder").write_text("#!/bin/sh\necho builder\n", encoding="utf-8")
    (root / "bin" / "builder").chmod(0o755)
    (root / "src").mkdir()
    (root / "src" / "builder.py").write_text("VALUE = 1\n", encoding="utf-8")
    (root / "LICENSE").write_text("test license\n", encoding="utf-8")
    if note:
        (root / "release").mkdir()
        (root / "release" / "release-note.md").write_text("# Builder\n", encoding="utf-8")
    return root


def tag_package(
    repository: Path,
    package: Path,
    tag: str,
    message: str,
    *,
    annotated: bool = True,
    cacheinfo: tuple[str, ...] = (),
) -> str:
    """Commit `package` as the whole tree of a release-only commit off HEAD and tag it."""
    index = package.parent / f"{package.name}.index"
    env = {**os.environ, "GIT_INDEX_FILE": str(index)}

    def git(*arguments: str) -> str:
        return subprocess.run(
            ["git", "--git-dir", str(repository / ".git"), "--work-tree", str(package), *arguments],
            cwd=package, env=env, check=True, capture_output=True, text=True,
        ).stdout.strip()

    git("add", "-A")
    for entry in cacheinfo:
        git("update-index", "--add", "--cacheinfo", entry)
    commit = git("commit-tree", git("write-tree"), "-p", "HEAD", "-m", f"release {tag}")
    git("tag", *(["-a", "-m", message] if annotated else []), tag, commit)
    return commit


class ProductLineTests(unittest.TestCase):
    def setUp(self) -> None:
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        self.fixture = ReleaseFixture(self.root)
        self.repository = str(self.fixture.repository)
        self.store_root = self.root / "store"

    def tag(self, name: str, *, cut: str = CUT, **options) -> str:
        package = write_package(self.root / name, note=options.pop("note", True))
        for edit in options.pop("edits", ()):
            edit(package)
        message = options.pop("message", f"{LINE} {cut}\n")
        return tag_package(self.fixture.repository, package, f"{LINE}/{cut}", message, **options)

    def test_install_verify_list_resolve_and_reinstall(self) -> None:
        method = Store(self.store_root).install(self.repository, "v1.0.0-rc.1")
        registry_before = (self.store_root / "registry.json").read_bytes()
        releases_before = sorted(p.relative_to(self.store_root).as_posix() for p in (self.store_root / "releases").rglob("*"))
        head = run_git(self.fixture.repository, "rev-parse", "HEAD")
        commit = self.tag("package", message=(
            f"{LINE} {CUT}\n\nFrozen-Source-Commit: {head}\nFrozen-Source-Path: builder\n"
        ))
        ancestor = subprocess.run(["git", "merge-base", "--is-ancestor", commit, "HEAD"], cwd=self.fixture.repository)
        self.assertEqual(ancestor.returncode, 1)

        result, code = cli("--store", str(self.store_root), "install", f"{LINE}/{CUT}", "--repository", self.repository)
        self.assertEqual((code, result["status"], result["uri"], result["line"]), (0, "installed", ADDRESS, LINE))
        release = result["release"]
        self.assertEqual((release["namespace"], release["cut"], release["commit"]), (LINE, CUT, commit))
        self.assertEqual(release["frozen_source"], {"commit": head, "path": "builder"})
        self.assertEqual(result["members"]["member_count"], 4)
        digest = result["manifest_sha256"]
        installed = self.store_root / "lines" / LINE / "releases" / CUT
        self.assertEqual(Path(result["path"]), installed)
        self.assertEqual(stat.S_IMODE((installed / "bin" / "builder").stat().st_mode), 0o555)
        self.assertEqual(stat.S_IMODE((installed / "LICENSE").stat().st_mode), 0o444)
        line_registry = (self.store_root / "lines" / LINE / "registry.json").read_bytes()

        again, code = cli("--store", str(self.store_root), "install", f"{LINE}/{CUT}", "--repository", self.repository, "--manifest-sha256", digest)
        self.assertEqual((code, again["status"], again["manifest_sha256"]), (0, "already_installed", digest))
        self.assertEqual((self.store_root / "lines" / LINE / "registry.json").read_bytes(), line_registry)
        derived, code = cli("manifest", f"{LINE}/{CUT}", "--repository", self.repository)
        self.assertEqual(derived["manifest_sha256"], digest)
        report, code = cli("--store", str(self.store_root), "verify", f"{LINE}/{CUT}", "--manifest-sha256", digest)
        self.assertEqual((code, report["valid"]), (0, True))
        report, code = cli("--store", str(self.store_root), "verify", f"{LINE}/{CUT}", "--manifest-sha256", "0" * 64)
        self.assertEqual((code, report["failures"]), (1, ["--manifest-sha256 manifest digest does not match installed manifest"]))
        listing, code = cli("--store", str(self.store_root), "list", LINE)
        self.assertEqual([item["uri"] for item in listing["releases"]], [ADDRESS])
        resolved, code = cli("--store", str(self.store_root), "resolve", ADDRESS + "bin/builder")
        self.assertEqual(Path(resolved["path"]), installed / "bin" / "builder")

        self.assertEqual((self.store_root / "registry.json").read_bytes(), registry_before)
        self.assertEqual(sorted(p.relative_to(self.store_root).as_posix() for p in (self.store_root / "releases").rglob("*")), releases_before)
        self.assertEqual(cli("--store", str(self.store_root), "list")[0]["releases"][0]["uri"], method.uri)
        with self.assertRaises(StdoError):  # composition's method Store never resolves a line address
            Store(self.store_root).resolve(ADDRESS + "LICENSE")

        (installed / "bin" / "builder").chmod(0o444)
        report = Store(self.store_root, line=LINE).verify(CUT)
        self.assertIn("changed product member mode: bin/builder", report["failures"])

    def test_pinned_install_into_a_fresh_store(self) -> None:
        self.tag("package")
        derived, _code = cli("manifest", f"{LINE}/{CUT}", "--repository", self.repository)
        result, code = cli("--store", str(self.store_root), "install", f"{LINE}/{CUT}", "--repository", self.repository, "--manifest-sha256", derived["manifest_sha256"])
        self.assertEqual((code, result["status"]), (0, "installed"))
        self.assertFalse((self.store_root / "registry.json").exists())
        self.assertFalse((self.store_root / "releases").exists())

    def test_method_arguments_keep_their_meaning(self) -> None:
        self.assertEqual(split_cut_argument("refs/tags/v1.0.0-rc.1"), (None, "v1.0.0-rc.1"))
        result, code = cli("--store", str(self.store_root), "install", "refs/tags/v1.0.0-rc.1", "--repository", self.repository)
        self.assertEqual((code, result["uri"]), (0, "stdo://releases/v1.0.0-rc.1/"))

    def assertRefused(self, pattern: str, argument: str = f"{LINE}/{CUT}", **options) -> None:
        with self.assertRaisesRegex(StdoError, pattern):
            cli("--store", str(self.store_root), "install", argument, "--repository", self.repository, *options.get("extra", ()))
        self.assertFalse((self.store_root / "lines" / LINE / "releases" / CUT).exists())

    def test_refuses_malformed_namespaces_and_cuts(self) -> None:
        for argument in ("stdo.builder/v0.1.0-rc.1", "Stdo_builder/v0.1.0-rc.1", "a/b/v0.1.0-rc.1", f"{LINE}/0.1.0", f"{LINE}/refs/tags/{CUT}"):
            with self.assertRaises(StdoError, msg=argument):
                split_cut_argument(argument)
        with self.assertRaises(StdoError):
            Store(self.store_root, line="stdo.builder")

    def test_refuses_a_missing_required_member(self) -> None:
        self.tag("package", note=False)
        self.assertRefused("missing required members: release/release-note.md")

    def test_refuses_a_symlink_member(self) -> None:
        self.tag("package", edits=[lambda p: (p / "link").symlink_to("LICENSE")])
        self.assertRefused("link is not a regular file")

    def test_refuses_a_submodule_member(self) -> None:
        head = run_git(self.fixture.repository, "rev-parse", "HEAD")
        self.tag("package", cacheinfo=(f"160000,{head},vendor",))
        self.assertRefused("vendor is not a regular file")

    def test_refuses_a_root_manifest_member(self) -> None:
        self.tag("package", edits=[lambda p: (p / "manifest.json").write_text("{}\n")])
        self.assertRefused("reserves manifest.json")

    def test_refuses_a_lightweight_tag(self) -> None:
        self.tag("package", annotated=False)
        self.assertRefused("must be an annotated tag")

    def test_refuses_a_tag_object_under_another_name(self) -> None:
        self.tag("package")
        tag_object = run_git(self.fixture.repository, "rev-parse", f"{LINE}/{CUT}")
        run_git(self.fixture.repository, "update-ref", f"refs/tags/{LINE}/v0.1.0-rc.2", tag_object)
        with self.assertRaisesRegex(StdoError, "exact tag name"):
            Store(self.store_root, line=LINE).install(self.repository, "v0.1.0-rc.2")

    def test_refuses_a_duplicate_frozen_source_line(self) -> None:
        self.tag("package", message=f"{LINE} {CUT}\n\nFrozen-Source-Path: a\nFrozen-Source-Path: b\n")
        self.assertRefused("Frozen-Source-Path")

    def test_refuses_a_digest_that_does_not_match(self) -> None:
        self.tag("package")
        self.assertRefused("manifest digest differs", extra=("--manifest-sha256", "0" * 64))
        self.assertEqual(Store(self.store_root, line=LINE).list_releases(), [])


if __name__ == "__main__":
    unittest.main()

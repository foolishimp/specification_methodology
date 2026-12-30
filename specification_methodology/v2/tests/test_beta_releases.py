"""Exact beta identities in the same store as released Methods."""
from pathlib import Path
import tempfile
import unittest

from stdo_toolchain.errors import StdoError
from stdo_toolchain.git_source import (
    GitSnapshot, cut_coordinates, is_stable_cut, normalize_cut, resolve_channel,
)
from test_toolchain import run_git
from test_v3_package import PackageFixture


class BetaTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.fixture = PackageFixture(Path(tmp.name))
        self.repo = str(self.fixture.repository)
        self.cut = "v3.0.2-beta.4"
        self.ref = "specification_methodology/" + self.cut

    def test_exact_qualified_annotation(self):
        self.fixture.tag(self.cut)
        self.fixture.tag("v3.0.2-beta.5")
        with GitSnapshot(self.repo, self.cut) as snapshot:
            self.assertEqual(snapshot.ref, "refs/tags/" + self.ref)
            self.assertEqual(snapshot.cut, self.cut)
        self.assertFalse(is_stable_cut(self.cut))
        self.assertEqual(cut_coordinates(self.cut), ("3.0.2-beta.4", None))
        self.assertEqual(resolve_channel(self.repo, self.cut[1:]).cut, self.cut)
        with self.assertRaises(StdoError):
            resolve_channel(self.repo, "3.0.2")

    def test_reject_lightweight_and_bare_alias(self):
        run_git(self.fixture.repository, "tag", self.ref)
        with self.assertRaises(StdoError):
            resolve_channel(self.repo, self.cut[1:])
        run_git(self.fixture.repository, "tag", "-d", self.ref)
        self.fixture.tag(self.cut)
        run_git(self.fixture.repository, "update-ref", "refs/tags/" + self.cut,
                run_git(self.fixture.repository, "rev-parse", self.ref))
        with self.assertRaises(StdoError):
            resolve_channel(self.repo, self.cut[1:])

    def test_reject_ambiguous_or_unversioned_betas(self):
        for bad in ("v4-beta.4", "v4.0.0-beta", "v4.0.0-beta.0", "v4.0.0-beta.04",
                    "v04.0.0-beta.4", "v4.0.0-beta.4.1", "v4.0.0-beta.latest"):
            with self.subTest(cut=bad), self.assertRaises(StdoError):
                normalize_cut(bad)
        self.fixture.tag(self.cut)
        self.fixture.tag(self.cut + "-rc.1")
        with self.assertRaises(StdoError):
            resolve_channel(self.repo, self.cut[1:])

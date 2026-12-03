"""Run LinkFormsByPlace against a source and print its grid as Markdown. usage: grid.py SRC OUT.md"""
import sys
import unittest
from pathlib import Path

SRC, OUT = sys.argv[1], Path(sys.argv[2])
T = "/Users/jim/src/apps/specification_methodology-3.3/specification_methodology/v2/tests"
sys.path[:0] = [SRC, T]
import test_reference_binding as tests  # noqa: E402

suite = unittest.defaultTestLoader.loadTestsFromTestCase(tests.LinkFormsByPlace)
result = unittest.TextTestRunner(stream=sys.stderr, verbosity=0).run(suite)
cls = tests.LinkFormsByPlace
places = [*cls.CONTAINERS, *cls.HIDING, *cls.TEXT]
lines = ["| Place | " + " | ".join(cls.FORMS) + " |", "|---|" + "---|" * len(cls.FORMS)]
for place in places:
    lines.append(f"| {place} | " + " | ".join(cls.grid.get((place, form), "not run") for form in cls.FORMS) + " |")
OUT.write_text("\n".join(lines) + "\n")
print("passed" if result.wasSuccessful() else f"failed: {len(result.failures)} failures, {len(result.errors)} errors")

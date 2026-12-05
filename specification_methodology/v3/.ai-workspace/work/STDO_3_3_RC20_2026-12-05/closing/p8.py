"""rc.20's message at text written as a link in a heading's words while the page is there."""
import tempfile
from pathlib import Path
import test_reference_scope as t
from stdo_toolchain.reference_binding import check_references
with tempfile.TemporaryDirectory() as temporary:
    b = t.Bench(Path(temporary))
    b.page("my pond.md", "# My pond\n\nStill.\n")
    page = b.page("h.md", "# H\n\n## See [p](my pond.md)\n\nText.\n")
    b.names()
    print(t.advice_at(check_references(b.definition), page, 3))

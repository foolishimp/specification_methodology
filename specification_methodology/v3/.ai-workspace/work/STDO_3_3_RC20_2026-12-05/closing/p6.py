"""rc.20 messages outside a heading's words: text written as a link to a moved page, and a plain form whose standard moved."""
import tempfile
from pathlib import Path
import test_reference_scope as t
from stdo_toolchain.reference_binding import check_references
with tempfile.TemporaryDirectory() as temporary:
    b = t.Bench(Path(temporary))
    b.page("my pond.md", "# My pond\n\nStill.\n")
    page = b.page("h.md", "# H\n\nSee [p](my pond.md) here.\n")
    b.names()
    b.move(f"{t.REQ}/my pond.md", f"{t.REQ}/ponds2.md")
    print("textlink:", t.advice_at(check_references(b.definition), page, 3))
with tempfile.TemporaryDirectory() as temporary:
    b = t.Bench(Path(temporary))
    t.method_source(b)
    page = b.page("h.md", "# H\n\nUnder GLOSSARY, Defined terms here.\n")
    b.names()
    b.move("build_tenants/main/payload/standards/GLOSSARY.md", "build_tenants/main/payload/standards/LEXICON.md")
    print("plain:", t.advice_at(check_references(b.definition), page, 3))

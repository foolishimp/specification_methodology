"""The check's message at a plain form in a heading's words after its standard moves (row 42's case)."""
import tempfile
from pathlib import Path
import test_reference_scope as t
from stdo_toolchain.reference_binding import check_references
from stdo_toolchain.retarget import render
with tempfile.TemporaryDirectory() as temporary:
    b = t.Bench(Path(temporary))
    t.method_source(b)
    page = b.page("h.md", "# H\n\n## Under GLOSSARY, Defined terms\n\nText.\n")
    b.names()
    glossary = "build_tenants/main/payload/standards/GLOSSARY.md"
    b.move(glossary, "build_tenants/main/payload/standards/LEXICON.md")
    report = check_references(b.definition)
    print(t.advice_at(report, page, 3))
    print(render(b.retarget(glossary, "build_tenants/main/payload/standards/LEXICON.md")))

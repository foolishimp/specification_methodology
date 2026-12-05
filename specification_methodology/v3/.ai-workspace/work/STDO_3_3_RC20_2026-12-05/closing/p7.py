"""Closing read: a link to a gone standard of the method's own tree, outside and inside a heading's words; and a
plain form and an id in a heading's words whose target is gone."""
import tempfile
from pathlib import Path
import test_reference_scope as t
from stdo_toolchain.reference_binding import check_references
from stdo_toolchain.retarget import render
G = "build_tenants/main/payload/standards"
with tempfile.TemporaryDirectory() as temporary:
    b = t.Bench(Path(temporary))
    t.method_source(b)
    page = b.page("h.md", "# H\n\nSee [g](../../" + G + "/GLOSSARY.md#defined-terms) here.\n\n## See [g](../../" + G + "/GLOSSARY.md#defined-terms)\n\nText.\n")
    b.names()
    b.move(f"{G}/GLOSSARY.md", f"{G}/LEXICON.md")
    r = check_references(b.definition)
    for line in (3, 5):
        print(line, t.advice_at(r, page, line))
    print(render(b.retarget(f"{G}/GLOSSARY.md", f"{G}/LEXICON.md")))

"""Item 2, one-off: for every Markdown page under the payload's standards/, the reader's headings and, for each, the
reader's anchor against the anchor set the check itself holds for the page (`_Targets.anchors`) and against
`_anchor_slug`. Also lists any file under standards/ that is Markdown by another suffix."""
import importlib.util
from pathlib import Path
from stdo_toolchain import reference_binding as rb
SOURCE = Path("../v3/build_tenants/common").resolve()
spec = importlib.util.spec_from_file_location("read_basis", SOURCE / "plugins/spec/scripts/read_basis.py")
reader = importlib.util.module_from_spec(spec); spec.loader.exec_module(reader)
pages = sorted((SOURCE / "standards").rglob("*.md"))
other = sorted(p for p in (SOURCE / "standards").rglob("*") if p.is_file() and p.suffix.lower() in (".markdown", ".MD".lower()) and p.suffix != ".md")
headings = slug_diff = set_missing = 0
for page in pages:
    text = page.read_text(encoding="utf-8")
    found = reader.headings(text)
    checks = list(rb._headings(text.split("\n")))
    assert [(i + 1, t) for i, _, t in found] == checks, page
    held = rb._Targets().anchors(page)
    for _, _, title in found:
        headings += 1
        a = reader.anchor(title)
        slug_diff += a != rb._anchor_slug(title)
        set_missing += a not in held
print(f"pages {len(pages)}, headings {headings}, reader anchor != _anchor_slug: {slug_diff}, reader anchor not in the check's anchor set: {set_missing}, other Markdown suffixes under standards/: {len(other)}")

"""Closing read: a page created after the names record was written, cited, then moved by hand; the check's
message names `retarget` "where the page was moved since the names record was written"; that command run as written."""
import tempfile
from pathlib import Path
import test_reference_scope as t
from stdo_toolchain.reference_binding import check_references
from stdo_toolchain.retarget import render
with tempfile.TemporaryDirectory() as temporary:
    b = t.Bench(Path(temporary))
    page = b.page("h.md", "# H\n\nText.\n")
    b.names()
    b.page("my page.md", "# My page\n\nStill.\n")
    (b.root / "specification/requirements/h.md").write_text("# H\n\nSee [a](my page.md) and [b](my%20page.md) here.\n")
    b.move("specification/requirements/my page.md", "specification/requirements/page2.md")
    r = check_references(b.definition)
    for x in r["breaches"]:
        print(x["path"], x["line"], x["kind"], x.get("instead", "")[:330])
    print(render(b.retarget("specification/requirements/my page.md", "specification/requirements/page2.md")))
    print((b.root / "specification/requirements/h.md").read_text())
    r = check_references(b.definition)
    print("after:", r.get("valid"), r.get("breach_count"), [(x["path"], x["line"], x.get("instead", "")[:120]) for x in r["breaches"]], r.get("invalid"))

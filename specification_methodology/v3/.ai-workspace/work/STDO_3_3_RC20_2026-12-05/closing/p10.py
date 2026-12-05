"""Closing read: text written as a link outside a heading's words, its page moved by hand: the message, the
command it names run as written, and the check after."""
import tempfile
from pathlib import Path
import test_reference_scope as t
from stdo_toolchain.reference_binding import check_references
from stdo_toolchain.retarget import render
with tempfile.TemporaryDirectory() as temporary:
    b = t.Bench(Path(temporary))
    b.page("my pond.md", "# My pond\n\n## Fish\n\nStill.\n")
    page = b.page("h.md", "# H\n\nSee [p](my pond.md) and [q](my pond.md#fish) here.\n")
    b.names()
    b.move("specification/requirements/my pond.md", "specification/requirements/ponds2.md")
    r = check_references(b.definition)
    print("messages:", len(r["breaches"]))
    print(render(b.retarget("specification/requirements/my pond.md", "specification/requirements/ponds2.md")))
    print((b.root / "specification/requirements/h.md").read_text())
    r = check_references(b.definition)
    print("after:", r.get("valid"), r.get("breach_count"), [(x["path"], x["line"], x["kind"], x.get("instead", "")[:200]) for x in r["breaches"]], r.get("invalid"))

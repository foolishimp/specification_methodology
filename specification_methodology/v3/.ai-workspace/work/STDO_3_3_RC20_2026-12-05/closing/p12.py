"""Closing read: the heading's remedy at a setext heading (words underlined with ---), whose words hold a bare path;
the page moved by hand; the alias written on the line after the underline, then the path corrected."""
import tempfile
from pathlib import Path
import test_reference_scope as t
from stdo_toolchain.reference_binding import check_references
with tempfile.TemporaryDirectory() as temporary:
    b = t.Bench(Path(temporary))
    b.page("policy.md", "# Policy\n\nRules.\n")
    page = b.page("h.md", "# H\n\nNotes on policy.md\n------------------\n\nText.\n")
    b.page("c.md", "# C\n\nSee [h](h.md#notes-on-policymd).\n")
    b.names()
    b.move("specification/requirements/policy.md", "specification/requirements/governance.md")
    r = check_references(b.definition)
    print("message:", t.advice_at(r, page, 3))
    hp = b.root / "specification/requirements/h.md"
    hp.write_text(hp.read_text().replace("------------------\n", "------------------\n<a id=\"notes-on-policymd\"></a>\n").replace("Notes on policy.md", "Notes on governance.md"))
    r = check_references(b.definition)
    print("after:", r.get("valid"), r.get("breach_count"), [(x["path"], x["line"], x.get("instead", "")[:140]) for x in r["breaches"]], r.get("invalid"))

"""Closing read: the heading's remedy where the correction leaves the heading's words as they are (the cited
heading renamed on another page), applied as written: the alias of the citing heading written after it, then the
alias in the cited page. Does the citing page then hold its anchor twice, and what does the check say?"""
import tempfile
from pathlib import Path
import test_reference_scope as t
from stdo_toolchain.reference_binding import check_references
with tempfile.TemporaryDirectory() as temporary:
    b = t.Bench(Path(temporary))
    b.page("handbook.md", "# Handbook\n\n## Policy rules\n\nText.\n")
    notes = b.page("notes.md", "# Notes\n\n## On handbook.md#policy-rules\n\nText.\n")
    b.page("c.md", "# C\n\nSee [n](notes.md#on-handbookmdpolicy-rules).\n")
    b.names()
    hb = b.root / "specification/requirements/handbook.md"
    hb.write_text(hb.read_text().replace("## Policy rules", "## Policy"))
    r = check_references(b.definition)
    advice = t.advice_at(r, notes, 3)
    print("message:", advice)
    # apply as written: the alias after the citing heading, then the alias in the cited page
    nb = b.root / "specification/requirements/notes.md"
    nb.write_text(nb.read_text().replace("## On handbook.md#policy-rules\n", "## On handbook.md#policy-rules\n<a id=\"on-handbookmdpolicy-rules\"></a>\n"))
    hb.write_text(hb.read_text().replace("## Policy\n", "## Policy\n<a id=\"policy-rules\"></a>\n"))
    r = check_references(b.definition)
    print("after:", r.get("valid"), r.get("breach_count"), [(x["path"], x["line"], x["kind"], x.get("instead", "")[:160]) for x in r["breaches"]], r.get("invalid"))

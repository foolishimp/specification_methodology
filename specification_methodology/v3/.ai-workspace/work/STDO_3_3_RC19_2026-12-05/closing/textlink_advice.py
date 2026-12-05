"""The check's message at text written as a link, a bare path and a path in angle brackets in a heading's words."""
import tempfile
from pathlib import Path
import test_reference_scope as t
from stdo_toolchain.reference_binding import check_references
with tempfile.TemporaryDirectory() as temporary:
    b = t.Bench(Path(temporary))
    b.page("my pond.md", "# My pond\n\nStill.\n")
    page = b.page("h.md", "# H\n\n## Notes on water.md\n\nText.\n\n## See <water.md>\n\nText.\n\n## See [p](my pond.md)\n\nText.\n")
    b.names()
    b.move(f"{t.REQ}/water.md", f"{t.REQ}/ponds.md")
    b.move(f"{t.REQ}/my pond.md", f"{t.REQ}/ponds2.md")
    report = check_references(b.definition)
    for line in (3, 7, 11):
        print(line, t.advice_at(report, page, line))
        print()
    import stdo_toolchain.reference_binding as rb
    record = rb.names_path(b.definition).name
    for item in report["breaches"]:
        if item["path"] == record:
            print("RECORD", item["text"], "::", item["instead"])
            print()

"""Bytes of PRODUCT_DEFINITION's Reference check and the forms its code spans quote that the check reports.

usage (under v2run.sh): count_forms.py <PRODUCT_DEFINITION.md> <standards dir> [<bounded heading words>]

The section runs from its `### Reference check` line to the next heading of level 2 or 3. Each code span
of it is written as prose on its own paragraph of an adopted page of a fresh Product whose basis lists
every member of <standards dir> (each with its real headings); a span that opens with `#` or holds `.md#`
is written as a link's destination. The page, specification/requirements/forms.md, also holds the
headings Intake and Notes, twice, and a PRODUCT.md beside it the heading Product Terms. A span is a
quoted reported form when the check reports a breach or a note on its paragraph. With a third argument,
the spans under the level-4 heading of those words are counted apart, as the bounded part."""
import re
import sys
import tempfile
from pathlib import Path

from stdo_toolchain.reference_binding import check_references, record_names
from test_reference_binding import lawful_templates, new_project, write

page, standards = Path(sys.argv[1]), Path(sys.argv[2])
bounded = sys.argv[3] if len(sys.argv) > 3 else None
text = page.read_text(encoding="utf-8")
lines = text.splitlines(keepends=True)
start = next(i for i, line in enumerate(lines) if line.rstrip("\n") == "### Reference check")
end = next((i for i in range(start + 1, len(lines)) if re.match(r"#{2,3} ", lines[i])), len(lines))
section = "".join(lines[start:end])
print("section bytes", len(section.encode("utf-8")), "lines", end - start)


def spans(part: str) -> list[str]:
    """Code spans by CommonMark's rule: a run of backticks closes at the next run of the same length."""
    found, at = [], 0
    while True:
        opening = re.compile(r"(?<!`)(`+)(?!`)").search(part, at)
        if not opening:
            return found
        run = opening[1]
        closing = re.compile(r"(?<!`)" + run + r"(?!`)").search(part, opening.end())
        if not closing:
            at = opening.end()
            continue
        content = part[opening.end(): closing.start()].replace("\n", " ")
        if content.startswith(" ") and content.endswith(" ") and content.strip():
            content = content[1:-1]
        found.append(content)
        at = closing.end()


inside = []
if bounded:
    heading = f"#### {bounded}\n"
    if heading in section:
        head, _, tail = section.partition(heading)
        nxt = re.search(r"^#{2,4} ", tail, re.M)
        inside = spans(tail[: nxt.start()] if nxt else tail)
        rest = head + (tail[nxt.start():] if nxt else "")
    else:
        rest = section
else:
    rest = section
outside = spans(rest)
members = {path.name: path.read_bytes() for path in sorted(standards.glob("*.md")) if re.fullmatch(r"[A-Z][A-Z0-9_]+\.md", path.name)}


def judged(items: list[str]) -> list[tuple[str, list[str]]]:
    if not items:
        return []
    with tempfile.TemporaryDirectory() as temporary:
        project, definition, store = new_project(Path(temporary), lawful_templates(), members)
        head = "# Forms\n\n## Intake\n\nIn.\n\n## Notes\n\nOne.\n\n## Notes\n\nTwo.\n\n## Quoted\n\n"
        body, places = head, []
        for item in items:
            prose = f"See [the place]({item})." if item.startswith("#") or ".md#" in item else f"Quoted: {item}"
            places.append(body.count("\n") + 1)
            body += prose + "\n\n"
        write(project / "specification/requirements/forms.md", body)
        write(project / "specification/requirements/PRODUCT.md", "# Product page\n\n## Product Terms\n\nTerms.\n")
        record_names(definition, write=True, store=store)
        report = check_references(definition, [project / "specification/requirements/forms.md"], store=store)
        by_line: dict[int, list[str]] = {}
        for item in report["breaches"] + report.get("notes", []):
            klass = "note" if item in report.get("notes", []) else "breach"
            by_line.setdefault(item["line"], []).append(f"{klass}:{item['kind']}")
        if report["invalid"]:
            print("invalid", report["invalid"])
        return [(item, by_line.get(line, [])) for item, line in zip(items, places)]


for label, items in (("outside the bounded part", outside), ("inside the bounded part", inside)):
    results = judged(items)
    reported = [(item, kinds) for item, kinds in results if kinds]
    print(f"{label}: {len(items)} code spans, {len(reported)} quote a form the check reports")
    for item, kinds in reported:
        print(f"   {item!r}: {', '.join(kinds)}")

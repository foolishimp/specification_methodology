#!/usr/bin/env python3
"""Generate the adopter's map from the predecessor's numbered headings to the present ones.

The predecessor release's standards carried numbered headings, such as
`## 9. Evidence`, and a link to a numbered anchor, such as `#9-evidence`,
resolves to nothing in this release. This generator reads the headings of
every standard of the predecessor from its release tag in this repository,
and for each numbered heading, and each heading the reference-binding work's
RETITLES.json gives new words, writes one row: the member, the earlier
heading and anchor, and the present heading and anchor of the same section.
A numbered heading's present words are its words without the number, unless
RETITLES.json gives others. The frame pages are not mapped: this release
generates each as a declaration, which copies no section. Each present anchor must be a heading anchor of
the present page, found by the source tree's link rule (`check_links.py`);
the generator refuses otherwise, and where two earlier headings of one page
would map to one present heading.

Usage:
  generate_heading_map.py           write plugins/spec/references/HEADING_MAP.md
  generate_heading_map.py --check   exit 1 if the page differs from what it would write
"""
from __future__ import annotations

import html
import json
import re
import subprocess
import sys
import textwrap
from pathlib import Path

HERE = Path(__file__).resolve().parent
V3 = HERE.parents[2]
REPOSITORY = V3.parent.parent
sys.path.insert(0, str(HERE.parent / 'frame-tools'))
import check_links  # noqa: E402
import generate_frames as gf  # noqa: E402

# The predecessor the release note names, and where its standards stood in that tree.
PREDECESSOR = 'specification_methodology/v3.1.0-rc.3'
PREDECESSOR_STANDARDS = 'specification_methodology/v3/standards'
PRESENT_STANDARDS = V3 / 'build_tenants/common/standards'
RETITLES = V3 / '.ai-workspace/work/T009_REFERENCE_BINDING_2026-12-01/RETITLES.json'
OUTPUT = V3 / 'build_tenants/common/plugins/spec/references/HEADING_MAP.md'
# The frame pages, which this release generates as declarations with no copied section.
GENERATED = 'frames/'
NUMBER = re.compile(r'^(?:\d+(?:\.\d+)+[A-Z]?[.)]?|\d+[A-Z]?[.)]|\d+)\s+(.*)$')
FENCE = re.compile(r'^ {0,3}(`{3,}|~{3,})')
HEADING = re.compile(r'^(#{1,6})[ \t]+(.+?)[ \t]*#*[ \t]*$')


class Refusal(Exception):
    pass


def git(*arguments: str) -> str:
    completed = subprocess.run(['git', '-C', str(REPOSITORY), *arguments], capture_output=True, text=True, check=False)
    if completed.returncode:
        raise Refusal(f'git {" ".join(arguments)}: {completed.stderr.strip()}')
    return completed.stdout


def headings(text: str) -> list[tuple[str, str]]:
    """(title, anchor) of each heading outside fenced blocks, by the link check's rule."""
    found, counts, fence = [], {}, None
    for line in text.splitlines():
        match = FENCE.match(line)
        if match:
            mark = match[1][0]
            fence = mark if fence is None else (None if fence == mark else fence)
            continue
        heading = HEADING.match(line) if fence is None else None
        if heading:
            title = heading[2]
            base = gf.slug(check_links.HEADING_LINK.sub(r'\1', html.unescape(title)))
            n = counts.get(base, 0)
            counts[base] = n + 1
            found.append((title, base if n == 0 else f'{base}-{n}'))
    return found


def rows() -> list[tuple[str, str, str, str, str]]:
    retitles = json.loads(RETITLES.read_text(encoding='utf-8'))
    names = [name for name in git('ls-tree', '-r', '--name-only', PREDECESSOR, '--', PREDECESSOR_STANDARDS).splitlines()
             if name.endswith('.md')]
    found = []
    for name in sorted(names):
        relative = name[len(PREDECESSOR_STANDARDS) + 1:]
        if relative.startswith(GENERATED):
            continue
        given = retitles.get('standards/' + relative, {})
        earlier = [(title, anchor) for title, anchor in headings(git('show', f'{PREDECESSOR}:{name}'))
                   if NUMBER.match(title) or title in given]
        if not earlier:
            continue
        present_page = PRESENT_STANDARDS / relative
        if not present_page.is_file():
            raise Refusal(f'{relative}: the predecessor numbers its headings and the page is gone')
        present = headings(present_page.read_text(encoding='utf-8'))
        by_words: dict[str, list[tuple[str, str]]] = {}
        for title, anchor in present:
            by_words.setdefault(title, []).append((title, anchor))
        used: dict[str, int] = {}
        member = relative[:-len('.md')]
        for title, anchor in earlier:
            words = given.get(title) or NUMBER.match(title)[1]
            candidates = by_words.get(words, [])
            index = used.get(words, 0)
            if index >= len(candidates):
                raise Refusal(f'{relative}: {title!r} maps to {words!r}, which the present page '
                              + ('holds fewer times' if candidates else 'does not hold'))
            used[words] = index + 1
            found.append((member, title, anchor, *candidates[index]))
    seen: dict[tuple[str, str], str] = {}
    for member, title, _, _, anchor in found:
        if (member, anchor) in seen:
            raise Refusal(f'{member}: {seen[member, anchor]!r} and {title!r} map to one present heading, {anchor}')
        seen[member, anchor] = title
    return found


def cell(value: str) -> str:
    return value.replace('|', '\\|')


def page() -> str:
    table = '\n'.join(
        f'| {member} | {cell(title)} | `{anchor}` | {cell(present)} | `{present_anchor}` |'
        for member, title, anchor, present, present_anchor in rows()
    )
    paragraphs = [
        'Generated by the heading-map generator, `generate_heading_map.py`, among the common build '
        "tools of the method's source project; do not edit it by hand. The generator reads the headings "
        'of the standards of the predecessor release from the tag the generator names, and the retitles '
        'that the reference-binding work recorded in `RETITLES.json`. Its `--check` mode refuses a page '
        'that differs from what it would write.',
        "The predecessor's headings carried numbers, and a link to a numbered anchor, such as "
        '`#9-evidence`, resolves to nothing in this release. Each row gives a numbered heading of the '
        'predecessor and its anchor, and the heading and anchor that hold the same section now. The '
        'frame pages have no rows: this release generates each as a declaration, which copies no '
        "section. A Product cites a standard in plain words, the member's name and the present heading, "
        'such as SPEC_METHOD, Evidence of claims. The reference check names this page in its messages '
        'where the basis ships it.',
    ]
    prose = '\n\n'.join(textwrap.fill(paragraph, 76, break_long_words=False, break_on_hyphens=False)
                         for paragraph in paragraphs)
    return f'''# Earlier Headings Of The Standards

{prose}

| Member | Earlier heading | Earlier anchor | Present heading | Present anchor |
|---|---|---|---|---|
{table}
'''


def main(argv: list[str]) -> int:
    try:
        text = page()
    except Refusal as refusal:
        print(f'refusal: {refusal}', file=sys.stderr)
        return 2
    if argv[1:] == ['--check']:
        current = OUTPUT.read_text(encoding='utf-8') if OUTPUT.is_file() else None
        if current != text:
            print(f'stale: {OUTPUT.relative_to(V3)} differs from what the generator writes', file=sys.stderr)
            return 1
        print(f'ok: {OUTPUT.relative_to(V3)} is current, {text.count(chr(10) + "| ") - 1} rows')
        return 0
    if argv[1:]:
        print(__doc__, file=sys.stderr)
        return 2
    OUTPUT.write_text(text, encoding='utf-8')
    print(f'{OUTPUT.relative_to(V3)} {len(text.encode())} bytes')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))

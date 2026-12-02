#!/usr/bin/env python3
"""Generate the adopter's map from the predecessor's numbered headings to the present ones.

The predecessor release's pages carried numbered headings, such as
`## 9. Evidence`, at every level, and a link to a numbered anchor, such as
`#9-evidence`, resolves to nothing in this release. This generator reads the
headings of every page of the predecessor's payload, its standards, its frame
pages and its plugin, from its release tag in this repository, and for each
numbered heading, and each heading the reference-binding work's RETITLES.json
gives new words, writes one row: the page, the earlier heading and anchor,
and the page, heading and anchor that hold the same section now.
A numbered heading's present words are its words without the number, unless
RETITLES.json gives others, and it stays on its page. A frame page of the
predecessor held copies of its members' sections; this release generates
each frame as a declaration that copies no section, so a frame's numbered
heading maps to the member's heading whose earlier words it copied, which
must be exactly one. Each present anchor must be a heading anchor of the
present page, found by the source tree's link rule (`check_links.py`); the
generator refuses otherwise, and where two earlier headings of one page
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
PREDECESSOR_PAYLOAD = 'specification_methodology/v3'
PRESENT_STANDARDS = V3 / 'build_tenants/common/standards'
PRESENT_PAYLOAD = V3 / 'build_tenants/common'
# The predecessor's payload pages outside its standards whose headings a Product may cite.
PREDECESSOR_PLUGIN = 'specification_methodology/v3/plugins'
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


def same_page_rows(name: str, page: str, present_page: Path, given: dict[str, str]) -> list[tuple[str, ...]]:
    """The rows of a predecessor page whose numbered headings stay on its present page."""
    earlier = [(title, anchor) for title, anchor in headings(git('show', f'{PREDECESSOR}:{name}'))
               if NUMBER.match(title) or title in given]
    if not earlier:
        return []
    if not present_page.is_file():
        raise Refusal(f'{page}: the predecessor numbers its headings and the page is gone')
    present = headings(present_page.read_text(encoding='utf-8'))
    by_words: dict[str, list[tuple[str, str]]] = {}
    for title, anchor in present:
        by_words.setdefault(title, []).append((title, anchor))
    used: dict[str, int] = {}
    found = []
    for title, anchor in earlier:
        words = given.get(title) or NUMBER.match(title)[1]
        candidates = by_words.get(words, [])
        index = used.get(words, 0)
        if index >= len(candidates):
            raise Refusal(f'{page}: {title!r} maps to {words!r}, which the present page '
                          + ('holds fewer times' if candidates else 'does not hold'))
        used[words] = index + 1
        found.append((page, title, anchor, page, *candidates[index]))
    return found


def rows() -> list[tuple[str, str, str, str, str, str]]:
    """(page, earlier heading, earlier anchor, present page, present heading, present anchor):
    a standard is named by its member's name, a frame page by `frames/<name>` and another
    page by its path in the payload, each without `.md`."""
    retitles = json.loads(RETITLES.read_text(encoding='utf-8'))
    names = [name for name in git('ls-tree', '-r', '--name-only', PREDECESSOR, '--', PREDECESSOR_STANDARDS).splitlines()
             if name.endswith('.md')]
    found: list[tuple[str, ...]] = []
    frames = []
    for name in sorted(names):
        relative = name[len(PREDECESSOR_STANDARDS) + 1:]
        if relative.startswith(GENERATED):
            frames.append(name)
            continue
        found += same_page_rows(name, relative[:-len('.md')], PRESENT_STANDARDS / relative,
                                retitles.get('standards/' + relative, {}))
    plugin = [name for name in git('ls-tree', '-r', '--name-only', PREDECESSOR, '--', PREDECESSOR_PLUGIN).splitlines()
              if name.endswith('.md')]
    for name in sorted(plugin):
        relative = name[len(PREDECESSOR_PAYLOAD) + 1:]
        found += same_page_rows(name, relative[:-len('.md')], PRESENT_PAYLOAD / relative, {})
    # a frame's numbered heading copied a member's: it maps where that member's row maps
    by_title: dict[str, list[tuple[str, ...]]] = {}
    for row in found:
        if '/' not in row[0]:
            by_title.setdefault(row[1], []).append(row)
    for name in frames:
        page = name[len(PREDECESSOR_STANDARDS) + 1:-len('.md')]
        for title, anchor in headings(git('show', f'{PREDECESSOR}:{name}')):
            if not NUMBER.match(title):
                continue
            copied = by_title.get(title, [])
            if len(copied) != 1:
                raise Refusal(f'{page}: {title!r} copies ' + (
                    f'{len(copied)} members\' numbered headings' if copied else 'no member\'s numbered heading'))
            found.append((page, title, anchor, *copied[0][3:]))
    seen: dict[tuple[str, str], str] = {}
    for page, title, _, present_page, _, anchor in found:
        if present_page == page and (page, anchor) in seen:
            raise Refusal(f'{page}: {seen[page, anchor]!r} and {title!r} map to one present heading, {anchor}')
        seen[page, anchor] = title
    return found


def cell(value: str) -> str:
    return value.replace('|', '\\|')


def page() -> str:
    table = '\n'.join(
        f'| {page} | {cell(title)} | `{anchor}` | {present_page} | {cell(present)} | `{present_anchor}` |'
        for page, title, anchor, present_page, present, present_anchor in rows()
    )
    paragraphs = [
        'Generated by the heading-map generator, `generate_heading_map.py`, among the common build '
        "tools of the method's source project; do not edit it by hand. The generator reads the headings "
        'of the standards of the predecessor release from the tag the generator names, and the retitles '
        'that the reference-binding work recorded in `RETITLES.json`. Its `--check` mode refuses a page '
        'that differs from what it would write.',
        "The predecessor's headings carried numbers, at every level of its standards, its frame pages "
        'and its plugin pages, and a link to a numbered anchor, such as `#9-evidence`, resolves to '
        'nothing in this release. Each row gives a numbered heading of the predecessor, its page and its '
        'anchor, and the page, heading and anchor that hold the same section now. A standard is named by '
        'its member\'s name, a frame page by `frames/` and its name, and another page by its path in the '
        "release, each without `.md`. A frame page of the predecessor copied its members' sections; this "
        'release generates each frame as a declaration that copies none, so the row of a frame\'s heading '
        'gives the member\'s heading that holds the section now. A number below a numbered heading, such as '
        '2.4 where the predecessor numbered only 2, names no heading, and the map has no row for it. A '
        "Product cites a standard in plain words, the member's name and the present heading, such as "
        'SPEC_METHOD, Evidence of claims. The reference check names this page in its messages where the '
        'basis ships it and its row places the citation.',
    ]
    prose = '\n\n'.join(textwrap.fill(paragraph, 76, break_long_words=False, break_on_hyphens=False)
                         for paragraph in paragraphs)
    return f'''# Earlier Headings Of The Standards

{prose}

| Page | Earlier heading | Earlier anchor | Present page | Present heading | Present anchor |
|---|---|---|---|---|---|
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

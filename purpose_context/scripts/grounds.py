#!/usr/bin/env python3
"""A rule's ground named by source member and heading, resolved to its exact text.

An authored ground is a name, never a position or a digest:

- `source`: the source member's ID in the index's closure;
- `heading`: the heading words, exactly as written and without `#` markers;
- `under` (optional): the words of an enclosing heading, when the heading
  words occur more than once in the member;
- `part` (optional): `lead`, the heading's own text before its first
  subheading;
- `item` (optional): the ID of one table row (`| ID |`) or one list item
  (`- ID:`, `3. ID:`) inside the section.

A section runs from its heading to the next heading at its level or
shallower. A line inside a fenced block or an HTML comment declares nothing:
it is never a heading, a row or a list item a ground names. Trailing blank lines are not part of a ground. Resolution returns
the extent and the SHA-256 of the ground's exact bytes; a missing or
ambiguous name refuses.

A renamed heading keeps each earlier name as an alias, an anchor element
such as `<a id="evidence"></a>` on the line directly after it. Heading words
that no heading holds name the heading whose alias is the anchor of those
words, so a ground named before a rename still resolves.
"""
from __future__ import annotations

import hashlib
import re
from typing import Any

FIELDS = {"source", "heading", "under", "part", "item"}
PARTS = {"lead"}
_FENCE = re.compile(r" {0,3}(`{3,}|~{3,})(.*)$")
_HEADING = re.compile(r" {0,3}(#{1,6})(?:[ \t]+(.*))?$")
_ALIAS_ELEMENT = re.compile(r"""<a\s+(?:id|name)\s*=\s*["']([^"']+)["']\s*>\s*</a>""", re.I)
_ALIAS_LINE = re.compile(r"""[ ]{0,3}(?:<a\s+(?:id|name)\s*=\s*["'][^"']+["']\s*>\s*</a>[ \t]*)+""", re.I)


def anchor(words: str) -> str:
    """The anchor of heading words: GitHub's rule, which the method's frame generator uses."""
    value = re.sub(r"<[^>]*>", "", words).replace("`", "").lower()
    return re.sub(r"\s", "-", re.sub(r"[^\w\-\s]", "", value))


def aliases(lines: list[str], index: int) -> list[str]:
    """The aliases written on the line directly after the heading at `index`."""
    following = lines[index + 1].rstrip("\r\n") if index + 1 < len(lines) else ""
    return _ALIAS_ELEMENT.findall(following) if _ALIAS_LINE.fullmatch(following) else []


class Refusal(ValueError):
    """A named ground is malformed, missing or ambiguous."""


def lines_of(text: str) -> list[str]:
    """Physical lines with their original endings."""
    return re.findall(r"[^\r\n]*(?:\r\n|\r|\n)|[^\r\n]+\Z", text)


def shown(lines: list[str]) -> list[bool]:
    """For each physical line, whether it lies outside every fenced block and HTML
    comment; a fence's own markers and a comment's lines are not shown."""
    found = []
    fence = None
    comment = False
    for raw in lines:
        line = raw.rstrip("\r\n")
        if fence:
            closing = _FENCE.match(line)
            if closing and closing[1][0] == fence[0] and len(closing[1]) >= len(fence) and not closing[2].strip():
                fence = None
            found.append(False)
            continue
        if comment:
            if "-->" in line:
                comment = False
            found.append(False)
            continue
        if line.lstrip(" ").startswith("<!--"):
            comment = "-->" not in line[line.find("<!--") + 4:]
            found.append(False)
            continue
        opening = _FENCE.match(line)
        if opening:
            fence = opening[1]
            found.append(False)
            continue
        found.append(True)
    return found


def headings(text: str) -> list[tuple[int, int, str]]:
    """(zero-based line, level, words) of every ATX heading outside fences and comments."""
    found = []
    lines = lines_of(text)
    for index, (raw, visible) in enumerate(zip(lines, shown(lines))):
        match = _HEADING.fullmatch(raw.rstrip("\r\n")) if visible else None
        if match:
            words = re.sub(r"(?:\A|[ \t]+)#+\Z", "", (match[2] or "").strip(" \t")).rstrip(" \t")
            found.append((index, len(match[1]), words))
    return found


def check_name(ground: Any, sources: set[str] | None = None) -> None:
    """Refuse an authored ground that is not a name: unknown fields, positions or digests."""
    if not isinstance(ground, dict) or not set(ground) <= FIELDS or not {"source", "heading"} <= set(ground):
        raise Refusal("a ground names source and heading only, with optional under, part or item: " + repr(ground))
    for field, value in ground.items():
        if not isinstance(value, str) or not value.strip() or value != value.strip():
            raise Refusal("ground " + field + " must be nonempty words: " + repr(ground))
    if "part" in ground and ground["part"] not in PARTS:
        raise Refusal("unsupported ground part: " + repr(ground))
    if "part" in ground and "item" in ground:
        raise Refusal("a ground names a lead or an item, not both: " + repr(ground))
    if sources is not None and ground["source"] not in sources:
        raise Refusal("ground names a source outside the closure: " + repr(ground))


def _enclosing(found: list[tuple[int, int, str]], position: int) -> list[str]:
    chain = []
    level = found[position][1]
    for index in range(position - 1, -1, -1):
        if found[index][1] < level:
            chain.append(found[index][2])
            level = found[index][1]
    return chain


def _item(lines: list[str], first: int, last: int, ident: str) -> tuple[int, int]:
    row = re.compile(r" {0,3}\|[ \t]*" + re.escape(ident) + r"[ \t]*\|")
    entry = re.compile(r"( *)(?:[-*+]|\d+[.)])[ \t]+(?:\[[ xX]\][ \t]+)?" + re.escape(ident) + r":")
    hits = []
    visible = shown(lines)
    for n in range(first, last):
        line = lines[n].rstrip("\r\n")
        if not visible[n]:
            continue  # a row or item inside a fenced block or a comment declares nothing
        if row.match(line):
            hits.append((n, n + 1))
            continue
        match = entry.match(line)
        if match:
            indent = len(match[1])
            end = n + 1
            while end < last:
                following = lines[end].rstrip("\r\n")
                if following.strip():
                    if len(following) - len(following.lstrip(" ")) <= indent:
                        break
                    end += 1
                    continue
                ahead = end
                while ahead < last and not lines[ahead].strip():
                    ahead += 1
                if ahead < last and len(lines[ahead]) - len(lines[ahead].lstrip(" ")) > indent:
                    end = ahead
                    continue
                break
            hits.append((n, end))
    if len(hits) != 1:
        raise Refusal(("ground item missing: " if not hits else "ground item ambiguous: ") + ident)
    return hits[0]


def resolve(text: str, ground: dict[str, str]) -> dict[str, Any]:
    """The exact extent and digest of one named ground in one member's text."""
    check_name(ground)
    lines = lines_of(text)
    found = headings(text)
    matches = [n for n, (_, _, words) in enumerate(found) if words == ground["heading"]
               and ("under" not in ground or ground["under"] in _enclosing(found, n))]
    if not matches:
        # words no heading holds name the heading that keeps them as an alias
        matches = [n for n, (index, _, _) in enumerate(found) if anchor(ground["heading"]) in aliases(lines, index)
                   and ("under" not in ground or ground["under"] in _enclosing(found, n))]
    if len(matches) != 1:
        raise Refusal(("ground heading missing: " if not matches else "ground heading ambiguous: ")
                      + ground["source"] + ", " + ground["heading"]
                      + (" under " + ground["under"] if "under" in ground else ""))
    position = matches[0]
    first, level, _ = found[position]
    if ground.get("part") == "lead":
        last = found[position + 1][0] if position + 1 < len(found) else len(lines)
    else:
        last = next((n for n, depth, _ in found[position + 1:] if depth <= level), len(lines))
    if "item" in ground:
        first, last = _item(lines, first + 1, last, ground["item"])
    while last > first + 1 and not lines[last - 1].strip():
        last -= 1
    body = "".join(lines[first:last]).encode("utf-8")
    return {"start_line": first + 1, "end_line": last, "sha256": hashlib.sha256(body).hexdigest(),
            "bytes": len(body), "text": body.decode("utf-8")}


def name_of(ground: dict[str, str]) -> str:
    """The ground's name as a reader writes it: member, heading words, then part or item."""
    words = ground["source"] + ", " + ground["heading"]
    if "under" in ground:
        words += " (under " + ground["under"] + ")"
    if ground.get("part") == "lead":
        words += ", its lead"
    if "item" in ground:
        words += ", " + ground["item"]
    return words

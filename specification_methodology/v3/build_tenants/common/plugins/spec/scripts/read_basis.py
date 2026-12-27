#!/usr/bin/env python3
"""Read named sections or one delivery frame from a manager-verified Product basis.

This projection helper owns no admission, access policy, actor or dispatch.
The caller must already be permitted to read its exact control/source routes.
"""
from __future__ import annotations

import argparse
import hashlib
import html
import json
import math
from pathlib import Path, PurePosixPath
import re
import subprocess
import sys
import unicodedata


class Refusal(ValueError):
    pass


# A renamed heading's alias: anchor elements alone on the line directly after it.
ALIAS_ELEMENT = re.compile(r"""<a\s+(?:id|name)\s*=\s*["']([^"']+)["']\s*>\s*</a>""", re.I)
ALIAS_LINE = re.compile(r"""[ ]{0,3}(?:<a\s+(?:id|name)\s*=\s*["'][^"']+["']\s*>\s*</a>[ \t]*)+""", re.I)
# An id at the opening of a paragraph or list item: anchor elements with the text after
# them on the same line, which CommonMark reads as inline HTML in a paragraph.
LEAD_ANCHORS = re.compile(r"""(?:<a\s+(?:id|name)\s*=\s*["'][^"']+["']\s*>\s*</a>[ \t]*)+[^\s<]""", re.I)
# A lone tag: one complete open or closing tag with only spaces or tabs after it, by
# CommonMark's grammar of a tag. Where no paragraph holds it, it opens an HTML block that
# runs to the next blank line, so it refuses wherever it stands.
_TAG_NAME = r"[A-Za-z][A-Za-z0-9-]*"
_ATTRIBUTE = r"""[ \t]+[A-Za-z_:][A-Za-z0-9_.:-]*(?:[ \t]*=[ \t]*(?:[^ \t"'=<>`]+|'[^']*'|"[^"]*"))?"""
LONE_TAG = re.compile(r"(?:<" + _TAG_NAME + "(?:" + _ATTRIBUTE + r")*[ \t]*/?>|</" + _TAG_NAME + r"[ \t]*>)[ \t]*")
# The HTML blocks CommonMark lets interrupt a paragraph; a `<` line of any other form that
# continues a paragraph is paragraph text, such as a wrapped code span.
INTERRUPTING_HTML = re.compile(
    r"<(?:(?:script|pre|style|textarea)(?:[\s>]|\Z)|\?|![A-Za-z]|!\[CDATA\[|/?(?:address|article|aside|base|"
    r"basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|"
    r"figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|nav|"
    r"noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul)"
    r"(?:[\s/>]|\Z))", re.I)
# A line that ends a paragraph without opening one: a thematic break or a list marker alone.
NO_PARAGRAPH = re.compile(r"(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,}|[-+*]|\d{1,9}[.)])")


def digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise Refusal("duplicate_json_key")
        result[key] = value
    return result


def decoded(data):
    return json.loads(data, object_pairs_hook=unique_object)


def call(manager, store, args, timeout):
    command = [manager] + (["--store", store] if store else []) + args
    result = subprocess.run(command, capture_output=True, text=True, timeout=timeout)
    if result.returncode:
        raise Refusal(f"manager_failed:{args[0]}:exit={result.returncode}")
    value = decoded(result.stdout)
    if not isinstance(value, dict):
        raise Refusal("manager_response_not_object")
    return value


def verified(args):
    definition = Path(args.definition).absolute()
    raw = definition.read_bytes()
    data = decoded(raw)
    basis = data["constitution"]["stdo"]["basis"]
    uri, expected = basis["uri"], basis["manifest_sha256"]
    identity = data["product"]["definition_id"]
    if not isinstance(uri, str) or not re.fullmatch(r"stdo://releases/[A-Za-z0-9._-]+/", uri):
        raise Refusal("immutable_basis_required")
    if not isinstance(expected, str) or not re.fullmatch(r"[0-9a-f]{64}", expected):
        raise Refusal("invalid_manifest_digest")
    status = call(args.stdo, args.store,
                  ["status", "--definition", str(definition), "--verify"], args.timeout)
    if (status.get("installed") is not True or status.get("valid") is not True
            or status.get("failures") != []
            or status.get("definition_id") != identity
            or Path(status.get("definition", "")).resolve() != definition.resolve()
            or status.get("basis") != uri or status.get("manifest_sha256") != expected):
        raise Refusal("basis_verification_mismatch")
    root = Path(status["path"]).resolve(strict=True)
    manifest_route = call(args.stdo, args.store, ["resolve", uri + "manifest.json"], args.timeout)
    manifest_path = Path(manifest_route.get("path", "")).resolve(strict=True)
    if manifest_route.get("uri") != uri + "manifest.json" or manifest_path != root / "manifest.json":
        raise Refusal("manifest_route_mismatch")
    manifest_raw = manifest_path.read_bytes()
    if digest(manifest_raw) != expected:
        raise Refusal("manifest_digest_mismatch")
    manifest = decoded(manifest_raw)
    if definition.read_bytes() != raw:
        raise Refusal("definition_changed")
    result = {"definition": str(definition), "definition_id": identity,
              "definition_sha256": digest(raw), "basis_uri": uri,
              "manifest_sha256": expected, "installed": True, "valid": True,
              "manager": args.stdo, "store": args.store,
              "standing": "verified source projection; no admission or semantic verdict"}
    return root, manifest, result


def physical_lines(text: str):
    """CommonMark LF/CRLF/CR lines, retaining their exact original endings."""
    return re.findall(r"[^\r\n]*(?:\r\n|\r|\n)|[^\r\n]+\Z", text)


def headings(text: str):
    """Closed ATX subset; ignore examples/comments, refuse HTML blocks that could hide a heading.

    Only column-zero ATX headings, fence and comment openers are supported.
    Unsupported placements refuse before their state can hide a boundary.
    A line whose text, after any quote or list markers, opens with `<` is read
    in three forms only:
    - anchor elements (`<a id="..."></a>`) alone on the line directly after a
      heading, which are that heading's alias;
    - anchor elements with text after them on the same line, such as a
      lead-in's id;
    - a line that continues a paragraph, such as a code span wrapped onto
      it: the line before it is a paragraph's line, and it adds no list
      marker and no quote marker the paragraph lacks. It is not read where it
      opens an HTML block of a kind that interrupts a paragraph (script, pre,
      style, textarea, `<?`, `<!` and a declaration, CDATA, or a block-level
      tag such as `<div>`) or holds one tag alone.
    Every other such line refuses: one that opens a paragraph, after a blank
    line, a heading, a thematic break, a fence, indented code or a list or
    quote marker, such as an autolink; a lone tag (`<x>`, `</x>`) wherever it
    stands; and anchor elements alone anywhere but directly after a heading.
    CommonMark opens no HTML block at a line read in these forms, so no
    heading the reader returns lies inside one. No other HTML is parsed.
    """
    found = []
    fence = None
    comment = False
    in_paragraph = False
    paragraph_quotes = 0
    source_lines = [line.rstrip("\r\n") for line in physical_lines(text)]
    for index, line in enumerate(source_lines):
        if fence:
            if re.fullmatch(r" {0,3}" + re.escape(fence[0]) + "{" + str(len(fence)) + r",}[ \t]*", line):
                fence = None
            continue
        if not comment and "<!--" in line and not line.startswith("<!--"):
            raise Refusal("unsupported_comment_placement")
        commented_line = comment or "<!--" in line
        visible = ""
        tail = line
        while tail:
            if comment:
                end = tail.find("-->")
                if end < 0:
                    tail = ""
                else:
                    comment, tail = False, tail[end + 3:]
            else:
                start = tail.find("<!--")
                if start < 0:
                    visible += tail
                    tail = ""
                else:
                    if start != 0 or tail != line:
                        raise Refusal("unsupported_comment_placement")
                    visible += tail[:start]
                    comment, tail = True, tail[start + 4:]
        clean_container = visible.lstrip(" \t")
        # an indented line that no paragraph holds is code, which opens no paragraph
        indented = not in_paragraph and re.match(r" {4}| {0,3}\t", visible) is not None
        quotes = markers = 0
        while True:
            prefix = re.match(r"(?:(>)[ \t]*|(?:[-+*]|\d+[.)])[ \t]+)", clean_container)
            if not prefix:
                break
            quotes, markers = (quotes + 1, markers) if prefix[1] else (quotes, markers + 1)
            clean_container = clean_container[prefix.end():].lstrip(" \t")
        # a line that adds a list marker or a quote marker opens a block of its own
        continues = in_paragraph and not markers and quotes <= paragraph_quotes
        marker = re.match(r"(`{3,}|~{3,})(.*)$", clean_container)
        if marker:
            if commented_line:
                raise Refusal("unsupported_fence_comment")
            if not visible.startswith(marker[1]):
                raise Refusal("unsupported_container_fence")
            if marker[1][0] == "`" and "`" in marker[2]:
                raise Refusal("unsupported_fence_info")
            fence = marker[1]
            in_paragraph = False
            continue
        if re.match(r"#{1,6}(?:[ \t]|\Z)", clean_container) and not visible.startswith("#"):
            raise Refusal("unsupported_container_heading")
        if found and found[-1][0] == index - 1 and ALIAS_LINE.fullmatch(visible) and not commented_line:
            # a renamed heading's alias line: anchor elements only, directly after the heading
            in_paragraph = False
            continue
        if clean_container.startswith("<") and (
                ALIAS_LINE.fullmatch(clean_container) or LONE_TAG.fullmatch(clean_container)
                or not (LEAD_ANCHORS.match(clean_container)
                        or continues and not INTERRUPTING_HTML.match(clean_container))):
            raise Refusal("unsupported_markdown_html_block")
        if commented_line and re.match(r"^ {0,3}#{1,6}(?:[ \t]|\Z)", visible):
            raise Refusal("unsupported_heading_comment")
        if (index and source_lines[index - 1].strip(" \t")
                and re.fullmatch(r" {0,3}(?:=+|-+)[ \t]*", visible)):
            raise Refusal("unsupported_setext_heading")
        match = re.fullmatch(r" {0,3}(#{1,6})(?:[ \t]+(.*))?", visible)
        if match:
            title = (match[2] or "").strip(" \t")
            title = re.sub(r"(?:\A|[ \t]+)#+\Z", "", title).rstrip(" \t")
            found.append((index, len(match[1]), title))
        if not continues:
            paragraph_quotes = quotes
        in_paragraph = (bool(clean_container) and not match and not commented_line and not indented
                        and not NO_PARAGRAPH.fullmatch(clean_container))
    if fence or comment:
        raise Refusal("unterminated_markdown_structure")
    return found


def anchor(words: str) -> str:
    """The anchor of heading words, by the rule the method's link and frame tools use: an inline
    link or image read as its text, an autolink as its address, tags and code marks dropped,
    entities decoded and letters composed."""
    value = re.sub(r"!?\[([^\[\]]*)\]\([^()]*\)", r"\1", words)
    value = re.sub(r"<([A-Za-z][A-Za-z0-9+.-]{1,31}:[^<>\s]*)>", r"\1", value)
    value = html.unescape(re.sub(r"<[^>]*>", "", value).replace("`", ""))
    value = unicodedata.normalize("NFC", value.lower())
    return re.sub(r"\s", "-", re.sub(r"[^\w\-\s]", "", value))


def sections(text: str, requested):
    """Each requested heading's section. Heading words that no heading holds name the
    heading whose alias, on the line directly after it, is the anchor of those words."""
    parsed = headings(text)
    lines = physical_lines(text)
    source_lines = [line.rstrip("\r\n") for line in lines]
    aliases = {index: ALIAS_ELEMENT.findall(source_lines[index + 1])
               for index, _, _ in parsed
               if index + 1 < len(source_lines) and ALIAS_LINE.fullmatch(source_lines[index + 1])}
    result = []
    for name in requested:
        matches = [h for h in parsed if h[2] == name]
        if not matches:
            matches = [h for h in parsed if anchor(name) in aliases.get(h[0], [])]
        if len(matches) != 1:
            raise Refusal("section_missing_or_ambiguous:" + name)
        start, depth, _ = matches[0]
        end = next((i for i, d, _ in parsed if i > start and d <= depth), len(lines))
        body = "".join(lines[start:end])
        result.append({"heading": name, "first_line": start + 1, "last_line": end,
                       "sha256": digest(body.encode()), "text": body})
    return result


# The starter narrows acquisition. The Product still selects the basis,
# the assignment and any additional material needed for this decision.
FRAMES = {
    "executive": ("EXECUTIVE_BASELINE", ["Derived Executive frame"]),
    "worker": ("EXECUTIVE_BASELINE", ["Derived Worker frame"]),
    "builder": ("ODD", ["The runtime owns continuation and re-entry", "Execution authority audit"]),
}


def selection(args):
    if args.command == "read":
        yield args.member, args.heading
    elif args.command == "frame":
        names = ["Delivery contexts", args.role.capitalize() + " context"]
        if args.prototype:
            names.append("From a proof of concept to the next experiment")
        yield "standards/SDLC_DEFAULTS.md", names
        owner, headings = FRAMES[args.role]
        yield "standards/" + owner + ".md", headings


def run(args):
    root, manifest, result = verified(args)
    is_frame = args.command == "frame"
    if is_frame:
        result.update(role=args.role, prototype=args.prototype, members=[], section_bytes=0)
    for member, requested in selection(args):
        path = PurePosixPath(member)
        if (not re.fullmatch(r"standards/[A-Za-z0-9_./-]+\.md", member)
                or path.as_posix() != member or any(p in {".", ".."} for p in path.parts)):
            raise Refusal("invalid_member_route")
        standards = manifest["standards"]
        if standards.get("installed_root") != "standards":
            raise Refusal("unsupported_standards_root")
        members = standards["members"]
        if not isinstance(members, list) or not all(isinstance(m, dict) for m in members):
            raise Refusal("invalid_member_inventory")
        entries = [m for m in members if m.get("path") == member.removeprefix("standards/")]
        if len(entries) != 1:
            raise Refusal("member_missing_or_ambiguous")
        uri = result["basis_uri"] + member
        route = call(args.stdo, args.store, ["resolve", uri], args.timeout)
        selected = Path(route.get("path", "")).resolve(strict=True)
        expected_path = root / member
        if route.get("uri") != uri or selected != expected_path or not selected.is_relative_to(root):
            raise Refusal("member_route_mismatch")
        raw = selected.read_bytes()
        if digest(raw) != entries[0].get("sha256"):
            raise Refusal("member_digest_mismatch")
        text = raw.decode("utf-8")
        part = {} if is_frame else result
        part.update({"member_uri": uri, "member_sha256": digest(raw)})
        if not is_frame and args.list_headings:
            parsed = headings(text)
            counts = {}
            for _, _, name in parsed:
                counts[name] = counts.get(name, 0) + 1
            result["headings"] = [{"heading": name, "level": level, "first_line": line + 1,
                                   "unique": counts[name] == 1} for line, level, name in parsed]
        else:
            part["sections"] = sections(text, requested)
            if is_frame:
                result["members"].append(part)
                result["section_bytes"] += sum(len(s["text"].encode()) for s in part["sections"])
        # The entire file was hashed locally; only the requested projection is returned.
        if selected.read_bytes() != raw:
            raise Refusal("member_changed")
    if is_frame:
        for part in result["members"]:
            member = part["member_uri"].removeprefix(result["basis_uri"])
            if digest((root / member).read_bytes()) != part["member_sha256"]:
                raise Refusal("member_changed")
    if digest(Path(result["definition"]).read_bytes()) != result["definition_sha256"]:
        raise Refusal("definition_changed")
    return result


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    for name in ("check", "read", "frame"):
        sub = commands.add_parser(name)
        sub.add_argument("--stdo", required=True, help="explicit existing manager executable")
        sub.add_argument("--store", help="explicit selected store; omit only when its default is bound")
        sub.add_argument("--definition", required=True)
        sub.add_argument("--timeout", type=float, default=30)
        if name == "frame":
            sub.add_argument("--role", choices=tuple(FRAMES), required=True)
            sub.add_argument("--prototype", action="store_true",
                             help="include the experiment cycle when material to the assignment")
        if name == "read":
            sub.add_argument("--member", required=True, help="manifest-relative standards/*.md route")
            selection = sub.add_mutually_exclusive_group(required=True)
            selection.add_argument("--heading", action="append", help="exact ATX heading text, without # markers")
            selection.add_argument("--list-headings", action="store_true", help="verified selector catalog, no section bodies")
    args = parser.parse_args(argv)
    reply = {"kind": "stdo.skill-source-read", "command": args.command}
    try:
        if not math.isfinite(args.timeout) or args.timeout <= 0:
            raise Refusal("timeout_must_be_positive")
        reply.update(run(args), status="checked")
        code = 0
    except subprocess.TimeoutExpired:
        reply.update(status="incomplete", reason="manager_timeout")
        code = 2
    except (Refusal, OSError, ValueError, KeyError, TypeError) as exc:
        reply.update(status="refused", reason=str(exc), definition=args.definition)
        code = 1
    print(json.dumps(reply, ensure_ascii=False, sort_keys=True))
    return code


if __name__ == "__main__":
    sys.exit(main())

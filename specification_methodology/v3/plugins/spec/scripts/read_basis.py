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


CATALOG = "standards/frames/FRAME_INPUTS.json"
CYCLE = "from-a-proof-of-concept-to-the-next-experiment"
ROLES = ("executive", "worker", "builder")


def project_selection(result):
    """The starter has a single local declaration. Its text remains the Product's decision."""
    definition = Path(result["definition"])
    entries = decoded(definition.read_bytes())["reference_frame_bases"]
    matches = [e for e in entries if result["definition_id"] in e["applies_to"]]
    if len(matches) != 1:
        raise Refusal("starter_scope_not_unique")
    uri = matches[0]["uri"]
    if not re.fullmatch(r"\./[A-Za-z0-9_./-]+\.md", uri):
        raise Refusal("unsupported_starter_declaration")
    parent = definition.parent.resolve(strict=True)
    path = parent / uri
    if ".." in Path(uri).parts or path.resolve(strict=True) != path or not path.is_file():
        raise Refusal("invalid_starter_declaration")
    raw = path.read_bytes()
    text = raw.decode("utf-8")
    # Only the declaration header is machine-readable. The project owns
    # the remaining Markdown and need not use the shipped-page subset.
    lines = text.removeprefix("\ufeff").splitlines()
    if lines and lines[0].rstrip() == "---":
        closing = next((i for i, line in enumerate(lines[1:], 1)
                        if line.rstrip() in ("---", "...")), None)
        if closing is None:
            raise Refusal("starter_not_selected")
        lines = lines[closing + 1:]
    title = "## Software starter profile"
    # A competing field can also be written as an underlined heading.
    # It cannot opt in the project or coexist with a selected header.
    label = r"Software[ \t]+starter[ \t]+profile"
    atx = re.compile(r"[ \t]*#{1,6}[ \t]+" + label + r"[ \t#]*", re.IGNORECASE)
    plain = re.compile(r"[ \t]*" + label + r"[ \t]*", re.IGNORECASE)
    def example_ranges(opener):
        start = None
        for i, line in enumerate(lines):
            if start is not None:
                if close.fullmatch(line):
                    yield start, i
                    start = None
                continue
            marker = opener.fullmatch(line)
            if marker and (marker[1][0] != "`" or "`" not in marker[2]):
                start = i
                close = re.compile(r" {0,3}" + re.escape(marker[1][0])
                                   + "{" + str(len(marker[1])) + r",}[ \t]*")

    # An indented delimiter can open an example or close one in a list.
    # Only an identical, complete top-level span in both readings can
    # quote a reserved field. An ambiguous span never hides a conflict.
    fence = r"(`{3,}|~{3,})(.*)"
    top = set(example_ranges(re.compile(fence)))
    possible = set(example_ranges(re.compile(r" {0,3}" + fence)))
    literal = {i for start, stop in top & possible for i in range(start, stop + 1)}

    fields = []
    boundaries = []
    for i, line in enumerate(lines):
        if i in literal:
            continue
        # For the one machine field accept only an unambiguous plain
        # Setext title. A break after a list, quote or other block has
        # no power to terminate the field.
        underlined = (i + 1 < len(lines)
                      and re.fullmatch(r" {0,3}[^\W\d_][\w \t.,'():/-]*", line)
                      and re.fullmatch(r" {0,3}(?:=+|-+)[ \t]*", lines[i + 1]))
        if atx.fullmatch(line) or (underlined and plain.fullmatch(line)):
            fields.append(i)
        if re.match(r"^ {0,3}#{1,2}(?:[ \t]|$)", line) or underlined:
            boundaries.append(i)
    if len(fields) != 1 or lines[fields[0]].rstrip() != title:
        raise Refusal("starter_not_selected")
    start = fields[0]
    prefix = [line for line in lines[:start] if line.strip()]
    if prefix and (len(prefix) != 1 or not re.fullmatch(r"# [^<\r\n]+", prefix[0])):
        raise Refusal("starter_not_selected")
    end = next((i for i in boundaries if i > start), len(lines))
    if "\n".join(lines[start + 1:end]).strip() != "SDLC_DEFAULTS+EXECUTIVE_BASELINE":
        raise Refusal("starter_not_selected")
    legacy = r"\s*[-*+]\s+(?:alternative or refinement, if selected|selected projection|adopted optional profile or project-defined configuration)\s*:"
    if any(i not in literal and re.match(legacy, lines[i], re.IGNORECASE)
           for i in range(end, len(lines))):
        raise Refusal("starter_not_selected")
    return path, digest(raw)


def frame(args, result, read_member):
    selection, selection_sha = project_selection(result)
    if args.direct and args.held_common is not None:
        raise Refusal("direct_context_has_no_common")
    catalog = read_member(CATALOG)
    identity = "sdlc-" + args.role
    declarations = decoded(catalog)
    entries = [f for f in declarations["frames"] if f["id"] == identity]
    if len(entries) != 1:
        raise Refusal("frame_missing_or_ambiguous")
    entry = entries[0]
    if entry["path"] != "standards/frames/" + identity + ".md":
        raise Refusal("frame_path_mismatch")
    page = read_member(entry["path"])
    if digest(page) != entry["sha256"] or len(page) != entry["bytes"]:
        raise Refusal("frame_declaration_mismatch")
    # Content identity enables reuse only after the caller has checked the
    # actual mandate, evidence, retained material and continuing applicability.
    key = [result["definition"], result["definition_sha256"], selection_sha,
           result["basis_uri"], result["manifest_sha256"], digest(catalog), identity, entry["sha256"], args.direct]
    role_sha = digest(json.dumps(key, separators=(",", ":")).encode())
    if args.reuse is not None and (not args.prototype or args.reuse != role_sha):
        raise Refusal("retained_role_mismatch")
    routes = entry["routes"]
    initial = [r for r in routes if r["acquire"] == "read_first"]
    extra = [r for r in routes if r["anchor"] == CYCLE and r["owner"] == "standards/SDLC_DEFAULTS.md"]
    if (not initial or len(extra) != 1 or extra[0]["acquire"] != "when_material"
            or sum(r["bytes"] for r in initial) != entry["size"]["read_first_bytes"]):
        raise Refusal("invalid_frame_routes")
    chosen = ([] if args.reuse else initial) + (extra if args.prototype else [])
    required = sum(r["bytes"] for r in chosen)
    if args.section_budget is not None and required > args.section_budget:
        raise Refusal("section_budget_exceeded")
    # Adoption needs the declaration and shared lines as well as the routes.
    # Revalidate all three on each read, even if they need not be sent again.
    owner = "standards/README.md"
    shared = read_member(owner)
    common, = sections(shared.decode("utf-8"), ["Common parts of every shipped declaration"])
    common_bytes = len(common["text"].encode())
    if (common_bytes != declarations["common_bytes"] or
            common_bytes + len(page) + entry["size"]["read_first_bytes"] != entry["size"]["adopt_alone_bytes"]):
        raise Refusal("frame_adoption_size_mismatch")
    if args.held_common is not None and args.held_common != common["sha256"]:
        raise Refusal("retained_common_mismatch")
    include_page = args.reuse is None and not args.direct
    include_common = include_page and args.held_common is None
    context_bytes = required + (len(page) if include_page else 0) + (common_bytes if include_common else 0)
    if args.context_budget is not None and context_bytes > args.context_budget:
        raise Refusal("context_budget_exceeded")
    shared_lines = dict(member_uri=result["basis_uri"] + owner, member_sha256=digest(shared),
                        sha256=common["sha256"], bytes=common_bytes, reused=not include_common)
    if include_common:
        shared_lines["text"] = common["text"]
    declaration = {k: entry[k] for k in ("id", "path", "sha256", "bytes", "size", "qualification")}
    if include_page:
        declaration["text"] = page.decode("utf-8")
    by_owner = {}
    for r in chosen:
        by_owner.setdefault(r["owner"], []).append(r)
    members = []
    for owner, targets in by_owner.items():
        raw = read_member(owner)
        text = raw.decode("utf-8")
        names = headings(text)
        requested = []
        for route in targets:
            found = [name for _, _, name in names if anchor(name) == route["anchor"]]
            if len(found) != 1:
                raise Refusal("frame_heading_missing_or_ambiguous")
            requested.append(found[0])
        selected = sections(text, requested)
        for item, target in zip(selected, targets, strict=True):
            if item["sha256"] != target["section_sha256"] or len(item["text"].encode()) != target["bytes"]:
                raise Refusal("frame_section_mismatch")
        members.append(dict(member_uri=result["basis_uri"] + owner, member_sha256=digest(raw),
                            sections=selected))
    if project_selection(result) != (selection, selection_sha):
        raise Refusal("project_selection_changed")
    if args.direct:
        shared_lines = {"included": False, "reused": False}
    result.update(role=args.role, prototype=args.prototype, role_sha256=role_sha,
                  mode="direct" if args.direct else "declaration",
                  project_selection_sha256=selection_sha, reused_role=args.reuse is not None,
                  catalog_sha256=digest(catalog), members=members, section_bytes=required,
                  context_bytes=context_bytes, common=shared_lines, declaration=declaration)


def run(args):
    root, manifest, result = verified(args)
    observed = {}

    def read_member(member):
        path = PurePosixPath(member)
        if (member != CATALOG and not re.fullmatch(r"standards/[A-Za-z0-9_./-]+\.md", member)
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
        if route.get("uri") != uri or selected != root / member or not selected.is_relative_to(root):
            raise Refusal("member_route_mismatch")
        raw = selected.read_bytes()
        if digest(raw) != entries[0].get("sha256"):
            raise Refusal("member_digest_mismatch")
        observed[selected] = entries[0]["sha256"]
        return raw

    if args.command == "frame":
        frame(args, result, read_member)
    elif args.command == "read":
        if args.member == CATALOG:
            raise Refusal("invalid_member_route")
        raw = read_member(args.member)
        text = raw.decode("utf-8")
        result.update(member_uri=result["basis_uri"] + args.member, member_sha256=digest(raw))
        if args.list_headings:
            parsed = headings(text)
            counts = {}
            for _, _, name in parsed:
                counts[name] = counts.get(name, 0) + 1
            result["headings"] = [{"heading": name, "level": level, "first_line": line + 1,
                                   "unique": counts[name] == 1} for line, level, name in parsed]
        else:
            result["sections"] = sections(text, args.heading)
    for path, expected in observed.items():
        if path.resolve(strict=True) != path or digest(path.read_bytes()) != expected:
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
            sub.add_argument("--role", choices=ROLES, required=True)
            sub.add_argument("--direct", action="store_true",
                             help="verified decision sections only, without formal frame adoption")
            sub.add_argument("--context-budget", type=int,
                             help="maximum UTF-8 bytes of delivered declaration, common lines and sections")
            sub.add_argument("--held-common", help="sha256 of the common lines already read and retained")
            sub.add_argument("--section-budget", type=int,
                             help="maximum returned UTF-8 section bytes, excluding metadata and host input")
            sub.add_argument("--reuse", help="role_sha256 already held for this --prototype extension")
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

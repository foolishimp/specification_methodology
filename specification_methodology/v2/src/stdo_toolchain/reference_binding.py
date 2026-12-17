"""The reference-binding check: refuse a copied identity in a Product's authored pages.

The rule is the Spec Method's Reference binding. An authored page depends on a
stable name, never on a release version, a content digest or a position; exact
values live only in a binding place, in records a tool generates, in evidence
and in a release's record.

The check learns what to read from the Product Definition and from properties of
the files, never from a list of files:

- Authored surfaces are the definition's goals, WHAT (intent, product,
  specification), HOW (common, and each build tenant's design and
  implementation), reference-frame bases and agent bootstrap targets. A
  tenant's root is its territory, not a surface. URI fragments are dropped.
- Record roots the definition declares (tickets, their lanes, comments,
  sprints) are records, not pages, and are not walked; nor is a
  version-control store (`.git`, `.hg`, `.svn`, `.bzr`). No other folder is
  skipped by its name.
- A declared surface or located page that is a symlink and a page (Markdown,
  text or JSON by its extension, or any file without a NUL byte) that is not
  UTF-8 text make the report invalid, as do a path the caller names that does
  not exist and a run that reads no authored page, only the definition or
  nothing, whether it is narrowed or not. A record root or check fixtures the
  definition declares that equal or contain a declared goals, WHAT, common
  HOW, design or reference-frame-basis surface or a located page make it
  invalid too, naming both. A declared surface not yet written,
  as in a Product under construction, a symlink inside a declared surface,
  which the walk does not follow, and a binary file that is not a page are not
  read. The report lists every file and directory on a declared surface that
  it did not read, with the reason, and its text names each declared surface
  not yet written beside its summary.
- Check fixtures a build tenant declares (`fixtures`) hold breaches on
  purpose, as test inputs; they are not authored pages and are not checked.
  Each lies inside the tenant's root and is not the root itself, or the
  check refuses.
- Places are exempt by kind:
  - a binding place (the Product Definition and a definition its composition
    locates, a package manifest), a release's record (the release note the
    manager's manifest designates) and an evidence record (a file the
    Product's attribute files mark `stdo-evidence`) hold versions, digests and
    versioned names; their
    positional references still count, except in a quotation an evidence
    record binds by its digest (a JSON string whose sibling `<field>_sha256`
    is the SHA-256 of its text, alone or with a line end), which is text
    kept verbatim;
  - a page the definition locates by a field as the binding place of an exact
    identity it depends on (a composition's contract, a reference-frame basis,
    a third-party dependency's page under `what.dependencies`; with a
    fragment, only that section) holds the exact versions, release URIs and
    digests of what it binds, never the basis's own, and a dependency's page
    also a two-part version, such as a tool's least version; its line names,
    versioned names and positional references still count;
  - a generated record (the installed-release manifest and a lock file, each
    a JSON record by its kind, and a file the Product's attribute files mark
    `linguist-generated`) and a marker-bounded generated region (the
    bootstrap block in a declared target, the frame generator's README
    regions, each only in its writer's place and form, `_skip_lines`) are
    exempt for every kind;
  - text kept verbatim from a third party, a file named as a licence or
    notice, is not an authored page.
  A file name, an attribute or a release-note name never exempts a page
  other than a JSON file on a surface the definition declares as goals, WHAT,
  design, common HOW, a reference-frame basis or a bootstrap target; there they
  apply only to a JSON data record. A JSON file is a binding place
  by its kind only where the definition locates it.
  The bootstrap block in any file that is not a declared target, such as the
  setup template it is generated from, is authored and checked.
- A protocol or scheme identifier that a schema fixes is an id, as the rule
  states: a versioned identifier, such as the release profile `stable-v1`,
  that a JSON Schema among the Product's authored surfaces fixes with `const`
  or `enum` in a subschema may be cited anywhere. A value in an example, a
  default or an annotation is not fixed, and a release version stays
  reported whatever fixes it.
- An id is never renamed, so a declared id keeps its name even where the
  name carries a version: an identifier that a declaring place holds as an
  id (an `id` or `*_id` field of a Product Definition, a package manifest
  or a generated JSON record, such as an index catalog, or a `urn:` name a
  binding place or a page the definition locates holds) is masked wherever
  it is cited as a whole token. Only an id that would otherwise be reported
  as a version is declared; a bare version, a release URI and a path are
  never ids, nor is an id that names the method's release (`stdo-v3.3.0`),
  is a release name alone (`release-3.3.0`) or carries the basis's version;
  an authored JSON file or a check fixture declares nothing.
  The check cannot tell a new id from an old one: that a new id names its
  purpose and carries no version is the author's duty under the rule.
- An example of a form binds nothing: a version, digest or versioned name
  that "such as", "for example", "for instance" or "e.g." introduces is not
  reported, unless it equals the basis or a value a binding place among the
  checked files holds, which makes it a copy.
- The Adoption clause of the rule: the Product records its adoption of the
  rule in its definition, as `reference-binding` in
  `constitution.stdo.adopted`. Without that record the report is a measure:
  it lists every breach, says so, and its breaches do not fail the check.
- Two classes of report, decided by what found the report (`FINDERS`): a
  breach is found in what the Product declares, a citation and what it
  resolves to, a declaration, a heading, a link's or a field's destination or
  an alias, a JSON Pointer of the Product Definition, the names record, and fails a
  predicate; a note is found by the scan of text, whose patterns match words
  and values in prose, code and data, an exact value, a versioned name, a
  section number, a line or a position among them, and is listed and counted
  apart, never changing the verdict or the exit status. The comment above
  `NOTE_LEAD` gives the split of each kind.

- The method's release identity (a `stdo://releases/` or `stdo://channels/`
  URI, a method version name, the basis's manifest digest) is lawful only at
  the basis, `constitution.stdo` of the Product Definition, which the check
  always reads as a binding place; anywhere else it is reported, as a note,
  whether or not it equals the basis.
- A heading citation (a link with a fragment, the plain form "MEMBER,
  Heading words", a fragment in a field of the Product Definition) resolves
  against the cited page's present headings and declared ids; an
  entrypoint's `uri` and an overridden clause resolve into the basis's
  standards where the store holds the basis, and an override's own `uri`
  against the Product's pages. One that resolves to nothing is a dead
  citation. `cited_by` lists the citers of one heading or id, before a
  rename and after it.
- A letter or numeral written at an element, such as "(c)" at a premise, is
  the element's id: its citation ("instance premise c", "by (c)" in a table
  row) is no position, and one whose label the section holding it does not
  write is a dead citation. A part's plural name with one number, such as a
  byte total "routes 169318", counts and names no part.

The check reads files only and writes nothing; it reads the store only to
find the basis's standards.
"""

from __future__ import annotations

import bisect
import difflib
import functools
import hashlib
import html
import json
import os
import re
import shlex
import unicodedata
from array import array
from dataclasses import dataclass, field, replace
from pathlib import Path
from typing import Any, Iterable
from urllib.parse import unquote, urlparse, urlsplit

from .constants import (
    BOOTSTRAP_END,
    BOOTSTRAP_START,
    MANIFEST_KIND,
    PRODUCT_DEFINITION_KIND,
)
from . import commonmark as _md
from . import page as _page
from . import reference_fields as _fields
from .errors import StdoError
from .product_definition import basis_cut
from .util import NO_FILE, FileChanged, file_bytes, renamed, write_whole

REPORT_KIND = "stdo.reference-binding-check"
CITATIONS_KIND = "stdo.reference-citations"
# The names record: the check's history of the names a Product's pages hold, beside the
# Product Definition, written only by `stdo record-names`.
NAMES_KIND = "stdo.reference-names"
NAMES_SUFFIX = ".names.json"
NAMES_MARK = "generated by stdo record-names; rewrite it with that command, never by hand"
RECORD_NAMES_KIND = "stdo.record-names"
# The domain outcomes of the check, its citer listing and `record-names`, each by the name its result or its exit
# gives it: an item of the check's report by the list it stands in; a run by its exit status, with the field of
# the result that tells apart two outcomes of one exit (the report's `standing`; the listing's `invalid` pages or
# the command's `error`; the record `written` or `current`). The design page maps each to its value of
# FOUNDATIONS, Results once, as a total function a consumer applies; a result states the domain outcome only.
OUTCOMES: dict[str, tuple[str, ...]] = {
    "check-references": ("breaches", "notes", "citations_unresolved", "destinations_not_checked",
                         "exit 0, standing predicate", "exit 0, standing measure", "exit 1", "exit 2"),
    "--cited": ("exit 0", "exit 2, invalid", "exit 2, error"),
    "record-names": ("exit 0, written or current", "exit 0, not current", "exit 1", "exit 2"),
}

# The kinds of breach, in report order, each with what the rule asks instead.
KINDS: dict[str, str] = {
    "release-version": "refer to the release as the basis, or name the binding place that holds the version",
    "content-digest": "keep the digest in the binding place, a generated record or evidence; cite the member by name",
    "version-in-name": "name the file, index, artifact or identifier by its purpose; the version lives in its binding place or a generated record",
    "section-number": "cite the section by its heading",
    "numbered-anchor": "link to the section's heading anchor, which carries no number",
    "numbered-heading": "name the section by its heading alone, without a number",
    "ordinal": "cite the element by its id or name, not by its position",
    "line-range": "cite the section by its heading or the element by its id; a reader computes lines",
    "dead-citation": "cite a heading or id the page holds now; before renaming a heading, list its citers with --cited",
    "double-declaration": "declare an id once, at its element; cite it elsewhere, in a list item as `- ID,`",
    "unlinked-citation": "cite a heading of the same page by a same-page link, [Heading](#anchor), which the check resolves",
}
EXACT_VALUE_KINDS = frozenset({"release-version", "content-digest", "version-in-name"})

# The two classes of report, decided by what found the report and by nothing else (`FINDERS`,
# `_is_note`). A breach is found in what the Product declares, and fails a predicate. A note is found
# by the scan of text, whose patterns and word lists match words and values that no declared type
# bounds, so the check cannot decide it without a guess at what the text means: it is listed and
# counted apart and never changes the verdict or the exit status. So:
# - dead-citation and double-declaration are breaches: the resolver's citations, `_dead_ids`, the
#   declarations and the names record;
# - numbered-heading is a breach: a heading the parser reads;
# - numbered-anchor, a numbered heading's anchor or a namesake's, is decided for both by one decision over the
#   destinations the resolver reads (`_anchor_finder`): a breach in each shape a page declares, a link, an image,
#   a reference definition, text written as a link, a path in angle brackets, an autolink, an HTML element's
#   destination in a Markdown or HTML page and a Product Definition's field, and a note in a bare path; a
#   numbered heading's anchor in other text is a note (`_BARE_ANCHOR`), one in code is nothing, and an alias
#   that is a numbered anchor is a breach;
# - ordinal is a breach in a JSON Pointer a Product Definition's string holds whole, which is no prose,
#   and a note wherever the scan finds it;
# - release-version, content-digest, version-in-name, section-number, line-range and
#   unlinked-citation are notes: only the scan finds them.
# Inside the scan, `guess` tells a reading the form alone gives (a 64-character digest, a version
# beside the method's name) from one that rests on what the words mean: it words the message only.
NOTE_LEAD = "a note, not a breach: "
_NOTE_DOUBT = {
    "release-version": "the check cannot tell from the words whose version this is; if the Product depends on it, ",
    "content-digest": "the check cannot tell from the words whether this is a digest; if it is, ",
    "unlinked-citation": "the check cannot tell from the words whether this cites the heading; if it does, ",
}
_NOTE_PLACE = "the check cannot tell from the words whether this cites a place; if it does, "

# What finds a report, each with whether it reads what the Product declares; every report names one.
FINDERS: dict[str, bool] = {
    # a citation in a form the check resolves, and what it resolves to (`_page_citations`, `_dead_ids`)
    "citation": True,
    # an id's declaration at its element (`_Pages.declarations`)
    "declaration": True,
    # a name or id the names record lists that the pages no longer hold (`_gone_names`)
    "names-record": True,
    # a heading as the parser reads it
    "heading": True,
    # a numbered heading's anchor in a destination the resolver reads in a shape the page declares, or an alias
    # (`_numbered_anchors`, `_anchor_finder`)
    "anchor": True,
    # a JSON Pointer that a string of a Product Definition holds whole
    "pointer": True,
    # the scan of a line's or a paragraph's text, prose or code (`_scan_found`, `_wrapped_positions`,
    # `_own_citations`, `_method_paths`, `_BARE_ANCHOR`)
    "text": False,
    # the scan of a JSON string's value (`_scan_found`)
    "value": False,
}


def _is_note(finder: str) -> bool:
    """Whether a report is a note, by what found it: the one decision of a report's class. A finder that reads
    what the Product declares gives a breach; the scan of text gives a note. A finder outside `FINDERS` is an
    error."""
    return not FINDERS[finder]


# The shapes of a destination as the resolver reads it (`Citation.shape`), by whether the page declares it as a
# citation: a link's (`inline`, `image`, `definition`, `written`), a path in angle brackets (`angle`), an HTML
# element's destination (each attribute `commonmark` reads one in) or a CommonMark autolink's (`autolink`), in a
# Markdown or an HTML page, and a Product Definition's field are declared; a bare path in prose (`path`), and text
# that no reader reads as a citation (""), are not.
_DECLARED_SHAPES = frozenset(
    {"inline", "image", "definition", "written", "angle", "autolink", "field", *_md._URL_ATTRIBUTES})
_TEXT_SHAPES = frozenset({"path", ""})


def _anchor_finder(shape: str, declared: str) -> str:
    """The finder (`FINDERS`) of a numbered heading's anchor or a namesake's anchor written in `shape`, a
    destination's shape as the resolver reads it: `declared`, the finder that read it, in a shape the page
    declares, and `text` in a bare path or other text. The one decision of an anchor report's class by its form,
    for both anchor kinds (`_numbered_anchors`, the namesake reports of `check_references`); a shape in neither set
    is an error."""
    if shape in _DECLARED_SHAPES:
        return declared
    if shape in _TEXT_SHAPES:
        return "text"
    raise KeyError(shape)


# Places by kind: what each is exempt from.
PLACE_EXEMPTIONS: dict[str, frozenset[str]] = {
    "authored": frozenset(),
    "binding-place": EXACT_VALUE_KINDS,
    "located-binding-place": EXACT_VALUE_KINDS,
    "release-record": EXACT_VALUE_KINDS | {"dead-citation", "double-declaration"},
    "evidence-record": EXACT_VALUE_KINDS | {"dead-citation", "double-declaration"},
    # A design or decision record whose declared status is superseded is history kept in place.
    "superseded-record": EXACT_VALUE_KINDS | {"dead-citation", "double-declaration"},
}
# The surfaces on which a page that declares its status superseded is a superseded record.
DESIGN_SURFACES = frozenset({"design", "how-common", "implementation"})
# A declared status: `Status: superseded`, `**Status**: superseded` or a table row
# `| Status: | superseded |`, near the top of the page.
_DECLARED_STATUS = re.compile(
    r"^\s*(?:\|\s*)?[`*_]*Status[`*_]*\s*:?[`*_]*\s*(?:\|\s*)?:?\s*[`*_]*([A-Za-z-]+)[`*_]*\s*\|?\s*$",
    re.M,
)
_STATUS_LINES = 40
# A release's note declares itself near its top, `Kind: release note`, `**Kind**: release note`
# or a table row `| Kind: | release note |`: the one page of a release that states its identity
# and its predecessors', on a common HOW or implementation surface, one in a Product.
_DECLARED_KIND = re.compile(
    r"^\s*(?:\|\s*)?[`*_]*Kind[`*_]*\s*(?::\s*\|?|\|)\s*[`*_]*([A-Za-z][A-Za-z -]*?)[`*_]*\s*\|?\s*$",
    re.M,
)
RELEASE_NOTE_KIND = "release note"
RELEASE_NOTE_SURFACES = frozenset({"how-common", "implementation"})
SKIPPED_PLACES = ("generated-record", "third-party-text", "check-fixture")
# The surfaces whose pages, all but a JSON data record, no file name, attribute
# or release-note name exempts: the definition declares them as goals, WHAT, design,
# common HOW, a reference-frame basis or a bootstrap target.
PROTECTED_SURFACES = frozenset(
    {"goals", "intent", "product", "specification", "how-common", "design",
     "reference-frame-basis", "agent-bootstrap"}
)
# The surfaces and pages a place the definition declares as records or as check
# fixtures may not equal or contain, each with the words the report names it by.
NEVER_EXEMPT: dict[str, str] = {
    "goals": "goals surface",
    "intent": "intent surface",
    "product": "product surface",
    "specification": "specification surface",
    "how-common": "common HOW surface",
    "design": "design surface",
    "reference-frame-basis": "reference-frame basis",
    "located page": "located page",
}
_MARKDOWN_SUFFIXES = frozenset({".md", ".markdown"})
# On such a surface a JSON file is a data record, which a name or an attribute
# may exempt; every other page is protected.
_DATA_RECORD_SUFFIXES = frozenset({".json"})
# A page by its extension: a file of these kinds that is not UTF-8 text makes
# the report invalid. Any other file is a page unless it holds a NUL byte.
_PAGE_SUFFIXES = _MARKDOWN_SUFFIXES | {".txt", ".json"}
# A code file by its extension: its comments are code, as its other lines are, so it holds no
# position, only exact values. Any other file the check reads is read as before: plain text as
# prose, and a data file, JSON, YAML, TOML or XML among them, whose values are read for every kind.
_CODE_SUFFIXES = frozenset(
    """.py .pyi .js .mjs .cjs .ts .mts .cts .tsx .jsx .sh .bash .zsh .fish .ps1 .bat .cmd .rb .go .rs
    .java .kt .kts .scala .groovy .gradle .c .h .cc .cpp .cxx .hpp .hh .cs .fs .swift .m .mm .php .pl
    .pm .lua .r .jl .sql .lean .hs .ml .mli .ex .exs .erl .clj .cljs .dart .elm .vue .svelte .css
    .scss .sass .less .tf .nix .mk .cmake .proto .graphql .gql .zig .nim .v .sv .vhd .asm .s""".split()
)
# A version-control store is the history of the files, not one of them.
_VERSION_CONTROL_STORES = frozenset({".git", ".hg", ".svn", ".bzr"})
# A Product under construction declares surfaces before it writes them: such a
# surface is not read and does not make the report invalid. A path the caller
# names that does not exist, and a run that reads no authored page, only the
# Product Definition or nothing, do.
NOT_YET_WRITTEN = "declared, not yet written"
# A declared page the names record lists, which was written and read, and is not there now.
DECLARED_GONE = "declared, and gone: the names record lists it, so it moved or was removed"
NAMED_ABSENT = "named path does not exist"
READ_NOTHING = "no authored page read"
BASIS_UNREAD = "a predicate cannot resolve the citations into the basis's standards: "
BASIS_WANTED = "the basis's standards are not read"
PLACEHOLDER_NOTE = "a template's placeholder, which names no place until it is replaced, so not read"

# The Adoption clause of Reference binding: the rule is a predicate over a
# Product's pages once the Product records, in its definition, that it has
# adopted the rule; until then the report is a measure.
RULE_NAME = "reference-binding"
MEASURE = "measure: this Product has not recorded adoption of the reference rule"

GENERATED_REGION_MARKERS = (
    ("<!-- frame-common:start -->", "<!-- frame-common:end -->"),
    ("<!-- frame-index:start -->", "<!-- frame-index:end -->"),
)
_THIRD_PARTY_NAME = re.compile(r"^(?:LICEN[CS]E|COPYING|NOTICE)(?:[.-][A-Za-z0-9.]+)?$")
# A file the Product's attribute files mark generated (`.gitattributes`).
_ATTRIBUTES_FILE = ".gitattributes"
_GENERATED_ATTRIBUTE = "linguist-generated"
_EVIDENCE_ATTRIBUTE = "stdo-evidence"
_PACKAGE_MANIFESTS = frozenset({"package.json", "pyproject.toml", "Cargo.toml"})
_PLUGIN_DIRECTORIES = frozenset({".claude-plugin", ".codex-plugin"})
# A release's record: the release note the manager's installed-release
# manifest designates (its installed and source paths), or a changelog.
_RELEASE_NOTE = re.compile(
    r"(?:^|/)(?:release/release-note\.md|releases/v?\d+\.\d+\.\d+(?:-rc\.\d+)?\.md"
    r"|(?:CHANGELOG|CHANGES|RELEASE[-_]NOTES?)(?:\.[A-Za-z]+)?)$",
    re.IGNORECASE,
)

# --- Patterns -------------------------------------------------------------

# A heading that carries a section number: "4. Name", "4 Name", "11.2 Name",
# "11.5D Name" or "5B. Name"; "3D model" and "2026-12-01 ruling" do not.
_NUMBERED_TITLE = re.compile(r"^(?:\d+(?:\.\d+)+[A-Z]?[.)]?|\d+[A-Z]?[.)]|\d+)\s")

# Release or version name: x.y.z with an optional candidate suffix, or a
# version-line name such as "release 3.3". A date written with dots is not one.
# A version after a URL-encoded slash, as in a release tag `name%2Fv3.3.0`, is one.
_VERSION = re.compile(r"(?:(?<=%2F)|(?<![\w.§]))v?\d+\.\d+\.\d+(?:-rc\.\d+|rc\d+)?(?!\w)(?!\.\d)")
_EXACT_TWO_PART = re.compile(r"v?\d+\.\d+")
_DOTTED_DATE = re.compile(r"^(?:\d{1,2}\.\d{1,2}\.\d{4}|\d{4}\.\d{1,2}\.\d{1,2})$")
# A line name ends at a sentence's full stop ("built on STDO 2.5."); a third
# part makes it an exact version, which `_VERSION` reports.
_LINE_NAME = re.compile(
    r"\b(?:STDO|[Ll]ine|[Rr]elease|[Vv]ersion|[Bb]asis)\s+v?\d+\.\d+(?!\.?\d)"
)
# A two-part version names a release only as one: with a `v` ("v3.3"), as a
# series ("3.3.x"), before a release word ("the 3.1 corrective cut", "3.3
# candidates"), before "or later", "or newer", "or earlier" or "or older"
# ("git 2.38 or later"), or after a word that a release came with or went
# with ("came with 2.38", "introduced in 2.36"). A decimal ("1.5 seconds",
# "3.5 times", "0.8 or higher"), a time and a dotted date are not versions;
# nor is a two-part number that no such word places and no name stands before
# (`_NAMED_VERSION`).
_TWO_PART = re.compile(
    r"\b(?:came|introduced|added|shipped|removed|dropped|deprecated) (?:with|in) (?P<after>\d+\.\d+)(?!\.?\w)"
    r"|(?<![\w.§%/-])(?P<version>v\d+\.\d+(?!\.?\w)|\d+\.\d+\.x\b|\d+\.\d+(?!\.?\w)(?="
    r"\s+(?:or|and) (?:later|newer|earlier|older)\b"
    r"|(?:\s+(?:corrective|stable|native|public|final|successor|minor|major|patch|development))*"
    r"\s+(?:cuts?|candidates?|releases?|lines?|series|bas(?:is|es)|constitutions?|distributions?|tags?|installs?)\b))"
)
# A two-part number directly after a name is that name's version: a word that opens with a
# capital, or holds one after small letters, such as "Python 3.13", "SQLite 3.45",
# "macOS 14.5" or "Larder 1.0" (`_named_version` sets the words that are no name). A name in
# capitals before a section's number, such as "SPEC_METHOD 4.2", "TICKETS 4" or "GLOSSARY 2",
# or before a comma and a numbered heading's number, such as "SPEC_METHOD, 9. Evidence", is a
# member's section number where the basis's member list holds the name. Where no member list
# is known, a name with an underscore, or of five capitals or more before a number with parts,
# is taken as a member's.
_NAMED_VERSION = re.compile(
    r"(?<![\w.§%/$£€@#&'’-])(?P<name>[A-Z][A-Za-z0-9+#]*|[a-z]+[A-Z][A-Za-z0-9]*)"
    r"[ \t]+v?(?P<version>\d+\.\d+)(?![\w%]|[.,]\d)"
)
_MEMBER_SECTION = re.compile(
    r"(?<![\w./#-])(?P<name>[A-Z][A-Z0-9_]+)"
    r"[ \t]+(?P<number>\d+(?:\.\d+)*)(?![\w%]|[.,]\d)"
)
_MEMBER_NUMBERED_HEADING = re.compile(
    r"(?<![\w./#-])(?P<name>[A-Z][A-Z0-9_]+)(?:\.md)?,[ \t]+(?P<number>\d+(?:\.\d+)*[A-Z]?)(?=[.)]?[ \t]+[A-Z])"
)
_MEMBER_SHAPE = re.compile(r"[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+|[A-Z]{5,}")


def _member_section(name: str, number: str, domain: "_Domain | None") -> bool:
    """Whether a name before a section's number names a member of the basis: by the basis's
    member list where it is known, else by the shape of a member's name."""
    members = domain.members if domain is not None else None
    if members is not None:
        return name in members
    return bool(_MEMBER_SHAPE.fullmatch(name)) and ("_" in name or "." in number)
# A unit or a count after a number makes it a measure, not a version.
_UNIT_AFTER = re.compile(
    r"\s*(?:%|×|°|(?:percent|per|x|times|m|km|cm|mm|kg|g|mg|l|ml|s|ms|mins?|h|hrs?|kn|knots?|metres?|meters?"
    r"|seconds?|minutes?|hours?|days?|weeks?|months?|years?|cups?|tbsp|tsp|oz|lbs?|ft|feet|miles?|mi|nm"
    r"|degrees?|points?|pts?|stars?|kWh|kW|W|V|Hz|kHz|MHz|GHz|KB|MB|GB|TB)\b)"
)
# Words that, before a number, are no name: a word every sentence may open with, a part of a
# page or of a count, a measure, and a licence, whose name holds its version.
_NOT_A_NAME = frozenset(
    """about around approximately roughly nearly almost over under above below exactly only just some
    all any most least less more up down max min maximum minimum average mean median total sum score
    rate ratio factor weight size width height length depth price cost fee fees amount value limit
    threshold level grade step steps phase phases stage stages tier part parts chapter chapters appendix
    figure fig article articles clause clauses rule rules note notes example examples annex exhibit
    schedule volume vol issue no number numbers line lines lines table rows version versions revision
    rev release releases figure section sections between from to vs versus and or nor but plus minus
    times license licence licensed""".split()
)
# A currency's code (ISO 4217) before a number of two decimal places or more, such as
# AUD 3.50, is an amount.
_CURRENCIES = frozenset(
    """AED AFN ALL AMD ANG AOA ARS AUD AWG AZN BAM BBD BDT BGN BHD BIF BMD BND BOB BRL BSD BTN BWP BYN
    BZD CAD CDF CHF CLP CNY COP CRC CUP CVE CZK DJF DKK DOP DZD EGP ERN ETB EUR FJD FKP GBP GEL GHS GIP
    GMD GNF GTQ GYD HKD HNL HTG HUF IDR ILS INR IQD IRR ISK JMD JOD JPY KES KGS KHR KMF KPW KRW KWD KYD
    KZT LAK LBP LKR LRD LSL LYD MAD MDL MGA MKD MMK MNT MOP MRU MUR MVR MWK MXN MYR MZN NAD NGN NIO NOK
    NPR NZD OMR PAB PEN PGK PHP PKR PLN PYG QAR RON RSD RUB RWF SAR SBD SCR SDG SEK SGD SHP SLE SOS SRD
    SSP STN SVC SYP SZL THB TJS TMT TND TOP TRY TTD TWD TZS UAH UGX USD UYU UZS VES VND VUV WST XAF XCD
    XOF XPF YER ZAR ZMW ZWL""".split()
)
# A bare two-part number in backticks is a version where a code name beside it
# marks it as one: a name whose words say version or what a tool needs, such
# as "`GIT_NEEDED` (`workspace.ts`) is `2.38`" or "`minNodeVersion` = `24.1`".
# "`TIMEOUT` is `1.5`" is a decimal.
_NAMED_VALUE = re.compile(
    r"`(?P<name>[A-Za-z_][A-Za-z0-9_.-]*)`(?:\s*\(`[^`]*`\))?\s*(?:is|=|:|equals)\s*`(?P<value>v?\d+\.\d+)`"
)
_VERSION_NAME_WORDS = frozenset({"version", "versions", "ver", "needed", "required", "release"})
_IDENTIFIER_WORD = re.compile(r"[A-Z]+(?=[A-Z][a-z])|[A-Z]?[a-z]+|[A-Z]+")
# An example of a form: the words that introduce one, then at most two words
# ("such as `git version 2.50.1`") and an opening quote before the value; in a list
# of examples in code spans, each one ("such as `Python 3.13`, `SQLite 3.45` or
# `Larder 1.0`").
_EXAMPLE_WORDS = r"(?:\bsuch as|\bfor example,?|\bfor instance,?|\be\.g\.,?)"
_EXAMPLE_BEFORE = re.compile(
    _EXAMPLE_WORDS + r"\s+"
    r"(?:`[^`\n]+`(?:,\s+(?:or\s+|and\s+)?|\s+(?:or|and)\s+))*"
    r"(?:[`'\"(]?[\w./:-]+\s+){0,2}[`'\"(]?$",
    re.IGNORECASE,
)
# Where an example of a form may open: each place its introducing words stand.
_EXAMPLE_OPENING = re.compile(r"(?=" + _EXAMPLE_WORDS + r")", re.IGNORECASE)


@functools.lru_cache(maxsize=1024)
def _example_openings(text: str) -> tuple[int, ...]:
    """Each place in `text` where the words that introduce an example stand, in order."""
    return tuple(match.start() for match in _EXAMPLE_OPENING.finditer(text))


def _example_before(text: str, end: int) -> bool:
    """Whether an example of a form ends at `end`: `_EXAMPLE_BEFORE.search(text[:end])`. A match opens where
    its introducing words stand, so only those places are tried, each with `end` as the text's end; the
    character before each is read as before, and no copy of the text is made."""
    openings = _example_openings(text)
    for index in range(bisect.bisect_right(openings, end) - 1, -1, -1):
        if _EXAMPLE_BEFORE.match(text, openings[index], end):
            return True
    return False


# The exact values a binding place holds, for telling an example from a copy.
_HELD_VERSION = re.compile(r"(?<![\w.])v?(\d+\.\d+\.\d+(?:-rc\.\d+)?)(?![\w]|\.\d)")
_HELD_DIGEST = re.compile(r"(?<![0-9a-fA-F])(?:[0-9a-f]{64}|[0-9a-f]{40})(?![0-9a-fA-F])")
# A release's URI, which names an exact version.
_RELEASE_URI = re.compile(r"(?:^|[/:])releases/(v?\d+\.\d+\.\d+(?:-rc\.\d+|rc\d+)?)/$")
# A version inside a file, index, artifact or identifier name, or a release URI.
_NAME_WITH_VERSION = re.compile(
    r"[A-Za-z0-9_%/.:-]*?(?:"
    r"[-_/]v?\d+[._]\d+[._]\d+(?:-?rc\.?\d+)?[A-Za-z0-9_%.-]*\.(?:json|zip|whl|txt|md|py|tar\.gz|html)"
    r"|[A-Za-z][A-Za-z0-9]*_\d+_\d+(?:_\d+)?\.md"
    r"|(?:releases|stdo-[a-z-]+)[-/]v?\d+\.\d+\.\d+(?:-rc\.\d+|rc\d+)?/"
    r")"
)
# A kebab-case identifier ending in a version, such as `policy-v1`. A
# camelCase keyword of another language, such as `stateDiagram-v2`, is not
# the Product's identifier.
_KEBAB_WITH_VERSION = re.compile(r"(?<![A-Za-z0-9_])[a-z0-9]+(?:-[a-z0-9]+)*-v\d+(?:\.\d+)?(?!\w|\.\w)")
# A file name that carries a version of one or two parts, such as `loans-v2.md` or
# `loans-v2.0.md`; three parts are `_NAME_WITH_VERSION`'s.
_FILE_WITH_VERSION = re.compile(
    r"(?<![\w/.-])[A-Za-z0-9]+(?:[-_][A-Za-z0-9]+)*[-_](?:[Vv]\d+(?:\.\d+)?|\d+\.\d+)"
    r"\.(?:md|json|txt|py|ts|js|ya?ml|html|csv|toml)(?![\w])"
)
# A version of one part named by a word that says it is one: "version 2", "revision 3",
# "rev. 2", the method's line written "STDO V3" or "STDO 3", a leading `v` standing
# alone ("SQLite v3"), and one part before "or later" or its kin ("SQLite 3 or later").
# "Release" with a capital before a one-part number names a release, as the Product's name
# does ("Release 2"); the verb in small letters names none ("release 2 boats"), nor does the
# verb that opens a sentence with its count and object ("Release 2 moorings when ...").
# Where a sentence opens: the text's start, after a sentence's end or a colon, a list
# marker, a heading's marks, a quote's mark or a table cell's bar.
_SENTENCE_OPENING = re.compile(r"(?:^|[.!?:]\s|\|)\s*(?:(?:[-*+>]|#{1,6}|\d+[.)])\s+)?[*_(\"“]*$")
_SINGLE_VERSION = re.compile(
    r"(?<![\w-])(?:[Vv]ersion|[Rr]evision|[Rr]ev\.|Release)\s+v?\d+(?!\w|\\?\.\d|-\d)"
    r"|\bSTDO\s+[Vv]?\d+(?!\w|\\?\.\d)"
    r"|(?<![\w./:-])v\d+(?![\w-]|\.\d)"
    r"|(?<![\w.§%/-])\d+(?=\s+(?:or|and) (?:later|newer|earlier|older)\b)"
)
# The rule: a protocol or scheme identifier that a schema fixes, as a field's
# only value or one of its closed set of values, is an id, and the schema is
# its binding place. The check reads a versioned identifier, such as the
# release profile `stable-v1`, as one where a JSON Schema of the Product fixes
# it with `const` or `enum` in a subschema; a value in an example, a default or
# an annotation is not fixed, and a release version is never an identifier.
_SCHEMA_DIALECT = re.compile(r"^https?://json-schema\.org/")
# Keywords whose value is a subschema, a list of subschemas or a map of them.
_SUBSCHEMA = frozenset(
    {
        "additionalProperties", "contains", "else", "if", "items", "not",
        "propertyNames", "then", "unevaluatedItems", "unevaluatedProperties",
    }
)
_SUBSCHEMA_LISTS = frozenset({"allOf", "anyOf", "oneOf", "prefixItems"})
_SUBSCHEMA_MAPS = frozenset(
    {"$defs", "definitions", "dependentSchemas", "patternProperties", "properties"}
)
# Content digests: 64-hex, 40-hex, and an abbreviated identity of 7 to 39
# lowercase hex characters holding a digit and a letter. A UUID is an
# identifier, not a digest.
_UUID = re.compile(
    r"(?<![0-9A-Fa-f])[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}(?![0-9A-Fa-f])"
)
_DIGEST64 = re.compile(r"(?<![0-9a-fA-F])[0-9a-f]{64}(?![0-9a-fA-F])")
_COMMIT40 = re.compile(r"(?<![0-9a-fA-F])[0-9a-f]{40}(?![0-9a-fA-F])")
_SHORT_HEX = re.compile(r"(?<![0-9A-Za-z_-])[0-9a-f]{7,39}(?:…[0-9a-f]{4,12})?(?![0-9A-Za-z_])")
# Positions.
_SECTION_SIGN = re.compile(r"§\s*\d+(?:\.\d+)*")
_SECTION_WORD = re.compile(r"\b[Ss]ections?\s+\d+(?:\.\d+)*\b")
# A member's numbered anchor named outside a link, such as `PAGE.md#7-scope`.
_BARE_ANCHOR = re.compile(r"(?<![\w/.-])([\w./-]*\.md)#(\d[\w-]*)")
# A part named with its number ("step 3"), or parts with a list or range of
# numbers ("conditions 1 and 2", "steps 4–7"). A plural name with one number
# counts or measures and names no part, such as a byte total "routes 169318".
_PART_NAME = (
    r"[Ss]tep|[Ii]tem|[Rr]ow|[Rr]oute|[Rr]ule|[Pp]aragraph|[Cc]lause|[Qq]uestion|[Pp]art|[Dd]iscriminator|"
    r"[Ss]tage|[Pp]hase|[Oo]bligation|[Cc]ondition|[Pp]attern|[Cc]olumn|[Bb]ullet|[Ss]entence|[Cc]laim|"
    r"[Cc]ase|[Aa]cceptance|[Ll]aw"
)
# A lettered number, such as "step 5B", is a number too.
_NUMBERED_PART = re.compile(
    r"\b(?:(?:" + _PART_NAME + r"|[Cc]riterion)\s+\d+[A-Z]?\b"
    r"|(?:(?:" + _PART_NAME + r")s|[Cc]riteria)\s+\d+\b"
    r"(?=\s*(?:,|–|-|\band\b|\bor\b|\bto\b|\bthrough\b)\s*\d))"
)
# An ordinal word names a position only with a part of a page or table. With
# a step, route or line it describes an order of work ("once its first step
# is done", "say so in your first line"), and after "a" or "an" it counts.
# A number word may stand between ("the last two rows"), and the opening,
# closing and final part of a section is a position too.
_ORDINAL_WORD = (
    r"(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|last|final|closing|opening|penultimate)"
)
_NUMBER_WORD = r"(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)"
_PAGE_PARTS = (
    r"(?:rows?|items?|sections?|paragraphs?|bullets?|clauses?|sentences?|columns?|"
    r"parts?|headings?|subsections?|cases?|claims?)"
)
_ORDINAL = re.compile(
    r"(?<![-\w])(?<!\ba )(?<!\bA )(?<!\ban )(?<!\bAn )" + _ORDINAL_WORD + r"(?:\s+" + _NUMBER_WORD + r")?\s+"
    + _PAGE_PARTS + r"\b",
    re.I,
)
# Any kind of thing named by its place in a list a direction points to: "the
# first decision listed below", "the last two rules given above". "The decision
# listed below" names its kind, not a place, and is not one.
_ORDINAL_LISTED = re.compile(
    r"(?<![-\w])(?<!\ba )(?<!\bA )(?<!\ban )(?<!\bAn )(?P<position>(?i:"
    r"(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|last|penultimate)"
    r"(?:\s+" + _NUMBER_WORD + r")?\s+(?!" + _PAGE_PARTS + r"\b)[\w-]+(?:\s+[\w-]+)?\s+"
    r"(?:listed|given|shown|named|stated|written)\s+(?:above|below)))\b"
)
# A law, acceptance line, step or other part of a named element, by its place
# among its kind: only where the element is named, by its id or member's name
# and "'s", by a link and "its" or "whose", or after it with "of"; "the first
# step for a ticket" and "a second requirement surface" name no element.
# "closing" and "opening" here are no positions: a closing condition is the
# condition on which work closes.
_PART_OF_ELEMENT = (
    r"(?P<position>(?i:(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|last|penultimate)"
    r"(?:\s+" + _NUMBER_WORD + r")?\s+"
    r"(?:acceptance\s+lines?|acceptances?|laws?|conditions?|steps?|criteri(?:on|a)|obligations?|"
    r"requirements?|checks?|rules?|premises?|questions?|stages?|phases?)))\b"
)
_ELEMENT_PARTS = (
    re.compile(r"(?:\b[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)+|\b[A-Z][A-Z0-9_]{2,})['’]s\s+" + _PART_OF_ELEMENT),
    # after a link's end: its destination bare or in angle brackets, perhaps with a title
    re.compile(
        r"\]\((?:<[^<>\n]*>|[^)\s]*)(?:\s+(?:\"[^\"]*\"|'[^']*'|\([^()]*\)))?\)(?:['’]s|,?\s+(?i:its|whose))\s+"
        + _PART_OF_ELEMENT
    ),
    re.compile(
        r"(?<![-\w])" + _PART_OF_ELEMENT + r"\s+of\s+(?=\[|[A-Z][A-Z0-9_]{2,},|[A-Z][A-Z0-9]*-[A-Z0-9])"
    ),
)
# A neighbour by adjacency ("the preceding section", "the next column") names a
# place on the page, not the thing, and so does a direction after a common noun
# (see _DIRECTION). The next step of a process names no place. An item, entry or
# cell is as often data as a part of a page ("the next entry" of a log), so only
# a direction makes it a place.
_STRUCTURE = (
    r"(?:paragraphs?|rows?|sentences?|columns?|bullets?|sections?|subsections?|tables?|lists?|clauses?)"
)
_ADJACENT = re.compile(r"(?<![-\w])(?:preceding|following|next|previous)\s+" + _STRUCTURE + r"\b", re.I)
# A thing named by its place in a declared list, whatever its kind: "the first decision
# each judgment lists", "the value listed first", "the first listed value", "the first
# value of the enum". An order in a list carries no meaning; the thing is named by its
# name. An ordinal with a verb that is no relative clause ("the first step lists the
# inputs") and an order of work ("the first decision of a run") are not one.
_LIST_ORDINAL = r"(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|last|penultimate)"
_LIST_ORDER = re.compile(
    r"(?<![-\w])(?<!\ba )(?<!\bA )(?<!\ban )(?<!\bAn )(?P<position>(?i:" + _LIST_ORDINAL
    + r"(?:\s+" + _NUMBER_WORD + r")?\s+(?:"
    r"listed\s+[\w-]+"
    r"|[\w-]+(?:\s+[\w-]+)?\s+(?:(?:that|which)\s+)?(?:each|every|the|its|their|this|that|an?)\s+"
    r"(?:[\w-]+\s+){0,2}?(?:lists|listed)"
    r"|[\w-]+\s+(?:in|of)\s+(?:the|its|their|this|that|each|an?)\s+(?:[\w-]+\s+)?(?:list|array|enum|enumeration|sequence)"
    r")|[\w-]+\s+listed\s+" + _LIST_ORDINAL + r"))\b"
)
# An element that carries an id, such as a requirement, family or scenario, is cited
# by its id, so an ordinal with its kind names it by its place ("the second requirement",
# "the 2nd family"), as does a direction ("the requirement above", "the decisions below").
_ELEMENT_KINDS = (
    r"requirements?|famil(?:y|ies)|scenarios?|ADRs?|acceptance\s+criteri(?:on|a)|criteri(?:on|a)"
)
# A direction after a determiner and a common noun, whatever the noun ("the table
# below", "the rule above", "the four above", "the decisions listed below", "the
# drift locks (below)"), stands for what it cites and names it by its place. A
# capitalised name, an id, a link or code before the direction names the thing
# ("the Upward propagation check above"), and above or below before an object, a
# determiner, a pronoun, a relative pronoun, a number, a name, a link or code, is a preposition
# ("below the cutoff", "above every level", "below Goals", "the level below which"),
# after "or" or "and" a comparison ("the minimum or above"), and after a predicate a
# place of a quantity ("the level is below minimum"): none is one.
_DETERMINER = r"(?:the|this|that|these|those|each|every|both|all)"
_OBJECT = (
    r"(?:the|a|an|this|that|these|those|each|every|all|any|its|their|it|them|one|our|your"
    r"|which|whom|whose|\d)"
)
# A word of the noun phrase: in small letters, and no determiner, which opens the next phrase.
_COMMON_WORD = r"(?!(?:" + _DETERMINER[3:-1] + r"|a|an)(?![-\w]))[a-z][\w-]*"
# The word before the direction: no conjunction, after which the direction is a comparison,
# and no predicate, after which it places a quantity ("the level is below minimum", "the
# stock stays above zero").
_PREDICATE = (
    r"(?:or|and|nor|is|are|was|were|be|been|being|stays?|stayed|remains?|remained|falls?|fell"
    r"|drops?|dropped|rises?|rose|goes|went|lies|sits?|sat|stands?|stood)"
)
_LAST_WORD = r"(?!" + _PREDICATE + r"(?![-\w]))" + _COMMON_WORD
_DIRECTION = re.compile(
    r"(?<![-\w`])(?i:" + _DETERMINER + r")\s+(?P<position>(?:" + _COMMON_WORD + r"\s+){0,3}" + _LAST_WORD + r"\s+"
    # its object may be code, masked as _MASK (a word joiner), or a link, which names its object
    r"(?:\((?:above|below)\)|(?:above|below)(?![-\w])(?!\s+(?:(?i:" + _OBJECT + r")(?![-\w])|[A-Z`\[\u2060]))))"
)
_ORDINAL_ELEMENT = re.compile(
    r"(?<![-\w])(?i:the|its|their)\s+(?P<position>(?i:" + _ORDINAL_WORD[3:-1] + r"|\d+(?:st|nd|rd|th))"
    r"(?:\s+" + _NUMBER_WORD + r")?\s+(?i:" + _ELEMENT_KINDS + r"))\b"
    r"(?!\s+(?:surfaces?|files?|pages?|sets?|kinds?|classes|class|waves?|templates?|records?|carriers?))"
)
# A direction that alone identifies what it cites: after "as" or "see", or a
# pronoun or "is" with a word that says the text is there. A direction after
# what the thing is ("Faithful refinement, defined above") is not one.
_BARE_DIRECTION = re.compile(
    r"(?<![-\w])(?P<position>(?:as|see)\s+(?:(?:stated|described|listed|given|shown|noted)\s+)?(?:above|below)"
    r"|(?:those|these)\s+(?:stated|described|listed|given|shown|noted)\s+(?:above|below)"
    r"|(?:is|are)\s+stated\s+(?:above|below))\b",
    re.I,
)
# REPAIR11 A9's positions, each one pattern. A section named by its number alone after a
# word that cites it, "as described in 4.2" or "see 3.1"; a decimal no such word places, or
# one a unit follows, is a value.
_BARE_SECTION = re.compile(
    r"(?<![-\w])(?P<position>(?i:(?:described|stated|defined|given|set\s+out|explained|specified|noted|listed|shown)"
    r"\s+(?:in|at|under|by)|see|per)\s+\d+(?:\.\d+)+)(?![\w.]|\s*(?:%|percent\b|(?:m|km|cm|mm|kg|g|s|ms|min|h|kn"
    r"|knots|metres|meters|seconds|hours|days|times|MB|GB|KB)\b))"
)
# "The former" and "the latter" standing for a thing named before it: before a mark or a
# verb. Before a noun they are adjectives ("the former harbour master", "the latter half"),
# and a line's end is no mark, since the noun may open the next line.
_FORMER_LATTER = re.compile(
    r"(?<![-\w])(?i:the)\s+(?P<position>(?i:former|latter))\b(?=\s*[.,;:)!?]|\s+(?:is|are|was|were|applies"
    r"|apply|holds|hold|governs|govern|wins|win|takes|take|names|name|means|mean|requires|require|needs|need|has"
    r"|have|can|may|must|will|would|should|does|do|covers|cover|sets|set|stays|remains|follows)\b)"
)
# A part of a page placed by another place: "the paragraph before", "the paragraph after the
# trial table", "the table above the requirements", "the paragraph below this one". With no
# object, "above" and "below" are _DIRECTION's. An item is as often data as a part of a page.
_PAGE_PART = r"(?:paragraphs?|rows?|sentences?|columns?|bullets?|sections?|subsections?|tables?|lists?|clauses?|examples?|figures?)"
_PLACE_VERBS = (
    r"(?:is|are|was|were|says|states|holds|lists|names|gives|shows|sets|explains|describes|defines|requires"
    r"|covers|governs|applies|notes|reads)"
)
_PART_PLACED = re.compile(
    r"(?<![-\w`])(?i:the|this|that|these|those|its|whose)\s+(?P<position>(?i:" + _PAGE_PART + r")\s+(?:"
    # "before" and "after" place a part only by a place: none, a pronoun for a part, a part of a
    # page, a name, a link or code; "the table before anything else" and "the rows after the
    # run" are times
    r"(?i:before|after)(?=\s*(?:[.,;:)!?]|$)|\s+" + _PLACE_VERBS + r"\b|\s+(?:it|them|these|those|this\s+one)\b"
    r"|\s+(?i:the|this|that|its|their)\s+(?:[\w-]+\s+){0,2}?(?i:" + _PAGE_PART + r"|steps?|items?|" + _ELEMENT_KINDS
    + r")(?![-\w])|\s+[A-Z`\[\u2060])"
    r"|(?i:above|below)(?=\s+(?:(?i:" + _OBJECT + r")(?![-\w])|[A-Z`\[\u2060]))))"
)
# An element or a part of a page placed by what follows or precedes it: "the requirement that
# follows". "Follows from" is logic, and "the step that follows" an order of work.
_PART_FOLLOWING = re.compile(
    r"(?<![-\w])(?i:the|this)\s+(?P<position>(?i:" + _ELEMENT_KINDS + "|" + _PAGE_PART
    + r")\s+(?:that|which)\s+(?i:follows?|precedes?))\b(?!\s+from\b)"
)
# A place in the page by its distance: "earlier in this page", "later in the section".
_PAGE_DISTANCE = re.compile(
    r"(?<![-\w])(?P<position>(?i:earlier|later|further\s+(?:up|down))\s+(?:in|on)\s+(?i:this|the)\s+"
    r"(?i:page|section|document|member|file|table|list|chapter|paragraph))\b"
)
# A thing placed by "later on" or "earlier on" after its noun, "the waiver later on": no
# object follows, as it does in "later on your PATH".
_LATER_ON = re.compile(
    r"(?<![-\w])(?i:the)\s+(?P<position>[a-z][\w-]*\s+(?:later|earlier)\s+on)\b"
    r"(?!\s+(?:(?i:" + _OBJECT + r")(?![-\w])|[A-Z`\[\u2060]))"
)
# A JSON Pointer in prose that names a member of a list by its index.
_POINTER_INDEX = re.compile(r"(?<![\w/#])(?P<position>#/(?:[\w.~-]+/)*\d+(?:/[\w.~-]+)*)(?![\w/])")
_LINES = re.compile(r"\blines?\s+\d+(?:\s*(?:-|–|to)\s*\d+)?\b(?!\.\d)")
_PLACING = (_FORMER_LATTER, _PART_PLACED, _PART_FOLLOWING, _PAGE_DISTANCE, _LATER_ON, _POINTER_INDEX)
_LINE_ANCHOR = re.compile(r"#L\d+(?:-L?\d+)?\b")
# A line range written as an anchor's lines without the anchor, "L10-L20".
_LINE_PAIR = re.compile(r"(?<![\w#/-])L\d+-L\d+\b")
_PATH_LINE = re.compile(
    r"\b[\w./-]+\.(?:md|py|ts|tsx|js|jsx|json|ya?ml|toml|txt|html|sh|rs|go):\d+(?:[-:]\d+)?\b"
)
_JSON_STRING = re.compile(r'"((?:[^"\\]|\\.)*)"')
# A declared id: a `urn:` name, and the field names under which a declaring
# JSON document holds an id. A masked id is replaced by a character that is
# neither a word character nor white space, so no pattern reads into it.
_URN = re.compile(r"(?<![\w.:/-])urn:[A-Za-z0-9][A-Za-z0-9-]{0,31}:[^\s`'\"|<>()\[\]{}]+")
_ID_FIELD = re.compile(r"^(?:id|[A-Za-z0-9]+(?:_[A-Za-z0-9]+)*_id)$")
_MASK = "⁠"
DECLARING_PLACES = frozenset({"binding-place", "located-binding-place", "generated-record"})
# The method's release named in a name or text: `stdo-v3.3.0`, `stdo-3.3.0-rc.7`,
# `STDO 3.3.0`, `stdo_3_3_0`, a release URI `stdo://releases/<cut>/` and a
# version-line selector `stdo://channels/<line>`.
_METHOD_RELEASE_NAME = re.compile(
    r"(?i)(?<![A-Za-z0-9])stdo[-_ ]?v?\d+[._]\d+[._]\d+(?:-?rc[._]?\d+)?(?![0-9])|stdo://(?:releases|channels)/"
)
# The version a method release name carries.
_METHOD_RELEASE_VERSION = re.compile(
    r"(?i)(?<![A-Za-z0-9])stdo(?:[-_ ]?|://(?:releases|channels)/)v?(\d+[._]\d+(?:[._]\d+)?(?:-?rc[._]?\d+)?)(?![0-9])"
)
# The place of the basis in a Product Definition: the only place the method's
# release identity is lawful.
BASIS_PATH = ("constitution", "stdo")
# A name that is a release name alone: `release-3.3.0`, `basis-v3.3.0`, `v3.3.0`.
_RELEASE_NAME_ONLY = re.compile(
    r"(?i)^(?:(?:release|basis|stdo|cut|version)[-_]?)?v?\d+[._]\d+[._]\d+(?:-?rc[._]?\d+)?$"
)


# Domain text. A numbered part ("clause 4.2", "Rule 5", "step 2"), a section or line named
# by the word, an ordinal part ("the first row") and a version named by a word ("version 2",
# "revision 3") name a place of the Product or the method unless the sentence names whose
# they are and that owner is an outside thing: after it, "of" and an owner of two words or
# more ("clause 4.2 of the marina design standard", "version 2 of its paper shopping list",
# not "version 2 of the policy", whose lone noun may be the Product's own); before it, the
# owner as the noun it qualifies ("freezer section 2", "insurance policy version 2"), or
# as the subject of a verb of having ("a recipe card lists step 1"); a version's owner also
# set off by commas ("the harbour bylaws of 2019, revision 3,"); and a step or other part
# counted earlier in its sentence ("moors a vessel in two steps; in step 2"). An owner is a
# place of the Product or the method where it holds a link, code, a path or file name, a
# name in capitals, the Product's name, the words of a heading of the Product, or a word
# that names a part of a page or a Product's element; a version's owner also where it holds
# a capitalised or hyphenated name, which names software, or a word that names a release.
# The section sign, an ordinal of a requirement, family, scenario or criterion, a version
# with "v", two parts or "or later", and a direction are never domain text; a direction
# after a file or folder names a place in the file system, not in a page.
@dataclass(frozen=True)
class _Domain:
    """What names a place of this Product beyond the words every Product shares: its name
    and the titles of its headings, each in small letters, words separated by one space."""

    names: frozenset[str] = frozenset()
    product: str = ""
    # The basis's members, each standard's name, where a basis or the method's own tree is known.
    members: frozenset[str] | None = None


_OWNER_WORDS = frozenset(
    """page pages table tables list lists section sections subsection subsections paragraph
    paragraphs row rows column columns heading headings bullet bullets item items member members
    procedure procedures requirement requirements family families scenario scenarios criterion
    criteria specification specifications definition definitions product products file files
    document documents template templates method""".split()
)
_VERSION_OWNER_WORDS = frozenset(
    """page pages product products release releases method basis standard standards member members
    specification definition line lines cut cuts candidate candidates package packages library
    libraries tool tools software app application applications""".split()
)
_DETERMINERS = frozenset("the a an this that these those its their our your his her each every".split())
_PREPOSITIONS = frozenset("in at on from into under per by with for within inside".split())
_PRONOUNS = frozenset("i we you they he she it them us him who which what".split())
# Words that join or qualify a clause: never a noun of an owner, and no place an owner starts.
_JOINING = frozenset(
    """and or nor but so then than if when where while as to of see is are was were be been
    being not also only just even here there now""".split()
)
# Words that, before a part, are what one does with it, never the thing it belongs to.
_DOING = frozenset(
    """follow see read check apply use repeat skip do run perform complete finish start begin
    satisfy meet cite implement govern cover define state describe say keep obey""".split()
)
_HAVING = frozenset("has have had holds hold held lists list listed shows show carries carry contains contain".split())
# Verbs that end an owner named after "of": "section 10 of the guide says" names the guide.
_SAYING = frozenset(
    """says states requires describes defines gives covers governs applies follows shows explains
    sets notes reads checks decides names needs takes uses runs keeps makes allows permits forbids
    specifies provides lists holds has""".split()
)
_NUMBER_WORDS = frozenset("two three four five six seven eight nine ten eleven twelve".split())
_WORD_TOKEN = re.compile(r"[A-Za-z][\w'’-]*|\S")
# an owner ends at a mark, a sentence's end or the end of the code span it stands in
_OWNER_END = re.compile(r"[,;:!?()`]|\.(?:\s|$)")
_AFTER_PART = re.compile(r"^(?:\.\d+)*[A-Z]?\s+of\s+")
_FILE_PLACE = re.compile(r"(?i)\b(?:files?|folders?|director(?:y|ies))\s+\(?(?:above|below)\)?$")
_VERSION_WORD = re.compile(r"(?i)^(?:version|revision|rev\.|release)\s")
_LATER = re.compile(r"^\s+(?:or|and)\s+(?:later|newer|earlier|older)\b")


def _owner_words(phrase: str) -> str:
    return " ".join(re.findall(r"[a-z0-9]+", phrase.lower()))


def _owner_place(phrase: str, domain: _Domain, version: bool) -> bool:
    """Whether an owner names a place of the Product or the method (see Domain text)."""
    if re.search(r"[\[\]`/\u2060]|\.(?:md|json|txt|py|ts|js|html)\b|\b[A-Z][A-Z0-9_]{2,}\b", phrase):
        return True
    words = _owner_words(phrase)
    if set(words.split()) & (_VERSION_OWNER_WORDS if version else _OWNER_WORDS):
        return True
    if version and re.search(r"\b[A-Z]|\w-\w|[A-Za-z]\d", phrase):
        return True
    # a heading's title of two words or more anywhere in the owner, one word only as the
    # whole owner ("the marina design standard" names no heading "Design")
    padded = f" {words} "
    if domain.product and f" {domain.product} " in padded:
        return True
    return any(f" {name} " in padded if " " in name else name == words for name in domain.names)


def _strip_determiners(words: list[str]) -> list[str]:
    while words and words[0].lower() in _DETERMINERS:
        words = words[1:]
    return words


def _owner_after(text: str, end: int) -> str | None:
    """The owner named after a part with "of"; "" where "of" names no owner of its own;
    None where no "of" follows."""
    after = _AFTER_PART.match(text[end:])
    if after is None:
        return None
    rest = text[end + after.end():]
    stop = _OWNER_END.search(rest)
    words: list[str] = []
    for word in rest[: stop.start() if stop else len(rest)].split()[:6]:
        if word.lower() in (_JOINING - {"of"}) | _SAYING:
            break
        words.append(word)
    words = _strip_determiners(words)
    # a lone noun ("of the policy", "of the guide") names a thing the text has introduced,
    # which may be the Product's own; a qualified one names its own thing
    if len(words) < 2 and not re.search(r"[\[`/\u2060]|\.md\b|\b[A-Z][A-Z0-9_]{2,}\b", " ".join(words)):
        return ""
    return " ".join(words)


def _owner_before(before: str, version: bool, having: bool = True) -> str | None:
    """The owner named before a part: the noun it qualifies, after a determiner or a
    preposition (a version's also after a verb), or the subject of a verb of having."""
    tokens = _WORD_TOKEN.findall(before)
    collected: list[str] = []
    index = len(tokens) - 1
    while index >= 0 and len(collected) < 3:
        token = tokens[index]
        plural = token.endswith("s") and not token.endswith(("ss", "us", "is"))
        if (
            re.fullmatch(r"[a-z][a-z-]*", token)
            and token not in _DETERMINERS | _PREPOSITIONS | _PRONOUNS | _DOING | _HAVING | _JOINING
            and not plural
        ):
            collected.insert(0, token)
            index -= 1
            continue
        break
    stop = tokens[index] if index >= 0 else ""
    if collected:
        if any(word in _DOING for word in collected):
            return None
        word = re.fullmatch(r"[A-Za-z][\w'’-]*", stop) is not None
        if not stop or not word or stop.lower() in _DETERMINERS | _PREPOSITIONS:
            return " ".join(collected)
        if version and re.fullmatch(r"[a-z]+s", stop):
            return " ".join(collected)
        return None
    if having and stop in _HAVING:
        return _owner_before(" ".join(tokens[:index]), version, having=False)
    return None


_SPACE = re.compile(r"\s")


def _words_before(text: str, end: int, count: int = 8) -> int:
    """Where `_owner_before` may start reading the text before `end` and find the words it finds in
    `text[:end]`: after white space, with `count` words or more after it, or the text's start. No word of
    `_WORD_TOKEN` holds white space, so the words after white space are the text's last words, and the
    owner is read from the last five."""
    start = max(0, end - 64 * count)
    while start:
        space = _SPACE.search(text, start, end)
        if space is not None and len(_WORD_TOKEN.findall(text, space.end(), end)) >= count:
            return space.end()
        start = max(0, start - (end - start))
    return 0


def _appositive_owner(text: str, start: int, end: int) -> str | None:
    """A version's owner set off by commas: "the harbour bylaws of 2019, revision 3,"."""
    if not re.match(r"\s*,", text[end:]):
        return None
    owner = re.search(
        r"(?:^|[.;:!?]\s+|`)(?:(?i:the|a|an|its|their)\s+)?"
        r"(?P<owner>[a-z][\w-]*(?:\s+(?:[a-z][\w-]*|\d+))*),\s*$",
        text[:start],
    )
    return owner["owner"] if owner else None


_SENTENCE_END = re.compile(r"[.!?](?:\s+|$)")


def _sentence_start(text: str, end: int) -> int:
    """Where the last sentence of `text[:end]` opens: the last piece `_SENTENCE_END` splits `text[:end]`
    into is `text[_sentence_start(text, end):end]`. A sentence's end opens with a mark no white space it
    holds can be, so each end a window finds is the text's own, and the last of them is the text's last."""
    start = end
    while True:
        start = max(0, start - 256 if start == end else 2 * start - end)
        last = None
        for last in _SENTENCE_END.finditer(text, start, end):
            pass
        if last is not None:
            return last.end()
        if start == 0:
            return 0


def _counted(text: str, start: int, part: str) -> bool:
    """Whether the sentence before a numbered part counts parts of its name: "in two steps"."""
    sentence = text[_sentence_start(text, start):start]
    name = part.lower()
    return re.search(
        r"(?i)\b(?:\d+|" + "|".join(sorted(_NUMBER_WORDS)) + r")\s+" + re.escape(name) + r"s\b", sentence
    ) is not None


# A lettered or roman label after point, item, clause or criterion, placed by "of" and what
# follows it, such as "point (iii) of the safety page": a label is the element's id only in the
# section that writes it, so one placed by a page or section of the Product or by a member names
# a place. A label of an outside thing ("clause (b) of the Harbours Act") is domain text, and
# one placed by a link, like "premise (c) of" a link, is not resolved.
_LABEL_PART = re.compile(r"(?:[Pp]oints?|[Ii]tems?|[Cc]lauses?|[Cc]riteri(?:on|a))\s+\((?:[a-z]|[ivx]{2,4})\)")
_LABEL_OF = re.compile(r"(?<![\w-])" + _LABEL_PART.pattern + r"(?=\s+of\s)")
_LABEL_ADVICE = (
    "give the element an id where it is written, such as a list item opening `- ID:` or "
    "`<a id=\"…\"></a>`, and cite that id: a label is the element's id only in the section that "
    "writes it, so one placed by another page, section or member names a place"
)


def _label_owner(text: str, end: int) -> tuple[str, int]:
    """The owner "of" names after a label that ends at `end`, and the offset where its words
    end; ("", end) where a link places it or no words follow."""
    after = re.match(r"\s+of\s+", text[end:])
    if after is None:
        return "", end
    begin = end + after.end()
    rest = text[begin:]
    if re.match(r"\[|<a\s", rest):
        return "", end
    stop = _OWNER_END.search(rest)
    words: list[str] = []
    finish = begin
    for word in re.finditer(r"\S+", rest[: stop.start() if stop else len(rest)]):
        if len(words) == 6 or word.group(0).lower() in (_JOINING - {"of"}) | _SAYING:
            break
        words.append(word.group(0))
        finish = begin + word.end()
    words = _strip_determiners(words)
    return (" ".join(words), finish) if words else ("", end)


def _label_place(text: str, end: int, domain: _Domain | None) -> bool:
    """Whether a label placed by "of" names a place of the Product or the method: its owner is
    a page or section, a member or another place of the Product (see Domain text)."""
    owner, _ = _label_owner(text, end)
    return bool(owner) and _owner_place(owner, domain or _Domain(), version=False)


def _position_advice(kind: str, value: str) -> str:
    """The advice that fits a position's case, or "" for the kind's own."""
    if kind == "ordinal" and _LABEL_PART.fullmatch(" ".join(value.split())):
        return _LABEL_ADVICE
    if kind == "numbered-anchor" and value.startswith("<a "):
        return _NUMBERED_ALIAS_ADVICE
    return ""


# The anchor of a numbered heading, such as `2-notes`; a date's anchor, such as
# `2026-12-01-owner-ruling`, opens with four digits and is none. A number with a letter, as in
# `115a-the-runtime-owns` or `3d-printing`, is a section number only where the page holds the
# words without it: "5B. Name" is a numbered heading, "3D printing" a heading's words.
_NUMBERED_ANCHOR = re.compile(r"^\d{1,3}[a-z]?-")
_NUMBERED_DIGITS = re.compile(r"^\d{1,3}-")


def _numbered_anchor(anchor: str, held: Iterable[str] | None = None) -> bool:
    """Whether an anchor is a numbered heading's: its number of digits alone, or with a letter
    where `held`, the names its page holds, holds the words without the number."""
    if _NUMBERED_DIGITS.match(anchor):
        return True
    return bool(_NUMBERED_ANCHOR.match(anchor)) and held is not None and (
        _NUMBERED_ANCHOR.sub("", anchor, count=1) in held)
_NUMBERED_ALIAS_ADVICE = (
    "remove this alias and cite the heading by its present anchor: a heading names its section without a "
    "number, so a numbered anchor is kept as no alias"
)


def _domain_text(pattern: re.Pattern[str], text: str, match: re.Match[str], domain: _Domain | None) -> bool:
    """Whether one match of a position or version pattern is domain text (see Domain text)."""
    if pattern is _LABEL_OF:
        return not _label_place(text, match.end(), domain)
    if domain is None:
        return False
    if pattern is _DIRECTION:
        return _FILE_PLACE.search(match.group("position")) is not None
    version = pattern is _SINGLE_VERSION
    if version and (not _VERSION_WORD.match(match.group(0)) or _LATER.match(text[match.end():])):
        return False
    if pattern not in (_SINGLE_VERSION, _SECTION_WORD, _NUMBERED_PART, _ORDINAL, _LINES):
        return False
    start, end = match.span()
    owner = _owner_after(text, end)
    if owner == "":
        return False
    if owner is None:
        owner = _owner_before(text[_words_before(text, start):start], version)
    if owner is None and version:
        owner = _appositive_owner(text, start, end)
    if owner is None:
        part = match.group(0).split()[0]
        return pattern is _NUMBERED_PART and _counted(text, start, part)
    return not _owner_place(owner, domain, version)


# --- Definition ----------------------------------------------------------


@dataclass(frozen=True)
class Surfaces:
    definition: Path
    root: Path
    surfaces: tuple[tuple[str, Path], ...]
    records: tuple[Path, ...]
    bootstrap_targets: frozenset[Path]
    located: tuple[tuple[Path, str], ...] = ()
    basis_values: frozenset[str] = frozenset()
    fixtures: tuple[Path, ...] = ()
    basis: str = ""
    dependencies: tuple[tuple[Path, str], ...] = ()
    adoption_recorded: bool = False
    # Each declared surface or located page that is reached through a symlink,
    # with the reason: such a report is invalid.
    problems: tuple[tuple[Path, str], ...] = ()
    # The Product Definitions the definition locates: itself and each one its
    # composition names inside product.source_project.
    definitions: frozenset[Path] = frozenset()
    # Each declared surface or located page not yet written, as in a Product
    # under construction: listed as not read.
    unwritten: tuple[Path, ...] = ()
    # The repository of the method's source, `constitution.stdo.source.repository`: a URL
    # into it names a release of the method.
    method_repository: str = ""


def _local_reference(reference: Any, root: Path, where: str) -> Path | None:
    if not isinstance(reference, str) or not reference:
        return None
    parsed = urlparse(reference)
    if parsed.scheme or parsed.netloc:
        return None
    value = unquote(parsed.path)
    if not value:
        return None
    candidate = Path(value)
    if candidate.is_absolute():
        raise StdoError(f"Product Definition {where} must be relative: {reference!r}")
    lexical = Path(os.path.normpath(root / candidate))
    if _within(lexical, root) and _through_symlink(lexical, root):
        # a symlink below the root is not followed: the path is the one written, which no reader reads
        return lexical
    resolved = (root / candidate).resolve()
    try:
        resolved.relative_to(root)
    except ValueError as exc:
        raise StdoError(
            f"Product Definition {where} escapes product.source_project: {reference!r}"
        ) from exc
    return resolved


def _declared_problem(reference: Any, root: Path) -> tuple[Path, str] | None:
    """A declared path that is reached through a symlink or is not yet written."""
    if not isinstance(reference, str) or not reference:
        return None
    parsed = urlparse(reference)
    if parsed.scheme or parsed.netloc or not unquote(parsed.path):
        return None
    current = root
    for part in Path(unquote(parsed.path)).parts:
        current = current / part
        if current.is_symlink():
            return current, "symlink"
    if not _exists(Path(os.path.normpath(current)), root):
        return current, NOT_YET_WRITTEN
    return None


def definition_surfaces(
    path: Path | str, moved: tuple[Path, Path] | None = None, roles: _fields.FieldRoles | None = None
) -> Surfaces:
    """The authored surfaces and record roots one Product Definition declares; with `moved`, an
    old page and its new place, as it declares them once each field that locates the old page
    names the new one, the fields `roles` gives (`reference_fields.for_basis`), else the shipped table."""
    definition = Path(path).resolve()
    read = _page.read(definition)
    if isinstance(read, _page.NotAPage) and read.why == _page.ABSENT:
        raise StdoError(f"Product Definition does not exist: {definition}")
    try:
        if not isinstance(read, _page.Page):
            raise ValueError(_not_a_page_reason(read, True)[0])
        document = json.loads(read.text)
    except ValueError as exc:
        raise StdoError(f"Invalid Product Definition JSON at {definition}: {exc}") from exc
    if not isinstance(document, dict) or document.get("kind") != PRODUCT_DEFINITION_KIND:
        raise StdoError(f"Not an STDO Product Definition: {definition}")
    product = document.get("product") or {}
    source = product.get("source_project") if isinstance(product, dict) else None
    parsed = urlparse(source) if isinstance(source, str) else None
    if parsed is None or parsed.scheme not in {"", "file"} or parsed.netloc not in {"", "localhost"}:
        raise StdoError(f"Product Definition has no local product.source_project: {definition}")
    root = Path(unquote(parsed.path))
    if not root.is_absolute():
        root = definition.parent / root
    root = root.resolve()
    if not root.is_dir():
        raise StdoError(f"product.source_project is not an existing directory: {root}")
    if moved is not None:
        document = _with_moved_page(document, root, *moved, roles if roles is not None else _fields.shipped())

    surfaces: list[tuple[str, Path]] = []
    problems: list[tuple[Path, str]] = []
    unwritten: list[Path] = []

    def declared(reference: Any) -> None:
        problem = _declared_problem(reference, root)
        if problem is None:
            return
        if problem[1] == NOT_YET_WRITTEN:
            if problem[0] not in unwritten:
                unwritten.append(problem[0])
        elif problem not in problems:
            problems.append(problem)

    def add(label: str, reference: Any) -> None:
        resolved = _local_reference(reference, root, label)
        declared(reference)
        if resolved is not None and (label, resolved) not in surfaces:
            surfaces.append((label, resolved))

    ticketing = document.get("ticketing") or {}
    what = document.get("what") or {}
    how = document.get("how") or {}
    add("goals", ticketing.get("goals"))
    add("intent", what.get("intent"))
    add("product", what.get("product"))
    for reference in what.get("specification") or []:
        add("specification", reference)
    for reference in how.get("common") or []:
        add("how-common", reference)
    fixtures: list[Path] = []
    for tenant in how.get("build_tenants") or []:
        if not isinstance(tenant, dict):
            continue
        for reference in tenant.get("design") or []:
            add("design", reference)
        for reference in tenant.get("implementation") or []:
            add("implementation", reference)
        tenant_root = _local_reference(tenant.get("root"), root, "build tenant root")
        for reference in tenant.get("fixtures") or []:
            resolved = _local_reference(reference, root, "check fixture")
            if resolved is None:
                continue
            if tenant_root is None or resolved == tenant_root or not _within(resolved, tenant_root):
                raise StdoError(
                    f"Product Definition check fixture must lie inside its build tenant's root: {reference!r}"
                )
            if resolved not in fixtures:
                fixtures.append(resolved)
    for basis in document.get("reference_frame_bases") or []:
        if isinstance(basis, dict):
            add("reference-frame-basis", basis.get("uri"))
    bootstrap = (document.get("constitution") or {}).get("agent_bootstrap") or {}
    targets: set[Path] = set()
    for reference in bootstrap.get("targets") or []:
        resolved = _local_reference(reference, root, "agent bootstrap target")
        if resolved is not None:
            targets.add(resolved)
            add("agent-bootstrap", reference)

    # Pages the definition locates by a field as an exact identity's binding
    # place, each with its fragment ("" for the whole page): each composition's
    # contracts, each reference-frame basis and each third-party dependency's
    # binding place.
    located: set[tuple[Path, str]] = set()
    dependencies: set[tuple[Path, str]] = set()
    for reference in what.get("dependencies") or []:
        resolved = _local_reference(reference, root, "dependency binding place")
        declared(reference)
        if resolved is not None:
            dependencies.add((resolved, unquote(urlparse(reference).fragment)))
    located |= dependencies
    references = [
        (reference, "composition contract")
        for relation in document.get("composition") or []
        if isinstance(relation, dict)
        for reference in relation.get("contracts") or []
    ] + [
        (basis.get("uri"), "reference-frame basis")
        for basis in document.get("reference_frame_bases") or []
        if isinstance(basis, dict)
    ]
    for reference, where in references:
        resolved = _local_reference(reference, root, where)
        declared(reference)
        if resolved is not None:
            located.add((resolved, unquote(urlparse(reference).fragment)))
    definitions = {definition}
    for relation in document.get("composition") or []:
        target = relation.get("product_definition") if isinstance(relation, dict) else None
        parsed_target = urlparse(target) if isinstance(target, str) else None
        if parsed_target is not None and not parsed_target.scheme and not parsed_target.netloc:
            candidate = Path(os.path.normpath(root / unquote(parsed_target.path)))
            if not _through_symlink(candidate, root):
                candidate = candidate.resolve()
            if _within(candidate, root):
                definitions.add(candidate)
    # The basis is bound once, at the definition: its version and digest are
    # exempt nowhere else.
    stdo_basis = ((document.get("constitution") or {}).get("stdo") or {}).get("basis") or {}
    basis_values: set[str] = set()
    match = _RELEASE_URI.search(str(stdo_basis.get("uri", "")))
    if match:
        basis_values |= {match[1].removeprefix("v"), "v" + match[1].removeprefix("v")}
    if isinstance(stdo_basis.get("manifest_sha256"), str):
        basis_values.add(stdo_basis["manifest_sha256"])

    records: list[Path] = []
    # Each place the definition declares that the check does not read, with what it is.
    exempting: list[tuple[Path, str]] = [(path, "check fixtures the definition declares") for path in fixtures]
    tickets = ticketing.get("tickets") or {}
    lanes = tickets.get("lanes") or {}
    for reference, what in [
        (tickets.get("root"), "the ticket root"),
        *((value, f"the ticket lane {name}") for name, value in (lanes.items() if isinstance(lanes, dict) else [])),
    ]:
        resolved = _local_reference(reference, root, "ticket root")
        if resolved is not None:
            records.append(resolved)
            exempting.append((resolved, f"{what}, a record root the definition declares,"))
    for carrier in ("comments", "sprints"):
        value = ticketing.get(carrier)
        if isinstance(value, dict):
            resolved = _local_reference(value.get("root"), root, f"{carrier} root")
            if resolved is not None:
                records.append(resolved)
                exempting.append((resolved, f"the {carrier} root, a record root the definition declares,"))
    # A place that is not read may not equal or contain a declared surface or a located
    # page the check reads: it would take that page out of the check unseen. Such a
    # definition makes the report invalid, naming both.
    must_read = [(label, path) for label, path in surfaces if label in NEVER_EXEMPT] + [
        ("located page", page) for page, _ in located
    ]
    held_by: dict[Path, list[str]] = {}
    for place, what in exempting:
        held = [
            f"{NEVER_EXEMPT.get(label, label)} {_shown(path, root)}"
            for label, path in must_read
            if path == place or _within(path, place)
        ]
        if held:
            reasons = held_by.setdefault(place, [])
            reason = f"{what} contains the declared {', '.join(dict.fromkeys(held))}"
            if reason not in reasons:
                reasons.append(reason)
    for place, reasons in held_by.items():
        problems.append((place, "; ".join(reasons)))
    adopted = ((document.get("constitution") or {}).get("stdo") or {}).get("adopted")
    return Surfaces(
        definition, root, tuple(surfaces), tuple(records), frozenset(targets),
        tuple(sorted(located)), frozenset(basis_values), tuple(sorted(fixtures)),
        str(stdo_basis.get("uri", "")), tuple(sorted(dependencies)),
        isinstance(adopted, list) and RULE_NAME in adopted,
        tuple(problems), frozenset(definitions), tuple(unwritten),
        method_repository=str(
            (((document.get("constitution") or {}).get("stdo") or {}).get("source") or {}).get("repository") or ""
        ),
    )


def standing(adoption_recorded: bool) -> str:
    """`predicate` where the Product has recorded its adoption of the rule, else `measure`."""
    return "predicate" if adoption_recorded else "measure"


# --- Walking -------------------------------------------------------------


def _within(path: Path, ancestor: Path) -> bool:
    try:
        path.relative_to(ancestor)
    except ValueError:
        return False
    return True


RECORD_ROOT = "record root the definition declares"


def _walk(surface: Path, records: tuple[Path, ...], root: Path) -> Iterable[tuple[str, Path, str]]:
    """Each entry under one declared surface: (`file`, path, ""), or (`not-read`,
    path, reason) for a record root, a version-control store or a symlink, which
    is not followed, or (`invalid`, path, reason) for an entry that is neither
    file nor directory. A surface is there by its names as written (`_exists`)."""
    if any(_within(surface, record) for record in records):
        yield "not-read", surface, RECORD_ROOT
        return
    if _through_symlink(surface, root) or not _exists(surface, root):
        return  # the definition's problems or its unwritten surfaces name it
    if surface.is_file():
        yield "file", surface, ""
        return
    if not surface.is_dir():
        yield "invalid", surface, "not a regular file or directory"
        return
    for directory, directories, files in os.walk(surface):
        here = Path(directory)
        kept = []
        for name in sorted(directories):
            candidate = here / name
            if candidate.is_symlink():
                yield "not-read", candidate, "symlink"
            elif name in _VERSION_CONTROL_STORES:
                yield "not-read", candidate, "version-control store"
            elif any(_within(candidate, record) for record in records):
                yield "not-read", candidate, RECORD_ROOT
            else:
                kept.append(name)
        directories[:] = kept
        for name in sorted(files):
            candidate = here / name
            if candidate.is_symlink():
                yield "not-read", candidate, "symlink"
            elif name in _VERSION_CONTROL_STORES:
                yield "not-read", candidate, "version-control store"
            elif candidate.is_file():
                yield "file", candidate, ""
            else:
                yield "invalid", candidate, "not a regular file or directory"


class _Attributes:
    """The `linguist-generated` and `stdo-evidence` attributes the Product's
    attribute files give a file.

    Attribute files (`.gitattributes`) under product.source_project are read as
    git reads them: a pattern without a slash matches a file's name at any
    depth below its attribute file, one with a slash matches the path relative
    to it; a deeper attribute file and a later line take precedence.
    """

    def __init__(self, root: Path) -> None:
        self.root = root
        self.rules: dict[Path, list[tuple[re.Pattern[str], bool, str, bool | None]]] = {}

    @staticmethod
    def _pattern(glob: str) -> tuple[re.Pattern[str], bool]:
        anchored = "/" in glob.rstrip("/")
        glob = glob.lstrip("/")
        out, index = "", 0
        while index < len(glob):
            if glob.startswith("**/", index):
                out, index = out + "(?:.*/)?", index + 3
            elif glob.startswith("/**", index) and index + 3 == len(glob):
                out, index = out + "/.*", index + 3
            elif glob[index] == "*":
                out, index = out + "[^/]*", index + 1
            elif glob[index] == "?":
                out, index = out + "[^/]", index + 1
            elif glob[index] == "[" and "]" in glob[index + 2 :]:
                end = glob.index("]", index + 2)
                body = glob[index + 1 : end]
                out += "[" + ("^" + body[1:] if body[:1] == "!" else body).replace("\\", "\\\\") + "]"
                index = end + 1
            else:
                out, index = out + re.escape(glob[index]), index + 1
        return re.compile(out + r"\Z"), anchored

    def _load(self, directory: Path) -> list[tuple[re.Pattern[str], bool, str, bool | None]]:
        if directory not in self.rules:
            rules: list[tuple[re.Pattern[str], bool, str, bool | None]] = []
            path = directory / _ATTRIBUTES_FILE
            text = _read_text(path) if path.is_file() and not path.is_symlink() else None
            for line in _page.lines(text or ""):
                fields = line.split()
                if not fields or fields[0].startswith("#") or fields[0].startswith("!"):
                    continue
                for attribute in fields[1:]:
                    name, _, value = attribute.partition("=")
                    bare = name.lstrip("-!")
                    if bare not in (_GENERATED_ATTRIBUTE, _EVIDENCE_ATTRIBUTE) or len(name) - len(bare) > 1:
                        continue
                    state: bool | None
                    if name.startswith("!"):
                        state = None
                    else:
                        state = not name.startswith("-") and value.lower() not in {"false", "0", "no"}
                    regex, anchored = self._pattern(fields[0])
                    rules.append((regex, anchored, bare, state))
            self.rules[directory] = rules
        return self.rules[directory]

    def _state(self, path: Path, attribute: str) -> bool:
        directories = [self.root, *(self.root / Path(*path.relative_to(self.root).parts[:depth])
                                    for depth in range(1, len(path.relative_to(self.root).parts)))]
        state: bool | None = None
        for directory in directories:
            relative = path.relative_to(directory).as_posix()
            for regex, anchored, name, value in self._load(directory):
                if name == attribute and regex.match(relative if anchored else path.name):
                    state = value
        return bool(state)

    def generated(self, path: Path) -> bool:
        return self._state(path, _GENERATED_ATTRIBUTE)

    def evidence(self, path: Path) -> bool:
        """An evidence or disposition record, which keeps the exact values it binds."""
        return self._state(path, _EVIDENCE_ATTRIBUTE)


def _read_text(path: Path) -> str | None:
    """A file's text as its page holds it (`page.read`), read once in a command; None where it is
    no readable text page."""
    read = _page.read(path)
    return read.text if isinstance(read, _page.Page) else None


def _read_page(path: Path) -> tuple[str | None, str, bool]:
    """(text, reason, invalid) for one file: its UTF-8 text; or no text, with the
    reason and whether that makes the report invalid. A page by its extension,
    or any file without a NUL byte, that is not UTF-8 text is invalid; any other
    file with a NUL byte is a binary file, not a page, and is not read."""
    read = _page.read(path)
    if isinstance(read, _page.Page):
        return read.text, "", False
    return None, *_not_a_page_reason(read, path.suffix.lower() in _PAGE_SUFFIXES)


def _not_a_page_reason(read: "_page.NotAPage", page: bool) -> tuple[str, bool]:
    """Why a file is no page the check reads, and whether that makes the report invalid."""
    if read.why == _page.NUL:
        return ("page is not UTF-8 text: it holds a NUL byte", True) if page else ("binary file, not a page", False)
    if read.why == _page.NOT_UTF8:
        return "page is not UTF-8 text", True
    if read.why in (_page.FOLDER, _page.SPECIAL):
        return "not a regular file or directory", True
    if read.why == _page.INACCESSIBLE:
        return f"cannot be read: {read.detail}", True
    return "not found", True


def _json_document(path: Path, text: str) -> Any:
    if path.suffix != ".json":
        return None
    try:
        return json.loads(text)
    except ValueError:
        return None


# --- Scanning ------------------------------------------------------------


# --- Causes: what detection observed of a report, which its message reads ------
#
# Detection writes no words. Each report carries its cause, one of the types below, holding the facts its message
# reads; `remedy` writes the message from the cause and the state the check read before it (`Before`).


@dataclass(frozen=True, slots=True)
class _Scanned:
    """A value or position the scan of a line's, a paragraph's or a JSON string's text found: the report's kind,
    text and place are the facts; `method` is whether the scan read the value as the method's release identity
    in the text it stands in (`_method_release`), which only an exact value's message reads."""

    method: bool = False


# every scan report shares one of these: a note holds no cause of its own
_SCANNED, _SCANNED_METHOD = _Scanned(False), _Scanned(True)


@dataclass(frozen=True, slots=True)
class _NumberedHeading:
    """A heading the parser reads that carries a number: its line is the report's."""


_NUMBERED_HEADING = _NumberedHeading()


@dataclass(frozen=True, slots=True)
class _OwnCitation:
    """A heading or a lead-in a page cites in its own words (`_own_citations`): the words the link is written
    with, the anchor it names, whether a heading holds the words, and whether a direction names it."""

    written: str
    anchor: str
    heading: bool
    position: bool


@dataclass(frozen=True, slots=True)
class _Dead:
    """A citation the check reads that resolves to nothing, or a link from `/`."""

    citation: Citation


@dataclass(frozen=True, slots=True)
class _Namesake:
    """A link to the anchor a heading has by its place among headings of the same words, or, `first`, to the
    anchor the first of them has."""

    citation: Citation
    first: bool


@dataclass(frozen=True, slots=True)
class _DeadId:
    """An id citation that resolves to nothing (`_dead_ids`), by its form: `label`, a label no section under the
    id's heading writes (`under`) or two or more write (`writing`); `withdrawn`; `near`, a form one letter from a
    declared one (`other`, the nearest declared id); `item`, a list item that opens with it (`other`, the form
    that declares it, `example` a declared id of its form); `undeclared` (`example`). `reading` is the anchor the
    text it stands in makes, None outside a heading's words, and `written` its text as written there."""

    form: str
    ident: str
    other: str = ""
    example: str = ""
    letter: str = ""
    under: tuple[str, ...] = ()
    writing: tuple[str, ...] = ()
    reading: str | None = None
    written: str = ""


@dataclass(frozen=True, slots=True)
class _Double:
    """A declaration of an id after its first in the Product's tree, `first` and `at` its place; or, `first`
    None, a declaration of an id the names record lists as withdrawn."""

    first: Path | None = None
    at: int = 0


@dataclass(frozen=True, slots=True)
class _GonePage:
    """A page the names record lists that no declared surface reads, with the places a hand edit rewrites: each
    mention in a form the check does not read, each citation or mention in a heading's words, and each such
    heading whose rewrite would take or move an address, with that change."""

    page: str
    mentions: tuple[str, ...] = ()
    headings: tuple[str, ...] = ()
    colliding: tuple[tuple[str, str], ...] = ()


@dataclass(frozen=True, slots=True)
class _GoneName:
    """A heading's name the names record lists for `page`, which the page holds under no name now."""

    page: str
    name: str


@dataclass(frozen=True, slots=True)
class _GoneId:
    """An id the names record lists that no page declares."""

    ident: str


@dataclass(frozen=True, slots=True)
class _GoneBasis:
    """A name of a basis standard the names record lists that the standard holds under no name."""

    standard: str
    name: str


# The causes, closed: `remedy` has one case for each, and raises on any other value.
Cause = (_Scanned | _NumberedHeading | _OwnCitation | _Dead | _Namesake | _DeadId | _Double | _GonePage | _GoneName
         | _GoneId | _GoneBasis)


@dataclass(frozen=True, slots=True)
class _Why:
    """Why a citation cannot resolve, where its reading knows it (`Citation.why`), by its form: `written`, text
    written as a link that CommonMark reads as none (`name` its label as written, `words` the path); `own-page`,
    a member's name that is no standard and is a page's of the Product (`place` the standards it was looked for
    in, `words` the page's path from the citer); `near`, likewise near a standard's name (`words` that name);
    `lower`, a heading's words not as the heading writes them (`words`, the heading's); `small`, a member's name
    not in capitals (`name`, the standard's)."""

    form: str
    name: str
    words: str = ""
    place: str = ""


@dataclass(slots=True)
class Breach:
    """One report of the check, a breach or a note: its finder, a key of `FINDERS`, alone decides which; its
    cause is what detection observed, and its message is written once from the cause by `remedy`."""

    path: str
    line: int
    kind: str
    text: str
    in_code: bool
    # What detection observed of it, one of `Cause`, which its message reads; no part of its identity.
    cause: Any = field(compare=False)
    # What found it: a key of `FINDERS`, which every report names; any other value is an error.
    finder: str = ""
    # Whether the scan's reading rests on a guess at what the words mean rather than on the form alone: it words
    # a note's message, and decides nothing of its class.
    guess: bool = False
    # Where on its line the scan found it, as the line is written (a JSON string's escapes included), where the
    # scan read it at one place on one line: the occurrence its message reads (`_located`). It is no part
    # of the report and no part of its identity.
    span: tuple[int, int] | None = field(default=None, compare=False)
    # Its message, written once by `remedy` from its cause and the state before it; "" until then.
    message: str = field(default="", compare=False)

    def __post_init__(self) -> None:
        if self.finder not in FINDERS:
            raise ValueError(f"a report's finder is one of {sorted(FINDERS)}, not {self.finder!r}")

    @property
    def note(self) -> bool:
        """Whether this report is a note, listed apart, which never fails the check (`_is_note`)."""
        return _is_note(self.finder)

    @property
    def instead(self) -> str:
        """The message `remedy` wrote; a report read before it is written is a defect of the manager."""
        if not self.message:
            raise ValueError(f"no message is written for the report at {self.path}:{self.line} ({self.kind})")
        return self.message

    def as_dict(self) -> dict[str, Any]:
        return {
            "path": self.path,
            "line": self.line,
            "kind": self.kind,
            "text": self.text,
            "in_code": self.in_code,
            "instead": self.instead,
        }

    def as_line(self) -> str:
        return f"{self.path}:{self.line}: {self.kind}: {self.text}: {self.instead}"


# --- Markdown structure ----------------------------------------------------
#
# A Markdown page's structure is read once per text by a conformant CommonMark parser
# (`commonmark.parse`), and every reader of the check, of --cited, of `stdo retarget` and of
# `stdo record-names` takes it from there: code blocks and code spans, HTML blocks, inline HTML
# and HTML comments, headings, links, definitions and the anchors HTML elements declare. The
# prose readers' patterns run on the page's text with what the parser read as code or HTML
# blanked, every offset and line kept, so a place a pattern finds is a place of the page.


def _code_lines(page: "_page.Page", markdown: bool = True) -> frozenset[int]:
    """The 1-based lines a fenced or, in Markdown, an indented code block holds."""
    return page.structure.code_lines if markdown else page.structure.fence_lines


def _line_ranges(page: "_page.Page", numbers: Iterable[int]) -> list[tuple[int, int]]:
    """The offsets of each of a page's lines named, its line end excluded."""
    starts = page.starts()
    return [(starts[number - 1], starts[number - 1] + len(page.lines[number - 1]))
            for number in sorted(numbers) if 1 <= number <= len(page.lines)]


def _html_ranges(page: "_page.Page") -> list[tuple[int, int]]:
    """The offsets of what the parser read as HTML: each HTML block's lines and each piece of
    inline HTML, an HTML comment included."""
    return list(page.structure.html_spans) + _line_ranges(page, page.structure.html_lines)


def _prose_text(page: "_page.Page") -> str:
    """A Markdown page's text with its code spans masked and its HTML blanked, every offset and
    line kept: code and HTML hold no position."""
    structure = page.structure
    if not structure.code_spans and not structure.html_spans and not structure.html_lines:
        return page.text
    return _md.blanked(_md.blanked(page.text, _html_ranges(page)), structure.code_spans, _MASK)


def _prose_lines(page: "_page.Page") -> list[str]:
    """Each line of a Markdown page with its code spans masked and its HTML blanked."""
    return _page.lines(_prose_text(page))


def _visible(text: str, spans: bool = False) -> str:
    """The text as the parser reads it, each line end one line feed (`commonmark.source`), with
    code blocks, HTML and code spans blanked, every offset and line kept; with `spans`, code spans
    are kept (`_visible_text`, kept by its cache but for a text read `page.apart`). Every pattern
    a reader matches across a line end reads this text, so a page reads alike whichever line end
    it writes."""
    return _page.through(_visible_text, text, spans)


@functools.lru_cache(maxsize=1024)
def _visible_text(text: str, spans: bool = False) -> str:
    page = _page.of(text)
    ranges = _html_ranges(page) + ([] if spans else list(page.structure.code_spans))
    return _md.blanked(_md.source(text), ranges + _line_ranges(page, page.structure.code_lines))


def _heading_lines(page: "_page.Page") -> dict[int, "_page.Heading"]:
    """Each heading by every line it holds: an ATX heading's one line, a setext heading's words
    and underline."""
    return page.heading_lines


@dataclass
class _Anchors:
    cache: dict[Path, dict[str, str] | None] = field(default_factory=dict)

    def titles(self, path: Path) -> dict[str, str] | None:
        if path not in self.cache:
            titles: dict[str, str] | None = None
            read = _page.read(path) if _markdown(path) else None
            if isinstance(read, _page.Page):
                titles = {}
                for heading in read.headings:
                    titles.setdefault(heading.anchor, heading.title)
            self.cache[path] = titles
        return self.cache[path]

    def numbered(self, page: Path, target: str, fragment: str, root: Path | None = None) -> bool:
        """Whether a link's fragment names a numbered heading: by the heading's words where the page it
        names is read, a page through a symlink below the root never so, else by the fragment's form."""
        destination = page if not target else Path(os.path.normpath(page.parent / unquote(target)))
        return self.numbered_at(destination, fragment, root)

    def numbered_at(self, destination: Path | None, fragment: str, root: Path | None = None) -> bool:
        """Whether `fragment` names a numbered heading of the page at `destination`, as `numbered` decides; by the
        fragment's form alone where no page is named, as for a destination with a scheme or a host."""
        titles = None if destination is None or _through_symlink(destination, root) else self.titles(destination.resolve())
        if titles is not None and fragment in titles:
            return bool(_NUMBERED_TITLE.match(titles[fragment]))
        return bool(re.match(r"^\d{1,3}-", fragment))


def _headings(page: "_page.Page") -> list[tuple[int, str]]:
    """(line, words as written) of each heading the parser reads: a heading written inside
    code, an HTML block or an HTML comment is none."""
    return [(heading.line, heading.title) for heading in page.headings]


# A heading's alias line (`page.ALIAS_LINE`): it lies inside the heading's own section, so leaving
# an alias changes no other section's text.
_ALIAS_LINE = _page.ALIAS_LINE


def _anchors_by_line(page: "_page.Page") -> dict[int, list[str]]:
    """The anchors HTML elements outside code declare, by line."""
    return {line: list(names) for line, names in page.anchors_by_line.items()}


def _heading_names(page: "_page.Page") -> list[tuple[int, str, list[str]]]:
    """(line, anchor, aliases) for each heading: its anchor as the page numbers its headings
    (`page.numbered`), and the aliases written on the line directly after it."""
    return [(heading.line, heading.anchor, list(heading.aliases)) for heading in page.headings]


def _alias_collisions(page: "_page.Page") -> list[str]:
    """Each alias that is another heading's anchor or alias in the same page; each anchor line
    directly after a heading's alias line, which no reader takes as an alias; and each id
    outside code and alias lines that is a heading's anchor or alias."""
    lines = page.lines
    names = _heading_names(page)
    last = {heading.line: heading.last for heading in page.headings}
    anchors: dict[str, int] = {}
    for number, anchor, _ in names:
        anchors.setdefault(anchor, number)
    found: list[str] = []
    aliased: dict[str, int] = {}
    alias_lines: set[int] = set()
    for number, anchor, aliases in names:
        end = last.get(number, number)
        if not aliases:
            # an anchor line after a blank line under a heading is no alias: the alias line is
            # the one directly after its heading
            after = end
            while after < len(lines) and not lines[after].strip():
                after += 1
            if after > end and after < len(lines) and _ALIAS_LINE.match(lines[after]):
                found.append(
                    f"the anchor line at line {after + 1} is not an alias: a blank line stands between it and "
                    f"the heading at line {number}, and an alias is on the one line directly after its heading; "
                    "move it up"
                )
        if aliases:
            alias_lines.add(end + 1)
            after = lines[end + 1] if end + 1 < len(lines) else ""
            if _ALIAS_LINE.match(after):
                found.append(
                    f"the anchor line at line {end + 2} is not an alias: the aliases of the heading at line "
                    f"{number} are the anchors on line {end + 1}, the one line directly after it; "
                    "put every earlier name there"
                )
                alias_lines.add(end + 2)
        for alias in aliases:
            if alias in anchors and anchors[alias] != number:
                found.append(f"alias {alias} at line {end + 1} is the anchor of the heading at line {anchors[alias]}")
            elif alias in aliased and aliased[alias] != number:
                found.append(f"alias {alias} at line {end + 1} is the alias of the heading at line {aliased[alias]}")
            aliased.setdefault(alias, number)
    for index, idents in sorted(_anchors_by_line(page).items()):
        if index in alias_lines:
            continue
        for ident in idents:
            if ident in anchors:
                found.append(f"the anchor {ident} at line {index} is the anchor of the heading at line {anchors[ident]}")
            elif ident in aliased:
                found.append(f"the anchor {ident} at line {index} is an alias of the heading at line {aliased[ident]}")
    return found


def _declares_superseded(text: str) -> bool:
    """Whether a page declares its status superseded near its top."""
    head = "\n".join(_page.of(text).lines[:_STATUS_LINES])
    match = _DECLARED_STATUS.search(head)
    return bool(match) and match[1].lower() == "superseded"


def _declares_release_note(text: str) -> bool:
    """Whether a page declares near its top, outside code, that it is a release's note."""
    head = "\n".join(_page.lines(_visible(text))[:_STATUS_LINES])
    match = _DECLARED_KIND.search(head)
    return bool(match) and " ".join(match[1].lower().split()) == RELEASE_NOTE_KIND


def _declared_licence(path: Path, root: Path | None) -> bool:
    """Whether the package manifest of the package that holds a file named as a licence or
    notice declares the package's licence in a `license` field: a `package.json`,
    `pyproject.toml` or `Cargo.toml` beside it, or a plugin manifest in the `.claude-plugin` or
    `.codex-plugin` directory beside it. Each manifest is read as the command reads every file,
    once (`page.read`), and parsed by its own grammar: one that cannot be read, is no text page, or
    is no JSON or TOML, a TOML text whose lines end with a lone carriage return among them, declares
    nothing, and so does
    one that is a symlink below the Product's root or lies below one, which no reader follows
    (`_through_symlink`)."""
    directory = path.parent

    def declared(value: Any) -> bool:
        return bool(value) and isinstance(value, (str, dict))

    def read(manifest: Path) -> str | None:
        if _through_symlink(manifest, root):
            return None
        try:
            return _read_text(manifest) if manifest.is_file() else None
        except OSError:
            return None

    for manifest in (directory / "package.json", *(directory / name / "plugin.json" for name in sorted(_PLUGIN_DIRECTORIES))):
        text = read(manifest)
        if text is not None:
            try:
                document = json.loads(text)
            except ValueError:
                continue
            if isinstance(document, dict) and declared(document.get("license")):
                return True
    for manifest, table in ((directory / "pyproject.toml", "project"), (directory / "Cargo.toml", "package")):
        text = read(manifest)
        if text is not None:
            import tomllib

            try:
                section = tomllib.loads(text).get(table)
            except ValueError:
                continue
            if isinstance(section, dict) and (declared(section.get("license")) or declared(section.get("license-file"))):
                return True
    return False


def _frame_readme(path: Path, root: Path | None) -> bool:
    """Whether a page is the frame generator's README, where it writes its marked regions:
    `standards/README.md` beside the generator's inputs, `standards/frames/FRAME_INPUTS.json`.
    Inputs that are a symlink below the Product's root, or lie below one, are no inputs, since no
    reader follows it (`_through_symlink`); without the root no symlink below it can be told apart,
    so no page is the generator's README and its marked regions are read, as `scan_page` grants no
    method-package exemption without it."""
    inputs = path.parent / "frames" / "FRAME_INPUTS.json"
    return (root is not None and path.name == "README.md" and path.parent.name == "standards"
            and not _through_symlink(inputs, root) and inputs.is_file())


def _copies_held(kind: str, value: str, held: frozenset[str]) -> bool:
    """Whether an exact value equals one a binding place holds (the basis included)."""
    if kind == "content-digest":
        head = value.split("…")[0]
        return any(known.startswith(head) for known in held if len(known) >= 40)
    versions = [
        re.sub(r"-?rc\.?(\d+)$", r"-rc.\1", found.replace("_", "."))
        for found in re.findall(r"\d+[._]\d+[._]\d+(?:-?rc\.?\d+)?", value)
    ]
    if versions:
        return any(version in held for version in versions)
    two = re.search(r"(\d+)\.(\d+)", value)
    if two:
        return any(known == f"{two[1]}.{two[2]}" or known.startswith(f"{two[1]}.{two[2]}.") for known in held)
    return False


def _scan_segment(
    text: str,
    protocol_ids: frozenset[str] = frozenset(),
    held: frozenset[str] = frozenset(),
    declared: re.Pattern[str] | None = None,
    domain: _Domain | None = None,
) -> list[tuple[str, str]]:
    """(kind, text) for each report the scan finds in one line or one JSON string, each a note."""
    return [(kind, value) for kind, value, _, _ in _scan_found(text, protocol_ids, held, declared, domain)]


# A member's name directly before a section's number or the word section: "SPEC_METHOD section 9",
# "SPEC_METHOD's § 4", "`TICKETS.md`, section 4".
_MEMBER_BEFORE = re.compile(r"(?<![\w./#-])`?([A-Z][A-Z0-9_]+)(?:\.md)?`?(?:['’]s|,)?[ \t]*$")
# The method named directly before a version: its name, a tag or path under it, or the word basis.
_METHOD_BEFORE = re.compile(r"(?i)(?:(?<![A-Za-z0-9])stdo(?:%2F|/|[-_ ])|\bbasis[ \t]+)v?$")


def _method_before(text: str, end: int) -> bool:
    """Whether the method is named directly before `end`: `_METHOD_BEFORE.search(text[:end])`. A match ends
    at `end`, or before a line end there, and holds at most eight characters, or the word basis, a run of
    spaces and tabs and one more character: the search starts where the longest could, with `end` as the
    text's end, and reads the character before each place as before."""
    start = end - 1 if end and text[end - 1] == "\n" else end
    start = max(0, start - 1)
    while start and text[start - 1] in " \t":
        start -= 1
    return _METHOD_BEFORE.search(text, max(0, start - 8), end) is not None


# A member's name after the word section and its number, "section 9 of SPEC_METHOD".
_MEMBER_AFTER = re.compile(r"[ \t]+of[ \t]+`?([A-Z][A-Z0-9_]+)(?:\.md)?`?(?![\w-])")


# Every character a match of `_MEMBER_BEFORE` holds.
_MEMBER_BEFORE_HOLDS = frozenset("`ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_.md'’s, \t")


def _member_before(text: str, end: int) -> re.Match[str] | None:
    """`_MEMBER_BEFORE.search(text[:end])`, the same match: a match ends at `end`, or before a line end there,
    and holds only `_MEMBER_BEFORE_HOLDS`, so the search starts where the run of those characters before it
    starts, with `end` as the text's end, and reads the character before each place as before."""
    start = end - 1 if end and text[end - 1] == "\n" else end
    while start and text[start - 1] in _MEMBER_BEFORE_HOLDS:
        start -= 1
    return _MEMBER_BEFORE.search(text, start, end)


def _listed_member_before(text: str, end: int, domain: _Domain | None) -> bool:
    """Whether a member the basis lists stands directly before `end`, a section's number or word."""
    match = _member_before(text, end)
    return bool(match) and domain is not None and domain.members is not None and match[1] in domain.members


def _listed_member_after(text: str, end: int, domain: _Domain | None) -> bool:
    """Whether "of" and a member the basis lists follow a section's number, "section 9 of SPEC_METHOD"."""
    match = _MEMBER_AFTER.match(text, end)
    return bool(match) and domain is not None and domain.members is not None and match[1] in domain.members


def _copies_exactly(value: str, held: frozenset[str]) -> bool:
    """Whether a version equals one a binding place holds, the basis's included: each exact
    version it carries, or its two parts where it has two and a binding place holds that pair."""
    versions = [
        re.sub(r"-?rc\.?(\d+)$", r"-rc.\1", found.replace("_", "."))
        for found in re.findall(r"\d+[._]\d+[._]\d+(?:-?rc\.?\d+)?", value)
    ]
    if versions:
        return any(version in held for version in versions)
    two = re.search(r"(\d+)\.(\d+)", value)
    return bool(two) and f"{two[1]}.{two[2]}" in held


def _version_guess(value: str, text: str, start: int, held: frozenset[str]) -> bool:
    """Whether a version's reading is a guess: it names no release of the method and copies no value a
    binding place holds, so whose version it is rests on what the words mean."""
    if _METHOD_VERSION_NAME.match(value) or _method_before(text, start):
        return False
    named = _method_versions(text)
    if _release_version(value) in named or any(_release_version(found) in named for found in re.findall(
            r"\d+[._]\d+(?:[._]\d+)?(?:-?rc[._]?\d+)?", value)):
        return False
    return not _copies_exactly(value, held)


def _scan_found(
    text: str,
    protocol_ids: frozenset[str] = frozenset(),
    held: frozenset[str] = frozenset(),
    declared: re.Pattern[str] | None = None,
    domain: _Domain | None = None,
    raw: str | None = None,
) -> list[tuple[str, str, bool, int]]:
    """(kind, text, guess, start) for each report in one line or one JSON string, each a note (`FINDERS`),
    `start` the offset in `text` where the scan found it.

    `raw` is the line before its code spans were masked, of the same length: a member's name in
    a code span, such as `` `EVALUATION.md` section 5 ``, still names the member before a number.

    An exact value that an example of a form introduces is not reported unless
    it equals a value in `held`, the values the basis and the binding places hold.
    A declared id that `declared` matches as a whole token is masked first. With a
    `domain`, domain text is not reported. `guess` is whether the reading rests on a guess
    at what the words mean rather than on the form alone, which words its message.
    """
    if declared is not None:
        text = declared.sub(lambda match: _MASK * len(match.group(0)), text)
    named = raw if raw is not None and len(raw) == len(text) else text
    found: list[tuple[str, str, int, bool]] = []
    taken: list[tuple[int, int]] = []
    for pattern in (_NAME_WITH_VERSION, _FILE_WITH_VERSION, _KEBAB_WITH_VERSION):
        for match in pattern.finditer(text):
            if not any(start <= match.start() < end for start, end in taken):
                if pattern is _KEBAB_WITH_VERSION and match.group(0) in protocol_ids:
                    taken.append(match.span())
                    continue
                found.append(("version-in-name", match.group(0), match.start(), False))
                taken.append(match.span())

    def version(value: str, start: int) -> None:
        found.append(("release-version", value, start, _version_guess(value, text, start, held)))

    for match in _VERSION.finditer(text):
        if any(start <= match.start() < end for start, end in taken):
            continue
        if _DOTTED_DATE.match(match.group(0)):
            continue
        version(match.group(0), match.start())
    line_names = [match.span() for match in _LINE_NAME.finditer(text)]
    for match in _LINE_NAME.finditer(text):
        version(match.group(0), match.start())
    for match in _SINGLE_VERSION.finditer(text):
        if match.group(0).startswith("Release") and (_UNIT_AFTER.match(text, match.end()) or (
            _SENTENCE_OPENING.search(text, 0, match.start()) and re.match(r"[ \t]+[a-z]", text[match.end():])
        )):
            continue  # a measure, "Release 2 m of line", or the verb, "Release 2 moorings when ..."
        if not any(start <= match.start() < end for start, end in taken + line_names):
            if not _domain_text(_SINGLE_VERSION, text, match, domain):
                version(match.group(0), match.start())
    for match in _TWO_PART.finditer(text):
        group = "after" if match.group("after") else "version"
        if not any(start <= match.start(group) < end for start, end in taken + line_names):
            version(match.group(group), match.start(group))
    for pattern in (_MEMBER_SECTION, _MEMBER_NUMBERED_HEADING):
        for match in pattern.finditer(text):
            if _member_section(match["name"], match["number"], domain) and not _UNIT_AFTER.match(text, match.end()):
                if not any(start <= match.start() < end for start, end in taken):
                    taken.append(match.span())
                    # a member the basis lists decides it; a name's shape alone is a guess
                    unread = domain is None or domain.members is None
                    found.append(("section-number", match.group(0), match.start(), unread))
    for match in _NAMED_VERSION.finditer(text):
        if _named_version(text, match, taken + line_names, [entry[:3] for entry in found]):
            version(match["version"], match.start("version"))
    if domain is not None and domain.product:
        # the Product's own name before a number names its release: "Larder 2"
        for match in re.finditer(
            r"(?<![\w.-])(?i:" + re.escape(domain.product).replace(r"\ ", r"\s+") + r")[ \t]+v?(?P<version>\d+)(?![\w%]|[.,]\d)",
            text,
        ):
            if match.group(0)[0].isupper() and not _UNIT_AFTER.match(text, match.end()) and not any(
                start <= match.start("version") < end for start, end in taken + line_names
            ) and not any(match.start() <= entry[2] < match.end() for entry in found):
                version(match.group(0), match.start())
    for match in _NAMED_VALUE.finditer(text):
        words = {word.lower() for word in _IDENTIFIER_WORD.findall(match.group("name"))}
        if words & _VERSION_NAME_WORDS and not any(
            entry[2] == match.start("value") for entry in found
        ):
            version(match.group("value"), match.start("value"))
    masked =_UUID.sub(lambda match: "-" * len(match.group(0)), text)
    long_digests = [match.span() for match in _DIGEST64.finditer(masked)]
    digest_starts = [start for start, _ in long_digests]
    for match in _DIGEST64.finditer(masked):
        found.append(("content-digest", match.group(0), match.start(), False))
    for match in _COMMIT40.finditer(masked):
        found.append(("content-digest", match.group(0), match.start(), False))
    method_named = bool(_METHOD_RELEASE_VERSION.search(text))
    for match in _SHORT_HEX.finditer(masked):
        value = match.group(0)
        if (
            re.search(r"\d", value)
            and re.search(r"[a-f]", value)
            and not _in_spans(long_digests, digest_starts, match.start())
        ):
            # a short one is a digest by its form only where it opens a held value or its line
            # names a method release
            found.append(("content-digest", value, match.start(),
                          not (method_named or _copies_held("content-digest", value, held))))
    for pattern in (_SECTION_SIGN, _SECTION_WORD):
        for match in pattern.finditer(text):
            if not _domain_text(pattern, text, match, domain):
                found.append(("section-number", match.group(0), match.start(),
                              not (_listed_member_before(named, match.start(), domain)
                                   or _listed_member_after(named, match.end(), domain))))
    for match in _BARE_SECTION.finditer(text):
        found.append(("section-number", match.group("position"), match.start("position"), True))
    for pattern in (_NUMBERED_PART, _ORDINAL, _ADJACENT, _LABEL_OF):
        for match in pattern.finditer(text):
            if not _domain_text(pattern, text, match, domain):
                found.append(("ordinal", match.group(0), match.start(), True))
    for pattern in (
        *_ELEMENT_PARTS, _ORDINAL_LISTED, _LIST_ORDER, _ORDINAL_ELEMENT, _BARE_DIRECTION, _DIRECTION,
        *_PLACING,
    ):
        for match in pattern.finditer(text):
            if pattern is _ORDINAL_ELEMENT and any(
                start <= match.start("position") < start + len(value)
                for kind, value, start, _ in found if kind == "ordinal"
            ):
                continue
            if pattern is _DIRECTION and any(
                start < match.end("position") and match.start("position") < start + len(value)
                for kind, value, start, _ in found if kind == "ordinal"
            ):
                continue
            if _domain_text(pattern, text, match, domain):
                continue
            found.append(("ordinal", match.group("position"), match.start("position"), True))
    for match in _LINES.finditer(text):
        if not any(start <= match.start() < end for start, end in line_names):
            if not _domain_text(_LINES, text, match, domain):
                found.append(("line-range", match.group(0), match.start(), True))
    for pattern in (_LINE_ANCHOR, _PATH_LINE, _LINE_PAIR):
        for match in pattern.finditer(text):
            # a path or anchor with a line is a coordinate by its form; "L10-L20" in prose may be a level
            found.append(("line-range", match.group(0), match.start(), pattern is _LINE_PAIR))
    return [
        (kind, value, guess, start)
        for kind, value, start, guess in found
        if not (
            kind in EXACT_VALUE_KINDS
            and _example_before(text, start)
            and not _copies_held(kind, value, held)
        )
    ]


def _in_spans(spans: list[tuple[int, int]], starts: list[int], position: int) -> bool:
    """Whether `position` falls inside one of `spans`, which stand apart and in order, `starts` their
    starts: `any(start <= position < end for start, end in spans)`."""
    index = bisect.bisect_right(starts, position) - 1
    return index >= 0 and position < spans[index][1]


def _named_version(
    text: str, match: re.Match[str], taken: list[tuple[int, int]], found: list[tuple[str, str, int]]
) -> bool:
    """Whether a name and a two-part number after it (`_NAMED_VERSION`) are a version: the
    name is no word of `_NOT_A_NAME` or of a sentence's grammar, no currency's code before an
    amount, and no unit follows the number."""
    name, version = match["name"], match["version"]
    lower = name.lower()
    if lower in _NOT_A_NAME or lower in _DETERMINERS | _PREPOSITIONS | _PRONOUNS | _JOINING | _NUMBER_WORDS:
        return False
    if lower in _OWNER_WORDS or lower in _DOING:
        return False
    if name in _CURRENCIES and len(version.partition(".")[2]) >= 2:
        return False
    if _UNIT_AFTER.match(text, match.end()):
        return False
    start = match.start("version")
    return not any(begin <= start < end or begin <= match.start() < end for begin, end in taken) and not any(
        match.start() <= at < match.end() for _, _, at in found
    )


def _json_token(path: tuple[Any, ...], value: str) -> bool:
    """Whether a JSON string is a token, not a version: a one-part `v` and a number alone,
    such as `"v1"` beside `"a1"`, whose key's words name no version."""
    if not re.fullmatch(r"v\d+", value) or not path:
        return False
    key = path[-1] if isinstance(path[-1], str) else ""
    words = {word.lower() for word in _IDENTIFIER_WORD.findall(key)}
    return not words & _VERSION_NAME_WORDS


def _method_paths(line: str, repository: str) -> list[str]:
    """Each address in `line` of a file or folder of the method's repository at a revision:
    `<repository>/blob/<ref>/<path>` and its kin, and the raw file address on GitHub. The
    repository's own address, its releases page and a release's download are not."""
    address = re.sub(r"^[A-Za-z][\w+.-]*://", "", repository).removesuffix(".git").rstrip("/")
    if "/" not in address:
        return []
    host, _, path = address.partition("/")
    tail = r"[^\s)>\]\"'`|]+"
    pattern = re.escape(address) + r"/(?:blob|tree|raw|blame|commits?)/" + tail
    if host == "github.com":
        pattern += r"|raw\.githubusercontent\.com/" + re.escape(path) + r"/" + tail
    return [match.group(0) for match in re.finditer(pattern, line)]


def _method_package(page: Path, root: Path) -> bool:
    """Whether a package manifest is a plugin's of the method's own payload,
    `plugins/<plugin>/.claude-plugin/plugin.json` or `.codex-plugin`, beside the `standards/`
    that holds the method's member SPEC_METHOD, which no symlink below the Product's root gives
    (`_through_symlink`)."""
    if not (page.name == "plugin.json" and page.parent.name in _PLUGIN_DIRECTORIES):
        return False
    plugins = page.parent.parent.parent
    member = plugins.parent / "standards" / METHOD_MEMBER
    return plugins.name == "plugins" and not _through_symlink(member, root) and member.is_file()


def _found_at(text: str, start: int, value: str) -> tuple[int, int] | None:
    """The span of a report the scan found at `start` in `text`, where `text` holds its value there."""
    return (start, start + len(value)) if text.startswith(value, start) else None


# One escape of a JSON string as written, which reads as one character of its value: a high surrogate and
# the low one escaped after it, as the JSON reader joins them, any other `\u` escape, or a backslash and the
# character after it.
_JSON_ESCAPE = re.compile(r"\\u[dD][89abAB][0-9a-fA-F]{2}\\u[dD][c-fC-F][0-9a-fA-F]{2}|\\u[0-9a-fA-F]{4}|\\.", re.S)


class _Written:
    """A JSON string's value, its text as written, which opens at `opens` on its line, and where on the
    line each part of the value stands (`span`): each escape written is one character of the value, a
    pair of escaped surrogates one character. The escapes are read once, at the first request, and only
    where the text holds one; each later request looks its place up among them, so the reports of one
    string cost its length once, and never once each."""

    __slots__ = ("value", "written", "opens", "_starts", "_extra", "_whole")

    def __init__(self, value: str, written: str, opens: int) -> None:
        self.value, self.written, self.opens = value, written, opens
        # the value's offset of each escape, in order, and the characters written beyond one up to and including
        # it: eight bytes for each escape, the value and its text held by the caller already
        self._starts: array[int] | None = None
        self._extra: array[int] = array("q")
        self._whole = True  # whether the escapes read account for the value, character for character

    def _read(self) -> None:
        starts, extra = array("q"), array("q")
        beyond = 0
        if "\\" in self.written:
            for match in _JSON_ESCAPE.finditer(self.written):
                starts.append(match.start() - beyond)
                beyond += match.end() - match.start() - 1
                extra.append(beyond)
        self._starts, self._extra = starts, extra
        self._whole = len(self.written) - beyond == len(self.value)

    def _place(self, offset: int) -> int:
        """Where the value's character at `offset` opens in the text as written, or its end."""
        before = bisect.bisect_left(self._starts, offset)  # the escapes that open before it
        return offset + (self._extra[before - 1] if before else 0)

    def span(self, start: int, found: str) -> tuple[int, int] | None:
        """The span on the line of `found`, which the scan found at `start` in the value; None where the
        value does not hold it there."""
        if not self.value.startswith(found, start):
            return None
        if self._starts is None:
            self._read()
        if not self._whole:
            return None
        return self.opens + self._place(start), self.opens + self._place(start + len(found))


def scan_page(
    text: str,
    *,
    page: Path | None = None,
    shown: str = "",
    place: str = "authored",
    skip_lines: set[int] | None = None,
    anchors: _Anchors | None = None,
    protocol_ids: frozenset[str] = frozenset(),
    basis_values: frozenset[str] = frozenset(),
    binding_lines: set[int] | None = None,
    held: frozenset[str] | None = None,
    two_part_lines: set[int] = frozenset(),
    declared: re.Pattern[str] | None = None,
    quoted: frozenset[str] = frozenset(),
    definition: bool = False,
    domain: _Domain | None = None,
    repository: str = "",
    root: Path | None = None,
    cited: "tuple[list[Citation], list[dict[str, Any]]] | None" = None,
) -> list[Breach]:
    """Every report in one page's text, after its place's exemptions, each a breach or a note by
    its finder (`FINDERS`): what the scan of a line's, a paragraph's or a JSON string's text finds
    is a note; a numbered heading, a numbered heading's anchor in a destination the page declares
    (`_anchor_finder`) or an alias, and a Product Definition's JSON Pointer that indexes a list are
    breaches.

    `declared` masks the declared ids; `quoted` holds the JSON strings an
    evidence record binds by their digest, which are not checked. In a binding
    place the method's release identity is reported except at the basis, which
    only a Product Definition (`definition`) holds. With a `domain`, domain text is not
    reported, and a JSON string that is a one-part `v` and a number alone, such as `"v1"`, is
    a token unless its key's words name a version. `root`, the Product's root, is where no
    symlink below it is followed; without it, no page is the method's own package manifest.
    `cited` is the resolver's reading of the page (`_page_citations`) where the caller has it.
    """
    exempt = PLACE_EXEMPTIONS[place]
    held = basis_values if held is None else held
    skip = skip_lines or set()
    anchors = anchors or _Anchors()
    read = _page.of(text)
    lines = read.lines
    is_json = page is not None and page.suffix == ".json"
    # the method's own package manifest, in its payload, is the binding place of the method's
    # own version, as any Product's package manifest is of its own
    # without the Product's root no symlink below it can be told apart, so no page is the method's own
    method_package = place == "binding-place" and page is not None and root is not None and _method_package(page, root)
    is_markdown = page is None or _markdown(page)
    # a code file, its comments included, is code: only exact values are reported in it
    is_code = page is not None and page.suffix.lower() in _CODE_SUFFIXES
    strings: dict[int, list[tuple[tuple[Any, ...], str, tuple[int, int]]]] | None = None
    if is_json:
        tokens = _json_strings(text)
        if tokens is not None:
            strings = {}
            for number, path, value, span in tokens:
                strings.setdefault(number, []).append((path, value, span))
    starts = read.starts() if is_json else ()
    breaches: list[Breach] = []
    code = _code_lines(read, is_markdown)
    shown_lines = _prose_lines(read) if is_markdown else lines
    titles = {heading.line: heading.title for heading in read.headings} if is_markdown else {}
    numbered = {} if is_code else _numbered_anchors(
        read, code if is_markdown else frozenset(), page, anchors, is_markdown, root, definition, cited
    )
    for number, line in enumerate(lines, 1):
        in_code = number in code
        if number in skip:
            continue
        # (kind, value, the segment it stands in, whether it stands at the basis, its finder, whether a guess,
        # its span on the line where the scan found it at one place)
        found: list[tuple[str, str, str, bool, str, bool, tuple[int, int] | None]] = []
        if is_json:
            # each string with where its text, as written, opens on the line, and that text where its
            # escapes differ from its value
            if strings is not None:
                segments = [
                    (value, definition and path[: len(BASIS_PATH)] == BASIS_PATH, span[0] - starts[number - 1],
                     text[span[0] : span[1]])
                    for path, value, span in strings.get(number, [])
                    if not (domain is not None and _json_token(path, value))
                ]
            else:
                segments = []
                for token in _JSON_STRING.finditer(line):
                    try:
                        segments.append((json.loads('"' + token.group(1) + '"'), False, token.start(1), token.group(1)))
                    except ValueError:
                        segments.append((token.group(1), False, token.start(1), token.group(1)))
            for value, at_basis, opens, written in segments:
                if place == "evidence-record" and value in quoted:
                    continue
                # the string's escapes, read once for all of its reports, at the first
                mapped = _Written(value, written, opens)
                pointer = definition and _POSITIONAL_POINTER.match(value) is not None
                if pointer:
                    # a JSON Pointer that names a list's member by its index names a place, by its
                    # form in a field, which is no prose: a breach
                    found.append(("ordinal", value, value, at_basis, "pointer", False, mapped.span(0, value)))
                found.extend(
                    (kind, text_, value, at_basis, "value", guess, mapped.span(start, text_))
                    for kind, text_, guess, start in _scan_found(value, protocol_ids, held, declared, domain)
                    if not (pointer and kind == "ordinal" and text_ == value)
                )
        else:
            # Code is not prose: in a Markdown page a code block and a code span hold no
            # position, only exact values.
            prose = shown_lines[number - 1] if number <= len(shown_lines) else line
            spanned = prose != line
            found.extend(
                (kind, value, line, False, "text", guess, _found_at(line, start, value))
                for kind, value, guess, start in _scan_found(line, protocol_ids, held, declared, domain)
                if kind in EXACT_VALUE_KINDS or not (is_markdown and in_code) and not spanned and not is_code
            )
            if spanned and not in_code:
                found.extend(
                    (kind, value, line, False, "text", guess, _found_at(prose, start, value))
                    for kind, value, guess, start in _scan_found(prose, protocol_ids, held, declared, domain, line)
                    if kind not in EXACT_VALUE_KINDS
                )
            if is_markdown and not in_code and number in titles and _NUMBERED_TITLE.match(titles[number]):
                found.append(("numbered-heading", line.strip(), line, False, "heading", False, None))
        if is_markdown and in_code:
            line = ""
        elif is_markdown:
            line = shown_lines[number - 1] if number <= len(shown_lines) else line
        if repository and not is_json:
            # a link or address into the method's repository at a revision names a revision the
            # basis does not bind
            source = lines[number - 1]
            found.extend(("version-in-name", address, source, False, "text", False, None)
                         for address in _method_paths(source, repository))
        found.extend(("numbered-anchor", value, line, False, finder, False, None)
                     for value, finder in numbered.get(number, ()))
        for kind, value, segment, at_basis, finder, guess, span in found:
            allowed = kind in exempt and (
                place != "located-binding-place"
                or (
                    (binding_lines is None or number in binding_lines)
                    and (_exact_identity(kind, value, basis_values, number in two_part_lines)
                         or _own_revision(kind, value))
                )
            ) and not (
                place in {"binding-place", "located-binding-place"}
                and not at_basis
                and not method_package
                and _method_release(kind, value, segment, basis_values)
            )
            if not allowed:
                # the cause: a numbered heading, or the scan's reading, whether the value is the method's
                # release in the segment it stands in being the one fact of the segment its message reads
                cause = _NUMBERED_HEADING if kind == "numbered-heading" else (
                    _SCANNED_METHOD if kind in EXACT_VALUE_KINDS
                    and _method_release(kind, value, segment, basis_values) else _SCANNED)
                breaches.append(Breach(shown, number, kind, value, in_code, cause, finder, guess, span))
    if not is_json and not is_code:
        breaches.extend(
            Breach(shown, number, kind, value, False, _SCANNED, "text", guess, span)
            for number, kind, value, guess, span in _wrapped_positions(read, skip, code=is_markdown, domain=domain)
            if kind not in exempt
        )
    if is_markdown:
        # a page cites its own headings and lead-ins by a same-page link; a position another
        # pattern reports on the same line is reported once
        for number, kind, value, cause in _own_citations(read, skip):
            if kind in exempt or any(
                breach.line == number and breach.kind == kind and (breach.text in value or value in breach.text)
                for breach in breaches
            ):
                continue
            # a heading's words read from prose, by a direction or in parentheses: a guess
            breaches.append(Breach(shown, number, kind, value, False, cause, "text", True))
    # a guess that a reading of the form alone repeats at its line, as a member's section number the line
    # alone reads without its member, is reported once, as that reading
    repeated = {(other.line, other.kind, other.text) for other in breaches if not other.guess}
    breaches = [
        breach for breach in breaches
        if not (breach.guess and (breach.line, breach.kind, breach.text) in repeated)
    ]
    if not is_json:
        breaches.sort(key=lambda breach: breach.line)
    return breaches


def _numbered_anchors(
    text: "_page.Page", code: frozenset[int], page: Path | None, anchors: _Anchors, markdown: bool = False,
    root: Path | None = None, definition: bool = False,
    cited: "tuple[list[Citation], list[dict[str, Any]]] | None" = None,
) -> dict[int, list[tuple[str, str]]]:
    """For each line, each numbered heading's anchor it names, with its finder (`FINDERS`). Each
    destination the resolver reads (`cited`, `_page_citations`), a citation or one it lists as not
    resolved or not checked, takes its class from its shape (`_anchor_finder`): `anchor` in a shape
    the page declares, `text` in a bare path. Where the caller does not resolve the page's citations,
    as for a record or the scan alone, the resolver reads the page here, listing a destination it
    cannot read where the check would stop (`strict`). A page's anchor in other text, such as
    `PAGE.md#7-scope` in prose, and what the CommonMark parser reads as a link in a page that is no
    Markdown, are `text`; an alias that is one, which a heading never keeps, is `anchor`."""
    if cited is None:
        cited = _page_citations(text.text, page if page is not None else _UNPLACED_PAGE, _no_member,
                                definition=definition, targets=_Targets(root=root), strict=False)
    citations, listed = cited
    # (order, offset, line, value, finder): in a Markdown page each destination it declares comes first on its
    # line, then what is read in a bare path or other text, by place; in any other page what the parser reads as
    # a link comes first, then the rest by place. A destination read with no place is matched in the text by
    # its line and words, so it is reported once.
    reports: list[tuple[int, int, int, str, str]] = []
    spans: list[tuple[int, int]] = []
    unplaced: set[tuple[int, str]] = set()
    read = [(citation.shape, citation.text, citation.line, citation.span, citation.target)
            for citation in citations if citation.shape]
    read += [(item["shape"], item["text"], item["line"], item.get("span"), None) for item in listed if item.get("shape")]
    for shape, value, line, span, target in read:
        if span is None:
            unplaced.add((line, value))
        else:
            spans.append(span)
        fragment = value.partition("#")[2]
        if re.match(r"\d", fragment) and (page is None or anchors.numbered_at(target, fragment, root)):
            finder = _anchor_finder(shape, "anchor")
            reports.append((0 if markdown and finder != "text" else 1, -1 if span is None else span[0], line, value,
                            finder))
    links = text.structure.links
    if not markdown:
        for link in links:
            if link.span is None:
                continue
            target, hashed, fragment = link.destination.partition("#")
            if hashed and re.match(r"\d", fragment) and (
                page is None or anchors.numbered(page, target.partition("?")[0], fragment, root)
            ):
                reports.append((0, link.span[0], text.line_at(link.span[0]), link.destination, "text"))
    prose = _prose_text(text) if markdown else text.text
    bare = _md.blanked(prose, _line_ranges(text, code) + [(link.start, link.end) for link in links] + spans)
    for match in _BARE_ANCHOR.finditer(bare):
        line = text.line_at(match.start())
        if (line, match.group(0)) not in unplaced and (
            page is None or anchors.numbered(page, match.group(1), match.group(2), root)
        ):
            reports.append((1, match.start(), line, match.group(0), _anchor_finder("", "anchor")))
    found: dict[int, list[tuple[str, str]]] = {}
    for _, _, line, value, finder in sorted(reports, key=lambda report: report[:2]):
        found.setdefault(line, []).append((value, finder))
    if markdown:
        for heading in text.headings:
            for alias in heading.aliases:
                if _numbered_anchor(alias, (heading.anchor,)):
                    found.setdefault(heading.last + 1, []).append((f'<a id="{alias}"></a>', "anchor"))
    return found


_POSITIONS = (
    *(("ordinal", pattern) for pattern in (
        _NUMBERED_PART, _ORDINAL, _ADJACENT, *_ELEMENT_PARTS, _ORDINAL_LISTED, _LIST_ORDER, _ORDINAL_ELEMENT,
        _BARE_DIRECTION,
        _DIRECTION,
        *_PLACING,
        _LABEL_OF,
    )),
    ("section-number", _SECTION_WORD),
    ("section-number", _BARE_SECTION),
    ("line-range", _LINES),
    # a member's section number whose name ends one line and number opens the next
    ("section-number", _MEMBER_SECTION),
    ("section-number", _MEMBER_NUMBERED_HEADING),
)


def _wrapped_positions(
    page: "_page.Page", skip: set[int], code: bool = True, domain: _Domain | None = None
) -> list[tuple[int, str, str, bool, tuple[int, int]]]:
    """(line, kind, text, guess, span) for each positional citation that wraps across a line of a
    prose paragraph, each a note (`FINDERS`); a table row, a heading, a code block and a skipped
    line end a paragraph, so no phrase is read across them. With `code`, a Markdown
    page's code blocks and code spans are code, which holds no position. A member's
    section number is read from its form, as on one line; every other position is a guess.
    `span` runs from where the position opens on its line to the line's end (`Breach.span`)."""
    found: list[tuple[int, str, str, bool, tuple[int, int]]] = []
    paragraph: list[tuple[int, str]] = []
    lines = page.lines
    blocks = _code_lines(page, code)
    prose = _prose_lines(page) if code else lines
    headings = _heading_lines(page) if code else {}

    def close() -> None:
        if len(paragraph) > 1:
            joined, starts, written = "", [], ""
            for number, line in paragraph:
                starts.append((len(joined), number))
                joined += prose[number - 1].strip() + " "
                # the same text with its code spans, where a member's name may stand
                written += line.strip() + " "
            # a position two patterns read is reported once, by the first
            taken: list[tuple[int, int]] = []
            for kind, pattern in _POSITIONS:
                for match in pattern.finditer(joined):
                    # A match that a line holds whole is the line's own; one that crosses
                    # a line is reported at the line where its position starts.
                    group = "position" if "position" in pattern.groupindex else 0
                    start, end = match.start(), match.end()
                    first = max(number for offset, number in starts if offset <= start)
                    last = max(number for offset, number in starts if offset < end)
                    if any(begin < match.end(group) and match.start(group) < stop for begin, stop in taken):
                        continue
                    if pattern is _LABEL_OF:
                        # a label whose owner's words wrap: reported where the line alone does not
                        # already name a place by them
                        last = max(number for offset, number in starts if offset < _label_owner(joined, end)[1])
                        following = [offset for offset, number in starts if number > first]
                        if first == last or (following and _label_place(joined[: following[0]], end, domain)):
                            continue
                    member = pattern in (_MEMBER_SECTION, _MEMBER_NUMBERED_HEADING)
                    if member:
                        # as on one line: a name the member list holds, no unit after the number
                        if not _member_section(match["name"], match["number"], domain) or _UNIT_AFTER.match(
                                joined, match.end()):
                            continue
                        guess = domain is None or domain.members is None
                    elif _domain_text(pattern, joined, match, domain):
                        continue
                    else:
                        named = written if len(written) == len(joined) else joined
                        guess = not (pattern is _SECTION_WORD
                                    and _listed_member_before(named, match.start(), domain))
                        if guess and pattern is _SECTION_WORD and _listed_member_after(named, match.end(), domain):
                            # "section 9 of" and the member, which may open the next line
                            guess = False
                            after = _MEMBER_AFTER.match(named, match.end())
                            last = max(number for offset, number in starts if offset < after.end())
                        elif not guess:
                            # the member that names the section may end the line before
                            before = _member_before(named, match.start())
                            first = max(number for offset, number in starts if offset <= before.start(1))
                    if first != last:
                        opens, at = max((offset, number) for offset, number in starts if offset <= match.start(group))
                        # where it opens on its line, as written: the line's leading white space comes back
                        written_line = prose[at - 1]
                        place = len(written_line) - len(written_line.lstrip()) + match.start(group) - opens
                        found.append((at, kind, " ".join(match.group(group).split()), guess,
                                      (place, len(written_line))))
                        taken.append(match.span(group))
        paragraph.clear()

    for number, line in enumerate(lines, 1):
        stripped = prose[number - 1].strip()
        if number in blocks or number in skip or not stripped or stripped.startswith("|") or number in headings:
            close()
            continue
        paragraph.append((number, line))
    close()
    return found


def _destinations_masked(page: "_page.Page", code: frozenset[int]) -> list[str]:
    """The prose lines with what stands between each inline link's parentheses, as the parser
    reads the page's links, masked: a destination's words, a space in angle brackets or a
    parenthesis included, are no prose, and a link stays one word that holds `](`."""
    prose = _prose_text(page)
    ranges = [(link.text[1] + 2, link.end - 1) for link in page.structure.links
              if link.form == "inline" and link.end - 1 > link.text[1] + 2]
    if not ranges:
        return _page.lines(prose)
    masked = _page.lines(_md.blanked(prose, ranges, "x"))
    return [line if number in code else masked[number - 1] for number, line in enumerate(_page.lines(prose), 1)]


# A direction after a name, unless an object follows it, which makes it a preposition.
_OWN_DIRECTION = re.compile(
    r"(?<![-\w])(?:above|below)(?![-\w])(?!\s+(?:(?i:" + _OBJECT + r")(?![-\w])|[A-Z`\[⁠]))"
)
_OWN_PARENTHESES = re.compile(r"(?<!\])\(([^()\n]{1,160})\)")
_LEAD_IN_END = re.compile(r"[.,:;(]|\s[—–-]\s")
_OPENING_MARKS = "([\"'“‘*_"


def _own_citations(page: "_page.Page", skip: set[int]) -> list[tuple[int, str, str, _OwnCitation]]:
    """(line, kind, text, cause) for each plain-word citation a Markdown page makes of a
    heading of its own, or of the words one of its paragraphs or list items opens with: those
    words followed by above or below are a position, and a heading's words alone in parentheses
    are a citation that no rename keeps; each is cited by a same-page link instead."""
    lines = page.lines
    blocks = _code_lines(page)
    prose = _destinations_masked(page, blocks)
    headings = _heading_lines(page)
    # where each paragraph's or list item's text opens, as the parser reads its blocks
    openings = {}
    offsets = page.starts()
    for block in page.structure.blocks:
        if not block.heading:
            openings.setdefault(block.line, block.start - offsets[block.line - 1])
    names: dict[tuple[str, ...], tuple[str, bool]] = {}
    # An earlier name a heading's alias keeps cites that heading, as it is now.
    earlier: dict[str, tuple[str, str]] = {}
    for heading in page.headings:
        names.setdefault(tuple(_plain_words(heading.title)), (heading.anchor, True))
        for alias in heading.aliases:
            earlier.setdefault(alias, (heading.title, heading.anchor))
    # The words a paragraph or list item opens with, up to its first mark, are its lead-in.
    for number, column in sorted(openings.items()):
        if number in blocks or number > len(prose):
            continue
        body = prose[number - 1][column:].strip()
        # one that opens with HTML, such as an id's anchor element, has a name of its own
        if body[:1].isupper() and not lines[number - 1][column:].lstrip().startswith("<"):
            end = _LEAD_IN_END.search(body)
            words = _plain_words(body[: end.start()] if end else body)
            if words and len(words) <= 8:
                names.setdefault(tuple(words), (_anchor_slug(" ".join(words)), False))
    if not names:
        return []

    def named_by(written: str) -> tuple[str, tuple[str, bool] | None]:
        """The words the advice links and the name the written words cite, or None."""
        named = names.get(tuple(_plain_words(written)))
        if named is not None:
            return written, named
        title, anchor = earlier.get(_anchor_slug(written), ("", ""))
        return (title, (anchor, True)) if anchor else (written, None)

    found: list[tuple[int, str, str, _OwnCitation]] = []
    paragraph: list[int] = []

    def close() -> None:
        if not paragraph:
            return
        joined, starts = "", []
        for number in paragraph:
            starts.append((len(joined), number))
            joined += prose[number - 1].strip() + " "
        paragraph.clear()

        def line_at(offset: int) -> int:
            return max(number for start, number in starts if start <= offset)

        for match in _OWN_DIRECTION.finditer(joined):
            before = list(re.finditer(r"\S+", joined[: match.start()]))[-12:]
            for count in range(len(before), 0, -1):
                run = before[-count:]
                if any("](" in word.group(0) or "`" in word.group(0) for word in run):
                    continue
                first = run[0].group(0).lstrip(_OPENING_MARKS)
                if not first[:1].isupper():
                    continue
                written = " ".join([first] + [word.group(0) for word in run[1:]])
                shown, named = named_by(written)
                if named is None:
                    continue
                start = run[0].start() + len(run[0].group(0)) - len(first)
                found.append((line_at(start), "ordinal", f"{written} {match.group(0)}",
                              _OwnCitation(shown, named[0], named[1], True)))
                break
        for match in _OWN_PARENTHESES.finditer(joined):
            inner = match[1].split(";")[0].strip()
            shown, named = named_by(inner)
            if named is None or not named[1] or not inner[:1].isupper() or "](" in inner or "`" in inner:
                continue
            found.append((line_at(match.start()), "unlinked-citation", f"({inner})",
                          _OwnCitation(shown, named[0], True, False)))

    for number, line in enumerate(prose, 1):
        stripped = line.strip()
        if number in blocks or number in skip or not stripped or stripped.startswith("|") or number in headings:
            close()
            continue
        paragraph.append(number)
    close()
    return found


def _own_citation_advice(cause: _OwnCitation) -> str:
    """The message of a page's citation of its own heading or lead-in in words: the same-page link to write."""
    link = f"[{cause.written}](#{cause.anchor})"
    if cause.heading:
        return (f"cite this page's heading by a same-page link, {link}, which the check resolves and "
                f"an alias keeps through a rename" + ("; a direction names a place an edit moves" if cause.position else ""))
    return (f"give the paragraph that opens with {cause.written} an id, `<a id=\"{cause.anchor}\"></a>` at its "
            f"opening, and cite it by a same-page link, {link}")


def _own_revision(kind: str, value: str) -> bool:
    """A declaration's revision coordinate, such as `revision 1`, which a located binding
    place, such as a frame basis, holds for the declaration it is: a whole number, never a
    version, so `revision v3` or `rev. 3.3.0` stays a release name."""
    return kind == "release-version" and re.fullmatch(r"(?:[Rr]evision|[Rr]ev\.)\s+\d+", value) is not None


def _exact_identity(kind: str, value: str, basis_values: frozenset[str], two_part: bool = False) -> bool:
    """An exact version, release URI or digest other than the basis's own; on a
    third-party dependency's binding place (`two_part`), a two-part version too."""
    if kind == "content-digest":
        head = value.split("…")[0]
        return not any(known.startswith(head) for known in basis_values if len(known) == 64)
    if kind == "release-version":
        version = value
    elif kind == "version-in-name":
        match = _RELEASE_URI.search(value)
        if not match:
            return False
        version = match[1]
    else:
        return False
    if _VERSION.fullmatch(version):
        return version.removeprefix("v") not in basis_values
    # A two-part version, such as a tool's minimum `2.38`, unless it names the
    # basis's own line.
    if two_part and _EXACT_TWO_PART.fullmatch(version):
        line = version.removeprefix("v") + "."
        return not any(known.startswith(line) for known in basis_values)
    return False


# --- Citations ---------------------------------------------------------

# Links are read by the one link reader, `links.read`, by CommonMark's rules: inline,
# reference and definition, the destination in angle brackets or bare. A file's path written
# in angle brackets outside a link, `<PRODUCT.md#product-terms>` or `<rates.json>`, which
# CommonMark renders as text, is read as a citation of that file too, as the rule names it.
_FILE_SUFFIX = r"\.[A-Za-z][A-Za-z0-9]*"
_AUTOLINK = re.compile(r"<([^<>\s:]+" + _FILE_SUFFIX + r"(?:[?#][^<>\s]*)?)>")
# Text written as an inline link that CommonMark reads as plain text, such as `[x](my page.md)`:
# a label in brackets, then what stands in parentheses on its line. The parser reads it as no
# link; the pattern runs on text with code, HTML and every link the parser read blanked, and
# finds where the author meant one.
_WRITTEN_AS_LINK = re.compile(
    r"\[(?P<text>(?:[^\[\]\n\\]|\\.|\[[^\[\]\n]*\])*)\]\((?P<written>[^)\n]*)\)?"
)
# A template's placeholder: a destination's whole path, or its whole fragment, written as one
# `{…}` or `<…>`, or opening with a marker word, `replace-with`, `replace_with` or `replace-me`;
# never a query, and never a marker inside other words, as a heading's anchor may hold one.
_PLACEHOLDER = re.compile(r"(?i)\{[^{}]+\}|<[^<>]+>|(?:replace[-_]with|replace-me)(?![A-Za-z0-9])[^/]*")
# What stands between the parentheses of text written as an inline link that CommonMark reads
# as plain text, where it names a file: a relative path with a file's suffix, perhaps a query,
# a fragment and a title, such as `fee rules.md#bands` or `my data.json`.
_BROKEN_PAGE = re.compile(
    r"\s*(?P<path>(?![A-Za-z][\w+.-]*:)[^<>\s](?:[^<>\n]*?)" + _FILE_SUFFIX + r"(?:[?#][^\s<>]*)?)"
    r"(?:\s+(?:\"[^\"]*\"|'[^']*'|\([^()]*\)))?\s*"
)
# The plain form "MEMBER, Heading words": a member's name in capitals, a comma, then
# words that open with a capital. Words that open with a capital and a small letter are a
# citation; others, such as "QA cadence", are one only where they carry a name the member
# holds.
_MEMBER_CITATION = re.compile(
    r"(?<![\w/.#-])([A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*)(?:\.md)?,[ \t]*\n?[ \t]*(?=[A-Z])"
)
# The same form with the member's name in backticks, "`SPEC_METHOD.md`, Procedures".
_CODE_MEMBER_CITATION = re.compile(
    r"(?<![\w`])`([A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*)(?:\.md)?`,[ \t]*\n?[ \t]*(?=[A-Z])"
)
# The member that marks a tree as the method's payload: its `standards/` holds it.
METHOD_MEMBER = "SPEC_METHOD.md"
_WORDS_END = re.compile(r"[.;:!?()\[\]|\"*`<>]|\n[ \t]*(?:\n|[-*+>|#]|\d+[.)])")
_FRAGMENT_REFERENCE = re.compile(r"^(?:\.{1,2}/)*[^\s#:]*\.(?i:md|markdown|html?)#[^\s#]+$")
def _located_page(value: Any, root: Path) -> Path | None:
    """The page of the Product a locator field's value names without a fragment, from the Product's
    root: a relative path with a page's suffix; None for a directory, a URI or a fragment."""
    if not isinstance(value, str) or not value or value.endswith("/"):
        return None
    parsed = urlparse(value)
    path = unquote(parsed.path)
    if parsed.scheme or parsed.netloc or parsed.fragment or "#" in value or not path or path.startswith("/"):
        return None
    page = Path(os.path.normpath(root / path))
    return page if page.suffix.lower() in _PAGE_TARGETS and _within(page, root) else None


def _with_moved_page(document: Any, root: Path, old: Path, new: Path, roles: _fields.FieldRoles) -> Any:
    """The definition with each field that may locate a page of the Product (`roles`) and names `old`
    naming `new` instead, its fragment kept: what `stdo retarget` writes, read before it writes."""
    def walk(value: Any, path: tuple[Any, ...]) -> Any:
        if isinstance(value, dict):
            return {key: walk(item, path + (key,)) for key, item in value.items()}
        if isinstance(value, list):
            return [walk(item, path + (index,)) for index, item in enumerate(value)]
        if isinstance(value, str) and roles.locates(path):
            page, hashed, fragment = value.partition("#")
            if _located_page(page, root) == old:
                return "./" + new.relative_to(root).as_posix() + (hashed + fragment)
        return value
    return walk(document, ())
# A letter or numeral written at an element, such as "(c)" or "(ii)" at a
# premise, is the element's id. It is cited as "premise c", "premises a, b and
# d" or "premise (c)", and, in a table row, as "by (a) and (b)" or "by P0 and
# (c)". A bare letter is a citation only where a clause or cell ends after it:
# "premise a frame" cites nothing. The cited label is one the section holding
# the citation writes; one that names another section ("premise (c) of
# [Foundation to law](#foundation-to-law)") is not resolved.
_LABEL_TOKEN = r"\((?:[a-z]|[ivx]{2,4})\)"
_LABEL_SEPARATOR = r"(?:\s*,\s*|\s*,?\s+(?:and|or)\s+)"
_LABEL = re.compile(r"(?<![\w)])\(([a-z]|[ivx]{2,4})\)(?=\s|$)", re.M)
_PREMISE_LABELS = re.compile(
    r"(?<![\w-])[Pp]remises?\s+(?:"
    + _LABEL_TOKEN + r"(?:" + _LABEL_SEPARATOR + _LABEL_TOKEN + r")*"
    r"|[a-z]\b(?:" + _LABEL_SEPARATOR + r"[a-z]\b)*(?=[ \t]*(?:[|;.)]|\n[ \t]*\n|\n?\Z))"
    r")"
)
_BY_LABELS = re.compile(
    r"\b[Bb]y\s+(?:[A-Z][A-Za-z0-9]*\s+and\s+)?" + _LABEL_TOKEN + r"(?:\s+and\s+" + _LABEL_TOKEN + r")*"
)
_ANOTHER_SECTION = re.compile(r"\s+(?:of|in)\b")
_HTML_SUFFIXES = frozenset({".html", ".htm"})
# A Markdown or HTML page, whose fragments name its anchors; a link to any other file, or to a
# folder, cites it whole and resolves where it exists.
_PAGE_TARGETS = _MARKDOWN_SUFFIXES | _HTML_SUFFIXES
# A bare path in prose to a page, with or without a fragment, such as
# `specification/requirements/fees.md#night-fees`; a citation only where it names a page of
# the Product, from the citing page's folder or else from the Product's root.
_BARE_PATH = re.compile(
    r"(?<![\w./%~=:@#\\-])((?:\.{1,2}/)*(?:[\w.-]+/)*[\w-][\w.-]*\.(?i:md|markdown|html?)(?:#(?:[\w-]+|\{[\w-]+\}))?)"
    r"(?![\w/#{-]|\.\w)"
)
# The plain form with the heading's words in small letters, "SPEC_METHOD, reference binding".
_LOWER_MEMBER_CITATION = re.compile(r"(?<![\w/.#-])([A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*)(?:\.md)?,[ \t]*\n?[ \t]*(?=[a-z])")
# The plain form with the member's name not in capitals, "spec_method, design records": a name
# with its underscore, which no ordinary word carries; a one-word name in small letters, such as
# "release", is an ordinary word.
_SMALL_MEMBER_CITATION = re.compile(
    r"(?<![\w/.#-])([A-Za-z][A-Za-z0-9]*(?:_[A-Za-z0-9]+)+)(?:\.md)?,[ \t]*\n?[ \t]*(?=[A-Za-z])"
)
BASIS_REFERENCE = "#/constitution/stdo/basis"


# A heading's anchor from its words (`page.anchor_slug`): the page numbers its headings.
_anchor_slug = _page.anchor_slug


def _section_anchors(page: "_page.Page") -> list[str]:
    """For each line, the anchor of the section that holds it, from its heading to
    the next heading of any level; "" before the first heading."""
    return list(page.section_anchors)


@functools.lru_cache(maxsize=1024)
def _text_anchors(page: Path, text: str) -> frozenset[str]:
    """The anchors a page holds when it reads as `text`, as `_Targets.anchors` reads them from disk."""
    return _Targets(texts={page: text}).anchors(page) or frozenset()


# the token a lettered label is written as, `(b)` or `(iii)`: every label `_lettered` reads is a
# `_LABEL` match, which holds one
_LABEL_SHAPE = re.compile(_LABEL_TOKEN)


def _label_wall(character: str) -> bool:
    """A character no pattern `_lettered` reads labels by takes into a match or looks past: `_LABEL`,
    `_PREMISE_LABELS`, `_BY_LABELS`, `_ID_LABEL` and `_LABEL_OF` take letters, digits, `_`, `-`,
    `,`, parentheses and white space alone, a line end among it, and look before or after a match
    at no character past the next of these, so each match is read from the run between two of them
    alone; `_BY_LABELS` also reads whether its line's text opens with `|`."""
    return not (character.isspace() or character.isalnum() or character in "-,()_")


@functools.lru_cache(maxsize=1024)
def _letter_decidable(text: str) -> bool:
    """Whether a Markdown page read as `text` lets its own parse decide where a letter written in a
    paragraph keeps its anchors (`_letter_keeps_anchors`): it opens with no front-matter opening
    (`---`, spaces or tabs after it allowed) it does not read as front matter, which a letter could
    make front matter, and holds no link reference definition, which a label a letter is written
    in could come to name or cease to name. A footnote definition is no link reference definition,
    and a letter in a paragraph opens or closes none: its opening holds `]:`, which no paragraph a
    letter is written in holds (`_letter_keeps_anchors`)."""
    if _md.front_opening(text) and not _md.front_matter(text):
        return False
    return not any(link.form == "definition" for link in _page.of(text).structure.links)


def _letter_keeps_anchors(page: Path, text: str, at: int) -> bool:
    """Whether a letter written at `at` leaves the page's anchors as they are, decided from the
    page's own parse without the text the letter makes: True only where it does; False where this
    reading cannot say, and `_anchor_reads` reads that text.

    It says so where `at` follows a character of a paragraph's text, no heading's, on the same
    line, on a page `_letter_decidable` admits; where the paragraph holds no `<` (no HTML, no
    autolink) and no `]:` (no definition); where the character is no white space, backslash, `!`,
    quotation mark or parenthesis, no `]` before `(` and no backtick before a backtick;
    and where the line's text as the check reads it (`_visible`) holds a character before `at`.
    Each line is read as a block's start, a setext underline or a paragraph's end by its first
    characters after its container's marks, or by characters a letter is none of, so every block
    stays as it was, the paragraph a paragraph a letter longer. No escape, code span, link or image
    changes: the letter splits no run of backticks, follows no backslash, cuts no link from its
    destination nor a destination from its title, and with no definition no label names one. So the
    headings, their aliases and the anchors HTML elements declare are the page's own, and the text
    the check reads labels in gains one character, the letter or, inside a code span, a blank,
    which opens no line's text there, as a table row's `|` does (`_BY_LABELS`). Every label
    `_lettered` reads holds a `_LABEL_TOKEN`, the letter makes none (that would be `(z)`, after a
    parenthesis), and what `_lettered` reads around it is read from the run between the two
    `_label_wall` characters about it: where that run holds no `_LABEL_TOKEN`, no label changes."""
    if not _markdown(page) or not 0 < at <= len(text):
        return False
    before, after = text[at - 1], text[at : at + 1]
    if before.isspace() or before in "\\!\"'()" or (before, after) in {("]", "("), ("`", "`")}:
        return False
    if not _letter_decidable(text):
        return False
    blocks = _page.of(text).structure.blocks
    index = bisect.bisect_left(blocks, at, key=lambda block: block.start) - 1
    block = blocks[index] if index >= 0 and at <= blocks[index].end else None
    if block is None or block.heading or "<" in text[block.start : block.end] or "]:" in text[block.start : block.end]:
        return False
    shown = _visible(text)
    if not shown[shown.rfind("\n", 0, at) + 1 : at].strip():
        return False  # all before it on its line is code the check blanks: the letter could open the line's text
    start = at - 1
    while start >= 0 and not _label_wall(shown[start]):
        start -= 1
    end = at
    while end < len(shown) and not _label_wall(shown[end]):
        end += 1
    return not _LABEL_SHAPE.search(shown, start + 1, end)


def _anchor_reads(page: Path, text: str, span: tuple[int, int]) -> bool:
    """Whether an anchor of the page is made from the text at `span`: the rewrite position of a
    span. A letter written at the end of its text, inside the angle brackets a link's destination
    may be written in, is read through the check's own anchor function; where the page's anchors
    then differ, a rewrite of the span would rename an anchor. A heading's words, a link's or an
    image's label among them, make its anchor; a destination, an HTML tag and any text outside a
    heading make none. Where the page's own parse shows the letter keeps every anchor
    (`_letter_keeps_anchors`), the text with the letter is not read; elsewhere it is read apart
    (`page.apart`), and nothing read of it is kept."""
    start, end = span
    at = end - 1 if end - start >= 2 and text[start] == "<" and text[end - 1] == ">" else end
    if _letter_keeps_anchors(page, text, at):
        return False
    with _page.apart():
        lettered = _Targets(texts={page: text[:at] + "z" + text[at:]}).anchors(page) or frozenset()
    return lettered != _text_anchors(page, text)


def _anchor_reading(page: Path, text: str | None, span: tuple[int, int] | None, line: int) -> str | None:
    """Where an anchor of the page is made from the text at `span`, the anchor of the heading whose
    words hold it ("" where no heading's lines hold it); None where no anchor is made from it."""
    if text is None or span is None or not _anchor_reads(page, text, span):
        return None
    heading = _page.of(text).heading_lines.get(line)
    return heading.anchor if heading is not None else ""


def _alias_line(anchor: str) -> str:
    """The alias that keeps a heading's earlier anchor, as a message writes it."""
    return f'<a id="{anchor or "<earlier anchor>"}"></a>'


def _alias_remedy(anchor: str, place: str) -> str:
    """Where a heading of `place` was renamed: its earlier anchor written as an alias on the line
    directly after it, beside any alias already there, since an anchor line below the alias line is
    no alias."""
    return (f"write its earlier anchor as an alias, {_alias_line(anchor)}, on the line directly after it in {place}, "
            "beside any alias already there")


def _numbered_heading_advice(page: "_page.Page", line: int) -> str:
    """At a numbered heading: where its words without the number would take or move an address, as
    where another heading of the page holds those words, the section is named by words no other
    heading holds, naming the heading that holds them; "" where they would not, and the rule's advice
    stands as written."""
    title = next((heading.title for heading in page.headings if heading.line == line), None)
    if title is None or title not in page.line(line):
        return ""
    bare = _NUMBERED_TITLE.sub("", title, count=1).lstrip()
    if not bare or bare == title:
        return ""
    change, _ = _address_change(page, line, page.line(line).replace(title, bare, 1))
    if not change:
        return ""
    return (f"{KINDS['numbered-heading']}, in words no other heading of the page holds: written without its number, "
            f"as {bare}, {change}")


def _addresses(page: "_page.Page") -> tuple[dict[str, frozenset[tuple[str, int]]], dict[tuple[str, int], int]]:
    """Each address a page holds, with the elements that answer to it, and each element's line: a
    heading, by its place among the page's headings, under its anchor, with the number of a repeated
    heading's words, and under each alias; any other element with an `id` or `name` outside code, by
    its place among those. An alias equal to its own heading's anchor names one element twice."""
    held: dict[str, set[tuple[str, int]]] = {}
    where: dict[tuple[str, int], int] = {}
    alias_lines: set[int] = set()
    for index, heading in enumerate(page.headings):
        where[("heading", index)] = heading.line
        for address in [heading.anchor, *heading.aliases]:
            held.setdefault(address, set()).add(("heading", index))
        if heading.aliases:
            alias_lines.add(heading.last + 1)
    others = [anchor for anchor in page.structure.anchors if anchor.line not in alias_lines]
    for index, anchor in enumerate(others):
        where[("element", index)] = anchor.line
        held.setdefault(anchor.name, set()).add(("element", index))
    return {address: frozenset(elements) for address, elements in held.items()}, where


# Words no heading holds, standing for any words a remedy leaves to the author: a rename of a heading
# whose words a later heading shares moves that heading's anchor, whatever the words.
_ANY_WORDS = "words no other heading holds 0e1f"


def _address_change(page: "_page.Page", line: int, new_line: str | None = None,
                    alias: str | None = None) -> tuple[str, str]:
    """What a remedy at `line`, in a heading's words, does to the page's addresses: the line
    rewritten as `new_line`, or, where it is None, the heading's words changed to any words, and
    `alias` written on the line directly after the heading, beside any alias already there. Returns
    the collision, "" where none: each address that would name two elements, each that would name
    another element than it names now, and the address of a heading whose words the remedy gives
    the heading too, which then names the first of two headings of the same words and so no element
    a citation can rely on (`numbered-anchor`), with the elements by their lines now; and the
    heading's anchor after the remedy."""
    heading = page.heading_lines.get(line)
    if heading is None:
        return "", ""
    lines = page.lines
    edited = list(lines)
    if new_line is not None:
        edited[line - 1] = new_line
    else:
        opening = re.match(r"^[ ]{0,3}#{1,6}(?:[ \t]+|$)", lines[heading.line - 1])
        edited[heading.line - 1] = (opening[0] if opening else "") + _ANY_WORDS
    if alias:
        at = heading.last
        if at < len(edited) and _ALIAS_LINE.match(edited[at]):
            edited[at] = edited[at].rstrip() + " " + _alias_line(alias)
        else:
            edited.insert(at, _alias_line(alias))
    # the page as the remedy would leave it, a text of its own, read apart (`page.apart`)
    before, where = _addresses(page)
    with _page.apart():
        edited_page = _page.of("\n".join(edited))
        after, _ = _addresses(edited_page)
        now = edited_page.headings
    index = page.headings.index(heading)
    anchor = now[index].anchor if index < len(now) else ""

    def element(key: tuple[str, int]) -> str:
        return f"the {'heading' if key[0] == 'heading' else 'element'} at line {where.get(key, line)}"

    found: list[str] = []
    for address, elements in sorted(after.items()):
        if len(elements) > 1 and len(before.get(address, ())) <= 1:
            first, second = sorted(elements)[:2]
            found.append(f"{address} would name both {element(first)} and {element(second)}")
        elif len(before.get(address, ())) == 1 and elements != before[address]:
            found.append(f"{address}, the address of {element(next(iter(before[address])))}, would name "
                         f"{element(next(iter(elements)))}")
    # the heading given the words an earlier heading holds: that heading's address stays, but names the first of
    # two headings of the same words, which no citation can rely on. Its address is the anchor the page gives it
    # (`page.Heading.anchor`), which is not their words' anchor where another heading holds that one.
    words = [found_heading.base for found_heading in now]
    held_before = [found_heading.base for found_heading in page.headings]
    if index < len(words):
        base = words[index]
        first = words.index(base)
        address = now[first].anchor
        if first != index and words.count(base) > held_before.count(base) and address in before:
            found.append(f"{address}, the address of {element(('heading', first))}, would name the first of "
                         f"{words.count(base)} headings of the same words, with {element(('heading', index))}")
    return "; ".join(found), anchor


def _of_form(cited: str, middle: str) -> bool:
    """Whether `middle`, the part of an anchor a correction would write where `cited` stands, is of
    the citation's form: for a path with a suffix, a text that ends, as an anchor reads it, with that
    suffix and what follows the path; for an id, an id; any text for any other."""
    path = re.split(r"[#?]", cited, maxsplit=1)[0]
    suffix = os.path.splitext(path.rstrip("/"))[1]
    if suffix:
        ending = _md.slug(suffix + cited[len(path):])
        return middle.endswith(ending) and len(middle) > len(ending)
    if re.fullmatch(r"(?:[A-Z][A-Z0-9]*-)+[A-Z0-9]+", cited):
        return re.fullmatch(r"(?:[a-z][a-z0-9]*-)+[a-z0-9]+", middle) is not None
    return True


def _written_collisions(page: "_page.Page", line: int, cited: str, alias: str | None = None) -> str:
    """Where a correction writes words the check does not know, as the path to where a page is now:
    the collisions of each correction that writes, where the citation's text `cited` stands in the
    heading's words, a text that makes another element's address, the words around it kept. Each
    other heading whose anchor, by its words, is the heading's words with another text there, and
    each alias or other element whose name is, is one; each is checked as `_address_change` checks a
    known line, the alias written too, and named with the text the correction would write. The text
    is one of the citation's form (`_of_form`): a path's correction is a path of its suffix, what
    follows the path kept, and an id's is an id. A text equal to `cited` writes no correction, and a
    heading of the same words now is `_address_change`'s case of any words."""
    heading = page.heading_lines.get(line)
    if heading is None or not cited:
        return ""
    words = _md.plain(heading.title)
    first, last = words.find(cited), words.rfind(cited)
    if first < 0:
        return ""
    prefix, suffix = words[:first], words[last + len(cited):]
    head, tail, own = _md.slug(prefix), _md.slug(suffix), _md.slug(words[first:last + len(cited)])
    index = page.headings.index(heading)
    candidates: list[tuple[str, str]] = []
    for other_index, other in enumerate(page.headings):
        if other_index == index:
            continue
        other_words = _md.plain(other.title)
        written = (other_words[len(prefix):len(other_words) - len(suffix)]
                   if other_words.lower().startswith(prefix.lower()) and other_words.lower().endswith(suffix.lower())
                   and len(other_words) > len(prefix) + len(suffix) else None)
        candidates.append((other.base, written or ""))
        candidates.extend((name, "") for name in other.aliases)
    held, _ = _addresses(page)
    candidates.extend((name, "") for name, elements in held.items() if any(kind == "element" for kind, _ in elements))
    opening = re.match(r"^[ ]{0,3}#{1,6}(?:[ \t]+|$)", page.line(heading.line))
    found: dict[str, str] = {}
    for address, written in candidates:
        middle = address[len(head):len(address) - len(tail)]
        if (not address.startswith(head) or not address.endswith(tail) or len(address) <= len(head) + len(tail)
                or middle == own or not _of_form(cited, middle)):
            continue
        text = written or middle
        if text in found:
            continue
        change, _ = _address_change(page, heading.line, (opening[0] if opening else "") + prefix + text + suffix, alias)
        if change:
            found[text] = f"where the correction writes {text}, {change}"
    return "; ".join(found.values())


# The corrections that write a citation's new text, each with that text: the words the heading's line
# takes where the correction is written as printed.
_WRITTEN_VALUE = (
    re.compile(r"^write the destination in angle brackets, (.+?): as written it is no link"),
    re.compile(r"^write the name as the file system holds it, (.+?): "),
    re.compile(r"^write the path from this page, (?!not from /)(.+?): a path that opens with /"),
    re.compile(r"^write the heading's words as the heading writes them, capitals included, (.+?): "),
    re.compile(r"^write the member's name in capitals and the heading's words as the heading writes them, (.+?): "),
    re.compile(r"^write (.+?): \S+ is now in \S+"),
)


def _edited_line(line: str, cited: str, value: str) -> str | None:
    """The line with the citation as written, `cited`, replaced by a correction's text in its form:
    a link whole, a reference definition, an autolink, an attribute, or the text alone. None where
    the citation is not placed once."""
    if re.match(r"!?\[[^\]]*\]\(", value):
        pattern = r"!?\[[^\]]*\]\([^)\n]*\)"
    elif re.match(r"\[[^\]]+\]: ", value):
        pattern = r"\[[^\]]+\]:[ \t]*\S+"
    elif value.startswith("<"):
        pattern = r"<[^<>\n]+>"
    elif re.match(r"[\w-]+=\"", value):
        pattern = r"[\w-]+=\"[^\"]*\""
    else:
        pattern = re.escape(cited)
    spans = [match.span() for match in re.finditer(pattern, line) if cited in match[0]]
    if len(spans) != 1:
        return None
    start, end = spans[0]
    return line[:start] + value + line[end:]


def _heading_remedy(reading: str, correction: str, text: str | None = None, line: int = 0, cited: str = "") -> str:
    """The remedy at a dead citation in text an anchor is made from, at every form the check reads
    there: the alias that keeps the heading's anchor, `reading`, whatever its words become, then the
    correction by hand, since no command rewrites the citation there. The address it proposes is
    checked first, on the page's `text`: the alias, and the heading's words as the correction writes
    them, or any words where it writes none, and then each text the correction may write that makes
    another element's address (`_written_collisions`). Where either would take an address, the remedy
    is the correction by hand, naming the collision and the correction the citation needs."""
    if text is not None and line:
        page = _page.of(text)
        value = next((match[1] for pattern in _WRITTEN_VALUE if (match := pattern.match(correction))), None)
        new_line = _edited_line(page.line(line), cited, value) if value and cited and line <= len(page.lines) else None
        change, _ = _address_change(page, line, new_line, reading)
        words = "as the correction writes them" if new_line is not None else "whatever they become"
        if not change and new_line is None:
            # words the check does not know, as the path to where the page is now: each text the correction may
            # write that makes another element's address
            change, words = _written_collisions(page, line, cited, reading), "as the correction may write them"
        if change:
            return (f"correct it by hand, keeping every address: the heading's remedy, the alias {_alias_line(reading)} "
                    f"and then the correction, written as it reads, would change the heading's words {words}, and then "
                    f"{change}; keep the words the heading's anchor is made from, as a link whose label is those words "
                    f"does, or choose words no heading of the page holds and check again; the correction the citation "
                    f"needs: {correction}")
    return (f"first keep the heading's anchor: write {_alias_line(reading)} on the line directly after the heading, "
            f"beside any alias already there, since the citation stands in its words and no command rewrites it; "
            f"then {correction}")


def _lettered(text: str, spans: bool = False) -> tuple[set[str], list[tuple[Any, ...]]]:
    """The labels a page writes at its elements, each as `<section anchor>(<letter>)`,
    and its lettered citations, each as (line, text, the label it cites), with `spans` the
    offsets of its text after them. A citation cites the label in the section that holds it."""
    shown = _visible(text)
    sections = _page.of(text).section_anchors

    def section(line: int) -> str:
        return sections[line - 1] if line <= len(sections) else ""

    cited: list[tuple[int, str, list[str], int]] = []
    taken: list[tuple[int, int]] = []
    for match in _PREMISE_LABELS.finditer(shown):
        taken.append(match.span())
        if not _ANOTHER_SECTION.match(shown, match.end()):
            rest = match.group(0).split(None, 1)[1]
            cited.append((match.start(), match.group(0), re.findall(r"\b(?:[a-z]|[ivx]{2,4})\b", rest), match.end()))
    for match in _BY_LABELS.finditer(shown):
        start = shown.rfind("\n", 0, match.start()) + 1
        if shown[start:].lstrip().startswith("|"):
            taken.append(match.span())
            cited.append((match.start(), match.group(0), re.findall(r"\(([a-z]|[ivx]{2,4})\)", match.group(0)),
                          match.end()))
    # "ID (x)" cites the label in the section ID opens; it writes no label here, nor does a label
    # placed by "of", such as "point (iii) of the safety page".
    taken.extend(match.span() for match in _ID_LABEL.finditer(shown))
    taken.extend(match.span() for match in _LABEL_OF.finditer(shown))
    labels = {
        f"{section(_line_at(shown, match.start()))}({match[1]})"
        for match in _LABEL.finditer(shown)
        if not any(start <= match.start() < end for start, end in taken)
    }
    citations: list[tuple[Any, ...]] = []
    for offset, phrase, letters, end in sorted(cited):
        line = _line_at(shown, offset)
        phrase = " ".join(phrase.split())
        for letter in letters:
            label = f"{section(line)}({letter})"
            citations.append((line, phrase if len(letters) == 1 else f"({letter}) in {phrase}", label)
                             + (((offset, end),) if spans else ()))
    return labels, citations


@dataclass(frozen=True)
class Citation:
    """One citation of a heading or declared id: the page and line that cite, its
    form (`link`, `plain`, `field` or `label`), its text, the page cited and the anchors
    the citation may name (a plain citation's longer word runs first)."""

    page: Path
    line: int
    form: str
    text: str
    target: Path
    anchors: tuple[str, ...]
    # A link's label; for a plain citation, where its member was looked for.
    label: str = ""
    # Why a citation cannot resolve, where its reading knows it (`_Why`); None otherwise.
    why: _Why | None = None
    # Where its text lies in the page, as offsets: a link's destination, a field's value
    # or a plain citation's member name; and a link's label. `stdo retarget` rewrites them.
    span: tuple[int, int] | None = None
    label_span: tuple[int, int] | None = None
    # `markdown` for a Markdown link the link reader reads, whose destination a rewrite writes in
    # angle brackets where it holds a space or a parenthesis
    syntax: str = ""
    # The form a destination is written in, which a message writes its remedy in: `inline`,
    # `image`, `definition`, `written` (text written as a link), `angle` (a path in angle
    # brackets), an HTML attribute's name, `path` (a bare path) or `field`.
    shape: str = ""
    # Why a citation that resolves is listed as not resolved: its fragment is a placeholder.
    listed: str = ""
    # A link whose path opens with `/`: resolved from the Product's root, and a dead citation
    # wherever it stands, since a host reads `/` as its own root.
    rooted: bool = False


# a cited target's states beside those `page` names: a readable page, a file that is no page
_PAGE, _FILE = "page", "file"


@dataclass
class _Targets:
    """The anchors of cited pages: each heading's anchor, each declared id (an
    `id` or `name` attribute) and each label a section writes at an element;
    None for a page that does not exist."""

    cache: dict[Path, frozenset[str] | None] = field(default_factory=dict)
    # For each page, each heading anchor whose words two or more headings hold, keyed by the anchor the words
    # make (`page.Heading.base`), with the anchors of all of them.
    repeated: dict[Path, dict[str, tuple[str, ...]]] = field(default_factory=dict)
    # For each page, each heading's anchor with the anchor its words make: the group of `repeated` it stands in,
    # whatever anchor its place gave it, as `notes-1-1` for the first `Notes 1` where the second `Notes` holds
    # `notes-1`.
    bases: dict[Path, dict[str, str]] = field(default_factory=dict)
    # For each page, the names a plain citation of it may bind (see `plain`).
    headings: dict[Path, tuple[tuple[tuple[str, ...], str], ...]] = field(default_factory=dict)
    # For each page, the names the names record lists that it no longer holds: a plain
    # citation that carries one binds it, and is dead, rather than a shorter name.
    gone: dict[Path, frozenset[str]] = field(default_factory=dict)
    # For each page, each anchor that a heading has only by its place among the headings
    # whose words it repeats, such as `notes-1` for the second Notes, with those words.
    placed: dict[Path, dict[str, str]] = field(default_factory=dict)
    # For each page, each anchor that the first of two or more headings with the same words has, with
    # no id or alias that writes it, mapped to those words' anchor: an insert or a reorder above the
    # heading gives it to another of them, so it too is a place. It is the anchor the page gives the
    # heading, such as `notes` where a later heading is `notes-1`, and not the words' anchor where
    # another heading holds that one: `Notes`, `Notes`, `Notes 1`, `Notes 1` give the first `Notes 1`
    # `notes-1-1`, since the second `Notes` holds `notes-1`.
    first: dict[Path, dict[str, str]] = field(default_factory=dict)
    # The Product's root and its pages, with each page the names record lists that is gone:
    # a bare path in prose is a citation only where it names one of them.
    root: Path | None = None
    product_pages: frozenset[Path] = frozenset()
    missing: frozenset[Path] = frozenset()
    # each folder's names as written, read once a run
    listings: dict[Path, frozenset[str]] = field(default_factory=dict)
    # pages read as these texts rather than from disk: `stdo retarget` reads the pages as its
    # rewrites leave them before it writes, so its dry run and its write read the same text
    texts: dict[Path, str] = field(default_factory=dict)
    # each cited target's state (`state`), decided once a run
    states: dict[Path, str] = field(default_factory=dict)

    def exists(self, path: Path) -> bool:
        """Whether a file or folder is there by its name as written (`_exists`)."""
        return _exists(path, self.root, self.listings)

    def page(self, path: Path) -> "_page.Page | None":
        """A Markdown or HTML page as the run reads it: the text `texts` holds for it, or its file,
        read once in the command; None where it is no readable page there."""
        if path in self.texts:
            return _page.of(self.texts[path])
        if not self.exists(path) or _through_symlink(path, self.root):
            return None
        read = _page.read(path)
        return read if isinstance(read, _page.Page) else None

    def state(self, path: Path) -> str:
        """What a cited target is, decided once a run: absent (a path through a symlink below the
        root among them, which is not followed), a folder, a file that is no page, a readable page,
        or the reason a page that is there cannot be read."""
        if path not in self.states:
            if path in self.texts:
                state = _PAGE
            elif not self.exists(path) or _through_symlink(path, self.root):
                state = _page.ABSENT
            elif not _page_target(path):
                state = _page.FOLDER if path.is_dir() else _FILE
            else:
                read = _page.read(path)
                state = (_PAGE if isinstance(read, _page.Page) else read.why if read.why in (_page.FOLDER, _page.ABSENT)
                         else _not_a_page_reason(read, True)[0])
            self.states[path] = state
        return self.states[path]

    def unreadable(self, path: Path) -> str | None:
        """Why a page that is there cannot be read: not UTF-8 text, or a NUL byte; None for any
        other target, absent, a folder, a file that is no page or a readable page."""
        state = self.state(path)
        return None if state in (_page.ABSENT, _page.FOLDER, _FILE, _PAGE) else state

    def anchors(self, page: Path) -> frozenset[str] | None:
        if page not in self.cache and _whole(page):
            # a file that is no Markdown or HTML page, or a folder: there where it exists, unread,
            # with no anchor
            self.cache[page], self.repeated[page], self.bases[page] = (
                frozenset() if self.exists(page) else None), {}, {}
        if page not in self.cache:
            found: set[str] | None = None
            repeated: dict[str, tuple[str, ...]] = {}
            bases: dict[str, str] = {}
            read = self.page(page)
            if read is not None:
                # an anchor exists where a rendered page has one: an `id`, or an `a` element's
                # `name`, of an HTML element outside code; escaped HTML, HTML shown in code or a
                # comment, and any other attribute declare nothing
                markdown = _markdown(page)
                attributes = (
                    {anchor.name for anchor in read.structure.anchors} if markdown
                    else {anchor.name for anchor in _page.through(_md.html_page, read.text)[0]}
                )
                found = set(attributes)
                if markdown:
                    found |= _lettered(read.text)[0]
                    found |= {heading.anchor for heading in read.headings}
                    bases = {heading.anchor: heading.base for heading in read.headings}
                    groups: dict[str, list[str]] = {}
                    for heading in read.headings:
                        groups.setdefault(heading.base, []).append(heading.anchor)
                    repeated = {base: tuple(held) for base, held in groups.items() if len(held) > 1}
                    # each anchor a heading holds only by its place among the headings of its words
                    self.placed[page] = {
                        anchor: base for base, held in repeated.items() for anchor in held[1:] if anchor not in attributes
                    }
                    aliases = {alias for heading in read.headings for alias in heading.aliases}
                    # the anchor the page gives the first of them (`page.Heading.anchor`), never their words'
                    # anchor where another heading holds it
                    self.first[page] = {
                        held[0]: base for base, held in repeated.items()
                        if held[0] not in attributes and held[0] not in aliases
                    }
            self.cache[page] = None if found is None else frozenset(found)
            self.repeated[page], self.bases[page] = repeated, bases
        return self.cache[page]

    def bound(self, citation: Citation) -> str | None:
        """The one anchor a citation binds in its page, None where it binds none. A plain
        citation binds the longest heading whose words it carries in full, never a shorter
        one its words also carry; a link, field or label binds the anchor it writes."""
        anchors = self.anchors(citation.target) or frozenset()
        candidates = citation.anchors if citation.form == "plain" else citation.anchors[:1]
        return next((anchor for anchor in candidates if anchor in anchors), None)

    def ambiguous(self, citation: Citation) -> tuple[str, ...]:
        """For a plain citation whose words two or more headings of its page hold, the
        anchors of those headings; the words cite no one of them. Otherwise empty. The group is
        found by the words of the heading the citation binds (`bases`), whatever anchor each
        heading of it took, a number another group's heading holds among them."""
        anchor = self.bound(citation) if citation.form == "plain" else None
        base = self.bases.get(citation.target, {}).get(anchor) if anchor is not None else None
        return self.repeated.get(citation.target, {}).get(base, ()) if base is not None else ()

    def resolves(self, citation: Citation) -> bool:
        """A citation without a fragment cites its target whole: it resolves wherever the target is
        there, a folder, a file that is no page, a page, readable or not. A fragment of a folder is
        not checked, and one of a page that cannot be read is judged nowhere: the page makes the
        report invalid (`unreadable`)."""
        state = self.state(citation.target)
        if not citation.anchors or state not in (_PAGE, _FILE, _page.ABSENT):
            return state != _page.ABSENT
        return self.bound(citation) is not None and not self.ambiguous(citation)

    def plain(self, page: Path) -> tuple[tuple[tuple[str, ...], str], ...]:
        """What a plain citation of `page` may name: each heading's words, as a plain citation
        compares them, with its anchor, longest first, then each other name the page holds, an
        alias or an `id` or `name` attribute, as its anchor alone."""
        if page not in self.headings:
            names: list[tuple[tuple[str, ...], str]] = []
            read = self.page(page) if _markdown(page) else None
            if read is not None:
                names = [(tuple(_plain_words(heading.title)), heading.anchor) for heading in read.headings]
                names.sort(key=lambda name: -len(name[0]))
                held = {anchor for _, anchor in names}
                names += [((), anchor) for anchor in sorted((self.anchors(page) or frozenset()) - held)]
                names += [((), anchor) for anchor in sorted(self.gone.get(page, frozenset()) - held)]
            elif page in self.missing:
                # a page the names record lists and no longer read: its names bind, and are dead
                names += [((), anchor) for anchor in sorted(self.gone.get(page, frozenset()))]
            self.headings[page] = tuple(names)
        return self.headings[page]

    def names(self, page: Path, anchor: str) -> tuple[str, frozenset[str]]:
        """The heading an anchor or alias names in `page`, and all of its names: its
        anchor and each alias written at it. A name no heading holds names itself."""
        read = self.page(page) if _markdown(page) else None
        for heading in read.headings if read is not None else ():
            if anchor == heading.anchor or anchor in heading.aliases:
                return heading.anchor, frozenset({heading.anchor, *heading.aliases})
        return anchor, frozenset({anchor})


# The line of an offset, by the one line model (`page.line_at`).
_line_at = _page.line_at


def _listing(directory: Path) -> frozenset[str]:
    """The names a directory holds as written, which a case-insensitive file system does not
    compare."""
    try:
        return frozenset(os.listdir(directory))
    except OSError:
        return frozenset()


def _exists(path: Path, root: Path | None, listings: dict[Path, frozenset[str]] | None = None) -> bool:
    """Whether a file or folder is there by its name as written. Below the Product's root each
    part of the path is compared with the name its folder holds, letter case and Unicode
    normalization form included, which a file system that folds them does not compare: a host that
    compares them serves no other.
    No folder that is a symlink is listed, so nothing below a symlink below the root is there
    (`_through_symlink`). Elsewhere the file system decides."""
    if root is None or path == root or not _within(path, root):
        return os.path.lexists(path)
    current = root
    for part in path.relative_to(root).parts:
        if current != root and current.is_symlink():
            return False
        names = listings.get(current) if listings is not None else None
        if names is None:
            names = _listing(current)
            if listings is not None:
                listings[current] = names
        if part not in names:
            return False
        current = current / part
    return True


def _through_symlink(path: Path, root: Path | None) -> bool:
    """Whether a path below the Product's root is a symlink or lies below one: no reader follows it."""
    if root is None or path == root or not _within(path, root):
        return False
    return _page.linked(path, root)


def _named(value: Path | str, root: Path) -> Path:
    """A path the command is given, as it reads it: resolved, save where a part of it below the
    Product's root is a symlink, which is not followed: then as written, from the root."""
    written = Path(os.path.abspath(value))
    for above in (*reversed(written.parents), written):
        if above.resolve() == root:
            lexical = Path(os.path.normpath(root / written.relative_to(above)))
            if _through_symlink(lexical, root):
                return lexical
            break
    return Path(value).resolve()


def _as_named(path: Path, root: Path) -> Path | None:
    """The path as the file system names it, where `path` names a file or folder below the
    Product's root in other letter case; None otherwise, and for a path through a symlink."""
    if _exists(path, root) or not _within(path, root) or _through_symlink(path, root) or not os.path.lexists(path):
        return None
    current = root
    for part in path.relative_to(root).parts:
        names = _listing(current)
        found = part if part in names else next((name for name in sorted(names) if name.casefold() == part.casefold()), None)
        if found is None:
            return None
        current = current / found
    return current


def _page_target(target: Path) -> bool:
    """Whether a target is a Markdown or HTML page, whose fragment names an anchor, by its suffix
    in any letter case."""
    return target.suffix.lower() in _PAGE_TARGETS


def _markdown(path: Path) -> bool:
    return path.suffix.lower() in _MARKDOWN_SUFFIXES


# A plain citation's words run to the end of its paragraph: a blank line, or a line that
# opens a list item, a quotation, a table row or a heading.
_PARAGRAPH_END = re.compile(r"\n[ \t]*(?:\n|[-*+>|#]|\d+[.)])")
_RUN_WORD = re.compile(r"\S+")
# What may follow a name's last word in the citation's word: a possessive ending and marks.
_NAME_TAIL = re.compile(r"(?:['’]s)?[^\w]*")
_RUN_TAIL = re.compile(r"(?:['’]s)?[^\w`]*$")


def _fold(text: str) -> str:
    """Words as a plain citation and a heading are compared: link syntax, entities, tags,
    backticks and emphasis read as their text, a curly apostrophe as a straight one, case
    folded."""
    value = _page.through(_md.plain, text)
    value = value.replace("`", "").replace("*", "").replace("’", "'")
    value = re.sub(r"(?<!\w)_+|_+(?!\w)", "", value)
    return unicodedata.normalize("NFC", value).casefold()


def _plain_words(title: str) -> list[str]:
    return _fold(title).split()


def _plain_run(
    text: str, start: int, names: tuple[tuple[tuple[str, ...], str], ...]
) -> tuple[str, str, int] | None:
    """The name of its member a plain citation binds, from the words after its comma at
    `start`: the longest name the member holds whose words the citation carries in full,
    the heading's own punctuation included, never a shorter one they also carry. A heading
    is matched by its words, whatever their case; an alias or an `id` or `name` attribute,
    which holds an anchor only, by the anchor of the citation's words. One word alone binds
    only where the citation's words end after it, at a mark, or go on in small letters.
    Gives (the words as written, the anchor, the offset where they end), or None."""
    rest = text[start : start + 480]
    stop = _PARAGRAPH_END.search(rest)
    if stop:
        rest = rest[: stop.start()]
    words = [(match.group(0), match.start(), match.end()) for match in _RUN_WORD.finditer(rest)][:24]
    folded = [_fold(word) for word, _, _ in words]
    if not words:
        return None

    def alone(count: int, tail: str) -> bool:
        # one word alone binds only where the words end there or go on in small letters
        return count > 1 or bool(tail) or len(words) == 1 or not words[1][0][:1].isupper()

    best: tuple[int, str, int] | None = None  # (words, anchor, characters of the tail)
    for title, anchor in names:
        count = len(title)
        if not count:
            continue
        if best is not None and count <= best[0]:
            break
        if count > len(folded) or folded[: count - 1] != list(title[:-1]):
            continue
        last = folded[count - 1]
        if not last.startswith(title[-1]):
            continue
        tail = last[len(title[-1]):]
        if _NAME_TAIL.fullmatch(tail) and alone(count, tail):
            best = (count, anchor, len(tail))
    others = {anchor for title, anchor in names if not title}
    for count in range(min(len(words), 16), best[0] if best else 0, -1):
        run = " ".join(word for word, _, _ in words[:count])
        bare = _RUN_TAIL.sub("", run)
        if bare and _anchor_slug(bare) in others and alone(count, run[len(bare):]):
            best = (count, _anchor_slug(bare), len(run) - len(bare))
            break
    if best is None:
        return None
    count, anchor, tail = best
    end = words[count - 1][2]
    run = " ".join(word for word, _, _ in words[:count])
    run = run[: len(run) - tail] if tail else run
    return run, anchor, start + end - tail


def _placeholder(value: str) -> bool:
    """Whether a destination's path or fragment, the whole of it, is a template's placeholder."""
    return bool(value) and _PLACEHOLDER.fullmatch(value) is not None


# Why a destination with a scheme or a host is listed and not checked.
NOT_FOLLOWED = "which the check does not follow"


def _not_followed(parsed: Any) -> str:
    scheme = parsed.scheme.lower()
    if not scheme or scheme in {"http", "https"}:
        return f"an external URL, {NOT_FOLLOWED}"
    return f"a URI with the scheme {scheme}:, {NOT_FOLLOWED}"


def _classify(
    page: Path, line: int, destination: str, label: str, root: Path | None, shape: str, base: Path | None = None
) -> "Citation | dict[str, Any]":
    """The one reading of a destination, whatever form writes it, with no other way out:

    - a scheme or a host, such as `https:`, `mailto:` or `//host`: listed as not checked, with
      the reason;
    - a path that, whole, is a template's placeholder: listed as not resolved, with the reason;
    - any other: a citation of a file or folder, which resolves where it exists. The path is read
      from the citing page's folder (from `base` where given), or from the Product's root where it
      opens with `/`, which is a dead citation wherever it stands; an empty path names the citing
      page. A query names no part of the path. The fragment of a Markdown or HTML page names an
      anchor; a fragment that is, whole, a placeholder leaves the citation of the page whole, and
      it is listed; the fragment of any other file is not read.

    A destination that is no URL the check can read is an error, never a pass."""
    try:
        parsed = urlsplit(destination)
    except ValueError as error:
        raise StdoError(f"{page}:{line}: the destination {destination!r} is no URL the check can read: {error}")
    if parsed.scheme or parsed.netloc:
        return {"page": page, "line": line, "text": destination, "reason": _not_followed(parsed), "unchecked": True,
                "shape": shape}
    path, fragment = unquote(parsed.path), unquote(parsed.fragment)
    if _placeholder(path):
        return {"page": page, "line": line, "text": destination, "reason": PLACEHOLDER_NOTE, "shape": shape}
    rooted = path.startswith("/")
    if rooted and root is None:
        raise StdoError(f"{page}:{line}: the destination {destination!r} opens with / and no Product root is read")
    if not path:
        target = page
    else:
        folder = root if rooted else (base or page.parent)
        target = Path(os.path.normpath(folder / path.lstrip("/")))
    listed = PLACEHOLDER_NOTE if _placeholder(fragment) else ""
    anchors = (fragment,) if fragment and not listed and _page_target(target) else ()
    return Citation(page, line, "link", destination, target, anchors, label=" ".join(label.split()),
                    shape=shape, listed=listed, rooted=rooted)


def _classify_listed(
    page: Path, line: int, destination: str, label: str, root: Path | None, shape: str, base: Path | None = None
) -> "Citation | dict[str, Any]":
    """`_classify`, where a destination it cannot read is listed with why, its shape kept, rather than an error:
    the reading of a page whose citations the check does not resolve (`_page_citations`, not `strict`)."""
    try:
        return _classify(page, line, destination, label, root, shape, base)
    except StdoError as error:
        return {"page": page, "line": line, "text": destination, "reason": str(error), "shape": shape}


# The page the scan of a text alone reads it as (`scan_page` with no page), and the member no plain citation
# names there: a Markdown page, its citations read for the anchors they write.
_UNPLACED_PAGE = Path("page.md")


def _no_member(name: str, page: Path) -> tuple[None, str, None]:
    return None, "", None


def _whole(target: Path) -> bool:
    """Whether a link cites its target whole, a file that is no Markdown or HTML page or a
    folder, which resolves where it exists and holds no anchor the check reads."""
    return not _page_target(target)


def _definition_ids(document: Any) -> set[str]:
    """The ids a Product Definition declares: the value of each `id` or `*_id` field holding a URI
    with a scheme, such as `urn:`. A locating field that names one cites the id, which resolves."""
    found: set[str] = set()

    def walk(value: Any) -> None:
        if isinstance(value, dict):
            for key, item in value.items():
                if (key == "id" or key.endswith("_id")) and isinstance(item, str) and urlsplit(item).scheme:
                    found.add(item)
                walk(item)
        elif isinstance(value, list):
            for item in value:
                walk(item)

    walk(document)
    return found


def _page_citations(
    text: str,
    page: Path,
    member: Any,
    document: Any = None,
    basis_root: Path | None = None,
    definition: bool = False,
    targets: "_Targets | None" = None,
    strict: bool = True,
) -> tuple[list[Citation], list[dict[str, Any]]]:
    """The citations of headings and declared ids in one page, and each plain
    citation whose member's name names several pages, which is not resolved.

    `member(name, page)` gives the page a member's name names, or a reason it
    names none that the report should list; `targets` reads the headings a plain
    citation is resolved against. A destination listed as not resolved or not checked
    keeps its shape and, where it has one, its span, which `_numbered_anchors` reads.
    Not `strict`, a destination no reading can read is listed with why rather than an
    error: the reading of a page whose citations the check does not resolve.
    """
    targets = targets if targets is not None else _Targets()
    citations: list[Citation] = []
    unresolved: list[dict[str, Any]] = []
    root = targets.root
    suffix = page.suffix.lower()
    classify = _classify if strict else _classify_listed

    def take(result: "Citation | dict[str, Any]", **places: Any) -> Citation | None:
        """One destination's one outcome: a citation kept with where it is written, or an item
        listed as not resolved or not checked, with where it is written."""
        if isinstance(result, dict):
            unresolved.append({**result, "span": places["span"]} if places.get("span") is not None else result)
            return None
        citation = replace(result, **places)
        citations.append(citation)
        return citation

    if suffix == ".json":
        if not definition:
            # a field cites a heading only in a Product Definition the check reads
            return citations, unresolved
        # each string value at its own occurrence: its path, and the span of its text between its quotes, escapes
        # included, which a rewrite replaces and no other (`_json_strings`)
        tokens = _json_strings(text, keys=False) or []
        own_ids = _definition_ids(document)
        # which strings name a place, and how: the one table, from the verified basis's schema or shipped
        roles = _fields.for_basis(basis_root)

        for line, path, value, value_span in tokens:
            if not isinstance(value, str):
                continue
            role = roles.role(path)
            # A field the schema places in the basis, an entrypoint's `uri` and each clause an override
            # names, resolves there where its carrier names the Product's basis; an override's own `uri`,
            # which carries the local decision, is the Product's and resolves against the Product's pages.
            in_basis = False
            if role == _fields.BASIS:
                parent: Any = document
                for key in roles.carrier(path) or ():
                    parent = parent[key] if isinstance(parent, (dict, list)) else None
                in_basis = isinstance(parent, dict) and parent.get("basis") == BASIS_REFERENCE
            if in_basis:
                member_path, _, fragment = value.partition("#")
                if _placeholder(unquote(member_path)) or _placeholder(unquote(fragment)):
                    # a template's placeholder names no place until it is replaced
                    unresolved.append({"page": page, "line": line, "text": value, "reason": PLACEHOLDER_NOTE})
                    continue
                if basis_root is None:
                    continue  # the report says the basis's standards are not read
                target = Path(os.path.normpath(basis_root / unquote(member_path)))
                if not fragment:
                    # a uri without a fragment cites its file, which must exist
                    if "/" in value:
                        citations.append(Citation(page, line, "field", value, target, (), span=value_span,
                                                  shape="field"))
                else:
                    anchors = (unquote(fragment),) if _page_target(target) else ()
                    citations.append(Citation(page, line, "field", value, target, anchors, shape="field"))
                continue
            locator = targets.root is not None and role in (_fields.SURFACE, _fields.PAGE)
            if not locator and not ("#" in value and _FRAGMENT_REFERENCE.match(value)):
                continue  # a string of the definition that names no place: data
            try:
                parsed = urlsplit(value)
            except ValueError:
                parsed = None
            if locator and parsed is not None and not parsed.scheme and not parsed.netloc:
                written = unquote(parsed.path)
                if not written and not parsed.fragment or written.endswith("/"):
                    # a folder the definition declares as a surface or a record root, which the
                    # report lists where it is not yet written: a place, no destination
                    continue
                if not written:
                    # a JSON Pointer into the definition itself, a JSON file, whose fragment the
                    # check does not read, as for a link
                    citations.append(Citation(page, line, "field", value, page, (), span=value_span,
                                              shape="field"))
                    continue
                if role == _fields.SURFACE and not _placeholder(written):
                    # a surface or located page not yet written is declared, not read, unless the
                    # names record lists it: then it was read, and is gone, and the field is dead
                    declared = Path(os.path.normpath(targets.root / written))
                    if not targets.exists(declared) and declared not in targets.missing:
                        continue
            if locator and value in own_ids:
                continue  # an id the definition declares, such as its own `definition_id`: it resolves
            result = classify(page, line, value, "", targets.root, "field", base=targets.root if locator else None)
            if isinstance(result, Citation):
                take(result, span=value_span, form="field")
            else:
                take(result)
        return citations, unresolved
    if suffix in _HTML_SUFFIXES:
        for href in _md.html_page(text)[1]:
            take(classify(page, href.line, href.value, text[href.span[0] : href.span[1]], root, href.attribute),
                 span=href.span)
        return citations, unresolved
    if suffix not in _MARKDOWN_SUFFIXES:
        return citations, unresolved
    shown = _visible(text)
    parsed = _page.of(text).structure
    # Each link, as the parser reads it: an inline link cites at its destination, a reference
    # link at its definition, wherever CommonMark lets the definition stand, which holds the
    # destination; a link's label is its own.
    read = parsed.links
    linked: list[tuple[int, int]] = []
    links = [(link.start, link.end) for link in read] + list(parsed.autolinks)
    for link in read:
        if link.form == "reference":
            # it cites through its definition, which is the one citation
            cited = classify(page, 1, link.destination, "", root, "inline")
            if isinstance(cited, Citation) and not _whole(cited.target):
                linked.append(link.text)
            continue
        line = _line_at(text, link.span[0])
        # the label as written, its code spans included; a definition's label as written
        label = text[link.text[0] : link.text[1]]
        shape = "definition" if link.form == "definition" else "image" if link.image else "inline"
        citation = take(classify(page, line, link.destination, label, root, shape), span=link.span,
                        label_span=link.text if link.form == "inline" else None, syntax="markdown")
        # a label stays prose, read for plain citations, where its link cites a file whole
        if citation is not None and link.form == "inline" and not _whole(citation.target):
            linked.append(link.text)
    # Text written as a link to a file that CommonMark reads as plain text, such as a path with
    # a space outside angle brackets: no link, so it cites nothing, and it is reported.
    for item in list(_WRITTEN_AS_LINK.finditer(_md.blanked(shown, links))):
        written = _BROKEN_PAGE.fullmatch(item["written"])
        escapes = item.start() - len(shown[max(0, item.start() - 64) : item.start()].rstrip("\\")) \
            - max(0, item.start() - 64)
        if written is None or escapes % 2:
            # an escaped bracket is text, written as no link
            continue
        links.append(item.span())
        label = text[item.start("text") : item.end("text")]
        at = item.start("written")
        result = classify(page, _line_at(shown, at), written["path"], label, root, "written")
        target = result.target if isinstance(result, Citation) else page
        citations.append(Citation(
            page, _line_at(shown, at), "link", written["path"], target,
            ("",), label=" ".join(label.split()), syntax="markdown", shape="written",
            # the path as written, which `stdo retarget` rewrites where the page moves
            span=(at + written.start("path"), at + written.end("path")),
            why=_Why("written", label, written["path"]),
        ))
    # a file's path in angle brackets outside a link
    for match in _AUTOLINK.finditer(shown):
        if any(begin <= match.start() < end for begin, end in links):
            continue
        links.append(match.span())
        take(classify(page, _line_at(shown, match.start(1)), html.unescape(match[1]), match[1], root, "angle"),
             span=match.span(1))
    # an HTML element's destination, and a CommonMark autolink's
    for href in parsed.hrefs:
        links.append(href.span)
        take(classify(page, href.line, href.value, "", root, href.attribute), span=href.span)
    # a bare path in prose that names a page of the Product
    for match in _BARE_PATH.finditer(shown):
        if any(begin <= match.start() < end for begin, end in links):
            continue
        path, _, fragment = match[1].partition("#")
        local = Path(os.path.normpath(page.parent / path))
        rooted = Path(os.path.normpath(targets.root / path)) if targets.root is not None else None
        if local in targets.product_pages:
            target, base = local, ""
        elif rooted is not None and rooted in targets.product_pages:
            target, base = rooted, "root"
        else:
            continue
        # a fragment that is, whole, a template's placeholder leaves the page cited, and is listed
        listed = PLACEHOLDER_NOTE if fragment and _placeholder(fragment) else ""
        citations.append(Citation(
            page, _line_at(shown, match.start(1)), "path", match[1], target,
            (fragment,) if fragment and not listed else (), label=base, span=match.span(1), shape="path", listed=listed,
        ))
    kept = _visible(text, spans=True)
    plain = [(match, match.start(), match.end()) for match in _MEMBER_CITATION.finditer(shown)]
    plain += [(match, match.start(), match.end()) for match in _CODE_MEMBER_CITATION.finditer(kept)]
    bound_spans: list[tuple[int, int]] = []
    for match, start, finish in sorted(plain, key=lambda item: item[1]):
        if any(begin <= start < end for begin, end in linked + bound_spans):
            continue
        target, reason, why = member(match[1], page)
        line = _line_at(shown, start)
        named = _plain_run(kept, finish, targets.plain(target)) if target is not None and why is None else None
        if named is not None:
            # the longest name the member holds whose words the citation carries in full
            run, anchor, end = named
            bound_spans.append((start, end))
            citations.append(Citation(
                page, line, "plain", f"{match[1]}, {run}", target, (anchor,), label=reason, span=match.span(1)
            ))
            continue
        rest = shown[finish : finish + 240]
        if not re.match(r"[A-Z][a-z]", rest):
            # words that open with no capital and small letter cite only a name the member holds;
            # where the basis is not read, that cannot be judged
            if target is None and reason == BASIS_WANTED and re.match(r"[A-Z]", rest):
                unresolved.append({"page": page, "line": line, "text": f"{match[1]}, {rest.split(None, 1)[0]}", "reason": reason})
            continue
        end_mark = _WORDS_END.search(rest)
        words = (rest[: end_mark.start()] if end_mark else rest).split()[:12]
        if not words:
            continue
        # Up to the first comma: the words a reader takes as the heading.
        head = next((count for count, word in enumerate(words, 1) if word.endswith(",")), len(words))
        cited = " ".join(words[:head]).rstrip(",")
        initials = "".join(part[0] for part in re.split(r"[\s-]+", cited) if part).upper()
        if len(match[1]) > 1 and initials == match[1]:
            # the member's name spelled out, such as an acronym's expansion, cites nothing
            continue
        if target is None:
            if reason:
                unresolved.append({"page": page, "line": line, "text": f"{match[1]}, {cited}", "reason": reason})
            continue
        # no name the member holds: a dead citation, whose anchor resolves to nothing
        citations.append(Citation(
            page, line, "plain", f"{match[1]}, {cited}", target, ("",), label=reason, why=why, span=match.span(1)
        ))
    # The plain form in small letters names no heading as written: not resolved, where the words
    # are a heading's of the member it names.
    for match in _LOWER_MEMBER_CITATION.finditer(shown):
        start, finish = match.span()
        if any(begin <= start < end for begin, end in links + bound_spans):
            continue
        target, reason, why = member(match[1], page)
        if target is None or why is not None:
            continue
        named = _plain_run(kept, finish, targets.plain(target))
        if named is None:
            continue
        run, anchor, end = named
        if len(run.split()) == 1 and re.match(r"[ \t]*[A-Za-z]", shown[end : end + 3]):
            continue  # one word that prose goes on from
        titles = _standard_titles(target)
        written = titles.get(anchor, run)
        citations.append(Citation(
            page, _line_at(shown, start), "plain", f"{match[1]}, {run}", target, ("",), label=reason,
            why=_Why("lower", match[1], written),
            span=match.span(1),
        ))
    # The member's name not in capitals names no member as written: not resolved, where the name
    # is a standard's, underscore included, and the words after it are a heading's of it.
    for match in _SMALL_MEMBER_CITATION.finditer(shown):
        start, finish = match.span()
        name = match[1]
        if name == name.upper() or any(begin <= start < end for begin, end in links + bound_spans):
            continue
        target, reason, why = member(name.upper(), page)
        # the standard's own file name, compared as written, whatever the file system's case
        if target is None or why is not None or (target.name not in _listing(target.parent) and target not in targets.missing):
            continue
        named = _plain_run(kept, finish, targets.plain(target))
        if named is None:
            continue
        run, anchor, end = named
        if len(run.split()) == 1 and re.match(r"[ \t]*[A-Za-z]", shown[end : end + 3]):
            continue  # one word that prose goes on from
        titles = _standard_titles(target)
        written = titles.get(anchor, run)
        citations.append(Citation(
            page, _line_at(shown, start), "plain", f"{name}, {run}", target, ("",), label=reason,
            why=_Why("small", target.stem, written),
            span=match.span(1),
        ))
    # A letter written at an element is its id; its citation names the label.
    for line, cited, label, span in _lettered(text, spans=True)[1]:
        citations.append(Citation(page, line, "label", cited, page, (label,), span=span))
    citations.sort(key=lambda citation: citation.line)
    return citations, unresolved


def _method_trees(bound: Surfaces | None) -> list[Path]:
    """The trees on the declared surfaces that hold the method's payload, each a
    directory whose `standards/` holds SPEC_METHOD.md, which no symlink below the Product's root
    gives (`_through_symlink`): the method's own source project."""
    trees: list[Path] = []
    for _, path in bound.surfaces if bound is not None else ():
        member = path / "standards" / METHOD_MEMBER
        if (path.is_dir() and not _through_symlink(member, bound.root) and member.is_file()
                and path not in trees):
            trees.append(path)
    return trees


def _member_names(bound: Surfaces | None, basis_root: Path | None) -> frozenset[str] | None:
    """The basis's member list: the name of each standard of the basis, or of the method's own
    payload tree in its source project; None where neither is known."""
    folders = [tree / "standards" for tree in _method_trees(bound)]
    if basis_root is not None:
        folders.append(basis_root / "standards")
    folders = [folder for folder in folders if folder.is_dir()]
    if not folders:
        return None
    return frozenset(page.stem for folder in folders for page in folder.glob("*.md"))


def _members(
    pages: Iterable[Path], basis_root: Path | None, root: Path, bound: Surfaces | None = None,
    targets: "_Targets | None" = None,
) -> Any:
    """The standard a member's name names in the plain form: the method's standard
    of that name. That is the basis's, or, in the method's own source project, the
    standard of the payload tree that holds the citing page, or of the one payload
    tree its declared surfaces hold. A name that is no standard is a dead citation
    where a page of the Product has that name or it is a near spelling of a
    standard's name; other capitals before a comma cite nothing.

    `member(name, page)` gives (target, where, why): the standard, the words
    that say where it was looked for, and, for a dead citation, why it is dead (`_Why`), else None. A
    standard of the method's own tree that the names record lists and the tree no
    longer holds (`targets.missing`) is still the one its name names: its citations
    are dead, and `stdo retarget` moves them.
    """
    index: dict[str, list[Path]] = {}
    for page in pages:
        if page.suffix == ".md":
            index.setdefault(page.stem, []).append(page)
    trees = _method_trees(bound)
    basis = basis_root / "standards" if basis_root is not None else None

    def member(name: str, page: Path) -> tuple[Path | None, str, _Why | None]:
        tree = next((tree for tree in trees if _within(page, tree)), None)
        if tree is None and len(trees) == 1:
            tree = trees[0]
        if tree is not None:
            standards = tree / "standards"
            where, owner = f"the method's {_shown(standards, root)}", f"the method's {_shown(standards, root)}"
        elif basis is not None:
            standards, where, owner = basis, "the basis's standards", "the basis"
        else:
            return None, BASIS_WANTED, None
        # a member is there by its name: one that is a symlink is the member, never followed, and a
        # citation of it is listed as not resolved (`_citations_through`)
        if (standards / f"{name}.md").is_symlink() or (standards / f"{name}.md").is_file() or (
            tree is not None and targets is not None and standards / f"{name}.md" in targets.missing
        ):
            return standards / f"{name}.md", f"{where}/{name}.md", None
        own = index.get(name, [])
        if own:
            return standards / f"{name}.md", where, _Why("own-page", name, os.path.relpath(own[0], page.parent), owner)
        near = difflib.get_close_matches(name, sorted(path.stem for path in standards.glob("*.md")), n=1, cutoff=0.8)
        if near:
            return standards / f"{name}.md", where, _Why("near", name, near[0], owner)
        return None, "", None

    return member


def _basis_root(bound: Surfaces, store: Any) -> tuple[Path | None, str]:
    """The installed basis the store holds, verified against the definition's
    manifest digest, or the reason its standards are not read: verified once in a
    command (`page.basis`), whichever of its parts asks."""
    if store is None:
        return None, "no store was given"
    return _page.basis((bound.definition, getattr(store, "root", store)), lambda: _verified_basis(bound, store))


def _verified_basis(bound: Surfaces, store: Any) -> tuple[Path | None, str]:
    definition = _read_text(bound.definition)
    cut = None
    try:
        basis = json.loads(definition or "")["constitution"]["stdo"]["basis"]
        cut = basis_cut(basis["uri"])
        report = store.verify(cut, expected_manifest_sha256=basis.get("manifest_sha256"))
    except (KeyError, TypeError, ValueError, StdoError) as exc:
        # A basis the store has no record of is installed by sync, which reads the definition.
        install = ""
        if cut is not None and isinstance(exc, StdoError) and not store.is_installed(cut):
            install = f"; `stdo sync --definition {_word(_shown(bound.definition, bound.root))}` installs it"
        return None, f"the store does not hold the basis: {exc}{install}"
    if not report["valid"]:
        return None, "the basis in the store fails verification: " + "; ".join(report["failures"])
    return Path(report["path"]), ""


def _release_version(value: str) -> str:
    return re.sub(r"-?rc[._]?(\d+)$", r"-rc.\1", value.removeprefix("v").replace("_", "."))


@functools.lru_cache(maxsize=1024)
def _method_versions(text: str) -> frozenset[str]:
    """The versions of the method's releases a text names (`_METHOD_RELEASE_VERSION`), as
    `_release_version` writes them: one reading of the text, which each value found in it asks."""
    return frozenset(_release_version(match[1]) for match in _METHOD_RELEASE_VERSION.finditer(text))


# The advice for an exact value, by whose value it is: the method's release, a value a
# binding place of this Product holds, or a version of a third party or of this Product
# that no binding place holds yet.
_METHOD_ADVICE = (
    "the method's release is named only at the basis, constitution.stdo of the Product Definition; "
    "call it the basis, or cite its standard by name"
)
_VERSION_ADVICE = (
    "a third party's version lives in its binding place, a package manifest or the page what.dependencies "
    "locates, and this Product's own version in its package manifest; name the place, not the value"
)
_METHOD_VERSION_NAME = re.compile(r"(?i)^stdo\b")
# A JSON Pointer in the Product Definition that names a member of a list by its index,
# such as `#/constitution/entrypoints/0`: inserting a member ahead of it moves what it names.
_POSITIONAL_POINTER = re.compile(r"^#(?:/[^/]*)*?/\d+(?:/|$)")


def _exact_advice(kind: str, value: str, method: bool, held_apart: frozenset[str]) -> str:
    """The advice that fits an exact value's case, or "" for the kind's own: `method`, whether the scan read the
    value as the method's release in the text it stands in (`_Scanned.method`); `held_apart`, the values a
    binding place of this Product holds, the basis's aside."""
    if kind not in EXACT_VALUE_KINDS:
        return ""
    if method or _METHOD_VERSION_NAME.match(value):
        return _METHOD_ADVICE
    if _copies_held(kind, value, held_apart):
        return f"a binding place of this Product holds {value}; name that place, such as its package manifest, not the value"
    return _VERSION_ADVICE if kind == "release-version" else ""


def _method_release(kind: str, value: str, segment: str, basis_values: frozenset[str]) -> bool:
    """Whether a value found in `segment`, one line or one JSON string, is the
    method's release identity: a method release URI or name, a version that
    equals the basis's or a method release name's in the same segment, or a
    digest that equals the basis's or stands in a segment naming a method release."""
    if kind == "version-in-name":
        return bool(_METHOD_RELEASE_NAME.search(value))
    named = _method_versions(segment)
    if kind == "release-version":
        version = _release_version(value)
        return version in basis_values or version in named
    if kind == "content-digest":
        head = value.split("…")[0]
        return bool(named) or any(known.startswith(head) for known in basis_values if len(known) == 64)
    return False


def _json_strings(
    text: str, keys: bool = True
) -> list[tuple[int, tuple[Any, ...], str, tuple[int, int]]] | None:
    """(line, path, value, span) for each key and string value of a JSON text, each its own
    occurrence: the path being the keys and indexes that lead to it, a key's path ending in the key
    itself, and the span that of its text between its quotes, escapes as written; its line is the
    page's one line model's (`page.line_at`), whatever line end the text writes. Without `keys`, for
    each string value alone. None where the text is not JSON."""
    try:
        json.loads(text)
    except ValueError:
        return None
    found: list[tuple[int, tuple[Any, ...], str, tuple[int, int]]] = []
    stack: list[list[Any]] = []  # [container, key or index, expecting a key]
    index = 0
    while index < len(text):
        character = text[index]
        if character == "," and stack:
            if stack[-1][0] == "object":
                stack[-1][2] = True
            else:
                stack[-1][1] += 1
        elif character == "{":
            stack.append(["object", None, True])
        elif character == "[":
            stack.append(["array", 0, False])
        elif character in "}]":
            stack.pop()
        elif character == '"':
            end = index + 1
            while text[end] != '"':
                end += 2 if text[end] == "\\" else 1
            value = json.loads(text[index : end + 1])
            top = stack[-1] if stack else None
            occurrence = (_line_at(text, index), (index + 1, end))
            if top is not None and top[0] == "object" and top[2]:
                top[1], top[2] = value, False
                if keys:
                    found.append((occurrence[0], tuple(entry[1] for entry in stack), value, occurrence[1]))
            else:
                found.append((occurrence[0], tuple(entry[1] for entry in stack), value, occurrence[1]))
            index = end
        index += 1
    return found


# --- The check -----------------------------------------------------------


def _schema_protocol_ids(document: Any) -> set[str]:
    """The versioned identifiers a JSON Schema fixes with `const` or `enum`.

    Only the schema's own subschemas are read: a value under `examples`,
    `default`, a description or another annotation is instance data or prose,
    not a value the schema fixes.
    """
    if not (isinstance(document, dict) and _SCHEMA_DIALECT.match(str(document.get("$schema", "")))):
        return set()
    values: set[str] = set()
    pending: list[Any] = [document]
    while pending:
        node = pending.pop()
        if not isinstance(node, dict):
            continue
        for key, value in node.items():
            if key == "const" and isinstance(value, str):
                values.add(value)
            elif key == "enum" and isinstance(value, list):
                values.update(item for item in value if isinstance(item, str))
            elif key in _SUBSCHEMA:
                pending.extend(value if isinstance(value, list) else [value])
            elif key in _SUBSCHEMA_LISTS and isinstance(value, list):
                pending.extend(value)
            elif key in _SUBSCHEMA_MAPS and isinstance(value, dict):
                pending.extend(value.values())
    return {value for value in values if _KEBAB_WITH_VERSION.fullmatch(value)}


def _carries_version(value: str) -> bool:
    """Whether a candidate id is one the check would otherwise report as a version.

    A bare version, a release URI, a path and text with white space are never
    ids; nor is a name with no version, which needs no exemption.
    """
    if not value or any(character.isspace() for character in value):
        return False
    if _VERSION.fullmatch(value) or _RELEASE_URI.search(value) or "://" in value:
        return False
    if "/" in value and not value.startswith("urn:"):
        return False
    return any(kind in {"release-version", "version-in-name"} for kind, _ in _scan_segment(value))


def _urns(text: str) -> set[str]:
    return {match.group(0).rstrip(".,;:") for match in _URN.finditer(text)}


def _names_method_release(value: str, basis_values: frozenset[str]) -> bool:
    """Whether a candidate id names the method's release or the basis: it holds a
    method release name, is a release name alone, or carries the basis's version."""
    if _METHOD_RELEASE_NAME.search(value) or _RELEASE_NAME_ONLY.match(value):
        return True
    versions = (
        re.sub(r"-?rc[._]?(\d+)$", r"-rc.\1", found.replace("_", "."))
        for found in re.findall(r"\d+[._]\d+[._]\d+(?:-?rc[._]?\d+)?", value)
    )
    return any(version in basis_values for version in versions)


# An element's id as a page writes it: capitals and digits in parts joined by hyphens,
# such as REQ-LOAN-001, LP-PERIOD or F13-R9.
_ID_TOKEN = re.compile(r"(?<![\w./#-])((?:[A-Z][A-Z0-9]*-)+[A-Z0-9]+)(?![\w-]|\.\w)")
# Where a page declares an element's id: opening a heading, opening a list item
# ("- ID:"), or in a table's Id column. A list item "- ID," cites the id.
# An id at the opening of a heading's words, and at the opening of a list item's text, which the
# parser reads.
_ID_HEADING = re.compile(r"[`*_]*((?:[A-Z][A-Z0-9]*-)+[A-Z0-9]+)[`*_]*(?:[ \t:.,]|$)")
_ID_ITEM = re.compile(r"[`*_]*((?:[A-Z][A-Z0-9]*-)+[A-Z0-9]+)[`*_]*[ \t]*:")
_ID_COLUMN = re.compile(r"^[ \t]*\|?[ \t]*[`*_]*(?:id|ids|identifier)[`*_]*[ \t]*\|", re.I)
_TABLE_RULE = re.compile(r"^[ \t]*\|?[ \t]*:?-+")
_ID_LABEL = re.compile(r"(?<![\w./#-])((?:[A-Z][A-Z0-9]*-)+[A-Z0-9]+)[ \t]+\(([a-z]|[ivx]{2,4})\)")


def _id_shape(ident: str) -> tuple[str, str]:
    """A declared id's shape: its prefix up to its last hyphen and the kind of its last part."""
    prefix, _, last = ident.rpartition("-")
    kind = "digits" if last.isdigit() else "letters" if last.isalpha() else "mixed"
    return prefix + "-", kind


def _declarations(text: str) -> list[tuple[int, str, bool]]:
    """(line, id, whether a heading opens with it) for each id a Markdown page
    declares at an element: a heading, a list item or a row of an Id column."""
    found: list[tuple[int, str, bool]] = []
    visible = _visible(text)
    shown = _page.lines(visible)
    # each heading's and list item's text as the parser reads it, its code spans blanked: an id
    # written in code declares nothing
    blocks = _page.of(text).structure.blocks
    headings = {block.line: visible[block.start : block.end] for block in blocks if block.heading}
    items = {block.line: visible[block.start : block.end] for block in blocks if block.item}
    in_column = False
    for number, line in enumerate(shown, 1):
        heading = _ID_HEADING.match(headings[number]) if number in headings else None
        if heading:
            found.append((number, heading[1], True))
            in_column = False
            continue
        item = _ID_ITEM.match(items[number]) if number in items else None
        if item:
            found.append((number, item[1], False))
        if _ID_COLUMN.match(line):
            in_column = True
            continue
        if in_column:
            if not line.strip().startswith("|") and "|" not in line:
                in_column = False
                continue
            if _TABLE_RULE.match(line):
                continue
            cell = line.strip().lstrip("|").split("|", 1)[0].strip().strip("`*_ ")
            if _ID_TOKEN.fullmatch(cell):
                found.append((number, cell, False))
    return found


def _element_ids(text: str) -> dict[str, int]:
    """The ids a Markdown page declares at its elements, each with the line of its
    heading where a heading opens with it (0 for a row or an item)."""
    found: dict[str, int] = {}
    for number, ident, heading in _declarations(text):
        if heading:
            found[ident] = number
        else:
            found.setdefault(ident, 0)
    return found


def _sections_under(page: "_page.Page", heading: int) -> list[str]:
    """The anchor of the section the heading at line `heading` opens, then the anchor of each
    section under it, to the next heading of the same or a higher level."""
    anchors = page.section_anchors
    headings = page.headings
    level = next((found.level for found in headings if found.line == heading), 6)
    under = [anchors[heading - 1]]
    for found in headings:
        if found.line <= heading:
            continue
        if found.level <= level:
            break
        under.append(anchors[found.line - 1])
    return under


def _one_edit(first: str, second: str) -> bool:
    """Whether two words differ by one letter added, removed, changed or two letters swapped."""
    if first == second or abs(len(first) - len(second)) > 1:
        return False
    if len(first) == len(second):
        diffs = [index for index in range(len(first)) if first[index] != second[index]]
        return len(diffs) == 1 or (
            len(diffs) == 2 and diffs[1] == diffs[0] + 1
            and first[diffs[0]] == second[diffs[1]] and first[diffs[1]] == second[diffs[0]]
        )
    shorter, longer = sorted((first, second), key=len)
    return any(longer[:index] + longer[index + 1:] == shorter for index in range(len(longer)))


def _near_shape(ident: str, shapes: dict[tuple[str, str], str], known: set[str]) -> str | None:
    """For a token of no declared form, the nearest declared id where its form is one letter from
    a declared form in one part of three letters or more, such as REQ-STOK-002 beside REQ-STOCK
    ids; None otherwise, as for SHA-256 or a two-letter form such as AB-12 beside FB-01."""
    prefix, kind = _id_shape(ident)
    parts = prefix.rstrip("-").split("-")
    last = ident.rpartition("-")[2]
    for (other, other_kind), example in sorted(shapes.items()):
        others = other.rstrip("-").split("-")
        if other_kind != kind or len(others) != len(parts):
            continue
        differing = [(mine, theirs) for mine, theirs in zip(parts, others) if mine != theirs]
        if len(differing) == 1 and min(map(len, differing[0])) >= 3 and _one_edit(*differing[0]):
            corrected = f"{other}{last}"
            return corrected if corrected in known else example
    return None


def _dead_ids(
    text: str,
    page: Path,
    skip: set[int],
    elements: dict[str, tuple[Path, int]],
    known: set[str],
    shapes: dict[tuple[str, str], str],
    targets: "_Targets",
    withdrawn: frozenset[str] = frozenset(),
) -> list[tuple[int, str, _DeadId]]:
    """Each id citation in a page that resolves to nothing: (line, text, cause). A withdrawn id
    is never declared again, so its message names no way to declare it (`_dead_id_advice`)."""
    shown = _visible(text)
    found: list[tuple[int, str, _DeadId]] = []
    labelled: set[int] = set()

    def dead(form: str, ident: str, span: tuple[int, int], line: int, **facts: Any) -> _DeadId:
        # the anchor the text it stands in makes, if any: its message gives the heading's remedy, the alias first
        return _DeadId(form, ident, reading=_anchor_reading(page, text, span, line), written=text[span[0]:span[1]],
                       **facts)

    for match in _ID_LABEL.finditer(shown):
        line = _line_at(shown, match.start())
        ident, letter = match[1], match[2]
        labelled.add(match.start(1))
        if line in skip or ident not in elements:
            continue
        holder, heading = elements[ident]
        if not heading:
            continue
        read = _page.read(holder)
        if not isinstance(read, _page.Page) or heading > len(read.lines):
            continue
        # the label is looked for in the section ID's heading opens and in each section under
        # that heading, to the next heading of the same or a higher level
        under = _sections_under(read, heading)
        anchors = targets.anchors(holder) or frozenset()
        writing = [anchor for anchor in under if f"{anchor}({letter})" in anchors]
        if len(writing) == 1:
            continue
        found.append((line, f"{ident} ({letter})",
                      dead("label", ident, match.span(), line, letter=letter, under=tuple(under), writing=tuple(writing))))
    # An id inside a link is cited by the link, which the link check resolves.
    parsed = _page.of(text).structure
    linked = [(link.start, link.end) for link in parsed.links]
    items = {block.line: block for block in parsed.blocks if block.item}
    # a declaration of a withdrawn id is reported as a double declaration, not as a citation
    declaring = {(number, ident) for number, ident, _ in _declarations(text)} if withdrawn else set()
    for match in _ID_TOKEN.finditer(shown):
        ident = match[1]
        line = _line_at(shown, match.start())
        if line in skip or ident in known or match.start(1) in labelled:
            continue
        if any(start <= match.start(1) < end for start, end in linked):
            continue
        if ident in withdrawn and (line, ident) in declaring:
            continue
        if ident in withdrawn:
            found.append((line, ident, dead("withdrawn", ident, match.span(1), line)))
            continue
        example = shapes.get(_id_shape(ident))
        if example is None:
            # a form whose every id is withdrawn names no nearest declared id
            near = _near_shape(ident, {shape: one for shape, one in shapes.items() if one not in withdrawn}, known)
            if near is not None:
                found.append((line, ident, dead("near", ident, match.span(1), line, other=near)))
            continue
        block = items.get(line)
        opening = text[block.start : text.find("\n", block.start) % (len(text) + 1)] if block else ""
        item = re.match(r"[`*_]*" + re.escape(ident) + r"[`*_]*[ \t]*(?:[-–—][ \t]*)?(.*)$", opening) if block else None
        if item:
            # a list item that opens with the id declares it only as `- ID: words`
            marker = text[text.rfind("\n", 0, block.start) + 1 : block.start]
            form = f"{marker}{ident}: {item[1].strip()}".rstrip()
            found.append((line, ident, dead("item", ident, match.span(1), line, other=form.strip(), example=example)))
            continue
        found.append((line, ident, dead("undeclared", ident, match.span(1), line, example=example)))
    found.sort(key=lambda item: item[:2])
    return found


def _dead_id_advice(cause: _DeadId, text: str | None, line: int) -> str:
    """The message of a dead id citation at `line`, by its form; in text an anchor is made from, the heading's
    remedy, the alias first (`_heading_remedy`), which reads the citing page's `text`."""
    ident = cause.ident
    match cause.form:
        case "label":
            under, writing, letter = cause.under, cause.writing, cause.letter
            if writing:
                advice = (f"give each label under {ident}'s heading its own letter, or cite the element's own id: "
                          f"the sections {', '.join(writing)} each write ({letter})")
            else:
                where = under[0] + (f" and the sections under its heading, {', '.join(under[1:])}," if under[1:] else "")
                advice = (f"cite a label the section {ident} opens writes, or the element's own id: {where} "
                          f"{'write no' if len(under) > 1 else 'writes no'} label ({letter}) at an element")
        case "withdrawn":
            advice = (f"cite an id a page declares: {ident} was withdrawn, as the names record lists, and an id "
                      "once withdrawn is never declared again")
        case "near":
            advice = (f"cite an id a page declares: no page of this Product declares {ident}, whose form is one "
                      f"letter from a declared form; the nearest declared id is {cause.other}")
        case "item":
            advice = (f"write the list item as `{cause.other}`, the form that declares an id at a list item, its id "
                      f"followed by a colon; or cite an id a page declares: no page of this Product declares {ident}, "
                      f"an id of the form of {cause.example}")
        case "undeclared":
            advice = (f"cite an id a page declares, or declare this one at its element, a heading, a list item "
                      f"or a table's Id column: no page of this Product declares {ident}, an id of the form of "
                      f"{cause.example}")
        case _:
            raise TypeError(f"no message is written for a dead id of the form {cause.form!r}")
    if cause.reading is None:
        return advice
    return _heading_remedy(cause.reading, advice, text, line, cause.written)


def _id_token(idents: Iterable[str]) -> re.Pattern[str]:
    """A whole token of any of `idents`, bounded as `_ID_TOKEN` bounds an id the check reads."""
    return re.compile(r"(?<![\w./#-])(?:" + "|".join(re.escape(ident) for ident in sorted(idents))
                      + r")(?![\w-]|\.\w)")


def _id_lines(text: str, token: re.Pattern[str], skip: set[int]) -> list[int]:
    """Each line of a Markdown page at which the check reads a token of `token` as an id, as
    `_dead_ids` reads one: in the page's prose, outside code, HTML, an HTML comment, a link and the
    lines `skip` holds, a generated region's."""
    shown = _visible(text)
    linked = [(link.start, link.end) for link in _page.of(text).structure.links]
    return sorted({
        _line_at(shown, match.start()) for match in token.finditer(shown)
        if not any(start <= match.start() < end for start, end in linked)
    } - skip)


def _declared_ids(
    document: Any, text: str, place: str, basis_values: frozenset[str] = frozenset()
) -> set[str]:
    """The version-bearing ids one declaring place holds.

    A Product Definition, a package manifest and a generated JSON record, such
    as an index catalog, declare the string values of their `id` and `*_id`
    fields; a binding place, and a page the definition locates, declare the
    `urn:` names it holds (the caller passes only the located section's text).
    An id that names the method's release or the basis declares nothing.
    """
    if place not in DECLARING_PLACES:
        return set()
    values: set[str] = set()
    if place in {"binding-place", "located-binding-place"}:
        values |= _urns(text)
    pending: list[Any] = [document]
    while pending:
        node = pending.pop()
        if isinstance(node, dict):
            for key, value in node.items():
                if isinstance(value, str) and _ID_FIELD.match(key):
                    values.add(value)
                elif isinstance(value, (dict, list)):
                    pending.append(value)
        elif isinstance(node, list):
            pending.extend(node)
    return {
        value
        for value in values
        if _carries_version(value) and not _names_method_release(value, basis_values)
    }


def _declared_pattern(ids: Iterable[str]) -> re.Pattern[str] | None:
    """One pattern matching any declared id as a whole token.

    A token continues through letters, digits, `_`, `-` and `:`, and through a
    dot followed by a letter or digit, so a longer name that contains a declared
    id, such as a file named after it, is not the id.
    """
    ordered = sorted(set(ids), key=lambda value: (-len(value), value))
    if not ordered:
        return None
    return re.compile(
        r"(?<![A-Za-z0-9_.:-])(?:" + "|".join(re.escape(value) for value in ordered) + r")(?![A-Za-z0-9_:-]|\.[A-Za-z0-9])"
    )


def _quoted_strings(document: Any) -> set[str]:
    """The strings a JSON record binds by their digest: a field whose sibling
    `<field>_sha256` is the SHA-256 of its text, alone or followed by a line end."""
    quoted: set[str] = set()
    pending: list[Any] = [document]
    while pending:
        node = pending.pop()
        if isinstance(node, dict):
            for key, value in node.items():
                if isinstance(value, str):
                    expected = node.get(key + "_sha256")
                    if isinstance(expected, str) and expected in {
                        hashlib.sha256(value.encode("utf-8")).hexdigest(),
                        hashlib.sha256((value + "\n").encode("utf-8")).hexdigest(),
                    }:
                        quoted.add(value)
                elif isinstance(value, (dict, list)):
                    pending.append(value)
        elif isinstance(node, list):
            pending.extend(node)
    return quoted


def _place(
    path: Path,
    document: Any,
    located: tuple[tuple[Path, str], ...] = (),
    fixtures: tuple[Path, ...] = (),
    attributes: _Attributes | None = None,
    protected: bool = False,
    definitions: frozenset[Path] = frozenset(),
    superseded: bool = False,
    release_note: bool = False,
    root: Path | None = None,
) -> tuple[str, str]:
    """(place, reason) for one file: its place by kind, and, for a place that is
    not read as a page, the reason the report gives.

    `protected` marks a page other than a JSON file on a surface the definition
    declares as goals, WHAT, design, common HOW, a reference-frame basis or a
    bootstrap target: no file name, attribute or release-note name exempts it.
    `superseded` marks a design or decision record, a page on a design or HOW
    surface, whose declared status is superseded: it is kept in place as history.
    `release_note` marks the one page on a common HOW or implementation surface that
    declares itself the release's note. `root` is the Product's root: a package manifest
    that is a symlink below it, or lies below one, declares no licence (`_declared_licence`).
    """
    resolved = path.resolve()
    if any(_within(resolved, fixture) for fixture in fixtures):
        return "check-fixture", "check fixture the definition declares"
    # A Product Definition is the binding place of the basis: no name or
    # attribute makes it a generated record or third-party text.
    if resolved in definitions:
        return "binding-place", ""
    if not protected and _THIRD_PARTY_NAME.match(path.name):
        return "third-party-text", "third-party text: named as a licence or notice"
    if _THIRD_PARTY_NAME.match(path.name) and _declared_licence(path, root):
        return "third-party-text", "third-party text: the licence its package manifest declares"
    if isinstance(document, dict) and document.get("kind") == MANIFEST_KIND:
        return "generated-record", "generated record: an installed-release manifest by its kind"
    if isinstance(document, dict) and document.get("kind") == NAMES_KIND:
        return "generated-record", "generated record: the names record by its kind"
    if isinstance(document, dict) and isinstance(document.get("lockfileVersion"), int):
        return "generated-record", "generated record: a lock file by its kind"
    if isinstance(document, dict) and re.match(r"generated by \S", str(document.get("generated", ""))):
        # a JSON record that names, in its own text, the tool that writes it
        return "generated-record", "generated record: marked generated in its own text"
    if not protected and attributes is not None and attributes.generated(resolved):
        return "generated-record", "generated record: marked linguist-generated"
    if path.name in _PACKAGE_MANIFESTS or (
        path.name == "plugin.json" and path.parent.name in _PLUGIN_DIRECTORIES
    ):
        return "binding-place", ""
    if any(resolved == page for page, _ in located):
        return "located-binding-place", ""
    if not protected and attributes is not None and attributes.evidence(resolved):
        return "evidence-record", ""
    if release_note or not protected and _RELEASE_NOTE.search(path.as_posix()):
        return "release-record", ""
    if superseded:
        return "superseded-record", ""
    return "authored", ""


def _held_values(text: str, two_part: bool = False) -> set[str]:
    """The exact versions and digests one binding place holds; a dependency's
    binding place also holds the two-part versions it places, such as a tool's
    least version."""
    held = {match[1] for match in _HELD_VERSION.finditer(text)}
    if two_part:
        held |= {
            value.removeprefix("v")
            for kind, value in _scan_segment(text)
            if kind == "release-version" and _EXACT_TWO_PART.fullmatch(value)
        }
    return held | {match.group(0) for match in _HELD_DIGEST.finditer(text)}


def _two_part_lines(read: "_page.Page", page: Path, dependencies: tuple[tuple[Path, str], ...]) -> set[int]:
    """The lines of `page` that a third-party dependency's binding place covers."""
    fragments = {fragment for located, fragment in dependencies if located == page}
    if not fragments:
        return set()
    if "" in fragments:
        return set(range(1, len(read.lines) + 1))
    return read.sections(fragments)


def _shown(path: Path, root: Path) -> str:
    try:
        return path.relative_to(root).as_posix() or "."
    except ValueError:
        return str(path)


@dataclass
class _Pages:
    """What the Product's declared surfaces hold, read once: each page's text,
    JSON document and place, the entries not read and those that make the
    report invalid, and the ids and values the binding places declare."""

    labels: dict[Path, set[str]]
    not_read: dict[Path, str]
    invalid: dict[Path, str]
    texts: dict[Path, str]
    documents: dict[Path, Any]
    place_of: dict[Path, str]
    protocol_ids: set[str]
    held: set[str]
    declared: set[str]
    # The ids the Product's Markdown pages declare at elements, with the page and the
    # line of the heading each opens (0 where a row or an item declares it).
    elements: dict[str, tuple[Path, int]] = field(default_factory=dict)
    # Every declaration of each id on a page whose place keeps the rule of one declaration,
    # in the order of the pages' paths and lines.
    declarations: dict[str, list[tuple[Path, int]]] = field(default_factory=dict)


def _read_pages(bound: Surfaces) -> _Pages:
    # Every entry on the declared surfaces, with the labels of the surfaces that hold it.
    labels: dict[Path, set[str]] = {}
    # a declared page the names record lists was written and read: it is gone, not unwritten
    record = _read_names(bound)
    listed = set(record.pages) if record is not None and (not record.problem or record.merged) else set()
    not_read: dict[Path, str] = {
        path: DECLARED_GONE if _shown(path, bound.root) in listed else NOT_YET_WRITTEN for path in bound.unwritten
    }
    invalid: dict[Path, str] = {path: reason for path, reason in bound.problems}
    for label, surface in bound.surfaces:
        for entry, path, reason in _walk(surface, bound.records, bound.root):
            if entry == "file":
                labels.setdefault(path, set()).add(label)
            elif entry == "not-read":
                if path not in invalid:  # a symlinked declared surface inside another stays invalid
                    not_read.setdefault(path, reason)
            else:
                invalid.setdefault(path, reason)
    # The Product Definition is a binding place, read whether or not a surface holds it.
    labels.setdefault(bound.definition, set()).add("definition")
    # A page the definition locates as a binding place is read as one, whether or not a
    # declared surface holds it, such as a dependencies page at the root.
    for page, _ in bound.located:
        if (_exists(page, bound.root) and not _through_symlink(page, bound.root) and page.is_file()
                and page not in invalid):
            labels.setdefault(page, set()).add("located")

    protocol_ids: set[str] = set()
    # The values the basis and the binding places hold: an example of a form
    # that equals one of them is a copy of it.
    held: set[str] = set(bound.basis_values)
    definition_text = _read_text(bound.definition)
    held |= _held_values(definition_text or "")
    # The ids the declaring places hold: a citation of one keeps its name.
    attributes = _Attributes(bound.root)
    try:
        definition_document = json.loads(definition_text or "")
    except ValueError:
        definition_document = None
    declared: set[str] = _declared_ids(
        definition_document, definition_text or "", "binding-place", bound.basis_values
    )
    texts: dict[Path, str] = {}
    documents: dict[Path, Any] = {}
    place_of: dict[Path, str] = {}
    # the pages that declare themselves the release's note, in path order: the first is it
    release_notes: list[Path] = []
    for path in sorted(labels):
        text, reason, bad = _read_page(path)
        if text is None:
            (invalid if bad else not_read)[path] = reason
            continue
        if path.suffix.lower() in _MARKDOWN_SUFFIXES:
            # Every reader takes the page's structure from the parser, at offsets the parser read
            # and the reading verified against the page. Where a place does not agree, the page is
            # reported and none of it is read: no citation is skipped and none is rewritten.
            try:
                _page.of(text).structure
            except StdoError as error:
                invalid[path] = (
                    f"the check reads the page as CommonMark and could not place what it read ({error}), so it "
                    "reads none of the page; this is a defect of the check, not of the page: report it with the page"
                )
                continue
        document = _json_document(path, text)
        protected = path.suffix.lower() not in _DATA_RECORD_SUFFIXES and bool(labels[path] & PROTECTED_SURFACES)
        superseded = (
            path.suffix.lower() in _MARKDOWN_SUFFIXES
            and bool(labels[path] & DESIGN_SURFACES)
            and _declares_superseded(text)
        )
        release_note = (
            path.suffix.lower() in _MARKDOWN_SUFFIXES
            and bool(labels[path] & RELEASE_NOTE_SURFACES)
            and _declares_release_note(text)
        )
        if release_note:
            if release_notes:
                invalid[path] = (
                    f"a second page declares Kind: {RELEASE_NOTE_KIND}, after {_shown(release_notes[0], bound.root)}; "
                    f"a Product's pages hold one release note, so remove the declaration from one of them"
                )
                release_note = False
            release_notes.append(path)
        place, reason = _place(
            path, document, bound.located, bound.fixtures, attributes, protected, bound.definitions, superseded,
            release_note, root=bound.root,
        )
        if place in SKIPPED_PLACES:
            not_read[path] = reason
        if place != "check-fixture":
            # every binding place, schema and declaring place of the Product binds, whichever paths are checked
            protocol_ids |= _schema_protocol_ids(document)
            if place in {"binding-place", "generated-record"}:
                declared |= _declared_ids(document, text, place, bound.basis_values)
            if place == "binding-place":
                held |= _held_values(text)
            elif place == "located-binding-place":
                fragments = {fragment for page, fragment in bound.located if page == path}
                read = _page.of(text)
                lines = read.lines
                inside = None if "" in fragments else read.sections(fragments)
                section = "\n".join(
                    line for number, line in enumerate(lines, 1) if inside is None or number in inside
                )
                held |= _held_values(section)
                declared |= _declared_ids(document, section, place, bound.basis_values)
                depends = _two_part_lines(read, path, bound.dependencies)
                held |= _held_values(
                    "\n".join(line for number, line in enumerate(lines, 1) if number in depends), two_part=True
                )
        texts[path] = text
        documents[path] = document
        place_of[path] = place
    elements: dict[str, tuple[Path, int]] = {}
    declarations: dict[str, list[tuple[Path, int]]] = {}
    for path, text in sorted(texts.items()):
        if path.suffix.lower() in _MARKDOWN_SUFFIXES and place_of[path] not in SKIPPED_PLACES:
            for ident, heading in _element_ids(text).items():
                if ident not in elements or (heading and not elements[ident][1]):
                    elements[ident] = (path, heading)
            if "double-declaration" not in PLACE_EXEMPTIONS[place_of[path]]:
                skip = _skip_lines(bound, path, _page.of(text))
                for number, ident, _ in _declarations(text):
                    if number not in skip:
                        declarations.setdefault(ident, []).append((path, number))
    return _Pages(
        labels, not_read, invalid, texts, documents, place_of, protocol_ids, held, declared, elements, declarations
    )


class _Trees:
    """The tree of the Product an id declared on a page belongs to: a directory below the
    Product's root that holds its own `specification` directory, or a Product Definition,
    neither a symlink, holds another Product's tree, such as a test input that copies a workspace; every
    other page is the Product's own."""

    def __init__(self, root: Path) -> None:
        self.root = root.resolve()
        self.known: dict[Path, Path] = {}

    def __call__(self, page: Path) -> Path:
        directory = page.resolve().parent
        seen: list[Path] = []
        tree = self.root
        while directory != self.root and _within(directory, self.root):
            if directory in self.known:
                tree = self.known[directory]
                break
            seen.append(directory)
            # a `specification` folder or a definition file that is a symlink tells no tree: it is not followed
            if (not _through_symlink(directory / "specification", self.root)
                    and (directory / "specification").is_dir()) or any(
                _DEFINITION_FILE.fullmatch(entry.name) and not _through_symlink(entry, self.root)
                for entry in directory.glob("stdo_*.json")
            ):
                tree = directory
                break
            directory = directory.parent
        for each in seen:
            # a directory below a tree's root is that tree's
            self.known[each] = tree if _within(each, tree) else self.root
        return tree


_DEFINITION_FILE = re.compile(r"stdo_[a-z0-9][a-z0-9_-]*\.json")


def _skip_lines(bound: Surfaces, path: Path, page: "_page.Page") -> set[int]:
    """The lines of a page's generated regions, by the marker contract: each pair of the frame
    generator in its README, and the bootstrap block in a declared bootstrap target, each only in
    the form its writer writes."""
    skip: set[int] = set()
    if _frame_readme(path, bound.root):
        for start, end in GENERATED_REGION_MARKERS:
            skip |= page.region(start, end)
    if path in bound.bootstrap_targets:
        skip |= page.region(BOOTSTRAP_START, BOOTSTRAP_END, once=True)
    return skip


def _citations(
    bound: Surfaces, pages: _Pages, path: Path, basis_root: Path | None, member: Any,
    targets: "_Targets | None" = None,
) -> tuple[list[Citation], list[dict[str, Any]]]:
    """The citations one read page makes outside its generated regions, and the destinations it
    lists as not resolved, a citation whose path runs through a symlink among the latter alone."""
    every, unresolved, linked = _citations_through(bound, pages, path, basis_root, member, targets)
    return [citation for citation in every if citation not in linked], unresolved


def _citations_through(
    bound: Surfaces, pages: _Pages, path: Path, basis_root: Path | None, member: Any,
    targets: "_Targets | None" = None,
) -> tuple[list[Citation], list[dict[str, Any]], frozenset[Citation]]:
    """Every citation one read page makes outside its generated regions, in the page's order; the
    destinations it lists as not resolved; and the citations whose path runs through a symlink below
    the Product's root, which no reader follows: each is listed as not resolved, with
    `SYMLINK_NOT_FOLLOWED`, and resolves nothing. `stdo retarget` lists each it would otherwise
    change under the rule `symlink`, and neither it nor the check's message takes one for a mention."""
    text = pages.texts[path]
    skip = _skip_lines(bound, path, _page.of(text))
    if targets is not None and targets.root is None:
        targets.root = bound.root
        targets.product_pages = frozenset(
            page for page in pages.texts if page.suffix.lower() in _PAGE_TARGETS
        ) | targets.missing
    citations, unresolved = _page_citations(
        text, path, member, pages.documents[path], basis_root, path in bound.definitions, targets
    )
    # a citation of a path through a symlink below the root: listed as not resolved, never followed
    linked = {index for index, citation in enumerate(citations)
              if not citation.rooted and _through_symlink(citation.target, bound.root)}
    unresolved += [{"page": citations[index].page, "line": citations[index].line, "text": citations[index].text,
                    "reason": SYMLINK_NOT_FOLLOWED} for index in sorted(linked)]
    return (
        [citation for citation in citations if citation.line not in skip],
        [item for item in unresolved if item["line"] not in skip],
        frozenset(citations[index] for index in linked if citations[index].line not in skip),
    )


SYMLINK_NOT_FOLLOWED = "its path runs through a symlink below the Product's root, which no reader follows"
_PLAIN_LABEL = re.compile(r"[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*, [A-Z]\S.*")
_RENAMED = "; a renamed heading keeps its earlier anchor as an alias, and --cited lists its citers"


def _renumbered(anchor: str, held: Iterable[str] | None) -> str:
    """Where `anchor` is a repeated heading's numbered anchor, `<words>-<n>`, and the page holds
    `<words>`: those words' anchor; otherwise "". The heading that held it may hold another number
    now, as `x-1` becomes `x` when an earlier heading of the words is renamed."""
    match = re.fullmatch(r"(.+)-([1-9]\d*)", anchor)
    return match[1] if match and held is not None and match[1] in set(held) else ""


def _alias_first(anchor: str, place: str, held: frozenset[str] | None = None) -> str:
    """The remedy that costs least for a citation of a heading a page of the Product no longer
    holds: one alias line at the renamed heading, which every citer then resolves through. A
    numbered anchor is kept as no alias: its citer cites the heading by its present anchor, the
    one the page holds with the number taken off where it holds one. A repeated heading's numbered
    anchor, whose words the page holds, is kept as no alias either: the citer is repaired by an alias
    of the heading it means."""
    renumbered = _renumbered(anchor, held)
    if renumbered and not _numbered_anchor(anchor, held):
        return (
            f"cite the heading meant by an alias written at it, on the line directly after it in {place}, beside any "
            f"alias already there: {anchor} is a repeated heading's numbered anchor, which {place} holds under no name "
            f"while it holds {renumbered}, and it is kept as no alias, since the heading that held it may hold another "
            f"number now, as {anchor} becomes {renumbered} when an earlier heading of the words is renamed"
        )
    if _numbered_anchor(anchor, held):
        present = _NUMBERED_ANCHOR.sub("", anchor, count=1)
        if held and present in held:
            return (
                f"cite the heading by its present anchor, #{present}, which {place} holds: {anchor} is a numbered "
                f"anchor, and a numbered anchor is kept as no alias"
            )
        return (
            f"cite the heading meant by its present anchor in {place}, which carries no number: {anchor} is a "
            f"numbered anchor, and a numbered anchor is kept as no alias"
        )
    return (
        f"where the heading was renamed, {_alias_remedy(anchor, place)}, and every citer resolves; otherwise cite a "
        f"heading or id it holds now"
    )


def markdown_destination(value: str) -> str:
    """A link's destination as a Markdown link writes it: in angle brackets where it holds a
    space or a parenthesis, which CommonMark reads only there, each angle bracket escaped."""
    if re.search(r"[\s()<>]", value):
        return "<" + value.replace("<", "\\<").replace(">", "\\>") + ">"
    return value


def _url_path(path: str) -> str:
    """A path as a link's destination writes it so that it reads back as that path: `%`, `?` and
    `#` percent-encoded, which a destination otherwise reads as an escape, a query and a fragment."""
    return path.replace("%", "%25").replace("?", "%3F").replace("#", "%23")


def _path_word(shown: str) -> str:
    """A path from the Product's root as one word of a command a message writes, which the
    command reads as a path: `./` before a name with no folder and no suffix, which it would read
    as an id."""
    return _word(shown if _CITED_PAGE.search(shown) else "./" + shown)


def _value_clause(page: str) -> str:
    """What a remedy that names `stdo retarget` of a moved page or section adds after the command: where that move
    re-bases the moved text's own relative links, the command needs `--from-record` with the value `record-names
    --write --receipt` gave for the old page before the move, and holds without it, writing nothing
    (`retarget._given`). A move that re-bases none needs no value, so the words name the condition, not the outcome.
    The value is evidence from outside the tree, which no check can print and which no run can take once the text
    has moved, so the words name the run before the move and give no command to run now. One owner of the words,
    for every message that names such a move."""
    return (f"; where that move re-bases the moved text's own relative links, add `--from-record` with the value "
            f"`record-names --write --receipt {_path_word(page)}` gave before the move, without which it holds and "
            "writes nothing")


def _in_form(citation: Citation, destination: str, label: str | None = None) -> str:
    """A destination as the form that cites it writes it: an inline link or image with its label,
    a reference definition with its label, an HTML attribute, a path in angle brackets, a bare
    path or a field's JSON string."""
    label = citation.label if label is None else label
    shape = citation.shape or ("field" if citation.form == "field" else "path" if citation.form == "path" else "inline")
    if shape in {"inline", "written"}:
        return f"[{label}]({markdown_destination(destination)})"
    if shape == "image":
        return f"![{label}]({markdown_destination(destination)})"
    if shape == "definition":
        return f"[{label}]: {markdown_destination(destination)}"
    if shape == "angle":
        return f"<{destination}>"
    if shape == "field":
        return json.dumps(destination, ensure_ascii=False)
    if shape == "path":
        return destination
    if shape == "srcset":
        return f"{destination.replace(' ', '%20')} in the srcset"
    if shape == "autolink":
        return f"<{destination}>"
    return f'{shape}="{html.escape(destination.replace(" ", "%20"), quote=True)}"'


def _relabel(label: str, old: str, new: str) -> str | None:
    """A link's label for the page a citation now names: where the label opens with the
    page's name it cited before a comma, as `[allocation, Tide windows]`, or is its file name,
    the name of the page it now cites; None where it names no page so, as a word of prose."""
    opening = _label_opening(label, old)
    if opening is None or old == new:
        return None
    return opening[1] + new + opening[2] + label[opening.end():]


def _label_opening(label: str, old: str) -> re.Match[str] | None:
    """Where a link's label opens with the name `old` of the page it cites, before a comma, or is
    its file name: the label is part of its citation, which `_relabel` rewrites with it."""
    return re.match(r"(`?)" + re.escape(old) + r"(\.md`?(?=,\s|$)|`?(?=,\s))", label)


def _label_spans(citations: Iterable[Citation], old: Path, text: str) -> list[tuple[int, int]]:
    """The labels of the citations of `old` that open with its name: part of their citations, so
    neither the check's message nor `stdo retarget` lists one as a mention of `old`."""
    return [citation.label_span for citation in citations
            if citation.label_span is not None and citation.target == old
            and _label_opening(text[citation.label_span[0] : citation.label_span[1]], old.stem) is not None]


class _Moved:
    """Where a heading or id a dead link names is now: the one other page of the
    Product that holds its anchor, or that declares the id its anchor opens with."""

    def __init__(
        self, pages: "_Pages", targets: "_Targets", root: Path, definition: str = "",
        recorded: dict[Path, tuple[str, ...]] | None = None, recorded_names: bool = False,
        declared: Iterable[Path] = (), listed: dict[str, tuple[str, ...]] | None = None,
    ) -> None:
        self.pages, self.targets, self.root = pages, targets, root
        # the pages the definition declares, as a surface or a located page, which `stdo retarget`
        # moves to wherever the rewritten definition declares them, read by the check or not
        self.declared = frozenset(declared)
        self.index: dict[str, list[Path]] | None = None
        # each gone page's names, as the names record lists them
        self.recorded = recorded or {}
        # whether a names record is read, which tells a page that was read from one never read
        self.recorded_names = recorded_names
        # every page's names as the names record read lists them, by the page's path from the root: the record's
        # own table, not a copy; empty where no record is read
        self.listed = listed if listed is not None else {}
        # the command line's `--definition`, as a message gives it
        self.command = f"stdo retarget --definition {_word(definition)}" if definition else "stdo retarget"

    def holders(self, anchor: str) -> list[Path]:
        """Each page of the Product that holds an anchor."""
        if self.index is None:
            self.index = {}
            for path in sorted(self.pages.texts):
                if path.suffix.lower() in _PAGE_TARGETS and self.pages.place_of[path] not in SKIPPED_PLACES:
                    for name in self.targets.anchors(path) or ():
                        self.index.setdefault(name, []).append(path)
        return self.index.get(anchor, [])

    def elsewhere(self, anchor: str, page: Path) -> list[Path]:
        """Each page the check reads, other than `page`, that holds an anchor: where `page` is gone,
        the places a citation of it with that fragment can be moved to (`left_as_written`)."""
        return [path for path in self.holders(anchor) if path != page]

    def left_as_written(self, page: Path, anchor: str) -> bool:
        """Whether `stdo retarget` of a gone page, to any new place, leaves a citation of it with
        this fragment as written: where no other page the check reads holds the anchor, and either
        the page is not declared or the names record does not list the anchor under it (without a
        names record, the anchor counts as not listed). A page the definition does not declare
        moves only to a page the check reads (`retarget._page`), so for it the record adds
        nothing. A declared page's new place is read only once the definition names it: where the
        record lists the anchor, the page held it, and `stdo retarget` rewrites the citation's
        path to the new place even where that page does not hold the anchor."""
        return not self.elsewhere(anchor, page) and (
            page not in self.declared or anchor not in self.recorded.get(page, ()))

    def anchor_reading(self, citation: Citation) -> str | None:
        """Where an anchor of the citing page is made from the citation's text, the anchor of the
        heading that holds it: no command rewrites such a citation (`_anchor_reading`). A field's
        JSON holds no anchor, and a link's destination, from `/` or not, makes none."""
        if citation.form == "field" or citation.rooted:
            return None
        return _anchor_reading(citation.page, self.pages.texts.get(citation.page), citation.span, citation.line)

    def label_kept(self, citation: Citation) -> bool:
        """Whether a link's label stands in text an anchor is made from: a link a message writes
        keeps it as written, as `stdo retarget` does."""
        text = self.pages.texts.get(citation.page)
        return text is not None and citation.label_span is not None and _anchor_reads(
            citation.page, text, citation.label_span)

    def unknown(self, target: Path) -> bool:
        """Whether a cited page is not there and the names record does not list it: nothing says it
        moved."""
        return not self.targets.exists(target) and target not in self.targets.missing and target not in self.recorded

    def move_recorded(self, page: Path, now: Path, anchor: str) -> bool:
        """Whether the names record read lists an anchor under the page that holds it now and not under the cited
        page: the record holds the heading at its new place already, as a completed `stdo retarget` leaves it, and
        `stdo retarget` of the cited page would take the section there for moved again and re-base its own links a
        second time. Two lookups in the record as read; where no record is read, it lists nothing."""
        return (anchor in self.listed.get(_shown(now, self.root), ())
                and anchor not in self.listed.get(_shown(page, self.root), ()))

    def __call__(self, citation: Citation, by_hand: bool = False) -> str:
        """The link to where the anchor a dead citation names is now, in the citation's form; with
        `by_hand`, at a citation in text an anchor is made from, the edit alone, with no command, and so
        where the names record read holds the heading at that page already (`move_recorded`)."""
        if citation.form not in {"link", "field", "path"} or not citation.anchors:
            return ""
        if self.unknown(citation.target):
            return ""  # a page never read: no move is known, so no place is given as where it went
        anchor = citation.anchors[0]
        holders = self.elsewhere(anchor, citation.target)
        now, written = (holders[0], anchor) if len(holders) == 1 else (None, "")
        if now is None:
            # a heading that opens with a declared id, moved and perhaps renamed
            for ident, (holder, heading) in sorted(self.pages.elements.items()):
                slug = _anchor_slug(ident)
                if heading and holder != citation.target and (anchor == slug or anchor.startswith(slug + "-")):
                    read = _page.of(self.pages.texts.get(holder) or "")
                    if heading <= len(read.lines):
                        now, written = holder, read.section_anchors[heading - 1]
                        break
        if now is None:
            return ""
        relative = os.path.relpath(now, citation.page.parent)
        if citation.form == "field":
            relative = "./" + _shown(now, self.root)
        elif citation.form == "path" and citation.label == "root":
            relative = _shown(now, self.root)
        query = urlsplit(citation.text).query if citation.form in {"link", "field"} else ""
        path = _url_path(relative) if citation.form != "path" else relative
        label = citation.label if self.label_kept(citation) else (
            _relabel(citation.label, citation.target.stem, now.stem) or citation.label)
        link = _in_form(citation, (f"{path}?{query}" if query else path) + f"#{written}", label)
        if by_hand or self.move_recorded(citation.target, now, anchor):
            return (f"write {link}: {anchor} is now in {_shown(now, self.root)}"
                    + (f" as {written}" if written != anchor else ""))
        # a gone page whose recorded names another page holds only where this heading is now moved
        # there whole: the retarget names that page, so its citations of the page alone move with
        # the rest; a page split among pages is named by none, and each citation of a heading goes
        # to the page that holds it
        new_page = ""
        if not self.targets.exists(citation.target) and citation.target in self.recorded:
            places = {holder for name in self.recorded[citation.target] for holder in self.holders(name)
                      if holder != citation.target}
            if places == {now}:
                new_page = f" {_path_word(_shown(now, self.root))}"
        return (
            f"write {link}: {anchor} is now in {_shown(now, self.root)}"
            + (f" as {written}" if written != anchor else "")
            + f"; an alias names a place in its own page only, and `{self.command} {_path_word(_shown(citation.target, self.root))}"
            f"{new_page} --write` rewrites every citer of what moved from it"
            + _value_clause(_shown(citation.target, self.root))
        )


# The adopter's map a release may ship beside its standards: a generated table from each
# numbered heading of the method's earlier release, at every level of its standards, frame
# pages and plugin pages, to the page and heading that hold its section now.
HEADING_MAP = "plugins/spec/references/HEADING_MAP.md"
_MAP_NOTE = (
    "; the basis's " + HEADING_MAP + " gives the present heading of each numbered heading "
    "of the method's earlier release"
)
_MAP_NUMBER = re.compile(r"^(\d+(?:\.\d+)*[A-Z]?)[.)]?\s")
# The anchor of a numbered heading, such as `9-evidence` or `115a-the-runtime-owns`.
_MAP_ANCHOR = re.compile(r"^\d+[a-z]?-")
# A link into a standard of the method: `standards/<member>.md#<anchor>` at its end.
_METHOD_STANDARD_LINK = re.compile(r"(?:^|/)standards/((?:[\w-]+/)*[\w-]+)\.md#([\w.-]+)$")


def _product_domain(bound: Surfaces, pages: Any) -> _Domain:
    """The Product's name and its headings' titles, which make an owner a place of it."""
    names: set[str] = set()
    document = pages.documents.get(bound.definition)
    product = document.get("product") if isinstance(document, dict) else None
    name = _owner_words(product["name"]) if isinstance(product, dict) and isinstance(product.get("name"), str) else ""
    for path, text in pages.texts.items():
        if path.suffix.lower() in _MARKDOWN_SUFFIXES:
            names.update(_owner_words(heading.title) for heading in _page.of(text).headings)
    names.discard("")
    return _Domain(frozenset(names), name)


def _heading_map(basis_root: Path | None) -> dict[tuple[str, str], tuple[str, str]] | None:
    """(page, earlier anchor) to (present place, earlier number), from the map that the
    installed basis release at `basis_root` ships, or None. A page is a standard's member
    name, `frames/<name>` or a path in the release without `.md`; the present place is a
    standard's plain citation, `<MEMBER>, <heading>`, or another page's path and anchor. A
    map of five columns names no present page: its section stays on the earlier page."""
    if basis_root is None:
        return None
    path = basis_root / HEADING_MAP
    text = _read_text(path) if path.is_file() else None
    if text is None:
        return None
    rows: dict[tuple[str, str], tuple[str, str]] = {}
    for line in _page.lines(text):
        cells = [cell.strip().strip("`").strip().replace("\\|", "|")
                 for cell in re.split(r"(?<!\\)\|", line.strip().strip("|"))]
        if (len(cells) not in (5, 6) or not line.lstrip().startswith("|") or cells[0] in ("Member", "Page")
                or _TABLE_RULE.match(line)):
            continue
        page, heading, anchor = (cells[0], cells[3], cells[4]) if len(cells) == 5 else cells[3:6]
        place = f"{page}, {heading}" if "/" not in page else f"{page}.md#{anchor}"
        number = _MAP_NUMBER.match(cells[1] + " ")
        rows[(cells[0], cells[2])] = (place, number[1] if number else "")
    return rows


def _map_page(target: Path) -> str:
    """The page a citation's target names, as the map names pages: a standard by its member
    name, a frame page by `frames/<name>`, another page of the release by its path."""
    path = target.with_suffix("").as_posix()
    standard = re.search(r"(?:^|/)standards/((?:[\w-]+/)*[\w-]+)$", path)
    if standard:
        return standard[1]
    plugin = re.search(r"(?:^|/)(plugins/(?:[\w.-]+/)*[\w.-]+)$", path)
    return plugin[1] if plugin else ""


def _method_address(value: str, repository: str) -> bool:
    """Whether a link or URL names a release of the method: a release or channel URI, or
    an address inside the repository the basis's source names."""
    if value.startswith(("stdo://releases/", "stdo://channels/")):
        return True
    address = re.sub(r"^[A-Za-z][\w+.-]*://", "", repository).removesuffix(".git").rstrip("/")
    return bool(address) and address in value


def _mapped_number(heading_map: dict[tuple[str, str], tuple[str, str]], member: str, number: str) -> str | None:
    """The present place of a member's earlier heading numbered `number`, from the map."""
    for (name, _), (place, earlier) in heading_map.items():
        if name == member and earlier.upper() == number.upper():
            return place
    return None


def _paragraph_before(page: "_page.Page", number: int) -> str:
    """The line before line `number` where line `number` continues its paragraph, else ""."""
    lines = page.lines
    if number < 2 or number > len(lines):
        return ""
    line, before = lines[number - 1], lines[number - 2]
    if not before.strip() or not line.strip() or _PARAGRAPH_END.match("\n" + line) or number - 1 in page.heading_lines:
        return ""
    return before


def _paragraph_after(page: "_page.Page", number: int) -> str:
    """The lines of a paragraph after line `number`, to its end: a blank line or a line that
    opens a list item, a quotation, a table row or a heading."""
    following: list[str] = []
    for line in page.lines[number : number + 6]:
        if not line.strip() or _PARAGRAPH_END.match("\n" + line):
            break
        following.append(line)
    return "\n".join(following)


def _named_subsection(line: str, after: int, member: str, basis_root: Path | None) -> str:
    """A heading of the basis's member that the line names in words directly after a section
    number, such as "section 1, Applicability": the line's own words, longest heading first."""
    page = basis_root / "standards" / f"{member}.md" if basis_root is not None else None
    text = _read_text(page) if page is not None and page.is_file() else None
    if not text:
        return ""
    rest = line[after:]
    for title in sorted({heading.title for heading in _page.of(text).headings}, key=len, reverse=True):
        # the words may wrap across a line of the paragraph
        words = r"\s+".join(re.escape(word) for word in title.split())
        if re.match(r"[\s,:;.)\]]*(?:the\s+)?" + words + r"(?![\w-])", rest, re.IGNORECASE):
            return title
    return ""


def _located(breach: Breach, advice: str, guess: bool, before: Before) -> tuple[str, bool]:
    """A scan report's or a namesake link's words and guess, given what its place in the Product asks: a link
    into a release of the method is told to cite the standard in plain words, by the heading the basis's map
    gives; a release version inside such a link is the method's, and no guess; a section number is given the
    heading the line names after it, or the one the map gives, and a number on a line that names no member is
    told so. A report the check did not place on a page of the Product, as a caller of `scan_page` alone makes,
    keeps its words: nothing says where it stands. No cause gives a section number words of its own."""
    if before.path is None:
        return advice, guess
    heading_map, repository, basis_root = before.heading_map, before.repository, before.basis_root
    page, moved = before.path, before.moved
    if breach.kind == "section-number" and heading_map is not None:
        line = before.line_text(breach.line)
        following, preceding = before.around(breach.line)
        number = re.search(r"\d+(?:\.\d+)*[A-Z]?", breach.text)
        if breach.span is not None:
            # the number's own occurrence, where the scan found it on the line; one that wraps runs to its end
            at, after = breach.span
        else:
            # a report made with no place, as a caller of `scan_page`'s parts may make one: sought by its text
            at = line.find(breach.text)
            after = at + len(breach.text) if at >= 0 else len(line)
        member_before = re.search(r"\b([A-Z][A-Z0-9_]{2,})(?:\.md)?`?\s*$", preceding)
        if (member_before and at >= 0 and not line[:at].strip(" \t([`'\"*_")
                and not re.search(r"\b[A-Z][A-Z0-9_]{2,}\b", line)):
            # the member wraps onto the line before, directly before the number: the line names it
            line = member_before[1] + " " + line
            at, after = at + len(member_before[1]) + 1, after + len(member_before[1]) + 1
        if not re.search(r"\b[A-Z][A-Z0-9_]{2,}\b", line):
            return (
                f"{KINDS['section-number']}, with the member's name: the line names no member, so its number "
                "names no section a reader can find"
            ), guess
        # The number is the section of one member: the one its own text names, as in
        # "TICKETS 4.3", else the member named nearest before it on the line, else the nearest
        # after it. No other member's heading is given for it.
        members = [(match.start(), match[0]) for match in re.finditer(r"\b[A-Z][A-Z0-9_]{2,}\b", line)
                   if any(member == match[0] for member, _ in heading_map)]
        own = re.match(r"([A-Z][A-Z0-9_]{2,})\b", breach.text)
        position = (at if at >= 0 else len(line)) + (number.start() if number else 0)
        earlier = [name for start, name in members if start < position]
        if own and any(name == own[1] for _, name in members):
            named = [own[1]]
        elif earlier:
            named = earlier[-1:]
        else:
            named = [name for start, name in members if start >= position][:1]
        if not number or not named:
            return advice, guess
        top = number[0].split(".")[0]
        for name in named:
            place = _mapped_number(heading_map, name, number[0])
            words = _named_subsection(line + "\n" + following, after, name, basis_root)
            if words and f"{name}, {words}" != place:
                # the line's own words name a heading the member holds now: the better target
                return (
                    f"{KINDS['section-number']}: {name}, {words}, the heading the line names after the number"
                ), guess
            if place:
                return (
                    f"{KINDS['section-number']}: {place}, as the basis's {HEADING_MAP} gives the present "
                    f"heading of {name}'s earlier numbered heading {number[0]}"
                ), guess
            # a number below a mapped heading, such as 2.4 where the earlier release numbered only
            # 2: the map gives the section and holds no row for the part
            place = _mapped_number(heading_map, name, top) if "." in number[0] else None
            if place:
                return (
                    f"{KINDS['section-number']}: {name}'s earlier numbered heading {top} is now {place}, as "
                    f"the basis's {HEADING_MAP} gives; the earlier release has no heading numbered "
                    f"{number[0]}, so cite the part by its own heading's words within that section"
                ), guess
        return advice, guess
    if breach.kind == "numbered-anchor":
        link = _METHOD_STANDARD_LINK.search(breach.text)
        written, _, fragment = breach.text.strip("<>").partition("#")
        written = written.partition("?")[0]
        target = Path(os.path.normpath(page.parent / unquote(written))) if page is not None and written else None
        # a target through a symlink below the root is not there, as the check reads it (`_Targets.state`)
        standard = (
            _named_standard(target, basis_root, moved)
            if target is not None and (not target.exists() or _through_symlink(target, getattr(moved, "root", None)))
            and not urlparse(written).scheme else None
        )
        if standard is not None:
            # a link that named a standard from the method's own tree, where the Product holds no such page
            mapped = (heading_map or {}).get((target.stem, fragment))
            return (
                "cite the standard in plain words, "
                + (f"{mapped[0]}, as the basis's {HEADING_MAP} gives it" if mapped else f"{target.stem}, <heading words>"
                   + (_MAP_NOTE if heading_map is not None else ""))
                + f": the link names {target.name}, a standard of the method, from a place the Product does not hold"
            ), guess
        if link and _method_address(breach.text, repository):
            mapped = (heading_map or {}).get((link[1], link[2]))
            advice = (
                "a link into a release of the method names that release, and the release's anchor moves; "
                f"cite the standard in plain words, {mapped[0] if mapped else link[1] + ', <heading words>'}"
            )
            if mapped:
                advice += ", as the basis's " + HEADING_MAP + " gives it"
            elif heading_map is not None and _MAP_ANCHOR.match(link[2]):
                advice += _MAP_NOTE
            return advice, guess
    if breach.kind == "version-in-name" and repository and _method_paths(breach.text, repository):
        member = re.search(r"/standards/([A-Z][A-Z0-9_]*)\.md(?:#([\w-]+))?", breach.text)
        heading = "<heading words>"
        if member and member[2] and basis_root is not None:
            heading = _standard_titles(basis_root / "standards" / f"{member[1]}.md").get(member[2], heading)
        cite = f"{member[1]}, {heading}" if member else "<MEMBER>, <heading words>"
        return (
            "a link into the method's repository names a revision of it that the basis does not bind, and "
            f"its anchors move; cite the standard in plain words, {cite}"
        ), guess
    if breach.kind == "release-version" and not _method_named(breach):
        # the token that holds the version's own occurrence where the scan found it at one place
        # (`Breach.span`), else each token that holds its text
        tokens = [token for token in re.finditer(r"\S+", before.line_text(breach.line))
                  if breach.span is None or token.start() <= breach.span[0] and breach.span[1] <= token.end()]
        for token in (token.group(0) for token in tokens):
            if breach.text in token and _method_address(token, repository) and "/" in token:
                # the address names whose version it is: the message says so, and the report stays a note
                return _METHOD_ADVICE, False
    return advice, guess


def _dead_advice(
    citation: Citation, root: Path, basis_root: Path | None, moved: Any = None,
    heading_map: dict[tuple[str, str], tuple[str, str]] | None = None,
) -> str:
    """What a dead citation was resolved against, and why it resolves to nothing; where it
    cites a page of the method by a numbered anchor and the basis ships the map, the message
    gives the place the map holds for it, or names the map where it holds none."""
    advice = _dead_reason(citation, root, basis_root, moved, heading_map)
    if heading_map is None or HEADING_MAP in advice:
        return advice
    target = citation.target
    method = citation.form == "plain" or bool(_map_page(target)) or (
        basis_root is not None and _within(target, basis_root))
    numbered = [anchor for anchor in citation.anchors if _MAP_ANCHOR.match(anchor)]
    if not method or not numbered:
        return advice
    page = _map_page(target) or target.stem
    for anchor in numbered:
        mapped = heading_map.get((page, anchor))
        if mapped and mapped[0] in advice:
            return advice + f", as the basis's {HEADING_MAP} gives it"
        if mapped:
            return advice + f"; the basis's {HEADING_MAP} places that earlier heading's section at {mapped[0]}"
    return advice + _MAP_NOTE + ", and holds no heading with this anchor"


def _citation_remedy(
    citation: Citation, targets: "_Targets", root: Path, basis_root: Path | None, moved: Any = None,
    heading_map: dict[tuple[str, str], tuple[str, str]] | None = None,
) -> str:
    """A dead citation's remedy, total over its form and its place: the correction its form and
    target state ask, and, at a citation in text an anchor is made from, the heading's remedy, the
    alias that keeps the heading's anchor, before it (`_heading_remedy`)."""
    correction = (_ambiguous_advice(citation, targets.ambiguous(citation), root, basis_root)
                  or _dead_advice(citation, root, basis_root, moved, heading_map))
    # an anchor made from text no heading's words hold, an `id` or `name` value, holds no citation
    reading = moved.anchor_reading(citation) if moved is not None else None
    return _heading_remedy(reading, correction, moved.pages.texts.get(citation.page), citation.line,
                           citation.text) if reading else correction


def _ambiguous_advice(citation: Citation, held: tuple[str, ...], root: Path, basis_root: Path | None) -> str:
    """Why a plain citation whose words two or more headings hold cites none of them."""
    if not held:
        return ""
    target = citation.target
    place = (
        "the basis's " + target.relative_to(basis_root).as_posix()
        if basis_root is not None and _within(target, basis_root) else _shown(target, root)
    )
    return (
        "link the anchor of the heading meant, or give it words no other heading holds: "
        f"resolved against {citation.label or place}, which holds {len(held)} headings with these words, "
        + ", ".join(held[:-1]) + f" and {held[-1]}, and the words cite no one of them"
    )


def _named_standard(target: Path, basis_root: Path | None, moved: Any = None) -> Path | None:
    """The basis's standard a path the Product does not hold names by its file name, such as
    `../TICKETS.md` written in the method's own tree, where it was never a page of the Product,
    which the names record would list; None otherwise, as for a path to a file of another kind."""
    if (basis_root is None or _within(target, basis_root) or target.suffix != ".md"
            or not re.fullmatch(r"[A-Z][A-Z0-9_]*", target.stem)):
        return None
    targets = getattr(moved, "targets", None)
    if targets is not None and target in targets.missing:
        return None
    standard = basis_root / "standards" / f"{target.stem}.md"
    return standard if standard.is_file() else None


def _standard_titles(page: Path | None) -> dict[str, str]:
    """Each anchor a heading's words make in a standard, with the heading's words."""
    read = _page.read(page) if page is not None else None
    return {heading.base: heading.title for heading in read.headings} if isinstance(read, _page.Page) else {}


def _rooted_advice(citation: Citation, resolves: bool) -> str:
    """The remedy for a link whose path opens with `/`: the same destination written from the
    citing page, its query and fragment kept as written. Where it resolves to nothing from the
    Product's root either, the message names no link to it, since that link would be dead too."""
    why = ("a path that opens with / names the root of the host that serves the page, not the Product's root, "
           "so no host resolves it to this Product's file")
    if not resolves:
        return "write the path from this page, not from /: " + why
    written = citation.text
    cut = min([index for index in (written.find("?"), written.find("#")) if index >= 0] or [len(written)])
    relative = os.path.relpath(citation.target, citation.page.parent).replace(os.sep, "/")
    if written[:cut].endswith("/") and not relative.endswith("/"):
        relative += "/"
    return f"write the path from this page, {_in_form(citation, _url_path(relative) + written[cut:])}: " + why


def _why_reason(why: _Why) -> str:
    """Why text written as a link cites nothing, the reason alone, which follows a remedy of another cause."""
    if why.form != "written":
        raise TypeError(f"a reason alone is written for text written as a link, not {why.form!r}")
    return ("as written it is no link, since a link's destination holds a space only inside angle brackets, so it "
            "renders as plain text and cites nothing")


def _why_advice(why: _Why) -> str:
    """The message of a citation whose reading knows why it cannot resolve, by the reason's form."""
    match why.form:
        case "written":
            return (f"write the destination in angle brackets, [{why.name}]({markdown_destination(why.words)}): "
                    + _why_reason(why))
        case "own-page":
            return (f"{why.name} is no standard of {why.place}; a page of this Product is cited by a relative "
                    f"Markdown link, such as [{why.name}, <heading>]({why.words}#<anchor>)")
        case "near":
            return f"{why.name} is no standard of {why.place}; the nearest is {why.words}"
        case "lower":
            return (f"write the heading's words as the heading writes them, capitals included, {why.name}, "
                    f"{why.words}: the plain form names a heading by its words as written")
        case "small":
            return (f"write the member's name in capitals and the heading's words as the heading writes them, "
                    f"{why.name}, {why.words}: the plain form names a member by its name as written")
    raise TypeError(f"no message is written for a citation's reason of the form {why.form!r}")


# Where the names record read does not list a gone Markdown page (`_Moved.unknown`): what the check knows. A page
# never there and a page another run already moved, whose move the record holds, look alike to it.
_NO_MOVE_KNOWN = " and the names record does not list it, so no move of it is known"


def _no_move_known(citation: Citation, place: str) -> str:
    """The correction at a citation of a gone Markdown page that the names record read does not list, for
    `retarget`'s reason where it names no new place (`retarget._plan`) and for the check's message where no more
    particular correction applies (`_dead_reason`) alike: the correction by hand and what the record shows, and no
    command. A page never there and a page another run already moved, whose completed move the record holds, look
    alike here, and a rerun of that move holds on the moved page's own links, re-based already."""
    if citation.form == "plain":
        return ("correct the member's name to the standard meant, or remove the citation: "
                f"{place}, the method's standard of that name, does not exist" + _NO_MOVE_KNOWN)
    form = {"link": "the link's path", "path": "the bare path"}.get(citation.form, "the field's path")
    return (f"correct the path to the page meant, or remove the citation: {place}, which {form} names, does not exist"
            + _NO_MOVE_KNOWN)


def _dead_reason(
    citation: Citation, root: Path, basis_root: Path | None, moved: Any = None,
    heading_map: dict[tuple[str, str], tuple[str, str]] | None = None,
) -> str:
    targets = getattr(moved, "targets", None)
    if citation.rooted:
        resolves = (targets if targets is not None else _Targets(root=root)).resolves(citation)
        advice = _rooted_advice(citation, resolves)
        if resolves:
            return advice
        return advice + "; and from the Product's root it resolves to nothing: " + _dead_reason(
            replace(citation, rooted=False), root, basis_root, moved, heading_map)
    # a citation an anchor of its page is made from: no command rewrites it, since a rewrite would
    # rename the anchor, so its correction is the hand edit, which `_citation_remedy` gives after the
    # alias that keeps the heading's anchor
    by_hand = getattr(moved, "anchor_reading", lambda _: None)(citation) is not None
    where = (moved(citation, True) if by_hand else moved(citation)) if moved is not None else ""
    target = citation.target
    exists = targets.exists(target) if targets is not None else _exists(target, root)
    if citation.why is not None:
        if citation.shape != "written" or exists:
            return _why_advice(citation.why)
        # text written as a link to a page that is not there: the remedy of the link it is written as,
        # whose printed link is a link and whose command writes one, never the gone page in angle brackets
        return (_dead_reason(replace(citation, why=None), root, basis_root, moved, heading_map) + "; "
                + _why_reason(citation.why))
    if basis_root is not None and _within(target, basis_root):
        place = "the basis's " + target.relative_to(basis_root).as_posix()
    else:
        place = _shown(target, root)
    if citation.form == "label":
        letter = citation.anchors[0].rpartition("(")[2].rstrip(")")
        section = citation.anchors[0].rpartition("(")[0]
        where = f"the section {section}" if section else "the page's opening, before its first heading,"
        return (
            f"cite a label {where} writes, or the element's id: {where}, from its heading to the next "
            f"heading of any level, holds this citation and writes no label ({letter}) at an element"
        )
    # the basis's standards are the installed release's, which the Product does not edit
    installed = basis_root is not None and _within(target, basis_root)
    if citation.form == "plain":
        reason = (
            f"resolved against {citation.label or place}, the method's standard of that name, "
            f"which holds no heading, alias or id with these words"
        )
        if installed:
            return f"cite a heading {place} holds now: " + reason
        if not exists:
            # a standard of the method's own tree, gone from it: its move rewrites the member's name,
            # and an alias in the gone page would name a page that is not there
            gone = f"{place}, the method's standard of that name, does not exist"
            if by_hand:
                return "correct the member's name to the standard that holds the heading now, or remove the citation: " + gone
            return (f"where the standard was renamed in its folder, `{getattr(moved, 'command', 'stdo retarget')} "
                    f"{_path_word(place)} <new page> --write` rewrites the member's name in every citer of it; otherwise "
                    "correct the member's name to the standard that holds the heading now: " + gone)
        words = citation.text.split(", ", 1)[1] if ", " in citation.text else citation.text
        return _alias_first(_anchor_slug(words), place) + ". " + reason[0].upper() + reason[1:]
    form = {"link": "the link's path", "path": "the bare path"}.get(citation.form, "the field's path")
    if not exists:
        advice = f"{place}, which {form} names, does not exist"
        named = _as_named(target, root)
        if named is not None and citation.form in {"link", "field", "path"}:
            # the name in other letter case: a host that compares case serves no such file
            relative = (_shown(named, root) if citation.form == "field" or citation.label == "root"
                        else os.path.relpath(named, citation.page.parent).replace(os.sep, "/"))
            if citation.form == "field":
                relative = "./" + relative
            cut = min([index for index in (citation.text.find("?"), citation.text.find("#")) if index >= 0]
                      or [len(citation.text)])
            fixed = (_url_path(relative) if citation.form != "path" else relative) + citation.text[cut:]
            return (f"write the name as the file system holds it, {_in_form(citation, fixed)}: " + advice
                    + f" as written; {_shown(named, root)} differs from it only in letter case, and a host that "
                    "compares case serves no file by the name written")
        if not _within(target, root) and (basis_root is None or not _within(target, basis_root)):
            # outside the Product's root no command moves its citers: the path is corrected by hand
            return f"correct the path to the file meant: {advice}, and it lies outside the Product's root"
        if citation.form == "field" and installed:
            return "name a file the basis holds: " + advice
        standard = _named_standard(target, basis_root, moved)
        if standard is not None or (
            target.parent.name == "standards" and target.suffix == ".md"
            and re.fullmatch(r"[A-Z][A-Z0-9_]*", target.stem)
            # a standard the names record lists was a page of the Product: it moved, and its move is
            # the remedy, since the plain form would name the gone standard
            and not (targets is not None and target in targets.missing)
        ):
            anchor = citation.anchors[0] if citation.anchors else ""
            mapped = (heading_map or {}).get((target.stem, anchor))
            held = _standard_titles(standard).get(anchor) if standard is not None and anchor else None
            example = (
                mapped[0] if mapped
                else f"{target.stem}, {held}" if held
                else citation.label if _PLAIN_LABEL.fullmatch(citation.label) else f"{target.stem}, <heading words>"
            )
            if standard is not None and target.parent.name != "standards":
                # a link that named a standard from the method's own tree, where the Product holds no such page
                return (
                    f"cite the standard of the method in plain words, such as {example}, which the check resolves "
                    f"against the basis: {advice}, and the basis's standards/{target.name} is the method's"
                    + (f", as the basis's {HEADING_MAP} gives it" if mapped else "")
                )
            return f"cite the standard of the method in plain words, such as {example}: " + advice
        if where:
            return where + "; " + advice
        command = getattr(moved, "command", "stdo retarget")
        if (moved is not None and citation.form in {"link", "field", "path"} and citation.anchors
                and citation.anchors[0] and _page_target(target) and moved.left_as_written(target, citation.anchors[0])):
            # no page holds the fragment, so `stdo retarget` of this page, to any page, leaves the citation
            # as written: no command is named
            return (f"correct the citation by hand: no page of the Product holds a heading, alias or id "
                    f"{citation.anchors[0]}, so no move of {place} repairs it; " + advice)
        noun = ("page" if _page_target(target)
                else "folder" if urlsplit(citation.text).path.endswith("/") else "file")
        never = (moved is not None and moved.unknown(target) and moved.recorded_names and _markdown(target))
        if by_hand:
            # where the target went the check cannot know: no destination is named
            return (f"correct the path to where the {noun} is now, or remove the citation: " + advice
                    + (_NO_MOVE_KNOWN if never else ""))
        # the names record lists Markdown pages only: of a file of another kind it says nothing
        if never:
            # the names record does not list the page: say what is known, and that a move is not, as `retarget`
            # naming no new place says it; no command is named
            return _no_move_known(citation, place)
        # a page's move can re-base the moved text's own links; a file's or a folder's moves no text of its own
        value = _value_clause(place) if noun == "page" else ""
        if citation.form == "field" and not citation.anchors:
            return (
                f"where the {noun} moved, `{command} {_path_word(place)} <new page> --write` rewrites this field and "
                f"every other citer of it{value}; where it was removed on purpose, remove this field or name another "
                "page: " + advice
            )
        return (f"where the {noun} moved, `{command} {_path_word(place)} <new page> --write` rewrites every citer of "
                f"it{value}: " + advice)
    reason = f"resolved against {place}, the page {form} names, which holds no heading, alias or id {citation.anchors[0]}"
    if where:
        return where + "; " + reason
    if installed:
        return f"cite a heading or id {place} holds now: " + reason
    held = targets.anchors(target) if targets is not None else None
    return _alias_first(citation.anchors[0], place, held) + ". " + reason[0].upper() + reason[1:]


def _namesakes(page: Path, base: str) -> list[tuple[int, str, str]]:
    """(line, words, parent's words) of each heading of a page whose anchor, before a place
    number, is `base`, in page order; a heading's parent is the nearest heading above it of a
    higher level, and one at the top of the page has none."""
    found: list[tuple[int, str, str]] = []
    above: list[tuple[int, str]] = []
    read = _page.read(page)
    for heading in read.structure.headings if isinstance(read, _page.Page) else ():
        if _anchor_slug(heading.title) == base:
            parent = next((words for depth, words in reversed(above) if depth < heading.level), "")
            found.append((heading.line, heading.words, parent))
        above.append((heading.level, heading.words))
    return found


def _namesake_advice(citation: Citation, root: Path, base: str, why: str) -> str:
    """The remedy for a link to the anchor one of a page's same-word headings has: the author
    chooses the heading meant and gives it an alias of its own. The words do not say which
    heading is meant, so the message lists each, by its line and its parent heading's words,
    and names none."""
    shown = _shown(citation.target, root)
    namesakes = _namesakes(citation.target, base)
    listed = "; ".join(
        f'"{words}" at line {line}, ' + (f'under "{parent}"' if parent else "at the top of the page")
        for line, words, parent in namesakes
    )
    return (
        'choose the heading meant and give it an alias of its own, <a id="<alias>"></a> on the line directly after '
        f"it with a name no other name of {shown} holds, and link that alias; or link the id of the element meant. "
        f"The check chooses none of the {len(namesakes)} headings of {shown} with these words: {listed}. {why}"
    )


def _first_namesake_advice(citation: Citation, root: Path, targets: "_Targets") -> str:
    """The remedy for a link to the anchor the first of a page's same-word headings has, which is
    their words' anchor only where no other heading holds that one."""
    anchor = citation.anchors[0]
    base = targets.first[citation.target][anchor]
    count = len(targets.repeated[citation.target][base])
    return _namesake_advice(
        citation, root, base,
        f"#{anchor} is the anchor of the first of the {count} headings of {_shown(citation.target, root)} with these "
        "words, and an insert or a reorder above it gives the anchor to another of them",
    )


def _placed_namesake_advice(citation: Citation, root: Path, targets: "_Targets") -> str:
    """The remedy for a link to the anchor a same-word heading has by its place among them."""
    anchor = citation.anchors[0]
    base = targets.placed[citation.target][anchor]
    return _namesake_advice(
        citation, root, base,
        f"#{anchor} is the anchor of a heading named as #{base} is, numbered by its place among them, and an insert "
        "or a reorder above it gives the anchor to another of them",
    )


def _method_named(report: Breach) -> bool:
    """Whether a scan report's value is the method's release, as the scan read it in its text or by the method's
    name before it: its message is the method's (`_METHOD_ADVICE`), and no place makes it another's."""
    cause = report.cause
    return isinstance(cause, _Scanned) and report.kind in EXACT_VALUE_KINDS and (
        cause.method or _METHOD_VERSION_NAME.match(report.text) is not None)


@dataclass(slots=True)
class Before:
    """What the check read before a report's message, which `remedy` reads: the run's facts, and the page the
    report stands on with the paragraphs around its lines, each read once where a message reads it. `path` None
    is a report no page of the Product places, as a caller of `scan_page` alone makes."""

    root: Path | None = None
    # the values a binding place of this Product holds, the basis's aside
    held_apart: frozenset[str] = frozenset()
    heading_map: dict[tuple[str, str], tuple[str, str]] | None = None
    repository: str = ""
    basis_root: Path | None = None
    moved: Any = None
    targets: Any = None
    # the Product Definition as a command's word, and each name's holders, for the names record's messages
    definition: str = ""
    holders: dict[str, list[str]] = field(default_factory=dict)
    path: Path | None = None
    page: Any = None
    paragraphs: dict[int, tuple[str, str]] = field(default_factory=dict)

    def on(self, path: Path, page: "_page.Page") -> "Before":
        """This state on one page of the Product, its paragraphs not yet read."""
        return replace(self, path=path, page=page, paragraphs={})

    def line_text(self, number: int) -> str:
        lines = self.page.lines if self.page is not None else []
        return lines[number - 1] if 0 < number <= len(lines) else ""

    def around(self, number: int) -> tuple[str, str]:
        """The paragraph after line `number` and the line before it in its paragraph, read once for each line."""
        if number not in self.paragraphs:
            self.paragraphs[number] = (_paragraph_after(self.page, number), _paragraph_before(self.page, number))
        return self.paragraphs[number]


def remedy(report: Breach, before: Before) -> str:
    """The message of one report: the one function every message of the check is written by, the text report's
    and `--json`'s alike, from the report's cause and the state the check read before it. It has a case for each
    cause (`Cause`) and raises on any other value, a defect of the manager. It decides no class: a note's
    message opens by saying it is one, as its finder decides (`_is_note`)."""
    cause, guess = report.cause, report.guess
    match cause:
        case _Scanned():
            advice = (_exact_advice(report.kind, report.text, cause.method, before.held_apart)
                      or _position_advice(report.kind, report.text))
            advice, guess = _located(report, advice, guess, before)
        case _NumberedHeading():
            advice = _numbered_heading_advice(before.page, report.line) if before.page is not None else ""
        case _OwnCitation():
            advice = _own_citation_advice(cause)
        case _Dead():
            advice = _citation_remedy(cause.citation, before.targets, before.root, before.basis_root, before.moved,
                                      before.heading_map)
        case _Namesake():
            advice = (_first_namesake_advice if cause.first else _placed_namesake_advice)(
                cause.citation, before.root, before.targets)
            # a namesake link is a numbered anchor: where it names a standard of the method, its place says so
            advice, guess = _located(report, advice, guess, before)
        case _DeadId():
            advice = _dead_id_advice(cause, before.page.text if before.page is not None else None, report.line)
        case _Double(first=None):
            advice = (f"give this element a new id, one no page declares and the names record does not list: "
                      f"{report.text} was withdrawn, as the names record lists, and an id once withdrawn is never "
                      "declared again")
        case _Double():
            advice = (f"cite it here, in a list item as `- {report.text},`, and declare it once, at its element: "
                      f"{report.text} is declared also at {_shown(cause.first, before.root)}:{cause.at}")
        case _GonePage():
            advice = _gone_advice(before.definition, before.holders, cause.page, mentions=cause.mentions,
                                  headings=cause.headings, colliding=cause.colliding)
        case _GoneName():
            advice = _gone_advice(before.definition, before.holders, cause.page, cause.name)
        case _GoneId():
            advice = _gone_advice(before.definition, before.holders, "", ident=cause.ident)
        case _GoneBasis():
            advice = _gone_advice(before.definition, before.holders, _BASIS_KEY + cause.standard, cause.name)
        case _:
            raise TypeError(f"no message is written for the cause {cause!r} of the report at {report.path}:"
                            f"{report.line}")
    advice = advice or KINDS[report.kind]
    if not report.note:
        return advice
    return NOTE_LEAD + (_NOTE_DOUBT.get(report.kind, _NOTE_PLACE) if guess else "") + advice


class WriteFailure(StdoError):
    """A reference command's write that failed, with what the command did: `listing` holds the file
    whose write failed and why, each file replaced and restored, each file left as this run wrote
    it, each file not written, and the text each own link the run re-based had before it."""

    def __init__(self, message: str, listing: dict[str, Any]) -> None:
        super().__init__(message)
        self.listing = listing


def names_path(definition: Path) -> Path:
    """Where a Product Definition's names record lies: beside it, `<definition's stem>.names.json`."""
    return definition.parent / (definition.stem + NAMES_SUFFIX)


@dataclass
class _Names:
    """A names record as read: each page's names and the ids, with the line of each entry,
    or the reason it is not one `stdo record-names` writes."""

    path: Path
    pages: dict[str, tuple[str, ...]] = field(default_factory=dict)
    ids: tuple[str, ...] = ()
    # each standard of the basis, by the name the plain form gives it, with the names of it
    # that the Product's plain citations bind
    basis: dict[str, tuple[str, ...]] = field(default_factory=dict)
    # each id that left the ids, by a drop or because no kept page declares it, which is never
    # declared again; a record without the set reads as one whose set is empty
    withdrawn: tuple[str, ...] = ()
    # the own-link witness (`_link_witness`): each page that held a relative link when the record was
    # written, with the digest of each unit that holds one, every other page the record lists holding
    # none; None where the record holds no witness: no page held a relative link, an earlier manager
    # wrote it, a merge left it unreadable as JSON, or its witness is of another shape, which no reader
    # takes for one
    links: dict[str, dict[str, str]] | None = None
    lines: dict[tuple[str, str], int] = field(default_factory=dict)
    problem: str = ""
    # A record the command wrote that a merge of two branches left unreadable as JSON, with
    # conflict marks or not: the names each side lists, read line by line, so that writing
    # it again keeps every name either side kept.
    merged: bool = False

    @property
    def unreadable(self) -> bool:
        """A record of another shape or cut short: the ids it withdrew cannot be read from it."""
        return bool(self.problem) and not self.merged


# A names record that is a symlink below the Product's root: not read, and never written through.
NAMES_SYMLINK = "it is a symlink, which no reader follows"
# A folder or a special file at the names record's path, taken from the path's status, never opened: no record
# is read from it, and no command writes one over it.
NAMES_FOLDER = "it is a folder, which holds no record"
NAMES_SPECIAL = "it is a special file, such as a named pipe, which holds no record and is never opened"


def _linked_record(bound: Surfaces) -> str:
    """The message at a names record that is a symlink below the root: the check prints it as its
    reason, `record-names` as its refusal."""
    record = _shown(names_path(bound.definition), bound.root)
    return (f"the names record {record} is not read: {NAMES_SYMLINK}, and record-names writes no record "
            "through a symlink; replace the symlink with the record it names")


def _misplaced_record(bound: Surfaces, why: str) -> str:
    """The message at a folder or a special file at the names record's path (`NAMES_FOLDER`, `NAMES_SPECIAL`),
    which no command reads a record from or writes one over, so it names none to run: the check prints it as
    its reason, `record-names` as its refusal."""
    record = _shown(names_path(bound.definition), bound.root)
    return (f"the names record {record} is not read: {why}, and record-names writes no record over it; move it "
            "aside, then restore the record from version control where it holds one, which keeps every id it "
            "withdrew, or else write a first one with record-names")


def _unreadable_record(bound: Surfaces, why: str) -> str:
    """The message at a names record of another shape or cut short, whose withdrawn ids cannot be
    read: its restore from version control, and the one command that writes over it, which says
    what it forgets. The check prints it as its reason, `record-names` as its refusal."""
    record = _path_word(_shown(names_path(bound.definition), bound.root))
    return (
        f"the names record cannot be read: {why}; the ids it withdrew cannot be recovered from it, so "
        f"record-names does not write over it: from the Product's root, `git log -- {record}` lists its "
        f"committed versions and `git restore --source=<commit> -- {record}` restores one, which keeps every "
        "withdrawal that version holds; a withdrawal not yet committed is not recovered so; only where no "
        f"earlier record exists, `stdo record-names --definition {_word(_shown(bound.definition, bound.root))} "
        "--write --rebuild-without-withdrawn` writes a new one, forgetting every id it withdrew"
    )


def _withdrawn_in_text(text: str) -> list[str]:
    """The withdrawn ids an unreadable record's text still shows, read line by line as the command
    writes them, as far as the text goes."""
    found: list[str] = []
    inside = False
    for line in _page.lines(text):
        if line.startswith('  "withdrawn": ['):
            inside = True
            found.extend(json.loads(item) for item in re.findall(r'"(?:[^"\\]|\\.)*"', line[len('  "withdrawn": ['):]))
            continue
        if inside:
            entry = _NAMES_ENTRY_LINE.match(line)
            if not entry:
                break
            found.append(json.loads(entry[1]))
    return list(dict.fromkeys(found))


_NAMES_PAGE_LINE = re.compile(r'^    ("(?:[^"\\]|\\.)*"): \[')
_NAMES_ENTRY_LINE = re.compile(r'^(?:      |    )("(?:[^"\\]|\\.)*"),?$')
_MERGE_MARK = re.compile(r"^(?:<{7}|={7}|>{7}|\|{7})(?: |$)")


def _merged_names(
    text: str, definition: str
) -> tuple[dict[str, tuple[str, ...]], tuple[str, ...], dict[str, tuple[str, ...]], tuple[str, ...]] | None:
    """The names a record the command wrote lists, read line by line where a merge left it
    unreadable as JSON: each side's lines of a conflict, the common ancestor's aside, and the
    lines outside one, the withdrawn ids among them. None where the text is not a whole names
    record of this definition: its opening lines name it, each conflict it holds is closed, and
    each side, the lines outside a conflict with that side's lines, ends with the closing `}` line
    alone. A record cut short at any byte lacks that line, so it is never read so, which would lose
    every name after the cut."""
    lines = _page.lines(text)
    head = {line.strip().rstrip(",") for line in lines[:6]}
    if not {
        f'"kind": {json.dumps(NAMES_KIND)}', f'"generated": {json.dumps(NAMES_MARK)}',
        f'"definition": {json.dumps(definition)}',
    } <= head:
        return None
    sides: tuple[list[str], list[str]] = ([], [])
    state = "outside"
    for line in lines:
        if _MERGE_MARK.match(line):
            state = {"<": "ours", "|": "ancestor", "=": "theirs", ">": "outside"}[line[0]]
            continue
        if state in ("outside", "ours"):
            sides[0].append(line)
        if state in ("outside", "theirs"):
            sides[1].append(line)
    if state != "outside" or any(not [line for line in side if line.strip()][-1:] == ["}"] for side in sides):
        return None
    sections: dict[str, dict[str, list[str]]] = {"pages": {}, "basis": {}}
    ids: list[str] = []
    withdrawn: list[str] = []
    page, section, ancestor = None, "", False
    for line in _page.lines(text):
        if _MERGE_MARK.match(line):
            # the common ancestor's side (diff3) lists what both sides started from
            ancestor = line.startswith("|||||||")
            if line.startswith(("=======", ">>>>>>>")):
                ancestor = False
            continue
        if ancestor:
            continue
        if line.startswith(('  "pages"', '  "ids"', '  "basis"', '  "withdrawn"')):
            section, page = line.split('"')[1], None
            continue
        opening = _NAMES_PAGE_LINE.match(line) if section in sections else None
        if opening:
            page = json.loads(opening[1])
            sections[section].setdefault(page, []).extend(
                json.loads(item) for item in re.findall(r'"(?:[^"\\]|\\.)*"', line[opening.end():])
            )
            continue
        if line.strip().startswith("]"):
            page = None
            continue
        entry = _NAMES_ENTRY_LINE.match(line)
        if entry and section in sections and page is not None:
            sections[section][page].append(json.loads(entry[1]))
        elif entry and section == "ids":
            ids.append(json.loads(entry[1]))
        elif entry and section == "withdrawn":
            withdrawn.append(json.loads(entry[1]))
    pages, basis = ({key: tuple(dict.fromkeys(value)) for key, value in sections[name].items()} for name in ("pages", "basis"))
    return pages, tuple(dict.fromkeys(ids)), basis, tuple(dict.fromkeys(withdrawn))


def _read_names(bound: Surfaces) -> _Names | None:
    """The Product's names record, None where there is none; one that is a symlink below the root
    is not read (`NAMES_SYMLINK`), nor a folder or a special file at its path (`NAMES_FOLDER`,
    `NAMES_SPECIAL`)."""
    path = names_path(bound.definition)
    if _through_symlink(path, bound.root):
        return _Names(path, problem=NAMES_SYMLINK)
    # the command's one read of the record: its absence, its page, or, for a record that is no text page, its
    # bytes kept with it (`page.held`); every later request, `_record_as_read`'s among them, gets that read
    read = _page.read(path, keep=True)
    if isinstance(read, _page.NotAPage) and read.why == _page.ABSENT:
        return None  # no record: `record-names` writes the first over no file (`_record_as_read`)
    if isinstance(read, _page.NotAPage) and read.why in (_page.FOLDER, _page.SPECIAL):
        # what stands at the path, from its status alone: no record is read from it or written over it
        return _Names(path, problem=NAMES_FOLDER if read.why == _page.FOLDER else NAMES_SPECIAL)
    record = _Names(path)
    text = read.text if isinstance(read, _page.Page) else None
    try:
        document = json.loads(text or "")
    except ValueError:
        document = None
    definition = _shown(bound.definition, bound.root)
    merged = _merged_names(text or "", definition) if document is None else None
    if merged is not None:
        record.pages, record.ids, record.basis, record.withdrawn, record.merged = (*merged, True)
        record.problem = (
            "a merge left it unreadable as JSON; the command reads the names each side lists and writes "
            "it again"
        )
        return record
    if isinstance(read, _page.NotAPage) and read.why == _page.INACCESSIBLE:
        record.problem = f"it cannot be read: {read.detail}"
    elif text is None:
        record.problem = "it is not UTF-8 text"
    elif document is None:
        record.problem = "it is not JSON, as a record cut short or edited by hand is"
    elif not isinstance(document, dict) or document.get("kind") != NAMES_KIND or document.get("generated") != NAMES_MARK:
        record.problem = f"it is not a names record that stdo record-names writes, of kind {NAMES_KIND}"
    if record.problem:
        return record
    if document.get("definition") != definition:
        record.problem = f"it is the names record of {document.get('definition')!r}, not of {definition}"
    elif not isinstance(document.get("pages"), dict) or not all(
        isinstance(names, list) and all(isinstance(name, str) for name in names)
        for names in document["pages"].values()
    ) or not isinstance(document.get("ids"), list) or not all(isinstance(i, str) for i in document["ids"]) or not (
        isinstance(document.get("basis", {}), dict) and all(
            isinstance(names, list) and all(isinstance(name, str) for name in names)
            for names in document.get("basis", {}).values()
        )
    ) or not (
        isinstance(document.get("withdrawn", []), list) and all(isinstance(i, str) for i in document.get("withdrawn", []))
    ):
        record.problem = "its pages, ids, withdrawn ids or basis are not lists of names"
    if record.problem:
        return record
    record.pages = {page: tuple(names) for page, names in document["pages"].items()}
    record.ids = tuple(document["ids"])
    record.basis = {standard: tuple(names) for standard, names in document.get("basis", {}).items()}
    record.withdrawn = tuple(document.get("withdrawn", []))
    record.links = _read_witness(document.get("links"))
    # the line of each entry, as the command writes one name to a line
    page, section = "", ""
    for number, line in enumerate(_page.lines(text or ""), 1):
        if line.startswith('  "pages"'):
            section = "pages"
        elif line.startswith('  "ids"'):
            section, page = "ids", ""
        elif line.startswith('  "basis"'):
            section, page = "basis", ""
        elif line.startswith('  "withdrawn"'):
            section, page = "withdrawn", _WITHDRAWN_KEY
        opening = _NAMES_PAGE_LINE.match(line) if section in ("pages", "basis") else None
        if opening:
            page = json.loads(opening[1])
            page = _BASIS_KEY + page if section == "basis" else page
            record.lines[(page, "")] = number
            continue
        entry = _NAMES_ENTRY_LINE.match(line)
        if entry and section:
            record.lines[(page, json.loads(entry[1]))] = number
    return record


# A standard of the basis keyed apart from the Product's pages in the record's line index.
_BASIS_KEY = "basis:"
# The withdrawn ids, keyed apart from the held ids in the record's line index.
_WITHDRAWN_KEY = "withdrawn:"

# One entry of a page's own-link witness as the record writes it: a unit's digest, then, after one space,
# the anchor of the heading that opens the unit, or the digest alone for the lines before the first heading.
_WITNESS_ENTRY = re.compile(r"([0-9a-f]{16})(?: (\S+))?")


def _read_witness(value: Any) -> dict[str, dict[str, str]] | None:
    """The own-link witness a record holds (`_link_witness`), each page's units by their anchor ("" for the
    lines before the first heading); None where it holds none, or one of another shape, which is read as
    witnessing no page, and which the check never reads."""
    if not isinstance(value, dict):
        return None
    read: dict[str, dict[str, str]] = {}
    for page, entries in value.items():
        if not isinstance(entries, list) or not all(isinstance(entry, str) for entry in entries):
            return None
        units: dict[str, str] = {}
        for entry in entries:
            found = _WITNESS_ENTRY.fullmatch(entry)
            if found is None or (found[2] or "") in units:
                return None
            units[found[2] or ""] = found[1]
        read[page] = units
    return read


def _witness_entries(units: dict[str, str]) -> list[str]:
    """A page's own-link witness as the record writes it, one entry to a unit, by anchor."""
    return [f"{digest} {anchor}" if anchor else digest for anchor, digest in sorted(units.items())]


def _link_witness(text: str, citations: Iterable[Citation]) -> dict[str, str]:
    """A Markdown page's own-link witness: the evidence, which `stdo retarget` compares with the text it
    would re-base, of the relative links the page held as written where it stood when the witness was
    taken. The page is cut into units, each heading's lines up to the next heading of any level, keyed by
    the heading's anchor, and the lines before the first heading, keyed "". A unit's digest is the first 16
    hex digits of SHA-256 over the JSON list of the destinations, as written, of its relative links, in
    page order: each link-form citation the check reads (`_citations_through`) that has a span, is not
    rooted and has a path, as `retarget` re-bases one. A unit with none has no entry. Positions count, so a
    re-base, which changes a link's destination, changes its unit's digest."""
    headings = _page.of(text).headings
    starts = [heading.line for heading in headings]
    units: dict[str, list[tuple[int, str]]] = {}
    for citation in citations:
        if citation.form != "link" or citation.span is None or citation.rooted:
            continue
        try:
            path = unquote(urlsplit(citation.text).path)
        except ValueError:
            path = citation.text  # no URL a reader reads: kept, so the witness holds it as written
        if not path:
            continue
        at = bisect.bisect_right(starts, citation.line) - 1
        units.setdefault(headings[at].anchor if at >= 0 else "", []).append(
            (citation.span[0], text[citation.span[0]:citation.span[1]]))
    return {
        anchor: hashlib.sha256(json.dumps([written for _, written in sorted(found)], ensure_ascii=False)
                               .encode("utf-8")).hexdigest()[:16]
        for anchor, found in units.items()
    }


# The first item of the list a move basis digests: its kind and form, so a value of another kind never equals one.
MOVE_BASIS_KIND = "stdo.move-basis.1"


def _move_basis(definition: str, page: str, units: dict[str, str]) -> str:
    """The value `stdo record-names --write --receipt <page>` gives for a page and `stdo retarget --from-record`
    takes: the full SHA-256, in hex, of the compact JSON list of `MOVE_BASIS_KIND`, the Product Definition and the
    page, each from the Product's root, and the page's own-link witness as the names record writes it
    (`_witness_entries`). Per page, so a move of one page changes no other page's value. It holds no secret and no
    time: a value that matches is evidence, for the run given it, that the caller holds what `record-names` gave
    for the page against the record the run reads, and no more."""
    listed = [MOVE_BASIS_KIND, definition, page, _witness_entries(units)]
    return hashlib.sha256(json.dumps(listed, ensure_ascii=False, separators=(",", ":")).encode("utf-8")).hexdigest()


def _basis_standard(target: Path, basis_root: Path | None) -> str | None:
    """The name the plain form gives a standard of the basis, such as `ACTIVATION`, where
    `target` is one; None for any other page."""
    if basis_root is None or target.suffix != ".md" or not _within(target, basis_root / "standards"):
        return None
    return target.relative_to(basis_root / "standards").with_suffix("").as_posix()


def _cited_basis(citations: Iterable[Citation], targets: "_Targets", basis_root: Path | None) -> dict[str, set[str]]:
    """Each standard of the basis that these plain citations resolve into, with the names they bind."""
    cited: dict[str, set[str]] = {}
    for citation in citations:
        standard = _basis_standard(citation.target, basis_root) if citation.form == "plain" else None
        if standard is not None and targets.resolves(citation):
            cited.setdefault(standard, set()).add(targets.bound(citation) or "")
    return cited


def _held_names(bound: Surfaces, pages: "_Pages", targets: "_Targets") -> tuple[dict[str, set[str]], set[str]]:
    """The names the Product's own pages hold now: each Markdown page's heading anchors,
    aliases and `id` or `name` attributes, and the ids its pages declare. A record, which
    is history kept as it is, and a page of another Product's tree hold none."""
    trees = _Trees(bound.root)
    held: dict[str, set[str]] = {}
    for path in sorted(pages.texts):
        place = pages.place_of[path]
        if (
            path.suffix.lower() not in _MARKDOWN_SUFFIXES
            or place in SKIPPED_PLACES
            or "dead-citation" in PLACE_EXEMPTIONS[place]
            or trees(path) != trees.root
        ):
            continue
        # a name a generated region holds, such as the bootstrap block's heading, is the
        # generator's, which renames it with the region: it is not recorded
        read = _page.of(pages.texts[path])
        skip = _skip_lines(bound, path, read)
        hidden = {heading.anchor for heading in read.headings if heading.line in skip}
        declared = _anchors_by_line(read)
        hidden |= {name for number in skip for name in declared.get(number, ())}
        hidden -= {name for number, names in declared.items() if number not in skip for name in names}
        held[_shown(path, bound.root)] = {
            name for name in targets.anchors(path) or () if "(" not in name and name not in hidden
        }
    ids = {
        ident
        for ident, where in pages.declarations.items()
        if any(_shown(holder, bound.root) in held for holder, _ in where)
    }
    return held, ids


@dataclass
class _Gone:
    """What the names record lists that the Product's pages no longer hold: each page no
    longer read, each name a read page holds under no name, and each id no page declares."""

    pages: list[str] = field(default_factory=list)
    names: list[tuple[str, str]] = field(default_factory=list)
    ids: list[str] = field(default_factory=list)
    # each name of a standard of the basis the record lists and the basis holds under no name
    basis: list[tuple[str, str]] = field(default_factory=list)
    # the names the record lists for each page no longer read
    page_names: dict[str, list[str]] = field(default_factory=dict)
    # the ids the record lists as withdrawn, which no page declares again
    withdrawn: list[str] = field(default_factory=list)


def _note_gone(targets: "_Targets", root: Path, gone: "_Gone", basis_root: Path | None = None) -> None:
    """Give `targets` what the names record lists that the pages no longer hold: each name a
    page or a standard of the basis no longer holds, which binds a plain citation that carries
    it, and each page gone, which a bare path still names."""
    for page, name in gone.names:
        path = Path(os.path.normpath(root / page))
        targets.gone[path] = targets.gone.get(path, frozenset()) | {name}
    for standard, name in gone.basis if basis_root is not None else ():
        path = basis_root / "standards" / f"{standard}.md"
        targets.gone[path] = targets.gone.get(path, frozenset()) | {name}
    for page, names in gone.page_names.items():
        path = Path(os.path.normpath(root / page))
        targets.gone[path] = targets.gone.get(path, frozenset()) | set(names)
    targets.missing = frozenset(Path(os.path.normpath(root / page)) for page in gone.pages)


def _gone_names(
    bound: Surfaces, pages: "_Pages", targets: "_Targets", record: _Names, basis_root: Path | None = None
) -> _Gone:
    gone = _Gone()
    # a name of the basis is judged where the store holds the basis
    for standard, names in sorted(record.basis.items()) if basis_root is not None else ():
        held = targets.anchors(basis_root / "standards" / f"{standard}.md") or frozenset()
        gone.basis.extend((standard, name) for name in names if name not in held)
    for page, names in sorted(record.pages.items()):
        path = Path(os.path.normpath(bound.root / page))
        anchors = targets.anchors(path) if path in pages.texts and pages.place_of[path] not in SKIPPED_PLACES else None
        if anchors is None:
            gone.pages.append(page)
            gone.page_names[page] = list(names)
            continue
        gone.names.extend((page, name) for name in names if name not in anchors)
    # an id the record lists both as held and as withdrawn, as a merge may leave it, is withdrawn
    gone.withdrawn = sorted(set(record.withdrawn))
    gone.ids = sorted(ident for ident in record.ids if ident not in pages.elements and ident not in gone.withdrawn)
    return gone


# A token that may name a page by its path, in prose or code.
_PATH_TOKEN = r"[\w./%~-]*"


@dataclass(frozen=True)
class _Mention:
    """A place a page names a path, or a heading by its anchor, in a form the check does not read
    (`_mention_matches`): its span in the page's text and the text written there, and what it names,
    the path and the anchor as they read, a JSON string's escapes decoded."""

    span: tuple[int, int]
    text: str
    path: str
    anchor: str | None


@functools.lru_cache(maxsize=256)
def _escaped_strings(text: str) -> tuple[tuple[int, int, str], ...] | None:
    """Each key and string value of a JSON text whose text as written holds an escape, by the one JSON
    reader (`_json_strings`): the span of its text between its quotes, and its value. None where the
    text is not JSON."""
    strings = _json_strings(text)
    if strings is None:
        return None
    return tuple((opens, closes, value) for _, _, value, (opens, closes) in strings if "\\" in text[opens:closes])


def _named_places(text: str, page: Path, pattern: re.Pattern[str]) -> list[tuple[_Mention, str]]:
    """Each match of `pattern`, whose first group is a path and second, where it has one, an anchor, in
    a page's text, in order, with the character after that path as it reads. In a JSON page each string
    that writes an escape is read as its value, its escapes decoded, at its place as written
    (`_Written`), so a path written with an escaped slash or a `\\u` escape is the mention its plain
    spelling is; the rest of the page, and any other page, is read as written."""
    def anchor(match: re.Match[str]) -> str | None:
        return match[2] if pattern.groups > 1 else None

    escaped = _page.through(_escaped_strings, text) if page.suffix == ".json" and "\\" in text else None
    places: list[tuple[_Mention, str]] = []
    for opens, closes, value in escaped or ():
        mapped = _Written(value, text[opens:closes], opens)
        for match in pattern.finditer(value):
            span = mapped.span(match.start(), match[0])
            if span is not None:
                places.append((_Mention(span, text[span[0] : span[1]], match[1], anchor(match)),
                               value[match.end(1) : match.end(1) + 1]))
    strings = [(opens, closes) for opens, closes, _ in escaped or ()]
    starts = [opens for opens, _ in strings]
    for match in pattern.finditer(text):
        if not _in_spans(strings, starts, match.start()):  # a string that writes an escape is read above
            places.append((_Mention(match.span(), match[0], match[1], anchor(match)),
                           text[match.end(1) : match.end(1) + 1]))
    return sorted(places, key=lambda place: place[0].span)


def _mention_matches(
    bound: Surfaces, pages: "_Pages", old: Path, spans: Any, anchor: str | None = None, heading: bool = False,
) -> list[tuple[Path, _Mention, int]]:
    """Each place a page the check reads names `old` by its path, or a heading of it by its anchor,
    in a form the check does not read, such as a path or a link in code: (page, mention, line), a JSON
    string read as its value, at its place as written (`_named_places`). A record, which keeps its
    history, another Product's tree, a generated region and each citation the check reads
    (`spans(page)`) are not looked in."""
    name = re.escape(old.name)
    if heading:
        pattern = re.compile(rf"(?<![\w./%~-])({_PATH_TOKEN}{name}|)#{re.escape(anchor or '')}(?![\w-])")
    else:
        pattern = re.compile(rf"(?<![\w./%~-])({_PATH_TOKEN}{name})(?:#([\w-]+))?(?![\w-])")
    found: list[tuple[Path, _Mention, int]] = []
    for path in _mention_pages(bound, pages):
        text = pages.texts[path]
        skip = _skip_lines(bound, path, _page.of(text))
        cited = spans(path)
        for mention, after in _named_places(text, path, pattern):
            start, end = mention.span
            if any(begin <= start < stop or start <= begin < end for begin, stop in cited):
                continue  # a citation the check reads
            line = _line_at(text, start)
            if line in skip:
                continue
            written = mention.path
            if not old.suffix and "/" not in written and after != "/":
                continue  # a word of prose, such as "assets", names no path
            if heading and not written:
                if path != old:
                    continue
            elif old not in {Path(os.path.normpath(base / written)) for base in (path.parent, bound.root)}:
                continue
            found.append((path, mention, line))
    return found


def _mention_pages(bound: Surfaces, pages: "_Pages") -> list[Path]:
    """The pages a mention of a gone place is looked for in, in order: not a record, which keeps its
    history, nor a page of another Product's tree."""
    trees = _Trees(bound.root)
    return [path for path in sorted(pages.texts)
            if pages.place_of[path] not in SKIPPED_PLACES and "dead-citation" not in PLACE_EXEMPTIONS[pages.place_of[path]]
            and trees(path) == trees.root]


def _word(value: str) -> str:
    """A path or name as one word of a command a message writes: quoted for a shell where it
    holds a space or another character a shell reads, so the command runs as written."""
    return value if re.fullmatch(r"[\w@%+=:,./#~-]+", value) else shlex.quote(value)


def _gone_advice(
    definition: str, holders: dict[str, list[str]], page: str, name: str = "", ident: str = "",
    mentions: Iterable[str] = (), headings: Iterable[str] = (), colliding: Iterable[tuple[str, str]] = (),
) -> str:
    """The remedy that costs least for a name the record lists and the pages no longer hold, `definition` the
    Product Definition as a command's word. A heading whose words name a gone page, and whose rewrite in any
    words with its anchor as an alias would take or move an address, is listed apart, the collision named; a
    repeated heading's numbered anchor is not given as an alias where the page holds its words."""
    mentions, headings = list(mentions), list(headings)
    colliding = [f"{place}, {change}" if change.startswith("where ") else f"{place}, where {change}"
                 for place, change in colliding]
    if not name and not ident and (mentions or headings or colliding):
        # a page that pages still name in forms the check does not read, or in text an anchor is made
        # from, which no command rewrites: `stdo retarget` keeps it here until they are rewritten by
        # hand, so the message names them first
        places = []
        if headings:
            places.append(
                "each place that names it in the words of a heading, " + ", ".join(headings[:5])
                + ("…" if len(headings) > 5 else "") + f", after writing that heading's anchor as an alias, "
                f"{_alias_line('')}, on the line directly after it, beside any alias already there, since no command "
                "rewrites the words an anchor is made from")
        if colliding:
            places.append(
                "each heading whose words name it where a rewrite of those words would take or move an address, "
                "keeping the words its anchor is made from, as a link whose label is those words does: "
                + "; ".join(colliding[:5]) + ("…" if len(colliding) > 5 else ""))
        if mentions:
            places.append("each place that names it in a form the check does not read, "
                          + ", ".join(mentions[:5]) + ("…" if len(mentions) > 5 else ""))
        return (
            "rewrite by hand " + "; and ".join(places)
            + f"; then, where the page moved, `stdo retarget --definition {definition} {_path_word(page)} <new page> "
            f"--write` rewrites its citers and drops it here{_value_clause(page)}, and where it was removed on purpose, `stdo record-names "
            f"--definition {definition} --write --drop {_path_word(page)}` drops it: the names record lists {page}, "
            "which no declared surface reads now"
        )
    if page.startswith(_BASIS_KEY):
        standard = page[len(_BASIS_KEY):]
        return (
            f"cite the heading of {standard} that now holds what its citers rely on, `--cited {_word(standard + '#' + name)}` "
            f"lists them, and drop it here with `stdo record-names --definition {definition} --write --drop "
            f"{_word(standard + '#' + name)}`: the names record lists {name}, which the basis's {standard} holds under no "
            "name, and its citers' words bind no shorter heading of it"
        )
    if ident:
        return (
            f"where its declaration was deleted by mistake, restore that line as the page's history holds it, at "
            f"the element it declared, since an id is never renamed or reused and so is never declared at another "
            f"element; where it was removed on purpose, repair the citers `--cited {_word(ident)}` lists and drop it here "
            f"with `stdo record-names --definition {definition} --write --drop {_word(ident)}`: the names record lists "
            f"{ident} and no page declares it"
        )
    if not name:
        return (
            f"where the definition's path to it is mistyped, correct it; where the page moved, `stdo retarget "
            f"--definition {definition} {_path_word(page)} <new page> --write` rewrites its citers, the definition's fields "
            f"among them, and drops it here{_value_clause(page)}; where "
            f"it was removed on purpose, repair the citers `--cited {_path_word(page)}` lists and drop it with `stdo "
            f"record-names --definition {definition} --write --drop {_path_word(page)}`: the names record lists {page}, "
            "which no declared surface reads now"
        )
    now = [holder for holder in holders.get(name, []) if holder != page]
    drop = f"`stdo record-names --definition {definition} --write --drop {_word(page + '#' + name)}`"
    held_here = [held for held, pages in holders.items() if page in pages]
    renumbered = _renumbered(name, held_here)
    if renumbered and not _numbered_anchor(name, held_here):
        # a repeated heading's numbered anchor, whose words the page still holds: the heading that held it
        # may hold another number now, so it is kept as no alias
        return (
            f"repair the citers `--cited {_word(page + '#' + name)}` lists, each by the alias of the heading it means, "
            f"written on the line directly after that heading in {page}, beside any alias already there, and drop it "
            f"here with {drop}: the names record lists {name}, a repeated heading's numbered anchor, which {page} holds "
            f"under no name while it holds {renumbered}, and which is kept as no alias, since the heading that held it "
            f"may hold another number now, as {name} becomes {renumbered} when an earlier heading of the words is renamed"
        )
    if _numbered_anchor(name, [held for held, pages in holders.items() if page in pages]):
        # a numbered anchor is kept as no alias: its citers cite the heading by its present anchor
        return (
            f"repair the citers `--cited {_word(page + '#' + name)}` lists, each by the present anchor of the heading it means, "
            f"and drop it here with {drop}: the names record lists {name}, a numbered anchor, which {page} holds "
            "under no name and which is kept as no alias"
        )
    if len(now) == 1:
        return (
            f"`stdo retarget --definition {definition} {_word(page + '#' + name)} {_word(now[0] + '#' + name)} --write` "
            "rewrites its "
            f"citers and drops it here{_value_clause(page)}: {name} is now in {now[0]}, and an alias names a place in "
            "its own page only"
        )
    return (
        f"where the heading was renamed, {_alias_remedy(name, page)}, and every citer resolves; where it was removed "
        "on purpose, repair "
        f"the citers `--cited {_word(page + '#' + name)}` lists and drop it here with {drop}: the names record lists "
        f"{name}, which {page} holds under no name"
    )


def _names_document(
    definition: str, pages: dict[str, Iterable[str]], ids: Iterable[str], basis: dict[str, Iterable[str]],
    withdrawn: Iterable[str] = (), links: dict[str, dict[str, str]] | None = None,
) -> str:
    document: dict[str, Any] = {"kind": NAMES_KIND, "generated": NAMES_MARK, "definition": definition}
    # the own-link witness, each page that holds a relative link, where any does, before the withdrawn ids
    # and the pages: an earlier manager that repairs a merged record reads its names line by line, from the
    # first of those sections
    witnessed = {page: _witness_entries(units) for page, units in sorted((links or {}).items()) if units}
    if witnessed:
        document["links"] = witnessed
    # written only where it holds an id, and before the pages: an earlier manager that repairs a
    # merged record reads its names line by line, and would read a set after the ids as more ids
    if set(withdrawn):
        document["withdrawn"] = sorted(set(withdrawn))
    document.update({
        "pages": {page: sorted(set(names)) for page, names in sorted(pages.items())},
        "ids": sorted(set(ids)),
    })
    if any(basis.values()):
        document["basis"] = {standard: sorted(set(names)) for standard, names in sorted(basis.items()) if names}
    return json.dumps(document, indent=2, ensure_ascii=False) + "\n"


def _record_as_read(path: Path) -> bytes | object | None:
    """The bytes the names record held at the command's one read of it (`_read_names`, `page.read`),
    its byte order mark included, which its one write compares it with (`util.write_whole`): a text
    page's bytes, the bytes a record that is no text page kept from that read (`page.held`), or
    `NO_FILE` where that read found none. None where no write may compare with it: a symbolic link,
    which is never written, a folder, or bytes that read did not keep; no later read decides it."""
    if path.is_symlink():
        return None
    found = _page.read(path)
    if isinstance(found, _page.Page):
        return _page.encode(found, found.text)
    if found.why == _page.ABSENT:
        return NO_FILE
    return _page.held(path)


@_page.one_reading
def record_names(
    definition: Path | str, write: bool = False, drop: Iterable[str] = (), store: Any = None,
    restore: Iterable[str] = (), rebuild: bool = False, receipts: Iterable[str] = (),
) -> dict[str, Any]:
    """The names record a Product's pages call for: every name they hold now, and each name
    the record lists that a read page no longer holds, kept while something outside a record
    cites it, so the check reports it until an alias restores it or `drop` names it, and dropped
    unasked where nothing does (`_droppable`); a page no declared surface reads is kept, its names
    with it, until `stdo retarget` moves it or `drop` names it. A dropped name must be one the pages no longer hold and that no
    citer outside a record still cites. Without `write` the same drops are listed. Writes the
    record only with `write`, and not where a drop or a restore is refused.

    An id that leaves the ids is withdrawn: the record lists it as withdrawn, and it is never
    declared again. It leaves by a drop that names it, or unasked where no page whose names the
    record keeps declares it and nothing outside a record cites it (`_withdrawable`), as after its
    declaration or page is removed or its page becomes a superseded record; an id still cited, or
    whose citers cannot all be listed, stays held. Without `write` the same withdrawals are listed.
    A withdrawn id a kept page declares again stays withdrawn and is listed with where it is
    declared. Only `restore` takes an id out of the withdrawn set, and only an id the set holds.

    A record of another shape or cut short is refused, its restore named, since the ids it withdrew
    cannot be read from it; `rebuild` alone writes over it, as a first record, and lists the ids its
    text still shows as forgotten. A merged record is read line by line, every name either side kept.
    The record is written whole or not at all, and only where it holds the bytes the command read, or
    is still absent where the command read none; a failed write, or a record another hand changed or
    wrote, raises `WriteFailure`, the record as it was or as the other hand left it.

    It lists, too, each name of a standard of the basis that a plain citation binds, where
    `store` holds the basis, and keeps or drops one the basis no longer holds as it does a page's;
    a run that cannot read the basis keeps the record's basis names as they are.

    It writes, too, each kept page's own-link witness (`_link_witness`), from the page as read, a name the
    page no longer holds keeping its unit as the record held it, and a page no longer read the witness the
    record held; `stdo retarget` re-bases a moved page's own links only where it shows them as they stood
    at the old place. The record is current where its names are, its witnesses aside; `witnessed` lists
    each page whose witness the run writes, or would write, as the record does not hold it.

    With `receipts`, which needs `write`, it gives for each page named the value `stdo retarget --from-record`
    takes (`_move_basis`), of the page and its witness as the record holds them once written, under `receipts`:
    only for a page whose names the record keeps, read at that place, that holds every name the record keeps of
    it, so the text stands there whole. Any other page, or a receipt without `write`, is an error before anything
    is written. A run whose drop or restore is refused writes nothing and gives no receipt."""
    receipts = list(dict.fromkeys(receipts))
    if receipts and not write:
        raise StdoError("record-names: --receipt is given only with --write, of the record as written; a dry run "
                        "gives none; nothing written")
    bound = definition_surfaces(definition)
    record = _read_names(bound)
    if record is not None and record.problem == NAMES_SYMLINK:
        raise StdoError(f"record-names: {_linked_record(bound)}; nothing written")
    if record is not None and record.problem in (NAMES_FOLDER, NAMES_SPECIAL):
        raise StdoError(f"record-names: {_misplaced_record(bound, record.problem)}; nothing written")
    path = names_path(bound.definition)
    as_read = _record_as_read(path)
    if rebuild and (record is None or not record.unreadable):
        raise StdoError(
            f"record-names: --rebuild-without-withdrawn writes over only a names record that cannot be read, and "
            + (f"there is none at {_shown(path, bound.root)}: --write writes the first" if record is None else
               f"{_shown(path, bound.root)} can be read: --write keeps every id it withdrew")
            + "; nothing written")
    if record is not None and record.unreadable and not rebuild:
        raise StdoError(f"record-names: {_unreadable_record(bound, record.problem)}; nothing written")
    forgotten = (_withdrawn_in_text(as_read.decode("utf-8", "replace"))
                 if rebuild and record is not None and isinstance(as_read, bytes) else [])
    pages = _read_pages(bound)
    targets = _Targets()
    held, ids = _held_names(bound, pages, targets)
    shown_definition = _shown(bound.definition, bound.root)
    # a record a merge left unreadable as JSON is read line by line: every name either side kept
    readable = record is not None and (not record.problem or record.merged)
    recorded_pages: dict[str, tuple[str, ...]] = record.pages if readable else {}
    recorded_ids: tuple[str, ...] = record.ids if readable else ()
    recorded_basis: dict[str, tuple[str, ...]] = record.basis if readable else {}
    withdrawn_before = set(record.withdrawn) if readable else set()
    basis_root, _ = _basis_root(bound, store)
    gone = _gone_names(bound, pages, targets, record, basis_root) if readable else _Gone()
    # each page's citations, read once: for the basis's names and for the own-link witness
    through: dict[Path, list[Citation]] = {}
    member: Any = None
    if basis_root is None:
        basis: dict[str, set[str]] = {standard: set(names) for standard, names in recorded_basis.items()}
    else:
        # the names the plain citations bind now, a gone one binding the citation that carries it
        _note_gone(targets, bound.root, gone, basis_root)
        member = _members(pages.labels, basis_root, bound.root, bound, targets)
        basis = {}
        for page in sorted(pages.texts):
            if pages.place_of[page] in SKIPPED_PLACES or "dead-citation" in PLACE_EXEMPTIONS[pages.place_of[page]]:
                continue
            every, _, linked = _citations_through(bound, pages, page, basis_root, member, targets)
            through[page] = every
            for standard, names in _cited_basis([citation for citation in every if citation not in linked],
                                                targets, basis_root).items():
                basis.setdefault(standard, set()).update(names)
    wanted = set(drop)
    refused: list[str] = []
    dropped: list[str] = []
    gone_keys = {f"{page}#{name}" for page, name in gone.names + gone.basis} | set(gone.pages) | set(gone.ids)
    for target in sorted(wanted):
        refusal = _drop_refusal(bound, pages, target, gone_keys, store)
        if refusal:
            refused.append(refusal)
            continue
        dropped.append(target)
    restored: list[str] = []
    for ident in sorted(set(restore)):
        if ident not in withdrawn_before:
            refused.append(f"{ident}: the names record lists no withdrawn id of that name")
            continue
        restored.append(ident)
    # a name a read page or the basis no longer holds leaves unasked where nothing outside a record cites it;
    # one still cited, or whose citers cannot all be listed, is kept
    unasked_names = set(_droppable(
        bound, pages, [f"{page}#{name}" for page, name in gone.names + gone.basis], store)) - set(dropped)
    pages_out: dict[str, set[str]] = {page: set(names) for page, names in held.items()}
    for page, names in recorded_pages.items():
        if page in gone.pages:
            if page not in dropped:
                pages_out.setdefault(page, set()).update(names)
            continue
        for name in names:
            key = f"{page}#{name}"
            if (page, name) in set(gone.names) and key not in dropped and key not in unasked_names:
                pages_out.setdefault(page, set()).add(name)
    # an id leaves the ids only to be withdrawn: dropped, or, unasked, declared by no kept page and cited by
    # nothing outside a record; one still cited, or whose citers cannot all be listed, is held
    unasked = set(_withdrawable(bound, pages, recorded_ids, ids, withdrawn_before, store))
    ids_out = set(ids) | {
        ident for ident in set(recorded_ids) - set(ids) - withdrawn_before if ident not in dropped and ident not in unasked
    } | set(restored)
    leaving = sorted(ident for ident in set(recorded_ids) - ids_out - withdrawn_before)
    withdrawn_out = (withdrawn_before - set(restored)) | set(leaving)
    ids_out -= withdrawn_out
    reused = [
        {"name": ident, "at": [f"{_shown(holder, bound.root)}:{line}"
                               for holder, line in sorted(pages.declarations.get(ident, []))
                               if _shown(holder, bound.root) in held]}
        for ident in sorted(set(ids) & withdrawn_out)
    ]
    for standard, name in gone.basis:
        if f"{standard}#{name}" not in dropped and f"{standard}#{name}" not in unasked_names:
            basis.setdefault(standard, set()).add(name)
    added = sorted(
        f"{page}#{name}" for page, names in held.items() for name in names if name not in set(recorded_pages.get(page, ()))
    ) + sorted(ident for ident in ids if ident not in set(recorded_ids) and ident not in withdrawn_out) + sorted(
        f"{standard}#{name}" for standard, names in basis.items() for name in names
        if name not in set(recorded_basis.get(standard, ()))
    )
    kept = sorted(key for key in gone_keys if key not in dropped and key not in unasked and key not in unasked_names)
    # What leaves the record that no `--drop` named, each with why: a page read now as a place
    # whose names the record does not keep, such as a superseded record, a name a read page or the
    # basis no longer holds and nothing cites, an id no kept page declares and nothing cites, a basis
    # name no plain citation binds. The report names each as dropped.
    released: list[dict[str, str]] = []
    for page, names in sorted(recorded_pages.items()):
        if page in dropped:
            continue
        place = pages.place_of.get(Path(os.path.normpath(bound.root / page)), "")
        reason = (f"{page} is read as a {place} now, whose names the record does not keep" if place
                  else f"{page} is no page the record keeps names of now")
        if page not in pages_out:
            released.append({"name": page, "reason": reason})
            continue
        released.extend(
            {"name": f"{page}#{name}", "reason": _DROPPED_UNASKED if f"{page}#{name}" in unasked_names
             else reason if page not in held else f"{page} holds it as no name it keeps"}
            for name in sorted(set(names) - pages_out[page]) if f"{page}#{name}" not in dropped
        )
    released.extend(
        {"name": ident, "reason": "no page whose names the record keeps declares it now, and nothing outside a "
                                  "record cites it"}
        for ident in leaving if ident not in dropped
    )
    released.extend(
        {"name": f"{standard}#{name}", "reason": "the basis no longer holds it, and nothing outside a record cites it"
         if f"{standard}#{name}" in unasked_names else "no plain citation of the Product binds it now"}
        for standard, names in sorted(recorded_basis.items()) if basis_root is not None
        for name in sorted(set(names) - basis.get(standard, set())) if f"{standard}#{name}" not in dropped
    )
    # The own-link witness of each page whose names the record keeps: a read page's from its text as read,
    # each name it keeps that the page no longer holds keeping its unit as the record held it; a page no
    # longer read keeps the witness the record held, the evidence of a move not yet followed by retarget.
    recorded_links = record.links if readable and record is not None and record.links is not None else {}
    path_of = {_shown(page, bound.root): page for page in pages.texts}
    links_out: dict[str, dict[str, str]] = {}
    for page in sorted(pages_out):
        if page in held:
            read_page = path_of[page]
            if read_page not in through:
                if member is None:
                    member = _members(pages.labels, basis_root, bound.root, bound, targets)
                through[read_page] = _citations_through(bound, pages, read_page, basis_root, member, targets)[0]
            units = _link_witness(pages.texts[read_page], through[read_page])
            units.update({name: digest for name, digest in recorded_links.get(page, {}).items()
                          if name in pages_out[page] - held[page]})
            links_out[page] = units
        elif page in recorded_links:
            links_out[page] = dict(recorded_links[page])
    # the witnesses this run writes that the record does not hold as they are, a page with no unit holding none
    witnessed = sorted(page for page in set(links_out) | set(recorded_links)
                       if (recorded_links.get(page) or {}) != (links_out.get(page) or {}))
    text = _names_document(shown_definition, pages_out, ids_out, basis, withdrawn_out, links_out)
    as_text = (_read_text(path) or "") if record is not None and not record.problem else None
    # current: its names are, its witnesses as the record holds them, so a link edited since, or an older
    # record, turns no current record not current; `--write` writes a witness that differs all the same
    current = as_text is not None and as_text == _names_document(
        shown_definition, pages_out, ids_out, basis, withdrawn_out, record.links if record is not None else None)
    # each receipt asked for, decided before anything is written: the value of the page and its witness as the
    # record holds them once written, for a page that stands at its place whole
    given: dict[str, str] = {}
    for asked in receipts:
        page_path = Path(os.path.normpath(bound.root / asked.removeprefix("./")))
        page = _shown(page_path, bound.root) if asked and _within(page_path, bound.root) else asked
        if page not in held:
            raise StdoError(
                f"record-names: --receipt {asked}: no page whose names the record keeps is read at that place, so "
                "no receipt is given; a receipt is taken while the text stands at its old place, before the move "
                "by hand; nothing written")
        if pages_out[page] - held[page]:
            raise StdoError(
                f"record-names: --receipt {asked}: the record keeps names {page} no longer holds, "
                f"{', '.join(sorted(pages_out[page] - held[page]))}, so its text does not stand there whole and no "
                "receipt is given; a receipt is taken while the text stands at its old place, before the move by "
                "hand; nothing written")
        given[page] = _move_basis(shown_definition, page, links_out.get(page, {}))
    if refused:
        given = {}
    written = False
    if write and not refused and as_text != text:
        shown = _shown(path, bound.root)
        if as_read is None:
            # nothing the command read can be compared with, so nothing is written over
            raise StdoError(f"record-names: {shown} is no file a names record is written over; nothing written")
        renames: list[tuple[Path, Path]] = []
        try:
            write_whole(path, text.encode("utf-8"), expected=as_read, renames=renames)
        except FileChanged as exc:
            why = "changed since this run read it"
            raise WriteFailure(f"record-names: {shown} {why}, so it is not written; it is as the other hand left it; "
                               "run the command again once the other hand is done",
                               {"failed": shown, "why": why, "restored": [], "left_rewritten": [],
                                "changed_since": [], "not_written": [shown], "own_links": []}) from exc
        except BaseException as exc:
            # the writer's temporary file shows whether its rename happened (`util.renamed`), observed without
            # raising, so the cause stays this one: an OSError after the rename, which only the folder's sync raises
            # (`util.sync_folder`), says the record is written; any other exception but an OSError, and one after
            # the rename, reaches the caller as it is
            observed = renamed(renames)
            left = [f"{_shown(item.temporary, bound.root)} ({item.left})" for item in observed if item.left]
            if any(item.replaced for item in observed) and isinstance(exc, OSError):
                why = exc.strerror or str(exc)
                raise WriteFailure(f"record-names: {shown} is written as this run wrote it, but {why}",
                                   {"failed": shown, "why": why, "restored": [], "left_rewritten": [shown],
                                    "changed_since": [], "not_written": [], "own_links": [],
                                    "temporary_left": left}) from exc
            if any(item.replaced for item in observed) or not isinstance(exc, OSError):
                if left:
                    # the cause and its kind stay; a temporary file it left is named on it
                    exc.add_note(f"record-names: temporary files left, to remove by hand: {', '.join(left)}")
                raise
            why = exc.strerror or str(exc)
            temporary = f"; temporary files left, to remove by hand: {', '.join(left)}" if left else ""
            listing = {"failed": shown, "why": why, "restored": [], "left_rewritten": [], "changed_since": [],
                       "not_written": [shown], "own_links": [], "temporary_left": left}
            if any(item.replaced is None for item in observed):
                # never taken for a rename that happened, nor for one that did not
                raise WriteFailure(f"record-names: {shown}: {why}; this run cannot tell whether its rename replaced "
                                   f"it{temporary}; run `stdo check-references --definition "
                                   f"{_word(_shown(bound.definition, bound.root))}` to see what it holds",
                                   {**listing, "not_written": [], "undetermined": [shown]}) from exc
            # the write stopped before its rename: the record holds what the command read, or another hand's bytes;
            # one this run cannot read now is named so, with why, and as no other hand's
            unread = ""
            try:
                if as_read is NO_FILE:
                    os.lstat(path)  # a status that cannot be read is no evidence the path holds nothing
                    kept = False
                else:
                    kept = file_bytes(path) == as_read
            except FileNotFoundError:
                kept = True
            except OSError as reread:
                kept, unread = False, reread.strerror or str(reread)
            raise WriteFailure(f"record-names: {shown} not written: {why}; " + (
                "it is as it was" + (temporary + "; then a rerun writes it" if left else ", and a rerun writes it")
                if kept else
                f"it cannot be read again: {unread}, so this run cannot say what it holds{temporary}; run the command "
                "again once it can be read" if unread else
                f"another hand changed it since this run read it, and it is as the other hand left it{temporary}; run "
                "the command again once the other hand is done"), listing) from exc
        written = True
    result = {
        "kind": RECORD_NAMES_KIND,
        "definition": str(bound.definition),
        "record": _shown(path, bound.root),
        "replaced": record.problem if record is not None and record.problem else "",
        # with rebuild: that the earlier record's withdrawn ids are forgotten, and those its text still shows
        "forgotten": {"ids": forgotten} if rebuild else {},
        "added": added,
        "kept": kept,
        "dropped": dropped,
        # what leaves the record that no `--drop` named, with why
        "released": released,
        # the ids this run withdraws, the ids it restores, and each withdrawn id a kept page
        # declares again, with where
        "withdrawn": leaving,
        "restored": restored,
        "reused": reused,
        "refused": refused,
        "current": current,
        # each page whose own-link witness the run writes, or would write, as the record does not hold it
        "witnessed": witnessed,
        "written": written,
        # a declared page not yet written holds no name the record can keep; a mistyped path
        # in the definition shows here first
        "unwritten": sorted(
            _shown(path, bound.root) for path in bound.unwritten if pages.not_read.get(path) == NOT_YET_WRITTEN
        ),
    }
    if receipts:
        # only where asked, so every other result keeps its keys: each page's value for `retarget --from-record`
        result["receipts"] = given
    return result


def render_names(result: dict[str, Any]) -> str:
    """The record-names result as text: what it adds, keeps and drops, then whether it wrote."""
    lines = [f"refused: {item}" for item in result["refused"]]
    if result["replaced"]:
        lines.append(f"replaced: {result['record']}: {result['replaced']}")
    if result.get("forgotten"):
        shown = result["forgotten"]["ids"]
        lines.append("forgotten: every id the earlier record withdrew, each of which may be declared again"
                     + (f"; its text still shows {', '.join(shown)}" if shown else "; its text shows none"))
    lines += [f"add: {item}" for item in result["added"][:20]]
    if len(result["added"]) > 20:
        lines.append(f"add: and {len(result['added']) - 20} more")
    lines += [f"keep, no longer held and reported by the check: {item}" for item in result["kept"]]
    lines += [f"drop: {item}" for item in result["dropped"]]
    lines += [f"drop, no longer kept: {item['name']}: {item['reason']}" for item in result.get("released", [])]
    lines += [f"withdraw, never declared again: {item}" for item in result.get("withdrawn", [])]
    lines += [f"restore: {item}" for item in result.get("restored", [])]
    lines += [
        f"declared again though withdrawn: {item['name']} at {', '.join(item['at'])}; give each such element a new id"
        for item in result.get("reused", [])
    ]
    if result.get("unwritten"):
        lines.append("declared, not yet written, so no names recorded: " + ", ".join(result["unwritten"]))
    witnessed = len(result.get("witnessed", []))
    links = f"the own links of {witnessed} page{'s' if witnessed != 1 else ''} witnessed"
    if result["refused"]:
        lines.append(f"{result['record']} not written: a drop or a restore is refused")
    elif result["current"] and result["written"]:
        lines.append(f"{result['record']} written: its names current, {links}")
    elif result["current"] and witnessed:
        lines.append(f"{result['record']} is current; dry run: {links} not written; --write writes them, which "
                     "stdo retarget reads to re-base a moved page's own links")
    elif result["current"]:
        lines.append(f"{result['record']} is current")
    elif result["written"]:
        dropped = len(result["dropped"]) + len(result.get("released", []))
        lines.append(f"{result['record']} written: {len(result['added'])} added, {dropped} dropped"
                     + (f", {links}" if witnessed else ""))
    else:
        lines.append(f"dry run: {result['record']} not written; --write writes it")
    if "receipts" in result and not result["receipts"]:
        lines.append("no receipt: the record is not written")
    # the value `stdo retarget --from-record` takes for each page asked for, after the move by hand
    lines += [f"receipt: {page}: --from-record {value}" for page, value in result.get("receipts", {}).items()]
    return "\n".join(lines)


def _drop_refusal(
    bound: Surfaces, pages: "_Pages", target: str, gone_keys: set[str], store: Any,
    rewritten: frozenset[tuple[str, int, str, str]] | set[tuple[str, int, str, str]] = frozenset(),
) -> str:
    """Why a drop of `target` from the names record is refused, or "" where it is not: only a name
    the record lists and the pages no longer hold, and that nothing outside a record cites, is
    dropped. `stdo record-names` and `stdo retarget` both decide by it; a citation in `rewritten`,
    as (path, line, form, text), is one a move about to be written rewrites, so it is not counted."""
    if target not in gone_keys:
        return f"{target}: the names record lists no name of that kind the pages no longer hold"
    listing, problem = _citers_outside_records(bound, pages, target, store, rewritten)
    if problem:
        return f"{target}: {problem}"
    if listing:
        return f"{target}: still cited at " + ", ".join(listing[:5]) + ("…" if len(listing) > 5 else "")
    return ""


def _citers_outside_records(
    bound: Surfaces, pages: "_Pages", target: str, store: Any,
    rewritten: frozenset[tuple[str, int, str, str]] | set[tuple[str, int, str, str]] = frozenset(),
) -> tuple[list[str], str]:
    """Each citation of a name, outside the records where history may cite it, as `path:line`,
    or why they cannot all be listed: a page the check cannot read may cite it. A citation in
    `rewritten`, as (path, line, form, text), is not listed."""
    if pages.invalid:
        return [], "its citers cannot all be listed: " + "; ".join(
            f"{_shown(path, bound.root)}: {reason}" for path, reason in sorted(pages.invalid.items())
        )
    try:
        listing = cited_by(bound.definition, target, store=store)
    except StdoError as exc:
        return [], f"its citers cannot be listed: {exc}"
    if listing["invalid"]:
        return [], "its citers cannot all be listed: " + "; ".join(
            f"{item['path']}: {item['reason']}" for item in listing["invalid"]
        )
    exempt = {
        _shown(path, bound.root)
        for path, place in pages.place_of.items()
        if "dead-citation" in PLACE_EXEMPTIONS.get(place, frozenset())
    }
    return [
        f"{item['path']}:{item['line']}" for item in listing["citations"]
        if item["path"] not in exempt and (item["path"], item["line"], item["form"], item["text"]) not in rewritten
    ], ""


def _withdrawable(
    bound: Surfaces, pages: "_Pages", recorded: Iterable[str], held: Iterable[str], withdrawn: Iterable[str],
    store: Any,
) -> list[str]:
    """The ids the names record holds that `record-names` withdraws unasked: each the record lists in
    `recorded` and not as `withdrawn`, that no page whose names the record keeps declares (not in
    `held`), and that nothing outside a record cites, its citers all listed as a drop's refusal lists
    them. One predicate for the command and for the check's reading of the record as not current; an
    id still cited, or whose citers cannot all be listed, stays held."""
    found = []
    for ident in sorted(set(recorded) - set(held) - set(withdrawn)):
        listing, problem = _citers_outside_records(bound, pages, ident, store)
        if not listing and not problem:
            found.append(ident)
    return found


# Why a name `record-names` drops unasked leaves the record, as its output says it.
_DROPPED_UNASKED = "its page no longer holds it, and nothing outside a record cites it"


def _droppable(bound: Surfaces, pages: "_Pages", names: Iterable[str], store: Any) -> list[str]:
    """Of `names`, each a name the names record lists that a read page no longer holds, a heading's
    anchor, an alias or another `id` or `name`, as `page#name`, or that a standard of the basis no
    longer holds, as `standard#name`, those `record-names` drops unasked: nothing outside a record
    cites it, its citers all listed as a drop's refusal lists them. One predicate for the command and
    for the check's reading of the record as not current, as `_withdrawable` is for an id; a name
    still cited, or whose citers cannot all be listed, stays. A mention keeps no name. A page no
    declared surface reads is no read page: it keeps its entry, since `retarget` reads the entry to
    tell a page that moved from one the record does not list."""
    found = []
    for key in sorted(set(names)):
        listing, problem = _citers_outside_records(bound, pages, key, store)
        if not listing and not problem:
            found.append(key)
    return found


def _not_current(
    bound: Surfaces, unrecorded: list[str], in_basis: bool, on_pages: bool, withdrawable: list[str],
    droppable: list[str], basis_names: Iterable[str] = (),
) -> str:
    """Why the names record is not current, and both ways to make it so: the write, which records
    the names the pages hold and the record lacks, withdraws each id in `withdrawable` and drops each
    name in `droppable`; and, for an id or a page's name removed by mistake, its line written back as
    the page's history holds it, after which that id or name is held again and nothing leaves for it.
    A name of the basis, in `basis_names`, is no line of the Product's own pages to write back."""
    parts, does = [], []
    plural = lambda count, word: f"{count} {word}{'' if count == 1 else 's'}"

    def such(found: list[str]) -> str:
        """Each id or name that would leave, the first five and how many more where there are more."""
        if len(found) > 5:
            return ", ".join(found[:5]) + f" and {len(found) - 5} more"
        return found[0] if len(found) == 1 else ", ".join(found[:-1]) + " and " + found[-1]
    if unrecorded:
        parts.append(
            f"{len(unrecorded)} names the pages "
            + ("hold are" if not in_basis else "hold or cite in the basis are" if on_pages else "cite in the basis are")
            + f" not recorded, such as {unrecorded[0]}")
    if withdrawable:
        parts.append(f"it holds {plural(len(withdrawable), 'id')} that no page whose names it keeps declares and "
                     f"nothing outside a record cites, {such(withdrawable)}")
    if droppable:
        holds = "its page no longer holds" if len(droppable) == 1 else "their pages no longer hold"
        parts.append(f"it holds {plural(len(droppable), 'name')} {holds} and nothing outside a record cites, "
                     f"{such(droppable)}")
    kinds = [bool(unrecorded), bool(withdrawable), bool(droppable)]
    pronoun = lambda found: "it" if len(found) == 1 else "them"
    if sum(kinds) == 1:
        does = ["records them" if unrecorded else f"withdraws {pronoun(withdrawable)}" if withdrawable
                else f"drops {pronoun(droppable)}"]
    else:
        does = (["records the names"] if unrecorded else []) + (
            [f"withdraws the {'id' if len(withdrawable) == 1 else 'ids'}"] if withdrawable else []) + (
            [f"drops the {'name' if len(droppable) == 1 else 'names'}"] if droppable else [])
    own = len(withdrawable) + len(set(droppable) - set(basis_names))
    alone = "id" if withdrawable else "name"
    written_back = "" if not own else (
        ", or, where " + ("one was" if own > 1 else "it was" if len(does) == 1 and len(withdrawable) + len(droppable) == 1
                          else f"the {alone} was")
        + " removed by mistake, writing its line back as the page's history holds it keeps it")
    return ("the names record is not current: " + ", and ".join(parts) + f"; `stdo record-names --definition "
            f"{_word(_shown(bound.definition, bound.root))} --write` "
            + (", ".join(does[:-1]) + " and " + does[-1] if len(does) > 1 else does[0]) + written_back)


def _basis_standing(basis_root: Path | None, reason: str) -> dict[str, Any]:
    if basis_root is None:
        return {"read": False, "reason": reason}
    return {"read": True, "path": str(basis_root / "standards")}


@_page.one_reading
def check_references(
    definition: Path | str, paths: Iterable[Path | str] = (), store: Any = None
) -> dict[str, Any]:
    """The reference-binding report for one Product Definition's authored pages.

    The report is a predicate where the definition records the Product's
    adoption of the rule, and otherwise a measure. A declared surface or
    located page that is a symlink, a record root or check fixtures that equal
    or contain a declared surface or located page the check reads, a page that
    is not UTF-8 text, a path in `paths` that does not exist and a run that
    reads no authored page, only the definition or nothing, make it invalid.
    It lists every file and directory on a declared surface that it did not
    read, with the reason, among them a declared surface not yet written and a
    symlink inside a declared surface, which its walk does not follow. A heading citation that
    resolves to no present heading or declared id is a dead citation; one into
    the basis's standards resolves where `store` holds the basis.
    """
    bound = definition_surfaces(definition)
    selected = [_named(value, bound.root) for value in paths]
    for value in selected:
        if not _within(value, bound.root):
            raise StdoError(f"Checked path is outside product.source_project: {value}")
    # a named path through a symlink below the root is not followed: the report is invalid, naming it
    named_through = [value for value in selected if _through_symlink(value, bound.root)]
    # a named path is there by its names as written (`_exists`), as a declared surface is
    absent = [value for value in selected if value not in named_through and not _exists(value, bound.root)]

    def chosen(path: Path) -> bool:
        return not selected or any(_within(path, value) for value in selected)

    pages = _read_pages(bound)
    labels, not_read = pages.labels, pages.not_read
    # what the report finds invalid; `pages.invalid` stays what `_read_pages` read, so the one predicate
    # of `_withdrawable` and `_droppable` lists citers here as `record-names` does: a page read and then
    # reported, such as one with an anchor line out of its heading's place, still has its citers listed
    invalid = dict(pages.invalid)
    # each page a citation's fragment names that cannot be read, invalid whichever paths are chosen
    unreadable_cited: set[Path] = set()
    protocol_ids, held, declared = pages.protocol_ids, pages.held, pages.declared
    texts = {path: text for path, text in pages.texts.items() if chosen(path)}
    documents, place_of = pages.documents, pages.place_of
    if selected and not absent and not named_through and not texts and not any(chosen(path) for path in labels) and not bound.problems:
        # a definition whose declarations make the report invalid is reported as such
        raise StdoError("No authored surface of the Product Definition lies under the checked paths")
    basis_root, basis_reason = _basis_root(bound, store)
    heading_map = _heading_map(basis_root)
    targets = _Targets()
    member = _members(labels, basis_root, bound.root, bound, targets)
    unresolved: list[dict[str, Any]] = []
    # Each destination with a scheme or a host, listed with why it is not checked.
    unchecked: list[dict[str, Any]] = []
    # Each page's citations, whose places a mention of a gone page is not.
    cited: dict[Path, list[Citation]] = {}
    # Each page's citations whose path runs through a symlink, listed as not resolved: no mention either.
    through: dict[Path, list[Citation]] = {}
    # The citations in plain words that name a standard of the basis the store does not hold.
    wanting = 0
    # An id citation is checked only where it has the shape of an id the Product declares;
    # it resolves to an id a page of the Product or a standard of the basis declares.
    elements = pages.elements
    shapes: dict[tuple[str, str], str] = {}
    for ident in sorted(elements):
        shapes.setdefault(_id_shape(ident), ident)
    # the names record: an id it lists as withdrawn is never declared again, so a citation of it
    # resolves to nothing, and a declaration of it is reported
    record = _read_names(bound)
    withdrawn = frozenset(record.withdrawn) if record is not None and not record.problem else frozenset()
    known = (set(elements) | set(declared)) - withdrawn
    if basis_root is not None:
        for standard in sorted((basis_root / "standards").rglob("*.md")):
            known |= set(_element_ids(_read_text(standard) or ""))

    # An id is declared once in its Product's tree: each declaration after the first is
    # reported where it stands.
    doubles: dict[Path, list[tuple[int, str, str, bool, _Double]]] = {}
    trees = _Trees(bound.root)
    for ident, where in pages.declarations.items():
        firsts: dict[Path, tuple[Path, int]] = {}
        for holder, line in where:
            tree = trees(holder)
            if ident in withdrawn and tree == trees.root:
                doubles.setdefault(holder, []).append((line, "double-declaration", ident, False, _Double()))
                continue
            if tree not in firsts:
                firsts[tree] = (holder, line)
                continue
            doubles.setdefault(holder, []).append((line, "double-declaration", ident, False, _Double(*firsts[tree])))

    # The names record: what the pages held when it was written. A name it lists that the pages
    # no longer hold is reported at the record, binds a plain citation that carries it, and
    # keeps its id's shape known after the last id of that shape is removed.
    gone = _gone_names(bound, pages, targets, record, basis_root) if record is not None and not record.problem else _Gone()
    _note_gone(targets, bound.root, gone, basis_root)
    # the names of the basis the plain citations bind, which the record lists
    cited_basis: dict[str, set[str]] = {}
    if record is not None and not record.problem:
        for ident in (*record.ids, *sorted(record.withdrawn)):
            shapes.setdefault(_id_shape(ident), ident)

    anchors = _Anchors()
    domain = replace(_product_domain(bound, pages), members=_member_names(bound, basis_root))
    recorded = {Path(os.path.normpath(bound.root / page)): record.pages.get(page, ()) for page in gone.pages} if (
        record is not None and not record.problem) else {}
    moved = _Moved(pages, targets, bound.root, _shown(bound.definition, bound.root), recorded,
                   record is not None and not record.problem,
                   {path for _, path in bound.surfaces} | {page for page, _ in bound.located},
                   record.pages if record is not None and not record.problem else None)
    declared_pattern = _declared_pattern(declared)
    # what each message reads (`remedy`), set on each page as it is read
    before = Before(root=bound.root, held_apart=frozenset(held) - bound.basis_values, heading_map=heading_map,
                    repository=bound.method_repository, basis_root=basis_root, moved=moved, targets=targets,
                    definition=_word(_shown(bound.definition, bound.root)))
    breaches: list[Breach] = []
    places: dict[str, list[str]] = {}
    for path, text in texts.items():
        shown = _shown(path, bound.root)
        place = place_of[path]
        places.setdefault(place, []).append(shown)
        if place in SKIPPED_PLACES:
            continue
        read = _page.of(text)
        if path.suffix.lower() in _MARKDOWN_SUFFIXES:
            # an alias that is another heading's name leaves a citation of it two headings
            collisions = _alias_collisions(read)
            if collisions:
                invalid.setdefault(path, "; ".join(collisions))
        skip = _skip_lines(bound, path, read)
        binding_lines = None
        two_part_lines: set[int] = set()
        if place == "located-binding-place":
            fragments = {fragment for page, fragment in bound.located if page == path}
            binding_lines = None if "" in fragments else read.sections(fragments)
            two_part_lines = _two_part_lines(read, path, bound.dependencies)
        # the resolver's reading of a page whose citations the check resolves, which the scan's anchor decision reads
        # too; a record's page the scan reads itself (`_numbered_anchors`)
        resolving = "dead-citation" not in PLACE_EXEMPTIONS[place]
        if resolving:
            every, ambiguous, linked = _citations_through(bound, pages, path, basis_root, member, targets)
        found = scan_page(
                text,
                page=path,
                shown=shown,
                place=place,
                skip_lines=skip,
                anchors=anchors,
                protocol_ids=frozenset(protocol_ids),
                basis_values=bound.basis_values,
                binding_lines=binding_lines,
                held=frozenset(held),
                two_part_lines=two_part_lines,
                declared=declared_pattern,
                quoted=frozenset(_quoted_strings(documents[path])) if place == "evidence-record" else frozenset(),
                definition=path in bound.definitions,
                domain=domain,
                repository=bound.method_repository,
                root=bound.root,
                cited=(every, ambiguous) if resolving else None,
            )
        if resolving:
            citations = [citation for citation in every if citation not in linked]
            cited[path] = citations
            through[path] = [citation for citation in every if citation in linked]
            # a fragment of a cited page that cannot be read: the page makes the report invalid
            for citation in citations:
                reason = targets.unreadable(citation.target) if citation.anchors else None
                if reason is not None:
                    invalid.setdefault(citation.target, reason)
                    unreadable_cited.add(citation.target)
            for standard, names in _cited_basis(citations, targets, basis_root).items():
                cited_basis.setdefault(standard, set()).update(names)
            # each citation once: a dead citation, a link from `/` among them, or a breach of the
            # anchor it names, or listed where its fragment is a placeholder, or resolved
            found.extend(
                Breach(shown, citation.line, "dead-citation", citation.text, False, _Dead(citation), "citation")
                for citation in citations
                if citation.rooted or not targets.resolves(citation)
            )
            # a citation of the anchor a repeated heading has by its place among its namesakes, in any shape that
            # writes the anchor, its class by that shape as a numbered heading's anchor has it (`_anchor_finder`); the
            # plain form and a label write none
            found.extend(
                Breach(shown, citation.line, "numbered-anchor", citation.text, False, _Namesake(citation, False),
                       _anchor_finder(citation.shape, "citation"))
                for citation in citations
                if citation.shape and citation.anchors and not citation.rooted and targets.resolves(citation)
                and citation.anchors[0] in targets.placed.get(citation.target, {})
            )
            # a citation of the anchor the first of them has, which an insert above gives to another
            found.extend(
                Breach(shown, citation.line, "numbered-anchor", citation.text, False, _Namesake(citation, True),
                       _anchor_finder(citation.shape, "citation"))
                for citation in citations
                if citation.shape and citation.anchors and not citation.rooted and targets.resolves(citation)
                and citation.anchors[0] in targets.first.get(citation.target, {})
            )
            unresolved.extend(
                {"path": shown, "line": item["line"], "text": item["text"], "reason": item["reason"]}
                for item in ambiguous
                if item["reason"] != BASIS_WANTED and not item.get("unchecked")
            )
            unresolved.extend(
                {"path": shown, "line": citation.line, "text": citation.text, "reason": citation.listed}
                for citation in citations
                if citation.listed and not citation.rooted and targets.resolves(citation)
            )
            unchecked.extend(
                {"path": shown, "line": item["line"], "text": item["text"], "reason": item["reason"]}
                for item in ambiguous
                if item.get("unchecked")
            )
            wanting += sum(item["reason"] == BASIS_WANTED for item in ambiguous)
            if path.suffix.lower() in _MARKDOWN_SUFFIXES:
                found.extend(
                    Breach(shown, line, "dead-citation", cited, False, cause, "citation")
                    for line, cited, cause in _dead_ids(text, path, skip, elements, known, shapes, targets, withdrawn)
                )
        found.extend(Breach(shown, *item, "declaration") for item in doubles.get(path, ()))
        # each report's message, written once, while its page is read: the paragraph around a line is read
        # once for each line a message reads it at, since a long line holds many reports
        here = before.on(path, read)
        for breach in found:
            breach.message = remedy(breach, here)
        found.sort(key=lambda breach: breach.line)
        breaches.extend(found)

    names_standing: dict[str, Any] = {"path": _shown(names_path(bound.definition), bound.root)}
    if record is not None and not record.problem:
        record_shown = _shown(record.path, bound.root)
        holders: dict[str, list[str]] = {}
        for path in sorted(pages.texts):
            if path.suffix.lower() in _MARKDOWN_SUFFIXES and pages.place_of[path] not in SKIPPED_PLACES:
                for name in targets.anchors(path) or ():
                    holders.setdefault(name, []).append(_shown(path, bound.root))

        def citations_of(path: Path) -> list[Citation]:
            if path not in cited:
                every, _, linked = _citations_through(bound, pages, path, basis_root, member, targets)
                cited[path] = [citation for citation in every if citation not in linked]
                through[path] = [citation for citation in every if citation in linked]
            return cited[path]

        def spans(old: Path) -> Any:
            # where a page's citations stand, those through a symlink, listed as not resolved, among them, and
            # the labels of its citations of `old` that open with its name: a mention of `old` is none of them
            def held(path: Path) -> list[Citation]:
                return citations_of(path) + through.get(path, [])
            return lambda path: [citation.span for citation in held(path) if citation.span is not None] + (
                _label_spans(held(path), old, pages.texts[path]))

        def in_headings(old: Path) -> list[tuple[Path, Citation]]:
            # each citation of `old` in text an anchor of its page is made from, which no command rewrites
            return [(path, citation) for path in _mention_pages(bound, pages) for citation in citations_of(path)
                    if citation.target == old and moved.anchor_reading(citation)]

        def gone_page(page: str) -> _GonePage:
            # the places a hand edit rewrites for a gone page: what its message lists
            old = Path(os.path.normpath(bound.root / page))
            mentions = []
            headings: dict[tuple[Path, int, str], str] = {}
            for path, citation in in_headings(old):
                headings.setdefault((path, citation.line, moved.anchor_reading(citation)), citation.text)
            for path, mention, line in _mention_matches(bound, pages, old, spans(old)):
                # a mention in a heading's words is rewritten by hand after the heading's alias; one in an
                # `id` or `name` value, which no heading's words hold, is any other mention
                reading = _anchor_reading(path, pages.texts[path], mention.span, line)
                if reading:
                    headings.setdefault((path, line, reading), mention.text)
                else:
                    mentions.append((path, line))
            # a heading whose words, rewritten in any words with its anchor as an alias, or in the words the
            # correction may write, would take or move an address is listed apart, the collision named
            clean, colliding = [], []
            for (path, line, reading), written in sorted(headings.items()):
                read = _page.of(pages.texts[path])
                change, _ = _address_change(read, line, None, reading)
                change = change or _written_collisions(read, line, written, reading)
                place = f"{_shown(path, bound.root)}:{line}"
                if change:
                    colliding.append((place, change))
                else:
                    clean.append(place)
            return _GonePage(page, tuple(f"{_shown(path, bound.root)}:{line}" for path, line in mentions), tuple(clean),
                             tuple(colliding))

        held, ids = _held_names(bound, pages, targets)
        # the ids `record-names` would withdraw: no breach at the record, but the record is not current
        withdrawable = [] if selected else _withdrawable(bound, pages, record.ids, ids, withdrawn, store)
        # the names `record-names` would drop unasked, on the pages chosen: no breach at the record either
        droppable = _droppable(bound, pages, [
            f"{page}#{name}" for page, name in gone.names if chosen(Path(os.path.normpath(bound.root / page)))
        ] + ([] if selected else [f"{standard}#{name}" for standard, name in gone.basis]), store)
        found = [
            Breach(record_shown, record.lines.get((page, ""), 1), "dead-citation", page, False, gone_page(page),
                   "names-record")
            for page in gone.pages if chosen(Path(os.path.normpath(bound.root / page)))
        ] + [
            Breach(record_shown, record.lines.get((page, name), 1), "dead-citation", f"{page}#{name}", False,
                   _GoneName(page, name), "names-record")
            for page, name in gone.names
            if chosen(Path(os.path.normpath(bound.root / page))) and f"{page}#{name}" not in droppable
        ] + [
            Breach(record_shown, record.lines.get(("", ident), 1), "dead-citation", ident, False, _GoneId(ident),
                   "names-record")
            for ident in gone.ids if not selected and ident not in withdrawable
        ] + [
            Breach(record_shown, record.lines.get((_BASIS_KEY + standard, name), 1), "dead-citation",
                   f"{standard}#{name}", False, _GoneBasis(standard, name), "names-record")
            for standard, name in gone.basis if not selected and f"{standard}#{name}" not in droppable
        ]
        # the record's messages read each name's holders; no page of the Product places them
        at_record = replace(before, holders=holders)
        for breach in found:
            breach.message = remedy(breach, at_record)
        breaches.extend(sorted(found, key=lambda breach: breach.line))
        # current: the record lists every name the pages hold now, and no id `record-names` would withdraw
        # or name it would drop
        unrecorded = sorted(
            f"{page}#{name}" for page, names in held.items()
            if chosen(Path(os.path.normpath(bound.root / page)))
            for name in names - set(record.pages.get(page, ()))
        ) + (sorted(ids - set(record.ids) - withdrawn) if not selected else [])
        # a name of the basis a plain citation binds, where the store holds the basis
        uncited = sorted(
            f"{standard}#{name}" for standard, names in cited_basis.items()
            for name in names - set(record.basis.get(standard, ()))
        )
        names_standing.update(read=True, unrecorded=len(unrecorded) + len(uncited), gone=len(found))
        if unrecorded or uncited or withdrawable or droppable:
            names_standing["reason"] = _not_current(bound, unrecorded + uncited, bool(uncited), bool(unrecorded),
                                                    withdrawable, droppable,
                                                    {f"{standard}#{name}" for standard, name in gone.basis})
    elif record is not None and record.problem == NAMES_SYMLINK:
        names_standing.update(read=False, reason=_linked_record(bound))
    elif record is not None and record.problem in (NAMES_FOLDER, NAMES_SPECIAL):
        names_standing.update(read=False, reason=_misplaced_record(bound, record.problem))
    elif record is not None and record.unreadable:
        names_standing.update(read=False, reason=_unreadable_record(bound, record.problem))
    elif record is not None:
        names_standing.update(read=False, reason=(
            f"the names record is not one the check reads: {record.problem}; `stdo record-names --definition "
            f"{_word(_shown(bound.definition, bound.root))} --write` writes it again"
        ))
    else:
        names_standing.update(read=False, reason=(
            "no names record, so no heading renamed without an alias, page removed or id removed that a "
            "citation does not show is judged; `stdo record-names --definition "
            f"{_word(_shown(bound.definition, bound.root))} --write` writes it"
        ))

    # The two classes, by each report's finder (`_is_note`): a note never fails the check.
    notes = [breach for breach in breaches if breach.note]
    breaches = [breach for breach in breaches if not breach.note]
    totals = {kind: 0 for kind in KINDS}
    by_file: dict[str, dict[str, int]] = {}
    for breach in breaches:
        totals[breach.kind] += 1
        by_file.setdefault(breach.path, {kind: 0 for kind in KINDS})[breach.kind] += 1
    note_totals = {kind: 0 for kind in KINDS}
    for note in notes:
        note_totals[note.kind] += 1
    problems = {path for path, _ in bound.problems}
    files_checked = sum(len(value) for key, value in places.items() if key not in SKIPPED_PLACES)
    # The authored pages read: every file checked but the Product Definitions.
    definitions = {_shown(path, bound.root) for path in bound.definitions}
    pages_checked = sum(
        1 for key, value in places.items() if key not in SKIPPED_PLACES for shown in value if shown not in definitions
    )
    # A named path that does not exist, and a run that read no authored page, only the
    # definition or nothing, check nothing: the report is invalid, on a full run as on a
    # narrowed one.
    for value in absent:
        invalid.setdefault(value, NAMED_ABSENT)
    for value in named_through:
        invalid.setdefault(value, "symlink")
    # A predicate whose pages cite the method's standards in plain words, run on a store
    # that does not hold the basis or holds it failing verification, cannot resolve those
    # citations, so it judges none of them: the report is invalid. A measure keeps the note.
    if bound.adoption_recorded and store is not None and basis_root is None and wanting:
        invalid.setdefault(
            bound.definition, f"{BASIS_UNREAD}{wanting} cite them in plain words, and {basis_reason}"
        )
        problems.add(bound.definition)
    # A predicate judges renames and removals only by a names record that is current: one
    # that is absent, not one the command writes, or not current makes the report invalid.
    # A measure keeps the note.
    if names_standing.get("reason") and (bound.adoption_recorded or (record is not None and record.problem)):
        record_path = names_path(bound.definition)
        invalid.setdefault(record_path, names_standing["reason"])
        problems.add(record_path)
    if not pages_checked:
        for value in [value for value in selected if value not in absent] if selected else [bound.root]:
            invalid.setdefault(value, READ_NOTHING)
    # the invalid entries the report names: a problem of the run, or of a path read or chosen
    named_invalid = [
        {"path": _shown(path, bound.root), "reason": reason}
        for path, reason in sorted(invalid.items())
        if path in problems or path in unreadable_cited or chosen(path)
    ]
    report: dict[str, Any] = {
        "kind": REPORT_KIND,
        "definition": str(bound.definition),
        "root": str(bound.root),
        "paths": [str(value) for value in selected],
        "surfaces": [
            {"surface": label, "path": _shown(path, bound.root)}
            for label, path in bound.surfaces
        ],
        "fixtures": [_shown(path, bound.root) for path in bound.fixtures],
        "declared_ids": sorted(set(declared) | set(elements)),
        "basis": bound.basis,
        "adoption_recorded": bound.adoption_recorded,
        "standing": standing(bound.adoption_recorded),
        "basis_standards": _basis_standing(basis_root, basis_reason),
        "names_record": names_standing,
        "citations_unresolved": sorted(unresolved, key=lambda item: (item["path"], item["line"])),
        # every destination with a scheme or a host, which the check lists and does not follow
        "destinations_not_checked": unchecked,
        # the verdict: breaches alone fail it, never a note
        "valid": not breaches and not named_invalid,
        "invalid": named_invalid,
        "files_checked": files_checked,
        "files_with_breaches": len(by_file),
        "places": {key: sorted(value) for key, value in sorted(places.items())},
        "not_read": [
            {"path": _shown(path, bound.root), "reason": reason}
            for path, reason in sorted(not_read.items())
            if chosen(path)
        ],
        "totals": totals,
        "breach_count": len(breaches),
        "by_file": dict(sorted(by_file.items())),
        "breaches": [breach.as_dict() for breach in breaches],
        "note_totals": note_totals,
        "note_count": len(notes),
        "files_with_notes": len({note.path for note in notes}),
        "notes": [note.as_dict() for note in notes],
    }
    if report["standing"] == "measure":
        report["standing_reason"] = MEASURE
    return report


NOTES_SUMMARY = (
    "notes never fail the check: read each once, and where one is a real citation, write it as its "
    "message says"
)


def render_text(report: dict[str, Any]) -> str:
    """One line per breach, each invalid entry, each entry not read and each citation not
    resolved, then one line per note, each opening "note:", then the summary, the declared
    surfaces not yet written, the summary by kind of the breaches and of the notes, one line per
    destination not checked, each opening "not checked:", and the standing of a measure."""
    lines = [
        f"{item['path']}:{item['line']}: {item['kind']}: {item['text']}: {item['instead']}"
        for item in report["breaches"]
    ]
    lines += [f"invalid: {item['path']}: {item['reason']}" for item in report.get("invalid", [])]
    lines += [f"not read: {item['path']}: {item['reason']}" for item in report.get("not_read", [])]
    lines += [
        f"unresolved: {item['path']}:{item['line']}: {item['text']}: {item['reason']}"
        for item in report.get("citations_unresolved", [])
    ]
    notes = report.get("notes", [])
    lines += [
        f"note: {item['path']}:{item['line']}: {item['kind']}: {item['text']}: {item['instead']}"
        for item in notes
    ]
    # The declared surfaces not yet written, also beside the summary, where a reader of it sees them.
    unwritten = [item["path"] for item in report.get("not_read", []) if item["reason"] == NOT_YET_WRITTEN]
    checked = ", ".join(
        f"{key} {len(value)}" for key, value in report["places"].items() if key not in SKIPPED_PLACES
    )
    skipped = ", ".join(
        f"{key} {len(value)}" for key, value in report["places"].items() if key in SKIPPED_PLACES
    )
    lines.append(
        f"{report['breach_count']} breaches in {report['files_with_breaches']} of "
        f"{report['files_checked']} checked files"
        + (f"; {len(notes)} notes in {report.get('files_with_notes', 0)} files" if notes else "")
        + (f"; checked files by place: {checked}" if checked else "")
        + (f"; files not checked by place: {skipped}" if skipped else "")
        + (f"; {len(report['invalid'])} invalid" if report.get("invalid") else "")
        + (f"; {len(report['not_read'])} not read" if report.get("not_read") else "")
        + (f"; {len(report['destinations_not_checked'])} destinations not checked"
           if report.get("destinations_not_checked") else "")
    )
    if unwritten:
        lines.append(f"{NOT_YET_WRITTEN}, so not read: " + ", ".join(unwritten))
    lines.append(
        "by kind: " + ", ".join(f"{kind} {count}" for kind, count in report["totals"].items())
    )
    if notes:
        lines.append(
            "notes by kind: "
            + ", ".join(f"{kind} {count}" for kind, count in report.get("note_totals", {}).items() if count)
            + f"; {NOTES_SUMMARY}"
        )
    lines += [
        f"not checked: {item['path']}:{item['line']}: {item['text']}: {item['reason']}"
        for item in report.get("destinations_not_checked", [])
    ]
    basis = report.get("basis_standards") or {}
    if basis and not basis.get("read"):
        lines.append(f"basis: citations into the basis's standards are not resolved: {basis['reason']}")
    names = report.get("names_record") or {}
    if names.get("reason") and not any(item["path"] == names.get("path") for item in report.get("invalid", [])):
        lines.append(f"names: {names['reason']}")
    if report.get("standing") == "measure":
        lines.append(MEASURE)
    return "\n".join(lines)


# A `--cited` or `stdo retarget` target with no fragment names a file or folder where it holds a
# path separator or ends in a suffix, and otherwise an id, unless it names one from the root.
_CITED_PAGE = re.compile(r"[/\\]|\.[A-Za-z][A-Za-z0-9]*$")


def path_target(target: str, root: Path) -> bool:
    """Whether a `--cited` or `stdo retarget` target without a fragment names a file or a folder,
    not an id."""
    return bool(_CITED_PAGE.search(target)) or _exists(Path(os.path.normpath(root / target)), root)


def _cited_target(
    bound: Surfaces, pages: "_Pages", target: str, basis_root: Path | None, member: Any,
    gone: "_Gone | None" = None,
) -> tuple[Path | None, str | None, str, str]:
    """The page, anchor and shown name a `--cited` target names: `<page>#<anchor or
    heading words>`, a page alone, whose anchor is None, or a bare id; and, for a target
    that does not exist, the error to give where no citation the check reads names it, else
    "". The page is a path from the Product's root, the name or end of a path of one page on
    a declared surface, or a standard's name as the plain form gives it; a target that is
    not there is named by its path from the root. A target that does not exist, a page,
    file or folder not there or a heading, alias or id its page does not hold, is listed by
    its dead citations; one that nothing the check reads names, and an id that no page
    declares or holds, is an error (`cited_by`)."""
    gone = gone or _Gone()
    if "#" not in target and path_target(target, bound.root):
        if target.lstrip("./") in gone.pages:
            # a page the names record lists and the Product no longer reads
            return Path(os.path.normpath(bound.root / target)), None, target.lstrip("./"), ""
        page, shown, absent = _cited_page(bound, pages, target, target, basis_root, member)
        return page, None, shown, absent
    if "#" not in target:
        # an id the pages hold only where the check reads none, in code, a comment, a link or a
        # generated region, is held by no page the check reads
        token = _id_token([target])
        if target not in pages.elements and target not in pages.declared and target not in gone.ids and (
            target not in gone.withdrawn
        ) and not any(
            _id_lines(text, token, _skip_lines(bound, path, _page.of(text)))
            for path, text in pages.texts.items()
            if pages.place_of[path] not in SKIPPED_PLACES and path.suffix.lower() in _MARKDOWN_SUFFIXES
        ):
            # no id: a name at the root with no suffix that is not there, such as a file a link
            # names and that was moved or removed, is listed by the links to it
            direct = Path(os.path.normpath(bound.root / target))
            absent = f"--cited {target}: no page declares or holds {target}"
            if direct == bound.root:
                raise StdoError(absent)
            return direct, None, target, absent
        return None, target, target, ""
    path, _, fragment = target.partition("#")
    anchor = fragment if re.fullmatch(r"[\w-]+", fragment) and fragment == fragment.lower() else _anchor_slug(fragment)
    if (path.lstrip("./"), anchor) in set(gone.names) or path.lstrip("./") in gone.pages:
        # a name the names record lists that its page no longer holds
        return Path(os.path.normpath(bound.root / path)), anchor, path.lstrip("./"), ""
    page, shown, absent = _cited_page(bound, pages, target, path, basis_root, member)
    if _whole(page):
        raise StdoError(
            f"--cited {target}: {shown} is no Markdown or HTML page, so the check reads no fragment of it; "
            f"--cited {_path_word(shown)} lists its citers"
        )
    if (_basis_standard(page, basis_root), anchor) in set(gone.basis):
        # a name of the basis the names record lists and the basis no longer holds
        return page, anchor, shown, ""
    anchors = None if _through_symlink(page, bound.root) else _Targets().anchors(page)
    if not absent and _page_target(page) and anchors is not None and anchor not in anchors:
        # a heading, alias or id the page does not hold: its citers are dead citations
        absent = (
            f"--cited {target}: {anchor} names no heading, alias or id of {shown}, and no citation the check reads "
            "names it; a heading renamed without an alias leaves its citers as dead citations, which "
            "check-references and --cited list"
        )
    return page, anchor, shown, absent


def _cited_page(
    bound: Surfaces, pages: "_Pages", target: str, path: str, basis_root: Path | None, member: Any
) -> tuple[Path, str, str]:
    """The page and its shown name that the page part of a `--cited` target names, and, where
    it names nothing that is there, the error to give unless a citation the check reads names
    it, the path from the root (else "")."""
    page: Path | None = None
    shown = ""
    direct = Path(os.path.normpath(bound.root / path))
    named = sorted(
        candidate for candidate in pages.texts
        if pages.place_of[candidate] not in SKIPPED_PLACES
        and (candidate.name == path or _shown(candidate, bound.root).endswith("/" + path.lstrip("./"))
             or (not Path(path).suffix and candidate.stem == path))
    )
    standard, where, why = member(Path(path).stem, bound.definition) if "/" not in path else (None, "", None)
    if standard is not None and why is not None:
        standard = None
    if _through_symlink(direct, bound.root):
        # not followed: absent, listed by the citations of it the check reads, else an error
        return direct, _shown(direct, bound.root), (
            f"--cited {target}: {path}: {SYMLINK_NOT_FOLLOWED}, and no citation the check reads names {path} from "
            "the Product's root")
    if _exists(direct, bound.root):
        page, shown = direct, _shown(direct, bound.root)
    elif Path(path).suffix and len(named) == 1:
        page, shown = named[0], _shown(named[0], bound.root)
    elif standard is not None:
        page, shown = standard, where if where.endswith(".md") else f"{where}/{standard.name}"
    elif len(named) == 1:
        page, shown = named[0], _shown(named[0], bound.root)
    elif basis_root is not None and (basis_root / path).is_file():
        page = Path(os.path.normpath(basis_root / path))
        shown = f"the basis's {path}"
    if page is None:
        if len(named) > 1:
            raise StdoError(
                f"--cited {target}: {path} names {len(named)} pages, "
                + ", ".join(_shown(candidate, bound.root) for candidate in named)
                + "; give its path from the Product's root"
            )
        absent = (
            f"--cited {target}: {path} names no page: it is neither a path from the Product's root, "
            "a page on a declared surface nor a standard of the method, and no citation the check reads names "
            f"{path} from the Product's root"
        )
        if direct == bound.root:
            raise StdoError(absent)
        # not there: a target that moved or was removed, listed by its citations, read from the root
        return direct, _shown(direct, bound.root), absent
    return page, shown, ""


@_page.one_reading
def cited_by(
    definition: Path | str, target: str, store: Any = None, paths: Iterable[Path | str] = ()
) -> dict[str, Any]:
    """Every citation, on the Product's declared surfaces, of one heading or
    declared id (`<page>#<anchor>`) under any of its names and by the id the heading
    opens with, of one page and everything in it (`<page>`), or of one id (a bare
    token): the cost of a rename, move or removal before it, and after a rename that
    left an alias, the citers still to update. A target that does not exist is listed by
    the citations of it the check reads, each dead; one that no citation the check reads
    names is an error. `paths` narrows the listing to the citers under them, as it narrows
    the check, and not what names a target that does not exist."""
    bound = definition_surfaces(definition)
    selected = [_named(value, bound.root) for value in paths]
    for value in selected:
        if not _within(value, bound.root):
            raise StdoError(f"Checked path is outside product.source_project: {value}")
        if _through_symlink(value, bound.root):
            raise StdoError(f"--cited: {value}: {SYMLINK_NOT_FOLLOWED}")
        if not _exists(value, bound.root):
            raise StdoError(f"--cited: {NAMED_ABSENT}: {value}")
    pages = _read_pages(bound)
    basis_root, basis_reason = _basis_root(bound, store)
    targets = _Targets()
    member = _members(pages.labels, basis_root, bound.root, bound, targets)
    record = _read_names(bound)
    gone = (
        _gone_names(bound, pages, _Targets(), record, basis_root) if record is not None and not record.problem else _Gone()
    )
    page, anchor, shown_target, absent = _cited_target(bound, pages, target, basis_root, member, gone)
    # a name the record lists that is gone, or a heading its page does not hold: cited by the name
    # it writes
    gone_name = page is not None and anchor is not None and (
        (_shown(page, bound.root), anchor) in set(gone.names) or _shown(page, bound.root) in gone.pages
        or (_basis_standard(page, basis_root), anchor) in set(gone.basis) or bool(absent)
    )
    # where the cited page's names collide or an alias line is misplaced, the listing is
    # incomplete: it says so, and the command exits 2
    read = _page.read(page) if page is not None and page.suffix.lower() in _MARKDOWN_SUFFIXES and not _through_symlink(
        page, bound.root) else None
    collisions = _alias_collisions(read) if isinstance(read, _page.Page) else []
    names: frozenset[str] = frozenset({anchor}) if anchor is not None else frozenset()
    idents: set[str] = set()
    shown_anchor: str | None = None
    if gone_name:
        # a name the record lists and its page no longer holds is cited under that name alone
        names = frozenset({anchor})
    elif page is not None and anchor is not None:
        # a heading is cited under any of its names: its anchor and each alias written at
        # it, and by the id it opens with
        asked = anchor
        linked = _through_symlink(page, bound.root)
        anchor, names = (anchor, frozenset({anchor})) if linked else _Targets().names(page, anchor)
        read = _page.read(page) if _markdown(page) and not linked else None
        headings = read.headings if isinstance(read, _page.Page) else ()
        titles = {found.line: found.title for found in headings}
        for number, heading in ((found.line, found.anchor) for found in headings):
            opens = _ID_HEADING.match(titles.get(number, "")) if heading == anchor else None
            if opens:
                idents.add(opens[1])
            if heading == anchor and asked != anchor and len(_namesakes(page, _anchor_slug(titles.get(number, "")))) > 1:
                # the heading's anchor is a place among same-word headings, which the check
                # never offers: the listing names it by the alias asked
                shown_anchor = asked
    elif page is not None:
        # a page is cited by a link to it or into it, and by each id it declares
        idents = {ident for ident, (holder, _) in pages.elements.items() if holder == page}
    else:
        idents = {anchor}
    token = _id_token(idents) if idents else None
    found: list[dict[str, Any]] = []
    _note_gone(targets, bound.root, gone, basis_root)

    def cites(citation: Citation) -> bool:
        # a citation is listed under the one heading it binds, or, where its words name
        # several headings, under each of them; a gone name, by the name it writes
        return citation.target == page and (
            anchor is None
            or (gone_name and citation.anchors[:1] == (anchor,))
            or bool(names & ({targets.bound(citation)} | set(targets.ambiguous(citation))))
        )

    # whether a citation the check reads names a target that does not exist, under the paths
    # given or not
    named = False
    for path, text in sorted(pages.texts.items()):
        if pages.place_of[path] in SKIPPED_PLACES:
            continue
        if selected and not any(_within(path, value) for value in selected):
            if absent and not named and page is not None:
                named = any(cites(citation) for citation in _citations(bound, pages, path, basis_root, member, targets)[0])
            continue
        shown = _shown(path, bound.root)
        listed: list[dict[str, Any]] = []
        if page is not None:
            citations, _ = _citations(bound, pages, path, basis_root, member, targets)
            listed.extend(
                {"path": shown, "line": citation.line, "form": citation.form, "text": citation.text}
                for citation in citations if cites(citation)
            )
            named = named or bool(listed)
        if token is not None and path.suffix.lower() in _MARKDOWN_SUFFIXES:
            seen = {item["line"] for item in listed}
            # an id is cited where the check reads it as one: in a Markdown page's prose, never
            # in code, a comment, a link or a generated region; a line that declares it is not a
            # citation of it, by the check's own reading
            declaring = {number for number, ident, _ in _declarations(text) if ident in idents}
            read = _page.of(text)
            listed.extend(
                {"path": shown, "line": number, "form": "id", "text": read.line(number).strip()}
                for number in _id_lines(text, token, _skip_lines(bound, path, read))
                if number not in seen and number not in declaring
            )
        found.extend(sorted(listed, key=lambda item: item["line"]))
    if absent and not named:
        # a target that does not exist and that nothing the check reads names: an error, never an
        # empty list
        raise StdoError(absent)
    return {
        "kind": CITATIONS_KIND,
        "definition": str(bound.definition),
        "cited": target,
        "paths": [_shown(value, bound.root) for value in selected],
        "target": shown_target if page is None or anchor is None else f"{shown_target}#{shown_anchor or anchor}",
        "page": None if page is None else _shown(page, bound.root),
        "anchor": anchor,
        "basis_standards": _basis_standing(basis_root, basis_reason),
        "invalid": [{"path": _shown(page, bound.root), "reason": "; ".join(collisions)}] if collisions else [],
        "count": len(found),
        "citations": found,
    }


def render_citations(listing: dict[str, Any]) -> str:
    """One line per citation, then whether the basis was read, then whether the cited page
    is invalid, then the count."""
    lines = [f"{item['path']}:{item['line']}: {item['form']}: {item['text']}" for item in listing["citations"]]
    basis = listing.get("basis_standards") or {}
    if basis and not basis.get("read"):
        lines.append(f"basis: citations into the basis's standards are not resolved: {basis['reason']}")
    lines += [f"invalid: {item['path']}: {item['reason']}" for item in listing.get("invalid", [])]
    lines.append(
        f"{listing['count']} citations of {listing.get('target', listing['cited'])}"
        + (f" under {', '.join(listing['paths'])}" if listing.get("paths") else "")
        + ("; the listing is incomplete while the page is invalid" if listing.get("invalid") else "")
    )
    return "\n".join(lines)


def exit_status(report: dict[str, Any]) -> int:
    """2 where the report is invalid; 0 where the pages keep the rule or the report
    is a measure; else 1. Notes never change it: only breaches fail the check, and `valid`
    counts breaches alone."""
    if report.get("invalid"):
        return 2
    return 0 if report["valid"] or report.get("standing") == "measure" else 1

# 3.3.0-rc.13: scope of the reference tooling

This record states what the four reference operations of the private cut rc.13 do with each link
destination the code distinguishes. It is derived from the branches of the tool source at
`7b2207d59` on `release-prep/stdo-3.3`, then confirmed by running the installed cut. It holds facts
only. It changes no shipped file, code, test or other record.

- Source read: `specification_methodology/v2/src/stdo_toolchain/` `reference_binding.py` (rb),
  `retarget.py` (rt), `commonmark.py` (cm), and `tests/test_reference_binding.py`.
- Rule text read: `v3/build_tenants/common/standards/SPEC_METHOD.md`, Citing and checking, and
  `PRODUCT_DEFINITION.md`, Reference check.
- Scratch: `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.13-work/scope/`. Below,
  `rc.13` and `rc.13-work` name folders of
  `/Users/jim/src/apps/specification_methodology-3.3-candidates/`.
- **run** means the operation ran on the installed cut, through
  `rc.13-work/scope/stdo`, on a fresh copy of `rc.13/home/r1/product`, which checks at 0 breaches
  (probe `p00`). That wrapper is `rc.13/bin/stdo-private` with `HOME` and `TMPDIR` moved into
  `rc.13-work/scope/`: the same `install-1` manager and the same `store1`. Each probe is a function of
  `rc.13-work/scope/probes.sh`, and its commands and outputs are in `rc.13-work/scope/out/<probe>.txt`.
  After the runs, `find store1 -newer` the marker printed nothing (`out/store-check.txt`).
- **read** means taken from the code alone, or from a named test class of the manager's suite. The
  test ran on the source, not on the installed cut.

## 1. The model

A destination's parts, as the code reads them:

| Part | How the check reads it | How `retarget` treats it |
|---|---|---|
| path | percent-decoded (`unquote`), joined to the citing page's folder, `normpath`; a bare path or a definition field also from the root | replaced by the new place's path, in the old style (`./`, `%20`, angle brackets) |
| query | no part of the path (`urlparse`) | kept as written |
| fragment | percent-decoded; read only on a page target, and only where it does not open `/` | kept as written; replaced only where the heading's anchor changed |
| title | not read | outside the rewritten span, so kept |
| enclosing form | the parser's decoded destination, angle brackets removed | angle brackets kept; added where the new path needs them |
| escapes, entities | decoded by the parser (cm `parse`, `decoded`) | kept: `_parts` splits the text as written (rt `_cut`) |

Target kinds, as the code tells them apart:

| Kind | Test in the code |
|---|---|
| page: `.md`, `.markdown`, `.html`, `.htm` | rb `_PAGE_TARGETS`, suffix compared in lower case (`_whole`) |
| Markdown page whose anchors are read | rb `_Targets.anchors`: suffix exactly `.md` or `.markdown`; any other page suffix is read as HTML |
| whole target: any other file, a folder, a name without a suffix | rb `_whole`; resolves where `Path.exists()` |
| basis member | rb `_members`, the plain form only |
| id | rb `_dead_ids`, `_declarations` |
| external URL, other scheme, `//host` | rb `_link_citation`: `urlparse` scheme or netloc |
| `--cited` or `retarget` target without `#` | rb `path_target`: a path where it holds `/` or `\`, ends in a suffix, or exists from the root; otherwise an id |

Forms, and the code that reads each:

| Form | Read by |
|---|---|
| inline link, image | cm `_Reader._link`, `_inline`; rb `_page_citations` |
| reference definition; full, collapsed and shortcut uses | cm `_Reader._reference`; a use cites through its definition |
| HTML `href` of any element; `src` of an `img` element | cm `_html_places` (inline HTML and HTML blocks); in an `.html` page, cm `html_page` |
| CommonMark autolink | cm `_Reader._atom`: span only; it carries a scheme |
| page path in angle brackets outside a link | rb `_AUTOLINK`, `.md` and `.html` only |
| text written as an inline link that CommonMark reads as none | rb `_WRITTEN_AS_LINK`, `_BROKEN_PAGE` |
| bare path in prose | rb `_BARE_PATH` |
| plain form `MEMBER, Heading` | rb `_MEMBER_CITATION`, `_CODE_MEMBER_CITATION`, `_LOWER_MEMBER_CITATION`, `_SMALL_MEMBER_CITATION` |
| id form; lettered label | rb `_dead_ids`; rb `_lettered` |
| Product Definition field | rb `_page_citations` JSON branch: `_locator_field`, `_located_page`, `_FRAGMENT_REFERENCE`, basis fields |
| path in a code span or code block; a citation in a code file | not read (rb `_visible` blanks code; `_page_citations` reads `.md`, `.markdown`, `.html` and the definition only) |

Places are the citing page's place (rb `_place`, `PLACE_EXEMPTIONS`, `SKIPPED_PLACES`), its
generated regions (rb `_skip_lines`), and, within a Markdown page, the CommonMark container. Every
container behaves alike. These include top level, a blockquote, a list item, a nested list, a table
row (a paragraph in CommonMark), a heading, the place after a thematic break or an HTML block, and
emphasis (read: `LinkFormsByPlace`; run `p06` for a definition in a blockquote and a list item).

## 2. The table

Each row is one branch of the code. Collapsed into one row where the code treats them identically:

- an inline link, an image, an angle-bracketed destination, a titled destination and a reference
  definition in any container ("Markdown link");
- `.md`, `.markdown`, `.html` and `.htm` targets ("page"), except where the row says otherwise.

The `retarget` column states what happens to the citation when its target moves and
`stdo retarget <old> <new>` runs.

| # | Form → target | `check-references` | `--cited` | `retarget` | `record-names` | Decided by |
|---|---|---|---|---|---|---|
| 1 | Markdown link → page, no fragment | resolves where the file exists, else breach (run `p06`, `p08`, `p11`) | listed under the page (run `p13`) | path rewritten; query, title, angle brackets, escapes, entities kept; a label that opens with the old name relabelled (run `p17`; read `RetargetChangesOnlyThePath`) | `.md`, `.markdown`: names recorded; `.html`, `.htm`: not (run `p11`, `p13`) | rb `_link_citation`, `_Targets.resolves`; rt `_destination`, `_verify`, rb `_relabel`; rb `_held_names` |
| 2 | Markdown link → page, fragment not opening `/` | resolves against heading anchors, aliases, `id` and `a name`, labels; `.html`, `.htm` against `id` and `a name`; else breach (run `p05`, `p06`, `p13`) | listed under the heading's names (run `p06`, `p12`); a name the page lacks: exit 2 (read `CitedTargets`) | page move keeps the fragment; heading move replaces it only where the anchor changed (run `p18`, `p20`; read `RetargetChangesOnlyThePath`) | anchors recorded for `.md`, `.markdown` (run `p03`) | rb `_link_citation`, `_Targets.anchors`, `_cited_target`; rt `_destination` |
| 3 | Markdown link → page, fragment opening `/`, also same-page `#/x` | fragment not read; resolves where the page exists (run `p05`) | `<page>#/x` read as the anchor of the words after `/`, exit 2 unless held; `<page>` lists the link (run `p23`) | page move: fragment kept, it binds no anchor (run `p23`) | n/a | rb `_link_citation` (`anchored`), `_cited_target`; rt `_cited_anchor` |
| 4 | Markdown link → other file, folder (with or without `/`), name without a suffix below the root | resolves where it exists; fragment not read; query no part of the path (run `p05`, `p06`, `p10`; read `DeadLinksToAnyFile`) | links to it listed; a folder's listing holds links to the folder only; `<path>#x`: exit 2 (run `p14`) | path rewritten, query and fragment kept (run `p15`; read `RetargetMovesLinksToAnyFile`); folder move: links into the folder untouched and not listed, exit 0 (run `p21`) | not recorded (run `p11`, `p14`) | rb `_whole`, `_Targets.anchors`, `cited_by`; rt `_page`, `_plan` |
| 5 | Markdown link → file or folder at the root, no suffix | as row 4; the message names `retarget … ROADMAP <new page>`, without `./` (run `p15`) | listed while it exists; once gone, read as an id, each line holding the word listed as form `id`; `./ROADMAP` once gone: exit 2 (run `p14`) | the command the message names: exit 2, "an id is never renamed"; with `./ROADMAP`: rewritten (run `p15`) | not recorded (run `p14`) | rb `path_target`, `_cited_target`; rt `_move` |
| 6 | Markdown link → file outside the Product root | resolves where it exists on this file system; gone: breach, message names `retarget` with an absolute path (run `p13`) | no root check in `_cited_page` (read) | the command the message names: exit 2, "no path from the Product's root" (run `p13`) | not recorded (run `p13`) | rb `_link_citation`, `_dead_reason`; rt `_page` |
| 7 | Markdown link → page whose suffix is upper case (`NOTES.MD`) | a page by `_whole`; its fragment read against HTML `id`s only, so a present heading is a breach (run `p13`) | `NOTES.MD#intro`: 0 citations, exit 0; `NOTES.MD`: listed (run `p13`) | path as row 1 (read) | page listed with no names (run `p13`) | rb `_whole`, `_Targets.anchors`, `_Targets.names`, `_cited_target` |
| 8 | Markdown link → existing file in other letter case | resolves on this case-insensitive file system (run `p13`) | read | read | n/a | `Path.exists()` |
| 9 | Markdown link → path from `/` | not read, nothing listed (run `p02`) | not listed (run `p22`) | not rewritten, not listed as a mention, "nothing to rewrite", exit 0; after a page move it is dead and the check exits 0 (run `p21`, `p21b`) | the target page's names recorded; a page move's `retarget` drops the page from the record (run `p21b`) | rb `_link_citation`; rt `_mentions`, `_plan` |
| 10 | Markdown link or autolink → scheme or `//host`: `https:`, `mailto:`, `file:`, `notes:2024.md` | not read (run `p01`) | not listed (run `p23`) | untouched, not listed as a mention (run `p23`) | n/a | rb `_link_citation`; cm `_Reader._atom`; rt `_mentions` |
| 11 | Markdown link → empty path and fragment: `()`, `(#)`, `(?q=1)`, `(<>)` | not read (run `p04`) | n/a | n/a | n/a | rb `_link_citation` |
| 12 | Markdown link whose decoded destination holds `{…}`, `<…>`, `replace-with`, `replace_with` or `replace-me` anywhere, path or fragment not empty | listed as "unresolved: … a template's placeholder", exit 0, whether the target exists or not. This includes a dead path with `{team}` in its query and a dead or live anchor holding `replace-with` (run `p03`) | not listed, also for a live link (run `p03`) | not rewritten; listed as a mention, exit 1 (run `p03`) | the target page's names recorded as usual; a page move's `retarget` drops the page from the record while the mention names it (run `p03`) | rb `_PLACEHOLDER`, `_link_citation`, `_placeholder_link` |
| 13 | HTML `href` or `img src` holding that pattern; a Markdown link holding it with an empty path and fragment (`?{x}`) | not read, nothing listed (run `p03`) | not listed (run `p22`) | listed as a mention where its text holds the old page's name, exit 1 (run `p23`) | n/a | rb `_link_citation`; `_placeholder_link` is not called for hrefs |
| 14 | Reference use: full, collapsed, shortcut | no citation of its own; the definition is the citation, at its line, in a blockquote or list item too (run `p06`) | one listing, at the definition's line (run `p06`) | the definition's destination rewritten (run `p20`; read `RetargetChangesOnlyThePath`) | as the target | rb `_page_citations` (`form == "reference"`) |
| 15 | HTML `href` of any element, `img src`, in a Markdown page or an `.html` page → targets of rows 1–4 | as rows 1–4; `<link href>` is read (run `p10`, `p11`; read `DeadLinksToAnyFile`) | listed (read `DeadLinksToAnyFile`) | rewritten, entities kept (run `p20`); a new path with a space, `(`, `)`, `<`, `>`: not changed, exit 1 (run `p17`) | as the target | cm `_html_places`; rt `_destination` (`_UNWRITABLE`) |
| 16 | Other HTML destinations: `src` of `video`, `audio`, `iframe`; `srcset`; `object data` | not read (run `p10`) | not listed (run `p22`) | listed as a mention, exit 1 (run `p22`) | n/a | cm `_html_places` |
| 17 | Text written as an inline link that CommonMark reads as none, suffix `.md`, `.markdown`, `.html` | breach; the advice is to write angle brackets (run `p07`) | listed (read `test_text_written_as_a_link_is_listed_and_moved_with_its_page`) | rewritten in angle brackets (read, same test) | as the target | rb `_WRITTEN_AS_LINK`, `_BROKEN_PAGE` |
| 18 | The same with another suffix (`[b](my data.json)`); an escaped link `\[d](x.md)` | not read as a link; an escaped link's path is read by rows 19 and 21 (run `p07`) | not listed (run `p23`) | listed as a mention, exit 1 (run `p23`) | n/a | rb `_BROKEN_PAGE` |
| 19 | Page path in angle brackets outside a link, `.md` or `.html` | as rows 1–2 (run `p08`) | listed (read `LinkFormsByPlace`) | rewritten (read `LinkFormsByPlace`) | as the target | rb `_AUTOLINK` |
| 20 | The same with `.json`, `.markdown`, `.htm` or another suffix | not read (run `p08`) | not listed (run `p22`) | listed as a mention, exit 1 (run `p22`) | n/a | rb `_AUTOLINK` |
| 21 | Bare path in prose naming a page the Product reads, from the citing folder or the root | as rows 1–2 (run `p09`) | listed as form `path` (read `LinkFormsByPlace`) | rewritten; a new path with a space: not changed (run `p17`) | as the target | rb `_BARE_PATH`; rt `_destination` |
| 22 | Bare path naming a page the names record lists as gone | breach (run `p09`) | listed as form `path` (run `p23b`) | rewritten (run `p23b`) | the gone page kept in the record and reported at its line (run `p09`) | rb `_note_gone`, `_BARE_PATH` |
| 23 | Bare path naming no page read or recorded, or a file that is no page | not read (run `p09`) | not listed (run `p22`) | listed as a mention, exit 1 (run `p22`) | n/a | rb `_BARE_PATH` |
| 24 | Plain form `MEMBER, Heading` (member in backticks too) | resolved against the basis's standard; breach where no name binds (read) | listed under the heading it binds (read) | member name rewritten only to a capitals-named page in the same folder; else not changed (read) | the basis names it binds, under `basis` (read) | rb `_page_citations`, `_plain_run`; rt `_plan` |
| 25 | Plain form with the heading's words in small letters, or the member not in capitals | breach giving both as written (read) | read | read | n/a | rb `_LOWER_MEMBER_CITATION`, `_SMALL_MEMBER_CITATION` |
| 26 | Id form | breach where its shape is a declared id's and nothing declares it (read) | each line holding the token (run `p14`) | `retarget <id>` rewrites links to the heading the id opens (read `Retarget`) | ids recorded (read) | rb `_dead_ids`, `cited_by`; rt `_move` |
| 27 | Lettered label | breach where its section writes no such label (read `LetteredLabels`) | n/a | skipped (read) | not recorded (read) | rb `_lettered`; rt `_plan`; rb `_held_names` |
| 28 | Any form in a code span, fenced or indented code, an HTML comment, or the text of an HTML block | not read (run `p09`, `p17`; read `LinkFormsByPlace`) | not listed (read `LinkFormsByPlace`) | listed as a mention "not changed", exit 1 (run `p17`) | n/a | rb `_visible`; rt `_mentions` |
| 29 | Citing page `.htm`, `.txt`, code file, YAML, a JSON file other than a Product Definition | not read for citations (run `p11`) | not listed (run `p22`) | listed as a mention, exit 1 (run `p22`) | n/a | rb `_page_citations` (suffix) |
| 30 | Definition locator field → page, no fragment, inside the root | resolves where it exists; missing in a surface field and not in the names record: "declared, not yet written", not read; missing otherwise: breach (run `p19`; read `DefinitionGaps`) | listed (read `test_cited_lists_the_fields_that_locate_a_page`) | rewritten; a declared page moves with its fields (read `Retarget`) | n/a | rb `_located_page`, `_surface_field`, `definition_surfaces` |
| 31 | Definition locator field → another file, a folder, or a value with a fragment (`./x.htm#a`) | not read; a surface field naming a missing folder: "declared, not yet written" (run `p19`) | not listed (run `p22`) | not rewritten; a surface folder moved: the field listed as a mention, exit 1; after it the field is "declared, not yet written" and the names record reports the folder's pages gone (run `p22`) | n/a | rb `_located_page` |
| 32 | Any definition string `x.md#a` or `x.html#a` | as row 2 (read `RetargetChangesOnlyThePath`) | listed (read) | rewritten, `./` and percent-encoding kept (read `RetargetChangesOnlyThePath`) | n/a | rb `_FRAGMENT_REFERENCE` |
| 33 | Entrypoint `uri`, an override's clauses (against the basis) | resolved where the store holds the basis, skipped otherwise (read `test_a_basis_uri_without_a_fragment_cites_its_file`) | read | skipped: the target is in the basis (read) | n/a | rb `_page_citations` (`in_basis`); rt `_plan` |
| 34 | Any form in a release record, an evidence record, a superseded record | dead citation not reported (run `p12`) | listed (run `p12`) | kept, not rewritten; exit 0 when only kept items are listed (run `p12`) | the page's names not recorded (run `p12`) | rb `PLACE_EXEMPTIONS`; rt `_citing_pages`, `exit_status` |
| 35 | Any form in a generated region; in a generated record, third-party text, a check fixture, a record root, a version-control store, or a file on no declared surface | not read (run `p12` for a region; read for the others) | not listed (run `p22` for a region) | not rewritten, not listed (run `p22` for a region) | not recorded (read) | rb `_skip_lines`, `_place`, `_walk`; rt `_mentions` |

Size: 35 rows, 140 cells. 83 cells are run, 33 are read, 19 are n/a, and 5 are "as the target"
(row 1 or 2 decides them). Every cell whose outcome is a skip, an early return or a fallthrough
(not read, not listed, untouched, a mention, not recorded) is run. There are three exceptions:

- the `--cited` cell of row 6;
- the `record-names` cell of row 35;
- rows 24–27, 32 and 33: the plain form, the id and label forms, the fragment field and the basis
  fields. These rows are read whole.

Other edits `retarget` makes besides the destination:

| Edit | When | Evidence |
|---|---|---|
| a link's label | it opens with the old page's stem before a comma, or is its file name (rb `_relabel`) | run `p17` |
| a plain citation's member name | the new page is a capitals-named page in the same folder (rt `_plan`) | read |
| links in each page citations moved to, in another folder: each dead link that resolves from the old page's folder | every page move and section move (rt `_own_links`) | run `p18`; read `test_a_moved_pages_own_link_keeps_its_query` |
| the names record | drops each name the new place now holds, and the old page; the old page also where a mention, or a link the check does not read, still names it, since a drop is refused only for citers the check reads (rt `_plan`, `retarget`; rb `record_names`, `_citers_outside_records`) | run `p03`, `p18`, `p20`, `p21b`, `p22` |

## 3. Out of scope, stated

Each case below is an explicit or apparent reference that the check does not read, or that `retarget`
does not rewrite.

| Case | Reason in the code | Rule sentence |
|---|---|---|
| link with a path from `/` (row 9) | rb `_link_citation` returns None | "The check resolves these citation forms and no other: a relative Markdown link …" (PRODUCT_DEFINITION, How a citation resolves). No sentence says it is not listed |
| external URL, `mailto:`, `file:`, any scheme, `//host`, CommonMark autolink (row 10) | scheme or netloc: None | the same "relative"; OPEN_FOR_OWNER, Not built: "External URLs and `mailto:` links: not followed" |
| empty path and fragment (row 11) | None | no rule sentence says so |
| placeholder pattern in a Markdown link (row 12) | `_PLACEHOLDER` anywhere in the destination | "A path or fragment that is a template's placeholder is listed as not resolved, with that reason." The code also reads the query, and the pattern inside words (Findings) |
| placeholder in an `href` or `src`, or with an empty path and fragment (row 13) | `_placeholder_link` is called only for Markdown links | no rule sentence says so; the sentence above says it is listed |
| fragment of a file that is no page | rb `_whole` | "A link to a file that is no Markdown or HTML page, or to a folder, resolves where it exists, and its fragment is not checked" |
| fragment opening `/` on a page (row 3) | `anchored` is false | no rule sentence says so; the rule resolves a page's fragment against its headings |
| text written as a link, suffix other than `.md`, `.markdown`, `.html` (row 18) | rb `_BROKEN_PAGE` | no rule sentence names the form at all; OPEN_FOR_OWNER: "text CommonMark reads as no link" left as it was |
| page path in angle brackets with a suffix other than `.md`, `.html` (row 20) | rb `_AUTOLINK` | no rule sentence names the form at all |
| bare path naming no read or recorded page, or no page (row 23) | rb `_BARE_PATH` | "a path that names no page, nor one the names record lists, being no citation" |
| HTML destinations other than `href` and `img src` (row 16) | cm `_html_places` | "… as an HTML anchor's `href` or as an HTML image's `src` …" and "no other" |
| citing page `.htm` (row 29) | rb `_page_citations` reads `.html` only | no rule sentence says so; OPEN_FOR_OWNER says `.htm` is an HTML page, as a target |
| citing `.txt`, YAML, a non-definition JSON file (row 29) | suffix | for JSON: "a string in a JSON file other than a Product Definition are code or data"; for text and YAML no rule sentence says so |
| citation in a code file; in code or an HTML comment (rows 28, 29) | rb `_visible`; suffix | "a citation written whole inside code, a comment in a code file … cite nothing the check resolves and are not listed by `--cited`" |
| release, evidence and superseded records (row 34) | rb `PLACE_EXEMPTIONS` | "One that resolves to nothing is a dead citation, except in a release's record, an evidence record and a superseded record" |
| generated regions and records, third-party text, fixtures, record roots, version-control stores, files off the surfaces (row 35) | rb `_skip_lines`, `_place`, `_walk` | What the check reads, its list |
| definition locator field naming a file that is no page, a folder, or a page with a fragment other than `.md#`/`.html#` (row 31) | rb `_located_page`, `_FRAGMENT_REFERENCE` | no rule sentence says so; the rule lists "an authority … the bounded context's definition" without a suffix. A surface not yet written: "A surface or located page not yet written … are not read" |
| basis fields when the store lacks the basis (row 33) | `basis_root is None` | "It reads the basis's standards where the store holds the basis and says when it does not" |
| existence judged on the local file system: letter case, untracked files, outside the root (rows 6, 8) | `Path.exists()` | no rule sentence says so; OPEN_FOR_OWNER, This cut's choices, names letter case |
| reference use with no definition (`[x][nope]`) | CommonMark text | no rule sentence says so |
| `retarget` of a folder leaves links into it (row 4) | rt `_plan`: `citation.target != move.old` | OPEN_FOR_OWNER: "Moving a folder moves the links to the folder"; no rule sentence says so |
| `retarget` new path an `href` or bare path cannot carry; a query or fragment holding `<` or a line end with a new path that needs brackets (rows 15, 21) | rt `_UNWRITABLE`, `_UNBRACKETED` | no rule sentence names them; they are listed as not changed |
| `retarget` of links from `/` and with a scheme (rows 9, 10) | rt `_plan` reads only citations; rt `_mentions` resolves the mention against the folder and the root | no rule sentence says so |
| `--cited` of a whole target once it is gone (row 5) | rb `_cited_page` error | "A page it cannot find … errors, exit 2, … unless the names record lists them"; the record lists Markdown pages only |
| `retarget` drops the old page from the names record while a mention, or a link the check does not read, still names it (rows 9, 12) | rt `_plan` adds the old page to the drops; rb `record_names` refuses a drop only for citers the check reads (`_citers_outside_records`) | "It drops from the names record each name the new place now holds, and the old page"; no sentence covers a page that only mentions or unread links still name |

## 4. The two invariants

**(a) Every explicit local destination the parser yields is resolved or reported, never skipped in
silence.**

- Held by:
  - cm `_Reader._link`, `_reference`, `_atom` and `_Placer`, with cm `_html_places`. Each records where
    the parser read a destination and raises `StdoError` where the page does not hold it there.
  - rb `_read_pages` turns that error into an invalid page, so the check exits 2 and `retarget`
    refuses.
  - rb `_page_citations` turns every link, definition and `href` the parser yields into a citation, or
    into an unresolved item for a placeholder in a Markdown link.
- Tests: `PlacesTheParserReads`, `LinkFormsByPlace`, `DeadLinksToAnyFile`.
- Paths that escape it, each run on the cut:
  - path from `/` (`p02`, `p21`, `p21b`);
  - empty path and fragment (`p04`);
  - fragment opening `/` on a page (`p05`);
  - placeholder pattern in a Markdown link: reported only as unresolved, exit 0 (`p03`);
  - placeholder in an `href`, an `img src` or with an empty path: nothing reported (`p03`);
  - an `.htm` citing page, which the parser never reads (`p11`);
  - a scheme or `//host` (`p01`), by design.
- An upper-case `.MD` target is read as HTML (`p13`). That gives a false breach, not a silent pass.

**(b) A rewrite changes only the part it was asked to change.**

- Held by:
  - rt `_destination`: `_parts` and `_cut` split the destination as written; only the path is replaced,
    and the fragment only where the anchor changed.
  - rt `_verify`: reads the rewrite back. The query, the fragment and the landing page must match, or
    the command stops before it writes.
  - rt `_apply`: writes only the planned spans; refuses overlapping edits and files changed since they
    were read.
- Tests: `RetargetChangesOnlyThePath`, `RetargetMovesLinksToAnyFile`, `Retarget`.
- On the installed cut, `_verify` fired and refused (`p16`, `p16b`): a new page named `what?.md` would
  have read as path `what` and query `.md`. The README of this cut states that no test makes it fire.
- Paths that escape it:
  - rt `_own_links` rewrites every dead link in a receiving page that resolves from the old page's
    folder. This includes links that were in that page before the move (`p18`, Findings).
  - rb `_relabel` changes a label. Rule sentence: "It rewrites a link's label that opens with the old
    page's name before a comma or is its file name" (`p17`).
  - the plain form's member-name edit in rt `_plan` does not pass through `_verify` (read).
  - the names record is rewritten by `record_names(..., drop=...)`. Rule sentence: "It drops from the
    names record each name the new place now holds, and the old page". It drops the old page also
    where a mention or a link from `/` still names it (`p03`, `p21b`), which removes the record's
    report of the gone page (Findings 1 and 4).

## 5. Findings

Each finding gives the cell, the fact and a minimal reproduction. Probe outputs are in
`rc.13-work/scope/out/`.

1. **A placeholder pattern inside a real destination** (row 12; rb `_link_citation`, `_PLACEHOLDER`).
   The template's marker is intended: `DefinitionGaps.test_a_placeholder_is_listed_as_not_read`
   uses `#replace-with-term` as one. The fact here is the pattern's reach. It is searched over the
   whole decoded destination, the query included, and it matches `replace-with` inside a longer
   word run, such as a heading's anchor.
   - Reproduction (`p03`): `water.md` holds `## Search and replace with regular expressions`, and a
     requirements page holds:
     - `[d](water.md#search-and-replace-with-regex)`, a dead anchor;
     - `[b](gone.md?team={team})`, a dead page;
     - `[h](water.md#search-and-replace-with-regular-expressions)`, live.
   - `check-references` exits 0 with 0 breaches. It lists each as "unresolved: … a template's
     placeholder". `--cited …water.md#search-and-replace-with-regular-expressions` lists 0 citations.
   - After `mv water.md ponds.md`, `retarget water.md ponds.md --write` leaves `[h]` unchanged, lists it
     as a mention and exits 1. It also prints "names record: dropped specification/requirements/water.md".
     `record-names --write` follows, and the check exits 0 with `[h]` dead.
   - Rule: "A path or fragment that is a template's placeholder is listed as not resolved". A query is
     neither, and a real heading's anchor is no placeholder.
2. **Fragment opening `/` on a Markdown or HTML page** (row 3; rb `_link_citation`, `anchored`).
   - Reproduction (`p05`): `[a](water.md#/nothing)`, `[b](#/nope)` and `[c](report.html#/nope)`, where
     both pages exist: 0 breaches, exit 0, nothing listed.
   - Rule: a page's fragment resolves "against the page's present headings …". Only a file that is no
     Markdown or HTML page has its fragment unchecked.
3. **`retarget` rewrites a dead link it was not asked to move** (rt `_own_links`).
   - Reproduction (`p18`):
     - `a/x.md` holds `## Tide windows`, with `[the notes](notes.txt)`; `a/notes.txt` and
       `a/glossary.md` exist.
     - `b/y.md` holds `[the glossary](glossary.md)`, which is dead: there is no `b/glossary.md`.
     - `c.md` links `a/x.md#tide-windows`.
   - The check reports the glossary link. The section is moved into `b/y.md`, and `record-names --write`
     runs. The check's message for `c.md` names `stdo retarget --definition stdo_default.json
     specification/requirements/a/x.md --write`.
   - Run as written, that command rewrites `b/y.md`'s glossary link to `../a/glossary.md`, along with
     the moved section's `notes.txt` and `c.md`'s link. After `record-names --write`, the check exits 0.
   - Rule: "It rewrites … the moved page's own relative links". The glossary link was neither the moved
     page's nor the moved section's.
4. **Link with a path from `/`** (row 9; rb `_link_citation`).
   - Reproduction (`p02`): `[a](/specification/requirements/gone.md)`, `![b](/gone.png)`,
     `<a href="/gone.html">` and a definition `[d]: /specification/requirements/gone-too.md`: 0
     breaches, 0 unresolved, exit 0.
   - `p21b`: the only citer of `water.md` is `[the pond](/specification/requirements/water.md#pond-water)`.
     After `mv water.md ponds.md`, the check exits 2. Its one breach is at the names record's line for
     `water.md`, and the record is not current. The message names `stdo retarget --definition
     stdo_default.json specification/requirements/water.md <new page> --write`.
   - Run as written with `ponds.md`, that command prints "names record: dropped
     specification/requirements/water.md" and "nothing to rewrite", and exits 0. After
     `record-names --write`, the check exits 0 with the link dead (`p21` likewise, without the check
     between).
   - Rule: the closed list names "a relative Markdown link". No sentence says such a link is neither
     read nor listed. RFC 3986 calls `/specification/…` a relative reference (an absolute-path
     reference).
5. **Placeholder in an `href`, an `img src`, an `.html` page, or with an empty path, is not listed**
   (row 13; `_placeholder_link` is never called for hrefs).
   - Reproduction (`p03`): `<a href="gone-{lang}.html">`, `<img src="gone-{size}.png">`, `[f](?{x})`,
     and `<a href="gone-{x}.html">` in `p03.html`: no breach, no unresolved line.
   - Rule: "is listed as not resolved, with that reason".
6. **The command the message names refuses a root file or folder without a suffix** (row 5; rt
   `_move`, rb `path_target`).
   - Reproduction (`p15`): `[the roadmap](../../ROADMAP)` and `[the assets](../../assets/)`; then
     `mv ROADMAP docs/ROADMAP` and `mv assets media`.
   - Each message names `stdo retarget --definition stdo_default.json ROADMAP <new page> --write`, or
     `assets`. Run as written, each exits 2: "an id is never renamed". With `./ROADMAP` and `./assets`,
     each rewrites and the check exits 0.
   - Rule: "The old place is a page, another file or a folder". OPEN_FOR_OWNER states the id reading.
7. **The message's link for a page whose name holds `?` is dead; the named command refuses** (rb
   `_Moved`; rt `_verify`).
   - Reproduction (`p16`): the `Pond water` section is moved to a new page `what?.md`. The message says
     "write [the pond](what?.md#pond-water)". That link reads as path `what` and query `.md`, which is
     dead.
   - The named `retarget` exits 2: "would change more than its path; nothing is written" (also `p16b`,
     a page move).
8. **The message's link for a definition or an `.html` page's `href` is Markdown inline syntax with
   the destination as its label** (rb `_Moved`, label from `_page_citations`).
   - Reproduction (`p20`): the heading is moved to `ponds.md`. For `[r]: water.md#pond-water` and for
     `<a href="water.md#pond-water">` in `p20.html`, the message says "write
     [water.md#pond-water](ponds.md#pond-water)".
   - The named `retarget` rewrites both correctly. The definition's and the `href`'s form is kept.
9. **Upper-case `.MD` page** (row 7; rb `_Targets.anchors`, `_Targets.names`, `_cited_target` compare
   the suffix in exact case; `_whole` lowers it).
   - Reproduction (`p13`): `NOTES.MD` holds `## Intro`. `[a](NOTES.MD#intro)` is a breach.
     `--cited specification/requirements/NOTES.MD#intro` lists 0 citations with exit 0.
     `record-names` lists `NOTES.MD` with no names.
   - Rule: a fragment resolves against the page's present headings; `--cited` lists every citation of
     the heading.
10. **A target outside the root resolves; when it is gone, the named command refuses** (row 6).
    - Reproduction (`p13`): `[f](../../../p13-outside.json)` resolves. After the file is removed, the
      message names `retarget` with the absolute path, which exits 2.
11. **`retarget` exits 0 when it lists citations as kept** (row 34; rt `exit_status` counts
    `not_changed` and refused drops only).
    - Reproduction (`p12`): three records cite `water.md#pond-water`. `retarget water.md ponds.md
      --write` lists them as kept and exits 0.
    - Rule: "lists those citations as kept and each mention in a form the check does not read as not
      changed, and exits 1 while any is listed".
12. **An `.htm` citing page is not read** (row 29).
    - Reproduction (`p11`): `p11.htm` holding `<a href="gone-htm.html">` gives no breach. The same
      element in `p11.html` is a breach.
13. **Definition fields not checked** (row 31; rb `_located_page`).
    - Reproduction (`p19`): `constitution.additional_authorities` set to
      `["./specification/gone-authority.json", "./specification/gone-authority.md"]`, and
      `product.bounded_context.definition` set to `./specification/gone-context.htm#a`.
    - Only the `.md` authority is a breach.
    - Rule: the resolved fields include "an authority" and "the bounded context's definition", with no
      suffix limit.

Rule-text sentences this table shows to be missing or wrong (PRODUCT_DEFINITION, Reference check):

- "as an HTML anchor's `href`": the code reads the `href` of any element, `<link>` among them (`p10`).
- The closed list "these citation forms and no other" omits two forms the code reads and reports: a
  page's path in angle brackets outside a link (`<water.md#pond-weed>`, `p08`), and text written as an
  inline link that CommonMark reads as none (`[a](my page.md)`, `p07`).
- The placeholder sentence does not say what a placeholder is. The code takes `{…}`, `<…>`,
  `replace-with`, `replace_with` and `replace-me` anywhere in the destination, the query included, and
  lists Markdown links only (Findings 1 and 5).
- No sentence says that a link from `/`, an empty destination, or a page fragment opening `/` is not
  read (Findings 2 and 4).
- No sentence says that an `.htm` page's links are not read (Finding 12).
- No sentence says that existence is judged on the local file system: letter case, untracked files, a
  target outside the root (rows 6 and 8).
- "the moved page's own relative links" is narrower than rt `_own_links` (Finding 3).
- "exits 1 while any is listed" does not match `exit_status` for kept citations (Finding 11).
- No sentence says that `retarget` drops the old page from the names record while a mention or a link
  the check does not read still names it (Findings 1 and 4).

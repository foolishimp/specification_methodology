# 3.3.0-rc.14: scope of the reference tooling

This record states what the four reference operations of rc.14 do with each link destination: the
check (`check-references`), `--cited`, `stdo retarget` and `stdo record-names`. The table in
section 2 is rendered from `ROWS` in the manager's test `tests/test_reference_scope.py`.
`ScopeTable.test_the_record_holds_this_table` fails when this record and `ROWS` differ, and
`ScopeTable.test_each_row_on_real_files` runs each row on real files and asserts every cell that
is not n/a. The record holds facts only. The rulings it follows are the Executive's, for T-009's
rc.14 pass; the owner may overrule them (`OPEN_FOR_OWNER.md`).

- Source: `specification_methodology/v2/src/stdo_toolchain/` `reference_binding.py` (rb),
  `retarget.py` (rt), `commonmark.py` (cm) on `release-prep/stdo-3.3`.
- Rule text: `v3/build_tenants/common/standards/PRODUCT_DEFINITION.md`, Reference check.
  SPEC_METHOD, Citing and checking is unchanged.
- **test** means the manager's tests ran it on the source. **probe** means it also ran on the
  installed cut, through `rc.14-work/scope/probes.sh`. That script is rc.13's, ported. Its 27
  outputs on the installed cut are in `scope-probes/`. Below, `rc.14-work` names
  `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.14-work/`.

## 1. The model

The parts of a destination:

| Part | How the check reads it | How `retarget` treats it |
|---|---|---|
| path | Percent-decoded and read from the citing page's folder. A path that opens with `/` is read from the Product's root and is a dead citation wherever it stands. An empty path names the citing page. Below the root, each name must exist as written, letter case included (rb `_exists`). | Replaced by the new place's path, in the old style. A path that opened `/` is written relative. |
| query | No part of the path. | Kept as written. |
| fragment | Percent-decoded. On a Markdown or HTML page it names an anchor, whatever it opens with. A fragment that is wholly a placeholder leaves the page cited and is listed. On any other file it is not read. | Kept. Replaced only where the anchor changed. |
| title, enclosing form, escapes, entities | Decoded by the parser. | Kept. Angle brackets are added where the new path needs them. |

Target kinds:

| Kind | Test in the code |
|---|---|
| Markdown page (`.md`, `.markdown`) and HTML page (`.html`, `.htm`), suffix in any letter case | rb `_page_target`, `_markdown` |
| whole target: any other file, a folder, a name without a suffix | rb `_whole`; resolves where rb `_exists` |
| target outside the Product's root | resolves where it exists; when dead, the message names no command (rb `_dead_reason`) |
| basis member; a standard of the method's own tree that the names record lists as gone | rb `_members`, `_Gone.page_names` |
| id; lettered label | rb `_dead_ids`; rb `_lettered` |
| scheme or host | rb `_classify`: listed as not checked |

The forms, and the code that reads each. Every destination these yield passes through one
function, rb `_classify`. It returns a citation, an item listed as not resolved, or an item listed
as not checked. It raises where it cannot read the destination.

| Form | Read by |
|---|---|
| inline link, image, reference definition, in any container | cm `_Reader`; rb `_page_citations`, shape `inline`, `image`, `definition` |
| HTML `href` or `src` of any element, `srcset` candidate, `object` `data`, `video` `poster`, in a Markdown page or an `.html` or `.htm` page | cm `_URL_ATTRIBUTES`, `_srcset`, `_html_places`, `html_page`; the shape is the attribute |
| CommonMark autolink | cm, attribute `autolink`; it carries a scheme, so it is listed as not checked |
| path with a file suffix in angle brackets outside a link | rb `_AUTOLINK`, shape `angle` |
| text written as an inline link that CommonMark reads as none, with a file suffix | rb `_WRITTEN_AS_LINK`, `_BROKEN_PAGE` |
| bare path in prose; a fragment that is wholly a placeholder is listed | rb `_BARE_PATH`, shape `path` |
| plain form `MEMBER, Heading` | rb `_MEMBER_CITATION`, `_CODE_MEMBER_CITATION`, `_LOWER_MEMBER_CITATION`, `_SMALL_MEMBER_CITATION` |
| field of the Product Definition | rb `_page_citations`, JSON branch. Each string value is read and no key is: a locating field from the root, a fragment alone as the definition's own, a folder as a declared place, an id the definition declares in an `id` or `*_id` field as resolved (rb `_definition_ids`), the basis fields against the basis |

## 2. The table

Each row is one form and one kind of target. A cell gives the outcome in the words of `Bench` in
the test:

- **breach**: a breach at the line;
- **listed unresolved**: the line is in `citations_unresolved`;
- **listed not checked**: the line is in `destinations_not_checked`;
- **resolves**: no report, and every citation the check reads at the line resolves;
- **dead, not reported**: a record's dead citation;
- **no destination**: the check reads no destination at the line.

For `retarget`:

- **rewritten**;
- **mention**: listed as not changed;
- **kept**: a record's;
- **untouched**;
- **refused**.

Each `retarget` cell also gives the exit status. "then" gives the check's outcome after the move,
`record-names --write`, and the check run again. In each row the target moves and
`stdo retarget <old> <new> --write` runs, except where the cell names another command.

| # | Form → target | `check-references` | `--cited` | `retarget` | `record-names` |
|---|---|---|---|---|---|
| 1 | Markdown link → page, no fragment | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | names recorded |
| 2 | Markdown link → page, fragment | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | names recorded |
| 3 | Markdown link → page, fragment opening `/`; same-page `#/x` | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | names recorded |
| 4 | Markdown link → other file, folder (with or without `/`) | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | not recorded |
| 5 | Markdown link → file at the root with no suffix (`ROADMAP`) | live: resolves; dead: breach | listed | by the command the message names: rewritten, exit 0; then resolves | not recorded |
| 6 | Markdown link → file outside the Product's root | live: resolves; dead: breach | listed | the message names no command; refused, exit 2 | not recorded |
| 7 | Markdown link → page whose suffix is in capitals (`NOTES.MD`) | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | names recorded |
| 8 | Markdown link → page named in other letter case | live: resolves; other letter case: breach | live: listed; other letter case: not listed | no move: the message writes the name as the file system holds it; written so, resolves | names recorded |
| 9 | Markdown link → path from `/` | live: breach; dead: breach | listed | rewritten, exit 0; then resolves | names recorded |
| 10 | Markdown link or autolink → scheme or `//host` (`https:`, `mailto:`, `file:`, `notes:`) | listed not checked | not listed | untouched, exit 0; then listed not checked | n/a |
| 11 | Markdown link → empty path: `()`, `(#)`, `(?q=1)`, `(<>)` | resolves | listed | untouched, exit 0; then resolves | n/a |
| 12 | Markdown link with a placeholder: `{…}`, `<…>`, `replace-with…` | whole path: listed unresolved; whole fragment: listed unresolved, or breach where the path is dead; inside a name or a query: breach where dead, resolves where live | whole fragment: listed under its page | whole fragment: path rewritten; whole path: untouched, exit 0 | n/a |
| 13 | HTML `href` or `src` with a placeholder | whole path: listed unresolved; whole fragment: listed unresolved, or breach where the path is dead; inside a name or a query: breach where dead, resolves where live | whole fragment: listed under its page | whole fragment: path rewritten; whole path: untouched, exit 0 | n/a |
| 14 | Reference use, full, collapsed or shortcut, and its definition | definition: resolves; use: no destination | listed once, at the definition | the definition rewritten, exit 0; then resolves | names recorded |
| 15 | HTML `href` or `src` of any element, in a Markdown or an HTML page | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | names recorded |
| 16 | HTML `srcset` candidate, `object` `data`, `video` `poster` | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | n/a |
| 17 | Text written as an inline link that CommonMark reads as none (`[a](my page.md)`), any file suffix | breach | listed | rewritten, exit 0; then resolves | names recorded |
| 18 | Escaped link `\[d](water.md)` | resolves, as a bare path | listed | rewritten, exit 0; then resolves | names recorded |
| 19 | Path with a file suffix in angle brackets outside a link (`<notes.txt>`) | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | names recorded |
| 20 | Path with no suffix in angle brackets (`<docs/ROADMAP>`) | no destination | not listed | mention, exit 1; then no destination | n/a |
| 21 | Bare path in prose naming a page the Product reads | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | names recorded |
| 22 | Bare path naming a page the names record lists as gone | breach | listed | rewritten, exit 0; then resolves | the gone page kept |
| 23 | Bare path naming no page read or recorded, or a file that is no page | no destination | not listed | mention, exit 1; then no destination | n/a |
| 24 | Plain form `MEMBER, Heading` | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | names recorded |
| 25 | Plain form with the heading's words in small letters, or the member's name not in capitals | breach | not listed | member name rewritten, exit 0 | n/a |
| 26 | Id form | live: resolves; dead: breach | listed | `retarget REQ-001`: a link to its heading rewritten, the id itself untouched, exit 0 | ids recorded |
| 27 | Lettered label | live: resolves; dead: breach | n/a | n/a | labels not recorded |
| 28 | Any form in a code span, a code block or an HTML comment | no destination | not listed | mention, exit 1; the names record keeps the old page | n/a |
| 29 | Citing file `.txt`, code, YAML, or JSON other than a Product Definition | no destination | not listed | mention, exit 1; the names record keeps the old page | n/a |
| 30 | Definition locator field → page | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | names recorded |
| 31 | Definition locator field → another file, a page with a fragment, a fragment alone, a URI, an id, a folder | a file: resolves, or breach where it is missing; a page with a fragment: resolves, or breach where the page holds no such anchor; a fragment alone: resolves; a URI with a scheme: listed not checked; the definition's own id: resolves, as an id the definition declares; a folder: no destination | listed | rewritten, exit 0; then resolves | n/a |
| 32 | Any definition string `x.md#a`, `x.md#/a` | live: resolves; dead: breach | listed | rewritten, exit 0; then resolves | n/a |
| 33 | Entrypoint `uri` against the basis | live: resolves; dead: breach | listed | n/a | n/a |
| 34 | Any form in a release, evidence or superseded record | live: resolves; dead: dead, not reported | listed | kept, exit 0 | not recorded |
| 35 | Any form in a generated region | no destination | not listed | untouched, exit 0 | n/a |

Size: 35 rows and 140 cells. The test asserts 123 cells. The other 17 are n/a: the destination has
no part in that operation.

- The `record-names` cell of rows 10–13, 16, 20, 23, 25, 28, 29, 31, 32 and 35. Either the
  destination names no page whose names the record holds, or the row is about the destination's
  form and not its target.
- The `--cited` and `retarget` cells of row 27. A label has no target to list or move.
- The `retarget` and `record-names` cells of row 33. The basis is not the Product's to move or
  record.

Five `check-references` cells read **no destination**: rows 20, 23, 28, 29 and 35. In each, the
text names a page but holds no destination the parser yields:

- a path with no suffix in angle brackets, which CommonMark reads as text;
- a path in prose that names no page read or recorded;
- code, an HTML comment;
- a file that is no page the check reads;
- a generated region.

The rule says each is no citation (section 3). Ruling 8 asks that each out-of-scope cell show
its destination as listed not checked. In these five cells it cannot be met as written: the
parser yields no destination to list. Listing such text would mean reading code, comments and
generated records as prose, which the rule forbids. The test asserts that each holds no
destination (`OPEN_FOR_OWNER.md`). Where such text names a file that moves,
`retarget` lists it as a mention not changed and exits 1 (rows 20, 23, 28, 29). Where the file is a
page the names record lists, the record keeps it (rows 28, 29), and the check reports the record's
line until the text is rewritten by hand.

## 3. Not checked, stated

| Case | What shows it | Rule sentence (PRODUCT_DEFINITION, Reference check) |
|---|---|---|
| a destination with a scheme or a host: `https:`, `mailto:`, `file:`, `urn:`, `//host`, an autolink (rows 10, 31) | listed not checked, with the reason, after the summary and as `destinations_not_checked` | "Each destination the check reads is resolved, reported, or listed with the reason: as not resolved, or, with a scheme or a host such as `https:`, `mailto:` or `//host`, as not checked" |
| a path or fragment that is wholly a placeholder (rows 12, 13) | listed unresolved | "A path or fragment that is, whole, a template's placeholder … is listed as not resolved, with that reason, in every form; such text inside a name or a query is no placeholder." |
| the fragment of a file that is no page (row 4) | the file is resolved; the fragment is not read | "A link to a file that is no Markdown or HTML page, or to a folder, resolves where it exists, and its fragment is not checked" |
| a field of the Product Definition naming a folder (row 31) | no destination | "a folder declares a place" |
| code, an HTML comment, a file the check reads no citation in (rows 28, 29) | no destination; `retarget` lists a mention, exits 1 and keeps the names | "Code is not prose. …" and "a string in a JSON file other than a Product Definition are code or data, cite nothing the check resolves" |
| a generated region (row 35) | no destination; `retarget` leaves it untouched | "Generated records are not read: … the frame generator's marked regions" |
| a path in prose that names no page read or recorded, or a file that is no page; a path with no suffix in angle brackets (rows 20, 23) | no destination; `retarget` lists a mention | "a path that names no page, nor one the names record lists, being no citation" and "a path with a file's suffix in angle brackets outside a link" |
| text written as an inline link whose path has no file suffix, such as `[a](my notes)` | no destination: CommonMark renders it as text, and the check reads no destination in it | "text written as an inline link to a path with a file's suffix that CommonMark reads as none, a dead citation" |
| a locating field that names an id the definition declares, such as `applies_to` naming its `definition_id` (row 31) | resolves | "an id the definition declares, such as its `definition_id`, resolves" |
| a release record, an evidence record, a superseded record (row 34) | a dead citation is not reported; `--cited` lists it; `retarget` keeps it, exit 0 | "One that resolves to nothing is a dead citation, except in a release's record, an evidence record and a superseded record" and "a citation kept in a record does not change the exit" |
| the basis fields where the store lacks the basis | not resolved; the report says so | "It reads the basis's standards where the store holds the basis and says when it does not" (What the check reads) |
| a file git does not track | it exists, so it resolves | "A citation of a page resolves where the page exists". The check reads the tree it is given. rc.13's README names four such links in the v3 Product, outside the payload (`OPEN_FOR_OWNER.md`) |

## 4. The two invariants

**(a) Every destination the parser yields is classified exactly once.**

- Held by:
  - rb `_classify`, called by every reading of rb `_page_citations`. There is one return per
    outcome and no fallthrough. A destination `urlsplit` cannot read is an error: the check is
    invalid and exits 2, and `retarget` refuses.
  - The check sorts each citation into resolved or reported. `render_text` prints each not-checked
    item after the summary, and the JSON report holds it as `destinations_not_checked`.
- Tests:
  - `ScopeProperties.test_a_every_destination_is_classified_exactly_once`: 20 forms, each
    destination in exactly one of resolves, breach, listed unresolved and listed not checked;
  - `ScopeProperties.test_a_a_destination_no_reading_classifies_is_an_error`;
  - every row of the table.

**(b) A rewrite changes only what it is asked to change.**

- Held by:
  - rt `_destination` and `_verify`: the path, and the fragment only where the anchor changed. A
    rewrite is read back before writing, and the command stops if anything else changed.
  - rt `_verify_plain`: the member-name edit of the plain form is read back as a plain citation of
    the new page and heading, or nothing is written.
  - rt `_own_links`: only the moved page's or moved section's own relative links are rewritten,
    and only those that resolved from the old place. A link that was dead stays as written, and the
    check still reports it.
  - rt `retarget`: the names record keeps the old page while a mention still names it. It lists
    the mention and exits 1.
  - rt `_apply`: writes the planned spans only.
  - rb `_relabel` changes a label: "It rewrites a link's label that opens with the old page's name
    before a comma or is its file name".
- Tests:
  - `ScopeProperties.test_b_a_rewrite_changes_only_the_path`;
  - `ScopeProperties.test_b_the_reviewers_query_and_fragment_are_kept`;
  - `ScopeFindings.test_verify_refuses_a_rewrite_that_changes_more_than_its_path` (rc.13's README
    said no test made the refusal fire);
  - `ScopeFindings.test_the_plain_forms_member_name_edit_is_read_back`;
  - the two F3 tests and the two F4 tests on the names record.
- Ruling 5 names three things that keep the old page in the names record: a citation, a mention
  and a listed destination. A citation outside a record that is not rewritten keeps the page:
  `record-names` refuses its drop, and `retarget` exits 1. A mention keeps it, as above. A
  destination listed as not resolved that names the page is a citation of the page with a
  placeholder fragment, so `retarget` rewrites it with the page. A destination listed as not checked
  has a scheme or a host, and the check reads it as naming no page of the Product
  (`ScopeFindings.test_f4_retarget_drops_a_name_only_where_nothing_names_it`).

## 5. rc.13's findings

Each finding of rc.13's `SCOPE.md` is reproduced by a test of `ScopeFindings`. Commit A (`3a41f6017`)
added the tests. On `f320c9d83` each finding's reproduction fails for its finding's reason
(`tests/scope-on-f320c9d83.log`). Four tests of commit A pass on `f320c9d83` and on
rc.14: `test_f3_a_moved_pages_dead_link_stays_dead_and_reported`,
`test_verify_refuses_a_rewrite_that_changes_more_than_its_path` and the two `test_b_` tests. They
guard behaviour that held before and must not break. Two tests were added with the repair:
`test_f5_a_bare_paths_placeholder_fragment_is_listed` and
`test_f4_retarget_drops_a_name_only_where_nothing_names_it` (`tests/added-on-f320c9d83.log`).
The rehearsal's scope probes found two more messages to repair, each a remedy that did not work
as written (ruling 6):

- p02 and p21b: a dead link from `/` was given the same dead link written from the page.
  `test_f4_a_dead_path_from_the_root_names_no_dead_link` fails on the repair commit `b669ce315`
  (`tests/rooted-dead-on-b669ce315.log`).
- p03: after a page moved, a citation whose fragment no page holds was told to run
  `stdo retarget`, which leaves it as written.
  `test_f3_a_fragment_dead_before_a_move_names_no_command` fails on `98d40710c`
  (`tests/dead-fragment-on-98d40710c.log`). The message and `stdo retarget` now
  decide by the same pages: `_Moved.left_as_written` holds where the gone page is no page the
  definition declares and no other page the check reads holds the fragment, which is where
  `stdo retarget`, to any new place, leaves the citation. Only then does the message name no
  command. `test_f3_the_message_and_retarget_decide_by_the_same_pages` fails on `5528ec9ba`,
  whose message decided from the names record (`tests/same-pages-on-5528ec9ba.log`).

On rc.14 every test passes.

| Finding | Built | Test |
|---|---|---|
| F1 placeholder inside a destination | A placeholder is the whole path or the whole fragment (rb `_placeholder`, a full match). | `test_f1_a_placeholder_is_a_whole_path_or_a_whole_fragment` |
| F2 fragment opening `/` | Checked as any fragment on a page. | `test_f2_a_fragment_opening_a_slash_is_checked_on_a_page` |
| F3 `retarget` rewrote a dead link it was not asked to move | Only the moved page's or section's links that resolved from the old place are rewritten. A citation of a gone page whose fragment no page holds is told to be corrected by hand, with no command; the message and `retarget` decide by the same pages. | `test_f3_retarget_rewrites_only_the_moved_texts_own_links`, `test_f3_a_moved_pages_dead_link_stays_dead_and_reported`, `test_f3_a_fragment_dead_before_a_move_names_no_command`, `test_f3_the_message_and_retarget_decide_by_the_same_pages` |
| F4 path from `/` | A breach in every form; the message gives the relative link; `--cited` lists it; `retarget` writes it relative. Where the target is gone, the message names no link to it. The names record keeps a page a mention names. | `test_f4_a_path_from_the_root_is_a_breach_and_moves_with_its_target`, `test_f4_a_dead_path_from_the_root_names_no_dead_link`, `test_f4_retarget_keeps_a_name_a_mention_still_names` |
| F5 placeholder in `href`, `src`, `.html`, empty path | Listed in every form, a bare path's fragment too. A query is never a placeholder. | `test_f5_a_placeholder_is_listed_in_every_form`, `test_f5_a_bare_paths_placeholder_fragment_is_listed` |
| F6 root name without a suffix | The command names `./ROADMAP` and runs. | `test_f6_the_command_a_message_names_runs_for_a_root_name_without_a_suffix` |
| F7 a name holding `?` | The link is written `what%3F.md`, and the command runs. | `test_f7_a_link_a_message_writes_resolves_where_the_name_holds_a_question_mark` |
| F8 advice in Markdown syntax for a definition or an `href` | Written in the place's form: `[r]: ponds.md#pond-water`, `href="ponds.md#pond-water"`. | `test_f8_a_message_writes_the_remedy_in_the_form_of_the_place` |
| F9 `NOTES.MD` | Suffixes are compared in any letter case. A name in other letter case is dead, and the message gives the name the file system holds. | `test_f9_a_page_suffix_in_capitals_is_a_markdown_page`, `test_f9_a_name_in_other_letter_case_is_dead` |
| F10 target outside the root | It resolves where it exists. When dead, the message names no command and says the path lies outside the root. | `test_f10_a_target_outside_the_root_names_no_command` |
| F11 exit status and rule sentence | The rule now says "exits 1 while any is not changed or the names record keeps or refuses a name the move left; a citation kept in a record does not change the exit". The code was unchanged on this point. | `test_f11_the_exit_status_and_the_rule_sentence_agree` |
| F12 `.htm` citing page | Read as HTML. | `test_f12_an_htm_page_is_read_as_html` |
| F13 definition fields | A field that names a file of any kind must name one that exists. A page's fragment there must name an anchor, `#/…` included. A URI with a scheme is listed as not checked. | `test_f13_a_definition_field_naming_a_file_of_any_kind_must_exist` |

On the installed cut, through `D/bin/stdo-private` (`scope-probes/`), the four blocking findings:

- F1 (`p03`): `gone-{lang}.md`, `gone.md?team={team}` and `gone-{x}.html` are each a breach, and
  `water.md?team={team}#pond-weed` is a breach naming the missing anchor. The live
  `water.md#search-and-replace-with-regular-expressions` resolves and `--cited` lists it.
- F2 (`p05`): `water.md#/nothing`, `#/nope` and `report.html#/nope` are each a breach.
- F3 (`p18`): after the Tide windows section moves from `a/x.md` to `b/y.md`, the command the
  message names rewrites `notes.txt` to `../a/notes.txt` and the citation in `c.md`. The dead
  `glossary.md` link in the section stays as written and is still reported.
- F4 (`p02`, `p21`, `p21b`): each path from `/` is a breach. Where the target exists, its message
  gives the relative link; where it is gone, it names none. After `water.md` moves, the command the
  message names writes `ponds.md#pond-water`, and the check passes.

All 27 outputs equal those of the rehearsal of `144197ec4` once paths are written alike.

## 6. rc.13's rule-text list

The sentences that rc.13's record showed missing or wrong in PRODUCT_DEFINITION, Reference check:

- "as an HTML anchor's `href`": now "the same destination as an HTML element's `href` or `src`, a
  `srcset` candidate, an `object`'s `data` or a `video`'s `poster`".
- The closed list omitted two forms. It now names "a path with a file's suffix in angle brackets
  outside a link" and "text written as an inline link to a path with a file's suffix that CommonMark
  reads as none, a dead citation".
- What a placeholder is: now stated, `{…}`, `<…>` or a word opening `replace-with`, `replace_with`
  or `replace-me`, whole, in every form.
- A link from `/`, an empty destination, a page fragment opening `/`: now each stated: "A path that
  opens with `/` … is a dead citation", "An empty path cites the citing page", and "whatever the
  fragment opens with".
- `.htm`: "HTML by `.html` or `.htm`, in any letter case".
- Existence: letter case is now stated ("Below the Product's root a path resolves by each name as
  written, letter case included"). A path outside the root is stated in the message sentence. A
  file git does not track is section 3's last row.
- "the moved page's own relative links": now "in the moved page or section alone, each relative
  link that resolved from the old place".
- The exit sentence: F11. It now also names the names record: "exits 1 while any is not changed or
  the names record keeps or refuses a name the move left".
- The names record and a remaining mention: now "unless a mention in a form the check does not read
  still names it: then it keeps the page and lists the mention".
- Added with the rehearsal's repair: "a path outside the Product's root, and a gone page's fragment
  that no page holds, are corrected by hand".

## 7. Open

No finding is open. Ruling 8 cannot be met as written for the five no-destination cells of
section 2; `OPEN_FOR_OWNER.md` states why. The decisions the owner or the Executive may overrule
are in `OPEN_FOR_OWNER.md`, This cut's choices.

# 3.3.0-rc.12, Jobs 1 to 3: the CommonMark parser, the three reviewed defects, the rehearsal

This record is commentary. It covers the Worker's second activation on the
branch `release-prep/stdo-3.3`, started at `57a5f17b4` on 4 Dec 2026. Scratch
paths are under
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.12-work/`
(written `rc.12-work/` below). JOB1.md, the previous Worker's record, held no
notes on masking, so nothing here supersedes it.

## Job 1: the check reads Markdown by one CommonMark parser

Commit `22279431b`. The check, `--cited`, `stdo retarget` and
`stdo record-names` take every page's Markdown structure from
markdown-it-py 4.3.0 with its CommonMark preset
(`v2/src/stdo_toolchain/commonmark.py`). The manager declares
`markdown-it-py>=4.3,<5`. The offline runtime bundles markdown-it-py 4.3.0
and mdurl 0.1.2, each under the MIT licence, recorded with their sha256 in
`runtime-additions/ADDED.json` (commit `819b94c35`).

### What the parser gives, and the span design

- The token stream is the one source of structure: headings and their line
  ranges, code blocks and fences, code spans, HTML blocks, inline HTML,
  links, images, reference definitions and autolinks.
- Places are offsets the parser read, never a second scan. The inline rules
  record `state.pos` spans in `token.meta`. Recording wrappers replace
  `parseLinkLabel` and `parseLinkDestination`. The block reference rule maps
  its joined string back to page offsets through its pieces. A placer maps
  an inline run's offsets to page offsets by the line-suffix rule.
- Each link's place is verified: the page's slice at the recorded span must
  equal the written destination, and `unescapeAll` of it must equal the href.
- A disagreement is an error, never a skip. The page is marked invalid with
  "the check reads the page as CommonMark and could not place what it read
  (...), so it reads none of the page; this is a defect of the check, not of
  the page: report it with the page". The check exits 2 naming the page.
  `stdo retarget` refuses the whole command ("the check cannot read every
  page") and writes nothing. Test: `PlacesTheParserReads`.
- A citation the check reads but cannot place, a plain or field form,
  appears in `retarget`'s `not_changed` with "its text could not be placed".
  It is reported, never silent.
- Anchors exist only where the rendered page has one: a heading's, an `id`
  on any element outside code, and `name` on an `a` element. The brief said
  "exactly `id`"; `name` on `a` is kept because PRODUCT_DEFINITION's
  Reference check names "`id` and `name` attributes" and HTML's fragment
  rules resolve it. This is a reading for the Executive to confirm.
- HTML holds no prose: positions inside HTML blocks and comments are not read.
- Front matter is blanked for the parser only.

### Deleted

- `v2/src/stdo_toolchain/links.py` (396 lines): the hand-written CommonMark
  link reader of `ed4bb649d`, with its tests ported to the parser.
- In `reference_binding.py`: `_code_map`, `_merged`, `_blank`,
  `_in_comment`, `_slug`, `_destinations_masked`, the hand-written fence,
  heading, list-item, inline-code, HTML-tag, `href`, alias-element and
  element-id patterns, and the line-prefixed id-declaration patterns.

### Hand-written patterns that remain

Each reads text the parser has already separated, or a form CommonMark does
not give.

| Pattern | Where | Why it remains |
|---|---|---|
| `_FRONT_MATTER` | commonmark.py | CommonMark has no front matter; it is blanked before parsing |
| `_HREF_ATTRIBUTE` | commonmark.py | reads `href` inside a tag the parser delimited |
| the fast path in `plain()` | commonmark.py | skips the parser for text with no Markdown character |
| `_ALIAS_LINE` | reference_binding.py | the alias rule's own line form, applied to the line after a parser heading |
| `_WRITTEN_AS_LINK`, `_BROKEN_PAGE` | reference_binding.py | text meant as a link that CommonMark reads as text, such as a destination with a space; they run on text with code, HTML and every parser link blanked; the escape guard counts backslashes, not `text_special` tokens |
| `_AUTOLINK` | reference_binding.py | `<page.md#x>` is text to CommonMark, not an autolink |
| `_BARE_PATH`, `_PLACEHOLDER` | reference_binding.py | a path written in prose, and template placeholders |
| `_ID_HEADING`, `_ID_ITEM` | reference_binding.py | an id at the start of a parser heading's text or a list item's text |
| `_ID_COLUMN`, `_TABLE_RULE`, `startswith("|")`, HEADING_MAP row parsing | reference_binding.py | the CommonMark preset has no tables |
| `_PARAGRAPH_END`, `_WORDS_END`, `_SENTENCE_OPENING`, `_OWN_PARENTHESES`, `_LEAD_IN_END` | reference_binding.py | where a plain citation's words end, read in prose text |
| the `startswith("<")` lead-in guard; `re.match(r"\[|<a\s", rest)` | reference_binding.py | the text after a citation in prose |
| `_mentions` | retarget.py | lists hidden mentions of a moved path for the author to read; it rewrites nothing |

The other module patterns of `reference_binding.py` (about a hundred) read
prose meaning: versions, digests, ordinals, section numbers, ids, members and
JSON fields. They read no Markdown structure.

### Before and after, classified

Full `--json` reports before (`57a5f17b4`) and after, by
`rc.12-work/parser/capture.py`, in `rc.12-work/parser/before/` and
`after3/` (the source of the rehearsal's fixes; `after2/`, before them,
differs from the start head in the same two places):

| Run | Before | After | Differences |
|---|---|---|---|
| payload as its own Product | 0 | 0 | none |
| payload under `stdo_default` | 0 | 0 | none |
| payload under `stdo_tenant` | 0 | 0 | none |
| a fresh New Project Product | 0 | 0 | none |
| the cold reviewer's `seedlib` | 0 | 0 | none |
| the cold reviewer's `pp` | 116 | 115 | 2 |

The two differences in `pp`:

1. `A23-hidden-in-comment.md:3`, note `ordinal` "table above", is gone. The
   words stand in an HTML comment, which CommonMark renders as nothing.
   Classified: correct under CommonMark.
2. `A11-duplicate-heading-anchor.md:4`, the message for
   `../plots.md#acceptance`, recommended one heading's alias before; now it
   names none and lists every candidate. Classified: Job 2 item 2, a fixed
   defect.

One regression was found during the swap and fixed before the commit:
`InvisibleTargets` SH-003. `_ID_ITEM` ran on raw text, where an id in
backticks declared. It now runs on code-blanked parser text.

### Tests whose expectation changed

- `FourthColdReview.test_a_link_to_the_first_of_same_word_headings_is_a_position`
  no longer expects the message to recommend `cold-store-acceptance`. It
  reads the form from the message. The ruling in Job 2 item 2 changed it.
- `test_links.py` was ported from `links.read` to the parser. Its
  expectations are unchanged.
- The test helper `repair_from`, which reads the command a message writes,
  now quotes each placeholder's value and splits the command as a shell
  does (`shlex.quote`, `shlex.split`). Every repair test reads a message's
  command through it. Rehearsal defect 1 needed it: a quoted path is one
  word.

No other test's expectation changed. The suite ran 487 tests after Job 1;
on the source of the rehearsal's four fixes it ran 492, all passing
(`rc.12-work/parser/logs/suite5.log`).

### Timing

The payload as its own Product, three runs each, in one process: 7.33,
7.38 and 7.43 s before; 6.83, 5.39 and 5.38 s on the final source, which
parses each page twice to verify its places. The parser is faster, not
slower.

## Job 2: the three reviewed defects

Items 1 and 3 were fixed by the parser commit; their tests were committed
after it, in `11a1d3918`. The order of commits does not show the tests
first. The evidence is `job2/items-1-3-on-57a5f17b4.log`: the same tests run
on the start head's source fail there.

| Item | Test commit | Fix commit | Tests |
|---|---|---|---|
| 1. definitions in a blockquote, a list item, after a thematic break | `11a1d3918` | `22279431b` | `DefinitionsWhereCommonMarkReadsThem` (2) |
| 2. same-word headings are the author's choice | `eb20005b5` (test and fix together; the before log shows the failure) | `eb20005b5` | `SameWordHeadingsAreTheAuthorsChoice` (3 at the time), `RepairsTheMessagesName.test_a_same_word_heading_by_the_authors_choice` |
| 3. escaped HTML and `data-id` declare no anchor | `11a1d3918` | `22279431b` | `AnchorsWhereAPageRendersOne` (2) |

Logs: `job2/items-1-3-on-57a5f17b4.log` (the tests fail on the start head),
`job2/items-1-3-on-the-parser.log`, `job2/item-2-before.log`,
`job2/item-2-after.log`.

Item 2's message lists each heading with the same words by its line and its
parent heading's words, tells the author to choose and give that subheading
an alias of its own, and names none. `stdo retarget` proposes nothing. An
insert above changes no message into a recommendation. Item 2 at `eb20005b5`
was still incomplete: where another page held a heading with the same words,
`stdo retarget` moved the link there. Rehearsal defect 2 found and fixed it.

### The table

Commit `2c57e568e`, test `LinkFormsByPlace`: 7 link forms by 19 places
(9 containers, 8 hiding places, escaped and entity-written text).
Every cell passes. The tables are `job2/table-on-the-parser.md` and
`job2/table-on-57a5f17b4.md`. `job2/table-cells-that-changed.txt` lists the
17 of 133 cells that differ from the start head:

- definitions in a blockquote, a nested list or after a thematic break were
  read as bare paths; they are links now (item 1);
- links inside an HTML block were read; they are text now;
- escaped and entity-written HTML anchors were read as hrefs; they are text
  now, and the path they leave is read once as a bare path.

Two behaviours to note:

- A hidden link is listed in `retarget`'s `not_changed` as a `mention` for
  the author to read. It is not moved.
- A link inside heading text changes the heading's anchor when it is
  rewritten. For a path in angle brackets the names record then reports the
  rename (`care-follows-watermdpond-water`), as it does any heading rename.

## Rehearsal, rebuild 1 (from `819b94c35`)

Build: `rc.12-work/reh1/` labelled rc.11, the runtime with the two added
wheels. The offline manager install on a python3.13 `env -i` home passed;
`pip check` found no broken requirements.

Defects found on the install, each fixed test-first:

1. Check 1, a move into a path with a space: the command a message writes
   named the path unquoted, so it ran as two words. Messages now quote such a
   path for a shell. Test:
   `RepairsTheMessagesName.test_a_move_into_a_path_with_a_space_by_the_command_the_message_writes`.
2. Probe C05: `stdo retarget storage.md#acceptance` with no new place moved
   the link to `plots.md#acceptance`, another page's heading with the same
   words, though storage.md still holds `#acceptance`. A heading the old page
   still holds has not moved; retarget now proposes nothing and says why.
   Test:
   `SameWordHeadingsAreTheAuthorsChoice.test_retarget_guesses_no_move_while_the_page_still_holds_the_anchor`.
3. Probe C05: after the author's alias and an insert above, `--cited` of the
   alias summed its citations under `#acceptance-1`, a position among
   same-word headings. The listing now names the alias asked. Test:
   `SameWordHeadingsAreTheAuthorsChoice.test_the_listing_names_the_alias_chosen_not_a_position`.

4. Defect 1's class, read through the rest of the code: the commands
   `stdo retarget` names in its own reasons and in its id error lacked the
   `--definition` the command requires, so none ran as written (run on the
   install in `reh1/probes/w-a21`: "the following arguments are required:
   --definition"). Each now names the definition, quotes a path and ends in
   `--write`, as the check's messages do. Test:
   `RepairsTheMessagesName.test_the_commands_retarget_names_run_as_written`.

Evidence of rebuild 1 is in `rehearsal-1/`: the four failing test logs, the
route's steps 65 to 69, and the C05 and A21 probe excerpts.

Checks 2, 3 and 4 passed on rebuild 1. Check 3 took 28 hand edits (12 from
messages, 10 from the heading map, 5 from the release note's step 4, 1 the
author's reading); check 4 took 2 (1 from a message, 1 the author's). Both
ended at 0 breaches and 0 notes.

## The `rekey_proposals` refusal

The derivation at `57a5f17b4` gives 365 keys against T-009's 364 proposals;
the conserved set is equal (382). The extra key is
`plugins/spec/references/PRODUCT_BASIS.md, Read A Member From That Basis`, a
changed section. Commit `6d75a96b2` (the fourth cold review's page findings,
after the rc.11 freeze) changed its example anchor from
`#7-closed-result-and-reuse` to `#closed-result-and-reuse`. T-009's
`closeup/PROPOSALS.json` lacks the claim, so the equality guard of
`rekey_proposals.py` refuses. The rc.12 cut's rekey adds one build proposal
for this key, proposed only.

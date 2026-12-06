# 3.3.0-rc.24: open for the owner

Only the Product owner can decide the items below. The build acted on none
of them. Rules are cited by owning section in the cut's `standards/`. The
designs are
[the reference tooling design page](../../../build_tenants/common-design/reference-tooling.md),
[the basis reader design page](../../../build_tenants/common-design/basis-reader.md),
[the definition adoption design page](../../../build_tenants/common-design/definition-adoption.md)
and [the source-line seam page](../../../build_tenants/common-design/source-line-seam.md).
Every item rc.23's list held is carried below: rc.23's own sections under
their headings with ", carried" added, and the sections rc.23 carried from
earlier cuts under their headings as rc.23 gave them.

## The tenth increment in rc.24: the Executive's rulings U4, U1 and U2

rc.23's statement read found 28 statements not held, in three groups
(rc.23's statement read, carried below). The Executive ruled on each for
this increment:

- **U4** (D226, D320, P131). A section move carries its sub-headings.
  `retarget` rewrites each citation of a carried sub-heading's anchor to
  the new page where that page holds it; `--write` drops each carried held
  name from the old page's record entry; a carried name the new page does
  not hold is left and its citations listed. The decision is made by the
  declared carrier; ambiguity carries nothing. Outcome rows and a property
  test.
- **U1** (D023). The parser cache is unbounded per process; one test with
  more than 512 texts.
- **U2** (D232, D233, the odd ids D235 to D275, D387). Design to code, with
  no report output changed: the design page declares the mapping from
  domain outcome to FOUNDATIONS Results once, as a total function; the exit
  status carries the run's value; a report states the domain outcome only;
  one test reads the mapping table and checks totality over the code's
  declared outcomes.

These are the Executive's rulings, built, for the owner to overrule. The
choices this increment made inside them are listed below (This increment's
choices).

### What was built, design first, then failing tests, then code

Each tests-first run is from a `git archive` of the test commit
(`rc.24-work/scripts/tf-archive.sh`: the manager's source and tests and the
pages the tests read, checked to hold no `comments` folder); the logs are
in `tests/`.

- **U1.** `9988f93a961c36a5a4ecaa0a7308747baf0a119f`, the design: each page's text, a Markdown page's and
  an HTML page's, is parsed once per process, one command; the memory the
  parser holds grows with the texts the command reads. `924628b179379dca49e2deca73e3c31910d55f96`, the
  test, written first: `ParsedOnce.test_each_page_text_is_parsed_once_per_process`
  writes 600 Markdown pages and 80 HTML pages and counts each real parse at
  the parser, not at its cache; on the earlier code the 512-text cache
  parses Markdown pages again
  (`tests/tests-first-archive-924628b17-ParsedOnce.log`). `25968fe17d98bd6c53d53e7ee2c3dc1bbe4c469a`, the
  test widened, also first: each Markdown page cites an HTML page's
  anchor, so the 64-text HTML page cache is reached; both clauses fail on
  the earlier code (`tests/tests-first-archive-25968fe17-ParsedOnce*.log`).
  `7b753d338f402ca555ea4b97433ba17043688359`, the code: `commonmark.parse` and `commonmark.html_page`
  become unbounded. The read probe `parses_by_cache_600`, rerun on the
  freeze's source: 600 pages, 26,193 calls, 1,220 real parses, and the
  cache holds 1,220 entries, so no call parsed a text twice (rc.23: 5,483
  real parses for the same calls, the cache holding 512).
- **U4.** `970ee245d012f95de688a55c76d88a875761378a`, the design: a new section, Names a moved section
  carries, declares the carrier (the section as it stands at the page it
  went to, read against the names record), the names it carries and holds
  there, which move as the moved heading does, and those it holds under
  another anchor, which are left; nothing is carried where two other pages
  hold the moved anchor, or none, or no names record is read. The
  `retarget` row, Move items, the law that `retarget` rewrites enough, the
  law on the names record and the own-link rule read the carrier; outcome
  rows 81 to 85 and a traceability row. `76ba5de3721f831c792cdea4a07ef0082654456a`, the tests, written
  first: outcome rows 81 to 85; `SectionMoves.test_a_section_move_carries_its_sub_headings`,
  a property over section moves (a heading inside the section cited or
  not, another folder or the same, the new place named or found, the page
  it went to holding the headings' anchors, numbering them, or the old
  page having numbered them, the heading's words plain or holding a link);
  and the law that `retarget` rewrites enough, whose oracle finds the
  carried names from the move's arguments, the names record and the pages.
  On `7b753d338f402ca555ea4b97433ba17043688359`'s code 33 cases fail: 24 of `SectionMoves`, the
  `retarget` cells of rows 81 to 84 and the law at rows 81 to 84 and its
  reached set; row 85, the ambiguous move, passes, as it should
  (`tests/tests-first-archive-76ba5de37-U4.log`). `c2700b16d07cf06b0200a5eeed12a36ab94e915c`, the code:
  `retarget._carried` reads the declared carrier. `79d61be6e03177a3a286064498359066e02206db`, the design
  again, after the code: P131 and the law on the names record name the
  moved text's names (choices 5 and 6). `655a8d26e940ec4d9e1adeeb9849d6d5ce40c13b`, the tests again,
  after the code: `RemedyLaw` lists the printed remedies rows 81, 82 and 85
  give that it cannot apply as written, and `SectionMoves` holds the
  check's reading of the record after a name is left (Found during this
  increment).
- **U2.** `6d9dec508149b23aa20a692c34ef0d716314c53b`, the design: a new subsection, Core values, maps each
  domain outcome of the four operations to its value of FOUNDATIONS,
  Results once, keyed by what a result or an exit states; the run's exit
  status carries the run's value; a result states the domain outcome only;
  the outcomes are the code's declared sets. `991bb9171752ddce7d9439d84a9863f296d44b65`, the test, written
  first: `CoreValues.test_the_mapping_is_total_over_the_declared_outcomes`
  reads the table and holds that every declared outcome has exactly one
  row, no row names an undeclared one, each item outcome is a list the
  operation's result holds as the code emits it, and no result of the four
  operations names a core value; it fails on `655a8d26e940ec4d9e1adeeb9849d6d5ce40c13b`'s code with
  `AttributeError`, no outcome set declared
  (`tests/tests-first-archive-991bb9171-U2.log`). `0cfedd0313debb10bafa00e728bd469aaf5d18ff`, the test's
  bench repaired before the code (Found during this increment); it still
  fails the same way (`tests/tests-first-archive-0cfedd031-U2.log`).
  `17b4f1f44628ccf41bd865a874f6a624ad574252`, the code: `reference_binding.OUTCOMES` and
  `retarget.OUTCOMES`; no result or output changes. `f3813a730bd2bba6681df30a2178ed9d7b69e4f6`, the
  design again, after the code: a mention maps to `out_of_frame`, where
  the table had given it none, so the function is total onto core values
  (choice 9). `b7ea30be6bb22b87bd620fb7e507ee30d29950fe`, the test: each row's value is one core value,
  written as code; it fails on `17b4f1f44628ccf41bd865a874f6a624ad574252`'s page
  (`tests/tests-first-archive-b7ea30be6-CoreValues-on-page-17b4f1f44.log`)
  and passes on its own
  (`tests/tests-first-archive-b7ea30be6-CoreValues.log`).
- `f66724618ed74738fbab2ee1b2552dc4c80fd9bd`, the release note: one bullet for each ruling, and the Size
  table recounted (325,197 words in 80 files; `standards/` 292,122 in 67,
  P131's 3 words).
- `be9eb482124279bd1e3732e93bbf00f08c0d7ac2`, the version 3.3.0-rc.24; `542f5055eadc6967755954a31e77f151611d1975`,
  `releases/3.3.0-rc.24/`, rc.23's tools with the version set; the 46 tool
  tests pass.
- `9452134f81ac0117ee46ac30f48aadef590f78d2`, design wording: a row of the carrier section's case table
  said "as the line above" twice, which the design pages check read as two
  ordinal notes; the row states its cells in full.
- `ad35b9e52b74504c212897e06ef89a105a8509d1`, the v3 names record: `stdo record-names --definition
  stdo_3.json --write`, run by rc.23's installed manager, adds the design
  page's two new headings; nothing dropped. Rehearsal 1 ran on
  `ad35b9e52b74504c212897e06ef89a105a8509d1`.
- `3fb8f39595eb2dcf3b81ccd5f7fe7b81c2efc334`, design: the statement read's repair of D224 and the
  renamed sub-heading's case (choice 4b; Found during this increment). The
  whole suite and the read's probes ran again on it.

The test count is 598, rc.23's 595 and three added:
`ParsedOnce.test_each_page_text_is_parsed_once_per_process`,
`SectionMoves.test_a_section_move_carries_its_sub_headings` and
`CoreValues.test_the_mapping_is_total_over_the_declared_outcomes`; none
removed (`closing/test_ids.txt`). The code units changed since rc.23's
freeze are in `closing/changed_units.txt`: `retarget` (`_own_links`,
`_plan`, `_record_changes`, `retarget`; `OUTCOMES`, `_Carried`, `_carried`
and `_lacking` added), `reference_binding.OUTCOMES` added, and
`__init__.__version__`. `changed_units.py` compares function bodies, so it
does not list `commonmark.parse` and `commonmark.html_page`, whose
decorators alone changed (`7b753d338f402ca555ea4b97433ba17043688359`).

## This increment's choices, for the Executive or the owner to overrule

1. **U1: both caches are unbounded.** The ruling names the parser cache;
   `commonmark.html_page`, which parses an HTML page and held 64 texts, is
   made unbounded too, so an HTML page is parsed once per process as well
   (`25968fe17d98bd6c53d53e7ee2c3dc1bbe4c469a`, a test where each Markdown page cites an HTML page's
   anchor). Memory grows with the texts one command reads; the design page
   says so.
2. **U4: what a section carries is read at the page it went to.** The
   carrier is the section the moved heading opens at the new place, from
   that heading to the next of its level or higher
   (`reference_binding._section_lines`): a name the record lists under the
   old page, which the old page no longer holds and an element of that
   section holds, is carried and held. A sub-heading's name is never read
   from the old page, which no longer holds the section. A names record is
   required: with none read, the section carries no name but its heading's.
3. **U4: ambiguity carries nothing.** Where no new place is named, the
   section is found at the one other page that holds the moved anchor now;
   where two pages or none hold it, nothing is carried and the citations of
   its sub-headings are left as they were, as the brief asks.
4. **U4: a name the page holds under another anchor is not held.** Where
   the moved sub-heading's words repeat an earlier heading's at the page it
   went to, so its anchor there is numbered (or the old page numbered it and
   the new page does not), the name is "carried, not held": it stays in the
   record, listed as kept, and each citation of it, from another page and
   the section's own link alike, is not changed under the rule `anchor`,
   exit 1, with the remedy of an alias of its own for the heading meant.
   rc.23 rewrote such a section's own link to the page it went to (rc.23's
   D418 for a carried name), which then named another heading there; rc.24
   leaves it as written. This changes rc.23's behaviour for that case only.
4b. **U4: a sub-heading renamed in the move is not carried.** No element of
   the section at the page it went to makes the earlier anchor, and the old
   page no longer holds the section, so which names were inside it is not
   known from the record or the pages: by the declared carrier the name is
   not carried. `retarget` neither rewrites nor lists a citation of it and
   exits 0 where nothing else is left; the old page's entry keeps the name;
   the check then reports each citation dead and the record's line with
   it, or, where nothing cites it, the record not current (read probe
   `sub_heading_renamed`: `Part`, cited from `c.md`, renamed `Piece`;
   `Rest`, uncited, renamed `Remainder`). The ruling's "a carried name the
   new page does not hold is left, and its citations listed" is met for a
   name the section carries under another anchor (choice 4); for a renamed
   sub-heading the citations are not listed by `retarget`, only reported by
   the check. Listing them needs the section's names before the move, which
   no declared input gives. `3fb8f39595eb2dcf3b81ccd5f7fe7b81c2efc334` states the case in the carrier
   section; `970ee245d012f95de688a55c76d88a875761378a`'s first draft had said it, and `79d61be6e03177a3a286064498359066e02206db` had cut it
   while no probe held it.
5. **U4: P131 is reworded, by 14 bytes** (`79d61be6e03177a3a286064498359066e02206db`). "each name the new
   place now holds" became "each name the moved text holds at the new
   place": read strictly, the earlier words drop a carried name the new
   page holds for another heading of the same words (outcome row 82),
   which the ruling leaves. The Reference check section is 33,608 bytes
   (33,594 at rc.23). The frames do not carry the sentence and keep their
   sizes (adopt-alone 43,918, read-first 19,766). It is a change to the
   standards, yet both indexes rebuilt before the freeze give
   `SOURCE-DELTA.json` files equal to rc.23's, so commit B holds rc.23's 18
   paths (`rc.24-work/logs/source-delta-measure.log`).
6. **U4: the law on the names record, and a sentence cut.** The law says
   the old page's entry loses "a name of a moved page that the new place
   now holds" (it said "of the old page"), or a name a moved section
   carried that the page it went to holds; a name held there under another
   anchor stays, listed as kept. The carrier section's first draft
   (`970ee245d012f95de688a55c76d88a875761378a`) said a heading renamed in the move makes no name of its
   earlier words; `79d61be6e03177a3a286064498359066e02206db` cut that sentence, since no test or probe
   holds it.
7. **U2: run outcomes are keyed by exit status and one field.** The ruling
   says the run's exit status carries the run's value. Where one exit
   stands for two outcomes the table keys the row on the exit and the field
   that tells them apart: the check's `exit 0` on `standing` (predicate:
   `satisfied`; measure: `out_of_frame`), `--cited`'s `exit 2` on
   `invalid` (`indeterminate`) or an error (`invalid_basis`), and
   `record-names`' `exit 0` on whether the record is written or current
   (`satisfied`) or not current, a dry run's (`falsified`, a new row: rc.23's
   table had no such outcome).
8. **U2: rows the table dropped.** rc.23's rows "resolves; kept in a record"
   (`satisfied`), "no destination" (none) and "several pages hold the anchor,
   so the new place is not known" (`indeterminate`) have no row: a
   destination that resolves or a record keeps, and text with no
   destination, stand in no list of the report, and the several-holders case
   is listed under `not_changed`, whose row is `falsified`. `kept` in
   another Product's tree is `satisfied`, as rc.23's "kept in a record" was.
9. **U2: a mention is `out_of_frame`.** rc.23's table gave a mention
   `falsified` and its text (D387) "none". FOUNDATIONS, Results says an
   evaluation not performed is mapped to no core value, which would leave
   the function partial; the ruling asks for a total function onto core
   values. Whether a mention should name the new place is a relation no
   declared input gives (the author's intent for text the check reads no
   citation in), which is FOUNDATIONS' ground for `out_of_frame`. The run's
   value at a mention comes through `names_record.kept`, `falsified`.
10. **U2: the declared sets are code constants.** `reference_binding.OUTCOMES`
    and `retarget.OUTCOMES` name the outcomes; the test reads the table from
    the design page, holds it equal to the declared sets, each value a core
    value, each item outcome a list the operation's result holds as the code
    emits it, and no result naming a core value. Nothing reads the constants
    at run time.
11. **FOUNDATIONS, Results, "Recording" is not edited.** It says "A result
    records its core value together with the predicate evaluated and the
    original domain outcome". The reference operations' reports now state
    the domain outcome only, the exit status carrying the run's value and
    the design page's table the mapping. The brief keeps the reports'
    output unchanged; whether the sentence binds these reports, and whether
    it should say a consumer may derive the core value by a declared
    mapping, is the owner's: the method's general law is outside this
    increment's scope.

## U4, before and after

rc.23's nine `uncited-moves` cases (`D/scripts/uncited_moves.py`, rc.23's
item 1) ran on installed rc.23 (before: a wrapper of rc.23's installed
manager and store 1, its home and scratch in `rc.24-work/before/`, on a
copy of rc.23's `D/home/r1/product`; `increment-probes/uncited-moves/before-rc23/`)
and on installed rc.24 (after: `D/bin/stdo-private`;
`increment-probes/uncited-moves/`). Each cell is the exits of the case's
commands in order, read from those outputs. The nine runs on installed
rc.23 equal rc.23's own cut outputs (`increment-probes/uncited-moves/` of
rc.23's records), 9 of 9, once the identities are written alike.

| Case | rc.23 | rc.24 |
|---|---|---|
| `folder` | 0 0 2 0 0 0 0 0 | 0 0 2 0 0 0 0 0 |
| `own-page-links` | 0 0 0 2 0 0 **2** 0 0 | 0 0 0 2 0 0 **0** 0 0 |
| `own-page-links-same-folder` | 0 0 0 2 0 0 **2** 0 0 | 0 0 0 2 0 0 **0** 0 0 |
| `page` | 0 0 2 0 0 0 | 0 0 2 0 0 0 |
| `same-folder` | 0 0 0 2 0 0 0 | 0 0 0 2 0 0 0 |
| `section-no-place` | 0 0 0 2 0 0 0 | 0 0 0 2 0 0 0 |
| `section-variants` | 0 0 1 2 1 1 **2** | 0 0 1 2 1 1 **1** |
| `section` | 0 0 0 2 0 0 0 | 0 0 0 2 0 0 0 |
| `split` | 0 0 2 0 0 0 | 0 0 2 0 0 0 |

The three cases that differ each move a section that holds a sub-heading,
and differ at the check after `retarget --write`:

- `own-page-links` and `own-page-links-same-folder`: on rc.23 the old
  page's entry kept the carried sub-heading's anchor, so the check read
  the record as not current, exit 2, until `record-names --write`; on
  rc.24 `retarget --write` drops it with the moved heading's anchor, and
  the check exits 0.
- `section-variants`: on rc.23 the check stopped at the record not
  current, exit 2, as well as the breaches outcome row 74 states; on rc.24
  `retarget --write` drops the carried name too, so the check reads the
  record as current and reports those breaches alone, exit 1.

Each other output equals rc.23's once the cut's identities are written
alike.

## The statement read

`closing/statement-read.md` holds the read as a table, rc.23's form: each
statement, where it stands, the test or probe that holds it, the result,
and how it was read. 1,311 statements: 1,150 of the design page and 161 of
PRODUCT_DEFINITION's Reference check. Held by a test: 1,055. Held by a
probe: 107, each run. Stating no behaviour of the code: 149. Not held: 0.

What was read, as the brief asks:

- **New or changed, 137**, each read against the code and mapped by hand
  (`closing/read/table.py`, `HAND`) or by the outcome and traceability
  tables' generated mapping.
- **Read by hand, 149**: rows with rc.23's text whose holder's helpers
  changed since rc.23's freeze (`RemedyLaw`, the law bench `LawBench`, the
  table's row range; `closing/read/changed_tests.txt`) or whose text names
  a code unit that changed (`closing/changed_units.txt`, and
  `commonmark.parse` and `html_page`). Each was read against the code at
  `ad35b9e52b74504c212897e06ef89a105a8509d1`. One was not held, D224, the `retarget` row's own-link
  clause, repaired in the design by `3fb8f39595eb2dcf3b81ccd5f7fe7b81c2efc334` (Found during this
  increment), so it now counts among the new; the rest hold.
- **Read again, 712**: every other statement of a section this increment
  edited (11 sections: Core values; Laws; Move items; Names a moved
  section carries; Operational assumptions; Operations; Outcome table;
  PRODUCT_DEFINITION, Citers, names record and moves; Pages and files
  moved together; Text with no destination; Traceability), every other
  statement that names `retarget`, the names record or the parser, and
  every row a probe holds. Their text equals rc.23's, so their mapping to
  a test or probe is rc.23's, and the holder was run again on this source:
  the whole suite, 598 tests, OK, and every probe. This is not a new
  judgment of each text against the code.
- **Carried, 313**, from rc.23's read at its freeze
  `058caa64560747879504dcd697c017b1fca52814`, by reference.

Every probe of `closing/read/probes/read_probes.py` ran on the source of
`3fb8f39595eb2dcf3b81ccd5f7fe7b81c2efc334`, which equals the freeze's
(`closing/read/probes/read-probes-24-at-3fb8f39595eb2dcf3b81ccd5f7fe7b81c2efc334.txt`), with five cases
added: `sub_heading_collision`, `sub_heading_found`,
`sub_heading_renamed` and `no_record_carries_nothing` for U4, and
`resolved_not_listed` for U2. Against rc.23's runs, every output is equal
but these, each by a ruling: `sub_heading_names`, `sub_heading_cited` and
`own_link_same_folder` (U4: the carried sub-heading leaves the old page's
entry, the check after reads the record as current, and the cited
sub-heading is rewritten); `parses_by_cache` and `parses_by_cache_600`
(U1: 600 pages, 26,193 calls, 1,220 real parses and 1,220 cache entries,
so no call parsed a text twice, where rc.23 made 5,483 real parses); and
`traceability_none` (U2 and U4: two traceability rows added, 15 of 27
rows with no requirement). `names-probe.json` finds every test and code
name the page and the standard name, but for the module and file names
rc.23's also listed. `rules-reached.json`: 354 tests of the two modules,
0 failures, 0 errors; the rule `anchor` is reached 57 times (rc.23: 3),
by `SectionMoves`.

rc.23's 28 statements not held are each held now (Closed by this
increment).

## Found during this increment

- **U4's tests-first run ran four classes only.** The run on
  `76ba5de3721f831c792cdea4a07ef0082654456a`'s archive ran `SectionMoves`, `ScopeTable`, `RetargetLaws`
  and `RetargetNamesRecord`. The whole suite on `c2700b16d07cf06b0200a5eeed12a36ab94e915c` then found
  `RemedyLaw` failing: the printed remedies of rows 81, 82 and 85 that it
  cannot apply as written were not in its `NOT_MECHANICAL` list.
  `655a8d26e940ec4d9e1adeeb9849d6d5ce40c13b` lists them, after the code, and adds to `SectionMoves` the
  check's reading of the record after a name is left. Both pass on
  `c2700b16d07cf06b0200a5eeed12a36ab94e915c`; neither failed first.
- **Two design commits after their code commits.** `79d61be6e03177a3a286064498359066e02206db` (P131 and
  the law on the names record, choices 5 and 6) followed U4's code
  `c2700b16d07cf06b0200a5eeed12a36ab94e915c`, and `f3813a730bd2bba6681df30a2178ed9d7b69e4f6` (a mention maps to `out_of_frame`, choice
  9) followed U2's code `17b4f1f44628ccf41bd865a874f6a624ad574252`. Each restates the design the code
  already met. `b7ea30be6bb22b87bd620fb7e507ee30d29950fe`, the test of `f3813a730bd2bba6681df30a2178ed9d7b69e4f6`, fails on the page
  before it and passes after it.
- **U2's first bench emitted no `names_record.dropped`.** `991bb9171752ddce7d9439d84a9863f296d44b65`'s
  bench moved a page that a mention also named, so the names record kept
  the page and dropped no name. Found when the test first ran against
  declared sets, before the code commit; `0cfedd0313debb10bafa00e728bd469aaf5d18ff` gives each list a
  move of its own, and the test still fails on the earlier code with
  `AttributeError`, before any outcome is read.
- **`git stash` in the method worktree.** To commit `25968fe17d98bd6c53d53e7ee2c3dc1bbe4c469a` and
  `0cfedd0313debb10bafa00e728bd469aaf5d18ff` alone, the code change was stashed, the test committed by
  explicit path, and the stash popped at once, in the worktree on
  `release-prep/stdo-3.3`. No other branch was touched.
- **The ported cut scripts needed hand repairs.** `move_scripts.py` left
  rc.23's freeze and commit B in `rc.24/scripts/vars.sh` and rc.23's
  guard, relabelled, in `rc.24-work/cut/commit-b.sh`. Both were found
  before any step ran: `vars.sh` holds the two names blank until each is
  made (`need_full` refuses a blank), and `commit-b.sh` was rewritten.
  `s0`, `p5`, `p3`, `s10a`, `s17`, `s14`, `probe_source`, `final-checks`
  and `increment_probes` had wrong identities or patterns, repaired by
  hand before the cut.
- **One port leftover reached the cut: `s6b-repin-cases.sh`.** It replaced
  rc.22's manifest digest in the two case definitions, which, copied from
  rc.23, pin rc.23's; it matched nothing, and its `; true` let the step
  exit 0. Every later command that verifies those definitions refused for
  the digest, and phase a stopped at `s12b-reader-call`. The step now
  replaces rc.23's digest. A sweep of every token of 9 to 64 hex
  characters on a non-comment line of the cut scripts against rc.23's same
  script found no other leftover: those equal to rc.23's are fixed (the
  predecessor 3.1.0-rc.3, rc.7's and rc.10's manifests, origin/main and its
  merge, the stopped rc.11). The
  first run of `cases/`, `bootstrap/` and `repairs/` is kept in
  `rc.24-work/logs/cut-first-run/`; `rc.24-work/cut/rerun-cases.sh` ran
  `s6b`, `s7`, `s8`, `s12` and `s12b` again on the same freeze, native
  commit, tag, manager, installs and store 1, and the groups in this
  directory are the second run's, equal to rc.23's (README, the first
  paragraphs). This is a rerun of check steps, not a second cut; the
  Executive may rule otherwise.
- **`compare_groups.py` does not compare the outputs of commands whose
  names hold the predecessor's label.** It matches outputs by command
  name, so `compare`'s two commands, `catalog`'s three and `index`'s two
  printed "none" differing although `compare`'s listings say 94 members
  equal where rc.23's said 95. `rc.24-work/cmp/compare_renamed.py`
  compares those ten outputs with the label written alike
  (`compare_renamed.txt`): the two `compare` listings differ by
  `standards/PRODUCT_DEFINITION.md` alone, the rest are equal. rc.23's
  records used the same tool and described `compare` directly.
- **A search walked folders the brief excludes.** To find rc.13's
  `section_bytes.py`, a `find` ran from the candidates folder to depth 4
  with `-not -path` filters for `rc.21-work/`, `rc.22-work/`,
  `comments/codex` and `*-independent-review-*`. Such filters act on what
  `find` prints, not on where it walks, so it entered those folders,
  though it printed, read and copied nothing from them. The brief asks
  for exclusion on the input side, which only `-prune` gives. The folders
  were not opened again to check.
- **The first records commit ran under zsh.** `d24f1bed6c041d82004659f48b53db20a7c3d36e`'s `git commit`
  ran in the session's zsh; its staging, by an explicit path list, ran
  under `/bin/bash`. The brief asks for `/bin/bash`. The content is as
  staged.
- **Two short names `fullnames.py` did not write in full.** It leaves a
  token with no letter, so rc.23's design commit of outcome row 80, written
  short as nine digits, stayed short in this file and in
  `closing/statement-read.md`; it was written in full by hand
  (`99086471774a37711495bf52cd8a361e4f7fcfcd`);
  this file's path to the read's probe run named the commit short, which
  the file's own name does not, and was corrected.
- **rc.23's tests-first runner printed the wrong exit.** rc.23's
  `run-from-archive.sh` printed the exit of `basename`, always 0, in its
  summary line; each log's own unittest summary was right. rc.24's copy
  reads the exit first.
- **The release note's first draft compared against earlier candidates**
  ("where a cache of 512 …", "no output changes"). The bullets were
  rewritten before `f66724618ed74738fbab2ee1b2552dc4c80fd9bd`, relative to 3.1.0 as the note is.
- **The statement read found one statement not held; repaired.** Reading
  by hand the rows whose holder's helpers changed or whose text names a
  changed code unit found the `retarget` row's own-link clause (D224)
  saying each own link naming another target from the new place is
  re-based or kept as written, where U4 leaves a section's own link to a
  carried name held under another anchor not changed, under the rule
  `anchor`. `3fb8f39595eb2dcf3b81ccd5f7fe7b81c2efc334` sets that link aside in the clause, decided as
  every citation of the carried name is, and states the renamed sub-heading
  (choice 4b). Design only; the code already did both. The whole suite and
  the read's probes ran again on `3fb8f39595eb2dcf3b81ccd5f7fe7b81c2efc334`.
- **The check's alias remedy at a heading renamed on another page.** At a
  citation of a renamed sub-heading's earlier anchor after its section
  moved (probe `sub_heading_renamed`), and at outcome rows 81 and 85, the
  check's message says "where the heading was renamed, write its earlier
  anchor as an alias … on the line directly after it in" the old page,
  which no longer holds the heading; "otherwise cite a heading or id it
  holds now". The remedy is conditional in words, as the printed-remedy
  law allows, and `RemedyLaw` lists rows 81 and 85 among the remedies it
  cannot apply as written. The message is the check's, unchanged by this
  increment; whether it should name the page the section went to is for
  the owner. Not built.
- **An ordinal note.** The carrier section's case table said "as the line
  above" twice; the design pages check read two ordinal notes. Repaired by
  `9452134f81ac0117ee46ac30f48aadef590f78d2` before the freeze.
- **The read's first probe run.** On `ad35b9e52b74504c212897e06ef89a105a8509d1`'s archive `one_parser`
  stopped for want of `pyproject.toml`, which the archive did not hold,
  and the rules probe errored in 53 payload tests that read pages outside
  the archive. `pyproject.toml` was extracted from the same commit into the
  archive and the rules probe ran on the worktree, refused unless clean at
  that commit; the run was made again whole.
- **The records directory left the worktree for rehearsal 1.** The
  rehearsal's build refuses a worktree that is not clean; this directory,
  holding only the five freeze tools, was moved to
  `rc.24-work/records-hold/` for rehearsal 1 and the read's rules probe
  and moved back before the freeze commit.
- **The commit trailer.** This increment's commits end with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, as the brief
  asks.

## Closed by this increment

- **U1, the parser cache (D023)**, rc.23's statement read: closed by
  `9988f93a961c36a5a4ecaa0a7308747baf0a119f` to `7b753d338f402ca555ea4b97433ba17043688359`.
- **U2, no core value in any report (D232, D233, the odd ids D235 to D275,
  D387)**: closed by `6d9dec508149b23aa20a692c34ef0d716314c53b` to `b7ea30be6bb22b87bd620fb7e507ee30d29950fe`, as design: the Core
  values section maps each declared outcome once, and a report states the
  domain outcome only.
- **U4, a moved section's sub-heading anchors stay in the old page's entry
  (D226, D320, P131)**: closed by `970ee245d012f95de688a55c76d88a875761378a` to `655a8d26e940ec4d9e1adeeb9849d6d5ce40c13b`.

## Carried from rc.23

Every section below is rc.23's list as it stood, rc.23's own sections renamed as carried and the sections it
carried from earlier cuts under the headings it gave them. A records path in a section carried from rc.23,
such as `increment-probes/` or `closing/`, is in rc.23's directory,
[`../STDO_3_3_RC23_2026-12-06/`](../STDO_3_3_RC23_2026-12-06/README.md), unless it names rc.24; a path in a
section rc.23 carried from rc.22 is in rc.22's, as rc.23 says. rc.23's three groups of statements not held,
U1, U2 and U4, are closed by this increment (Closed by this increment).

## The ninth increment in rc.23: the Executive's items 1 and 2, carried

rc.23 holds two items of the Executive's brief for this increment:

- **Item 1.** `stdo retarget` of a moved page or section re-bases its own
  relative links whether or not anything cites it. rc.22 re-based the own
  links only of a text that a citation of the old place led to, so a
  section moved by hand that nothing cites kept its own links dead after
  `retarget` (rc.22's Found during this increment, carried below). The
  brief asked for the cases of a moved page, a moved folder and a section
  moved within its page's folder, each with nothing citing it, for outcome
  rows, and for the law that `retarget` rewrites enough to cover the own
  links of an uncited moved text.
- **Item 2.** Before the freeze, every statement of the reference tooling
  page and every sentence of PRODUCT_DEFINITION's Reference check read
  against the code, each held by a test or a probe, recorded in
  `closing/statement-read.md`; each statement not held repaired where the
  repair is small and changes no ruling, and listed here with its size
  otherwise.

These are the Executive's rulings, built, for the owner to overrule. The
choices this increment made inside them are listed below (This increment's
choices).

### What was built, design first, then failing tests, then code

- `68d28c43907fc28512b38923f3c8d685a1153aac`, the design of item 1 (`reference-tooling.md`): the
  `retarget` row and Pages and files moved together say that the move finds
  the moved text, not its citers: the new page whole; the section under the
  new anchor; where no new place is named, the section under the moved
  anchor at the one other page that holds it now, or, for a page split, each
  section the names record lists under the old page at the one other page
  that holds its anchor now; whether or not anything cites the page or
  section. A section moved within its page's folder needs no re-base. A
  folder's move re-bases no link of a page in it; the page's own move, which
  the names record's line names, does. The law that `retarget` rewrites
  enough covers each own link of the moved page or section. Outcome rows 73
  to 78.
- `93072ce8cc934eaba372bc39fae49f8ea7c9c906`, the tests, written first: rows 73 to 78, the law that
  `retarget` rewrites enough read from the move's arguments and the pages
  (an oracle of the moved text's own links, not the plan) over every move,
  with the moves that hold own links asserted reached; `RemedyBench` fills
  `<new page>` for a page in a moved folder; the new rows' by-hand remedies
  listed in `NOT_MECHANICAL`. Run from a `git archive` of this commit,
  whose source equals `12683249ecfea77bf121f96af0a48484ab803ff6`'s, rc.22's records commit
  (`tests/tests-first-archive-93072ce8c-*.log`): the outcome table fails at
  the `retarget` cells of rows 73, 74 and 78, and the law that `retarget`
  rewrites enough at rows 73, 74 and 78 and at its reached set; `RemedyLaw`
  passes. Each fails for the stated reason: on the earlier code the
  section's own link stays as written, dead from the new place, since no
  citation leads `retarget` to the moved section. Rows 75 to 77 pass on the
  earlier code, as they should: a page's own move was already re-based (its
  names record entry names it), a folder's move re-bases nothing, and a
  section moved within its folder needs no re-base.
- `93219a4f7f23ab4582fbfd6a2235dfd8729fbaa3`, the code: `retarget._own_links` finds the receivers by the
  move. Whole suite: 595 tests, OK.
- `3b57baa16e1781ff8ea309797050f25f740892fe`, `b0c8af8f4a0fc03c13a1b2d164caccd3921fc78b`, `9e66fb739eaa2b40d60882763d5f6ba1ff235185`: the statement read's first repair,
  U3 (Found during this increment). The design: a moved section's own link
  to its old page names, from the new place, the old page, save one whose
  fragment is the moved heading's anchor or a name the section carried,
  which the old page no longer holds and the page the section went to
  holds: that one names the page the section went to. Outcome row 79. The
  tests, written first (`tests/tests-first-archive-b0c8af8f4-*.log`): the
  outcome table fails at row 79's `retarget` cell, and the law at row 79
  and its reached set; `RemedyLaw` passes. The code; whole suite 595 tests,
  OK.
- `ffa305e6030a9c0b9debe798a7401113d23c01fe`, design wording: the Tests sentence names "outcome row 79" in
  full, where "row 79" drew an ordinal note in the design pages check.
- `2f009ddd8147677c2639421f8df1249c8b1d17ff`, the release note: one bullet, and the Size table recounted
  (325,010 words in 80 files; `standards/` 292,119 in 67, unchanged).
- `716f748a94dde6f2a462186cd2283bad76d45b71`, the version 3.3.0-rc.23; `d542cd17b8bc429841c43f576bfd1512299e7356`,
  `releases/3.3.0-rc.23/`, rc.22's tools with the version set; the 46 tool
  tests pass. Rehearsal 1 ran on `d542cd17b8bc429841c43f576bfd1512299e7356`.
- `99086471774a37711495bf52cd8a361e4f7fcfcd`, `c3a554eaef52394c5d8025deff79772306e30bfa`, `fd84850843f09436830dd38611e18fe9bd3d7b46`: the statement read's second
  repair, the same rule within the section's own folder (Found during this
  increment). The design: outcome row 80, row 79's case with the section
  moved to another page of its own folder; the Tests sentence and the
  traceability Test cell name outcome rows 73 to 80. The tests, written
  first (`tests/tests-first-archive-c3a554eae-*.log`, the archive's source
  equal to `d542cd17b8bc429841c43f576bfd1512299e7356`'s): the outcome table fails at row 80's `retarget`
  cell, and the law at row 80 and its reached set; `RemedyLaw` passes. The
  code: `_own_links` skipped every receiver in the old page's folder; the
  skip now holds for moves other than a heading's. Whole suite 595 tests,
  OK (`rc.23-work/logs/dev/whole-suite-row80.log`). Rehearsal 2 ran on
  `fd84850843f09436830dd38611e18fe9bd3d7b46`.

The test count stays 595: the new rows are cases of the existing table and
law methods, and no test method was added or removed
(`closing/test_ids.txt`).

## rc.23's choices, carried, for the Executive or the owner to overrule

1. **Which text is the moved text.** The move names it, not its citers:
   the new place where one is named; where none is named, the one other
   page that holds the moved anchor now; for a page split by hand, each
   section the names record lists under the old page, at the one other page
   that holds its anchor now. Where two other pages hold the anchor, or
   none, nothing is re-based, and the check keeps reporting what is dead.
   A folder's move moves no page text of its own: a page in it is re-based
   by its own move, the command the names record's line names, as the
   `folder` case shows.
2. **A moved section's own link to its old page (U3).** In outcome row
   79's case, item 1's code made the section's links to its old page name
   the page the section went to, which changes what they name (Found during
   this increment). The rule keeps such a link naming the old page, save one
   to the moved heading or to a name the section carried, which the old
   page no longer holds and the new page holds: that one names the new
   page. The rule is the page's, added in this increment (outcome rows 79
   and 80). PRODUCT_DEFINITION's Reference check is unchanged: its sentence
   that each relative link of the moved page or section names from the new
   place what it named from the old holds under the rule, the moved heading
   and a carried name being now at the new page; the release note's bullet
   states the rule.
3. **Within the old page's folder, only a heading move re-bases.** A page
   moved within its folder, or a folder's move, leaves every own link as
   written, since each names from the same folder what it named. A
   section moved to another page of its own folder has its links to the
   moved heading and to a carried name re-based to the new page (outcome
   row 80); its other links are untouched.
4. **The sub-heading anchors a moved section carries stay in the old
   page's entry (U4), as on rc.22.** After `retarget` of a section holding
   a sub-heading, the check reads the record as not current, exit 2, until
   the next `record-names --write` drops the uncited anchor (outcome rows
   79 and 80, the `own-page-links` cases). Repairing it needs a ruling
   (The statement read, U4); it was not built.
5. **The probe source is rc.20's.** rc.22's probe source is in
   `rc.22-work/`, which the brief forbids touching; rc.20's,
   `rc.20-work/cut/probe-src-rc20`, with `3.3.0-rc.20` written
   `3.3.0-rc.23`, is the same bytes, since rc.21's and rc.22's were each
   made from the one before with the version alone written anew
   (`probes/PROBE_SOURCE.json` and rc.20's to rc.22's records).
6. **How the statement read counts.** A statement is a prose sentence, a
   list item's sentence, a quoted message or a table cell, a totality cell
   split at its semicolons. An outcome row's Form → target cell is counted
   as stating no behaviour: it is the case the row's test builds. Four
   statements were first held by reading the source: the traceability
   table's "none" rows, the one parser the manager's `pyproject.toml`
   names, no network use, and no comparison of a generated region with
   what its writer would write. Each is now held by a probe that runs
   (`closing/read/probes/read-probes-13-at-fd8485084.txt`); the network
   probe refuses and counts socket connections while the four operations
   run, which shows no attempt on those cases, not on every input.
7. **The reference time for the final sweep** of earlier candidates is
   07:15:00 on 6 December, after rc.22's records commit `12683249ecfea77bf121f96af0a48484ab803ff6`
   (07:13:13) and before `rc.23-work/`'s first folder (07:17:51);
   `rc.21-work/` and `rc.22-work/` are not swept, as the brief asks.
8. **A short commit name refuses.** The cut's `vars.sh` holds the freeze
   and commit B unset until each is made; every step that reads one stops
   unless it is a full 40-character name (`need_full`), and
   `s14-records.py` asserts it for commit B. rc.22's slip, short names in
   `vars.sh`, cannot recur silently.

## rc.23's item 1, before and after, carried

The probe `D/scripts/uncited_moves.py`, nine cases, each in its own copy of
the Product the agent route left, nothing citing the moved text, ran on
installed rc.22 through a wrapper of rc.22's installed manager and store 1
with its home and scratch in `rc.23-work/before/`
(`increment-probes/uncited-moves/before-rc22/`) and on installed rc.23
through `D/bin/stdo-private` (`increment-probes/uncited-moves/`). Each
case writes its pages, records the names, moves the text by hand, checks,
runs `retarget` as a dry run and with `--write`, and checks again; the two
`own-page-links` cases then write the names record and check once more.
Each step's exit, in order:

| Case | rc.22 | rc.23 |
|---|---|---|
| `section`: a section moved by hand to a page in another folder, the new place named | 0 0 0 2 0 0 1 | 0 0 0 2 0 0 0 |
| `section-no-place`: the same, `retarget` naming no new place | 0 0 0 2 0 0 1 | 0 0 0 2 0 0 0 |
| `split`: a page split by hand into a page in another folder, the page removed, no new place named | 0 0 2 0 0 1 | 0 0 2 0 0 0 |
| `section-variants`: the section holding a link dead before the move, a link to a file moved with it and a path in angle brackets in a sub-heading's words | 0 0 1 2 0 0 2 | 0 0 1 2 1 1 2 |
| `own-page-links`: the section's links to its own page, another heading, the page whole, its heading and a heading inside it, moved to another folder | 0 0 0 2 0 0 2 0 1 | 0 0 0 2 0 0 2 0 0 |
| `own-page-links-same-folder`: the same, moved to another page of its own folder | 0 0 0 2 0 0 1 0 1 | 0 0 0 2 0 0 2 0 0 |
| `page`: a page moved by hand to another folder | 0 0 2 0 0 0 | 0 0 2 0 0 0 |
| `folder`: a folder moved by hand into another folder, then the page's own move the names record's line names | 0 0 2 0 0 0 0 0 | 0 0 2 0 0 0 0 0 |
| `same-folder`: a section moved to another page of its own folder | 0 0 0 2 0 0 0 | 0 0 0 2 0 0 0 |

The failure the brief names reproduces on rc.22 only for a section moved
to another folder: `section`, `section-no-place`, `split`,
`section-variants` and `own-page-links`. There `retarget` prints "nothing
to rewrite", exit 0, and the section's own link stays dead, so the last
check fails (exit 1), or, in `section-variants` and `own-page-links`,
stops at a names record that is not current (exit 2) with the dead links
reported. The three cases the brief names, a moved page, a moved folder
and a section moved within its page's folder, already end at 0 on rc.22: a
page's own move was re-based there, since the names record's entry names
the page; a folder's move re-bases nothing, and the page's own move does;
and a section within its folder needs no re-base. They stand as outcome
rows 75 to 77 and pass on rc.22's code and on rc.23's alike.

On rc.23, `retarget` finds the moved text by the move and re-bases its own
links: `section`, `section-no-place` and `split` end at 0 breaches. In
`section-variants` the dry run and the write exit 1, as outcome row 74
says: the dead link is re-based and stays reported, the file's link
resolves as written and is listed, and the path in angle brackets in a
sub-heading's words is not changed, listed and reported; the last check
stops at the record (exit 2), since the sub-heading's anchor stays in the
old page's entry (U4). In the two `own-page-links` cases the links to the
moved heading and to the carried sub-heading name the new page and the
others keep naming the old page (U3's rule); the check after `retarget`
stops at the record for the sub-heading's anchor (U4, exit 2), and after
the next `record-names --write` it is 0. On rc.22 the same-folder case's
link to the carried sub-heading stayed dead (the check after `retarget`,
exit 1, and the last check, exit 1).

`increment-probes/section-moved/`, rc.22's probe of its Found item, now
shows the section's own link re-based and the check at 0 breaches, where
rc.22's `retarget` printed "nothing to rewrite" and the link stayed dead.

## rc.23's statement read (item 2), carried

`closing/statement-read.md` holds the read as a table: each statement,
where it stands, the test or probe that holds it, and the result. 1,230
statements: 1,069 of the design page and 161 of PRODUCT_DEFINITION's
Reference check. Held by a test: 962, of which 270 are cells of the outcome
table that `ScopeTable.test_each_row_on_real_files` asserts one by one. Held
by a probe: 101, each run. Stating no
behaviour of the code: 139. Not held: 28, in three groups below, each
listed with its size; none was repaired, since each changes a ruling or is
larger than a few lines and one test. The read repaired two statements'
failures in this increment, each design first, then a failing test, then
code: U3 (`3b57baa16e1781ff8ea309797050f25f740892fe` to `9e66fb739eaa2b40d60882763d5f6ba1ff235185`) and the same rule within a folder
(`99086471774a37711495bf52cd8a361e4f7fcfcd` to `fd84850843f09436830dd38611e18fe9bd3d7b46`); both are listed under Found during this
increment. Every probe ran on the source (`closing/read/probes/`); the
runs on the source the freeze holds are `read-probes-12-at-fd8485084.txt`,
every earlier case again, whose outputs equal the run on `d542cd17b8bc429841c43f576bfd1512299e7356` but
for timings and the repaired same-folder case, and
`read-probes-13-at-fd8485084.txt`, five probes added last: four for the
statements first held by reading the source, and one for U2, which reads
the four operations' JSON output for a core value. The probes are the read's
own; the cut's increment probes run item 1's cases on the installed cut.

- **U1, the parser cache (D023), medium, a ruling.** The page says each
  page on a declared surface is read and parsed once per run. The parser's
  cache (`commonmark.py`, `functools.lru_cache(maxsize=512)`) holds 512
  texts: a run over more parses some again. The probe `parses_by_cache_600`
  wrote 600 pages, about 607 texts, and counted 5,483 real parses for
  26,193 calls; with 3 pages, 26 parses for 26 texts. The cost stays linear
  in the bytes. The repair is either an unbounded cache, one line, whose
  memory grows with every text a long-lived process parses, or a cache
  scoped to one run, which changes how the readers share the parser: a
  design change. Or the page states the bound. Which one is a ruling.
- **U2, no core value in any report (24 statements: D232, D233, the odd
  ids D235 to D275, and D387), medium to large, a ruling.** The page maps
  each outcome of the four operations to a value of FOUNDATIONS, Results
  (`satisfied`, `falsified`, `indeterminate`, `out_of_frame`,
  `invalid_basis`, or none for a mention) and says the domain outcome stays
  in the report beside the core value. No report or JSON output of
  `check-references`, `--cited`, `record-names` or `retarget` carries a core
  value (probe `core_values_absent`: no key or string value of the four
  JSON outputs names one, and neither module's source does). The repair adds one to every entry and summary of four
  operations, with tests for each value, and changes the output every
  consumer reads; or the page restates the mapping as one a consumer
  derives, a design change. Either is a ruling.
- **U4, a moved section's sub-heading anchors stay in the old page's entry
  (D226, D320, P131), small in code, a ruling.** The law on the names record
  and PRODUCT_DEFINITION say the old page's entry loses each name the move
  carried, a moved heading's anchor or a name of the old page that the new
  place now holds. For a section move only the moved heading's anchor
  leaves; its sub-heading anchors stay until the next `record-names
  --write` drops them, so after `retarget` the check reads the record as
  not current, exit 2 (probe `sub_heading_names`; outcome rows 79 and 80;
  the `own-page-links` cases of item 1). Where another page cites the
  sub-heading, `retarget` does not rewrite that citation, which stays dead
  with the name kept (probe `sub_heading_cited`). Dropping the carried
  names is about two lines in `retarget.retarget`'s drops loop and one
  test; whether `retarget` should also rewrite the citations of a carried
  sub-heading, and whether a drop of a cited carried name is refused or the
  name moves, are rulings, so it was not built.

## Found at rc.23, carried

- **U3: a moved section's own link to its old page.** The statement read
  found that, in outcome row 79's case, a section whose own text links to
  its old page's other heading, to the old page whole, to its own heading
  and to a heading inside it, item 1's code (`93219a4f7f23ab4582fbfd6a2235dfd8729fbaa3`) made the links
  to the old page name the page the section went to: the link to the other
  heading turned dead, and the link to the page whole named the new page
  (`tests/tests-first-archive-b0c8af8f4-ScopeTable.log`). In the probe
  `own_link_to_old_page`, whose section links to no heading it carries,
  they kept naming the old page on that code too
  (`closing/read/probes/read-probes-1.txt`). It was repaired in this
  increment (choice 2): unheld on rc.22, where nothing was re-based for an
  uncited section, and on `93219a4f7f23ab4582fbfd6a2235dfd8729fbaa3`; held from `9e66fb739eaa2b40d60882763d5f6ba1ff235185`.
- **U3's rule within the old page's folder.** The read then found the rule
  not held for a section moved to another page of its own folder:
  `_own_links` skipped every receiver in the old page's folder, so the link
  to a heading the section carried kept naming the old page, dead
  (`closing/read/probes/read-probes-11-same-folder.txt`). Repaired as
  outcome row 80 (`99086471774a37711495bf52cd8a361e4f7fcfcd`, `c3a554eaef52394c5d8025deff79772306e30bfa`, `fd84850843f09436830dd38611e18fe9bd3d7b46`).
- **Commits after the version and tools commits.** The row 80 repair came
  after `716f748a94dde6f2a462186cd2283bad76d45b71` (the version) and `d542cd17b8bc429841c43f576bfd1512299e7356` (the release tools), and
  after rehearsal 1; rehearsal 2 ran on `fd84850843f09436830dd38611e18fe9bd3d7b46`. The design wording
  commit `ffa305e6030a9c0b9debe798a7401113d23c01fe` came after the U3 code commit `9e66fb739eaa2b40d60882763d5f6ba1ff235185`. Neither
  changes the order the brief asks within a repair: design, failing test,
  code.
- **Code drafted before its tests commit.** Item 1's code was drafted in a
  scratch copy (`rc.23-work/draft3/`) before `93072ce8cc934eaba372bc39fae49f8ea7c9c906` was committed. The
  tests-first logs are runs from a `git archive` of each tests commit,
  whose source equals the code before it, so they show the tests failing on
  the earlier code.
- **An ordinal note.** The Tests sentence first named "row 79", which the
  design pages check read as an ordinal note; `ffa305e6030a9c0b9debe798a7401113d23c01fe` writes "outcome
  row 79".
- **The ported cut scripts needed hand repairs.** `move_scripts.py`, which
  moves rc.22's scripts one candidate on, left an escaped `rc\.21` in
  `s0-setup.sh`'s `sed`, moved historical labels in comments, turned rc.21
  into rc.22 in the final checks' folder list, dropping rc.21, and left
  rc.21's identities (manifest `de1d91e4…`, commit B `6d532fe47cf4f297503739ccb62e1e8d3b77e869`) as the
  predecessor's in `p3`, `p5`, `s6b`, `s14`, `s17` and
  `port_release_tools.py`. Each was repaired by hand with a replacement
  whose count was asserted, before rehearsal 1.
- **A rehearsal tool slip.** Rehearsal 1's first runtime bundle copied
  rc.20's `VERSION`; the rehearsal build now calls the cut's
  `runtime_bundle.py`. `compare_dirs.py`'s label pattern read rc.19 and
  rc.20; it reads rc.22 and rc.23 now, and writes rehearsal scratch paths
  alike.
- **Shell slips with no effect on any output.** Two edits were refused by
  the editing tool because the file had not been read in the session; each
  was made after reading it. A `grep` given a pattern held in a zsh
  variable was not split into words and ran again under `/bin/bash`. A
  BSD `sed -n "…,+30p"` range failed and was not used.
- **The cut's step runner was not executable.** Phase a's first attempt
  stopped at its first step with "Permission denied" from the shell, a file
  mode (`rc.23-work/cut/step.sh` was 0644), not a refusal of the
  permission system; no step ran
  (`rc.23-work/logs/phase-a-attempt-1-step-not-executable.log`). The mode
  was set to 0755 and phase a ran from its start.
- **The manifest asset has no `.sha256` file.** Phase b read the manifest's
  digest from one; with none, `rc.23-work/cut/phase.sh` hashes the
  manifest's bytes, as `p5-run.sh` already did.
- **Commit B holds 18 paths, not rc.22's 20.** `commit-b.sh` first refused,
  since the worktree's changes were not rc.22's commit B paths: the two
  indexes' `SOURCE-DELTA.json` did not change. Each records the indexes'
  rule changes against rc.7's indexes by the standards' line digests, and
  `standards/` is byte-equal at rc.22's freeze and this one, so the rebuilt
  deltas equal rc.22's. `commit-b.sh` now leaves those two out and stops
  if `standards/` differs between the two freezes; nothing was staged by
  the refused run.
- **The old-shape probe's output name.** `rc.23-work/cut/old-shape.sh`
  writes `old-shape.txt`; `copy_outputs.py` copies it under rc.22's
  recorded name, `increment-probes/withdrawn-old-manager-record.txt`, and it
  equals rc.22's.
- **The commit trailer.** This increment's commits end with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, as the brief
  asks.

## Closed at rc.23, carried

- rc.22's Found during this increment item, "`retarget` of a section moved
  by hand, which nothing cites, does not re-base the section's own link",
  and rc.22's prepublication record's matching line under Not qualified:
  item 1 builds it (outcome rows 73 to 78; on the installed cut,
  `increment-probes/uncited-moves/`, and `increment-probes/section-moved/`).

## Carried from rc.22

Every section below is rc.22's list as it stood, rc.22's own sections renamed as carried and the sections it
carried from earlier cuts under the headings it gave them. A records path in a section carried from rc.22,
such as `increment-probes/` or `closing/`, is in rc.22's directory,
[`../STDO_3_3_RC22_2026-12-06/`](../STDO_3_3_RC22_2026-12-06/README.md), unless it names rc.23; a path in a
section rc.22 carried from rc.21 is in rc.21's, as rc.22 says.

## The one-step removal in rc.22: the owner's decision and the Executive's ruling, carried

rc.22 is the first cut that holds the one-step removal. Two decisions make
it:

- **The owner's decision of 6 December** ("going with recommendations"):
  removing a declaration withdraws the id in one step. It was built after
  rc.21 was cut, at `619908b36e58988f9239e8e814dee58caac92080`, uncut until now. This increment verified it
  and did not rebuild it (below, The owner's decision, verified).
- **The Executive's ruling for rc.22, item 1**, extending that decision to
  every name the record keeps. A heading's anchor or alias, or another `id`
  or `name` attribute, that its page no longer holds, and that nothing
  outside a record cites, leaves the record at the next `record-names
  --write`, listed, with no `--drop`. A name still cited stays recorded, and
  its citation is the dead citation the check reports. Names need no
  withdrawn list. Without `--write` the same changes are listed. Before the
  write, the check reads the record as not current and names each id and
  name that would leave and the command. `--drop` stays valid.
- **The Executive's ruling for rc.22, item 2**: the not-current message
  gives both ways in one sentence: the command that withdraws or drops them,
  and, where one was removed by mistake, writing its line back.

These are the Executive's rulings, built, for the owner to overrule. The
choices this increment made inside them are listed below (This increment's
choices).

### What was built, design first, then failing tests, then code

- `e88e31aa2f8c6747e91dffdfe4847ca7e0ab7206`, the design (`reference-tooling.md`): a new section, Names a
  page no longer holds, with a table of what is kept and what leaves; one
  predicate, `reference_binding._droppable`, for the command and the check,
  as `_withdrawable` is for ids; the mention rule, the renamed heading, the
  merged record and `retarget`; and a gone page keeping its entry. The
  `record-names` and check rows, the law on the names record, the
  Names-record states table's last column (now "an id no page whose names
  the record keeps declares, or a name its page no longer holds, nothing
  outside a record citing it"), the message row's clause on both ways, and
  outcome rows 56 and 63 rewritten and 65 to 71 added.
- `a297ffc49576ae330eec683ba9c0b9ec3621d6fa`, the tests, written first: `NamesAPageNoLongerHolds` (11
  tests), outcome rows 56, 63 and 65 to 71, `RemedyLaw` applying both ways
  the not-current reason gives (`RemedyBench.both_ways`), `RecordStates`
  deriving the new column, and `WithdrawnIds` and `BasisNamesAcrossAMove`
  brought to the rule. Run from a `git archive` of `a297ffc49576ae330eec683ba9c0b9ec3621d6fa`, whose source
  equals `e8cdba5c48b60ac810d93d2bf83859376f93692f`'s (the head after rc.21's records, which holds the
  owner's withdrawal), by `tests/run-from-archive.sh`
  (`tests/tests-first-archive-a297ffc49-*.log`):
  `NamesAPageNoLongerHolds` 8 failures and 1 error in 11 tests;
  `WithdrawnIds` 7 failures in 11; `BasisNamesAcrossAMove` 1 in 5;
  `DesignCodeUnits` 3, the three places the design names `_droppable`;
  the outcome table 10 failing cells, rows 56, 63, 65, 66, 67 and 69;
  `RemedyLaw` 1, rows 56 and 71 among the rows it lists; `RecordStates` 2,
  the new column's readable and merged cells. Each fails for the stated
  reason: the earlier code keeps the gone anchor ("keep, no longer held
  and reported by the check"), reports it at the record's line instead of
  reading the record as not current, and its reason gives no written-back
  way. The error is the five-names test, which finds no not-current reason
  on the earlier code. Two `NamesAPageNoLongerHolds` tests pass on the
  earlier code, as they should: a page no surface reads keeps its entry,
  and `retarget` drops no name outside the pages its move names. Outcome
  rows 68, 70 and 71 pass there too: a cited renamed heading, a page
  removed and two pages moved together behave as before.
- `152e8b777756265a62caf0c7ff85a93d576d127e`, the code: `reference_binding._droppable`, its use in
  `record_names` and `check_references`, and `_not_current`, which builds
  the reason. Six earlier tests that asserted rc.21's rule for a name are
  brought to this one in the same commit (named in the commit message).
- `2418d15670085fb3b2aa464a5daa615cea3e362a`, PRODUCT_DEFINITION's Reference check and the release note's
  one-step bullet, now one bullet for ids and names; the Size table
  recounted (324,941 words in 80 files; `standards/` 292,122 in 67).
- `14a7245857a60b0206647fb0163da69a8cc508cf`, the v3 names record made current (the new section's anchor).
- `cdd1de4f0dd422d51a7ee712608f83c2e56d4de2`, one docstring.
- `1385becc86e619ef51e5b181910093db6b520c4c`, the version; `0f950c562df818f45b05e47ead530da56c02b89b`, `releases/3.3.0-rc.22/`.
- After rehearsal 1, one repair in the same order. Rehearsal 1's probe
  `a09` showed the check and `record-names` disagreeing: with another page
  of the Product holding an anchor line a blank line below its heading
  (`C03-alias-anomalies.md`), the check reported two uncited numbered
  anchors at the record's line with `--drop`, while the plain write dropped
  them unasked. The check added each page it reads and then reports to the
  same map `_citers_outside_records` reads, before the predicate ran, so the
  predicate found "its citers cannot all be listed" in the check alone.
  The owner's id withdrawal had the same divergence on its check side.
  `6acafd5a524faff3784ff593b42354822100190d`, the design: both read the pages as `_read_pages` reads them,
  and outcome row 72. `ac57f256355eaae0b7d92f4ac05bc9f7b287dd3b`, the test, written first: row 72 fails on
  the earlier code at the check's cell, which reads "reasons [], at the
  record [the anchor, REQ-LOAN-002, the anchor]" on the whole Product and on
  the two pages named, and `RemedyLaw` fails with row 72 missing from the
  rows it applies (`tests/tests-first-archive-ac57f2563-*.log`; the
  archive's source equals `0f950c562df818f45b05e47ead530da56c02b89b`'s). `aa7f44eddb236c5fe097fc642c7f980f5b3f9047`, the code:
  `check_references` keeps its own `invalid` map, a copy of
  `pages.invalid`. The predicate is unchanged; only its input is.
- `2e746439c1b7aa92ef903e218b424b0455be481b`, the Reference check section: the `--drop` sentence no
  longer restates the condition its refusal clause gives. It also dropped
  the literal `--drop <standard>#<anchor>`, which
  `BasisNamesAcrossAMove.test_the_rule_is_stated` reads; the whole suite
  found it, and `a9e550a82c11dae2dfa8ccc284184ca6a07790f3` keeps the three forms: "`--drop
  <page>#<anchor>`, `--drop <standard>#<anchor>` and `--drop <id>` drop a
  name or id at once; a drop of one still cited is refused with its
  citers, and nothing is written", `--drop <page>` no longer repeated from
  the sentence before. The Size table recounted (324,938 words in 80 files;
  `standards/` 292,119 in 67).
- `1075f03b48495fe0f144f6855998830c2483b08d`, design wording after the code commit: outcome row 72 first
  named its case "Row 65's removal", which the check read as an ordinal
  note on the design page; the row now states the case in full. No
  behaviour changed; it is out of the brief's order and listed as a
  slip.

## rc.22's choices, carried, for the Executive or the owner to overrule

1. **A mention keeps no name; citations alone decide.** A heading's anchor
   that only a mention names (a code span, a comment, a path the check
   does not read) is dropped at the next write, as one nothing names is.
   Two reasons: `retarget`'s heading move already drops a moved anchor
   while a mention names it, so keeping it here would be a second rule;
   and an anchor kept for a mention would need `--drop` again, two steps
   where the ruling asks for one. The mention stays where it is, and the
   check does not read it. Evidence: `heading-id-cases/mention-only.txt`
   (outcome row 69).
2. **A gone page keeps its entry.** A page no declared surface reads now,
   moved or removed by hand, keeps its entry until `stdo retarget` moves it
   or `--drop <page>` drops it, and stays a breach at the record's line;
   only its ids leave, by the owner's rule. The reason is `retarget`: it
   reads the entry to tell a page that moved from one never there
   (`retarget._own_links`, `_Moved.unknown`). Two pages moved together by
   hand, the second cited only by the first's own link: with the second's
   entry dropped before `retarget` of the first, that own link is re-based
   to the old place and turns dead (`moved-together/dropped.txt`); with it
   kept, the link is left as written and stays live
   (`moved-together/kept.txt`, outcome row 71). A gone page is reported
   anyway, so its entry costs no silent state.
3. **A merged record needs two writes, as for ids.** While the record holds
   conflict marks, `cited_by` cannot list every citer, so the predicate
   keeps the name; the repair writes a readable record, and the next write
   drops it (outcome row 63's merged case,
   `NamesAPageNoLongerHolds.test_a_merged_record_keeps_the_name_and_the_next_write_drops_it`).
4. **The written-back clause says "keeps it".** The reason ends "..., or,
   where it was removed by mistake, writing its line back as the page's
   history holds it keeps it". "Keeps it" was chosen over "after which the
   record is current", which is untrue where the record lacks other names.
   It is left out where only names of the basis would leave, since the
   basis is no page the Product writes.
5. **A basis name's reason in `record-names`' output** is "the basis no
   longer holds it, and nothing outside a record cites it"; a page name's
   is "its page no longer holds it, and nothing outside a record cites it".
6. **An explicit `--drop` of a name the write would drop anyway** is
   accepted and listed as dropped; `--drop` of a name not recorded, or
   already gone from the record, is refused, exit 1, and nothing is
   written, as before. The cost: a name now leaves at any write, so a
   later `--drop` list that names it is refused whole, and the other drops
   in it are not made. rc.21's probe `withdrawn-reuse`, run unchanged on
   rehearsal 1, shows it: its list named an anchor the first write had
   dropped, the write was refused, `REQ-LOAN-002` was never withdrawn, and
   its later redeclaration passed unreported
   (`rc.22-work/reh1/increment/withdrawn-reuse.txt`). The reviewer case
   `withdrawal-page-removed` exits 1 at its explicit drop for the same
   reason, the id withdrawn by the write before. The probe now runs the
   write the not-current reason names after the refusal (choice 11), and
   the redeclaration is then reported. Accepting an already-gone name as
   a listed no-op would remove the cost and hide a mistyped name; the
   refusal was kept.
7. **The check's message at a cited gone name still names `--drop`.** At
   the record's line, the message for a name still cited says to repair
   the citers `--cited` lists "and drop it here with `stdo record-names
   ... --drop ...`". After the citers are repaired, the plain write drops it
   too. The message was not shortened, since `--drop` stays valid.
8. **Cost.** `_droppable` lists the citers of each gone name once, by
   `cited_by`, as `_withdrawable` does for each gone id: one pass per gone
   name per write or check. On the v3 Product the record is current, so the
   cost there is nil.
9. **"its line" for a numbered anchor.** Outcome row 56's leftover numbered
   anchor (`2-notes`) is the anchor of a heading whose line was rewritten,
   not removed; "writing its line back" there means the heading's earlier
   line. The reason does not say which line; the history does.
10. **The check's input to the one predicate, which reaches the owner's id
    path.** `aa7f44eddb236c5fe097fc642c7f980f5b3f9047` changes what `_withdrawable` sees in the check, not
    the predicate: a page the check reads and then reports for an anchor
    line out of place no longer keeps an uncited id held in the check while
    the write withdraws it. Before this, such a Product's check reported the
    id at the record's line with `--drop` and the write withdrew it, the
    same disagreement as for names. The owner's code of `619908b36e58988f9239e8e814dee58caac92080` was not
    rebuilt; its check-side input was repaired, and this is the Executive's
    to overrule.
11. **The probes that follow the record's message follow the not-current
    reason too.** rc.21's probe `a09` and reviewer case `numbered-taken` run
    the `--drop` a breach at the record's line names. On rc.22 an uncited
    gone name is no such breach, so each now runs, where no breach names a
    drop, the write the record's not-current reason names; `withdrawn-reuse`
    runs that write after its explicit drop is refused, a name the drop
    names having left at an earlier write. Each change is marked "rc.22" in
    its script, and each output keeps rc.21's steps.
12. **The Reference check section is cut by one clause, not more.** The
    brief asked to cut sentences made redundant without changing meaning.
    One sentence was: "`--drop <page>#<anchor>`, `--drop <standard>#<anchor>`,
    `--drop <page>` and `--drop <id>` drop one that nothing outside a record
    cites; a drop of one still cited is refused ...". Its condition repeats
    the refusal clause, and `--drop <page>` repeats the sentence before it;
    it now reads "... and `--drop <id>` drop a name or id at once; a drop of
    one still cited is refused with its citers, and nothing is written". The
    section is 33,594 bytes by rc.21's measure, from its heading to the line
    before `## Bounded-context semantic resolution`: 18 fewer than the
    33,612 of `e8cdba5c48b60ac810d93d2bf83859376f93692f`, rc.21's records after its cut with the owner's
    change, and 36 fewer than the 33,630 of `2418d15670085fb3b2aa464a5daa615cea3e362a`, this increment's
    payload commit; rc.21 itself held 33,426. The other rc.22 sentences each
    carry a rule the section states nowhere else.

## The owner's decision, verified at rc.22, carried

The owner's one-step withdrawal of ids, `619908b36e58988f9239e8e814dee58caac92080`, was verified, not
rebuilt. `_withdrawable`, `_citers_outside_records` and `_drop_refusal`
are byte-equal at `619908b36e58988f9239e8e814dee58caac92080` and at the freeze (their source, by `ast`,
hashed). `record_names` takes `_withdrawable`'s ids at the same line of
logic; the check's not-current reason, formerly written inline, is now
`_not_current`, which keeps the id clause word for word ("it holds 1 id
that no page whose names it keeps declares and nothing outside a record
cites, REQ-LOAN-002") and adds item 2's second way. The check's input to
the predicate changed at `aa7f44eddb236c5fe097fc642c7f980f5b3f9047` (choice 10). `WithdrawnIds`, 11 tests,
passes in the whole suite on the freeze. On installed rc.22,
`increment-probes/withdraw-one-step/` ran the owner's thirteen outputs by
rc.21's `withdraw_cases.py` (`D/scripts/withdraw_cases.py`). Against rc.21's
source run of `619908b36e58988f9239e8e814dee58caac92080`
(`../STDO_3_3_RC21_2026-12-06/increment-probes/withdraw-one-step/after-source-619908b36/`),
once the version is written alike:

- `page-entry-dropped`, `page-removed`, `superseded-cited` and
  `superseded-uncited` are equal.
- `drop-explicit`, `mistyped-rename`, `redeclared`, `removed-cited` and
  `retarget-with-gone` differ by item 1 only: the removed heading's anchor
  `req-loan-002-rates`, which nothing cites, is dropped by the same write
  ("drop, no longer kept: …: its page no longer holds it, and nothing
  outside a record cites it", where `619908b36e58988f9239e8e814dee58caac92080` printed "keep, no longer
  held and reported by the check"), so the check after it reports one dead
  citation fewer at the record, and exits 0 where it exited 1 in
  `drop-explicit`, `mistyped-rename` and `removed-cited`; before the write,
  `retarget-with-gone`'s check reads the record as not current naming both
  the id and the anchor, where it reported the anchor at the record.
- `mistaken-removal`, `removed-uncited`, `mistyped-rename-item` and
  `removed-uncited-item` differ by items 1 and 2 in the not-current reason:
  it names the anchor beside the id and ends with the written-back way
  (the last two by item 2 alone, one line each).

## rc.22's item 1, before and after, carried

The new probe, `D/scripts/heading_id_cases.py`, eight cases, ran on
installed rc.21 through `rc.21/bin/stdo-private`
(`increment-probes/heading-id-cases/before-rc21/`) and on installed rc.22
(`increment-probes/heading-id-cases/`). Each step's exit, in order:

| Case | rc.21 | rc.22 |
|---|---|---|
| `heading-uncited`: a heading declaring an id removed, nothing citing either | 0 0 0 0 1 0 0 0 | 0 0 0 0 2 0 0 |
| `id-cited`: the same, the id cited | 0 0 0 1 0 1 1 | 0 0 0 2 1 0 1 |
| `heading-cited`: the same, the heading's anchor cited | 0 0 0 1 1 0 1 1 0 0 | 0 0 0 2 1 0 1 2 0 0 |
| `alias-removed`: an alias removed, nothing citing it | 0 0 0 1 0 0 | 0 0 0 2 0 0 |
| `mention-only`: a removed heading named only in a code span | 0 0 0 1 0 0 0 | 0 0 0 2 0 0 |
| `written-back`: the line written back after the removal | 0 0 0 1 0 | 0 0 0 2 0 |
| `renamed-uncited`: a heading renamed by hand, nothing citing it | 0 0 0 2 0 0 0 | 0 0 0 2 0 0 |
| `renamed-cited`: the same, the earlier anchor cited | 0 0 0 2 1 0 1 | 0 0 0 2 1 0 1 |

On rc.21 a removed name nothing cites is kept, and the check fails at the
record's line (exit 1) until `--drop` or an alias; on rc.22 the check
reads the record as not current (exit 2) and the plain write takes the
name out, listed. In `heading-uncited` on rc.22, the dry run lists:

    drop, no longer kept: specification/requirements/loans.md#req-loan-002-rates: its page no longer holds it, and nothing outside a record cites it
    drop, no longer kept: REQ-LOAN-002: no page whose names the record keeps declares it now, and nothing outside a record cites it
    withdraw, never declared again: REQ-LOAN-002

and the check before the write says (item 2):

    invalid: stdo_default.names.json: the names record is not current: it holds 1 id that no page whose names it keeps declares and nothing outside a record cites, REQ-LOAN-002, and it holds 1 name its page no longer holds and nothing outside a record cites, specification/requirements/loans.md#req-loan-002-rates; `stdo record-names --definition stdo_default.json --write` withdraws the id and drops the name, or, where one was removed by mistake, writing its line back as the page's history holds it keeps it

With one name alone the verb is "drops it" and the clause "where it was
removed by mistake"; with names to record too, "records the names and
drops the name, or, where the name was removed by mistake, …". A name
still cited (`heading-cited`, `renamed-cited`) stays, and its citation is
the dead citation the check reports, as on rc.21. `written-back` shows the
second way: the line written back, the check passes and nothing leaves.

## Found at rc.22, carried

- **`retarget` of a section moved by hand, which nothing cites, does not
  re-base the section's own link.** Not started. A section `## Sec` holding
  `See [x](../other/x.md).` moved by hand from `a/P.md` to `b/deep/Q.md`:
  the own link is dead from the new place, and `stdo retarget
  a/P.md#sec b/deep/Q.md#sec --write` prints "nothing to rewrite", exit 0,
  and leaves it dead (`increment-probes/section-moved/`, both cases; on
  installed rc.21 the same, `section-before-rc21/`). `retarget._own_links`
  re-bases the own links of the text the plan's receivers hold, and a move
  that no citation names has none. The design page's `retarget` row and
  PRODUCT_DEFINITION's Reference check ("and, in the moved page or section
  alone, each relative link, so that it names from the new place what it
  named from the old") say otherwise. No law of the design's Laws list is
  broken: "`retarget` rewrites enough" speaks of citations of the old
  place, of which there are none, and the check keeps reporting the dead
  link, whose message gives the correction by hand first. The class is a
  realization_refactor of `retarget._plan` or a design note that a move no
  citation names re-bases nothing; which one is the Executive's.
- **The probes that follow the record's message** (choice 11).
- **Rehearsal 2 refused to build**, the worktree not clean while this
  directory was untracked, as at rc.21. Its steps after the build ran with
  no build and failed for want of the manager (`rc.22-work/logs/reh2*.log`,
  `rc.22-work/reh2/`, `rc.22-work/scope/out-reh2*`); this directory was held
  in `rc.22-work/records-hold/` until the freeze and rehearsal 3 ran.
- **A copy that held a `comments/codex` folder, against the brief.** The
  tests-first run of `ac57f256355eaae0b7d92f4ac05bc9f7b287dd3b` was made from `git archive ac57f256355eaae0b7d92f4ac05bc9f7b287dd3b
  specification_methodology/v2`, without the exclusion
  `':(exclude,glob)**/comments/codex/**'` that the run of `a297ffc49576ae330eec683ba9c0b9ec3621d6fa` used,
  so `rc.22-work/tf/ac57f2563/specification_methodology/v2/.ai-workspace/comments/codex`
  holds a copy of that folder. The brief forbids copying any such folder.
  The final check found it (`final/codex-paths-in-rc22-work`, 1); the same
  pruned `find` was run once more to print its path, and the names in its
  parent folder were listed once while tracing it. The folder itself was
  not opened, read or listed, and it is left as it is, as rc.21's
  `rc.21-work/tf/5f6ca9bfa-on-cut/` was left, for the Executive to remove.
  No other copy in `rc.22-work/`, `D` or the cut's scratch holds one.
- **The freeze and commit B written short in the cut's `vars.sh`.** rc.21's
  `vars.sh` held both as full object names; rc.22's first held `1ba846068db6fc5ed47b1f5b453a17c5631a97b8`
  and `92dc6424f713c507fd0501d9dad62c157cd1f89d`. Every step resolved them alike but the qualification
  record's: `carrier-is-commit-b` compared the full name with the short one
  (exit 1), and `qualification_record.py` refused, "carrier '92dc6424f713c507fd0501d9dad62c157cd1f89d' is
  not a full object name" (exit 2). The refused group was moved to
  `rc.22-work/qualification-first-run/`, both names written in full, and the
  step ran again as `s13c-2`, all exit 0. `s14` had also written commit
  B's short name into `ASSETS.json` and `REF_PLAN.json`, so `s14`,
  `write_qualification.py`, `s13b` and `s13c` ran again in that order, the
  first outputs kept in `rc.22-work/records-first-run/`; each record
  written again equals its first but for the full name and the digests
  that chain from `ASSETS.json`. The short names stay in the command lines
  recorded by `native-commands` (the freeze), `manager` (the freeze's
  source export), `companions` and `catalog` (commit B's archive), where
  rc.21's recorded full names; their outputs equal rc.21's.
- **A payload cut the suite caught.** `2e746439c1b7aa92ef903e218b424b0455be481b` cut the drop sentence's
  literal `--drop <standard>#<anchor>`, which
  `BasisNamesAcrossAMove.test_the_rule_is_stated` reads; the whole suite on
  `2e746439c1b7aa92ef903e218b424b0455be481b` found it, and `a9e550a82c11dae2dfa8ccc284184ca6a07790f3` keeps the three forms. The suite on
  `1075f03b48495fe0f144f6855998830c2483b08d`, whose code and tests equal the freeze's, ran 595 tests, OK
  (`rc.22-work/logs/dev/whole-suite-1075f03b4.log`).
- **A design commit after the code commit.** `1075f03b48495fe0f144f6855998830c2483b08d` rewrote outcome
  row 72's case, which named "Row 65's" removal and so drew an ordinal note
  on the design page. It changes no behaviour and no test result, but it
  came after the code, out of the brief's order.
- **Two interim suite runs.** A run on the working tree before
  `152e8b777756265a62caf0c7ff85a93d576d127e` (`rc.22-work/logs/dev/whole-suite-wip-1.log`) ran 594 tests
  with 7 failures, in the six earlier tests that asserted rc.21's rule for
  a name, which that commit brought to the new rule. A run on `aa7f44eddb236c5fe097fc642c7f980f5b3f9047`
  set `PYTHONPATH` to the source alone, ran 555 tests and stopped at three
  modules that could not be imported, while the payload was being edited;
  its one failure was `BasisNamesAcrossAMove.test_the_rule_is_stated`, the
  cut sentence above (`whole-suite-aa7f44edd.log`). Neither is a suite
  result. `rc.22-work/whole-suite.sh` sets the path as the cut's suite does;
  the runs on `14a7245857a60b0206647fb0163da69a8cc508cf` and `1075f03b48495fe0f144f6855998830c2483b08d` ran 595 tests, OK.
- **Two searches refused by the permission system, one removal refused.**
  A recursive `grep` over `v3`, `v2/tests` and `v2/src` that did not
  exclude `comments/codex` on the input side was refused before it ran; a
  recursive `grep` in `rc.21-work/` was refused before it ran; an `rm` run
  through `bash -c` was refused. None was worked around: the searches were
  made again on named paths, and nothing was removed by another way. The
  first search would have broken the brief's rule had it run.
- **Shell slips with no effect on any output.** In zsh, `git show
  $c:path` applied a modifier to `$c` and printed commit headers, which a
  parser then refused; `${c}:path` was used after. A command held in a zsh
  variable was not split into words, so the first preflight ran nothing
  (exit 127) and ran again as a `/bin/bash` script. Sourcing the cut's
  `vars.sh` in a shell that held another `W` replaced it; the command ran
  again with its own name. The first commit-B script used `mapfile`, which
  `/bin/bash` 3.2 lacks: nothing was staged or committed, and the commit was
  made by `rc.22-work/commit-b.sh`.
- **An empty folder in this directory before the freeze.** A rekey dry run
  left an empty `rekey-dry2/` folder here; git does not track an empty
  folder, so the worktree read clean. It was removed before the freeze.
- **Code drafted before the tests commit.** The code of `152e8b777756265a62caf0c7ff85a93d576d127e` was
  drafted in the worktree before `a297ffc49576ae330eec683ba9c0b9ec3621d6fa` was committed. The tests-first
  logs are runs from a `git archive` of each tests commit, whose source
  equals the code before it, so they show the tests failing on the earlier
  code.
- **The commit trailer.** This increment's commits end with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, as the brief
  asks.

## Closed at rc.22, carried

- rc.21's "Listed, not started" item (in rc.21's record of the owner's
  decision, carried below): a heading that declared a removed id kept its
  anchor in the record, so the check failed until `--drop <page>#<anchor>`
  or an alias. Item 1 drops the uncited anchor by the same write
  (`increment-probes/heading-id-cases/heading-uncited.txt`, outcome row 65).
- rc.21's requirement item 2 sentence "A page or heading's name the pages
  no longer hold stays recorded until a drop names it", untrue after item
  1, is replaced in the pending requirement edit below.

## rc.22's closing read, carried

The reference tooling page was read once, law by law, against its code at
the freeze. Each line below says what was run and what was read. Run:
every code unit and test the four design pages name exists
(`closing/names_exist.py`, `closing/names_exist.txt`: 147, 26, 16 and 2
names checked; the only misses are two file names and the basis reader
page's naming convention `read_basis.function`, as at rc.21); the code
units changed since rc.21's freeze are listed by `closing/changed_units.py`
(`closing/changed_units.txt`: in `reference_binding`, `check_references`
and `record_names` changed and `_withdrawable`, `_droppable`,
`_not_current` and `_DROPPED_UNASKED` added, `_withdrawable` being the
owner's `619908b36e58988f9239e8e814dee58caac92080`; and `__version__`); the suite's tests at both freezes
are listed by `closing/test_ids.py` (`closing/test_ids.txt`: 581 and 595,
fifteen added and one removed). No design page changed after the read.

The read found one statement of the page that the code does not hold. It
is in the `retarget` row of the command table, not in the Laws list, and
it was so on rc.21 too: `retarget` of a section moved by hand, which
nothing cites, does not re-base the section's own relative link, though
the row and PRODUCT_DEFINITION's Reference check say it does, "in the
moved page or section alone, each relative link". Found during this
increment gives the case. It was listed, not started. rc.21's closing read
said no law was not held; it read the Laws list, and this statement is
outside it.

rc.21's closing read is superseded by this one.

- **Classification**, **A rewrite changes only the part asked**, **One
  decision for message and move**, **`retarget` changes no anchor**,
  **`retarget` rewrites enough**, **The dry run predicts the write**,
  **Places by kind**, **Exit and notes** and **Writes stay inside their
  codomain**. Read from the diff: none of the units these laws rest on
  changed since rc.21's freeze; `check_references` changed only in the
  names record's standing (below). Run: every test these laws name passes
  in the whole suite on the freeze (595 tests).
- **Citer listing and check agree**. Read: `cited_by` did not change; the
  check's input to the one predicate did (`aa7f44eddb236c5fe097fc642c7f980f5b3f9047`): `check_references`
  keeps its own map of what the report finds invalid, so `pages.invalid`,
  which `_citers_outside_records` reads, is what `_read_pages` read, as for
  `record-names`. Run: `CitedTargets`, `ScopeTable` over 72 rows.
- **Printed remedy**. Read: the not-current reason is a remedy the check
  prints at the record; `_not_current` names the write and, for an id or a
  page's name, the line written back, and names no second way for a basis
  name, which is no line of the Product's own pages. Run: `RemedyLaw` over
  every row of the outcome table, now 72 rows, applies both ways, each on
  its own copy, at rows 56, 63, 65, 67, 69, 70 and 72, the rows whose record
  is not current for an id to withdraw or a name to drop; on the installed
  cut, `increment-probes/heading-id-cases/` applies both.
- **The names record changes only as its operation declares**. Read:
  `record_names` adds every name a read page holds; it drops unasked each
  gone name `_droppable` returns and keeps the others as `kept`; a page in
  `gone.pages` keeps its entry with its names unless a drop names it; it
  withdraws each id `_withdrawable` returns; a drop is refused by
  `_drop_refusal`, which did not change; the record is written by
  `write_whole`, and not where a drop or restore is refused. The check
  calls the same two predicates over the same pages, on the chosen pages for
  a named check. Run: `NamesAPageNoLongerHolds` (11 tests), `NamesRecord`,
  `RetargetNamesRecord`; on the installed cut, `heading-id-cases/` and
  `retarget-record/`.
- **An id, once withdrawn, is never declared again**. Read: the owner's
  `_withdrawable`, `_citers_outside_records` and `_drop_refusal` are
  byte-equal at `619908b36e58988f9239e8e814dee58caac92080` and at the freeze. Run: `WithdrawnIds`
  (11 tests); on the installed cut, `withdraw-one-step/`, the reviewer
  cases `withdrawal-*` and `withdrawn-reuse`.
- **A proposed address is checked before it is printed**. Read: the
  not-current reason proposes no alias and no heading's words; the other
  remedies did not change. Run: `RemedyLaw`'s address comparison.
- **A write is whole or not at all** and **A failed command says what it
  did, and its rerun finishes the plan**. Run: a search of
  `reference_binding.py` and `retarget.py` at the freeze finds no write but
  `util.write_whole`, at `retarget._apply`, its restore, and
  `reference_binding.record_names`; `WriteFaults`.
- **No unreadable names record is rebuilt silently**. Read: the not-current
  reason is given only for a record the check reads; `_unreadable_record`
  is unchanged. Run: a search of `reference_binding.py` finds `record-names
  --definition` named in the unreadable record's message, the drop remedies,
  the not-current reason and the two messages for a record not read or not
  there, as at rc.21 but the not-current reason, which replaces rc.21's
  inline sentence; `RecordStates`.
- **PRODUCT_DEFINITION, Reference check, and the release note**. Read:
  their changed sentences say what the code does: a name or id the pages no
  longer hold and nothing outside a record cites leaves at the next write,
  listed; one still cited stays; a page no declared surface reads keeps its
  entry until `retarget` or `--drop`; the three `--drop` forms drop at once
  and are refused while cited. The release note's one-step bullet covers
  ids and names.
- **Basis reader, definition adoption, source-line seam**. Run: no unit of
  their code is in `closing/changed_units.txt`, their pages did not change,
  and every unit they name exists.

## Carried from rc.21

Every section below is rc.21's, as its list held it, but for the pending requirement edit, which is rc.22's. A path in a carried section, such as `increment-probes/`, `after-cut/` or `closing/`, is in rc.21's directory, [`../STDO_3_3_RC21_2026-12-06/`](../STDO_3_3_RC21_2026-12-06/README.md), unless it names rc.22.

## rc.21's record of the owner's decision of 6 December, built after rc.21's cut, carried

The owner decided on 6 December ("going with recommendations") that removing
a declaration withdraws the id in one step, and the Executive added it to
ruling D. The addition arrived after rc.21 was cut, tagged in the private
candidate repositories, installed into both stores and recorded. rc.21 was
not cut again: the brief cuts rc.21 once, and a second cut under the same
version would overwrite the tags, stores and records of this one. **rc.21 as
cut does not hold the one-step withdrawal**; it is built on
`release-prep/stdo-3.3` after the cut, uncut, and a cut that ships it is the
Executive's to order. This is a decision for the Executive or the owner to
overrule.

What was built, design first, then failing tests, then code:

- `d8d232298570b4b7a037fbcfaed846da8e332d4e`, the design: an id leaves the names record's ids by `--drop`
  naming it, or unasked at the next `record-names --write` where no page
  whose names the record keeps declares it and nothing outside a record
  cites it: its declaration removed, its page removed, its page's entry
  dropped by its path, or its page become a superseded record. One
  predicate, `reference_binding._withdrawable`, decides it for the command
  and for the check, and lists citers as a drop's refusal does
  (`_citers_outside_records`). An id still cited, or whose citers cannot all
  be listed, stays held. `retarget` withdraws no id. The law on withdrawn
  ids, the `record-names` and check rows, the Withdrawn ids table (a new
  state, "held, to be withdrawn"), a paragraph under Names-record states
  and outcome rows 62 to 64 say so.
- `68cf37a8bf66b3c057df6bef9322434642c25e2b`, the tests, written first: four `WithdrawnIds` tests (the
  withdrawal at the next write, its dry run, a page removed, its entry
  dropped by its path, `--drop` as the explicit form; an id held while
  cited, while its citers cannot all be listed, and a superseded record's
  cited id; the check's not-current reading and the command it names, run;
  `retarget` withdrawing none), outcome rows 62 to 64, and row 62 in
  `RemedyLaw`'s exact list. Run from a `git archive` of `68cf37a8bf66b3c057df6bef9322434642c25e2b`, whose
  source equals the cut's: `WithdrawnIds` 4 failures, the outcome table 5,
  `DesignCodeUnits` 2, `RemedyLaw` 1, `RecordStates` passed
  (`tests/tests-first-archive-68cf37a8b-*.log`).
  `test_an_id_whose_declaration_or_page_is_removed_stays_held` is removed:
  it asserted the rule the owner replaced.
- `619908b36e58988f9239e8e814dee58caac92080`, the code (`reference_binding.record_names`,
  `check_references`, `_withdrawable`), and two test changes in the same
  commit: the restore test's assertion that a restored id no page declares
  is a breach at the record, now the record read as not current, since the
  next write withdraws it again; and a new test's fixture, which first
  removed a heading whose anchor the record keeps. `RecordStates`' readable
  record without a withdrawn set no longer lists the withdrawn id in `ids`,
  as an earlier manager writes it; with the id listed, the record is not
  current under the new rule.
- `5a8c8c37b42c964971e2bda557fa80f74d20992d`, `PRODUCT_DEFINITION`'s Reference check and the release note's
  ruling D bullet, which replaces rc.21's. The Size table is recounted:
  324,859 words in 80 files, `standards/` 292,121 in 67.
- `9335a0c0c92f00bce834405d76ece547e90d6bdd`, three earlier tests brought to the owner's rule (the
  checks below), and `99f07a8b9a54c10b5f3bfb24f5de07110ebb2c57`, one phrase of the design page that the
  check read as an ordinal.
- Ruling B's carrier, the Names-record states table, gains a column, "an
  id no page whose names the record keeps declares and nothing outside a
  record cites", with a cell for each state: `6cbae38e011f42ad406d8e1ed6fa4b1dd6a3c63b` the design,
  `40adcd5bd07975a5c9093780c86f100f62d5f5bb` its merged cell corrected (below, Against ruling B),
  `5f6ca9bfa49f8a28536dd11ad86390a0c8ad3358` `RecordStates` deriving the column, and `eb61b3472d1e342556e845f7b916aada1ac3bc26` one
  phrase the check read as an ordinal. No code changed for it: the source
  is byte-equal to `619908b36e58988f9239e8e814dee58caac92080`'s (`git diff --stat 619908b36e58988f9239e8e814dee58caac92080 eb61b3472d1e342556e845f7b916aada1ac3bc26 --
  specification_methodology/v2/src` prints nothing). Run from a `git
  archive` of `5f6ca9bfa49f8a28536dd11ad86390a0c8ad3358` with the cut's source (`480ef08e936a3fba0c72bf848b5848a0ea6e2834`'s
  `v2/src`) in place of its own (`rc.21-work/tf/5f6ca9bfa-cut-src/`), `RecordStates` fails in the new column
  for the readable and merged states, 2 failures: there the record holding
  the id gives no not-current reason, the id being a breach at the record,
  and `--write` keeps it (`tests/tests-first-archive-5f6ca9bfa-on-cut-record-states.log`);
  on the source of `619908b36e58988f9239e8e814dee58caac92080` it passes.

What the check prints for a removed id that nothing cites, before the
record is written (`after-source-619908b36/removed-uncited-item.txt`):

> invalid: stdo_default.names.json: the names record is not current: it
> holds 1 id that no page whose names it keeps declares and nothing outside
> a record cites, REQ-LOAN-002; `stdo record-names --definition
> stdo_default.json --write` withdraws it

The report is invalid, exit 2, where rc.21 reported a `dead-citation` breach
at the record's line, exit 1. The command it names, run as written,
withdraws the id and lists it ("drop, no longer kept: REQ-LOAN-002: no page
whose names the record keeps declares it now, and nothing outside a record
cites it"; "withdraw, never declared again: REQ-LOAN-002"); the check then
passes. Where both a new name and an id to withdraw are pending, the reason
names both and the command "records the names and withdraws the ids".

**The cost the owner was told**, as the Executive's message states it: "a
mistyped rename of an uncited id is withdrawn without a breach, visible only
in the command's output and the record's diff". Run
(`mistyped-rename-item.txt`): `- REQ-LOAN-002: rates.` rewritten as
`- REQ-LAON-002: rates.`; after `record-names --write` the record holds
`REQ-LAON-002` and withdraws `REQ-LOAN-002`, and the check passes, exit 0;
on rc.20 and rc.21 the same check reports `REQ-LOAN-002` at the record,
exit 1. Before the write, the check's not-current reason also names the id. The
same holds for an uncited id deleted by mistake: before the write, the check
no longer says to restore the line, as rc.21's message at the record did; it
reads the record as not current, and the remedy it names is the write that
withdraws the id. The restore message is given only for an id still cited:
`9335a0c0c92f00bce834405d76ece547e90d6bdd` gave the id a citer to keep that test's restore message. Writing
the line back before any write still passes the check, and after the write,
`--restore` with the line written back takes the id back
(`mistaken-removal.txt`). At a heading the removal is not silent: the
heading's anchor stays in the record, as any heading's name does, and the
check reports it at the record until an alias restores it or `--drop` names
it (`mistyped-rename.txt`, `removed-uncited.txt`, exit 1 after the write).

**One rule where rc.21 had two.** The Executive's message calls the
superseded record's withdrawal the same rule. On rc.21 it was not: a
superseded record's id was withdrawn without consulting its citers, so a
cited one became a dead citation at the next write, and a check that
passed before `record-names --write` failed after it
(`before-rc21/superseded-cited.txt`, exit 1). Both paths now decide by
the one predicate: a superseded record's id that a page still cites is
held, its citation resolving to the record that declares it, and is
withdrawn at the first write after the citation is removed (outcome row
64; `after-source-619908b36/superseded-cited.txt`, exit 0).

Each case, run on installed rc.20 and installed rc.21 through their
wrappers and on the source manager of `619908b36e58988f9239e8e814dee58caac92080` from a `git archive`
(`stdo-source-619908b36`, a source run, not an installed one), by
`withdraw_cases.py`; the script, the wrapper and the outputs are in
`increment-probes/withdraw-one-step/`, where the probe paths in this
section are. The last exits of each:

| Case | rc.20 and rc.21 | source `619908b36e58988f9239e8e814dee58caac92080` |
|---|---|---|
| removed, nothing citing, a list item | check 1, write 0, check 1: held | dry run lists it; check 2, not current; write 0, withdrawn; check 0 |
| removed, nothing citing, a heading | check 1, write 0, check 1 | check 2; write 0, withdrawn; check 1, the heading's anchor |
| removed, still cited | write 0, held; check 1; citation removed; write 0, held; check 1 | write 0, held; check 1; citation removed; write 0, withdrawn; check 1, the heading's anchor |
| mistyped rename, a list item | write 0; check 1 | write 0, withdrawn; check 0 |
| mistaken removal, then `--restore` | write 0, held; written back: check 0; `--restore` refused, exit 1 | write 0, withdrawn; written back: check 1, a double declaration; `--write --restore` 0; check 0 |
| page removed, one id cited | write 0, both held; check 1; citation removed, `--drop <page>` 0, both held; check 1 | write 0, the uncited one withdrawn; check 1; citation removed, `--drop <page>` 0, the other withdrawn; check 0 |
| page's entry dropped by its path, nothing citing | `--drop <page>` 0, both held; check 1 | `--drop <page>` 0, both withdrawn; check 0 |
| `--drop <id>` | 0, withdrawn, listed once; check 1, the heading's anchor | the same |
| superseded record's id, cited | write 0, withdrawn; check 1 | write 0, held; check 0 |
| superseded record's id, nothing citing | write 0, withdrawn; check 0 | the same |
| `retarget` with an id to withdraw | ids and withdrawn unchanged; check 1 | ids and withdrawn unchanged; check 2, not current |
| removed, then declared again for another requirement | write 0, held; declared again: write 0, read as its element restored; check 1, the heading's anchor only | write 0, withdrawn; declared again: write 1; check 1, a double declaration |

**Against ruling B.** An unasked withdrawal is a change `record-names` makes
to a readable record. A record of another shape or cut short is refused
before any id is judged, so no withdrawal writes over it, and the rebuild
writes a first record, which withdraws none; an absent record holds no id
and withdraws none on its first write. A merged record's repair keeps the
id, as ruling B's repair keeps every name either side kept: while the record
is merged, `cited_by` does not read the names it lists as gone, so the id's
citers cannot all be listed and the predicate holds it
(`after-cut/probe-merged.txt`: on the merged record, `cited_by` of the id
stops with "no page declares or holds REQ-LOAN-003"). The repaired record is
readable; the check then reads it as not current, and the next
`record-names --write` withdraws the id. Two writes on a merged record, not
one, is a choice for the Executive or the owner to overrule; the design
first said the repair withdraws it, and deriving the new column found that
the code does not (`40adcd5bd07975a5c9093780c86f100f62d5f5bb` corrects the design). The states table's
earlier five columns are unchanged, and `RecordStates` derives the new one
from the commands it runs.

**Requirement item 2.** Its sentence "A name the pages no longer hold stays
recorded until a drop names it" is untrue for an id now. The pending
requirement edit below gives item 2 reworded.

**What the change does to the Products here.** None that writes. On the v3
Product, `record-names` without `--write`, by the source manager, reports
the record current, so the change withdraws no id there
(`after-cut/v3-names.txt`, `v3-names-2.txt`); the whole v3 check holds
rc.21's 5 breaches and, after `99f07a8b9a54c10b5f3bfb24f5de07110ebb2c57`, its 8 notes
(`after-cut/v3-whole-2.txt`; `v3-whole.txt`, run before that wording fix,
shows a ninth note, the ordinal "below" in the new law's text). The payload
check, which names `build_tenants/common` and so does not judge the record,
has 0 breaches and 0 notes in 79 files (`after-cut/payload.txt`).

**Checks after the change**, each run unless marked: the manager suite, 584
tests, OK, on `5a8c8c37b42c964971e2bda557fa80f74d20992d` (`after-cut/whole-suite-5a8c8c37b.log`) and again
on `eb61b3472d1e342556e845f7b916aada1ac3bc26`, after the states column
(`after-cut/whole-suite-eb61b3472.log`); it was 581 at the cut: four
`WithdrawnIds` tests added, one removed. Its first run on `619908b36e58988f9239e8e814dee58caac92080` failed
three tests that asserted rc.21's rule, a removed id nothing cites reported
at the record
(`NamesRecord.test_the_last_id_of_a_shape_removed_is_reported_with_its_citer`,
`RepairsTheMessagesName.test_drop_a_page_a_heading_and_an_id_removed_on_purpose`,
`RepairsTheMessagesName.test_a_lost_id_declaration_restored_as_the_message_says`);
`9335a0c0c92f00bce834405d76ece547e90d6bdd` brings their assertions to the owner's rule, the last keeping
the restore message by giving the id a citer
(`after-cut/whole-suite-619908b36.log`). The frame tests, 137, pass; the
frame checks pass; the frame sizes are unchanged, the largest read-first
19,766 bytes and adopt-alone 43,918, both `ticket-build`
(`after-cut/frame-sizes.txt`). The 46 tool tests pass; no file under
`releases/` changed. The payload: 0 breaches, 0 notes in 79 files. The v3
design pages: 0 breaches, and the one note the new wording made, removed by
`99f07a8b9a54c10b5f3bfb24f5de07110ebb2c57`, after which the design pages were checked again
(`after-cut/v3-design-pages-2.txt`) and `DesignCodeUnits`, `ScopeTable` and
`RecordStates` run again (`after-cut/design-tests-after-fix.log`). The v3
names record is current. The whole v3: 5 breaches, as at rc.21. After the
states column (`eb61b3472d1e342556e845f7b916aada1ac3bc26`): `DesignCodeUnits`, `WithdrawnIds`,
`ScopeTable`, `RecordStates` and `RemedyLaw`, 18 tests, pass
(`after-cut/design-tests-after-states.log`); the v3 design pages 0 breaches
and 0 notes, the names record current, the whole v3 5 breaches and 8 notes,
its breach lines equal to the run before (`after-cut/v3-*-3.txt`).
PRODUCT_DEFINITION's Reference check section is 33,612 bytes, 186 more than
rc.21's 33,426 (`after-cut/section-bytes.txt`, by rc.13's
`section_bytes.py`), and the payload's `proof.py record` resolves 6,724
references with 0 unresolved, as at the cut (`after-cut/proof-after.txt`).
Read, not run: of the code, the change touches `record_names`,
`check_references` and the new `_withdrawable` alone; `retarget.py`,
`_drop_refusal`, `_citers_outside_records` and `cited_by` are unchanged, so
`retarget` withdraws no id by construction, and
`WithdrawnIds.test_retarget_withdraws_no_id` runs it. The law on withdrawn
ids, the `record-names` row and the check row were read against the code:
`_withdrawable` is the only place an id leaves unasked, `record_names` takes
it with the drops, `kept` leaves it out, and `check_references` leaves it
out of the record's breaches and names it in the not-current reason; the
predicate skips a run limited to paths, as the record's other names are.

**Slips after the cut.** The probes' first run was started from zsh,
which does not split an unquoted variable into words, so the wrappers were
given missing arguments; those partial outputs were deleted and every probe
was run again under `/bin/bash`, and the outputs here are from that run. A
new test's first fixture removed a heading whose anchor the record keeps,
which gave a second breach; it was changed to a list item in `619908b36e58988f9239e8e814dee58caac92080`
(above). Drafts of this section were copied into `closing/` by mistake and
removed before any commit. The design text first named "the law on
withdrawn ids below", which the check read as an ordinal note; `99f07a8b9a54c10b5f3bfb24f5de07110ebb2c57`
links the section instead, and `eb61b3472d1e342556e845f7b916aada1ac3bc26` did the same for "the last
column". The first archive for the states test,
`rc.21-work/tf/5f6ca9bfa-on-cut/` (14 GB), was made from the whole tree,
so it holds copies of the v2 and v3 `comments/codex` directories, against
the brief's rule to exclude them on the input side. Nothing in them was
read or listed; their presence was checked by path alone. The folder is
left untouched, since removing it writes in those copies: the Executive or
the owner removes it. The test was run again from
`rc.21-work/tf/5f6ca9bfa-cut-src/`, made with those directories excluded
in the archive's pathspec, with the same two failures; the log in
`tests/` is from that run.

**Listed, not started.** A heading that declared a removed id keeps its
anchor in the record, so removing an id declared at a heading still needs
`--drop <page>#<anchor>`, or an alias, before the check passes; the
one-step rule covers ids, as the decision states, and not a heading's
name.

## The reviewer's findings on rc.20, and where this cut leaves each

The owner pasted his reviewer's report on rc.20: hold rc.20, on two
findings, with a suggestion that the Executive's brief for this increment
(T-009, the seventh increment) made its rulings A to D. Each case below was
built from the findings' words alone (`reviewer_cases.py`), not from the
reviewer's own files, and run on installed rc.20 and on installed rc.21,
each printed instruction applied exactly as written; the outputs are in
`increment-probes/reviewer-cases/`, rc.20's in `before-rc20/`. The fault
case limits each written file to 1024 bytes, so on rc.20 its handbook is
left at 1024 of 1201 bytes where the reviewer's run left 48 of 176; on
rc.21 the handbook stays whole.

- **A printed repair can redirect a live policy link** (ruling C).
  - The finding as written (`label-taken.txt`): a heading holding a link to
    `policy.md`, a second heading whose words are `Approval in rules.md`,
    each cited by its anchor, and `policy.md` renamed by hand to `rules.md`.
    On rc.20, `retarget` keeps the label and lists a rename to
    `[rules.md](rules.md)` with the earlier anchor as an alias; followed,
    the renamed heading takes `approval-in-rulesmd`, the expense link's
    address, and the check exits 2. On rc.21, `retarget` keeps the label
    with no rename and names the collision, and the check passes with 0
    breaches. The rename forced by hand, which rc.21 no longer lists, still
    gives the collision; it is kept in the case as a control.
  - The same finding through the check's message, with a bare path in the
    heading's words, the second heading later or earlier on the page
    (`words-taken-later.txt`, `words-taken-earlier.txt`). On rc.20 the
    message gives the alias and then the path's correction; followed, the
    expense link's address `approval-in-rulesmd` moves to the heading over
    "Board approval is required" where the later heading holds the words,
    and names the first of two headings of the same words where the earlier
    one does; the check exits 2 in both. On rc.21 the message gives the
    correction by hand and names the collision; the remedy it names, the
    heading's words kept as a link's label, then `retarget` and the drop the
    names record's message names end at 0 breaches with the expense link
    naming its own heading.
  - `heading-collision.txt`: two headings `### Approval in policy.md`, the
    second's anchor `approval-in-policymd-1`, and `policy.md` renamed by
    hand. On rc.20 the first heading's remedy, followed, renamed it, so the
    second heading's anchor became `approval-in-policymd`, the alias the first
    had just been given; the check was invalid, "alias approval-in-policymd
    at line 6 is the anchor of the heading at line 12", exit 2, and the
    second heading's citer was dead. On rc.21 the first heading's message
    gives the correction by hand and names the collision. In the reverse
    direction, the second heading's remedy applied first (its alias
    `approval-in-policymd-1`), no numbered-alias breach follows; the first
    heading's message then gives the correction by hand, since writing
    `rules.md` in its words would give it the second heading's words, and the
    remedy it names, the words kept as a link's label, then `retarget` and
    the drop the names record's message names, ends at 0 breaches.
  - `anchor-taken.txt`: text written as a link in a heading's words,
    `## Approval [policy](travel policy.md)`, a dead citation as written,
    and a later heading `## Approval policy` cited by its anchor. On rc.20
    the alias and then the angle brackets, applied as written, gave the
    first heading the words "Approval policy", so `approval-policy` named the
    first of two headings of those words and its citation became a
    `numbered-anchor` breach (exit 1 after `record-names`). On rc.21 the
    message gives the correction by hand and names the collision; the case
    applies nothing more.
  - `numbered-taken.txt`: `## 2. Approval` beside a heading `## Approval`. On
    rc.20 the advice "name the section by its heading alone, without a
    number", followed, gave `approval` to the first of two headings of those
    words, and a live citation became a `numbered-anchor` breach (exit 2). On
    rc.21 the advice asks for words no other heading holds and names the
    collision; followed with "Board approval", then the drop the record's
    message names, the check passes. The words without the number are kept
    as a control and still collide.
- **A failed write can lose authored work or withdrawal history** (rulings A
  and B).
  - `retarget-fault.txt`: `retarget --write` over three pages with each file
    it writes limited to 1024 bytes. On rc.20 the command stopped with a
    traceback, `handbook.md` was left at 1024 of its 1201 bytes, a rerun
    exited 0 and the check passed with the approval instruction gone. On
    rc.21 the failed write leaves `handbook.md` as it was, the page already
    replaced is restored, the command exits 2 listing what it restored and
    did not write, and its rerun ends at 0 breaches with the instruction in
    place. With only the names record over the limit, rc.20 left the record
    cut short; rc.21 restores the three pages and leaves the record as it
    was.
  - `record-cut.txt`, `record-cut-1024.txt`: a withdrawn id, then
    `record-names --write` with its write limited to 100 or 1024 bytes. On
    rc.20 the record was left cut short, and the check's message named
    `record-names --write` as its recovery. Cut at 100 bytes, that recovery
    rebuilt the record without the withdrawal, and the withdrawn id declared
    again for another requirement passed. Cut at 1024 bytes, the cut text
    still held the withdrawal, rc.20 read it from there, and the
    redeclaration was a breach. On rc.21 the record is not written and is as
    it was, the withdrawal stays, and the redeclaration is a breach (exit 1)
    in both.
  - `record-shape.txt`, a record of another shape: on rc.20
    `record-names --write` wrote over it, the withdrawal was lost and the
    redeclaration passed; on rc.21 the check is invalid and names the
    restore, and `record-names` refuses, exit 2, with or without `--write`.
  - `record-cut-by-hand.txt`, the record cut to half its bytes by hand in a
    repository where the withdrawal is committed: on rc.21 the check is
    invalid and names the restore, `record-names --write` refuses with exit
    2, the printed `git restore` brings the withdrawal back, and the
    redeclaration is a breach. Without version control,
    `--rebuild-without-withdrawn` writes a new record and says the ids it
    withdrew are forgotten, naming `REQ-LOAN-002` from the cut text; the
    redeclaration then passes, as that command says. On rc.20,
    `record-names --write` wrote over the same cut record with exit 0, and
    the withdrawal survived only because the cut text still held it; rc.20
    had no `--rebuild-without-withdrawn`.
- **The withdrawal sentence** (ruling D). The design page, `PRODUCT_DEFINITION`
  and the release note now say that an id leaves the record's ids only by a
  drop naming it, or where every page that declares it is one whose names the
  record does not keep; an id whose declaration is removed from a page the
  record keeps, or whose page is removed, stays held
  (`withdrawal-declaration-removed.txt`, `withdrawal-page-removed.txt`,
  `withdrawal-superseded.txt`, the same on rc.20 and rc.21). After the cut,
  the owner's decision of 6 December replaced that rule with the one-step
  withdrawal, built but not in rc.21 (the first section of this page).

## The Executive's findings on rc.19, carried from rc.20

rc.21 leaves each where rc.20 left it: built at rc.20. The text is
rc.20's: in it, "this cut", "this increment" and the items are rc.20's.

rc.19's closing read listed three laws its code did not hold, and the
Executive's brief for this increment (T-009, the sixth increment) made them
its three items. This cut's part in each:

- **The check's printed remedies at a citation in a heading's words**
  (blocking). Built as item 1 (`README.md`): at every citation written as
  text in a heading's words the check's message first keeps the heading's
  anchor, then gives the correction by hand, and a property test applies
  every printed remedy over every row of the outcome table (`RemedyLaw`).
  rc.19's two cases, and a third of the same kind, ran on installed rc.19
  and on installed rc.20 with each remedy applied exactly as written; they
  are in `increment-probes/remedy-cases/` (rc.19's in `before-rc19/`).
- **The names-record sentence worded wider than the code.** Built as item
  2: the design page's law now says a drop is refused unless the record
  lists the name, the pages no longer hold it and nothing outside a record
  cites it, as `reference_binding._drop_refusal` decides.
- **The converse of the anchor law held only by named cases.** Built as
  item 3: the law "`retarget` rewrites enough" with a property test over
  every move of the outcome table, its kept and not-changed rules read from
  the design page's Move items table.

## The reviewer's positions on rc.18, carried from rc.19

rc.21 leaves each where rc.20 left it. rc.20 left each where rc.19 left it,
but the four requirement items, whose item 4 the code now meets (The
pending requirement edit, above). The text is
rc.19's: in it, "this cut", "this increment" and the items are rc.19's.

The owner pasted his reviewer's report on rc.18 (T-009 row 12f): hold
rc.18. The release-blocking defect, `retarget` renaming a heading's anchor
when the heading's words hold a link to the moved page, is item 1 of this
cut (`README.md`). The reviewer's other positions, and this cut's part in
each:

- **A schema without a `urn:` identity is a documented compatibility
  limit.** Built as item 2: the definition adoption page states the law over
  cuts whose schema has a `urn:` identity and the limit with its result; D1's
  row no longer leaves it to the owner; the release note gives it one line.
  No code changed.
- **D284 is reopened in Builder** (bookkeeping that failed the record, and
  three authored pages that landed in one commit). Builder's; this increment
  touched nothing under `builder/`. The Executive's plan puts it after rc.19.
- **Withdrawn ids are kept; D285's wording is corrected**: removing a
  declaration from a kept page leaves the id held until it is withdrawn.
  The method's code already does this (this cut's
  `increment-probes/withdrawn-reuse.txt`, equal to rc.18's; rc.20's equals
  rc.19's but the alias clause; carried below
  under rc.17's choices, "Before a drop, nothing is detected"). D285 is Builder's wording;
  not this increment's.
- **The four requirement items are kept, the first three reworded, and the
  earlier Product's exclusion scoped to its own line.** The proposed wording,
  checked sentence by sentence against this cut's code, is in the next
  section. No requirements file and no `PRODUCT.md` was edited.
- **Eight dead citations in the method's own unshipped pages.** The four
  into the untracked historical archive are corrected (item 3). The four on
  the Product page, and one version name in a requirements page, are left
  for the owner, with proposed text below.
- **Outside assessment on the repaired successor.** Not started; carried
  below.

## The pending requirement edit

rc.22: the four items and the exclusion text below are rc.21's, item 2
reworded for the one-step removal of ids and names, and the edit is still
not made: this increment's brief forbids editing any requirements page,
`INTENT.md` or `PRODUCT.md`. Item 2's sentence was read against rc.22's
code, not run as a separate test: `record_names` drops unasked each name
`_droppable` returns and withdraws each id `_withdrawable` returns, both
over every citer `_citers_outside_records` lists, and keeps one whose
citers cannot all be listed, as while the record is merged; a page no
declared surface reads is no read page, so `_droppable` never sees its
names and the record keeps its entry until `stdo retarget` or `--drop`
names it, with its names; `_withdrawable` withdraws an id that no page whose
names the record keeps declares, so the ids of such a page leave though its
entry stays (outcome row 70); `_drop_refusal` refuses a drop while a
citation outside a record names the target; `retarget` changes only the entries of the pages its move
names; an id that leaves is listed in `withdrawn`, and a page that declares
it again is reported until `--restore`. The words "leaves at the next
write" of the draft after rc.21's cut are now "leaves when the whole record
is written", since a merged record keeps the name at its repair and drops
it at the write after; and the sentence names "a name a read page, or the
basis, no longer holds" and "an id no page whose names the record keeps
declares" apart, since a page no declared surface reads keeps its names. Items 1, 3 and 4 and the exclusion text are
unchanged from rc.21.

- **C3: requirement authority for the reference tooling.** The owner
  approved the four draft items of
  `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.15-work/design/REQUIREMENT_PROPOSAL.md`
  to be appended to the Reference Binding Requirement in
  `specification/requirements/README.md`, and his reviewer's position on
  rc.18 keeps the four items with the first three reworded. The edit is not
  made: rc.16's attempt was refused by the permission system, and the
  briefs since forbid editing any requirements file. The reference
  tooling page's `Implements:` line and its traceability rows marked "none"
  stand. The requirements page is outside the installed payload, so the
  edit needs no recut.

  The proposed final wording follows, each sentence checked against the
  code of the cut named above (the design page's laws and
  `PRODUCT_DEFINITION.md`, Reference check, say the same). Items 1 to 3 are
  reworded; item 4 is kept as drafted.

  1. The toolchain manager lists, when asked, every citation of a heading,
     id or page that the check reads, before the heading, id or page is
     renamed, moved or removed and after it is gone, a withdrawn id's
     included. When it moves a page or heading, it lists apart each place
     that names the old place in text the check does not read, and changes
     none of them.
  2. The toolchain manager keeps a generated record of the names the
     Product's pages hold, written only by its own commands, by which the
     check tells a renamed or removed name from one never written. A name
     a read page, or the basis, no longer holds, or an id no page whose
     names the record keeps declares, leaves the record unasked when the
     whole record is written and nothing outside a record cites it, and
     stays while cited or while its citers cannot all be listed; a page no
     declared surface reads stays recorded, with its names, until a move or
     a drop names it, and a drop is refused while a citation outside a
     record names it. The names of a page whose names the record no longer
     keeps leave it unasked, its ids as any id does. A move by the manager
     changes only the entries of the pages the move names. An id that
     leaves the record is kept as withdrawn, and a page that declares it
     again is reported until the id is restored on request.
  3. After a page, file, folder or heading moves, the toolchain manager
     rewrites, when asked, each citation of the old place that the check
     reads: its path, its fragment only where the heading moved, a link's
     label that opens with the old page's name, a plain citation's member
     name and a definition field that locates the old page; and, in the
     moved text alone, each relative link, so that it names what it named
     before. It changes no text an anchor is made from: in a heading's
     words a link's label is kept as written and listed, a citation written
     as the words themselves is listed as not changed, and a link's
     destination is rewritten. Of the names record it changes only the
     entries of the pages the move names; it writes nothing in any other
     record, a generated region, another Product's tree or the basis. It
     lists each place it did not change or kept as written, and exits 1
     while any is not changed or the names record keeps or refuses a name
     the move left; a citation kept in a record, or a label kept, does not
     change the exit. Without `--write` it lists exactly what the write
     would do. A move then costs one command, and a hand edit only where it
     lists a place as not changed.
  4. Kept as drafted: "Each remedy the check gives is written in the form
     of its place. Each command and link it names runs or resolves as
     written and repairs the citation it stands at; where no command does,
     the remedy says to correct the citation by hand."

  Item 3's "in the moved text alone, each relative link, so that it names
  what it named before" is not held where a section moved by hand is cited
  by nothing: `retarget` of the section prints "nothing to rewrite" and
  leaves the section's own link dead from its new place (Found during this
  increment). The sentence is kept, as the law the design states.

  What each rewording removes from the draft, against the code:
  - Item 1's draft said the manager lists mentions before the move.
    `--cited` lists no mention; `retarget` and the check's message for a
    gone page list them after the move. `--cited` also lists the citations
    of a target after it is gone (from rc.16) and of a withdrawn id (from
    rc.17).
  - Item 2's draft said the record is "written only by its own command" and
    a name is dropped "only when asked". `retarget --write` writes the
    entries of the pages a move names, and drops the names the move carried
    unless a mention still names the old page; `record-names --write` drops,
    unasked, the names of a page now read as one whose names the record does
    not keep, such as a design record become superseded; and, from rc.22,
    each name and id a read page or the basis no longer holds that nothing
    outside a record cites (the owner's decision for ids, the Executive's
    ruling for names). An explicit drop is refused only while a citation
    outside a record names the name; a mention does not refuse it, and
    keeps no name.
  - Item 3's draft said `retarget` changes only a citation's path and
    fragment and writes no record, and that a move costs no hand edit. It
    also rewrites the label, member name, definition field and own links
    listed above, writes the names record's entries of the pages the move
    names, and, from rc.19, keeps every anchor: a citation written as a
    heading's words is listed as not changed and needs a hand edit, for
    which its listing gives the alias, or the heading's own move, that keeps
    the heading's citers (`retarget._in_heading`).
  - Item 4 is held at every form rc.21 read; rc.22 adds the not-current
    reason's two ways, each applied as written by `RemedyLaw` at outcome
    rows 56, 63, 65, 67, 69, 70 and 72. The wording of item 4 is kept as
    drafted.

- **The earlier Product's exclusion, scoped to its own line.** The earlier
  source line's `v2/specification/PRODUCT.md`, Exclusions, says "the bounded
  toolchain manager executes only distribution, integrity, locator,
  bootstrap, and explicitly selected basis and companion-update mechanics"
  and that the line has "no ... semantic-conformance engine". Proposed text
  for the owner, replacing that clause (a product_reprice of the earlier
  line):

  > the bounded toolchain manager, as this line governs it, executes only
  > distribution, integrity, locator, bootstrap, and explicitly selected
  > basis and companion-update mechanics; the shared manager's current
  > scope, the reference tooling among it, is governed by the current
  > method's Product

  This is the second of the two ways the requirement proposal gave and the
  first step of the seam settlement below. It changes one Product's text and
  moves no file.

## Dead citations on the Product page, for the owner

The whole v3 Product, measured by this cut's installed manager against the
store holding its basis 3.0.4, reports five breaches, all in pages this
increment may not edit. Proposed replacement text for each, none applied:

- `specification/PRODUCT.md:97`: the link
  `../../../.ai-workspace/work/SDLC_DEFAULTS_2026-11-14/ACTIVATION.md` names
  the repository root's `.ai-workspace/work/SDLC_DEFAULTS_2026-11-14/`,
  which git does not track (the folder exists, untracked, only in the main
  checkout), the same class as the four links item 3 corrected. Proposed,
  as item 3 wrote those: "The admitted cross-Product work (the untracked
  record `.ai-workspace/work/SDLC_DEFAULTS_2026-11-14/ACTIVATION.md`)", a
  name in a code span and no link; or the owner tracks the folder.
- `specification/PRODUCT.md:293`: "SPEC_METHOD, Agentic Construction
  Execution" and the rule id STDO-UP-020 name nothing the method's standards
  hold now: no heading of `build_tenants/common/standards/` holds those
  words, and no page there holds that id. The check's message offers an
  alias in `SPEC_METHOD.md`, which would declare a heading's earlier anchor
  that SPEC_METHOD no longer has. Proposed: the owner names the section
  that governs the outcomes a coordinator can give a delegated result now,
  and the sentence cites it by the plain form; or the sentence drops the
  citation, since the grant it introduces is scoped to the historical C3
  reconstruction.
- `specification/PRODUCT.md:304` and `:306`: "REFERENCE_FRAME_METHOD,
  Applicability And Required Results" and "REFERENCE_FRAME_METHOD, Result
  Conjunction" name a standard the method's standards folder does not hold; the message gives
  the nearest, REFERENCE_FRAME. Proposed: line 306 cites "REFERENCE_FRAME,
  Result conjunction", a heading that standard holds; for line 304 no
  heading of REFERENCE_FRAME holds "Applicability And Required Results", so
  the owner names the governing section (ACTIVATION holds a heading
  "Applicability"; whether it governs is the owner's reading).
- `specification/requirements/A_C_DEPENDENCY.md:39`: the fixed theory's
  "Cut: stdo://releases/v2.5.1-rc.2/" names the method's release
  v2.5.1-rc.2 (the tag `specification_methodology/v2.5.1-rc.2`) in a
  requirements page (`version-in-name`). rc.20 proposed moving the cut,
  manifest and digest lines to the binding place the Product Definition
  locates for the dependency. This cut ran that proposal and one other, each
  on its own copy of the v3 Product (a `git archive` of `feed45619768b625ae61851806d18266976da982`, whose
  files carry that commit's time, 02:14:40, and whose Product page,
  requirements pages and definition equal the freeze's, with
  the axiom indexer's definition beside it, `rc.21-work/theory/`, made by
  `rc.21-work/scripts/theory.py`), checked by the installed rc.21 manager
  against the 3.0.4 store (`rc.21-work/logs/theory/installed-rc21-*.txt`;
  the source manager gave the same lines, `source-*.txt`). The copy lacks
  the sibling Products and the untracked folders, so its total, 48
  breaches, is not the Product's 5; the comparison is line by line against
  the unedited copy.
  - rc.20's proposal does not clear the breach. The check reports the same
    `version-in-name` at `specification/DEPENDENCIES.md:7`, the page the
    definition then locates, since the method's release is named only at the
    basis, `constitution.stdo`; no other line changes. It is withdrawn.
  - Proposed instead, and run: line 39 reads "- Cut: the method's release
    whose manifest has the SHA256 below". The breach goes, and no breach or
    note is added: the check of the copy then reports no
    `version-in-name`. The manifest and calculus digest lines stay in the
    page as they are, so the cut is still bound by its manifest digest; the
    page's Immutable Mechanical Subject table still names the axiom
    indexer's tag `refs/tags/axiom_indexer/v2.5.1-rc.2` at line 49, which
    neither run reports. This is a requirement edit, the owner's; the build
    made none.

## rc.21's closing read, carried

The reference tooling page was read once, law by law, against its code at
the freeze. Each line below says what was run and what was read. Run:
every code unit and test the four design pages name exists
(`closing/names_exist.py`, `closing/names_exist.txt`: 141, 26, 16 and 2
names checked; the only misses are two file names and the basis reader
page's naming convention `read_basis.function`, as at rc.20); the code
units changed since rc.20's freeze are listed by `closing/changed_units.py`
(`closing/changed_units.txt`: in `reference_binding` 12 changed and 14
added, in `retarget` 7 changed and 3 added, `util.write_whole` added, and
`cli`'s parser, `run` and `main`); the suite's tests at both freezes are
listed by `closing/test_ids.py` (`closing/test_ids.txt`). The read found no
law of the reference tooling page that the code does not hold. No design
page changed after it.

rc.20's closing read is superseded by this one.

- **Classification**, **Citer listing and check agree**, **Places by kind**
  and **Exit and notes**. Read from the diff: of the units these laws rest
  on, rc.21 changed `scan_page` only in the advice a numbered heading is
  given, `_dead_ids` and `_citation_remedy` only in the arguments they pass
  to `_heading_remedy`, and `check_references` only in the gone page's
  message and an unreadable record's standing. Run: every test these laws
  name passes in the whole suite on the freeze (581 tests).
- **A rewrite changes only the part asked** and **Writes stay inside their
  codomain**. Read from the diff: rc.21 changed `retarget._plan`,
  `_own_links` and `_mentions` only in the reason each kept or not-changed
  item carries and in a record of each own link re-based, which a failure's
  message lists; what is rewritten, kept or not changed is as at rc.20. Run:
  `RetargetChangesOnlyThePath` and `Retarget` pass.
- **Printed remedy**. Run: `RemedyLaw` over every row of the outcome table,
  now 61 rows; each remedy it cannot apply as written is listed by name with
  a reason, 14 shapes over 87 (row, shape) pairs (rc.20: 12 over 76). The
  new shapes are "citers to repair" (row 56) and "numbered heading, its
  words by hand" (rows 55 and 61); "correct by hand" grows from row 6 to
  rows 6, 53, 54, 59 and 60, and "gone page named in other forms" from rows
  41, 42, 46 and 49 to those and 54, 58, 59 and 60. On the installed cut,
  `increment-probes/remedy-cases/` equal rc.20's.
- **One decision for message and move**. Read: the message and `retarget`
  still decide by `_anchor_reads` and `_Moved.left_as_written`, and the
  collision check both use is `_address_change`, which `_heading_remedy`,
  `_gone_advice` and `retarget._in_heading` call.
- **`retarget` changes no anchor**, **`retarget` rewrites enough** and **The
  dry run predicts the write**. Run: the property tests over every move of
  the outcome table pass, rows 59 and 60 among the moves.
- **The names record changes only as its operation declares**. The law's
  new clause says a record of another shape or cut short is written over
  only as Names-record states says. Read: `record_names` refuses an
  unreadable record before any write and writes over it only with
  `--rebuild-without-withdrawn`. Run: `RecordStates`, each command on each
  state and a record cut at every byte.
- **An id, once withdrawn, is never declared again**. Read: the rule for
  which ids leave `ids` is as at rc.20; ruling D corrected the sentence to
  it: an id leaves only by a drop naming it, or where every page declaring
  it is one whose names the record does not keep. Run:
  `WithdrawnIds.test_an_id_whose_declaration_or_page_is_removed_stays_held`
  and `test_an_id_only_a_page_the_record_keeps_no_names_of_declares_is_withdrawn_unasked`;
  on the installed cut the reviewer cases `withdrawal-*`.
- **A proposed address is checked before it is printed**. Read: each remedy
  that writes an alias or changes a heading's words goes through
  `_address_change` before it is printed: the check's heading remedy
  (`_heading_remedy`, with `_written_collisions` where the correction leaves
  the words to the author), the names record's gone-page message,
  `retarget`'s reason (`_in_heading`) and the numbered heading's advice. The
  alias at a renamed heading proposes the earlier anchor, which no element
  holds while its citation is dead, and a repeated heading's numbered anchor
  is not given as an alias where the page holds its words (`_renumbered`).
  Run: `RemedyLaw` compares addresses and resolved elements before and
  after every remedy it applies; on the installed cut, the reviewer cases.
- **A write is whole or not at all**. Run: a search of
  `reference_binding.py` and `retarget.py` finds no write but
  `util.write_whole`, at `retarget._apply`, its restore, and
  `reference_binding.record_names`; `WriteFaults` refuses each write and
  each rename in turn. The manager's other writers are outside this law (the
  class C list).
- **A failed command says what it did, and its rerun finishes the plan**.
  Read: `retarget._apply` checks each file before any write, writes pages,
  then the record, and on a failure `_restore` restores each page it
  replaced that still holds what it wrote and raises with the lists;
  `record_names` writes one file. The double fault, a restore that fails, is
  listed as left rewritten, as the Writes section says. Run: `WriteFaults`;
  on the installed cut, `retarget-fault`.
- **No unreadable names record is rebuilt silently**. Read:
  `_unreadable_record` is the one message for the state; it names the `git`
  commands and the one `stdo` command that writes over the record. Run: a
  search of `reference_binding.py` finds `record-names --write` named in no
  other message but the drop remedies, which a readable record's messages
  give; `RecordStates`; on the installed cut, `record-cut*` and
  `record-shape`.
- **PRODUCT_DEFINITION, Reference check, and the release note**. Read: their
  new sentences say what the code does, against the same tests and the
  reviewer cases; the release note's diff between the two freezes adds or
  changes one bullet per ruling.
- **Basis reader, definition adoption, source-line seam**. Run: no unit of
  their code is in `closing/changed_units.txt`, their pages did not change,
  and every unit they name exists.

## The seam between the two source lines

[The source-line seam page](../../../build_tenants/common-design/source-line-seam.md)
states the facts. The manager's code and tests live in the earlier line's
tree and are declared by its Product Definition. The reference tooling's
design lives on the current line's design surface, under the current
line's requirement. The earlier line's `PRODUCT.md`, Exclusions, still
excludes "semantic-conformance" tooling from the manager. This increment
changed no definition.

The smallest lawful settlement the build proposes, for the owner (a
product_reprice of the earlier line, no requirement change on the current
one), is the reviewer's position, the exclusion scoped to its own line:

1. Replace the exclusion's clause with the text proposed under "The pending
   requirement edit" above. It changes one Product's text and moves no file.
2. Then, as a design_reframe when the owner wishes it, one definition
   declares the manager's tests, so a Product Definition binds the test
   surface the design pages name (the seam page's D3), and the manager's
   design keeps the two homes the earlier line's `TOOLCHAIN_MANAGER.md`
   already routes between, now declared (D2). The earlier line's `$schema`
   locator (D4) is replaced by the schema's `urn:` identity when that
   definition is next adopted onto a cut that ships one, as `stdo adopt`
   does.

## Design differences for the owner, carried

- **Definition adoption, D1, the locator fallback, is now a documented
  compatibility limit** (item 2), no longer the owner's to settle. Where the
  definition does not name its schema by a `urn:` and the cut ships a schema
  without a `urn:` identity, `stdo adopt` writes the locator
  `<basis uri>standards/schemas/product-definition.schema.json` into
  `$schema`, and its own check reports that value as `version-in-name`. The
  law is stated over cuts whose schema has a `urn:` identity; every cut of
  this line ships one, so only a cut built otherwise meets the limit. The
  release note says so in its `$schema` paragraph.
- **Basis reader, D5 and D6.** As at rc.18: "refusal over a guess" is held
  case by case (D5); heading words with emphasis by `_`, a backslash escape,
  a reference link or a code span holding a tag anchor otherwise than the
  check, and no heading the payload ships holds them (D6).
- **Source-line seam, D2 to D4.** Two homes for the manager's design (D2),
  the manager's tests declared by no definition of the current line (D3),
  and the earlier line's definition's `$schema` a `stdo:` locator (D4). Each
  is the owner's, through the settlement above.

## The Executive's rc.21 rulings, built, for the owner to overrule

They are the Executive's rulings (the seventh increment's brief), not the
owner's.

- **A. The write outcome is a declared carrier; every write is whole or not
  at all.** The design page's Writes section enumerates the write sites with
  their code units (`retarget._apply`, in three orders, and
  `reference_binding.record_names`), and two laws: "A write is whole or not
  at all" (`util.write_whole`: a temporary file in the file's folder,
  flushed and synced, the file's mode kept, one atomic rename, the temporary
  file removed on failure, a symbolic link never written through or
  replaced) and "A failed command says what it did, and its rerun finishes
  the plan" (exit 2; each file restored, left rewritten or not written; the
  names record written last; a rerun is a first run). `WriteFaults` refuses
  each write of each command in turn, part-way through its bytes, and each
  atomic rename, over every move of the outcome table and over
  `record-names`. The manager's other writers are listed below as a class C
  item, not changed.
- **B. An unreadable names record is a declared state; no command rebuilds it
  silently.** The design page's Names-record states table gives the outcome
  of each state (absent, readable, another shape, cut short or not
  parseable, merge marks) for each command. `record-names --write` refuses
  an unreadable record with exit 2 and names its restore from version
  control; only `--rebuild-without-withdrawn` writes over it, saying the ids
  it withdrew are forgotten. No other message names a command that writes
  over it. A merged record is still repaired keeping every name and
  withdrawn id either side kept, and an absent record is a first creation.
  `RecordStates` runs every command on every state, cuts a record at every
  byte and runs the printed restore in a repository.
- **C. A proposed address is checked before the remedy is printed.** The
  design page's Proposed addresses section and the law "A proposed address
  is checked before it is printed": no remedy the check, the names record's
  message or `retarget` prints, applied as written, makes two elements of a
  page answer to one address, moves an address, or makes an address name
  the first of two headings of the same words; otherwise the remedy is the
  one that changes no anchor, or the correction by hand naming the
  collision. The reverse direction, `x-1` becoming `x`, is checked by the
  same comparison of each page's addresses before and after. `RemedyLaw`
  compares the element each live citation resolves to and each page's
  addresses before and after each remedy it applies, and holds that no live
  citation comes to cite the anchor of one of two headings of the same
  words; outcome rows 52 to 61 hold the collision shapes.
- **D. The withdrawal sentence.** Corrected in the design page,
  `PRODUCT_DEFINITION` and the release note (above). The Executive's
  addition to ruling D, the owner's decision of 6 December, came after the
  cut and is built after it (the first section of this page).
- **The text stays within the frame limits; one release-note bullet per
  ruling.** The largest read-first set is 19,766 bytes and the largest
  adopt-alone cost 43,918 bytes (`ticket-build`), under 20,000 and 44,000.

## rc.21's choices, carried, for the Executive or the owner to overrule

- **A failed `retarget` restores what it replaced.** The ruling asks that a
  failed command say what it did and that its rerun finish the plan. The
  build restores each page this run replaced that still holds what it
  wrote, so the Product is as before the command and a rerun is a first
  run; the alternative, leaving the replaced pages and finishing on the
  rerun, would make the rerun depend on what the first run left. The one
  boundary is a restore that fails too: the command then lists the file as
  left rewritten, and the rerun reads it as the plan's result (the design
  page's Writes section).
- **A dry run of `record-names` refuses an unreadable record too**, with the
  same message and exit 2, so a dry run predicts the write.
- **Another definition's names record is read as another shape.** A record
  whose `definition` field names another Product Definition is refused as a
  record of another shape, since its withdrawn ids are not this Product's.
- **The refusal's message writes `record-names` without backticks in its
  middle**, so that only the two `git` commands and the one `stdo` command
  stand as commands.
- **`--rebuild-without-withdrawn` is refused on an absent or readable
  record**: an absent record is a first creation by `record-names --write`,
  and a readable one has nothing to rebuild.
- **The numbered heading's advice keeps its rule's words first.** Where the
  words without the number are another heading's, the advice reads "name the
  section by its heading alone, without a number, in words no other heading
  of the page holds: written without its number, as Approval, approval, the
  address of the heading at line 7, would name the heading at line 3". The
  build reads it as naming the collision and asking for other words; the
  reviewer case now follows it (`numbered-taken.txt`: "Board approval", then
  the drop the record's message names, 0 breaches) and keeps the words
  without the number as a control (exit 2).
- **The words a correction by hand may write are checked against the page's
  addresses.** Where a correction leaves a heading's words to the author,
  the path to where a page is now, the check cannot know the new words. The
  build checks each text of the citation's form the correction may write
  that makes another element's address (`_written_collisions`, `_of_form`):
  for a path, a text ending in the path's suffix and what follows it; for an
  id, an id. A heading whose words are only the citation therefore meets no
  collision from a heading of other words. The check names the text with
  the collision ("where the correction writes rules.md, ..."). This was
  found by the reverse-direction probe after the first rehearsal and built
  before the freeze (rows 59 to 61).
- **A heading given an earlier heading's words is a taken address.** The
  earlier heading keeps its address, but the address then names the first of
  two headings of the same words, which the check reports at each citation
  of it (`numbered-anchor`). The build treats this as taken, for the check's
  remedy, the gone page's message, `retarget` and the numbered heading's
  advice alike.
- **The gone page's message says "where a rewrite of those words would take
  or move an address"**, where rc.20 said "any rewrite", since the words a
  correction may write are now checked too.
- **The renumbered rule may catch a heading such as "Step 1".** A gone
  anchor of the form `<words>-<n>` whose `<words>` the page holds is read as
  a repeated heading's numbered anchor and is not given as an alias
  (`_renumbered`); the gone anchor of a heading whose own words end in a
  number, `step-1` beside a heading `Step`, is read the same way, and its
  citers are told to cite the heading they mean by its present anchor. No
  case of the outcome table meets it.
- **The reviewer case forces the rename rc.20 listed.** In `label-taken` and
  `label-collision` the case applies rc.20's rename by hand whatever rc.21
  prints, to show the collision it causes; on rc.21 that step is a control,
  since rc.21 lists no rename there.
- **The manager comparison's withdrawal sentence** in the rekeyed proposals
  is restated with ruling D's wording.
- **Tests first, twice.** The tests of rulings A to C were written first
  (`feed45619768b625ae61851806d18266976da982`); on rc.20's code (the working tree before the code commit,
  and again from a `git archive` of `feed45619768b625ae61851806d18266976da982`, whose source equals
  rc.20's freeze, with the same counts,
  `tests/tests-first-archive-feed45619-*.log`) they failed as
  `tests/tests-first-feed45619-on-rc20-*.log` show:
  `WriteFaults` 61 failures in 5 tests, each a part-written file such as
  "stdo_default.names.json: 0 bytes before, 434 after" (every row failed at
  the names record's write before `retarget`'s own faults ran),
  `RecordStates` 8, `RemedyLaw` 5, the outcome table 9, `RemedyInAHeading`
  1, `DesignCodeUnits` 15. The rows 59 to 61 and the repeated-words measure
  were written first again (`c197c49c9304221665e3405370bc058dbdd56f53`) and failed on the source of
  `eda51f64d2b7bcac50052513fa466bae4cfea102`, which `c197c49c9304221665e3405370bc058dbdd56f53` holds unchanged: the outcome table 4,
  `RemedyLaw` 4 (`tests/tests-first-c197c49c9-on-eda51f64d-*.log`, and
  from a `git archive` of `c197c49c9304221665e3405370bc058dbdd56f53`,
  `tests/tests-first-archive-c197c49c9-*.log`).

## Closed at rc.21, carried

- **The reviewer's finding 1 on rc.20**, a printed repair redirecting a live
  link: closed by ruling C (`increment-probes/reviewer-cases/label-taken.txt`,
  `words-taken-later.txt`, `words-taken-earlier.txt`, before and after).
- **The reviewer's finding 2 on rc.20**, a failed write losing authored work
  or withdrawal history: closed by rulings A and B (`retarget-fault.txt`,
  `record-cut.txt`, `record-cut-1024.txt`, `record-shape.txt`,
  `record-cut-by-hand.txt`).
- **The withdrawal sentence** "because no page whose names the record keeps
  declares it now": corrected by ruling D.

## The Executive's rc.20 rulings, built, for the owner to overrule

They are the Executive's rulings (the sixth increment's brief), not the
owner's.

1. **The message operation is total over (citation form × place).** At every
   form in a heading's words the remedy has one shape: keep the heading's
   earlier anchor, then the correction. The design page states the text
   exactly (Rewrites inside an anchor-bearing element).
2. **No printed link, alias target or command argument names a page, file or
   standard that is not there once the remedy is applied, unless the words
   say so.** Where the destination cannot be known the remedy says to correct
   by hand and names none.
3. **The law covers every printed remedy**: "a remedy applied as written
   turns no live citation dead and leaves the citation it stands at live or
   says in words that it cannot". `RemedyLaw` applies the remedies over every
   outcome row; the remedies it cannot apply as written are listed by name
   with a reason, and the list is asserted exactly.
4. **rc.19's exception clause is restated as the anchor law taking
   precedence.**
5. **The anchor-bearing elements are enumerated** (the design page's carrier
   row, Anchor-bearing element).
6. **PRODUCT_DEFINITION, Reference check is corrected within the frame byte
   limits**, with one release-note bullet; the two cases are reproduced on
   installed rc.19 and installed rc.20, each printed remedy applied exactly
   as written, then the check run.
7. **Item 2**: the names-record law matches `_drop_refusal`.
8. **Item 3**: the property over every move row derives the kept rules from
   the design's carrier.

## rc.20's choices, carried, for the Executive or the owner to overrule

The text is rc.20's: in it, "this increment" and the items are rc.20's.
Where rc.21's ruling C finds a collision, its correction by hand takes the
place of the heading's remedy text below (This increment's choices, above).

- **The heading's remedy text.** At every citation written as text in a
  heading's words the message reads: "first keep the heading's anchor: write
  `<a id="X"></a>` on the line directly after the heading, beside any alias
  already there, since the citation stands in its words and no command
  rewrites it; then" the correction (`reference_binding._heading_remedy`).
  X is the heading's anchor as it stands.
- **The corrections by hand that follow it.** Where the cited page or file
  is gone: "correct the path to where the page (file, folder) is now, or
  remove the citation", naming no destination, since the check cannot know
  it. Where a plain form's standard is gone: "correct the member's name to
  the standard that holds the heading now, or remove the citation", naming
  the gone standard by its path, with the words that it does not exist.
  Where a gone page's fragment is held by one other page and a link the
  message writes keeps a label the anchor is made from: "write {link}:
  {anchor} is now in {page}", naming no command. Any other target state
  takes the remedy it takes at any other place with no command: the alias
  in the cited page, or a heading, id or label it holds, the form's own
  spelling, the angle brackets of text written as a link.
- **The alias stays where the correction keeps the heading's words.** Where
  the correction leaves the heading's words as they are (the cited heading
  renamed on another page), the heading's alias is still given first, so
  the heading's anchor then stands both as its own and as the alias; the
  check accepts the pair (`closing/p9.txt`). The message does not tell the
  two cases apart; the alias is redundant there, not harmful.
- **"Beside any alias already there" in every alias remedy.** The clause is
  written in each alias the check, the names record's message and
  `retarget` give, since an anchor line below an alias line is no alias and
  makes the report invalid. It is the only difference of most probe outputs
  from rc.19's (`rc.20-work/compare_dirs.py --alias`).
- **What counts as a heading's words.** The heading's remedy is given only
  where the citation's own text is what the anchor is made from: a bare
  path, a path in angle brackets, text written as a link, a plain form, an
  id, a lettered label and a mention. A Markdown link's destination in a
  heading is not: there the message gives the link's remedy and `retarget`,
  and the label is kept as written. An `id` or `name` value is not a
  heading's words: no citation stands in one, since the check blanks those
  values, and a path written there is a mention with a mention's remedy
  (`test_a_path_in_an_id_value_is_a_mention`, `6035f9e6773f4353a98bf1ddb6fe9d3c50a4b8b7`, `ba9b2844ce429af42abd165f1229da69c1716827`).
- **Text written as a link to a page not there.** Outside a heading's words
  the message gives the gone page's remedy, the `retarget` that rewrites its
  citers where the page moved, and adds that as written it is no link. rc.19
  gave the link with its destination in angle brackets at the gone page,
  `[p](<my pond.md>)`, which does not resolve (scope probe `p07` shows the
  change for a page that never existed).
- **A gone standard of the method's own tree.** Outside a heading's words
  the message names `stdo retarget <standard> <new page> --write`, where the
  standard was renamed in its folder, which rewrites the member's name in
  every citer, and otherwise the correction by hand.
- **The non-mechanical remedies, listed with reasons.** `RemedyLaw` applies
  each printed remedy on its own copy of the Product; where a remedy names
  nothing it can apply as written, the row and shape are listed in
  `RemedyLaw.NOT_MECHANICAL` with the reason, and the list is asserted
  exactly: 12 shapes over 76 (row, shape) pairs. They are: the alias at a
  renamed heading where the cited heading was never on the page; a choice
  among what a page holds; a path outside the Product's root; the gone
  page's message naming the places in heading words to rewrite by hand; in
  a heading's words, the alias applied and then the author's choice of id
  or label (row 47); in a heading's words, the alias applied and then a
  moved page's own path in angle brackets, which names from the new place a
  page that was never there, so no move fills the correction (row 43); the
  branch for a moved page where the row removed the page, and the branch
  for a mistyped path or a page removed on purpose; "moved" where no new
  place is known, and its other branch; and a page the names record never
  listed, with its command.
- **Corrections by hand filled from the row's move** (`99ea1338a17e5b1797a0ebd9f745be66ba819291`). "Correct
  the path to where the page is now" and "correct the member's name to the
  standard that holds the heading now" are applied with the place the row
  moved the target to, as the author knows it; rows 41, 42 and 46 are then
  applied with the heading's alias, and the heading's citer and the citation
  are asserted after. Row 43 stays listed: its moved page's own path names,
  from the new place, a page that was never there.
- **The move rules are read from the design page.** `move_rules()` reads the
  rule column of the Move items table; the test asserts the set is not
  empty, not a count.
- **`retarget` gives every kept and not-changed item a `rule`**, from the
  Move items table (`retarget._form_rule`, `_WITHHELD`). Its JSON output
  carries the new field; the text output is unchanged.
- **Two test commits.** The tests were written first (`259939aebf1509e2bcefd9454e6095a74a08fc8b`, 57
  failures in 61 tests on rc.19's code); the advisor's review after the code
  commit added a second test commit (`99ea1338a17e5b1797a0ebd9f745be66ba819291`: the corrections filled from
  the row's move, the id-value mention), run first on `40e729bcaf2b473188da492394d3745fbeb17e65` (2
  failures) and on rc.19's code (8 failures, 1 error), then its code commit
  (`ba9b2844ce429af42abd165f1229da69c1716827`).
- **PRODUCT_DEFINITION's sentence on a gone page.** "It names a page that is
  not there only where its words say the page is gone": the retarget command
  names the old page as its first argument, under "where the page moved".
- **The release-note bullet** stands after the `stdo retarget` bullet, whose
  last clause now says the message gives the heading's alias first.
- **The names-record law for `record-names`** says "unless the record lists
  the name, the pages no longer hold it and nothing outside a record cites
  it" (item 2); PRODUCT_DEFINITION's "a drop of a name still cited is
  refused" was left, since it is narrower than the code but not false.
- **A third remedy case.** `remedy_cases.py` runs, beside rc.19's two cases,
  the text-link heading while its page is still there, which met the same
  defect on rc.19 with no move at all. It was added after the rehearsal.
- **`releases/3.3.0-rc.20/RELEASE.md`** says it selects the three Products
  of 3.3.0-rc.20 and that 3.3.0-rc.1 to 3.3.0-rc.19 were never published.

## Closed at rc.20, carried

The text is rc.20's: in it, the items are rc.20's.

- **rc.19's closing finding at a plain form in a heading's words**: the
  message asked for an alias in the gone standard's page. Closed by item 1
  (`increment-probes/remedy-cases/plain-heading.txt`, before and after).
- **rc.19's closing finding at text written as a link in a heading's
  words**: the printed link named the gone page and, applied, renamed the
  heading's anchor. Closed by item 1 (`textlink-heading.txt`, and
  `textlink-there.txt` for the page still there).
- **The names-record sentence worded wider than the code**: closed by item
  2.
- **The converse of the anchor law held only by named cases** (rc.19's
  "Found during this increment"): closed by item 3.
- **Requirement item 4's note**: the code now meets the item at both forms
  (The pending requirement edit, above).

## The Executive's rc.19 rulings, built, for the owner to overrule

They are the Executive's rulings (T-009 row 12f), not the owner's. The text
is rc.19's: in it, the items are rc.19's.

1. **The defect is an undeclared input**, a rewritten span inside a
   heading, which breaks two stated laws: a rewrite changes only the part
   asked, and no named command turns a live citation dead.
2. **`retarget` changes no anchor.** Each page holds the same anchors before
   and after; a label inside a heading is kept as written and listed. Built
   with a property test over every move row (item 1).
3. **The dry run predicts the write.** The listed changes and the record
   equal what `--write` produces. Built with a property test over every move
   row (item 1).
4. **Adoption's law over cuts whose schema has a `urn:`**, the rest a
   documented compatibility limit (item 2).
5. **The four dead links in unshipped pages that are not a Product page are
   corrected** (item 3). The requirements page, any `PRODUCT.md` and the
   four dead citations on the Product page are not done without the owner.

## rc.19's choices, carried, for the Executive or the owner to overrule

The text is rc.19's: in it, "this increment" and the items are rc.19's, and
paths name rc.19's records, `../STDO_3_3_RC19_2026-12-05/`.

- **The anchor law has no exception.** The ruling allowed "the moved names
  apart"; the law states none, since `retarget` refuses a new anchor the new
  page does not hold (`retarget._move`), so it renames no heading, and a
  heading the move names was renamed by hand before the command.
- **The named-command law gains one exception.** A moved text's own link
  written in text an anchor is made from, as a path in angle brackets or text
  written as a link, cannot be re-based without renaming that anchor, so
  the hand move leaves it dead; `retarget` lists it as not changed, the
  message gives the hand edit, and only such citations raise the count of
  dead citations after the command (`heading-neighbours/own-link.txt`).
  rc.20: restated as the anchor law taking precedence, under the law now
  named "Printed remedy", which leaves each such citation out of the count
  (ruling 4).
- **The predicate for a span in angle brackets.** `_anchor_reads` writes its
  probe letter before the closing `>` of a span written `<...>`, so a
  destination in angle brackets in a heading's words is read as text an
  anchor is made from, as CommonMark renders it. Written after the whole
  suite failed `LinkFormsByPlace`'s heading cell on the first draft of the
  code, which put the letter after the `>`.
- **A test amended** (`7045af342e907038afee53573cef14d4dab2fe36`). `LinkFormsByPlace` had asserted that
  `retarget` rewrites a path in angle brackets in a heading's words; it now
  expects the path not changed, reported dead with the heading-words remedy,
  and the names record keeping the page. The amended test fails on rc.18's
  code (`tests/tests-first-7045af342.log`).
- **A label in a heading's words is no mention.** A link's label that opens
  with the old page's name, in a heading's words, is kept and listed as
  kept, and no longer read as a mention that keeps the old page in the
  names record (`RetargetLaws.test_a_label_that_opens_with_the_pages_name_is_no_mention`);
  the names record's message for the gone page no longer lists it
  (`heading-link/other-page.txt` against `before-rc18/`).
- **The gone page's message lists each heading citer.** The names record's
  dead citation for a gone page names each place in a heading's words, says
  no command rewrites it there, and asks for each heading's earlier anchor
  as an alias, `<a id="<earlier anchor>"></a>`, before the `retarget` the
  message names. rc.20: it lists them "after writing that heading's anchor
  as an alias, beside any alias already there", and a mention in an `id`
  or `name` value is listed with the other mentions.
- **The alias is claimed only where the message gives it** (`87a2f2793834287e11495d8fa702c2522d7f0fe2`).
  PRODUCT_DEFINITION, the release note and the design page now say the
  check's message gives the alias at a bare path or a path in angle
  brackets in a heading's words; text written as a link keeps its form's
  remedy and a plain form its standard's (the two findings of rc.19's
  closing read). rc.20: the message gives the heading's remedy, the alias
  first, at every form in a heading's words, and the three texts say so.
- **Item 2's release-note line** is a sentence in the existing `$schema`
  paragraph, not a bullet of its own.
- **Item 3's links are rewritten as names.** Each dead link into the
  untracked archive is now the file's name in a code span, with no link;
  tracking the archive would add files the source project dropped.
- **`releases/3.3.0-rc.19/RELEASE.md`** says it selects the three Products
  of 3.3.0-rc.19 and that 3.3.0-rc.1 to 3.3.0-rc.18 were never published.

## Closed at rc.19, carried

The text is rc.19's: in it, "this increment" and the items are rc.19's, and
"the closing read above" is rc.19's, in
`../STDO_3_3_RC19_2026-12-05/OPEN_FOR_OWNER.md`.

- **The release-blocking defect of rc.18**: `retarget` renaming a heading's
  anchor, and its dry run listing another anchor than its write. Closed by
  item 1 (`increment-probes/heading-link/`, before and after).
- **D1 left to the owner**: now a documented limit (item 2).
- **The four dead links outside the payload** carried since rc.15: closed by
  item 3.
- **rc.18's closing finding on "or mention"** was settled at `fcf43e1ffb0566bc3d2acd2a3000d4206e969806`,
  before this increment; the sentence's remaining width is listed under the
  closing read above.

## The Executive's rc.18 rulings, built, for the owner to overrule

They are the Executive's rulings, not the owner's.

1. **Item 1.** `retarget --write` changes, in the names record, only what
   the move names. Every other entry, `ids` and `withdrawn` stay
   byte-equal. `retarget` never withdraws or restores an id and never
   repairs unrelated non-currency. The output lists every record change,
   and a dry run lists the same changes and writes nothing. Where there is
   no names record, none is created.
2. **Item 2.** The basis reader's law "One anchor for heading words" is
   restated over its real domain, the headings of the pages the payload
   ships, and the guard compares every shipped heading. No code change
   unless the guard finds a disagreement; it found none in 1,075 headings
   on 67 pages.
3. **The three statements** of what `retarget` writes to the names record
   are settled by ruling 1 (above, under the pending requirement edit).

## rc.18's choices, carried, for the Executive or the owner to overrule

- **Where a carried name went.** A name the move carried went to the new
  place, unless no new place is named or, for a gone page's name, the new
  place does not hold it; then to the one other page that holds it now. A
  name with no such page is dropped from the old entry and recorded
  nowhere. The rule came from a prototype that failed
  `RepairsTheMessagesName.test_a_page_split_among_pages_by_the_messages_in_turn`,
  and entered the design page (`e8021e34c9b61b5f7f40e9d81a9cddb73c57d49f`) before the tests commit.
- **A receiving page is recorded whole.** Each page a name went to has its
  entry list every name it holds now, not only the carried ones, so a
  heading added to that page by hand since the record was written is
  recorded with the move. It is one of the pages the move names.
- **A record not as `record-names` writes it is left as it is.** Byte
  equality of every other entry is kept by writing the record only where
  its text is the canonical rendering of what was read; any other record,
  hand-edited or written by another tool, is left unchanged, the command
  lists a refusal naming `record-names --write` and exits 1. Canonicalising
  the record would change entries the move does not name.
- **A refused drop records nothing.** Where a drop is refused, the new
  place is not recorded either (`probes/named-rc18/a2.txt`): its names wait
  for `record-names --write`, which then lists them as added.
- **Non-currency is no longer repaired by `retarget`.** A Product that
  relied on `retarget --write` to bring an out-of-date record up to date
  now finds the check invalid (exit 2) until `record-names --write` runs
  (`increment-probes/retarget-record/unrelated.txt`,
  `declared-again.txt`). The check's message names that command. The
  release note says what `retarget` changes in the record; it does not add
  a step for this case.
- **The dry run lists what the write does.** `_drop_refusal` takes the
  citations the plan would rewrite and does not count them, so a dry run's
  drops and records equal the write's. `RetargetNamesRecord` holds this.
- **A test changed.** `Retarget.test_a_renamed_page_costs_one_command`
  expects the names-record dicts with `would_record` and `recorded`; the
  change is in the tests commit `d4119371f9ab6f3fb63abb7a18d4839dde609959`, before the code.
- **The Reference check section is 32,518 bytes against a 20 KB aim.** By
  `STDO_3_3_RC13_2026-12-04/measure/section_bytes.py` it grew by 133 bytes
  at rc.18, to 31,772, and by 746 at rc.19. SPEC_METHOD is unchanged, so
  every frame keeps its size: the ticket-build adopt-alone set stays 43,918
  bytes, 82 under its limit of 44,000, and the largest read-first set
  19,766, 234 under its limit of 20,000.

## The Executive's rc.17 rulings, built, for the owner to overrule

1. The names record remembers a withdrawn id; a drop moves the id to a
   withdrawn set and never forgets it.
2. The shape change is compatible: a record without the set reads as an
   empty set and is rewritten in the new shape at the next write; a merged
   record keeps the union.
3. Declaring a withdrawn id is a breach; the remedy is a new id for the
   element; a withdrawn id keeps its form known.
4. A dead citation of a withdrawn id says that it was withdrawn and names no
   command that would declare it again; a citation of an id still held whose
   declaration is gone keeps rc.16's remedy.
5. The smallest restore path, with its reach stated.
6. Part B: the named-command law is stated against the state before the
   move, with no exception clause; the move-item row and the retarget
   totality cell say what the code does; the codomain law says "a record
   place".

## rc.17's choices, carried, for the Executive or the owner to overrule

- **The breach kind.** A declaration of a withdrawn id is reported under
  the existing kind `double-declaration`, widened, not a new kind; the
  message says the id was withdrawn and asks for a new id.
- **Where the set is written.** `withdrawn` is written after `definition`
  and before `pages`, and only when it holds an id. An earlier manager's
  merge repair reads names line by line and would take a set written after
  `ids` for more ids, bringing withdrawn ids back (rc.17's
  `tests/compat-probe-on-3896f91b1.log`).
- **An id released unasked is withdrawn.** An id that no page whose names
  the record keeps declares any more, such as the ids of a design record
  that became superseded, joins the withdrawn set without a drop, by
  `record-names`. Install check 5's `r6.txt` shows it: ADR-001 and DEC-001
  are listed "withdraw, never declared again". From rc.18 `retarget` does
  not do this (item 1).
- **Withdrawn wins.** An id both sets list, as a merge can leave, is
  withdrawn. A withdrawn id is not known to the check even where a page
  declares it again, so its citations stay dead until a restore.
- **The declaration's message names no command.** It does not name
  `--restore`, which would let the remedy declare the id again.
- **The restore can reuse an id.** `record-names --restore <id>` takes an
  id back for an element dropped by mistake, and can equally give it to
  another element: the record keeps no identity of an element. Only the
  command's line and the record's diff in version control show the restore
  (`increment-probes/withdrawn-restore.txt`).
- **Before a drop, nothing is detected.** An id whose declaration is gone
  and not yet dropped is held; a declaration of it anywhere reads as its
  element restored (`increment-probes/withdrawn-reuse.txt`).
- **An earlier manager forgets.** An id dropped before rc.17 is not known
  as withdrawn, and an earlier manager that writes the record leaves the set
  out; the release note says so.
- **Kept as written stays `satisfied`.** The design page's outcome row for
  a moved text's link kept as written maps to `satisfied`; that it may be a
  look-alike is stated in words, not as another core value.
- **The named-command law counts dead citations on the Product's pages.**
  A page moved by hand that no command followed is reported at the names
  record and is not counted against the command; the property test excludes
  the names record's own reports.
- **Adoption D2 is class A, not built.** The ASCII escaping and layout of
  the definition `stdo adopt` writes are left as the code writes them.
- **The reader's anchor (D3) and the design code-unit test (seam D1)** were
  built as class B: each is a few lines with a test.

## The Executive's rc.16 rulings, built, for the owner to overrule

1. **Generated-region markers.** A marker opens a generated region only
   where its writer's contract places it and only as the writer writes it;
   anywhere else, and in any other form, a marker line is ordinary text and
   what follows it is read.
2. **The citer listing for a gone target.** `--cited` of a target that does
   not exist lists the dead citations of it that the check reports and
   exits 0; it is an error only where the target does not exist and nothing
   the check reads names it. The `--cited` sentences for a heading and a
   page list the id's lines only where the check reads them.
3. **Pages that moved together.** No single command a message names turns
   a live citation dead, and after it the count of dead citations is no
   higher than before it; from rc.17 stated against the state before the
   move.

## rc.16's choices, carried, for the Executive or the owner to overrule

- **Look-alikes left as written.** A moved text's own link whose target is
  gone from the old place and resolves from the new is left as written and
  listed as kept with the old place it named. For a file that is no Markdown
  page the names record holds no history, and for a page it lists, a page
  removed rather than moved beside a namesake at the new place, so in both
  cases a link dead before the move that now resolves to another file looks
  like one moved with the text. The kept line names the old place for the
  author to check; the exit is unchanged.
- **Where the frame markers count.** The frame generator's README is a page
  named `README.md` in a folder named `standards` that holds
  `frames/FRAME_INPUTS.json`, the generator's default inputs; its `--inputs`
  option can name inputs elsewhere, which the check does not honour. The
  bootstrap block counts in a declared target only, each marker alone on its
  line and each written once in the page's text, as `stdo bootstrap`
  refuses otherwise. What a lawful region holds is not compared with what
  its writer would write (`generate_frames.py --check` and `stdo bootstrap
  --dry-run` report that).
- **How a gone target is named.** A target that is not there is named by
  its path from the Product's root, one that leaves the root included; a
  name alone, `notes.txt`, still names no page and is an error. The listing
  holds the citations the check reads, those in records included. A name at
  the root with no suffix and no slash is read first as an id; where no page
  declares or holds it, it is read as a path from the root.
- **Tests changed at rc.16.** `test_reference_binding.InvisibleTargets` and
  `CommonMarkCode` expect the listing of a heading a dead citation names, and
  landed in rc.16's code commit; the gone-target test's case of a path
  outside the root came after rc.16's code; in `test_reference_scope.py` the
  id test of B1 and outcome row 35 use the frame generator's README.

## rc.15's choices, carried, for the Executive or the owner to overrule

- **Ruling 5, as the Executive amended it (C1).** `stdo retarget` re-bases a
  moved page's or section's own relative links, a link dead before the move
  included: each names from the new place what it named from the old. A
  live link is re-based the same way: `terms.md` moved from `a/` to `b/` is
  written `../a/terms.md` and keeps naming the file it named, though
  `b/terms.md` exists (`increment-probes/own-links.txt`). From rc.16 a link
  whose target moved with the text is left as written (the look-alike
  entry above).
- **B5's exit.** For a page the definition declares, where the new page
  lacks a fragment the names record lists, `stdo retarget` rewrites the
  path alone, lists the fragment beside the change and exits 0. The check
  then reports the fragment with its own remedy.
- **B12's reach.** The code catches errors in three commands,
  `check-references`, `record-names` and `retarget`, since `--cited` is an
  option of `check-references`. The test patches all four functions.
- **The line-range cell** of PRODUCT_DEFINITION's kind table says "a page's
  path with a line, or a line anchor, in a link or not", which is what the
  code reads.

## The Executive's rc.14 scope rulings, built, for the owner to overrule

The Executive ruled eight points at rc.14, after rc.13's scope record
(`STDO_3_3_RC13_2026-12-04/SCOPE.md`, findings F1 to F13). They are the
Executive's rulings, not the owner's. The design page states the outcome
cell by cell.

1. **One classification, total.** Every destination of a link form and of
   the definition's fields has one outcome: resolved, reported, or listed
   with its reason. A destination listed as not checked prints after the
   summary, and the JSON holds it as `destinations_not_checked`. A
   destination the check cannot read is an error.
2. **A path from `/` is a breach.** Where the target exists, its message
   gives the relative path. `--cited` lists it, and `stdo retarget` writes
   it relative.
3. **A placeholder is the whole path or the whole fragment.** It is listed
   in every form. A `{…}` inside a name or a query is read as any path.
4. **A fragment opening `/` on a page is checked.**
5. **`stdo retarget` rewrites only what a move asks**, as amended at rc.15
   (above).
   - It re-bases the moved text's own relative links so each names what it
     named before the move, and rewrites no other link but a citation of
     the moved place.
   - It reads back the plain form's member-name edit.
   - It keeps the old page in the names record while a mention names it,
     and then exits 1. The check reports the kept name until the mention
     is rewritten, so a predicate that rc.13 passed can fail.
6. **F6 to F13.**
   - Each message's command and link work as written, and the advice is in
     the form of its place.
   - Suffixes are compared in any letter case, and an `.htm` page is read
     as HTML.
   - The exit sentence agrees with the code.
   - Definition fields that name a file of any kind are checked.
7. **Rule text.** PRODUCT_DEFINITION, Reference check is corrected, and
   SPEC_METHOD is unchanged. The release note has one line for each change
   an adopter can meet.
8. **The scope table is a test.** This ruling cannot be met as written for
   five cells of the table, the ones with no destination (the design page,
   Text with no destination): a path with no suffix in angle brackets; a
   path in prose that names no page; code and an HTML comment; a file the
   check reads no citation in; a generated region. There is nothing to
   list. When such text names a page that moves, `stdo retarget` lists it as
   a mention it did not change and exits 1.

## rc.14's choices, carried, for the Executive or the owner to overrule

- **Letter case.** Below the Product's root, a path must name each file as
  the file system holds it, letter case included. A path outside the root is
  checked by the file system alone.
- **Exit status when a citation is kept.** A citation kept in a record gives
  exit 0, since a record is history the command must not rewrite; the
  sentence says "exits 1 while any is not changed or the names record keeps
  or refuses a name the move left; a citation kept in a record does not
  change the exit".
- **Moving a folder.** `stdo retarget` on a folder rewrites only the links
  to the folder itself. A link into the folder becomes a dead citation, and
  its message names `stdo retarget` for that file.
- **Text written as a link with no file suffix** (`[a](my notes)`) is not
  read; any suffix counts.
- **Ids in the definition's locating fields.** A locating field that names
  an id the definition declares resolves; any other value with a scheme,
  such as an undeclared `urn:`, is listed as not checked.
- **A destination listed as not checked names no page of the Product.** It
  has a scheme or a host; the check does not follow a `file:` URI.
- **An HTML attribute's new path with a space** is written with `%20`.
- **The plain form of a gone standard** is a dead citation, and `stdo
  retarget` moves it.
- **Message wording.** A dead citation's message names a file or a folder as
  such ("where the file moved"); the placeholder in the command it names
  stays `<new page>`; where a link from `/` names a target that is gone, the
  message names no link to the missing target; where no move repairs a
  citation, the message says to correct it by hand and names no command.
- **What the single classifier does not see.** A bare path in prose, the
  plain form, an id and a label are each read by their own rules; B9 tests
  that each line has one outcome across all of them.
- **A fragment of a file that is no Markdown or HTML page is not checked.**
  The file must exist. `--cited` with a fragment after such a file is an
  error (exit 2), and its message names the form without the fragment.
- **A bare root name reads as an id.** `stdo retarget` and `--cited` read a
  name at the Product's root that has no suffix and no slash, and names
  nothing on disk, as an id, not as a path. A message that names such a
  file writes `./` before it. From rc.16, `--cited` reads it as a path from
  the root where no page declares or holds it as an id.
- **Tests changed at rc.14 to follow the rulings.** In
  `test_reference_binding.py`:
  - `Retarget.test_what_it_cannot_change_it_lists_and_exits_one` expects the
    names record to keep a page that a mention names;
  - `LinkFormsByPlace` expects the same wherever a form leaves a mention;
  - `FourthColdReview.test_a_moved_page_is_rewritten…` gives its
    definition a composition file that exists, since a field that names a
    file must name one that exists.
- **A test fixture changed at rc.13.** The DeclaredIds fixture writes the
  `RECORD.json` its design page links.

## The Executive's earlier rulings, built, for the owner to overrule

- **The contract value `#signature`.** TRAVERSAL_OCCURRENCE gives
  `calculus_signature_schema_clause_ref` the value `#signature` in place of
  `#2-signature` (`9e02936363647dd31a2de202ff71cc13dadde313`). The release note names it under Breaking
  changes, and the disposition record proposes the TRAVERSAL_OCCURRENCE
  claim on the closed profile's signature clause as superseded.
- **Breaches and notes.** A breach is decided from form and fails a
  predicate, while a note never changes the exit (`beaa1130ca3c1ccb31818cce36199ddaccaffcfd`, pages
  `1933044eb010840bbcf213dc0ee631b484c77408`).
- **The parser dependency.** The check, `--cited`, `retarget` and
  `record-names` read Markdown with markdown-it-py 4.3.0 (CommonMark
  preset) and mdurl 0.1.2, both MIT licensed and bundled in the manager's
  runtime (rc.12's `runtime-additions/ADDED.json`).
- **The `name` attribute on an `a` element declares an anchor.** This is a
  Worker's reading of PRODUCT_DEFINITION, Reference check ("`id` and
  `name` attributes"), for the Executive and the owner to confirm.
- **The names record is kept** (T-009 row 11n).
- **The release bar the Executive proposed for rc.12** holds unless the
  owner says otherwise:
  - an explicit reference in ordinary Markdown that is dead and passes
    blocks the release;
  - so does a named repair that makes things worse;
  - everything else goes to the following release.

  The build did not judge this cut against the bar.

## Not built on this cut

- Ids in a form that no page declares.
- Stale link labels, where a link's text names a section other than its
  destination, and id ranges ("REQ-001 to REQ-009").
- Citations from code. A code comment is code, and a citation in one is
  not judged; only the method's exact release value there is a breach.
- External URLs, `mailto:` and other schemes. They are listed as not
  checked and not followed.
- A check that an id given to another element before its drop, or after a
  restore, is a reuse: the record holds no element identity.
- Builder's use of the names record: not this increment's; nothing under
  `builder/` changed.

## The manager's other writers, a class C item for the owner

Ruling A covers the two reference commands. The manager's other writers are
listed here, not changed, since none is a one- or two-line call of the
shared helper:

- `product_definition.py`, `adopt` (about line 658): one file by
  `util.atomic_write`, which is whole or not at all but does not keep the
  file's mode or refuse a symbolic link.
- `product_definition.py`, `install_bootstrap` (about line 895): each target
  by `util.atomic_write`, with no restore of the targets already written
  when a later one fails.
- `cohort_update.py`, lines 318 to 642: a staging folder, `write_bytes`,
  `os.rename`, `os.replace` and `util.atomic_write`, with a rollback of its
  own.
- `store.py`, `_write_registry` (about line 177) by `util.atomic_write`, and
  `install` (about line 312) by `os.replace` of a staging folder.
- `manifest.py`, `materialize_snapshot` (lines 146 to 166): `write_bytes`
  into a staging folder.

## Found at rc.21, carried

- **The reverse direction met a heading's words that a correction may
  write.** After the first rehearsal, the reverse-direction probe on
  `heading-collision` and a bare-path form of the reviewer's first finding
  showed that a correction by hand left to the author ("correct the path to
  where the page is now") could give the heading another heading's words:
  applied as written, the expense link's address moved, and the final check
  caught it (exit 2). Built before the freeze: the words a correction may
  write are checked, and a heading given an earlier heading's words is a
  taken address (rows 59 to 61; This increment's choices). The first
  rehearsal, `rc.21-work/reh1/`, is on `eda51f64d2b7bcac50052513fa466bae4cfea102`, before that change; the
  rehearsal of the frozen source is `rc.21-work/reh3/`.
- **The anchor-free remedy leaves a mention of the old page.** Where the
  message asks to keep the heading's words as a link's label,
  `### Approval in [policy.md](rules.md)`, the label names the old page in
  a form the check does not read, so `retarget` lists it as a mention and
  the names record keeps the old page; the record's message then routes the
  author to the drop "where it was removed on purpose", though the page
  moved. The drop it names runs and the check passes
  (`words-taken-later.txt`). Not started.
- **`retarget`'s own-link rewrite is not idempotent after a success.** A
  second `retarget --write` of the same move after a successful one can list
  the moved page's own links again. A rerun after a failure is a first run
  and is not affected. Not started.
- **A rehearsal refused on the untracked records directory.**
  `rc.21-work/reh2/` refused to build, "the worktree is not clean", since
  this directory was untracked in the worktree. The rehearsal script does
  not stop at a failed step, so the steps after it ran with no build, their
  commands failing for want of the manager, and left two clones for the
  moved Products (300 MB). The records directory was moved aside for `reh3`
  and back before the freeze.
- **Three test assertions changed with the code.** The code commit
  `7726f1550b53a33689f17c38b021f21a6b942d10` also changed three assertions of tests: `RepairsTheMessagesName`'s
  unreadable case, an earlier test that runs the command the message names,
  now asserts the restore and that the one `stdo` command named is the
  rebuild; `RemedyInAHeading`'s expected reason, now the heading's new line;
  and one word of `RecordStates`' expected message, "not yet committed".
  The first two follow rulings B and C; the third follows the message as
  built. A run of `test_reference_binding` on the working tree before that
  commit failed in a merged record's test and in that unreadable case
  (`rc.21-work/logs/dev/reference-binding.log`, 02:30), which the code and
  the test change in `7726f1550b53a33689f17c38b021f21a6b942d10` met.
- **The scope step stopped before its first probe.** The cut's `scope` step
  exited 9 with nothing run, since the Product copy each probe starts from,
  `rc.21-work/scope/base-cut`, had not been made, nor the increment probes'
  (`rc.21-work/logs/cut/scope.log`). Both were copied from
  `D/home/r1/product`, as the rehearsal copies them, and the step ran as
  `scope-2`; the log of the first run stays.
- **The comparison tools did not write this directory's date alike.**
  `compare_groups.py` and `compare_dirs.py` wrote rc.20's and rc.21's
  versions alike but not the records directory's date, so `method/freeze`
  and `dispositions/derive` first showed as differing; the date is now
  written alike, and neither differs.
- **A suite run with the wrong top folder.** Two runs of the whole suite on
  the change started from the wrong folder and stopped at 3 and 7 modules
  that could not be imported (`rc.21-work/logs/dev/whole-suite-c2.log`,
  `whole-suite-c2b.log`); the run as rc.20's and the cut's suite run it
  passed.
- **A search that excluded `comments/codex` only on the output side.**
  While checking the noun of the theory-URI proposal, `git ls-files | grep
  -i AXIOMATIC_CALCULUS.md | grep -v comments/codex` ran in the worktree: it
  listed every tracked path, those under `comments/codex` among them, and
  dropped them only from what it printed. It read no file's contents and
  printed none of those paths. The brief asks for the exclusion on the input
  side; this is a slip against that rule.
- **A sweep refused.** A search for the old word counts over the whole v3
  tree, which excluded `comments/codex` only on the output side, was refused
  by the permission system before it ran; the counts were searched again in
  this directory alone.
- **The scripts' earlier identities moved before each ran**, as at rc.20,
  with slips caught before the cut: `move_scripts.py` changed a body comment
  in `increment_probes.sh` ("(rc.21, item 1)"), restored to rc.20's;
  `final-checks.sh` lost `rc.19` and `rc.19-work` from its list, re-added;
  `read_at.py` still named rc.19 in its docstring, corrected; the tools port
  was first given a short hash for the version commit, its output removed
  and the port run again with the full hash, as at rc.20. The comment of
  `rc.21-work/cut/old-shape.sh` was not moved and still says rc.20's
  wrapper; its commands name rc.21's.
- **The commit trailer.** This increment's commits end with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, as the brief
  asks.

## Found at rc.20, carried

The text is rc.20's: in it, "this increment" and "this cut" are rc.20's, and
paths name rc.20's records, `../STDO_3_3_RC20_2026-12-05/`, and rc.20's
scratch.

- **rc.19's defect reached without any move.** At `## See [p](my pond.md)`
  with `my pond.md` still there, the text is a dead citation already, since
  its destination holds a space outside angle brackets; rc.19's remedy, the
  angle brackets, applied as written renamed the heading's anchor and turned
  its citer dead (`increment-probes/remedy-cases/before-rc19/textlink-there.txt`).
  rc.20 gives the alias first and the citer stays live. It is the same
  defect as rc.19's text-link finding, and item 1 closes both.
- **The scripts' earlier identities moved before each ran**, as at rc.19,
  with four slips caught before the cut: `move_scripts.py` changed a body
  comment in `increment_probes.sh` ("(rc.18, item 1)"), restored by hand;
  `final-checks.sh` lost `rc.18` and `rc.18-work` from its list, re-added;
  `compare_dirs.py`'s usage line had its folders swapped; and the tools port
  was first given a short hash for the version commit, its output removed
  and the port run again with the full hash.
- **Three slips during the cut, none in a product output.** `step.sh` was
  not executable, so the first `s0-setup` call was refused by the shell
  before it ran anything; every step then ran as `/bin/bash step.sh`.
  `write_qualification.py` ran once before `PREPUBLICATION.md` existed and
  stopped with exit 1 before writing anything
  (`rc.20-work/logs/cut/write-qualification.log`); it ran again after the
  page was written. The comparison tools `compare_groups.py` and
  `compare_qualification.py` still printed rc.18 and rc.19 as their labels
  after the port; the labels were corrected, and `compare_groups.py` now
  also writes the command names alike before it compares them.
- **The cut's probe Products first landed in this directory again.**
  `probes.sh` and `repros.sh` wrote their Product copies (`w-*`, `src/`)
  under `probes/named-rc20/` and `reproductions/`; they were moved to
  `rc.20-work/cut/probes-named-rc20/` and `rc.20-work/cut/reproductions/`,
  and only the outputs kept here, as at rc.19. The scope and increment
  probes ran into `rc.20-work/` from the start.
- **The reproductions before the fix ran through rc.19's own wrapper.**
  `rc.20-work/remedy-cases-rc19/` and `remedy-cases-rc19-b/` were written by
  `rc.19/bin/stdo-private`, the installed rc.19, whose home and temporary
  folder lie under rc.19's folders; the final group's
  `earlier-candidates-unchanged` counts 0 for `rc.19` and `rc.19-work` since
  18:29, before those runs.
- **The commit trailer.** This increment's commits end with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, as the brief
  asks.

## Found at rc.19, carried

The text is rc.19's: in it, "this increment" and "this cut" are rc.19's, and
paths name rc.19's records, `../STDO_3_3_RC19_2026-12-05/`, and rc.19's
scratch.

- **Following the check's printed remedy at text written as a link in a
  heading's words renames the heading's anchor.** For `## See [p](my
  pond.md)` after `my pond.md` moved, the remedy `[p](<my pond.md>)` turns
  the anchor `see-pmy-pondmd` into `see-p`, and every citation of the
  heading goes dead: rc.18's blocker's mechanism, reached by a hand edit
  instead of `retarget` (`closing/textlink_advice.txt`). With the message at
  a plain form in a heading's words whose standard moved, which names an
  alias in a page that no longer exists, it is the closing read's finding
  above. Both messages stood before this increment: on rc.18's frozen
  source the probes print the same two messages
  (`closing/textlink_advice.rc18.txt`, `closing/plain_advice.rc18.txt`).
  Neither was started. Closed at rc.20 by item 1.
- **The converse of the anchor law is held only by named cases.** The
  property tests of "`retarget` changes no anchor" and "the dry run predicts
  the write" would also pass for a `retarget` that rewrote too little. That
  every destination is still rewritten, a link's destination in a heading's
  words among them, is held by `LinkFormsByPlace`'s heading cells, outcome
  rows 40 to 45 and the reviewer's two reproductions, not by a property over
  every move. Closed at rc.20 by item 3.
- **The reproductions before the fix ran through rc.18's own wrapper.**
  `rc.19-work/repro/before-rc18/` and `neighbours-rc18/` were written by
  `rc.18/bin/stdo-private`, the installed rc.18, whose home and temporary
  folder lie under rc.18's folders; a check afterwards found nothing written
  under `rc.18/`, and the final group's `earlier-candidates-unchanged`
  counts 0 for `rc.18` and `rc.18-work` since this work's first file.
- **The cut's probe Products first landed in this directory.** `probes.sh`
  and `repros.sh` wrote their Product copies (`w-*`, `src/`) under
  `probes/named-rc19/` and `reproductions/`; they were moved to
  `rc.19-work/cut/probes-named-rc19/` and `rc.19-work/cut/reproductions/`,
  and only the outputs kept here, the shape rc.18's records have. The scope
  and increment probes ran into `rc.19-work/` from the start.
- **rc.18's three slips did not recur.** The scripts' earlier identities
  were moved before each ran: `s0` (its substitution patterns and leftover
  checks), `s6b` (its leftover check now looks for rc.18's manifest, 0 left
  on the first run), `s14`, `s17`, `p3` and `p5`; `final-checks.sh` keeps
  `rc.17` and `rc.17-work` in its list and takes its reference from a stated
  time. The rekey tool's move to rc.19 left its rc.18 history notes as they
  were. The page edits ran through `run.py`.
- **A mover slip, corrected before the run.** `move_scripts.py` changed a
  body comment in `increment_probes.sh` ("# retarget-record (rc.18, item
  1)"); it was restored before the rehearsal, and `withdrawn-old-shape.txt`
  equals rc.18's. `probe_source.py`'s docstring still named rc.16 and rc.17
  from two ports back; it was corrected before the cut.
- **The commit trailer.** This increment's commits end with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, as the brief
  asks.

## Carried

- **Acceptance of the dispositions.** The owner accepts, by digest, the
  successor dispositions in `PREDECESSOR_DISPOSITIONS.json`
  (`34afb567ab11b38a8c30f16c0377893bf2b8e8199ad18d5f4fb27d1ebbd3c1f6`).
  - 365 claims (98 superseded, 251 conserved, 16 intentionally removed) and
    382 claims conserved by rule.
  - They are T-009's proposals
    (`T009_REFERENCE_BINDING_2026-12-01/closeup/PROPOSALS.json`), rekeyed on
    this cut's tree by `rekey_proposals.py`, with one claim added on this
    tree (`PRODUCT_BASIS.md`, Read A Member From That Basis, proposed
    conserved).
  - No disposition differs from rc.20's. 10 judgments differ in their
    statements, which name this cut and, for the manager, this increment's
    writes, unreadable records, proposed addresses and the withdrawal
    sentence; 16 more differ only in their sources, loci or hunks.
  - Each is proposed by the build, and none is accepted. Rule: RELEASE,
    Successor baseline conservation, and EVALUATION, Acceptance.
- **Seven predecessor-cohort claims rest on a fingerprint that was not
  reproduced.** Carried from the Executive's list; this cut did not check it
  again. They are the seven claims whose key begins "predecessor cohort:".
- **The outside assessment has not started.** The reviewer's position asks
  for it on the repaired successor. No assessor independent of the author
  has reviewed this exact cut. Purpose Context's indexes are built on the
  installed cut and unassessed. Against rc.20's build:
  - `stdo-sdlc-workflow` has 41 rules, 38 equal and 3 changed only in their
    source references (W01, W30, W34);
  - `stdo-python-pure-refactor` has 113 rules, 111 equal and 2 changed only
    in their source references (C11, C19).
- **Builder and the handoff.** D284 reopened and D285's wording are
  Builder's. This increment's brief excluded Builder and the handoff, and
  nothing under `builder/` changed; when they run is the Executive's plan.
- **Exact-cut acceptance.** After the outside review, the owner accepts the
  exact immutable cut identity: native commit, tag object, manifest digest
  and cohort record. Rule: RELEASE, Acceptance criteria.
- **Self-adoption of the method's source project and of Purpose Context.**
  Neither records adoption of the reference rule.
  - The figures (13 and 9 lines to repair) and the 15 proposed `PRODUCT.md`
    lines are from rc.11's part B
    (`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.11-work/part-b/for-the-owner/PRODUCT-LINES.md`).
    This cut did not measure them again.
  - The method's source Product now has the five breaches above to repair,
    all on the Product page and one requirements page.
  - The build edits no `PRODUCT.md` or `INTENT.md`. A composed dependency's
    method release has no binding field. The source project's basis also
    has to be moved.
- **What the check does not decide.** An ordinal before an arbitrary noun
  ("the third alert kind") and prose that names a section's subject without
  a citation form. An ordinal or direction in prose is reported as a note
  and never fails; the check still cannot tell a cited place from a lawful
  phrase.
- **"Release 2" cannot be told from lawful text by form.** Carried; not
  checked again on this cut.
- **The token-savings claim is not measured.** The plan is
  `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.11-work/part-b/TOKEN_COMPARISON_PLAN.md`.
- **The reader's ruling on a lone tag line.** The plugin reader refuses a
  lone tag line wherever it stands: a Worker's reading, adopted by the
  Executive, open for the owner's ruling.
- **Adopting from 3.1.0-rc.3 leaves 27 judged breaches and 12 notes.** In
  the bootstrap fixture's adopt case, the Product records its adoption
  without repairing its pages. The check refuses with 27 breaches
  (`bootstrap/`), the same lines as rc.20. Install check 3 shows that the
  release note's five steps take a Product moved from rc.7 to a passing
  check.
- **Done-when 1.8 items 2, 8 and 9 are carried.**
  - Item 2, the ACTIVATION section diff, was not measured again.
  - Item 8 needs serve, refuse and recover trials of the context cache on
    this cut's indexes; none ran.
  - Item 9: no frame earned qualification.
- **The purpose-named indexes are rebuilt in place.** The ids name no
  release, so this cut's build replaced rc.20's in the source tree. rc.20's
  build stays in its commit B, `2e76d9902a5da38e4f55f1fe684d719d93901cf3`, and each catalog entry binds
  its cut.
- **The carrier descends from the fetched public `main`.** The work branch
  merged the fetched `origin/main` (`42ccfa23089e820e12b7126814fb76f3c3d11600`) at `1c73cbb60ae0d868ed59fa1c6077588a3815de59`. Local
  `main` is not merged. `QUALIFICATION_RECORD.json` names `42ccfa23089e820e12b7126814fb76f3c3d11600` as
  the expected remote main as last fetched, not read fresh.
- **Stale folders for the owner to delete.** None was deleted. In
  `/Users/jim/src/apps/specification_methodology-3.3-candidates/`:
  - rc.20's list, carried: `rc.11-superseded-04e32fa1a/` and
    `rc.11-stopped-3272432be/`; `rc.11-work/recut/`; `rc.11-work/recut2/`;
    `rc.12-work/reh1/` and `rc.12-work/reh2/`; `rc.13-work/reh1/`;
    `rc.14-work/reh1/` to `rc.14-work/reh5/`; `rc.15-work/reh1/`;
    `rc.16-work/reh1/` and `rc.16-work/cut/pad/reh-export/`;
    `rc.17-work/reh1/` and `rc.17-work/recheck-b/` (which this cut's
    old-manager probe read); `rc.18-work/reh1/` (1.5 GB) and
    `rc.18-work/recheck-tests/` (7.3 GB); `rc.19-work/reh1/` (1.5 GB) and
    `rc.19-work/recheck-tests/` (7.4 GB); `rc.20-work/reh1/` (1.5 GB),
    `rc.20-work/rc19-src/`, `rc.20-work/src-40e729bca/`,
    `rc.20-work/remedy-cases-rc19/`, `remedy-cases-rc19-b/` and
    `remedy-cases-reh1b/`;
  - this cut's rehearsals, `rc.21-work/reh1/` (1.5 GB, from `eda51f64d2b7bcac50052513fa466bae4cfea102`)
    and `rc.21-work/reh3/` (1.5 GB, from `a2bfc79d17ecf51dd5abc909f68f61e4f06b6307`), labelled rc.21. Their
    scratch clones hold rehearsal tags named
    `specification_methodology/v3.3.0-rc.21` and, in `rc7-repo.git` and
    `rc10-repo.git`, the stand-in selector `specification_methodology/v3.3.0`,
    in scratch only; `rc.21-work/reh2/` (300 MB), which holds no build;
  - `rc.21-work/theory/` (22 GB), the three copies of the v3 Product the
    theory-URI proposals ran on;
  - `rc.21-work/before/` (5.4 MB), the reviewer cases' runs on installed
    rc.20 and on the source manager; `rc.21-work/probe/`, `probe-bp-1/` to
    `probe-bp-4/`, `probe-hc-1/` and `probe-hc-2/` (under 100 KB each), the
    source-manager probes of ruling C; `rc.21-work/rekey-dry/` (under 1 MB);
    `rc.21-work/tf/`, the `git archive` copies the tests-first classes were
    rerun from after the cut (about 30 MB, and 62 MB for
    `5f6ca9bfa-cut-src/`), and `tf/5f6ca9bfa-on-cut/` (14 GB), which holds
    copies of the `comments/codex` directories and which this Worker did
    not remove (Slips after the cut); `rc.21-work/d1/` (2.7 MB), that withdrawal's probe copies
    and source wrapper, and `rc.21-work/d2/` (124 KB), the checks after it,
    both copied into the records but for the probe copies.

  `rc.11/` to `rc.20/` are held unchanged and are not on this list.
- **Publication.** The owner gives the word to push, tag or publish.
  - The word names the digest of each record it rests on. It authorises the
    atomic ref transaction and the upload of the seven assets.
  - Before it, the owner's prepublication decision is needed, and
    `qualification_record.py` must be rerun with that decision and a fresh
    remote main. `prepare` refuses the present not-qualified record.
  - The stand-in selector tag `specification_methodology/v3.3.0` exists
    only in this cut's private clones `D/rc7-cut-only.git` and
    `D/r10-repo.git`.

  Rule: FOUNDATIONS, Authority kinds, and RELEASE, Immutable RC publication.

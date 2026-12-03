# 3.3.0-rc.12, Job 1: the three ruled changes

This record is commentary. It covers the Worker's Job 1 on the branch
`release-prep/stdo-3.3`, started at `ed4bb649d` on 4 Dec 2026. The Executive
then narrowed the scope to Job 1 and its close checks. No rehearsal ran, no
cut was made, and no version was changed. Scratch paths are under
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.12-work/`
(written `rc.12-work/` below).

## Item 1: the contract value

Commit `9e0293636`. In TRAVERSAL_OCCURRENCE, Closed profile signature, the
value of `calculus_signature_schema_clause_ref` is the member URI plus
`#signature`, the anchor of AXIOMATIC_CALCULUS, Signature. The test
exception `CONTRACT_VALUE` and its skip are gone. The test
`ShippedPagesKeepTheRule.test_the_signature_clause_reference_names_the_present_anchor`
holds the value. The release note's Breaking changes gains a bullet that
states the change.

Places touched:

- `build_tenants/common/standards/TRAVERSAL_OCCURRENCE.md`
- `build_tenants/common/release/release-note.md`
- `v2/tests/test_reference_binding.py`

Places searched and left unchanged:

- The `build_tenants/claude/` copies belong to another tenant line.
- The v2 `TRAVERSAL_OCCURRENCE_PROFILE.md` and its test use
  `#core-signature`.
- The `a_c` application copies belong to another Product.
- HEADING_MAP rows 52 and 299 map the earlier release's anchors, which is
  correct.
- No schema or fixture holds the value.

## Item 2: breaches and notes

Commit `beaa1130c` changes the check and its tests. The pages follow in
`1933044eb`.

A breach is decided from the form of the text alone and fails a predicate.
A note rests on what prose means. It is listed and counted apart, as
`notes`, `note_totals`, `note_count` and `files_with_notes`, in the breach
record's shape. Its text line opens `note:`, and its message opens "a note,
not a breach:" and says what to write if it is a real citation. A note never
changes the exit status.

| Kind | Breach | Note |
|---|---|---|
| dead-citation | always (link, id, plain form, definition field) | never |
| double-declaration | always | never |
| numbered-heading | always | never |
| numbered-anchor | always, including a link to the first of same-word headings | never |
| version-in-name | always | never |
| release-version | names the method's release (a method release name or URI in the line, a version after the method's name or the word basis), or equals a value the basis or a binding place holds | any other version |
| content-digest | 64 or 40 hexadecimal characters; a shorter token where it opens a held value or its line names a method release | any other short token |
| section-number | a member the basis lists stands directly before the number or the word section, or after it as "of" and the member, wrapped or not | no listed member; or the basis's member list is not read |
| line-range | a path with a line, or a line anchor | lines named in prose |
| ordinal | an index in a JSON Pointer in a Product Definition field | every ordinal, direction, placed part and lettered label in prose |
| unlinked-citation | never | always |
| names record missing or stale | not a kind: the report is invalid, exit 2 | never |

How each kind was assigned: a kind or sub-kind is a note where deciding it
needs a guess about what prose means. Each split rests on a condition read
from form alone: a listed member, a held value, a method name, a path or
anchor shape, or a definition field. Both sides of each split are tested.

Tests: `BreachesAndNotes`, seven tests:

- each note kind exits 0 under a predicate;
- each breach kind exits 1;
- a measure lists both classes;
- the cold reviewer's lawful sentences draw no breach, wrapped or unwrapped;
- a section number after a member is a breach, wrapped or unwrapped, with
  "of" after the number as well;
- a JSON Pointer index is a breach in the definition and a note in prose;
- the command line, the exit code and the JSON keep the classes apart.

The earlier tests are restated to the two classes. The suite passes.

Pages changed:

- PRODUCT_DEFINITION, Reference check: the opening, the class table and the
  exit codes.
- SPEC_METHOD, Citing and checking; the stdo-work skill; SDLC_DEFAULTS,
  Verification and stopping; Getting Started (its opening and New Project):
  "repair each breach and read each note once".
- The release note:
  - Pages bind by name gains a paragraph on the two classes;
  - the migration steps 2, 4 and 5 now read: a moved Product is done at
    0 breaches, and its notes are read once.
- The bootstrap block in the AGENTS and CLAUDE templates says "commit when
  the check reports no breach", which stays true, so it is unchanged.

The payload's notes: 0 under `stdo_default`, 0 under `stdo_tenant`, and 0 as
the method's own Product, each with 0 breaches. The rewritten section first
drew five notes on its own new text:

- one direction, "the nearest heading above";
- four versions in code that open a wrapped line after "such as".

The page was reworded, and the notes went to 0. A version inside code that
"such as" introduces is an example only when "such as" stands on the same
line. Wrapped, the version is a note, which never fails the check. This
behaviour predates this change and is listed for the owner.

## Item 3: the Reference check section

The heading `### Reference check` is kept verbatim, so no alias,
HEADING_MAP row or citer changes. HEADING_MAP `--check` reports it current,
with 329 rows. The opening states what fails: the two classes and the class
table. SPEC_METHOD, Citing and checking still states what an author writes;
the Reference check links to it and does not repeat it. There are six new
subsections:

- What the check reads
- Exact values in pages
- How a citation resolves
- Citers, names record and moves
- Adoption and earlier releases
- Forms the check reports: the one bounded part, at the end, that shows
  forbidden forms

No title repeats another heading's words in PRODUCT_DEFINITION.

Sizes and quoted forms, both measured by `measure/count_forms.py`. Each code
span of the section is written as prose on an adopted scratch page, and the
check judges whether it is a quoted form.

| | Bytes | Code spans | Spans that quote a form the check reports |
|---|---|---|---|
| Before (`git show` of the page at `ed4bb649d`) | 35,526 | 166 | 30, all in running text (no bounded part) |
| After, outside the bounded part | 26,711 in all | 91 | 0 |
| After, inside Forms the check reports | (included) | 65 | 31 |

By part, in bytes:

| Part | Bytes |
|---|---|
| Opening | 2,696 |
| What the check reads | 4,963 |
| Exact values in pages | 1,979 |
| How a citation resolves | 5,404 |
| Citers, names record and moves | 3,871 |
| Adoption and earlier releases | 1,825 |
| Forms the check reports | 5,973 |

The 20 KB target was not reached. Every rule the check enforces is still
stated once. To reach 20 KB, rules would have to be removed, leaving the
check without authority for what it does. The form "the word section, its
number, of, and the member" is described in words even in the bounded part:
T-009's `proof.py` reads "section 9" inside code as an unresolved reference,
and with the words it reports 0 unresolved. The test
`test_the_reference_check_shows_each_forbidden_form_in_code` now asserts
three things:

- no listed forbidden form appears outside the bounded part;
- each form inside the bounded part is in code;
- the classes come before the table.

`test_fragments_in_the_shipped_pages_code_spans_resolve` now exempts only
the bounded part.

## Frames, indexes and records

- The method's own names record, `stdo_3.names.json`, adds the six new
  subsection anchors. `record-names --write` reported "6 added, 0 dropped".

- Frames regenerated. ticket-build's read-first set is 19,766 bytes and its
  adopt-alone set 43,918, within 20,000 and 44,000. No limit was raised.
- Purpose Context: rules W14, W33 and W41 of `stdo-sdlc-workflow` were
  marked for review, because their grounds changed by the one route
  sentence. W41 is restated to the new words, and the three rules are
  accepted by the index's procedure. Reading:
  `index-reentry/ACCEPTANCE-stdo-sdlc-workflow.json`.
- The public manifest was regenerated by `rebuild_sdlc_index.py`. Its digest
  is `b16d63f67a6063f3a56eb7304d251e310c0a38948581dc5adc11b7737b029ac4`, and
  STDO Skills' pin moved to it.
- The Size table is recounted on the source payload. The whole payload is
  321,706 words in 80 files. `standards/` is 290,852 words in 67 files.
  `standards/frames/` is 8,903 words in 15 frames. A cut measures its own
  tree again.

## Close checks on the source

The checks ran at commits `1933044eb` and `5c511a3db`. Logs are under
`rc.12-work/logs/`.

Manager and pages:

- The manager suite passes, 478 tests (`close4/suite.log`). The final
  one-line edit of the bounded part came during that run. The
  page-reading classes were run again on the final pages, 29 tests, and
  pass (`shipped-final.log`). So does the plugin reader's guard,
  PluginReader, 14 tests (`reader-final.log`).
- The frame checks pass: `generate_frames.py --check`, the frame tests,
  `check_frames.py` and `check_links.py`.
- No frame is over a byte limit. The largest is ticket-build: 19,766 bytes
  read first and 43,918 adopted alone.
- HEADING_MAP `--check` is current, with 329 rows.
- `proof.py` resolves 6,724 references to 727 targets, with 0 unresolved.

Reference check results:

| Run | Standing | Breaches | Notes |
|---|---|---|---|
| Payload under `stdo_default` | predicate | 0 | 0 |
| Payload under `stdo_tenant` | predicate | 0 | 0 |
| Payload as the method's own Product (`stdo_3.json`) | measure | 0 | 0 |
| A fresh Product from the New Project recipe | predicate | 0 | 0 |

The fresh Product has no broken relative links.

Purpose Context:

- These pass: `test_sdlc_index`, the development index check,
  `test_grounds`, `test_scoped_claim`, the catalog read at the new public
  manifest, `test_successor_boundaries` on rc.7 and on rc.6, and the rc.7
  index check.
- `build_indexes.py --check` reports both indexes current.
- The root `check_development_source.py` passes.

Disposition derivation: `rc.12-work/scripts/derive-try.sh` is the second
recut's script with its scratch moved. It ran at the start head `ed4bb649d`
and at `5c511a3db`; nothing was accepted, and no judgment was written into
the tree.

- Both runs derive the same 365 keys and the same 382 keys conserved by
  rule.
- 49 key fingerprints changed:
  - 39 frame claims, three for each of 13 frames;
  - one member, FRAME_INPUTS.json;
  - nine changed sections: Getting Started's New Project and Using STDO;
    the work skill's Construct And Prove; the release note's Corrected
    method; PRODUCT_DEFINITION, Bounded-context semantic resolution;
    standards README, Documents; SDLC_DEFAULTS, Verification and stopping;
    SPEC_METHOD, Outcome conservation; and TRAVERSAL_OCCURRENCE, Closed
    profile signature.
- `rekey_proposals.py` refuses at both revisions, with the same words: "the
  derived claims or the conserved-by-rule set differ from the proposals".
  The refusal predates this work. The cut's procedure, which patches the
  rekey (`recut2/scripts/patch_rekey.py`), was not run.

## Open for the owner from Job 1

- Not in scope, by the brief:
  - removing or redesigning the names record;
  - enforcing that a withdrawn id is not reused;
  - ids whose form no page declares;
  - stale link labels and id ranges;
  - citations from code.
- The Reference check section is 26,711 bytes against a 20 KB target. It
  reaches the target only if rules the check enforces are dropped.
- A version in code after a wrapped "such as" is read as a note, not as an
  example (see Item 2).
- The check's Markdown reading is being replaced, under the Executive's
  scope change. The three defects that the owner's reviewer found are not
  touched here:
  - reference definitions inside a blockquote or list item, or after a
    thematic break;
  - an anchor found in escaped HTML or in a data-id attribute;
  - a repair that picks one of several same-word headings.

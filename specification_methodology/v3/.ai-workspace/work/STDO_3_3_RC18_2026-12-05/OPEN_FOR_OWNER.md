# 3.3.0-rc.18: open for the owner

Only the Product owner can decide the items below. The build acted on none
of them. Rules are cited by owning section in the cut's `standards/`. The
designs are
[the reference tooling design page](../../../build_tenants/common-design/reference-tooling.md),
[the basis reader design page](../../../build_tenants/common-design/basis-reader.md),
[the definition adoption design page](../../../build_tenants/common-design/definition-adoption.md)
and [the source-line seam page](../../../build_tenants/common-design/source-line-seam.md).

## The pending requirement edit

- **C3: requirement authority for the reference tooling.** The Executive
  relayed on 5 December that the owner approved the four draft items of
  `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.15-work/design/REQUIREMENT_PROPOSAL.md`
  and asked that they be appended to the Reference Binding Requirement in
  `specification/requirements/README.md`. The edit is not made. rc.16's
  attempt was refused by the permission system, and the briefs of rc.17 and
  this increment forbid editing any requirements file. The reference tooling
  page's `Implements:` line and its traceability rows marked "none" stand as
  at rc.16. The requirements page is outside the installed payload, so the
  edit needs no recut.

  Three draft sentences differ from the code and need rewording before they
  are appended.
  - The first item says the manager lists, before a rename, move or
    removal, each place that names the target in text the check does not
    read, apart. `--cited` lists no mention. `retarget` and the check's
    message for a gone page list mentions, after the move. Since rc.16
    `--cited` also lists the citations of a target after it is gone, and
    since rc.17 those of a withdrawn id.
  - The second item says the names record is "written only by its own
    command" and that the manager "drops a name only when asked and only
    while nothing cites it". `retarget --write` writes the record too, from
    rc.18 only the entries of the pages a move names, and names leave it
    unasked: `record-names --write` drops the names of a page read now as a
    place whose names the record does not keep, such as a design record
    become superseded, with no `--drop` (`probes/named-rc18/r6.txt`, "drop,
    no longer kept", as at rc.16 and rc.17), and `retarget --write` drops
    the names a move carried. From rc.17 an id that leaves this way is kept
    as withdrawn, not forgotten.
  - The third item says `stdo retarget` changes nothing but a citation's
    path and fragment and writes no record. It also re-bases or keeps as
    written a moved text's own links, rewrites a plain citation's member
    name, a link label that opens with the old page's name and a definition
    field that locates the old page, and writes, of the names record, the
    entries of the pages the move names. It renames no id: `stdo retarget`
    of an id rewrites the links to the heading the id opens and refuses a
    new id.

  What `retarget` writes to the names record was stated three ways at
  rc.17. The Executive ruled for this increment, and the owner may
  overrule: `retarget --write` changes, of the names record, only the
  entries of the pages the move names, and lists each change. The design
  page's laws and the code now say the same (item 1). The third draft item,
  which says it writes no record, is to be reworded to that ruling before it
  is appended.

  The requirement that an id is never renumbered or reused is the authority
  for the withdrawn set; it is already in the Reference Binding
  Requirement.

  The earlier source line's Product still excludes such tooling from the
  manager. The seam page's proposal below settles it in one of the two ways
  the requirement proposal gave.

## The closing read: laws the code does not hold

Each design page was read once against its code. Two laws are not held.
Neither was repaired.

- **Definition adoption, "Adopt never writes a value its own check
  reports."** It does not hold for the locator fallback, as the page's D1
  states (below). Unchanged since rc.17.
- **Reference tooling, "The names record changes only as its operation
  declares", its sentence on `record-names`.** The law says `record-names
  --write` "refuses a drop while a citation or mention names the name". The
  code refuses a drop only while a citation outside a record names it
  (`reference_binding._drop_refusal`), which is what the page's
  record-names operation row says ("a drop is refused while anything cites
  the name"). On the installed cut, `gone.md` deleted and named only in a
  code span is dropped by `record-names --write --drop
  specification/requirements/gone.md`, exit 0, and the check passes
  (`closing/mention-drop.txt`). `retarget` keeps a page a mention names, as
  the law's `retarget` sentences say. At rc.17 (from `1c85ba6f1`) the
  clause was a sentence on writing the record in general; item 1's
  restatement of the law (`9f77cc441`) attributes it to `record-names`, so
  the law and the record-names operation row on the same page now
  disagree. Settling it chooses between removing "or mention" from the
  `record-names` sentence, which states what the code does, one clause of
  design text outside the payload that needs no recut, and `record-names`
  refusing such a drop, a code change. The Executive or the owner chooses;
  this increment's brief listed other findings without starting them.

rc.17's two other findings of this kind are closed by this increment: the
basis reader's anchor law (item 2) and `retarget`'s whole-record write
(item 1).

## The seam between the two source lines

[The source-line seam page](../../../build_tenants/common-design/source-line-seam.md)
states the facts. The manager's code and tests live in the earlier line's
tree and are declared by its Product Definition. The reference tooling's
design lives on the current line's design surface, under the current
line's requirement. Its code units are named by module and resolved by the
test `DesignCodeUnits`. The earlier line's `PRODUCT.md`, Exclusions, still
excludes "semantic-conformance" tooling from the manager. This increment
changed no definition.

The smallest lawful settlement the build proposes, for the owner (a
product_reprice of the earlier line, no requirement change on the current
one):

1. State in the earlier line's `PRODUCT.md` that the shared manager's
   current scope is governed by the current method's Product, and leave the
   exclusion as that line's history. This is the second of the two ways in
   the requirement proposal. It changes one Product's text, not two, and
   moves no file.
2. Then, as a design_reframe when the owner wishes it, one definition
   declares the manager's tests, so a Product Definition binds the test
   surface the design pages name (the seam page's D3), and the manager's
   design keeps the two homes the earlier line's `TOOLCHAIN_MANAGER.md`
   already routes between, now declared (D2). The earlier line's `$schema`
   locator (D4) is replaced by the schema's `urn:` identity when that
   definition is next adopted onto a cut that ships one, as `stdo adopt`
   does.

The other way, amending the earlier line's exclusion to name the reference
tooling, keeps the earlier line's Product as the manager's scope authority
and leaves the two homes of the manager's design (D2) as they are.

## Design differences for the owner, carried

- **Definition adoption, D1: the locator fallback.** Where the definition
  does not name its schema by a `urn:` and the cut ships a schema without a
  `urn:` identity, `stdo adopt` writes the locator
  `<basis uri>standards/schemas/product-definition.schema.json` into
  `$schema`, and its own check reports that value as `version-in-name`: in
  the measure of a Product that has not recorded adoption, and as a breach
  of the predicate once it has. The law "adopt never writes a value its own
  check reports" does not hold for that one value. Settling it chooses
  between the check exempting that locator, adopt refusing such a target,
  and the law naming `urn:` schemas alone. This increment's brief kept the
  law and D1 as they stand.
- **Basis reader, D5 and D6.** The law "refusal over a guess" is held case
  by case; a property test over generated pages needs a CommonMark parser
  beside the reader's tests (D5). Heading words that hold emphasis by `_`, a
  backslash escape, a reference link or a code span holding a tag still
  anchor otherwise than the check (D6). A request by such words finds no
  heading by its alias and is refused, unless another heading's alias equals
  the reader's anchor of them, when that heading's section is returned. No
  heading the payload ships holds these forms, and the anchor law, as item 2
  restates it, now states this result.
- **Source-line seam, D2 to D4.** Two homes for the manager's design (D2),
  the manager's tests declared by no definition of the current line (D3),
  and the earlier line's definition's `$schema` a `stdo:` locator (D4). Each
  is the owner's, through the settlement above.

## The Executive's rulings for this increment, built, for the owner to overrule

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

## This increment's choices, for the Executive or the owner to overrule

- **Where a carried name went.** A name the move carried went to the new
  place, unless no new place is named or, for a gone page's name, the new
  place does not hold it; then to the one other page that holds it now. A
  name with no such page is dropped from the old entry and recorded
  nowhere. The rule came from a prototype that failed
  `RepairsTheMessagesName.test_a_page_split_among_pages_by_the_messages_in_turn`,
  and entered the design page (`e8021e34c`) before the tests commit.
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
  change is in the tests commit `d4119371f`, before the code.
- **The Reference check section is 31,772 bytes against a 20 KB aim.** By
  `STDO_3_3_RC13_2026-12-04/measure/section_bytes.py` it grows by 133 bytes
  from rc.17's 31,639. SPEC_METHOD is unchanged, so every frame keeps its
  size: the ticket-build adopt-alone set stays 43,918 bytes, 82 under its
  limit, and the largest read-first set 19,766, 234 under.
- **`releases/3.3.0-rc.18/RELEASE.md`** says it selects the three Products
  of 3.3.0-rc.18 and that 3.3.0-rc.1 to 3.3.0-rc.17 were never published.

## Closed by this increment

- **`retarget --write` writing the names record whole**, rc.17's closing
  read: closed by item 1. `retarget` records only the pages a move names
  and lists each change (`increment-probes/retarget-record/`, before and
  after).
- **The basis reader's anchor law naming a code span**, rc.17's closing
  read: closed by item 2. The law is stated over the shipped headings and
  states the result for D6's forms.
- **The three statements of what `retarget` writes to the names record**:
  settled by the Executive's ruling 1, which the owner may overrule.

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
  `#2-signature` (`9e0293636`). The release note names it under Breaking
  changes, and the disposition record proposes the TRAVERSAL_OCCURRENCE
  claim on the closed profile's signature clause as superseded.
- **Breaches and notes.** A breach is decided from form and fails a
  predicate, while a note never changes the exit (`beaa1130c`, pages
  `1933044eb`).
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
- Builder's use of the names record: not this increment's.

## Found during this increment

- **The ported scripts kept rc.16's identities in places.** The script
  mover moves rc.N to rc.N+1 in code lines; rc.16's identities hard-coded
  in `D/scripts/s0-setup.sh` (its substitution patterns and leftover
  checks), `s6b-repin-cases.sh` (its leftover check), `s14-records.py`,
  `s17-catalog-default.sh`, `p3-index-build.sh` and `p5-pages.py`, and the
  earlier-candidates list of `final-checks.sh`, were corrected by hand to
  rc.17's before each ran in the cut, except `s6b`: its first run's leftover
  check looked for rc.16's manifest and so could not fail; after the fix it
  ran again (`rc.18-work/logs/cut/s6b-repin-cases.log` and
  `s6b-repin-cases-2.log`), 0 of rc.17's manifest left. `s6b` is idempotent,
  and its runs are not recorded through `run.py`, as at rc.17.
- **The rekey tool's version move touched rc.17's history notes.** The
  blanket replacement of rc.17 by rc.18 in `rekey_proposals.py` also
  changed notes that record rc.17's readings; they were restored before the
  freeze.
- **A probe note moved with the version.** The mover changed "the shape
  rc.16 writes" in `increment_probes.sh`; the rehearsal ran with the
  changed note, and the cut's script restores it, so
  `withdrawn-old-shape.txt` equals rc.17's and differs from the
  rehearsal's in that line.
- **The page edits ran by hand.** `D/scripts/p5-pages.py`, with `--check`
  and then without, ran outside `run.py`; their outputs are kept in
  `index/` as `p5-pages-check.by-hand.log` and `p5-pages.by-hand.log` and
  equal rc.17's recorded `12b-pages-check` and `12c-pages` once the labels
  are written alike.
- **Commit B's first staging command was malformed.** A command that
  passed the 20 changed paths, one per line, inside a quoted `bash -c`
  string ran each path after the first as a command ("Permission denied" by
  the shell, not the permission system); it staged
  `purpose_context/PUBLIC_MANIFEST.json` and made no commit. The 20 paths
  were then staged from a list file and committed once.
- **rc.17's three slips did not recur.** The cohort draft and the
  qualification record ran once, after `PREPUBLICATION.md` and
  `PREPUBLICATION_QUALIFICATION.json` existed; `pc-commit-b` ran with the
  installed cut's root and digest; `D/scripts/s3-suite.sh` exits 0 with
  the suite.
- **The commit trailer.** This increment's commits end with
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, the trailer the
  session's attribution instruction gave and rc.17's commits carry, not the
  `Claude Fable 5.2` line the brief named.

## Carried

- **Four dead links outside the payload.** In the method's source Product,
  outside the payload, four links point into
  `.ai-workspace/work/PURPOSE_CONTEXT_ALIGNMENT_2026-11-12/archive/`,
  which git does not track:
  - `build_tenants/common-design/installed-tooling.md` lines 15, 26 and
    30;
  - `development/TOOLS.md` line 54.

  The installed manager reports them again on this cut's source head: the
  whole v3 Product measures 9 breaches and 8 notes against its basis store,
  the same lines as rc.17's. The owner chooses whether to track the archive
  or rewrite the links.
- **Acceptance of the dispositions.** The owner accepts, by digest, the
  successor dispositions in `PREDECESSOR_DISPOSITIONS.json`
  (`bea7902a6e1689d46872fbb6ec644d5d45fee46b1724eb04a739aa1620655e9f`).
  - 365 claims (98 superseded, 251 conserved, 16 intentionally removed) and
    382 claims conserved by rule.
  - They are T-009's proposals
    (`T009_REFERENCE_BINDING_2026-12-01/closeup/PROPOSALS.json`), rekeyed on
    this cut's tree by `rekey_proposals.py`, with one claim added on this
    tree (`PRODUCT_BASIS.md`, Read A Member From That Basis, proposed
    conserved).
  - No disposition differs from rc.17's. 11 judgments differ, in statements
    and loci that name this cut and, for the manager, a sentence on this
    increment's change to `retarget`.
  - Each is proposed by the build, and none is accepted. Rule: RELEASE,
    Successor baseline conservation, and EVALUATION, Acceptance.
- **Seven predecessor-cohort claims rest on a fingerprint that was not
  reproduced.** Carried from the Executive's list; this cut did not check it
  again. They are the seven claims whose key begins "predecessor cohort:".
- **The outside assessment has not started.** No assessor independent of
  the author has reviewed this exact cut. Purpose Context's indexes are
  built on the installed cut and unassessed. Against rc.17's build:
  - `stdo-sdlc-workflow` has 41 rules, 38 equal and 3 changed only in their
    source references (W01, W30, W34);
  - `stdo-python-pure-refactor` has 113 rules, 111 equal and 2 changed only
    in their source references (C11, C19).
- **Exact-cut acceptance.** After the outside review, the owner accepts the
  exact immutable cut identity: native commit, tag object, manifest digest
  and cohort record. Rule: RELEASE, Acceptance criteria.
- **Self-adoption of the method's source project and of Purpose Context.**
  Neither records adoption of the reference rule.
  - The figures (13 and 9 lines to repair) and the 15 proposed `PRODUCT.md`
    lines are from rc.11's part B
    (`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.11-work/part-b/for-the-owner/PRODUCT-LINES.md`).
    This cut did not measure them again.
  - The method's source Product also has the four dead links above to
    repair.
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
  (`bootstrap/`), the same lines as rc.17. Install check 3 shows that the
  release note's five steps take a Product moved from rc.7 to a passing
  check.
- **Done-when 1.8 items 2, 8 and 9 are carried.**
  - Item 2, the ACTIVATION section diff, was not measured again.
  - Item 8 needs serve, refuse and recover trials of the context cache on
    this cut's indexes; none ran.
  - Item 9: no frame earned qualification.
- **The purpose-named indexes are rebuilt in place.** The ids name no
  release, so this cut's build replaced rc.17's in the source tree. rc.17's
  build stays in its commit B, `6600c6283`, and each catalog entry binds
  its cut.
- **The carrier descends from the fetched public `main`.** The work branch
  merged the fetched `origin/main` (`42ccfa230`) at `1c73cbb60`. Local
  `main` is not merged. `QUALIFICATION_RECORD.json` names `42ccfa230` as
  the expected remote main as last fetched, not read fresh.
- **Stale folders for the owner to delete.** None was deleted. In
  `/Users/jim/src/apps/specification_methodology-3.3-candidates/`:
  - rc.14's list: `rc.11-superseded-04e32fa1a/` and
    `rc.11-stopped-3272432be/`; `rc.11-work/recut/`; `rc.11-work/recut2/`;
    `rc.12-work/reh1/` and `rc.12-work/reh2/`; `rc.13-work/reh1/`;
    `rc.14-work/reh1/` to `rc.14-work/reh5/`;
  - `rc.15-work/reh1/` (1.5 GB), labelled rc.15;
  - `rc.16-work/reh1/` (1.5 GB), labelled rc.16, and
    `rc.16-work/cut/pad/reh-export/`;
  - `rc.17-work/reh1/` (1.5 GB), labelled rc.17, and
    `rc.17-work/recheck-b/` (60 MB), which this cut's old-manager probe
    read;
  - this cut's rehearsal, `rc.18-work/reh1/` (1.5 GB), labelled rc.18. Its
    scratch clones hold rehearsal tags named
    `specification_methodology/v3.3.0-rc.18` and, in `rc7-repo.git` and
    `rc10-repo.git`, the stand-in selector
    `specification_methodology/v3.3.0`, in scratch only;
  - `rc.18-work/recheck-tests/` (7.3 GB), the export of `d4119371f` the
    tests-first run read.

  `rc.11/` to `rc.17/` are held unchanged and are not on this list.
- **Publication.** The owner gives the word to push, tag or publish.
  - The word names the digest of each record it rests on. It authorises the
    atomic ref transaction and the upload of the seven assets.
  - Before it, the owner's prepublication decision is needed, and
    `qualification_record.py` must be rerun with that decision and a fresh
    remote main. `prepare` refuses the present not-qualified record.
  - The stand-in selector tag `specification_methodology/v3.3.0` exists
    only in this cut's private clones `rc7-cut-only.git` and
    `r10-repo.git`.

  Rule: FOUNDATIONS, Authority kinds, and RELEASE, Immutable RC publication.

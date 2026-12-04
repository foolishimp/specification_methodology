# 3.3.0-rc.17: open for the owner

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
  attempt was refused by the permission system, and this increment's brief
  forbids editing any requirements file or trying another route. The
  reference tooling page's `Implements:` line and its traceability rows
  marked "none" stand as at rc.16. The requirements page is outside the
  installed payload, so the edit needs no recut.

  Three draft sentences differ from the code and need rewording before they
  are appended. The Executive's brief named two; the closing read found the
  third, the second item.
  - The first item says the manager lists, before a rename, move or
    removal, each place that names the target in text the check does not
    read, apart. `--cited` lists no mention. `retarget` and the check's
    message for a gone page list mentions, after the move. Since rc.16
    `--cited` also lists the citations of a target after it is gone, and
    since rc.17 those of a withdrawn id.
  - The second item says the names record is "written only by its own
    command" and that the manager "drops a name only when asked and only
    while nothing cites it". `retarget --write` writes the record too, and
    names leave it unasked: `record-names --write` drops the names of a page
    read now as a place whose names the record does not keep, such as a
    design record become superseded, with no `--drop`
    (`probes/named-rc17/r6.txt`, "drop, no longer kept", as at rc.16), and
    `retarget --write` drops the names a move carried. From rc.17 an id that
    leaves this way is kept as withdrawn, not forgotten.
  - The third item says `stdo retarget` changes nothing but a citation's
    path and fragment and writes no record. It also re-bases or keeps as
    written a moved text's own links, rewrites a plain citation's member
    name, a link label that opens with the old page's name and a definition
    field that locates the old page, and writes the names record. It renames
    no id: `stdo retarget` of an id rewrites the links to the heading the id
    opens and refuses a new id.

  What `retarget` writes to the names record is stated three ways, and the
  owner picks which governs before the third item is appended: the draft
  item says it writes no record; the reference tooling page's laws say it
  writes, of the record, only the drops of the moved names; the code writes
  the record whole, recording every name the read pages hold (the closing
  read below). Appending the item as reworded to the code would ratify that
  finding.

  The requirement that an id is never renumbered or reused is the authority
  for the withdrawn set; it is already in the Reference Binding
  Requirement.

  The earlier source line's Product still excludes such tooling from the
  manager. The seam page's proposal below settles it in one of the two ways
  the requirement proposal gave.

## The closing read: laws the code does not hold

Each design page was read once against its code. Three laws are not held.
None was repaired.

- **Definition adoption, "Adopt never writes a value its own check
  reports."** It does not hold for the locator fallback, as the page's D1
  states (below).
- **Basis reader, "One anchor for heading words."** The law names "a code
  span" among the forms where the reader's anchor is the check's. For a code
  span that holds a tag it is not: `Use `<b>` here` anchors `use--here` in
  the reader and `use-b-here` in the check (`closing/reader-anchor.txt`).
  The page's D6 names that case; the law's sentence does not except it.
- **Reference tooling, "The names record changes only as its operation
  declares" and "Writes stay inside their codomain"**, and the sentence
  "Nothing else is written" after the permitted transformations. `retarget
  --write` writes the names record through `record_names(write=True,
  drop=...)`, which writes the record whole: besides dropping the moved
  names it records every name the read pages hold, a page unrelated to the
  move included, and it would withdraw an id that has left the kept pages.
  Its output lists only the drop (`closing/retarget-record.txt`: an
  unrelated page's two names recorded by `retarget`). `retarget.py` is
  unchanged since rc.16, so rc.16 and rc.15 wrote the same way. The laws say
  `retarget` writes, of the names record, only the drops. Part B's
  correction to the codomain law changed only its words "a record place";
  its names-record clause stands as it was and is the one not held.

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

## Designs written on this increment: differences for the owner

- **Definition adoption, D1: the locator fallback.** Where the definition
  does not name its schema by a `urn:` and the cut ships a schema without a
  `urn:` identity, `stdo adopt` writes the locator
  `<basis uri>standards/schemas/product-definition.schema.json` into
  `$schema`, and its own check reports that value as `version-in-name`: in
  the measure of a Product that has not recorded adoption, and as a breach
  of the predicate once it has. The law "adopt never writes a value its own
  check reports" does not hold for that one value. Settling it chooses
  between the check exempting that locator, adopt refusing such a target,
  and the law naming `urn:` schemas alone.
- **Basis reader, D5 and D6.** The law "refusal over a guess" is held case
  by case; a property test over generated pages needs a CommonMark parser
  beside the reader's tests (D5). Heading words that hold emphasis by `_`, a
  backslash escape, a reference link or a code span holding a tag still
  anchor otherwise than the check (D6). A request by such words finds no
  heading by its alias and is refused, unless another heading's alias equals
  the reader's anchor of them, when that heading's section is returned. No
  heading the payload ships holds these forms.
- **Source-line seam, D2 to D4.** Two homes for the manager's design (D2),
  the manager's tests declared by no definition of the current line (D3),
  and the earlier line's definition's `$schema` a `stdo:` locator (D4). Each
  is the owner's, through the settlement above.

## The Executive's rulings for this increment, built, for the owner to overrule

They are the Executive's rulings, not the owner's.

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

## This increment's choices, for the Executive or the owner to overrule

- **The breach kind.** A declaration of a withdrawn id is reported under
  the existing kind `double-declaration`, widened, not a new kind; the
  message says the id was withdrawn and asks for a new id.
- **Where the set is written.** `withdrawn` is written after `definition`
  and before `pages`, and only when it holds an id. An earlier manager's
  merge repair reads names line by line and would take a set written after
  `ids` for more ids, bringing withdrawn ids back
  (`tests/compat-probe-on-3896f91b1.log`).
- **An id released unasked is withdrawn.** An id that no page whose names
  the record keeps declares any more, such as the ids of a design record
  that became superseded, joins the withdrawn set without a drop. Install
  check 5's `r6.txt` shows it: ADR-001 and DEC-001 are listed "withdraw,
  never declared again".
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
  the names record's own reports. This clause entered the design page in the
  tests commit, `2504bf330`, with the property test's exclusion, after a run
  of the tests on the working tree counted those reports
  (`tests/part-a-tests-on-3896f91b1.log`, taken before the commit).
- **Adoption D2 is class A, not built.** The ASCII escaping and layout of
  the definition `stdo adopt` writes are left as the code writes them.
- **The reader's anchor (D3) and the design code-unit test (seam D1)** were
  built as class B: each is a few lines with a test.
- **Design text after the tests commit.** The code commit `afafa4947`
  restated the basis reader page's D3 row as built (four lines and two
  imports, where the design commit said five lines) and narrowed one
  assertion of `WithdrawnIds` to the id under test; `83aba0105`, after the
  code, puts that page's difference rows in id order.
- **The Reference check section is 31,639 bytes against a 20 KB aim.** By
  `STDO_3_3_RC13_2026-12-04/measure/section_bytes.py` it grows by 441 bytes
  from rc.16's 31,198. SPEC_METHOD is unchanged, so every frame keeps its
  size: the ticket-build adopt-alone set stays 43,918 bytes, 82 under its
  limit, and the largest read-first set 19,766, 234 under.
- **`releases/3.3.0-rc.17/RELEASE.md`** says it selects the three Products
  of 3.3.0-rc.17 and that 3.3.0-rc.1 to 3.3.0-rc.16 were never published.

## Closed by this increment

- **C2: a withdrawn id reused** is detected after its drop (Part A), within
  the reach the reference tooling page's section Withdrawn ids states.
- **The exception to rc.16's ruling 3** (a moved page's link to a gone
  Markdown page the names record never listed) is no exception under the
  named-command law as Part B restates it: that link was dead before the
  move, as the names record witnesses, and stays reported.
- **Three of the four designs incomplete in the same way**: the basis
  reader, what `stdo adopt` writes and the seam between the source lines.
  Builder's use of the names record is not this increment's.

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
   move (Part B).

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

- **A command the permission system refused.** Early in Part C, a command
  that read `development/TOOLS.md` and searched the v2 and v3 trees without
  excluding the `comments/codex` folders on the input side was refused. It
  was run again with `Read` and with those folders excluded; nothing was
  done around the refusal.
- **No detectable reused id in the method's pages.** The withdrawn-id check
  finds none: the v3 names record lists nothing withdrawn, and no page
  declares an id twice. The check sees only ids withdrawn from rc.17 on; an
  id an earlier manager dropped was forgotten, so a reuse of one of those
  cannot be seen. Nothing was renumbered.
- **The rehearsal's own probes were corrected, not the product.** In the
  first run of the withdrawn-id probes on the rehearsal, two checks stopped
  (exit 2) because the probes changed headings without writing the names
  record, so the record was not current; the probes now write it before
  each check (`rehearsals/reh1-increment.log` and
  `reh1-increment-2.log`).
- **The cohort draft and the qualification record ran once too early.**
  `D/scripts/s13b-cohort-standin.sh` and `s13c-qualification-record.sh`
  first ran before `PREPUBLICATION.md` and
  `PREPUBLICATION_QUALIFICATION.json` existed. The cohort tool refused for
  the missing qualification record and the qualification tool for the
  missing scope record, each exit 2, as they are written to. Those two
  groups are kept as `cohort-attempt-1/` and `qualification-attempt-1/`;
  the expected-assets draft of that run passed and is kept
  (`tools/expected-assets-draft`). After the records, the cohort draft ran
  again alone (`D/scripts/s13b2-cohort-draft.sh`), then s13c.
- **`pc-commit-b` ran first on the development source.** `D/scripts/pc-checks.sh
  pc-commit-b` was run without the installed cut's root and digest, so it
  recorded `build-indexes-check-development` where rc.16 recorded
  `build-indexes-check` against the installed cut. That check was then run
  by one recorded command into the same group. Both exit 0; the group holds
  one command more than rc.16's.
- **The suite's group script exits 1 on success.** `D/scripts/s3-suite.sh`
  ends with a `grep` for failure lines, which finds none. The suite itself
  exits 0 (`manager-suite/COMMANDS.json`, 551 tests).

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
  the same lines as rc.16's. The owner chooses whether to track the archive
  or rewrite the links.
- **Acceptance of the dispositions.** The owner accepts, by digest, the
  successor dispositions in `PREDECESSOR_DISPOSITIONS.json`
  (`8ea887c4bd4aad3a41d78ae3b084e0bc06cb59bfb3df8970110e54de31fdd0c6`).
  - 365 claims (98 superseded, 251 conserved, 16 intentionally removed) and
    382 claims conserved by rule.
  - They are T-009's proposals
    (`T009_REFERENCE_BINDING_2026-12-01/closeup/PROPOSALS.json`), rekeyed on
    this cut's tree by `rekey_proposals.py`, with one claim added on this
    tree (`PRODUCT_BASIS.md`, Read A Member From That Basis, proposed
    conserved).
  - No disposition differs from rc.16's. 11 judgments differ, in statements
    and loci that name this cut and, for the manager, a sentence on
    withdrawn ids.
  - Each is proposed by the build, and none is accepted. Rule: RELEASE,
    Successor baseline conservation, and EVALUATION, Acceptance.
- **Seven predecessor-cohort claims rest on a fingerprint that was not
  reproduced.** Carried from the Executive's list; this cut did not check it
  again. They are the seven claims whose key begins "predecessor cohort:".
- **The outside assessment has not started.** No assessor independent of
  the author has reviewed this exact cut. Purpose Context's indexes are
  built on the installed cut and unassessed. Against rc.16's build:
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
  (`bootstrap/`), the same lines as rc.16. Install check 3 shows that the
  release note's five steps take a Product moved from rc.7 to a passing
  check.
- **Done-when 1.8 items 2, 8 and 9 are carried.**
  - Item 2, the ACTIVATION section diff, was not measured again.
  - Item 8 needs serve, refuse and recover trials of the context cache on
    this cut's indexes; none ran.
  - Item 9: no frame earned qualification.
- **The purpose-named indexes are rebuilt in place.** The ids name no
  release, so this cut's build replaced rc.16's in the source tree. rc.16's
  build stays in its commit B, `acf81872b`, and each catalog entry binds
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
  - this cut's rehearsal, `rc.17-work/reh1/` (1.5 GB), labelled rc.17. Its
    scratch clones hold rehearsal tags named
    `specification_methodology/v3.3.0-rc.17` and, in `rc7-repo.git` and
    `rc10-repo.git`, the stand-in selector
    `specification_methodology/v3.3.0`, in scratch only;
  - `rc.17-work/recheck-b/` (60 MB), the export of `2504bf330` the
    tests-first reruns and the old-manager reproduction read.

  `rc.11/` to `rc.16/` are held unchanged and are not on this list.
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

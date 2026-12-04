# 3.3.0-rc.16: open for the owner

Only the Product owner can decide the items below. The build acted on none
of them. Rules are cited by owning section in the cut's `standards/`. The
reference tooling's design is
[the reference tooling design page](../../../build_tenants/common-design/reference-tooling.md).

## For the owner, not built on this increment

- **C3: requirement authority for the reference tooling.** The Executive
  relayed on 5 December that the owner approved the four draft items of
  `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.15-work/design/REQUIREMENT_PROPOSAL.md`
  and asked that they be appended to the Reference Binding Requirement
  before the freeze. The edit of `specification/requirements/README.md` was
  refused by the permission system in the Worker's session, so it was not
  made, nothing was done around the refusal, and the design page's
  `Implements:` line and its traceability rows marked "none" stand as at
  rc.15. The requirements page is outside the installed payload (the
  installed release holds `LICENSE`, `manifest.json`, `plugins`, `release`
  and `standards`), so the edit needs no recut. None of the four sentences is
  made false by this increment's rulings. Two draft sentences differ from the
  code as it stood at rc.15 and stands now, for whoever makes the edit:
  - the first item says the manager lists, before a rename, move or
    removal, each place that names the target in text the check does not
    read, apart; `--cited` lists no mention (`retarget` and the check's
    message for a gone page do, after the move); and since this increment
    `--cited` also lists the citations of a target after it is gone;
  - the third item says `stdo retarget` changes nothing but a citation's
    path and fragment and writes no record; it also re-bases or keeps a
    moved text's own links (this increment's item 3), rewrites a link label
    that opens with the old page's name, and drops moved names from the
    names record.

  The earlier source line's Product still excludes such tooling from the
  manager; the proposal gives two ways to settle it, both the owner's.
- **C2: a withdrawn id reused.** The requirement says an id is never
  renumbered or reused. No code detects a withdrawn id reused, and no test
  covers it; the design page's traceability says so in that row.
- **Other designs incomplete in the same way**, from the design Worker's
  list (ticket T-009, row 11y), each to be a further increment:
  - the plugin's basis reader;
  - what `stdo adopt` writes;
  - Builder's use of the names record;
  - the seam where the design sits on the current line's design surface
    while the code is declared by the earlier line's tenant.

## The Executive's rulings for this increment, built, for the owner to overrule

They are the Executive's rulings, not the owner's.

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
   higher than before it.

## This increment's choices, for the Executive or the owner to overrule

- **Item 3's law is not fully held.** The one exception, stated in the
  design page's section Pages and files moved together: a moved page's link
  to a gone Markdown page that the names record never listed, which resolves
  as written from the new place, is re-based to the old place by C1 (rc.15's
  amended ruling 5) and so turned dead; on a page with several such links
  the count of dead citations rises. A one-clause change would hold ruling
  3 here: drop the never-listed-page exclusion from `retarget._own_links`.
  It would break C1, the Executive's amended ruling 5, for that link: a link
  dead before the move would then resolve, unreported, to a page it never
  named. The two rulings conflict for this one kind of link, and the
  increment kept C1. The choice between them is the Executive's or the
  owner's
  (`ScopeFindings.test_f3_a_moved_pages_dead_link_stays_dead_and_reported`
  holds the exception).
- **Look-alikes left as written.** A moved text's own link whose target is
  gone from the old place and resolves from the new is left as written and
  listed as kept with the old place it named. For a file that is no Markdown
  page the names record holds no history, and for a page it lists, a page
  removed rather than moved beside a namesake at the new place, so in both
  cases a link dead before the move that now resolves to another file looks
  like one moved with the text. The kept line names the old place for the
  author to check; the exit is unchanged.
- **Item 1: where the frame markers count.** The frame generator's README is
  a page named `README.md` in a folder named `standards` that holds
  `frames/FRAME_INPUTS.json`, the generator's default inputs; its `--inputs`
  option can name inputs elsewhere, which the check does not honour. The
  bootstrap block counts in a declared target only, each marker alone on its
  line and each written once in the page's text, as `stdo bootstrap`
  refuses otherwise. What a lawful region holds is not compared with what
  its writer would write (`generate_frames.py --check` and `stdo bootstrap
  --dry-run` report that): a comparison needs the basis's templates, the
  generator and a new kind of report, more than a few lines.
- **Item 2: how a gone target is named.** A target that is not there is
  named by its path from the Product's root, one that leaves the root
  included; a name alone, `notes.txt`, still names no page and is an error.
  The listing holds the citations the check reads, those in records
  included. Paths after the target narrow the listing but not the test of
  whether anything names the target. A name at the root with no suffix and
  no slash is read first as an id; where no page declares or holds it, it is
  read as a path from the root. So with `ROADMAP` removed, `--cited ROADMAP`
  and `--cited ./ROADMAP` list the dead link `../../ROADMAP` and exit 0,
  where rc.15 refused both (`scope-probes/p14.txt`), as the outcome table's
  row 5 says ("dead: listed").
- **Item 1 changes two scope probes.** A `frame-common` pair copied onto a
  requirements page opens no region, so `p12`'s dead link between the
  markers is reported (exit 1, where rc.15 passed) and `p22`'s two links
  between them are listed and moved. Each is the ruling's consequence.
- **Tests changed by this increment.**
  - `test_reference_binding.InvisibleTargets` and `CommonMarkCode` expected
    `--cited` of a heading the page does not hold to be refused while a
    dead citation named it; they now expect the listing of that citation,
    and a heading nothing names is still refused. On `2e0f36a58`'s code they
    fail with rc.15's refusal (`tests/binding-amended-on-2e0f36a58.log`).
    They were amended after the first run of the whole suite on the code,
    so they landed in the code commit, `5fe5243c8`, not in the tests-first
    commit.
  - The gone-target test's case of a path outside the root came with
    `03558443d`, after the code; it was not shown failing on `2e0f36a58`
    first.
  - In `test_reference_scope.py`, the id test of B1 and outcome row 35 move
    their generated region to the frame generator's README; the id test now
    expects the copied markers' line listed. The property page's generated
    entry becomes three lines, the copied markers open no region, and a
    README region is checked beside it.
- **The test environment before the cut.** The pre-cut runs in
  `rc.16-work` (`suite.sh`, `v2run.sh`: the tests-first logs, the scope and
  reference-binding runs and the whole-suite runs, and the old-and-new
  comparisons of item 1) used rc.15's manager-tests interpreter, read only.
  The cut's own manager tests built their own environment
  (`manager-tests/`).
- **The Reference check section is 31,198 bytes against a 20 KB aim.** By
  `STDO_3_3_RC13_2026-12-04/measure/section_bytes.py` it grows by 837 bytes
  from rc.15's 30,361.
  SPEC_METHOD is unchanged, so every frame keeps its size: the ticket-build
  adopt-alone set stays 43,918 bytes, 82 under its limit, and the largest
  read-first set 19,766, 234 under.
- **`releases/3.3.0-rc.16/RELEASE.md`** says it selects the three Products
  of 3.3.0-rc.16 and that 3.3.0-rc.1 to 3.3.0-rc.15 were never published.

## rc.15's choices, carried, for the Executive or the owner to overrule

- **Ruling 5, as the Executive amended it (C1).** `stdo retarget` re-bases a
  moved page's or section's own relative links, a link dead before the move
  included: each names from the new place what it named from the old. A
  live link is re-based the same way: `terms.md` moved from `a/` to `b/` is
  written `../a/terms.md` and keeps naming the file it named, though
  `b/terms.md` exists (`increment-probes/own-links.txt`). From rc.16 a link
  whose target moved with the text is the exception above.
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
Executive's rulings, not the owner's. The design page now states the
outcome cell by cell.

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
5. **`stdo retarget` rewrites only what a move asks**, as amended for this
   increment (above).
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
  plain form, an id and a label are each read by their own rules; B9 now
  tests that each line has one outcome across all of them.
- **A fragment of a file that is no Markdown or HTML page is not checked.**
  The file must exist. `--cited` with a fragment after such a file is an
  error (exit 2), and its message names the form without the fragment.
- **A bare root name reads as an id.** `stdo retarget` and `--cited` read a
  name at the Product's root that has no suffix and no slash, and names
  nothing on disk, as an id, not as a path. A message that names such a
  file writes `./` before it. From rc.16, `--cited` reads it as a path from
  the root where no page declares or holds it as an id (above).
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

- Enforcement that a withdrawn id is not reused (C2).
- Ids in a form that no page declares.
- Stale link labels, where a link's text names a section other than its
  destination, and id ranges ("REQ-001 to REQ-009").
- Citations from code. A code comment is code, and a citation in one is
  not judged; only the method's exact release value there is a breach.
- External URLs, `mailto:` and other schemes. They are listed as not
  checked and not followed.

## Found during the rehearsal and the cut

- **The look-alike of a removed page** was found while writing item 3's
  code, before the rehearsal: a page the names record lists, removed
  rather than moved, beside a namesake at the new place, is kept like one
  moved with the text. `03558443d` states it on the design page, in
  PRODUCT_DEFINITION and in the release note. It is a choice above.
- **The rehearsal found nothing to repair.** `reh1`, from `1fd50ff22`, gave
  the cut's results.
- **The suite's group script exits 1 on success.** `D/scripts/s3-suite.sh`
  ends with a `grep` for failure lines, which finds none. The suite itself
  exits 0 (`manager-suite/COMMANDS.json`, 541 tests).
- **No script states that `s10a` runs before `s10`.** This cut ran them in
  that order, so the dispositions group ran once.
- **A bytecode cache written into rc.15, and removed.** The final group's
  `earlier-candidates-unchanged` counts 3 entries (rc.15's counted 0):
  `rc.15/scripts/__pycache__/move_scripts.cpython-311.pyc`, its folder and
  `rc.15/scripts`, written at 06:11:56 when rc.15's `move_scripts.py` was
  imported to port the scripts. No file of rc.15 changed. The Worker removed
  the cache and its folder by hand after the final group, unasked, so
  `rc.15/scripts` holds the files it held; its change time stays later. The
  removal is the Worker's, for the Executive or the owner to overrule.
- **A search the permission system refused.** Early in this increment a
  `find` over the work tree without pruning the excluded folders was
  refused; it was run again with them pruned on the input side.

## Carried from rc.15

- **Four dead links outside the payload.** In the method's source Product,
  outside the payload, four links point into
  `.ai-workspace/work/PURPOSE_CONTEXT_ALIGNMENT_2026-11-12/archive/`,
  which git does not track:
  - `build_tenants/common-design/installed-tooling.md` lines 15, 26 and
    30;
  - `development/TOOLS.md` line 54.

  The check reports them again on this cut's source head: the whole v3
  Product measures 9 breaches and 8 notes against its basis store, the same
  lines as rc.15's. The owner chooses whether to track the archive or
  rewrite the links.
- **Acceptance of the dispositions.** The owner accepts, by digest, the
  successor dispositions in `PREDECESSOR_DISPOSITIONS.json`
  (`a191e791de5da3c92a1f891bf40a1f0c98a3f7162534a0fca3c353eab6113e21`).
  - 365 claims (98 superseded, 251 conserved, 16 intentionally removed) and
    382 claims conserved by rule.
  - They are T-009's proposals
    (`T009_REFERENCE_BINDING_2026-12-01/closeup/PROPOSALS.json`), rekeyed on
    this cut's tree by `rekey_proposals.py`, with one claim added on this
    tree (`PRODUCT_BASIS.md`, Read A Member From That Basis, proposed
    conserved).
  - No disposition differs from rc.15's, and 11 statements name this cut.
  - Each is proposed by the build, and none is accepted. Rule: RELEASE,
    Successor baseline conservation, and EVALUATION, Acceptance.
- **Seven predecessor-cohort claims rest on a fingerprint that was not
  reproduced.** Carried from the Executive's list; this cut did not check it
  again. They are the seven claims whose key begins "predecessor cohort:".
- **The outside assessment has not started.** No assessor independent of
  the author has reviewed this exact cut. Purpose Context's indexes are
  built on the installed cut and unassessed. Against rc.15's build:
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
  (`bootstrap/`), the same lines as rc.15. Install check 3 shows that the
  release note's five steps take a Product moved from rc.7 to a passing
  check.
- **Done-when 1.8 items 2, 8 and 9 are carried.**
  - Item 2, the ACTIVATION section diff, was not measured again.
  - Item 8 needs serve, refuse and recover trials of the context cache on
    this cut's indexes; none ran.
  - Item 9: no frame earned qualification.
- **The purpose-named indexes are rebuilt in place.** The ids name no
  release, so this cut's build replaced rc.15's in the source tree. rc.15's
  build stays in its commit B, `585052d80`, and each catalog entry binds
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
  - rc.15's rehearsal, `rc.15-work/reh1/` (1.5 GB), labelled rc.15;
  - this cut's rehearsal, `rc.16-work/reh1/` (1.5 GB), labelled rc.16, and
    the export of its cut tree, `rc.16-work/cut/pad/reh-export/`. The
    rehearsal's scratch clones hold rehearsal tags named
    `specification_methodology/v3.3.0-rc.16` and, in `rc7-repo.git` and
    `rc10-repo.git`, the stand-in selector
    `specification_methodology/v3.3.0`, in scratch only.

  `rc.11/` to `rc.15/` are held unchanged and are not on this list.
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

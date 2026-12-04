# 3.3.0-rc.15: open for the owner

Only the Product owner can decide the items below. The build acted on none
of them. Rules are cited by owning section in the cut's `standards/`. The
reference tooling's design is
[the reference tooling design page](../../../build_tenants/common-design/reference-tooling.md).

## For the owner, not built on this increment

- **C3: requirement authority for the reference tooling.** Four operations
  have no item under the Reference Binding Requirement: `--cited`, the
  writing of the names record, `stdo retarget`, and the commands a message
  names. The earlier source line's Product excludes such tooling from the
  manager. Draft requirement text and two ways to settle the exclusion:
  `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.15-work/design/REQUIREMENT_PROPOSAL.md`.
  The design page's traceability marks these rows "none" in the requirement
  column; the increment left that column as the design Worker wrote it.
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

## This increment's choices, for the Executive or the owner to overrule

- **Ruling 5, as the Executive amended it (C1).** `stdo retarget` re-bases a
  moved page's or section's own relative links, a link dead before the move
  included: each names from the new place what it named from the old. A dead
  link keeps naming the same missing target and stays reported; it never
  comes to resolve to another file because its page moved. A link in text
  that did not move is never rewritten, other than a citation of the moved
  place. rc.14 left a dead link as written, so `lost.md` moved from `a/` to
  `b/` could resolve to `b/lost.md` unreported.
  - A live link is re-based the same way: `terms.md` moved from `a/` to
    `b/` is written `../a/terms.md` and keeps naming the file it named,
    though `b/terms.md` exists (`increment-probes/own-links.txt`).
  - **A file moved by hand with its page.** When a page and the file its
    link names are both moved by hand, `stdo retarget` of the page writes
    the link to the file's old place, so a link that resolved after the
    hand move is now dead. The check reports it and names `stdo retarget`
    of the file; that command, read from the message, ends at a passing
    check (`increment-probes/co-move.txt`). The release note says so. The
    release bar the Executive proposed for rc.12 names "a named repair that
    makes things worse" as blocking; this is recorded beside it as a fact.
    An adopter who moves a page together with its assets meets it.
- **`--cited` and ids (B1).** `--cited` lists an id only in the prose of a
  Markdown page. Two consequences an adopter can meet:
  - `--cited REQ-777`, where REQ-777 is held only in code, a comment, a link,
    a generated region or a file that is no Markdown page, is refused with
    "no page declares or holds REQ-777" (exit 2). The release note's line
    says where an id is listed and does not name this refusal, so the brief's
    "a line for each behaviour an adopter can meet" is not fully met for it;
    the cut was made once and is not repeated for it.
  - A name with no suffix at the root of a file that is gone, `ROADMAP`, is
    refused the same way (scope probe `p14`); rc.14 listed the link
    `../../ROADMAP` under the form `id`.
- **A dead link to a gone file that is no page has no `--cited` listing.**
  The check reads such a link and reports it, and its message names `stdo
  retarget` for the file, but `--cited` of the file by any path exits 2
  ("names no page"), because the names record lists pages, not other files
  (`aside/gone-file-cited.txt`, run on the installed cut). This was so at
  rc.14 for a file with a suffix; with B1 it holds for a root name with no
  suffix too. Here two statements of the design page conflict: the law
  "citer listing and check agree" (`cited` lists exactly the citations of
  the target that the check reads) and the cited operation's rule that a
  target naming nothing is an error, never an empty list. Open for the
  Executive or the owner.
- **The generated-region marker contract** (design page, Generated
  regions). The check reads a region as generated on every page it reads,
  from a frame marker line with any spaces around it, while the frame
  generator writes the markers only in the standards' README and requires
  the exact line. Text between copied frame markers on any page is never
  read, so a dead citation there passes. Run on the installed cut
  (`aside/generated-region-markers.txt`): on a requirements page, dead links
  between exact `frame-index` markers and between markers indented by three
  spaces are not reported, and the check passes them; only the dead link
  after a start marker with no end marker is reported. The release bar the Executive
  proposed for rc.12 names "an explicit reference in ordinary Markdown that
  is dead and passes" as blocking; this is recorded beside it as a fact.
  Not changed here: the rule text does not say where the markers count, so
  this is no code-and-rule disagreement, and confining the markers changes
  what the check reads on every page.
- **The `--cited` sentences for a heading and a page.** PRODUCT_DEFINITION,
  Citers, names record and moves, still says that `--cited` of a heading
  lists "each line that holds the id the heading opens with as a whole
  token", and of a page the "lines that hold an id it declares". The code
  now lists those lines only where the check reads the id, as the `--cited
  <id>` sentence says. The brief limited the rule text to the stated
  sentences, so these two were not changed.
- **B5's exit.** For a page the definition declares, where the new page
  lacks a fragment the names record lists, `stdo retarget` rewrites the
  path alone, lists the fragment beside the change and exits 0, as the
  difference list asked ("exit unchanged"). The check then reports the
  fragment with its own remedy.
- **B12's reach.** The difference list named "the four commands"; the code
  catches errors in three, `check-references`, `record-names` and
  `retarget`, since `--cited` is an option of `check-references`. The test
  patches all four functions.
- **Tests changed by this increment.** In `test_reference_scope.py`:
  - `ScopeFindings.test_f3_a_moved_pages_dead_link_stays_dead_and_reported`
    now expects the moved page's dead link written `../a/lost.md` and its
    live link `../a/terms.md` (C1); rc.14's version expected `lost.md` left
    as written;
  - `ScopeTable.test_the_record_holds_this_table`, bound to rc.14's
    `SCOPE.md`, is removed; `test_the_design_page_is_the_tables_one_source`
    and `design_rows` read the rows from the design page (B8), and this cut
    writes no scope record.
- **The test environment before the cut.** The pre-cut runs in
  `rc.15-work` (`suite.sh`, `v2run.sh`: the tests-first log, the scope and
  reference-binding runs and the two whole-suite runs) used rc.14's
  manager-tests interpreter, read only. The cut's own manager tests built
  their own environment (`manager-tests/`).
- **The line-range cell** of PRODUCT_DEFINITION's kind table now says "a
  page's path with a line, or a line anchor, in a link or not", which is
  what the code reads. Writing the design's breach-or-note table found the
  difference.
- **The Reference check section is 30,361 bytes against a 20 KB aim.** By
  `STDO_3_3_RC13_2026-12-04/measure/section_bytes.py` it grows by 557 bytes
  from rc.14's 29,804. SPEC_METHOD is unchanged, so every frame keeps its
  size: the ticket-build adopt-alone set stays 43,918 bytes, 82 under its
  limit.
- **`releases/3.3.0-rc.15/RELEASE.md`** says it selects the three Products
  of 3.3.0-rc.15 and that 3.3.0-rc.1 to 3.3.0-rc.14 were never published.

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
  file writes `./` before it.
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

- **The co-move consequence of C1** was found by a probe on the source
  before the rehearsal; `278e48c38` states it in the release note, and the
  increment probes show it on the installed cut. It is a choice above.
- **The rehearsal found nothing to repair.** `reh1`, from `278e48c38`, gave
  the cut's results.
- **The suite's group script exits 1 on success.** `D/scripts/s3-suite.sh`
  ends with a `grep` for failure lines, which finds none. The suite itself
  exits 0 (`manager-suite/COMMANDS.json`, 537 tests).
- **No script states that `s10a` runs before `s10`.** This cut ran them in
  that order, so the dispositions group ran once.

## Carried from rc.14

- **Four dead links outside the payload.** In the method's source Product,
  outside the payload, four links point into
  `.ai-workspace/work/PURPOSE_CONTEXT_ALIGNMENT_2026-11-12/archive/`,
  which git does not track:
  - `build_tenants/common-design/installed-tooling.md` lines 15, 26 and
    30;
  - `development/TOOLS.md` line 54.

  The check reports them again on this cut's source head: the whole v3
  Product measures 9 breaches and 8 notes against its basis store, the same
  lines as rc.14's. The owner chooses whether to track the archive or
  rewrite the links.
- **Acceptance of the dispositions.** The owner accepts, by digest, the
  successor dispositions in `PREDECESSOR_DISPOSITIONS.json`
  (`7220a9b920340441be2c021b8e8ca852149aa8353f30fc4c92c79265ca8c7718`).
  - 365 claims (98 superseded, 251 conserved, 16 intentionally removed) and
    382 claims conserved by rule.
  - They are T-009's proposals
    (`T009_REFERENCE_BINDING_2026-12-01/closeup/PROPOSALS.json`), rekeyed on
    this cut's tree by `rekey_proposals.py`, with one claim added on this
    tree (`PRODUCT_BASIS.md`, Read A Member From That Basis, proposed
    conserved).
  - No disposition differs from rc.14's, and 11 statements name this cut.
  - Each is proposed by the build, and none is accepted. Rule: RELEASE,
    Successor baseline conservation, and EVALUATION, Acceptance.
- **Seven predecessor-cohort claims rest on a fingerprint that was not
  reproduced.** Carried from the Executive's list; this cut did not check it
  again. They are the seven claims whose key begins "predecessor cohort:".
- **The outside assessment has not started.** No assessor independent of
  the author has reviewed this exact cut. Purpose Context's indexes are
  built on the installed cut and unassessed. Against rc.14's build:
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
  (`bootstrap/`), the same lines as rc.14. Install check 3 shows that the
  release note's five steps take a Product moved from rc.7 to a passing
  check.
- **Done-when 1.8 items 2, 8 and 9 are carried.**
  - Item 2, the ACTIVATION section diff, was not measured again.
  - Item 8 needs serve, refuse and recover trials of the context cache on
    this cut's indexes; none ran.
  - Item 9: no frame earned qualification.
- **The purpose-named indexes are rebuilt in place.** The ids name no
  release, so this cut's build replaced rc.14's in the source tree. rc.14's
  build stays in its commit B, `b51c185fb`, and each catalog entry binds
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
  - this cut's rehearsal, `rc.15-work/reh1/` (1.5 GB), labelled rc.15. Its
    scratch clones hold rehearsal tags named
    `specification_methodology/v3.3.0-rc.15` and, in `rc7-repo.git` and
    `rc10-repo.git`, the stand-in selector
    `specification_methodology/v3.3.0`, in scratch only.

  `rc.11/` to `rc.14/` are held unchanged and are not on this list.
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

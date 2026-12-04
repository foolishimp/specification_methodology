# 3.3.0-rc.14: open for the owner

Only the Product owner can decide the items below. The build acted on none
of them. Rules are cited by owning section in the cut's `standards/`.

## The Executive's scope rulings, built, for the owner to overrule

The Executive ruled eight points for this pass, after rc.13's scope record
(`STDO_3_3_RC13_2026-12-04/SCOPE.md`, findings F1 to F13). They are the
Executive's rulings, not the owner's. Each is built, and `SCOPE.md` gives
the outcome cell by cell.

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
5. **`stdo retarget` rewrites only what a move asks.**
   - It rewrites only those of the moved text's own links that resolved
     before the move.
   - It reads back the plain form's member-name edit.
   - It keeps the old page in the names record while a mention names it,
     and then exits 1. The check reports the kept name until the mention
     is rewritten, so a predicate that rc.13 passed can now fail.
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
   five cells of the table: rows 20, 23, 28, 29 and 35 (see "Ruling 8 and
   the five cells" below).

### Ruling 8 and the five cells

Ruling 8 asks that every out-of-scope cell show its destination as listed
not checked. In five cells the parser yields no destination:

- a path with no suffix in angle brackets;
- a path in prose that names no page;
- code and an HTML comment;
- a file the check reads no citation in;
- a generated region.

There is nothing to list. Listing these texts would mean reading code,
comments and generated records as prose, which the rule text forbids
("Code is not prose"; "Generated records are not read").

When such text names a page that moves, `stdo retarget` lists it as a
mention it did not change and exits 1. The test asserts that each of these
cells holds no destination.

## This cut's choices, for the Executive or the owner to overrule

- **Letter case.** Below the Product's root, a path must name each file as
  the file system holds it, letter case included.
  - rc.13 passed a link that differed from the file only in letter case,
    on macOS.
  - A link `notes.md` to the file `Notes.md` is now a dead citation, and
    its message gives `Notes.md`.
  - A path outside the root is checked by the file system alone.
- **Exit status when a citation is kept.** Ruling 6 asked that
  `retarget`'s exit status and the rule sentence agree, choosing the least
  surprising behaviour.
  - The code is unchanged: a citation kept in a record gives exit 0, since
    a record is history the command must not rewrite.
  - The sentence now says "exits 1 while any is not changed or the names
    record keeps or refuses a name the move left; a citation kept in a
    record does not change the exit".
- **Moving a folder.** `stdo retarget` on a folder rewrites only the links
  to the folder itself, as at rc.13.
  - A link into the folder becomes a dead citation, and its message names
    `stdo retarget` for that file.
  - The rule says so in one sentence.
- **Text written as a link with no file suffix** (`[a](my notes)`) is not
  read. The check reads text that CommonMark renders as no link only where
  the path carries a file suffix: rc.13 required `.md` or `.html`, and any
  suffix now counts. The rule sentence says so.
- **Ids in the definition's locating fields.**
  - A locating field that names an id the definition declares resolves,
    such as `applies_to` naming the definition's own `definition_id`.
  - Any other value with a scheme, such as an undeclared `urn:`, is listed
    as not checked.
  - Without this, every Product made from the template would print one
    not-checked line for its own id.
- **A destination listed as not checked names no page of the Product.**
  Ruling 5 keeps the old page in the names record while a listed
  destination names it.
  - A destination listed as not checked has a scheme or a host. The check
    does not read it as naming a page, and it does not follow a `file:`
    URI.
  - A destination listed as not resolved that names the page is a citation
    with a placeholder fragment, and `stdo retarget` rewrites it with the
    page.
- **An HTML attribute's new path with a space** is written with `%20`.
  rc.13 refused to write it.
- **The plain form of a gone standard.** A plain citation of a standard of
  the method's own tree, where the names record lists the standard as gone,
  is now a dead citation, and `stdo retarget` moves it. rc.13 passed it.
- **Message wording.**
  - A dead citation's message names a file or a folder as such ("where the
    file moved"); rc.13 said "page" for every target.
  - The placeholder in the command it names stays `<new page>`.
  - Where a link from `/` names a target that is gone, the message gives
    the dead citation's own remedy and names no link to the missing target.
  - Where a page is gone and no page of the Product holds a citation's
    fragment, the message says to correct the citation by hand and names
    no command, since `stdo retarget` leaves such a citation as written.
    The message and `retarget` decide by the same pages
    (`_Moved.left_as_written`). A page the definition declares can move
    anywhere, so its citations' messages always name the command.
  - That is the one place a message still names a command that leaves its
    citation as written. Run once on the installed cut
    (`aside/declared-page-by-hand/`): after `PRODUCT.md` moves by hand, the
    message for `../PRODUCT.md#nope` names `stdo retarget`. The command
    rewrites the definition's two fields, lists the citation as not changed,
    keeps the old name and exits 1. The check then says to correct the
    citation by hand.
- **Tests changed to follow the rulings.** In `test_reference_binding.py`:
  - `Retarget.test_what_it_cannot_change_it_lists_and_exits_one` now
    expects the names record to keep a page that a mention names;
  - `LinkFormsByPlace` expects the same wherever a form leaves a mention;
  - `FourthColdReview.test_a_moved_page_is_rewritten…` gives its
    definition a composition file that exists, since a field that names a
    file must now name one that exists.
- **What the single classifier does not see.** A bare path in prose, the
  plain form, an id and a label are each read by their own rules.
  - A bare path is a citation only where it names a page of the Product,
    as rc.13's rule said.
  - Invariant (a) is stated for the destinations of link forms and of the
    definition's fields.
- **The Reference check section is 29,804 bytes against a 20 KB aim.**
  - The count is by `STDO_3_3_RC13_2026-12-04/measure/section_bytes.py`.
    It was 27,563 at rc.13's freeze.
  - The rulings' sentences add 2,241 bytes.
  - SPEC_METHOD is unchanged, so every frame keeps its size: the
    ticket-build adopt-alone set stays 43,918 bytes, 82 under its limit.
- **`releases/3.3.0-rc.14/RELEASE.md`** says it selects the three Products
  of 3.3.0-rc.14 and that 3.3.0-rc.1 to 3.3.0-rc.13 were never published.

## Carried from rc.13's choices

- **A fragment of a file that is no Markdown or HTML page is not checked.**
  The file must exist. `--cited` with a fragment after such a file is an
  error (exit 2), and its message names the form without the fragment.
- **A bare root name reads as an id.** `stdo retarget` and `--cited` read
  a name at the Product's root that has no suffix and no slash, and names
  nothing on disk, as an id, not as a path. A message that names such a
  file now writes `./` before it (F6).
- **A test fixture changed at rc.13.** The DeclaredIds fixture writes the
  `RECORD.json` its design page links.
- **The test environment before the cut.** The pre-cut runs in
  `rc.14-work` used rc.13's manager-tests interpreter. The cut's own
  manager tests built their own environment (`manager-tests/`).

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

- Enforcement that a withdrawn id is not reused.
- Ids in a form that no page declares.
- Stale link labels, where a link's text names a section other than its
  destination, and id ranges ("REQ-001 to REQ-009").
- Citations from code. A code comment is code, and a citation in one is
  not judged; only the method's exact release value there is a breach.
- External URLs, `mailto:` and other schemes. They are listed as not
  checked and not followed.

## Found during the rehearsal and the cut

- **Two messages named a remedy that did not work.** The scope probes of
  rehearsal 1 found both. Each is repaired, test first, and SCOPE.md,
  section 5 gives the tests.
  - A dead link from `/` was given the same dead link written from the
    page (`7e447601a`).
  - A citation of a gone page whose fragment no page holds was told to run
    `stdo retarget`, which leaves it as written (`5528ec9ba`). That repair
    decided from the names record, while `retarget` decides from the pages
    that hold the anchor. With a stale names record they could disagree, so
    `144197ec4` makes the message decide by the pages `retarget` reads.
  - Install check 5 shows the second repair on the installed cut (`a2.txt`,
    `field.txt`).
- **The dispositions group ran once before its input existed.** The first
  run of `D/scripts/s10-dispositions.sh` came before
  `D/scripts/s10a-manager-source.py` had written `MANAGER_SOURCE.json`. Its
  `derive` stopped (exit 1, file not found) and wrote no disposition record.
  That run is set aside unchanged in `aside/dispositions-before-manager-source/`.
  The rerun after `s10a` gives rc.13's exits command by command. No script
  states that `s10a` runs first.
- **Rehearsal 3 built nothing.** Its scripts gave the label rc.13 to a head
  whose version is 3.3.0-rc.14, and the build stopped at the wheel's name.
  Rehearsals 4 and 5 used scripts labelled rc.14.
- **The case copy writer.** `D/scripts/s0-setup.sh` now moves
  `make_copy.py`'s paths to rc.14 and counts what is left: 0. rc.12 and
  rc.13 each met a first `cases` run that named the previous candidate's
  paths.
- **The suite's group script exits 1 on success.** `D/scripts/s3-suite.sh`
  ends with a `grep` for failure lines, which finds none. The suite itself
  exits 0 (`manager-suite/COMMANDS.json`, 532 tests).

## Carried from rc.13

- **Four dead links outside the payload.** In the method's source Product,
  outside the payload, four links point into
  `.ai-workspace/work/PURPOSE_CONTEXT_ALIGNMENT_2026-11-12/archive/`,
  which git does not track:
  - `build_tenants/common-design/installed-tooling.md` lines 15, 26 and
    30;
  - `development/TOOLS.md` line 54.

  The check reports them again on this cut's source head: the whole v3
  Product measures 9 breaches and 8 notes, the same lines as rc.13's. The
  owner chooses whether to track the archive or rewrite the links.
- **Acceptance of the dispositions.** The owner accepts, by digest, the
  successor dispositions in `PREDECESSOR_DISPOSITIONS.json`
  (`4a0e3ccbd963dc083cadad7395448e51fc98d70df1fe5dac3914ab523dc8e6be`).
  - 365 claims (98 superseded, 251 conserved, 16 intentionally removed) and
    382 claims conserved by rule.
  - They are T-009's proposals
    (`T009_REFERENCE_BINDING_2026-12-01/closeup/PROPOSALS.json`), rekeyed on
    this cut's tree by `rekey_proposals.py`, with one claim added on this
    tree (`PRODUCT_BASIS.md`, Read A Member From That Basis, proposed
    conserved).
  - No disposition differs from rc.13's, and 11 statements name this cut.
  - Each is proposed by the build, and none is accepted. Rule: RELEASE,
    Successor baseline conservation, and EVALUATION, Acceptance.
- **Seven predecessor-cohort claims rest on a fingerprint that was not
  reproduced.** Carried from the Executive's list; this cut did not check it
  again. They are the seven claims whose key begins "predecessor cohort:".
- **The outside assessment has not started.** No assessor independent of
  the author has reviewed this exact cut. Purpose Context's indexes are
  built on the installed cut and unassessed. Against rc.13's build:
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
  (`bootstrap/`), the same lines as rc.13. Install check 3 shows that the
  release note's five steps take a Product moved from rc.7 to a passing
  check.
- **Done-when 1.8 items 2, 8 and 9 are carried.**
  - Item 2, the ACTIVATION section diff, was not measured again.
  - Item 8 needs serve, refuse and recover trials of the context cache on
    this cut's indexes; none ran.
  - Item 9: no frame earned qualification.
- **The purpose-named indexes are rebuilt in place.** The ids name no
  release, so this cut's build replaced rc.13's in the source tree. rc.13's
  build stays in its commit B, `fc44c2cf7`, and each catalog entry binds
  its cut.
- **The carrier descends from the fetched public `main`.** The work branch
  merged the fetched `origin/main` (`42ccfa230`) at `1c73cbb60`. Local
  `main` is not merged. `QUALIFICATION_RECORD.json` names `42ccfa230` as
  the expected remote main as last fetched, not read fresh.
- **Stale folders for the owner to delete.** None was deleted. In
  `/Users/jim/src/apps/specification_methodology-3.3-candidates/`:
  - rc.13's list: `rc.11-superseded-04e32fa1a/` and
    `rc.11-stopped-3272432be/`; `rc.11-work/recut/`; `rc.11-work/recut2/`;
    `rc.12-work/reh1/` and `rc.12-work/reh2/`; `rc.13-work/reh1/`;
  - this cut's rehearsals, in `rc.14-work/`: `reh1/` (1.5 GB) and `reh2/`
    (1.2 GB), labelled rc.13; `reh3/` (1.1 GB), which built nothing;
    `reh4/` (1.2 GB) and `reh5/` (1.5 GB), labelled rc.14. Their scratch
    clones hold rehearsal tags named `specification_methodology/v3.3.0-rc.13`
    or `specification_methodology/v3.3.0-rc.14`, in scratch only.

  `rc.11/`, `rc.12/` and `rc.13/` are held unchanged and are not on this
  list.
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

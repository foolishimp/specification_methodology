# 3.3.0-rc.13: open for the owner

Only the Product owner can decide the items below. The build acted on none
of them. Rules are cited by owning section in the cut's `standards/`.

## This cut's choices, for the Executive or the owner to overrule

- **`.htm` is an HTML page.** Its fragments are checked, as `.html`'s are.
- **A fragment of a file that is no Markdown or HTML page is not checked.**
  The file must exist. `--cited` with a fragment after such a file is an
  error (exit 2) whose message names the form without the fragment.
  PRODUCT_DEFINITION, Reference check says so in one sentence.
- **An HTML image's `src` is in the class.** The brief named links and
  image destinations; the build read an HTML `img` element's `src` as an
  image destination, beside a Markdown image and an HTML element's `href`.
- **Moving a folder moves the links to the folder.** `stdo retarget` on a
  folder rewrites links whose destination is the folder itself, not links to
  files inside it.
- **Letter case.** A link that differs from the file's name only in letter
  case passes on macOS's case-insensitive file system, as before.
- **What the repair leaves as it was.** How the check reads the definition's
  locating fields, bare paths in prose, autolinks, and text CommonMark reads
  as no link.
- **A bare root name reads as an id.** `retarget` and `--cited` read a name
  at the Product's root with no suffix and no slash that names nothing on
  disk as an id, not as a path.
- **Message wording.** A dead citation's message says "where the page
  moved … `<new page>`" for a file or folder too.
- **The release note.** The repair is stated under Changes to the manager,
  since a missing file of any kind is now a breach an adopter can meet.
- **`releases/3.3.0-rc.13/RELEASE.md`** says it selects the three Products
  of 3.3.0-rc.13, where rc.12's said rc.11's.
- **A test fixture changed.** The DeclaredIds fixture's design page linked a
  `RECORD.json` the fixture never wrote; the stricter check reported it, and
  the fixture now writes it.
- **The test environment before the cut.** The pre-cut suite runs in
  `rc.13-work` used rc.12's test environment, because rc.11's lacks
  markdown-it-py. The cut's own manager tests built theirs (`manager-tests/`).

## The Executive's rulings, built, for the owner to overrule

- **The contract value `#signature`.** TRAVERSAL_OCCURRENCE gives
  `calculus_signature_schema_clause_ref` the value `#signature` in place of
  `#2-signature` (`9e0293636`), named in the release note's Breaking
  changes. The disposition record proposes the TRAVERSAL_OCCURRENCE claim on
  the closed profile's signature clause as superseded.
- **Breaches and notes.** A breach is decided from form and fails a
  predicate; a note never changes the exit (`beaa1130c`, pages
  `1933044eb`). On this cut the payload has 0 of each; the rc.7 Product's
  move measured 26 breaches and 12 notes.
- **The parser dependency.** The check, `--cited`, `retarget` and
  `record-names` read Markdown by markdown-it-py 4.3.0 (CommonMark preset)
  with mdurl 0.1.2, both MIT licensed, bundled in the manager's runtime
  (rc.12's `runtime-additions/ADDED.json`). The runtime holds 23 wheels and
  `THIRD_PARTY_NOTICES.md`.
- **The Reference check section is 27.6 KB against a 20 KB aim.** It was
  35,526 bytes on rc.11 and 26,926 on rc.12 by rc.12's count; this cut adds
  636 bytes for the links to any file, the query and `retarget`'s path-only
  rewrite (27,563 by `measure/section_bytes.py`, which counts rc.12's
  section as 26,927). The aim is not met without dropping rules the check
  enforces.
- **The `name` attribute on an `a` element declares an anchor.** A Worker's
  reading of PRODUCT_DEFINITION, Reference check ("`id` and `name`
  attributes"), for the Executive and the owner to confirm (rc.12's
  `PARSER.md`).
- **The names record is kept.** The Executive's recommendation to drop it is
  withdrawn (T-009 row 11n).
- **The release bar the Executive proposed for rc.12**, which holds unless
  the owner says otherwise: an explicit reference in ordinary Markdown that
  is dead and passes, or a named repair that makes things worse, blocks the
  release; everything else goes to the following release. The build did
  not judge this cut against the bar.

## Not built on this cut

- Enforcement that a withdrawn id is not reused.
- Ids whose form no page declares.
- Stale link labels, where a link's text names another section than its
  destination, and id ranges ("REQ-001 to REQ-009").
- Citations from code: a code comment is code, and a citation in one is
  not judged; only the method's exact release value there is a breach.
- External URLs and `mailto:` links: not followed.

## Found during the cut

- **Four dead links outside the payload.** The stricter check reports, in
  the method's source Product outside the payload, links into
  `.ai-workspace/work/PURPOSE_CONTEXT_ALIGNMENT_2026-11-12/archive/`, which
  git does not track: `build_tenants/common-design/installed-tooling.md`
  lines 15, 26 and 30 and `development/TOOLS.md` line 54. The files exist
  untracked in the main checkout, so the links resolve there and are dead
  in this worktree and in any clone. Tracking the archive or rewriting the
  links is the owner's choice; the build changed neither.
- **The case copy writer named rc.12's paths.** `D/cases/make_copy.py`,
  copied from rc.12, wrote the copy scripts with rc.12's case and wrapper
  paths; the first `cases` run refused to overwrite rc.12's case and wrote
  nothing there (`aside/cases-rc12-copy-paths`). rc.12 met the same slip
  with rc.11's paths: the port's leftover check reads the scripts but not
  the case tools.

## Carried from rc.12

- **Acceptance of the dispositions.** The owner accepts, by digest, the
  successor dispositions in `PREDECESSOR_DISPOSITIONS.json`
  (`1c6870ca70ee7c6b9c811cddacdc99e8ddee34c9d9d0c0271cefaac9a3c2bfdc`):
  365 claims (98 superseded, 251 conserved, 16 intentionally removed) and
  382 claims conserved by rule. They are T-009's proposals
  (`T009_REFERENCE_BINDING_2026-12-01/closeup/PROPOSALS.json`), rekeyed on
  this cut's tree by `rekey_proposals.py`, with one claim added on this tree
  (`PRODUCT_BASIS.md`, Read A Member From That Basis, proposed conserved).
  No disposition differs from rc.12's; 11 statements name this cut. Each is
  proposed by the build. None is accepted. Rule: RELEASE, Successor
  baseline conservation, and EVALUATION, Acceptance.
- **Seven predecessor-cohort claims rest on a fingerprint that was not
  reproduced.** Carried from the Executive's list; this cut did not check it
  again. They are the seven claims whose key begins "predecessor cohort:".
- **The outside assessment has not started.** No assessor independent of
  the author has reviewed this exact cut. Purpose Context's indexes are
  built on the installed cut and unassessed: against rc.12's build,
  `stdo-sdlc-workflow` has 41 rules, 38 equal and 3 changed only in their
  source references; `stdo-python-pure-refactor` has 113 rules, 111 equal
  and 2 changed only in their source references.
- **Exact-cut acceptance.** After the outside review, the owner accepts the
  exact immutable cut identity: native commit, tag object, manifest digest
  and cohort record. Rule: RELEASE, Acceptance criteria.
- **Self-adoption of the method's source project and of Purpose Context.**
  Neither records adoption of the reference rule. The figures (13 and 9
  lines to repair) and the 15 proposed `PRODUCT.md` lines are from rc.11's
  part B
  (`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.11-work/part-b/for-the-owner/PRODUCT-LINES.md`);
  this cut did not measure them again. Since this cut, the method's source
  Product also has the four dead links above to repair. The build edits no
  `PRODUCT.md` or `INTENT.md`. A composed dependency's method release has no
  binding field. The source project's basis also has to be moved.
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
  without repairing its pages, and the check refuses with 27 breaches
  (`bootstrap/`), the same lines as rc.12. Install check 3 shows that the
  release note's five steps take a Product moved from rc.7 to a passing
  check.
- **Done-when 1.8 items 2, 8 and 9 are carried.** Item 2, the ACTIVATION
  section diff, was not measured again. Item 8 needs serve, refuse and
  recover trials of the context cache on this cut's indexes; none ran. Item
  9: no frame earned qualification.
- **The purpose-named indexes are rebuilt in place.** The ids name no
  release, so this cut's build replaced rc.12's in the source tree. rc.12's
  build stays in its commit B, `0c03b6714`, and each catalog entry binds its
  cut.
- **The carrier descends from the fetched public `main`.** The work branch
  merged the fetched `origin/main` (`42ccfa230`) at `1c73cbb60`. Local
  `main` is not merged. `QUALIFICATION_RECORD.json` names `42ccfa230` as
  the expected remote main as last fetched, not read fresh.
- **Stale folders for the owner to delete.** None was deleted. In
  `/Users/jim/src/apps/specification_methodology-3.3-candidates/`:
  - rc.12's list: `rc.11-superseded-04e32fa1a/` and
    `rc.11-stopped-3272432be/`; `rc.11-work/recut/`; `rc.11-work/recut2/`;
    `rc.12-work/reh1/` and `rc.12-work/reh2/`;
  - `rc.13-work/reh1/` (1.5 GB), this cut's rehearsal build, labelled
    rc.12; its scratch clones hold a rehearsal tag named
    `specification_methodology/v3.3.0-rc.12`, in scratch only.
  `rc.11/` and `rc.12/` are held unchanged and are not on this list.
- **Publication.** The owner gives the word to push, tag or publish. The
  word names the digest of each record it rests on and authorises the
  atomic ref transaction and the upload of the seven assets. Before it, the
  owner's prepublication decision is needed, and `qualification_record.py`
  must be rerun with that decision and a fresh remote main. `prepare`
  refuses the present not-qualified record. The stand-in selector tag
  `specification_methodology/v3.3.0` exists only in this cut's private
  clones `rc7-cut-only.git` and `r10-repo.git`. Rule: FOUNDATIONS,
  Authority kinds, and RELEASE, Immutable RC publication.

# 3.3.0-rc.12: open for the owner

Only the Product owner can decide the items below. The build acted on none
of them. Rules are cited by owning section in the cut's `standards/`.

## The Executive's rulings, built, for the owner to overrule

- **The contract value `#signature`.** TRAVERSAL_OCCURRENCE gives
  `calculus_signature_schema_clause_ref` the value `#signature` in place of
  `#2-signature` (`9e0293636`), named in the release note's Breaking
  changes. No heading held the old anchor, and a numbered alias is
  forbidden. The disposition record therefore proposes the
  TRAVERSAL_OCCURRENCE claim on the closed profile's signature clause as
  superseded, where rc.11 proposed it conserved.
- **Breaches and notes.** A breach is decided from form and fails a
  predicate; a note never changes the exit (`beaa1130c`, pages
  `1933044eb`; the class table is in PRODUCT_DEFINITION, Reference check,
  and in `JOB1.md`). On this cut the payload has 0 of each; the rc.7
  Product's move measured 26 breaches and 12 notes where rc.11 counted 38
  breaches.
- **The parser dependency.** The check, `--cited`, `retarget` and
  `record-names` read Markdown by markdown-it-py 4.3.0 (CommonMark preset)
  with mdurl 0.1.2, both MIT licensed, fetched from PyPI by `pip download`
  and bundled in the manager's runtime (`runtime-additions/ADDED.json`;
  sha256 `7aa1511a…39efa` and `84008a41…b8f8`). The runtime grows from 21
  to 23 wheels and holds `THIRD_PARTY_NOTICES.md`.
- **The Reference check section is 26.9 KB against a 20 KB aim.** It was
  35,526 bytes on rc.11, 26,710 at the rulings head `57a5f17b4` and is
  26,926 on this cut (counted from its heading to the next heading of its
  level or higher), after Job 2's pages added CommonMark's reading. The aim
  is not met without dropping rules the check enforces.
- **The `name` attribute on an `a` element declares an anchor.** The brief
  for Job 2 said anchors are "exactly `id`". The check keeps `name` on `a`
  because PRODUCT_DEFINITION, Reference check names "`id` and `name`
  attributes" and HTML's fragment rules resolve it. This is a Worker's
  reading for the Executive and the owner to confirm (`PARSER.md`).
- **The names record is kept.** The Executive's recommendation to drop it is
  withdrawn (T-009 row 11n); the owner's reviewer showed it catching a stale
  citation that a rebuild from current pages redirected silently.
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
  not judged; only the method's exact release value there is a breach
  (probe C13: 1 breach in 3 code files).

## Found during the cut

- **A stale statement in T-009's proposals.** The proposal for the release
  note's Evidence boundaries section named a cold-actor sentence the section
  never held. The rekey restates the claim in full on this cut's text
  (`dispositions/RESTATED.json`); the restatement is proposed only.
- **STDO Skills' README counted 40 rules** in the release-target SDLC index,
  which holds 41 since rc.10's re-entry added one. Commit B corrects the
  count (`D/scripts/p5-pages.py`).
- **The probes name a release.** The probe Product's pages name the method's
  release as a test subject. On a cut with another label, those mentions
  stop being the method's release and the outputs change there only. Install
  check 5 ran both ways (`README.md`, `probes/`).

## Carried from rc.11

- **Acceptance of the dispositions.** The owner accepts, by digest, the
  successor dispositions in `PREDECESSOR_DISPOSITIONS.json`
  (`782d68e91fec19cfb212c0112bda2f758e4937460a9e3ea710984481c033374a`):
  365 claims (98 superseded, 251 conserved, 16 intentionally removed) and
  382 claims conserved by rule. They are T-009's proposals
  (`T009_REFERENCE_BINDING_2026-12-01/closeup/PROPOSALS.json`), rekeyed on
  this cut's tree by `rekey_proposals.py`, with one claim added on this tree
  (`PRODUCT_BASIS.md`, Read A Member From That Basis, proposed conserved).
  67 fingerprints differ from the proposals', 70 statements were read again
  and 27 restated. Each is proposed by the build. None is accepted. Rule:
  RELEASE, Successor baseline conservation, and EVALUATION, Acceptance.
- **Seven predecessor-cohort claims rest on a fingerprint that was not
  reproduced.** Carried from the Executive's list; this cut did not check it
  again. They are the seven claims whose key begins "predecessor cohort:".
- **The outside assessment has not started.** No assessor independent of
  the author has reviewed this exact cut. Purpose Context's indexes are
  built on the installed cut and unassessed: against rc.11's build,
  `stdo-sdlc-workflow` has 41 rules, 37 equal, 3 changed only in their
  source references and W41 changed in text ("repair each breach and read
  each note once"); `stdo-python-pure-refactor` has 113 rules, 111 equal and
  2 changed only in their source references.
- **Exact-cut acceptance.** After the outside review, the owner accepts the
  exact immutable cut identity: native commit, tag object, manifest digest
  and cohort record. Rule: RELEASE, Acceptance criteria.
- **Self-adoption of the method's source project and of Purpose Context.**
  Neither records adoption of the reference rule. The figures (13 and 9
  lines to repair) and the 15 proposed `PRODUCT.md` lines are from rc.11's
  part B
  (`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.11-work/part-b/for-the-owner/PRODUCT-LINES.md`);
  this cut did not measure them again, and the breaches-and-notes ruling
  may change them. The build edits no `PRODUCT.md` or `INTENT.md`. A
  composed dependency's method release has no binding field. The source
  project's basis also has to be moved.
- **What the check does not decide.** An ordinal before an arbitrary noun
  ("the third alert kind") and prose that names a section's subject without
  a citation form. Since the breaches-and-notes ruling, an ordinal or
  direction in prose is reported as a note and never fails; the check still cannot
  tell a cited place from a lawful phrase.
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
  (`bootstrap/`): 25 in the frame basis copied from the 3.1.0-rc.3
  template, 1 for the definition's `agent_bootstrap.entrypoint` (a
  JSON Pointer index, a breach though its kind is ordinal) and 1 in the fixture's `PRODUCT.md`. rc.11 counted the same lines
  as 39 breaches. Install check 3 shows that the release note's five steps
  take a Product moved from rc.7 to a passing check.
- **Done-when 1.8 items 2, 8 and 9 are carried.** Item 2, the ACTIVATION
  section diff, was not measured again. Item 8 needs serve, refuse and
  recover trials of the context cache on this cut's indexes; none ran. Item
  9: no frame earned qualification.
- **The purpose-named indexes are rebuilt in place.** The ids name no
  release, so this cut's build replaced rc.11's in the source tree. rc.11's
  build stays in its commit B, `e11482cdf`, and each catalog entry binds its
  cut.
- **The carrier descends from the fetched public `main`.** The work branch
  merged the fetched `origin/main` (`42ccfa230`) at `1c73cbb60`. Local
  `main` is not merged. `QUALIFICATION_RECORD.json` names `42ccfa230` as
  the expected remote main as last fetched, not read fresh.
- **Stale folders for the owner to delete.** None was deleted. In
  `/Users/jim/src/apps/specification_methodology-3.3-candidates/`:
  - rc.11's list: `rc.11-superseded-04e32fa1a/` and
    `rc.11-stopped-3272432be/`, the stopped cuts; `rc.11-work/recut/`;
    `rc.11-work/recut2/` (3.0 GB), with rc.11's rehearsal builds;
  - `rc.12-work/reh1/` and `rc.12-work/reh2/` (1.5 GB each), the rc.12
    rehearsal builds, labelled rc.11; their scratch clones hold rehearsal
    tags named `specification_methodology/v3.3.0-rc.11` and the stand-in
    selector, in scratch only; rehearsal 2's probe outputs, which install
    check 5 compares against, are copied into `probes/reh2/`.
  `rc.11/` is held unchanged and is not on this list.
- **Publication.** The owner gives the word to push, tag or publish. The
  word names the digest of each record it rests on and authorises the
  atomic ref transaction and the upload of the seven assets. Before it, the
  owner's prepublication decision is needed, and `qualification_record.py`
  must be rerun with that decision and a fresh remote main. `prepare`
  refuses the present not-qualified record. The stand-in selector tag
  `specification_methodology/v3.3.0` exists only in this cut's private
  clones `rc7-cut-only.git` and `r10-repo.git`. Rule: FOUNDATIONS,
  Authority kinds, and RELEASE, Immutable RC publication.

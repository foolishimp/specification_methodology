# 3.3.0-rc.8: open for the owner

Only the Product owner can decide the items below. They carry forward
rc.7's list, corrected for this cut. Rules are cited by owning section in
the cut's `standards/`.

- **Acceptance of the dispositions.** The owner accepts, by digest, the
  successor dispositions in `PREDECESSOR_DISPOSITIONS.json`
  (`f0a1b9368f9576ec919dc3895e9cb1e26589b39592e40bad6a900435aee99b56`):
  286 claims, 87 superseded, 183 conserved and 16 intentionally removed,
  and 438 claims conserved by rule. They are T-009's close-up proposals,
  rekeyed on this cut's tree; 14 statements were restated where this
  cut's text differs (`dispositions/RESTATED.json`). Each is proposed by
  the build; none is accepted. The intentionally removed claims include the
  three visual and formal Products leaving the cohort. Rule: RELEASE,
  Successor baseline conservation (STDO-UP-015), and EVALUATION,
  Acceptance ("An intentionally removed disposition is a decision of the
  current Product authority").
- **No release tool reads this disposition record's kind: a T-009
  defect.** T-009's keyed derivation
  (`T009_REFERENCE_BINDING_2026-12-01/step7b/derive_dispositions.py`) writes
  `stdo.successor-dispositions/2`, and nothing reads that kind. The release
  tools carried from rc.7 accept only `stdo.successor-dispositions/1`:
  `cohort_record.py` in draft and final mode, and `qualification_record.py`,
  which writes the record `prepare` reads. The cohort draft refuses
  (`cohort/cohort-draft`); no `COHORT_DRAFT.json` is written. A diagnostic
  draft on a scratch copy of the disposition record, with only its kind
  rewritten to /1, passes (3 Products, 6 assets bound, 286 dispositions;
  its output was not kept). That shows only that draft mode's structural
  checks accept the record; final mode's acceptance logic and
  `qualification_record.py` were not run on it. Publication needs a
  bounded repair first; whether the tools read /2 or the derivation writes
  /1 is a contract decision.
- **Exact-cut acceptance.** After the independent exact-cut review, the
  owner accepts the exact immutable cut identity: native commit, tag
  object, manifest digest and cohort record. Rule: RELEASE, Acceptance
  criteria.
- **The outside index assessment.** Purpose Context's indexes of this cut,
  `stdo-sdlc-workflow` and `stdo-python-pure-refactor`, are built on the
  installed cut and are unassessed: every delivery reports
  `covered: false`. Against rc.7's entries, each index's `SOURCE-DELTA.json`
  shows new text for W39 and U09 and a new precedence for S01, from T-009's
  authored rules; every other rule changes at most its source references,
  and 31 of python-pure-refactor's 113 do not change. An
  assessor independent of the author binds any verdict to the exact index,
  corpus and query. No mechanical delivery proof was run on these indexes
  (rc.7's proofs (a) and (b)).
- **The carrier descends from the fetched public `main`.** The work branch
  merged the fetched `origin/main` (`42ccfa230`) at `1c73cbb60`. Local
  `main`, at `b765bc1ab` with 317 commits not on `origin/main`, does not
  descend from it and is not merged. This is the Executive's ruling from
  the owner's words, carried from rc.7 for the owner's acceptance with the
  exact cut. Rule: RELEASE, Two-commit construction and one publication
  transaction, and `releases/3.3.0-rc.8/RELEASE.md`, Construction of the
  cohort.
- **The catalog refuses at its default response budget.** `context.py
  indexes` passes on commit B only with `--response-bytes 1048576`; at the
  default, 16,384 bytes, it refuses for budget. It refuses the same way on
  rc.7's commit B (`fb4325038`): the catalog response is 61,836 bytes there
  and 70,069 here (`catalog/`). The refusal predates this cut; an agent
  using `stdo-context` at the default is refused at both.
- **Adopting from 3.1.0-rc.3 leaves 36 judged breaches.** In the adopt
  case, after the Product records its adoption without repairing its
  pages, `check-references` refuses with 36 breaches: 33 in the frame
  basis copied from the 3.1.0-rc.3 template, which a real adopter carries
  too; 2 in the fixture's `PRODUCT.md` text; and 1 for the release-named
  `$schema` that the case's re-pin script, carried from rc.7
  (`D/cases/repin.py`), writes where this cut's template has
  `urn:stdo:schema:product-definition:3`.
- **Getting Started's template copy needs Python 3.10 or later under the
  bare name `python3`.** New Project's copy block runs `python3 -` with
  `zip(..., strict=True)`. The recipe homes put `/opt/homebrew/bin` first
  on `PATH`, so `python3` was CPython 3.13.7; this Mac's `/usr/bin/python3`
  is 3.9.6, where that call raises `TypeError` (`recipe-python/`). On a
  machine where Apple's `python3` comes first, the block fails. The guide
  names CPython 3.13 for the manager recipe but calls bare `python3` here.
- **Two frame tests cannot run on a read-only install.** The SectionPins
  tests, new with T-009, edit a copy of `--root`; a copy of the read-only
  installed release is read-only, so both error there. All 132 pass on a
  writable copy with the same bytes. A test defect.
- **STDO Skills' Product definition still names 3.3.0-rc.7.**
  `stdo_skills/specification/PRODUCT.md` names "exact 3.3.0-rc.7" as the
  release target and "the STDO 3.3 release contract for 3.3.0-rc.7". This
  build edits no PRODUCT.md; rc.7's commit B did edit it. The owner
  decides the wording.
- **Done-when 1.8 item 2 is not met as written.** The item says the diff
  of ACTIVATION, Context construction under an envelope (section 2 at
  `b2e21ad0a`), against `b2e21ad0a` "shows only the edited example". Rerun
  on this cut, the section's diff has 36 hunks, 90 lines added and 48
  removed: the heading loses its number, eight subheadings are inserted
  (rc.7 had them), 33 removed lines held section numbers that T-009 binds
  by name, and added lines carry the fit measurement and the installed
  reader as at rc.7. The passages were classified by pattern, not read line
  by line. The disposition record carries the section as superseded.
- **Done-when 1.8 item 8 is not met at this cut.** "The context cache
  serves, refuses and recovers" needs trials on an index of the exact
  installed candidate. This cut's indexes exist and pass their mechanical
  checks; no serve, refuse or recover trial ran on them.
- **Done-when 1.8 item 9 is not met.** No frame earned qualification; every
  frame stays "not qualified in this form" in the frame index, and the
  release note says no frame is qualified. Evidence of the rc.7 rounds:
  `../STDO_3_3_RC7_2026-12-01/qualification/README.md`.
- **Publication.** The owner's explicit publication decision names the
  digest of each record it rests on and authorises the atomic transaction
  of the 13 refs and the upload of the seven assets. Rule: FOUNDATIONS,
  Authority kinds (operation authority to publish), and RELEASE, Immutable
  RC publication.

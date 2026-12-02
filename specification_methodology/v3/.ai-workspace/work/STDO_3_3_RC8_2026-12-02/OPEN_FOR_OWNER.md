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
- **The cohort tool refuses this disposition record's kind.**
  `releases/3.3.0-rc.8/tools/cohort_record.py`, carried from rc.7, reads
  only `stdo.successor-dispositions/1`. T-009's keyed derivation writes
  `stdo.successor-dispositions/2`, so the cohort draft refuses
  (`cohort/cohort-draft`), and the final mode would refuse it too. With
  only the kind rewritten in a scratch copy, the draft passes: 3 Products,
  6 assets bound, no companion pending, 286 dispositions
  (`cohort/diagnostic-cohort-draft-kind-rewritten-in-scratch`). Which of the
  two changes, the tool or the record, is a contract decision. No
  `COHORT_DRAFT.json` is written.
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
- **STDO Skills' Product definition still names 3.3.0-rc.7.**
  `stdo_skills/specification/PRODUCT.md` names "exact 3.3.0-rc.7" as the
  release target and "the STDO 3.3 release contract for 3.3.0-rc.7". This
  build edits no PRODUCT.md; rc.7's commit B did edit it. The owner
  decides the wording.
- **Done-when 1.8 item 2 is not met as written.** The item says the diff
  of ACTIVATION, Context construction under an envelope, against
  `b2e21ad0a` "shows only the edited example". The diff shows the
  subheadings, step 3's fit measurement and Acquisition, as at rc.7, and
  T-009's name-binding of its references. The disposition record carries
  the section as superseded.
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

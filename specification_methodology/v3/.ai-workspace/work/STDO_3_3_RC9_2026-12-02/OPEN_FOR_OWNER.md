# 3.3.0-rc.9: open for the owner

Only the Product owner can decide the items below. They carry forward
rc.8's list, corrected for this cut. Rules are cited by owning section in
the cut's `standards/`. Three of rc.8's items are closed on this cut and
leave the list: the release tools read the disposition record's kind
(`cohort/cohort-draft` passes), the frame tests run on a read-only install
(`install-1/frame-tests-installed`), and STDO Skills' Product definition
names the release target's cut by its contract (`6154f475f`).

- **Acceptance of the dispositions.** The owner accepts, by digest, the
  successor dispositions in `PREDECESSOR_DISPOSITIONS.json`
  (`9e5af6572c6271fdef4d910470d455be0540e0fd906ece720570501683f6bf44`):
  300 claims, 93 superseded, 191 conserved and 16 intentionally removed,
  and 430 claims conserved by rule. They are T-009's next-cut repair
  proposals (`T009_REFERENCE_BINDING_2026-12-01/closeup/PROPOSALS.json`),
  rekeyed on this cut's tree; 57 statements were read again and 14
  restated where this cut's text or facts differ
  (`dispositions/RESTATED.json`). Each is proposed by the build; none is
  accepted. The intentionally removed claims include the three visual and
  formal Products leaving the cohort. Rule: RELEASE, Successor baseline
  conservation (STDO-UP-015), and EVALUATION, Acceptance ("An
  intentionally removed disposition is a decision of the current Product
  authority").
- **Exact-cut acceptance.** After the independent exact-cut review, the
  owner accepts the exact immutable cut identity: native commit, tag
  object, manifest digest and cohort record. Rule: RELEASE, Acceptance
  criteria.
- **The outside index assessment.** Purpose Context's indexes of this cut,
  `stdo-sdlc-workflow` and `stdo-python-pure-refactor`, are built on the
  installed cut and are unassessed: every delivery reports
  `covered: false`. Against rc.8's build of the same ids, every rule's
  text and fields other than its source references are equal. Against
  rc.7's entries, each index's `SOURCE-DELTA.json` shows new text for W39
  and U09 and a new precedence for S01; every other rule changes at most
  its source references, and 29 of python-pure-refactor's 113 do not
  change. An assessor independent of the author binds any verdict to the
  exact index, corpus and query. No mechanical delivery proof was run on
  these indexes (rc.7's proofs (a) and (b)).
- **The purpose-named indexes are rebuilt in place.** The ids
  `stdo-sdlc-workflow` and `stdo-python-pure-refactor` name no release, so
  this cut's build replaced rc.8's in the source tree; rc.8's build stays
  in commit `a005c17e8` and in rc.8's archive, and each catalog entry binds
  its cut. A consumer that selects one of these ids without the cut's
  manifest digest gets this cut's bytes.
- **The carrier descends from the fetched public `main`.** The work branch
  merged the fetched `origin/main` (`42ccfa230`) at `1c73cbb60`. Local
  `main`, at `3d463c4d9` with 320 commits not on `origin/main`, does not
  descend from it and is not merged. This is the Executive's ruling from
  the owner's words, carried from rc.7 for the owner's acceptance with the
  exact cut. `QUALIFICATION_RECORD.json` names `42ccfa230` as the expected
  remote main as last fetched, not read fresh; the run before `prepare`
  reads it fresh. Rule: RELEASE, Two-commit construction and one
  publication transaction, and `releases/3.3.0-rc.9/RELEASE.md`,
  Construction of the cohort.
- **A stock Mac cannot run the New Project recipe as written.** The recipe
  runs every Python step with `python3.13`. With `PATH=/usr/bin:/bin`, the
  tools of a stock Mac, it stops at its first `python3.13` with "command
  not found", exit 127 (`recipe/22-recipe-home-2`). Getting Started says
  the recipe "selects Git, macOS arm64 and CPython 3.13" and gives no step
  that provides CPython 3.13; the release note says "each step also runs
  on the system Python", which holds for the template-copy and basis
  blocks (`recipe-python/`) and not for the manager recipe: under the
  system Python 3.9.6 the runtime's offline install refuses, "No matching
  distribution found for rpds-py==2026.9.1" (`recipe-python-manager/`).
  The sentence is false for the recipe as written, a defect of this cut's
  note. With only `python3.13` added to that `PATH`,
  the recipe completes (`recipe/23-recipe-home-3`). The owner decides
  whether the guide states how to obtain CPython 3.13 and whether the
  note's sentence is narrowed.
- **The catalog's default response budget still refuses.** `context.py
  indexes` refuses at its default, 16,384 bytes, on rc.8's commit B and on
  this one; the responses are 70,069 bytes (`catalog/`). The skill and the
  python-pure-refactor recipe now state `--response-bytes 131072`
  (`749259850`), at which both pass. The default itself is unchanged.
- **Adopting from 3.1.0-rc.3 leaves 36 judged breaches.** In the adopt
  case, after the Product records its adoption without repairing its
  pages, `check-references` refuses with 36 breaches: 33 in the frame
  basis copied from the 3.1.0-rc.3 template; 1 for the definition's
  `agent_bootstrap.entrypoint`, `#/constitution/entrypoints/0`, a JSON
  Pointer by list index that the 3.1.0-rc.3 definition template writes and
  this cut's checker reports (this cut's template names its entrypoint by
  its uri); and 2 in the fixture's `PRODUCT.md` text. A real adopter
  carries the first 34. The re-pin now writes the template's `$schema`,
  so rc.8's breach for a release-named `$schema` is gone. MIGRATION's
  procedure, measure, repair the pages under the Product's own work item,
  then record adoption, covers all 34; it names neither the frame basis nor
  the entrypoint pointer.
- **Done-when 1.8 item 2 is not met as written.** The item says the diff
  of ACTIVATION, Context construction under an envelope (section 2 at
  `b2e21ad0a`), against `b2e21ad0a` "shows only the edited example". Rerun
  on this cut, the section's diff (`difflib`, no context) has 36 hunks, 90
  lines added and 48 removed, as at rc.8; the text differs from rc.8's
  within those lines. The heading loses its number, eight subheadings are
  inserted, removed lines held section numbers that T-009 binds by name,
  and added lines carry the fit measurement and the installed reader. The
  passages were classified by pattern, not read line by line. The
  disposition record carries the section as superseded.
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
  of the 13 refs and the upload of the seven assets. Before it: the
  owner's prepublication decision and `qualification_record.py` rerun with
  it and a fresh remote main (step 2 of rc.7's Steps left to publication);
  `prepare` refuses the present not-qualified record. Rule: FOUNDATIONS,
  Authority kinds (operation authority to publish), and RELEASE, Immutable
  RC publication.

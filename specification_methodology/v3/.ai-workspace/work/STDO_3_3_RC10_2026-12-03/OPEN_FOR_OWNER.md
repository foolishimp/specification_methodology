# 3.3.0-rc.10: open for the owner

Only the Product owner can decide the items below. They carry forward
rc.9's list, corrected for this cut. Rules are cited by owning section in
the cut's `standards/`. One of rc.9's items is closed on this cut and leaves
the list: Getting Started, Prerequisites, now says which CPython the manager
needs, that the system `/usr/bin/python3` does not run it and how to get it,
and the release note says which three steps run on the system Python and
that the manager needs that CPython (T-009 last repair, `3e84e6f33`). The
recipe on a stock Mac now stops where the page says it will (see
"Prerequisites' check does not stop by itself" below).

- **Acceptance of the dispositions.** The owner accepts, by digest, the
  successor dispositions in `PREDECESSOR_DISPOSITIONS.json`
  (`8921c60d2894b7e673568a871d5544d61e85650f43e769d00d4fa7ab2bfde36a`):
  356 claims, 96 superseded, 244 conserved and 16 intentionally removed,
  and 388 claims conserved by rule. They are T-009's proposals
  (`T009_REFERENCE_BINDING_2026-12-01/closeup/PROPOSALS.json`), rekeyed on
  this cut's tree; 53 fingerprints changed, 57 statements were read again
  and 14 restated where this cut's text or facts differ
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
  `stdo-sdlc-workflow` (41 rules) and `stdo-python-pure-refactor` (113),
  are built on the installed cut and are unassessed: every delivery reports
  `covered: false`. Against rc.9's build, `stdo-sdlc-workflow` adds W41,
  which lists citers before a rename and runs the reference check before
  close; no other rule's text changes in either index, and the rules that
  change at all change only their source references (33 of 41 and 89 of
  113 are equal). The 15 rules whose grounds the last repair changed and
  W41 were accepted in one pass (`index-reentry/ACCEPTANCE.json`),
  W14 and W33 as stated. An assessor independent of the author binds any
  verdict to the exact index, corpus and query. No mechanical delivery
  proof was run on these indexes (rc.7's proofs (a) and (b)).
- **The purpose-named indexes are rebuilt in place.** The ids
  `stdo-sdlc-workflow` and `stdo-python-pure-refactor` name no release, so
  this cut's build replaced rc.9's in the source tree; rc.9's build stays
  in commit `d57d732c8` and in rc.9's archive, and each catalog entry binds
  its cut. A consumer that selects one of these ids without the cut's
  manifest digest gets this cut's bytes.
- **The carrier descends from the fetched public `main`.** The work branch
  merged the fetched `origin/main` (`42ccfa230`) at `1c73cbb60`. Local
  `main`, at `c6672faaa` with 324 commits not on `origin/main`, does not
  descend from it and is not merged. This is the Executive's ruling from
  the owner's words, carried from rc.7 for the owner's acceptance with the
  exact cut. `QUALIFICATION_RECORD.json` names `42ccfa230` as the expected
  remote main as last fetched, not read fresh; the run before `prepare`
  reads it fresh. Rule: RELEASE, Two-commit construction and one
  publication transaction, and `releases/3.3.0-rc.10/RELEASE.md`,
  Construction of the cohort.
- **The catalog's default response budget still refuses.** `context.py
  indexes` refuses at its default, 16,384 bytes, on rc.9's commit B and on
  this one; the responses are 70,069 and 70,071 bytes (`catalog/`). The
  skill and the python-pure-refactor recipe state `--response-bytes
  131072`, at which both pass. The default itself is unchanged.
- **Adopting from 3.1.0-rc.3 leaves 38 judged breaches.** In the adopt
  case, after the Product records its adoption without repairing its
  pages, `check-references` refuses with 38 breaches: 35 in the frame
  basis copied from the 3.1.0-rc.3 template; 1 for the definition's
  `agent_bootstrap.entrypoint`, `#/constitution/entrypoints/0`, a JSON
  Pointer by list index; and 2 in the fixture's `PRODUCT.md` text. A real
  adopter carries the first 36. rc.9 counted 36: this cut's checker also
  reports four direction words of the frame basis ("authorities above",
  "inventory above" and two more) and no longer reports two references
  inside code spans; which commits of the last repair made each change
  was not traced. MIGRATION's
  procedure, measure, repair the pages under the Product's own work item,
  then record adoption, covers all 36; it names neither the frame basis,
  the entrypoint pointer nor the shipped `HEADING_MAP.md`.
- **A Product moved from rc.7 leaves 37 judged breaches, and the heading map
  rewrites most of its section numbers.** rc.7's New Project case, installed
  and verified on rc.7, re-pinned to this cut with its adoption recorded,
  refuses with 37 (`moved/`): section-number 21, dead-citation 7, ordinal
  5, numbered-anchor 3, release-version 1; 35 of them in the frame basis
  rc.7's template wrote. Of its 24 section-number and numbered-anchor
  lines, the shipped `HEADING_MAP.md` rewrites 22 to a section of this cut;
  2 name no member, so no map can place them ("its §6 attention cycle";
  "section 7)"). The map maps a number to its top-level section: 9 of the 22
  lines also name a subsection, such as "`ACTIVATION.md` section 1,
  Applicability", which the map turns into "ACTIVATION, The step"; each of
  those subsections is a heading of this cut, so the line's own words give
  the better target. Neither MIGRATION nor the map's page says this. The
  owner decides whether MIGRATION points a moved Product to the map and to
  its subsection words, and whether the frame-basis template a Product
  copied earlier is to be re-copied rather than repaired line by line.
- **Prerequisites' check does not stop by itself.** On a stock Mac
  (`PATH=/usr/bin:/bin`), `STDO_PYTHON="$(command -v python3.13)"` is empty
  and the next line prints ": command not found"; the recipe stops at the
  manager block's `STDO_PYTHON` check, exit 1, whose message names
  Prerequisites (`recipe/22b-recipe-home-2b`). The stop is before any
  download or install and the page says beforehand that the system Python
  does not run the manager; the owner decides whether the Prerequisites
  block should refuse with its own message.
- **Done-when 1.8 item 2 is not met as written.** The item says the diff
  of ACTIVATION, Context construction under an envelope (section 2 at
  `b2e21ad0a`), against `b2e21ad0a` "shows only the edited example". On
  this cut the section's diff (`difflib`, no context) has 36 hunks, 90
  lines added and 48 removed, as at rc.8 and rc.9
  (`measures/activation-section-2-diff`). The disposition record carries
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
  of the 13 refs and the upload of the seven assets. Before it: the
  owner's prepublication decision and `qualification_record.py` rerun with
  it and a fresh remote main (step 2 of rc.7's Steps left to publication);
  `prepare` refuses the present not-qualified record. Rule: FOUNDATIONS,
  Authority kinds (operation authority to publish), and RELEASE, Immutable
  RC publication.

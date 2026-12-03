# STDO 3.3.0-rc.11: the private cut

Ticket T-009 cut 3.3.0-rc.11 privately, the third time, from the freeze
`d3528456743094f1b395474f45df648571e9a46b` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.11/`
(`D` below), with the scripts in `D/scripts/`. Each command is recorded here
by `run.py`, one `COMMANDS.json` per group. Scratch, `TMPDIR` and logs are
in `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.11-work/recut2/`.

Nothing is pushed, tagged in a shared repository, published, assessed or
qualified. `OPEN_FOR_OWNER.md` lists what only the owner can decide.
`PREPUBLICATION.md` states the scope of the check record.

Two earlier cuts stopped. Their groups are kept unchanged:

- `stopped-04e32fa1a/`: the cut on the freeze `04e32fa1a`, stopped at the
  repairs group (the installed reader refused four members).
- `stopped-3272432be/`: the cut on the freeze `3272432be`, stopped at install
  check 1 (the agent route could not move a page the Product Definition
  locates). Its directory is now
  `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.11-stopped-3272432be/`.
  Its README says why it stopped.

## What exists

- native commit `8d417d2557dd5268a0e03eb6d3d95e6f37b3f51d`, tree
  `206eae88c2ee6caa48fbf951029b23560623bb6d`, parent `b2e21ad0a`; annotated
  tag `specification_methodology/v3.3.0-rc.11`, object
  `eea21976092478f4f93354894c3abab6844803c6`, only in `D/repo.git`,
  `D/cut-only.git`, `D/rc7-cut-only.git` and `D/r10-repo.git`
- installed manifest SHA-256
  `ae07fa58f83e7eb40d24b363b2d33a55f78076fc56bf14909f19fd0a89caf999`;
  `D/store1` and `D/store2` verify valid against it
- manager `stdo 3.3.0rc11`: wheel
  `21be264f477a26b62ec72bb46709287112a6fce5e7a7ca04c940fdc55bdbfd24`
  (146,377 bytes), runtime
  `136b5dcd4fbb69d914cf4ebee9012008f76321009ea0f5f39055216dd359ae7b`
  (3,085,092 bytes), constraints
  `2051b5374e86548a1e85d3cee1c58d43c1c223c7071551ea3e65fa068cd49255`
- commit B `e11482cdf9e4f3ed699284392b8442059dea38eb`. It holds both indexes
  rebuilt on this cut and the companions' pages on its manifest. STDO
  Skills' pin of the public manifest moves to `a73fb279…678c`. Archives:
  `stdo-purpose-context-v3.3.0-rc.11.zip` `59ae265b…fa0` (361,318 bytes)
  and `stdo-skills-v3.3.0-rc.11.zip` `1c994964…408d` (55,823 bytes), each
  built twice and byte-equal.
- `PREDECESSOR_DISPOSITIONS.json` `cec4e85e…f8f0d`: 364 claims (251
  conserved, 97 superseded, 16 intentionally removed) and 382 conserved by
  rule. Each is proposed by the build. None is accepted.
- `PREPUBLICATION_QUALIFICATION.json` (`write_qualification.py`)
  `a6fd7cb3…db31`: status
  `identity-and-operation-checks-passed-not-qualified`, 275 commands in 18
  groups (254 passed, 15 refused as intended, 4 known differences, 2
  listings), an empty `qualified_files`
- `QUALIFICATION_RECORD.json` (`qualification_record.py`, no decision)
  `089c10c9…5706`: `identity-and-operation-checks-passed-not-qualified`
- `COHORT_DRAFT.json` `9a0c6922…3aa`: 3 Products, 0 companions pending, 6
  assets bound, 364 dispositions, on the native-only stand-in plan;
  `EXPECTED_ASSETS.json` `134baac6…ba78`: 7 assets, the cohort record pending
- `ASSETS.json`, `INSTALLS.json`, `REF_PLAN.json` (`D/scripts/s14-records.py`)
- the publication stand-in, in `D/rc7-cut-only.git` and `D/r10-repo.git`
  only: the line's selector `specification_methodology/v3.3.0`, an annotated
  tag at the native commit with the message the release tools'
  `ref_transaction.py` writes. `stdo adopt` resolves the line through it.

## Groups

- `method`, `close`, `manager-tests`, `manager-suite`: 137 frame tests and 27
  cohort-tool tests pass. Links resolve in 81 files. The payload's reference
  check is 0, and `proof.py` resolves 6,720 references with 0 unresolved. The
  largest read-first frame is 19,745 bytes and the largest adopt-alone frame
  43,897. A fresh Product's check is a predicate with 0 breaches. The manager
  tests pass (48, 7 and 8), and so does the whole suite on the freeze (437
  tests).
- `native`, `native-commands`, `manager`, `install-1`, `install-2`, `cases`,
  `bootstrap`, `recipe-python`, `recipe-python-manager`, `measures`, `tools`:
  as at the stopped cut. Sizes: the whole payload is 323,090 words in 80
  files, the standards 292,441 words in 67 files, the frames 8,903 words in
  15 files, as the release note's Size table states.
- `repairs`: after the cut, from the installed store only. All commands exit
  0 except the three meant refusals (a wrong digest, a member URI, a basis
  that fails verification). The installed reader reads all 67 standards
  members. Under `/usr/bin/python3` (3.9.6) the reader checks the basis and
  lists the same headings as under CPython 3.13. The installed manager's
  reference check of the payload is 0. The installed release equals the
  freeze's payload except for the store's `manifest.json`.
- `dispositions`: derived with nothing accepted; the rekey tool reads again
  what the recut changed (`rekey_proposals.py`).
- `index`, `pc-freeze`, `pc-commit-b`, `companions`, `catalog`: Purpose
  Context's indexes and the companions on commit B. Both indexes are current
  against the installed cut. Purpose Context's tests pass on the freeze and
  on commit B.
- `recipe` (install checks 1 and 2): New Project passes in homes 1 and 3. The
  final check there is a predicate with 0 breaches. The system-tools home 2
  stops at the first line Prerequisites runs, whose one stderr line names
  CPython 3.13 and where to get it. Home 2 stays empty.
- `agent-route` (install check 1, the agent route). Each change ends at a
  predicate with 0 breaches, by the command the check's message names. The
  hand edits per change: rename 2, move of the located frame basis 1, adding
  the cited page 2, moving it 1, the section added with the names record
  forgotten 1. The forgotten names record stops the check (exit 2), and the
  stop names `stdo record-names ... --write`.
- `moved` (install check 3): a Product on rc.7 moved by the release note's
  five steps alone. The check measures 38 breaches. Then come 28 recorded
  hand edits (`D/cases/moved_rc7_edits.py`: 12 from a message, 10 from the
  heading map, 5 from the page, 1 by the author's reading) and 1 more for
  the adoption record. After `record-names` the check is a predicate with 0
  breaches. `adopt` wrote the `urn:` schema identity, so no `$schema` edit
  was needed.
- `moved-rc10` (install check 4): a Product adopted on rc.10, moved by the
  same page alone. The check reports 2 breaches and stops for the missing
  names record. After 2 hand edits (1 from a message, 1 by the author's
  reading) and `record-names`, it is a predicate with 0 breaches. No method
  heading was renamed between rc.10 and this cut. A setup line cites the
  one that was removed, PRODUCT_DEFINITION, Known limits.
- `compare`: against rc.10, 59 members are equal and 39 differ.
- `final`: no `comments/codex` path in `D`, in the scratch folder or in the
  cut's tag tree.
- `aside/`: two first attempts, set aside unchanged.
  `cases-rc10-copy-tool` ran rc.10's case-copy writer, which reads New
  Project's second block of four; `s0` copies that writer. The rerun used
  the stopped cut's writer (the third block of five).
  `qualification-before-scope-record` ran the qualification tool before
  `PREPUBLICATION.md` existed. The tool refused it and wrote nothing.

## Repairs after the second stop

The commits `0fd043cc8` to `ea2443faf` repair what the second stop found,
each test first. A rehearsal built the wheel and payload from the head into
scratch twice and ran the four install checks from the installed pages.
Rehearsal 1 found one defect, fixed in `ea2443faf`. Rehearsal 2 found none.
The freeze differs from `ea2443faf` only in this directory.

The design for moving a located page:

- A locator field of the Product Definition cites the page it names. The
  fields are chosen by JSON path in `reference_binding._LOCATOR_FIELDS`:
  the declared surfaces and located pages, the frame bases' `uri` and
  `authority`, the bootstrap targets and additional authorities, the
  composition contracts, each local entry's `uri` and `authority`, and the
  bounded context's definition. `--cited` lists them, and the check judges
  them as it judges a link to a page.
- The names record tells a page not yet written from a page that moved. A
  declared page the record never listed stays "declared, not yet written",
  with no breach. A declared page the record lists and the disk no longer
  holds is "declared, and gone". Each field that names it is then a dead
  citation, and its message names `stdo retarget <old> <new page> --write`.
  The record's own line for the page names the same command.
- `stdo retarget` accepts a new place that exists on disk when the old page
  is gone and the definition declares or locates it. It binds the
  definition's surfaces again with the fields naming the new place, so the
  page is read where it now lies and its own relative links are rewritten. It
  rewrites the fields from their spans, relative to the definition's root, and
  drops the old page from the names record. A page that only other pages
  cite and that moved off every declared surface is still refused. The
  refusal says whether the new place does not exist or no declared surface
  reads it.

The choice for `$schema`: `stdo adopt` and cohort update write the identity
(`$id`) of the definition schema the target ships when that identity is a
`urn:`. They leave an identity as it is, and keep the locator rule only for a
target whose schema has no `urn:` identity. Grounds: PRODUCT_DEFINITION,
Required definition relations, says the definition names its schema by the
schema's identity, which the manager resolves in the basis. The adoption plan
shows `schema` in both `from` and `to`. In both rehearsals and in install
check 3 on this cut, the rc.7 Product's move by the five migration steps
alone reached a passing check with no edit of `$schema`.

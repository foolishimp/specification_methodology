# STDO 3.3.0-rc.11: the private cut, stopped at install check 1

Ticket T-009 began the private cut of 3.3.0-rc.11 from the freeze
`3272432be15efb805cf09b6725fd3fae7a294331` into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.11/`
(`D` below), with the scripts in `D/scripts/`. Each command is recorded here
by `run.py`, one `COMMANDS.json` per group. Scratch, `TMPDIR` and logs are
in `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.11-work/recut/`.

The cut stopped at install check 1. The agent route could not move a page
that the Product Definition locates. No candidate exists. Nothing is pushed,
tagged in a shared repository, published, assessed or qualified. The groups
of the earlier cut on the freeze `04e32fa1a` are kept unchanged in
`stopped-04e32fa1a/`.

## What exists

- native commit `438d82b62fb9ccfaca0555430217ab9464d2685c`, tree
  `e1e12df17f5d1eb697233c0955b4a014ffbfc9a9`, parent `b2e21ad0a`; annotated
  tag `specification_methodology/v3.3.0-rc.11`, object
  `e188da7a7a4878c2e1dc16c6cf7ecf1d5bb9ac75`, only in `D/repo.git`,
  `D/cut-only.git` and `D/rc7-cut-only.git`
- installed manifest SHA-256
  `ad4860d808c657b3a9cfe7921fa1c0c13d12bdceff214f5bcc4deeb52a5c2d42`; `D/store1`
  and `D/store2` verify valid against it
- manager `stdo 3.3.0rc11`: wheel
  `eb28dbef34965face9a191a7e7864ef9e5990ce5f6c86e1f90788728b6902cc5`
  (142,917 bytes), runtime
  `205a085a35e2730e939583dda43728ce6b929651ee2d63c654a64d2ab2980797`
  (3,081,625 bytes), constraints
  `2051b5374e86548a1e85d3cee1c58d43c1c223c7071551ea3e65fa068cd49255`
- commit B `9315525e4670265ee3524d63f533d93b2b8e7751`. It holds both indexes
  rebuilt on this cut and the companions' pages. STDO Skills' pin of the
  public manifest moves to `1ec701ab…170e`. Archives:
  `stdo-purpose-context-v3.3.0-rc.11.zip` `fa49facc…e389` (361,309 bytes)
  and `stdo-skills-v3.3.0-rc.11.zip` `0ce075ef…f836` (55,815 bytes), each
  built twice and byte-equal.
- `PREDECESSOR_DISPOSITIONS.json` `09bf9ad9…304c`: 364 claims (251
  conserved, 97 superseded, 16 intentionally removed). Each is proposed by
  the build. None is accepted.
- a publication stand-in in `D/rc7-cut-only.git` only: the line's selector
  `specification_methodology/v3.3.0`, an annotated tag (object `a602f2bb…`)
  at the native commit, with the message the release tools'
  `ref_transaction.py` writes. `stdo adopt` resolves the line through it.

## Groups

- `method`, `close`, `manager-tests`, `manager-suite`: 137 frame tests and 27
  cohort-tool tests pass. Links resolve in 81 files. The payload's reference
  check is 0, and `proof.py` resolves 6,720 references with 0 unresolved. The
  largest read-first frame is 19,745 bytes and the largest adopt-alone frame
  43,897. A fresh Product's check is a predicate with 0 breaches. The manager
  tests pass (47, 7 and 8), and so does the whole suite on the freeze (413
  tests).
- `native`, `native-commands`, `manager`, `install-1`, `install-2`, `cases`,
  `bootstrap`, `recipe-python`, `recipe-python-manager`, `measures`,
  `dispositions`, `tools`: as rc.10. Sizes: the whole payload is 322,782
  words in 80 files, the standards 292,258 words in 67 files, the frames
  8,903 words in 15 files.
- `repairs`: verify and the reader as rc.10. After the cut, from the
  installed store, the installed reader reads all 67 standards members. Under
  `/usr/bin/python3` (3.9.6) the reader checks the basis and lists the same
  headings as under CPython 3.13. The installed manager's reference check of
  the payload is 0, and the installed release equals the freeze's payload
  except for the store's `manifest.json`.
- `index`, `pc-freeze`, `pc-commit-b`, `companions`: Purpose Context's indexes
  and the companions on commit B.
- `moved` (install check 3): a Product on the private rc.7 basis was moved
  to this cut by the installed release note's "Moving an existing Product".
  The check measured 39 breaches. Then came 29 recorded hand edits
  (`D/cases/moved_rc7_edits.py`: 12 from the heading map, 6 from a message,
  6 from the page, 2 from a line's own heading, 2 by the author's reading, 1
  from the note's `$schema` paragraph) and 1 more for the adoption record.
  After `record-names` the check is a predicate with 0 breaches.
- `recipe` (install checks 1 and 2): New Project passes in homes 1 and 3, and
  the final check is a predicate with 0 breaches. The system-tools home stops
  at the manager block's `STDO_VERSION` guard, before any download.
- `agent-route` (install check 1, the agent route): the heading rename with
  its alias passes with 2 hand edits. A forgotten names record stops the check
  (exit 2), which names `stdo record-names ... --write`. The page move fails.
  `retarget-delimitation` records where that failure begins.
- `final`: no `comments/codex` path in `D`.

## Why the cut stopped

A page the Product Definition locates cannot be moved by the route the work
skill, `stdo retarget --help` and the check's message give:

- `agent-route/20-move-cited`: `--cited specification/REFERENCE_FRAME_BASIS.md`
  lists the page's 5 same-page links. It does not list the definition's
  locator at `stdo_default.json:58`.
- `agent-route/22-move-check-before-retarget`: the move is reported only
  through the names record (`stdo_default.names.json:25: dead-citation`),
  whose message names `stdo retarget ... <new page> --write` as the repair.
- `agent-route/23-move-retarget-dry-run`, `24-move-retarget`: retarget
  refuses with "the new place specification/frames/REFERENCE_FRAME_BASIS.md
  is no page a declared surface reads; move the text first, then retarget
  its citers". The text had already moved.
- `retarget-delimitation/11-cited-product-page`, `13-cited-product-terms`:
  `--cited` reports 0 citations of `specification/PRODUCT.md`, which the
  definition locates at lines 60 and 69.
- `retarget-delimitation/22-retarget-product-page`, `31-retarget-frame-basis`:
  the same refusal for `PRODUCT.md` moved into a subdirectory and for the
  frame basis renamed in its own directory.
  `41-retarget-requirements-page`, a rename inside the declared requirements
  directory, is accepted. Nothing cited that page, so it only drops the old
  name.

Home r1's Product is left as the failed move left it.

## Not done

Install check 4 (a Product adopted on rc.10), the cohort draft, the
qualification records, `s14` records, the comparison with rc.10 and the
catalog groups were not run. There is no `OPEN_FOR_OWNER.md` for this cut.

## Repairs after this stop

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
  refusal now says whether the new place does not exist or no declared
  surface reads it.

The choice for `$schema`: `stdo adopt` and cohort update write the identity
(`$id`) of the definition schema the target ships when that identity is a
`urn:`. They leave an identity as it is, and keep the locator rule only for a
target whose schema has no `urn:` identity. Grounds: PRODUCT_DEFINITION,
Required definition relations, says the definition names its schema by the
schema's identity, which the manager resolves in the basis. The adoption plan
shows `schema` in both `from` and `to`. Whether the five migration steps
then reach a definition the check passes without the release note's
`$schema` paragraph is for install checks 3 and 4 to show; not yet verified.

# STDO 3.3.0-rc.8: the private cut

Ticket T-009 cut candidate 3.3.0-rc.8 privately from the branch
`release-prep/stdo-3.3`, by rc.7's native procedure, into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.8/` (`D`
below). Its tag exists only in `D/repo.git` and `D/cut-only.git`. Nothing
is pushed, tagged in a shared repository, published, assessed or qualified.
The step scripts are `D/scripts/`; each command is recorded here by
`run.py`, one `COMMANDS.json` per group. `OPEN_FOR_OWNER.md` lists what
only the owner decides.

## Source

From `c9419bb55`, the T-009 repair source:

- `e80701514`: the rc.8 cohort selection; `releases/3.3.0-rc.8/`, rc.7's
  tools with the version set to rc.8.
- `3e218574e`, `069a6e4e3`: manager `3.3.0rc8`, plugin `3.3.0-rc.8`.
- `ed2f877d6`: the release note titled `# STDO 3.3.0-rc.8`, its Size
  table measured on this source (`measures/`).
- `28f8917c9`: the freeze (this directory's `run.py`).
- `df01430ca`: the records of the cut, manager, installs, cases and
  dispositions.
- `66e16550d`: `purpose_context/scripts/package_release.py` selects the
  indexes named by purpose, `stdo-sdlc-workflow` and
  `stdo-python-pure-refactor`, in place of rc.7's release-named ids.
- `a005c17e8`: commit B, Purpose Context's indexes and both companions'
  pages on this cut. Later commits change nothing under `purpose_context/`
  or `stdo_skills/`.

The freeze descends from the fetched `origin/main` `42ccfa230` (merged at
`1c73cbb60`); local `main` is not merged.

## Identities

- frozen source `28f8917c988f52c09c64792e94b934365494a269`; native source
  tree `f4ad1325e05f1b85f420f136847134013b0e3fc1`, 97 members; freeze
  inventory `method/NATIVE_READY_INVENTORY.json`, SHA-256
  `300c7866089987b8b5c2f158ba692ad5a37196fbc169aebcead516c2e8b0916b`
- native commit `69d75fe0e9548af4cd4f478c5dc96adca3f7360e`, tree
  `aabd39bba4e6d051946f67d33141966d479515b9`, parent `b2e21ad0a` (native
  3.1.0-rc.3); annotated tag `specification_methodology/v3.3.0-rc.8`, object
  `f63d563156a16bcb3b57268c9c47d5ac36a4898d`
- installed manifest SHA-256
  `af2dd8af3aaf8248205407369ba1166f525f0f7f2795b084ed3005c63eb82ac8`;
  `D/store1`, `D/store2` and the two recipe homes verify valid against it
- manager `stdo 3.3.0rc8`: wheel
  `7635cca0e55154b2cf1372db05d3070d7847220fe6c8f69ca9df8f111f3c73cf`
  (94,441 bytes), runtime
  `d91764ddac6ec8eaa43bbea5441172d79cc9b9b0e39bc782e98f77de71494139`
  (3,033,191 bytes), constraints
  `2051b5374e86548a1e85d3cee1c58d43c1c223c7071551ea3e65fa068cd49255`,
  byte-equal to 3.1.0's
- commit B `a005c17e810676913741fcdce38ed40f628d27a3`; archives
  `stdo-purpose-context-v3.3.0-rc.8.zip`
  `c3e4b50031938614cc2e2e79c0cb7511d2cb14f29511d3fc059a120844f83532`
  (351,518 bytes) and `stdo-skills-v3.3.0-rc.8.zip`
  `cfd086dec96b0b5ef9fe76394c16c18561679e0683154d28e9d934a0f0fab2ab`
  (55,827 bytes); Purpose Context source manifest `aad6fbb8…d168`,
  distribution manifest `61763388…5ca7`
- indexes, unassessed, `covered: false`: `stdo-sdlc-workflow` (40 rules,
  index `eec07a18b3951c4f6a265ef29320d41f96a7f903e66d1f6014ffd78232176cab`)
  and `stdo-python-pure-refactor` (113 rules, index
  `255f5f1cd6566ad01e39e4d67fbb2e15b90efe30f05d9ffa3f57680dea1ee48b`), each
  bound to `stdo://releases/v3.3.0-rc.8/` and the manifest above
- `PREDECESSOR_DISPOSITIONS.json`, SHA-256
  `f0a1b9368f9576ec919dc3895e9cb1e26589b39592e40bad6a900435aee99b56`, kind
  `stdo.successor-dispositions/2`: 286 claims (87 superseded, 183 conserved,
  16 intentionally removed) and 438 conserved by rule, each proposed by the
  build and awaiting the owner's acceptance
- `PREPUBLICATION_QUALIFICATION.json` (`write_qualification.py`): status
  `identity-and-operation-checks-passed-not-qualified`, 143 commands of 12
  groups (137 passed, 4 refused as intended, 2 known differences), an empty
  `qualified_files`; `PREPUBLICATION.md` states its scope
- `ASSETS.json`, `INSTALLS.json`, `REF_PLAN.json` (`D/scripts/s14-records.py`);
  `EXPECTED_ASSETS.json` (`expected_assets.py draft`: 6 bound, the cohort
  record pending). No `COHORT_DRAFT.json`: see `cohort` below.

## Groups

rc.7's groups ran again with its command names, except as stated.

- `method` (6): 132 frame tests (rc.7 127); link check over 80 files and
  6,578 relative links; the package check's 7 advisory signals, Getting
  Started's at line 882.
- `close` (5), new: the source close checks on the final source.
- `manager-tests` (7): 47, 7 and 8 tests pass. `manager-suite`, outside the
  qualification record as at rc.7: 287 tests, the same 2 failures, which
  need v2.4.3-rc.3 in the default store.
- `native-commands` (16): rc.7's 14 and two counts of `comments/codex`
  paths in the cut and its export, both 0.
- `manager` (10); `install-2` (9). The manager's source export, a `git
  archive` of `specification_methodology/v2` as at rc.7, swept one
  `comments/codex` directory into `D/manager-build/source`, as rc.7's did;
  the wheel build reads only the manager package. `cleanup/` counts it,
  removes it unread, and counts 0 in the export and in `D` after.
- `install-1` (15): rc.7's 12, of which `frame-tests-installed` now exits 1
  (2 errors: the two SectionPins tests, new since rc.7, edit a copy of
  `--root`, and a copy of the read-only install is read-only); then a
  byte-equal writable copy, on which all 132 pass. A test defect, not a
  payload one.
- `cases` (6); `repairs` (15): as rc.7.
- `bootstrap` (35): rc.7's `new-*` and `older-*`; `adopt-*` now measures the
  re-pinned Product before bootstrap (36 breaches, exit 0), records its
  adoption, and judges it (the same 36, exit 1, refused as intended).
- `measures` (10): rc.7's 9 and the count of `comments/codex` paths in the
  predecessor export, 0.
- `dispositions` (9): T-009's keyed derivation in place of rc.7's
  `derive_dispositions.py`: the proof record of the cut, the claim list,
  keys and conserved-by-rule sets equal to the freeze's (the conserved
  records differ only in the path of each tree's proof record),
  `rekey_proposals.py`, the derivation, and the refusal without one
  judgment, which writes nothing.
- `tools` (7): 26, 4, 5, 3, 3 and 4 tests pass;
  `expected-assets-draft`.
- `cohort` (2): `cohort-draft` refuses: the cohort tool, carried from rc.7,
  reads only `stdo.successor-dispositions/1`, and T-009's derivation writes
  /2, which no release tool reads. A diagnostic draft on a scratch copy of
  the disposition record with only the kind rewritten passes (3 Products, 6
  assets bound, 286 dispositions); its output was not kept.
- `catalog` (6): the catalog at its default budget refuses on rc.7's commit
  B and on this one; the responses are 61,836 and 70,069 bytes.
- `recipe-python` (3): the recipe's `python3` was Homebrew's 3.13.7;
  `/usr/bin/python3` is 3.9.6 and refuses `zip(..., strict=True)`.
- `compare` (2): against rc.7, 25 of the 97 manifest members are equal and
  72 differ, the same 72 as a byte comparison of the exported trees.
- `index` (19), `pc-freeze` (9), `pc-commit-b` (9): Purpose Context.
- `recipe` (15): Getting Started's New Project recipe on two clean homes.
- `companions/runs` (18), `companions/runs-swept` (16): the archives.

## Purpose Context

`index/`: `build_indexes.py --check`, then each index built twice in
scratch and once into the Product with its rc.7 predecessor
(`--predecessor-index`), the builds byte-equal. `install_catalog_entries.py`
merges the two `CATALOG-ENTRY.json` into `CATALOG.json` and records the
release binding in `PUBLIC_MANIFEST.json`; no Product tool installs catalog
entries. `rebuild_sdlc_index.py` regenerates the public manifest, before
and after the page edits (`D/scripts/p5-pages.py`), and STDO Skills'
dependency pin moves to `aad6fbb8…d168`. No assessment or verdict is
written; each page keeps rc.7's unassessed and `covered: false`
statements.

`pc-commit-b/` on commit B: 29, 9, 9, 9 and 13 tests pass;
`rebuild_sdlc_index.py --check` and `build_indexes.py --check` report
current; the catalog passes with `--response-bytes 1048576` (at the
default it refused for budget, `pc-freeze/catalog`, as it does on rc.7's
commit B, `catalog/`). `rc7-check`, rc.7's
`rebuild_release_indexes.py --check` for the rc.7 indexes, exits 1 with
only `PUBLIC_MANIFEST.json` stale: the manifest now lists the rc.8 indexes.
The rc.7 index directories are unchanged.

## Companions

`companions/runs/`: commit B exported by `git archive` with
`':(exclude,glob)**/comments/codex/**'`, packaged by each Product's own
script and archived by `companion_archive.py`, twice; the two runs'
archives are byte-equal, hold no `comments/codex` path, and are copied to
`D/assets/`. `companions/runs-swept/`: the first runs, whose export lacked
the exclusion and swept one `comments/codex` directory into the scratch
source (counted, not read); those exports are deleted, and their archives
equal the later runs'.

## New Project recipe

`D/recipe/make_recipe.py` writes Getting Started's New Project recipe of the
installed cut as `D/recipe/r/recipe.sh`, with five named substitutions
(`D/recipe/r/SUBSTITUTIONS.json`) for a cut that is not published: no
release record, no cohort asset, assets copied from `D/assets/` and checked
against their digests, and `D/cut-only.git` as the repository.
`STDO_VERSION` is read from the installed note's title. `D/recipe/fill.py`
fills the template placeholders. Each home (`D/env/recipe-1.json`,
`recipe-2.json`, run with `env -i`) installs and verifies the cut, extracts
both archives, copies the templates, and runs `sync`, `status --verify`,
`bootstrap --dry-run` and `bootstrap`; `check-references` is a predicate
with the adoption recorded, 0 breaches, exit 0.

## Not done

- Mechanical delivery proofs on the new indexes (rc.7's proofs (a) and
  (b)), and `test_successor_boundaries.py` against the rc.8 entries: its
  cases are tied to release-named targets.
- STDO Skills' host-binding install (`manage_skills`) and the payload
  promises check.
- `stdo_skills/specification/PRODUCT.md` still names 3.3.0-rc.7; no
  PRODUCT.md is edited by this build.
- The cohort draft, refused on the disposition kind.
- The assessor handoff, any assessment and any network command.

## Steps left to publication

rc.7's `README.md`, Steps left to publication, applies with `T` =
`releases/3.3.0-rc.8/tools`, `M` = `af2dd8af…2ac8`, `N` = `69d75fe0…360e`,
the tag object `f63d5631…898d`, and commit B `a005c17e8` done. Before step
5, the owner decides whether the cohort tool or the disposition record
changes (`OPEN_FOR_OWNER.md`).

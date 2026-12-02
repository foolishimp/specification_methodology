# STDO 3.3.0-rc.9: the private cut

Ticket T-009 cut candidate 3.3.0-rc.9 privately from the branch
`release-prep/stdo-3.3`, by rc.8's native procedure, into
`/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.9/` (`D`
below). Its tag exists only in `D/repo.git` and `D/cut-only.git`. Nothing
is pushed, tagged in a shared repository, published, assessed or qualified.
The step scripts are `D/scripts/`; each command is recorded here by
`run.py`, one `COMMANDS.json` per group. `OPEN_FOR_OWNER.md` lists what
only the owner decides.

## Source

From `3d5c5b35e`, the T-009 next-cut repair source (cold review findings F1
to F11 of 3.3.0-rc.8, and the rulings that followed it):

- `cdc219822`: SPEC_METHOD, Reference binding asks an alias of a cited
  heading that is renamed, where it asked one of every renamed heading;
  frames regenerated. PRODUCT_DEFINITION, Reference check already speaks of
  citers and is unchanged.
- `6154f475f`: STDO Skills' Product definition names the release target's
  cut by its contract, where it named 3.3.0-rc.7 (the two sentences only).
- `7b29a7216`: the rc.9 cohort selection; `releases/3.3.0-rc.9/`, rc.8's
  tools with the version set to rc.9.
- `8c44f96ed`, `be9af0e76`: manager `3.3.0rc9`, plugin `3.3.0-rc.9`.
- `100523817`: the release note titled `# STDO 3.3.0-rc.9`, its Size table
  measured on this source (`measures/`), the alias sentence scoped as in
  SPEC_METHOD, the dead-id report and `stdo status --verify`'s summary
  stated among the changes to the manager.
- `64b1947c1`: the freeze (this directory's `run.py`, `rekey_proposals.py`
  and `install_catalog_entries.py`).
- `3d0ab65cd`: the records of the close, cut, manager, installs, cases,
  bootstrap, measures, repairs, tools and dispositions.
- `d57d732c8`: commit B, Purpose Context's indexes and both companions'
  pages on this cut, and STDO Skills' pin of the regenerated public
  manifest. Later commits change nothing under `purpose_context/` or
  `stdo_skills/`.

The freeze descends from the fetched `origin/main` `42ccfa230` (merged at
`1c73cbb60`); local `main` is not merged.

## Identities

- frozen source `64b1947c14d520287d7f9f86705c0083bdb4fdfa`; native source
  tree `1268df7577c83cf97bc840eb527e8b7140908c9a`, 97 members; freeze
  inventory `method/NATIVE_READY_INVENTORY.json`, SHA-256
  `3ecf17c8ff7db0d776d6234de5fb2107e02df79e51df6181b58ca38b2a457883`
- native commit `c31cfbef8a88acb5637692721ba077362e35d32d`, tree
  `e997f4cc9311b8f0b12dc8718e08556eee897128`, parent `b2e21ad0a` (native
  3.1.0-rc.3); annotated tag `specification_methodology/v3.3.0-rc.9`, object
  `11ffc4baeff17607a6b4ad67c9a3979bab5e361c`
- installed manifest SHA-256
  `fd9c01e23c8181c840c84604b85c246204487e6fb7160d4fbb6ae969e897e535`;
  `D/store1`, `D/store2` and the recipe homes 1 and 3 verify valid against
  it
- manager `stdo 3.3.0rc9`: wheel
  `6fb2157d817c5f14d10efd9d00907de8a09e6ac121250ed3dcda6aa55ecf4755`
  (101,082 bytes), runtime
  `71d928ce173d27b534d5cd669ffa17fd73de5049573967d80491b3dc031b703d`
  (3,039,838 bytes), constraints
  `2051b5374e86548a1e85d3cee1c58d43c1c223c7071551ea3e65fa068cd49255`,
  byte-equal to 3.1.0's and rc.8's
- commit B `d57d732c83b0bbe767911f27bc352801a849904d`; archives
  `stdo-purpose-context-v3.3.0-rc.9.zip`
  `7c9ab33eb183d5dd861ecafe275635ccdeeb4d37f5f48d3c939bae483d9341ae`
  (352,899 bytes) and `stdo-skills-v3.3.0-rc.9.zip`
  `b4ff38b09600a1bfffc58a02230042aad9cabf00d52b54cd3a6ca411bdb1e886`
  (55,820 bytes); Purpose Context source public manifest `91937c40…cb3d`,
  distribution manifest `b1b6a277…03c7`
- indexes, unassessed, `covered: false`: `stdo-sdlc-workflow` (40 rules,
  index `78ddfd625a9d12b636921426f52068c7a94a90e1803c027dbc8f1e9874ed6354`)
  and `stdo-python-pure-refactor` (113 rules, index
  `692d2b2440bcfc9eca9f4fe3f5f4872ebbb33671533dec2ace8397e3d765a822`), each
  bound to `stdo://releases/v3.3.0-rc.9/` and the manifest above
- `PREDECESSOR_DISPOSITIONS.json`, SHA-256
  `9e5af6572c6271fdef4d910470d455be0540e0fd906ece720570501683f6bf44`, kind
  `stdo.successor-dispositions/2`: 300 claims (93 superseded, 191 conserved,
  16 intentionally removed) and 430 conserved by rule, each proposed by the
  build and awaiting the owner's acceptance
- `PREPUBLICATION_QUALIFICATION.json` (`write_qualification.py`): status
  `identity-and-operation-checks-passed-not-qualified`, 151 commands of 13
  groups (144 passed, 4 refused as intended, 3 known differences, one of
  them the system-Python recipe finding), an empty `qualified_files`;
  `PREPUBLICATION.md` states its scope
- `QUALIFICATION_RECORD.json` (`qualification_record.py`, no decision):
  `identity-and-operation-checks-passed-not-qualified`, SHA-256
  `bb6135313cd2d7226e5db36a7d4a501fc1cd2cbba6c8e8ef028c79e39effe123`; the
  record `prepare` reads, which `prepare` refuses without a decision
- `COHORT_DRAFT.json` (`cohort_record.py draft`), SHA-256
  `08db577a3e7b5a1e4e201e2445c6e5a0a55738a83d640f24a35faab9a8a0f45c`: 3
  Products, 0 companions pending, 6 assets bound, 300 dispositions, on the
  native-only stand-in plan
- `ASSETS.json`, `INSTALLS.json`, `REF_PLAN.json` (`D/scripts/s14-records.py`);
  `EXPECTED_ASSETS.json` (`expected_assets.py draft`: 7 assets, the cohort
  record pending)

## Groups

rc.8's groups ran again with its command names, except as stated.

- `method` (6): 134 frame tests (rc.8 132); 27 cohort-tool tests (rc.8 26);
  link check over 80 files and 6,558 relative links; the package check's 7
  advisory signals, Getting Started's at line 916.
- `close` (5): the source close checks on the freeze, as at rc.8; `proof.py`
  resolves 6,626 references (rc.8 6,613).
- `manager-tests` (7): 47, 7 and 8 tests pass. `manager-suite`, outside the
  qualification record as at rc.8: 306 tests (rc.8 287), the same 2
  failures, which need v2.4.3-rc.3 in the default store.
- `native-commands` (16): as rc.8, both `comments/codex` counts 0.
- `manager` (11): rc.8's 10 and a count of `comments/codex` paths in the
  manager's source export, 0, before the build reads it. The export now
  excludes every such directory (`':(exclude,glob)**/comments/codex/**'`),
  so no `cleanup/` group is needed. `install-2` (9).
- `install-1` (12): the 12 commands rc.8 ran before its writable copy,
  all passing: `frame-tests-installed` runs its 134 tests on the read-only
  install (861d7a316 copies a read-only tree writable), so rc.8's three
  writable-copy commands are not run.
- `cases` (7): rc.8's 6 and `make-copy-scripts`: the three copy scripts are
  written from the installed guide's template-copy block (`python3.13`, no
  `strict`, `STDO_PRODUCT_DIR`), where rc.8 carried rc.7's.
  `status --verify` prints a 1,475-byte summary (rc.8 12,722 bytes).
- `repairs` (15): as rc.8.
- `bootstrap` (35): as rc.8. The re-pin of `adopt-*` writes the `$schema`
  of this cut's definition template, `urn:stdo:schema:product-definition:3`
  (`D/cases/repin.py` reads it from the template). The judged check still
  counts 36: the `$schema` breach is gone, and this cut's checker reports
  the definition's `agent_bootstrap.entrypoint`, `#/constitution/entrypoints/0`,
  a JSON Pointer by list index that the 3.1.0-rc.3 definition template
  writes (`4f24292c5`).
- `measures` (10): as rc.8; the predecessor export excludes every
  `comments/codex` directory. Its count, 0, is the group's last command, as
  at rc.8, after the word counts read the export.
- `dispositions` (9): as rc.8, with this cut's selection; the claim keys
  and conserved-by-rule set on the cut equal the freeze's.
- `tools` (7): 27, 4, 5, 3, 3 and 4 tests pass; `expected-assets-draft`.
- `cohort` (1): `cohort-draft` passes (rc.8 refused on the disposition
  kind).
- `qualification` (4), new: commit B fetched into `D/repo.git`, and
  `qualification_record.py` without a decision. The expected remote main
  is the last fetched `origin/main`, `42ccfa230`, not read fresh.
- `catalog` (6): the catalog at its default budget refuses on rc.8's commit
  B and on this one; at the 131,072 bytes the skill now states
  (`749259850`), both pass with 70,069-byte responses.
- `recipe-python` (4): the system Python is 3.9.6 and lacks
  `zip(..., strict=True)`; the guide's template-copy and basis blocks run
  under it. `recipe-python-manager` (4), new and outside the check record:
  the manager runtime's offline install refuses under it. It ran after
  both records bound `PREPUBLICATION.md` by digest, so that file's "The
  manager recipe was not tried under it" stays as bound; this group
  supersedes it.
- `compare` (2): against rc.8, 56 of the 97 manifest members are equal and
  41 differ, the same 41 as a byte comparison of the exported trees.
- `index` (23), `pc-freeze` (10), `pc-commit-b` (9): Purpose Context.
- `recipe` (20): Getting Started's New Project recipe on three clean homes.
- `companions/runs` (17): the archives.
- `final` (1): no `comments/codex` path in `D`.

## Purpose Context

`index/`: `build_indexes.py --check` on the installed cut (both indexes
current, none marked for review), then each index built twice in scratch
and once into the Product with its rc.7 predecessor
(`--predecessor-index`), as rc.8 did; the builds are byte-equal. The two
purpose-named directories held rc.8's build, which commit `a005c17e8`
keeps; `05a` checks that they bind rc.8's cut and are unchanged, and `05b`
removes them before the build, which writes only into a new directory.
The release-named index directories and their catalog entries are
unchanged. Against rc.8's build every rule's text and fields other than
its source references are equal; against rc.7's entries the source delta
still shows new text for W39 and U09 and a new precedence for S01, and 29
of python-pure-refactor's 113 rules do not change (rc.8 31).
`install_catalog_entries.py` merges the two `CATALOG-ENTRY.json` into
`CATALOG.json` and records the release binding in `PUBLIC_MANIFEST.json`;
`rebuild_sdlc_index.py` regenerates the public manifest before and after
the page edits (`D/scripts/p5-pages.py`: 3.3.0-rc.8 and its manifest digest
become 3.3.0-rc.9 and this cut's), and STDO Skills' dependency pin moves
from `aad6fbb8…d168` (rc.8's commit B; the next-cut repair had since
changed the manifest without moving the pin) to `91937c40…cb3d`. No
assessment or verdict is written; each page keeps its unassessed and
`covered: false` statements.

`pc-freeze/` on the freeze, `pc-commit-b/` on commit B: 30, 9, 9, 11 and 13
tests pass; `rebuild_sdlc_index.py --check` reports current;
`build_indexes.py --check` reports both indexes current on the development
source at the freeze and on the installed cut at commit B, none marked for
review; the catalog passes at `--response-bytes 131072`. `rc7-check`,
rc.7's `rebuild_release_indexes.py --check`, exits 1 with only
`PUBLIC_MANIFEST.json` stale, as at rc.8. In `pc-freeze/` the first
development check was refused for want of the development URI and
predecessor arguments; it was rerun with them.

## Companions

`companions/runs/`: commit B exported by `git archive` with
`':(exclude,glob)**/comments/codex/**'`, counted 0 before packaging,
packaged by each Product's own script and archived by
`companion_archive.py`, twice; the two runs' distributions and archives are
byte-equal, hold no `comments/codex` path, and are copied to `D/assets/`.

## New Project recipe

`D/recipe/make_recipe.py` writes Getting Started's New Project recipe of the
installed cut as `D/recipe/r/recipe.sh`, with rc.8's five named
substitutions (`D/recipe/r/SUBSTITUTIONS.json`) for a cut that is not
published. The guide's New Project now has four blocks; the recipe sets
the reader's two inputs, `STDO_VERSION` (from the installed note's title)
and `STDO_PRODUCT_DIR` (`$HOME/product`), and runs the four blocks as
written. `D/recipe/fill.py` fills the remaining placeholders with the
manager environment's interpreter and checks the basis the guide's own
step bound, where rc.8's bound it. Each home runs with `env -i`:

- home 1, `/opt/homebrew/bin` first on `PATH` (`D/env/recipe-1.json`):
  passes; `check-references` is a predicate with the adoption recorded, 0
  breaches in 8 files, exit 0; the agent files equal the templates.
- home 2, `PATH=/usr/bin:/bin`, the tools of a stock Mac: stops at
  `recipe.sh` line 28, `python3.13 -m zipfile -e <runtime archive>`,
  `python3.13: command not found`, exit 127. In the published recipe the
  first `python3.13` is the release-record check, which the private cut
  replaces. The pages name CPython 3.13 and say the recipe runs every
  Python step with `python3.13`; no page says how to obtain it. The release
  note's "each step also runs on the system Python" holds for the
  template-copy and basis blocks (`recipe-python/`), not for the manager
  recipe: under `/usr/bin/python3` (3.9.6), offline, the runtime's
  install by hash refuses, "No matching distribution found for
  rpds-py==2026.9.1" (`recipe-python-manager/`, a diagnostic outside the
  check record's groups). The manager needs CPython 3.13.
- home 3, the tools of home 2 and only `python3.13` (a link to CPython
  3.13): passes as home 1 does. Supplying `python3.13` on `PATH` is enough.

## Not done

- Mechanical delivery proofs on the new indexes (rc.7's proofs (a) and
  (b)), and `test_successor_boundaries.py` against this cut's entries: its
  cases are tied to release-named targets.
- STDO Skills' host-binding install (`manage_skills`) and the payload
  promises check.
- A machine other than this Mac; a clean home is not a clean machine.
- `ref_transaction.py prepare`, which reads `git ls-remote origin`; the
  cohort record's final mode; the assessor handoff, any assessment and any
  network command.

## Steps left to publication

rc.7's `README.md`, Steps left to publication, applies with `T` =
`releases/3.3.0-rc.9/tools`, `M` = `fd9c01e2…e535`, `N` = `c31cfbef…d32d`,
the tag object `11ffc4ba…361c`, and commit B `d57d732c8` done. Step 2's
`qualification_record.py` ran without a decision (`QUALIFICATION_RECORD.json`);
with the owner's decision and a freshly read remote main it is run again
into a new file.

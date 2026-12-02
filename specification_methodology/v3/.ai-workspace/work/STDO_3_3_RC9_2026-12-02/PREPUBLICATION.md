# 3.3.0-rc.9 prepublication scope

This file records what the build checked on the private cut 3.3.0-rc.9
before any publication decision. The cut is native commit
`c31cfbef8a88acb5637692721ba077362e35d32d`, tag object
`11ffc4baeff17607a6b4ad67c9a3979bab5e361c`, built from the frozen source
`64b1947c14d520287d7f9f86705c0083bdb4fdfa`. Its status is
`identity-and-operation-checks-passed-not-qualified`: the checks below ran and
passed, refused as intended, or stand as the named findings, and they qualify
no claim on their own. An independent review of this exact cut and the
Product owner's acceptance of the disposition record have not happened.

| Obligation | Observed evidence and limit |
|---|---|
| Source freeze and package | `method/`: the inventory of 97 files froze; the package check is valid with no failures and 7 advisory signals (the one in Getting Started at line 916); 134 frame tests, the frame check over 15 declarations and the link check over 80 files and 6,558 relative links pass; the 27 cohort-tool tests pass. |
| Source close checks | `close/`: `check-references` on the payload is a measure with 0 breaches in 79 files, exit 0; `generate --check` exits 0; no frame is over a limit, the largest read-first set 19,990 bytes (limit 20,000) and adopt-alone 43,934 (limit 44,000), both ticket-build; `proof.py` resolves 6,626 references with 0 unresolved; a new project made by Getting Started's setup from the shipped templates is a predicate with 0 breaches and 0 broken links. |
| Manager tests | `manager-tests/`: in a replaced environment with the predecessor runtime's third-party wheels, `test_toolchain` (47 tests), `test_repository_dogfood` (7) and `test_v3_package` (8) pass on the frozen manager source. The whole manager suite, outside this record's checks, is in `manager-suite/`: 306 tests, the 2 failures of rc.6 to rc.8 (`test_calculus_basis_is_exact_jcs_acyclic_and_cross_carrier`, `test_basis_requires_exact_jcs_uris_digests_and_manifest_membership`), which need release v2.4.3-rc.3 installed in the default store under `HOME`, which this build does not touch. |
| Native cut | `native-commands/` and `native/`: the annotated cut is built in an isolated clone, its parent is the predecessor `b2e21ad0a`, and the tag exists only in clones under the rc.9 output directory. The frame check and link check pass on the tree exported from the cut-only repository, which holds no `comments/codex` path. |
| Manager | `manager/`: the manager's source export excludes every `comments/codex` directory and holds none (counted before the build); the wheel is built offline from committed source with committed build wheels, its 14 package files equal the committed source, and the runtime carries 21 wheels with the 20 third-party wheels of 3.1.0; the constraints equal those of 3.1.0. The four assets are copied into the asset directory by recorded commands. |
| Private installs | `install-1/`, `install-2/`, `INSTALLS.json`: two stores in replaced environments; both install and verify the same manifest, `fd9c01e2…e535`. Store 2 pins it from the manifest asset. The frame check, the link check and all 134 frame tests pass on the installed tree of store 1, which is read-only. |
| New Project walk | `cases/`: the case copy scripts are written from the installed guide's template-copy block (`make_copy.py`); the copy, run with the installed manager, gives owner-writable copies (mode 0644) with the template bytes. The compact basis reader returns `"status": "checked"` in 779 bytes, where `stdo status --verify` now prints a 1,475-byte summary; a wrong manifest digest is refused. |
| New Project recipe | `recipe/`, `INSTALLS.json`: Getting Started's New Project recipe of the installed cut, run on three clean homes made with `env -i`, with five named substitutions for an unpublished cut (`D/recipe/r/SUBSTITUTIONS.json`): assets copied from the asset directory and checked against their digests in place of the release download and its record, no cohort record, and the cut-only repository. The reader's two inputs, `STDO_VERSION` and `STDO_PRODUCT_DIR`, are set before the blocks; the four blocks run as written. Home 1 (`/opt/homebrew/bin` first on `PATH`) and home 3 (`PATH` of the system's tools plus only `python3.13`) install the manager offline, install and verify the cut, extract both companion archives, copy the templates, bind the basis by the guide's step, then `sync`, `status --verify`, `bootstrap --dry-run` and `bootstrap` pass; `check-references` is a predicate with the adoption recorded, 0 breaches in 8 files, exit 0, and the agent files equal the templates. Home 2 (`PATH=/usr/bin:/bin`, the tools of a stock Mac) stops at its first `python3.13`, exit 127: the pages name CPython 3.13 and give no step that provides it. A clean home is not a clean machine. |
| System Python | `recipe-python/`: `/usr/bin/python3` is 3.9.6 and lacks `zip(..., strict=True)`; the guide's template-copy and basis blocks, with `python3.13` replaced by `/usr/bin/python3`, run under it and give the template bytes and the bound basis. The manager recipe was not tried under it: its runtime holds CPython 3.13 wheels. |
| Agent bootstrap | `bootstrap/`, with the installed manager. `new-*`: `stdo bootstrap` reports `created` for `AGENTS.md` and `CLAUDE.md`, each equal to the installed template. `older-*`: in a third store holding the predecessor 3.1.0-rc.3, installed from the isolated clone and verified against `2b3a7391…6c7a9a`, a Product pinned to 3.1.0-rc.3 is left `unchanged`, digests and modification times kept. `adopt-*`: the same Product re-pinned to this cut, with the `$schema` this cut's definition template writes (`urn:stdo:schema:product-definition:3`), is measured by `check-references` (36 breaches, exit 0); `stdo bootstrap` leaves the owner paragraph and makes the block equal this cut's template; after it records its adoption without repairing its pages, the check is a predicate and refuses with the same 36 breaches (exit 1): 33 in the frame basis copied from the 3.1.0-rc.3 template and 1 for the definition's `agent_bootstrap.entrypoint`, `#/constitution/entrypoints/0`, a JSON Pointer by list index that the 3.1.0-rc.3 definition template writes and this cut's checker reports, both of which a real adopter carries; and 2 in the fixture's `PRODUCT.md` text. |
| Successor dispositions | `PREDECESSOR_DISPOSITIONS.json`: 300 claims derived by the keyed derivation of T-009 against `b2e21ad0a` (93 superseded, 191 conserved, 16 intentionally removed) and 430 claims conserved by rule, each with evidence by path and digest. The judgments are T-009's next-cut repair proposals (`closeup/PROPOSALS.json`) rekeyed on this cut's tree; 57 statements were read again and 14 restated where this cut's text or facts differ (`dispositions/RESTATED.json`). Each disposition is proposed by the build and awaits Product-owner acceptance; none is accepted. A derivation with one judgment missing is refused and writes nothing. |
| Measures | `measures/`: Markdown words of the release, 456,324 in 77 files before and 311,099 in 79 after; standards 438,528 and 288,254; frames 173,168 in 13 and 8,871 in 15. The release note's Size table states the same figures. |

Not qualified by this record:

- frame qualification under EVALUATION, Frame qualification: every
  declaration stands "not qualified in this form" in the frame index;
- any context index: the Purpose Context indexes of this cut are built on the
  installed cut and frozen in commit B, unassessed, and this record does not
  check them;
- any platform other than macOS arm64 with CPython 3.13, and the New Project
  recipe on a machine without `python3.13`;
- network publication, the atomic ref transaction and public readback: none
  ran;
- the successor dispositions: no Product-owner acceptance is recorded;
- independent review of this exact cut;
- the companion archives of Purpose Context and STDO Skills: packaged from
  commit B; this record does not check them, and the final mode of the cohort
  tool binds them by digest;
- whole-method qualification, human exact-cut acceptance and consumer
  adoption.

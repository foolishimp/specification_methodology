# 3.3.0-rc.8 prepublication scope

This file records what the build checked on the private cut 3.3.0-rc.8
before any publication decision. The cut is native commit
`69d75fe0e9548af4cd4f478c5dc96adca3f7360e`, tag object
`f63d563156a16bcb3b57268c9c47d5ac36a4898d`, built from the frozen source
`28f8917c988f52c09c64792e94b934365494a269`. Its status is
`identity-and-operation-checks-passed-not-qualified`: the checks below ran and
passed or refused as intended, and they qualify no claim on their own. An
independent review of this exact cut and the Product owner's acceptance of the
disposition record have not happened.

| Obligation | Observed evidence and limit |
|---|---|
| Source freeze and package | `method/`: the inventory of 97 files froze; the package check is valid with no failures and 7 advisory signals (the one in Getting Started at line 882); 132 frame tests, the frame check over 15 declarations and the link check over 80 files and 6,578 relative links pass; the 26 cohort-tool tests pass. |
| Source close checks | `close/`: `check-references` on the payload is a measure with 0 breaches in 79 files, exit 0; `generate --check` exits 0; no frame is over a limit, the largest read-first set 19,990 words (limit 20,000) and adopt-alone 43,934 (limit 44,000), both ticket-build; `proof.py` resolves 6,613 references with 0 unresolved; a new project made by Getting Started's setup from the shipped templates is a predicate with 0 breaches and 0 broken links. |
| Manager tests | `manager-tests/`: in a replaced environment with the predecessor runtime's third-party wheels, `test_toolchain` (47 tests), `test_repository_dogfood` (7) and `test_v3_package` (8) pass on the frozen manager source. The whole manager suite, outside this record's checks, is in `manager-suite/`: 287 tests, the 2 failures of rc.6 and rc.7, which need release v2.4.3-rc.3 installed in the default store under `HOME`, which this build does not touch. |
| Native cut | `native-commands/` and `native/`: the annotated cut is built in an isolated clone, its parent is the predecessor `b2e21ad0a`, and the tag exists only in clones under the rc.8 output directory. The frame check and link check pass on the tree exported from the cut-only repository, which holds no `comments/codex` path. |
| Manager | `manager/`: the wheel is built offline from committed source with committed build wheels, its 14 package files equal the committed source, and the runtime carries 21 wheels with the 20 third-party wheels of 3.1.0; the constraints equal those of 3.1.0. The four assets are copied into the asset directory by recorded commands. |
| Private installs | `install-1/`, `install-2/`, `INSTALLS.json`: two stores in replaced environments; both install and verify the same manifest, `af2dd8af…eb82ac8`. Store 2 pins it from the manifest asset. The frame check and link check pass on the installed tree of store 1. Of the 132 frame tests on that tree, 2 error: the two SectionPins tests edit a copy of `--root`, and a copy of the read-only install is read-only. All 132 pass on a writable copy whose bytes equal the install (`frame-tests-writable-copy`). |
| New Project walk | `cases/`: the Getting Started template copy, run with the installed manager, gives owner-writable copies (mode 0644) with the template bytes. The compact basis reader returns `"status": "checked"` in 779 bytes, where `stdo status --verify` prints 12,722 bytes; a wrong manifest digest is refused. |
| New Project recipe | `recipe/`, `INSTALLS.json`: Getting Started's New Project recipe of the installed cut, run on two clean homes made with `env -i`, with five named substitutions for an unpublished cut (`D/recipe/r/SUBSTITUTIONS.json`): assets copied from the asset directory and checked against their digests in place of the release download and its record, no cohort record, and the cut-only repository. Each home installs the manager offline, installs and verifies the cut, extracts both companion archives, copies and fills the templates, then `sync`, `status --verify`, `bootstrap --dry-run` and `bootstrap` pass; `check-references` is a predicate with the adoption recorded, 0 breaches in 8 files, exit 0, and the agent files equal the templates. `PATH` began with `/opt/homebrew/bin`, so the guide's bare `python3` was CPython 3.13.7; under this Mac's `/usr/bin/python3` (3.9.6) the template copy's `zip(..., strict=True)` fails (`recipe-python/`). A clean home is not a clean machine. |
| Agent bootstrap | `bootstrap/`, with the installed manager. `new-*`: `stdo bootstrap` reports `created` for `AGENTS.md` and `CLAUDE.md`, each equal to the installed template. `older-*`: in a third store holding the predecessor 3.1.0-rc.3, installed from the isolated clone and verified against `2b3a7391…6c7a9a`, a Product pinned to 3.1.0-rc.3 is left `unchanged`, digests and modification times kept. `adopt-*`: the same Product re-pinned to this cut is measured by `check-references` (36 breaches, exit 0); `stdo bootstrap` leaves the owner paragraph and makes the block equal this cut's template; after it records its adoption without repairing its pages, the check is a predicate and refuses with the same 36 breaches (exit 1): 33 in the frame basis copied from the 3.1.0-rc.3 template, 2 in the fixture's `PRODUCT.md` text and 1 for the release-named `$schema` that the case's re-pin script, carried from rc.7, writes (this cut's template has `urn:stdo:schema:product-definition:3`). The 2 and the 1 are fixture artifacts. |
| Successor dispositions | `PREDECESSOR_DISPOSITIONS.json`: 286 claims derived by the keyed derivation of T-009 against `b2e21ad0a` (87 superseded, 183 conserved, 16 intentionally removed) and 438 claims conserved by rule, each with evidence by path and digest. The judgments are T-009's close-up proposals rekeyed on this cut's tree; 14 statements were restated where this cut's text or facts differ (`dispositions/RESTATED.json`). Each disposition is proposed by the build and awaits Product-owner acceptance; none is accepted. A derivation with one judgment missing is refused and writes nothing. |
| Measures | `measures/`: Markdown words of the release, 456,324 in 77 files before and 309,396 in 79 after; standards 438,528 and 287,133; frames 173,168 in 13 and 8,871 in 15. The release note's Size table states the same figures. |

Not qualified by this record:

- frame qualification under EVALUATION, Frame qualification: every
  declaration stands "not qualified in this form" in the frame index;
- any context index: the Purpose Context indexes of this cut are built on the
  installed cut and frozen in commit B, unassessed, and this record does not
  check them;
- any platform other than macOS arm64 with CPython 3.13;
- network publication, the atomic ref transaction and public readback: none
  ran;
- the successor dispositions: no Product-owner acceptance is recorded;
- independent review of this exact cut;
- the companion archives of Purpose Context and STDO Skills: packaged from
  commit B; this record does not check them, and the final mode of the cohort
  tool binds them by digest;
- whole-method qualification, human exact-cut acceptance and consumer
  adoption.

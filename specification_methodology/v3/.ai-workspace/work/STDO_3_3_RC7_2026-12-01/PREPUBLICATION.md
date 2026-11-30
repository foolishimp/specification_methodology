# 3.3.0-rc.7 prepublication scope

This file records what the build checked on the private cut 3.3.0-rc.7
before any publication decision. The cut is native commit
`6a81893c4b271b90d4242634ea38a77f6d0823f7`, tag object
`ac6247ced10284809a3707a95ee4084ab3684023`, built from the frozen source
`0ad30a63351c6ba8aa2e13e74f447b2734931eb2`. Its status is
`identity-and-operation-checks-passed-not-qualified`: the checks below ran and
passed, and they qualify no claim on their own. An independent review of this
exact cut and the Product owner's acceptance of the disposition record have
not happened. Review B10 checked the fourth pre-build; this cut differs from
it in the eight members its repair changed (`compare/`).

| Obligation | Observed evidence and limit |
|---|---|
| Source freeze and package | `method/`: the inventory of 97 files froze; the package check is valid with no failures and the 7 advisory signals of rc.6 (the one in Getting Started at line 864, where rc.6 had 857 and the fourth pre-build 863); 127 frame tests, the frame check over 15 declarations and the link check over 80 files and 4,717 relative links pass; the 26 cohort-tool tests pass. |
| Manager tests | `manager-tests/`: in a replaced environment with the predecessor runtime's third-party wheels, `test_toolchain` (47 tests), `test_repository_dogfood` (7) and `test_v3_package` (8) pass on the frozen manager source. The whole manager suite, outside this record's checks, is in `manager-suite/`: 221 tests, the 2 failures of rc.6, which need release v2.4.3-rc.3 installed in the default store under `HOME`, which this build does not touch. |
| Native cut | `native-commands/` and `native/`: the annotated cut is built in an isolated clone, its parent is the predecessor `b2e21ad0a`, and the tag exists only in clones under the rc.7 output directory. The frame check and link check pass on the tree exported from the cut-only repository. |
| Manager | `manager/`: the wheel is built offline from committed source with committed build wheels, its 13 package files equal the committed source, and the runtime carries 21 wheels with the 20 third-party wheels of 3.1.0; the constraints equal those of 3.1.0. The four assets are copied into the asset directory by recorded commands. |
| Private installs | `install-1/`, `install-2/`, `INSTALLS.json`: two stores in replaced environments; both install and verify the same manifest, `dd07f9fc…86a1d9`. Store 2 pins it from the manifest asset. The frame check, link check and 127 frame tests pass on the installed tree of store 1. |
| New Project walk | `cases/`: the Getting Started template copy, run with the installed manager, gives owner-writable copies (mode 0644) with the template bytes. The compact basis reader returns `"status": "checked"` in 779 bytes, where `stdo status --verify` prints 12,722 bytes; a wrong manifest digest is refused. |
| Agent bootstrap | `bootstrap/`, with the installed manager. `new-*`: in a new project set up by Getting Started, New Project, on this cut, `stdo bootstrap --dry-run` and `stdo bootstrap` report `created` for `AGENTS.md` and `CLAUDE.md`; each written file equals the installed template byte for byte. `older-*`: in a third store holding the predecessor 3.1.0-rc.3, installed from the isolated clone and verified against `2b3a7391…6c7a9a`, a Product pinned to 3.1.0-rc.3 is left `unchanged`, with the files' digests and modification times kept. `adopt-*`: the same Product re-pinned to this cut; `stdo bootstrap` leaves the owner paragraph and makes the block equal this cut's template. The three comparison outputs are byte-equal to the fourth pre-build's. |
| Successor dispositions | `PREDECESSOR_DISPOSITIONS.json`: 93 claims derived mechanically against `b2e21ad0a` (68 superseded, 9 conserved, 16 intentionally removed), each with evidence by path and digest; the claim list is the fourth pre-build's with one new leaf, D18 (`stdo-work` SKILL.md, Return), and every later claim one number higher. Each disposition is proposed by the build and awaits Product-owner acceptance; none is accepted. A derivation with one judgment missing is refused and writes nothing. `PREPUBLICATION_QUALIFICATION.json` names this record by path and digest in `dispositions_record`. |
| Measures | `measures/`: Markdown words of the release, 456,324 before and 298,401 after; standards 438,528 and 278,006; frames 173,168 and 9,018. The release note's Size table states the same figures. |

Not qualified by this record:

- frame qualification under EVALUATION §7: every declaration stands "not
  qualified in this form" in the frame index; the two rounds of cold actors
  ran on earlier private builds, and the frames were repaired after them;
- any context index: the Purpose Context release indexes of this cut are
  derived on the installed cut and frozen in commit B, and this record does
  not check them;
- any platform other than macOS arm64 with CPython 3.13;
- network publication, the atomic ref transaction and public readback: none
  ran;
- the successor dispositions: no Product-owner acceptance is recorded;
- independent review of this exact cut;
- the companion archives of Purpose Context and STDO Skills: not yet
  packaged; the final mode of the cohort tool binds them by digest;
- whole-method qualification, human exact-cut acceptance and consumer
  adoption.

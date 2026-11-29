# 3.3.0-rc.6 prepublication scope

This file records what the build checked on the local candidate 3.3.0-rc.6
before any publication decision. The candidate is native commit
`0b36fb65dc130ef511e0af1905031992a244b13e`, tag object
`0329e28d2c4c4cc59833d489cf505a9cfdcbdfc6`, built from the frozen source
`063736e3e00d52e46b9f0a236ea2aa41f38845ee`. Its status is
`identity-and-operation-checks-passed-not-qualified`: the checks below ran and
passed, and they qualify no claim on their own. An independent review of this
exact cut and the Product owner's acceptance of the disposition record have
not happened.

| Obligation | Observed evidence and limit |
|---|---|
| Source freeze and package | `method/`: the inventory of 97 files froze; the package check is valid with no failures and the 7 advisory signals of rc.5 (one moves by three lines in Getting Started); 127 frame tests, the frame check over 15 declarations and the link check over 80 files and 4,712 relative links pass; the 19 cohort-tool tests pass. |
| Manager tests | `manager-tests/`: in a replaced environment with the predecessor runtime's third-party wheels, `test_toolchain` (46 tests), `test_repository_dogfood` (7) and `test_v3_package` (8) pass on the frozen manager source. The test that a Product pinned to 3.1.0-rc.3 keeps its block fails, as intended, against the rc.5 manager source. The whole manager suite, outside this record's checks, is in `manager-suite/`: 220 tests, the 2 failures of rc.5, which need release v2.4.3-rc.3 installed in the default store under `HOME` and fail the same way at `d98a29c22`. |
| Native cut | `native-commands/` and `native/`: the annotated cut is built in an isolated clone, its parent is the predecessor `b2e21ad0a`, and the tag exists only in clones under the rc.6 output directory. The frame check and link check pass on the tree exported from the cut-only repository. |
| Manager | `manager/`: the wheel is built offline from committed source with committed build wheels, its 13 package files equal the committed source, and the runtime carries 21 wheels with the 20 third-party wheels of 3.1.0; the constraints equal those of 3.1.0. The four assets are copied into the asset directory by recorded commands. |
| Private installs | `install-1/`, `install-2/`, `INSTALLS.json`: two stores in replaced environments; both install and verify the same manifest, `2d6c9aa0…4cf756`. Store 2 pins it from the manifest asset. The frame check, link check and 127 frame tests pass on the installed tree of store 1. |
| New Project walk | `cases/`: the Getting Started template copy, run with the installed manager, gives owner-writable copies (mode 0644) with the template bytes. The first template copy failed because the rebuild had not recreated its target directory, and `run.py` could not start the two checks that follow it; the failed row stays recorded in `cases/COMMANDS.json`, and its rerun under the same name, whose output replaced the first one's, and the two checks pass. The compact basis reader returns `"status": "checked"` in 779 bytes, where `stdo status --verify` prints 12,722 bytes; a wrong manifest digest is refused. |
| Agent bootstrap | `bootstrap/`, with the installed manager. `new-*`: in a new project set up by Getting Started, New Project, on this cut, `stdo bootstrap --dry-run` and `stdo bootstrap` report `created` for `AGENTS.md` and `CLAUDE.md` and name the block's source `basis-templates`; each written file equals the installed `AGENTS_TEMPLATE.md` or `CLAUDE_TEMPLATE.md` byte for byte, with the qualified item 4. `older-*`: in a third store holding the predecessor 3.1.0-rc.3, installed from the isolated clone and verified against `2b3a7391…6c7a9a`, a Product pinned to 3.1.0-rc.3 whose two files hold an owner paragraph and that release's template bytes: the dry run and `stdo bootstrap` report `unchanged` for both, with the block of 3.1.0-rc.3, and the files keep their digests and modification times. `adopt-*`: the same Product re-pinned to this cut; after `stdo sync` the dry run reports `updated` for both and leaves their bytes unchanged, and `stdo bootstrap` leaves the owner paragraph and makes the block equal this cut's template. |
| Successor dispositions | `PREDECESSOR_DISPOSITIONS.json`: 88 claims derived mechanically against `b2e21ad0a`, each with evidence by path and digest; the claim list equals rc.5's in ids and titles. D76 to D88 compare the task of each of the 13 predecessor frames with its restated task. A frame excerpt counts as carried when a route or bind of the frame's page, or one of the 14 routes common to every frame, names its owner and anchor; no excerpt of the 13 predecessor frames is uncarried. Each disposition is proposed by the build and awaits Product-owner acceptance; none is accepted. `PREPUBLICATION_QUALIFICATION.json` names this record by path and digest in `dispositions_record`. |
| Companions | `COMPANIONS.json`: Purpose Context and STDO Skills are not shipped. Their packaging refusals are the 3.3.0-rc.2 records, carried by path and digest and not rerun. Both sources are unchanged since the rc.4 freeze; the Purpose Context source holds a release target and two indexes bound to the 3.3.0-rc.3 native cut, and none for this cut. |
| Measures | `measures/`: Markdown words of the release, 456,324 before and 297,837 after; standards 438,528 and 277,711; frames 173,168 and 8,995. |

Not qualified by this record:

- frame qualification under EVALUATION §7: every declaration stands "not
  qualified in this form" in the frame index;
- any context index: none binds the native source of this cut;
- any platform other than macOS arm64 with CPython 3.13;
- network publication, the atomic ref transaction and public readback: none
  ran;
- the successor dispositions: no Product-owner acceptance is recorded;
- independent review of this exact cut;
- the companions Purpose Context and STDO Skills: not packaged;
- whole-method qualification, human exact-cut acceptance and consumer
  adoption.

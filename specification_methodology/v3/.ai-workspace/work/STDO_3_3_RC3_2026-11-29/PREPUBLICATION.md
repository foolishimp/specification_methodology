# 3.3.0-rc.3 prepublication scope

This file records what the build checked on the local candidate 3.3.0-rc.3
before any publication decision. The candidate is native commit
`1ebb9d0dc8e64e4aa0eab29d81a1ec64dcc2714d`, tag object
`a084cfaa81ac39b5cec98ea3d8416e656b36326b`, built from the frozen source
`61ed9465dd7ae5658713a50b84593d5c0c5cdc80`. Its status is
`identity-and-operation-checks-passed-not-qualified`: the checks below ran and
passed, and they qualify no claim on their own. An independent review of this
exact cut and the Product owner's acceptance of the disposition record have
not happened.

| Obligation | Observed evidence and limit |
|---|---|
| Source freeze and package | `method/`: the inventory of 97 files froze; the package check is valid with no failures and the 7 advisory signals of rc.2; 119 frame tests, the frame check over 15 declarations and the link check over 80 files and 4,887 relative links pass; the 8 cohort-tool tests passed at the freeze, the 15 tests of the cohort tool as repaired in package 1J passed (`cohort-tool-tests-2`), and the 18 tests of the cohort tool as repaired in package 1K pass (`cohort-tool-tests-3`). |
| Native cut | `native-commands/` and `native/`: the annotated cut is built in an isolated clone, its parent is the predecessor `b2e21ad0a`, and the tag exists only in clones under the rc.3 output directory. The first fetch into the cut-only repository failed on a shell modifier and its dependent commands failed or ran on an empty tree; they stay recorded, and their reruns, suffixed `-2`, pass. |
| Manager | `manager/`: the wheel is built offline from committed source with committed build wheels, its 13 package files equal the committed source, and the runtime carries 21 wheels with the 20 third-party wheels of 3.1.0; the constraints equal those of 3.1.0. |
| Private installs | `install-1/`, `install-2/`, `INSTALLS.json`: two stores in replaced environments; both install and verify the same manifest, `a6743d98…a6424f2`. The frame check, link check and 119 frame tests pass on the installed tree of store 1. |
| New Project walk | `cases/`: the Getting Started template copy, run with the installed manager, gives owner-writable copies (mode 0644) with the template bytes. The compact basis reader returns `"status": "checked"` in 779 bytes, where `stdo status --verify` prints 12,722 bytes and 75 member paths; a wrong manifest digest is refused. The first basis check failed on a fixture that still named the rc.2 schema; it stays recorded. |
| Successor dispositions | `PREDECESSOR_DISPOSITIONS.json`: 85 claims derived mechanically against `b2e21ad0a`, each with evidence by path and digest; D73 to D85 compare the task of each of the 13 predecessor frames with its restated task (`dispositions/derive-4`). Each disposition is proposed by the build and awaits Product-owner acceptance; none is accepted. `PREPUBLICATION_QUALIFICATION.json` names this record by path and digest in `dispositions_record`. |
| Companions | `COMPANIONS.json`: Purpose Context and STDO Skills are not shipped. Their packaging refusals are the 3.3.0-rc.2 records, carried by path and digest and not rerun; both companion source trees are unchanged since those records. |
| Measures | `measures/`: Markdown words of the release, 456,324 before and 297,574 after; standards 438,528 and 278,183; frames 173,168 and 10,000. |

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

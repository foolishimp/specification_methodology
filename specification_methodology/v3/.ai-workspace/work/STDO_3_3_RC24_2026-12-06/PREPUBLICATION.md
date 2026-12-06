# 3.3.0-rc.24 prepublication scope

This file records what the build checked on the private cut 3.3.0-rc.24
before any publication decision. The cut is native commit
`77698d58e679e2d32d369aa203f2e8a0aed47b64`, tag object
`8495cb119d73c8e26c4131a9f89b765e6ddf8cfb`, built from the frozen source
`8f10cec43c109831d8038dacf90744f98d0b70ae`. Its status is
`identity-and-operation-checks-passed-not-qualified`: the checks below ran and
passed, refused as intended, or stand as the named findings, and they qualify
no claim on their own. An independent review of this exact cut and the
Product owner's acceptance of the disposition record have not happened.

The check reports two classes: a breach fails a predicate; a note never
changes the exit. Counts below give both where a check printed both.
"Equals rc.23's" below means line for line once the cut's identities
(commits, trees, tag objects, digests, release labels), test timings, file
times, scratch paths and the records directory's date are written alike
(`rc.24-work/compare_groups.py`, `compare_dirs.py`).

The cut's first run of `cases/`, `bootstrap/` and `repairs/` was not kept
here. `D/scripts/s6b-repin-cases.sh`, as the port left it, replaced rc.22's
manifest digest in the two case definitions, which, copied from rc.23, pin
rc.23's; it matched nothing, every command that verifies those definitions
refused for the digest, and phase a stopped at `s12b-reader-call`. The step
now replaces rc.23's digest. `rc.24-work/cut/rerun-cases.sh` moved the first
run aside (`rc.24-work/logs/cut-first-run/`: its records, step logs and case
state) and ran `s6b`, `s7`, `s8`, `s12` and `s12b` again on the same freeze,
native commit, tag, manager, installs and store; the groups below are the
second run's. Nothing before `s6b` ran again.

| Obligation | Observed evidence and limit |
|---|---|
| Source freeze and package | `method/`: the inventory of 98 files froze (inventory SHA-256 `fe71ad3c…4b77`); the package check is valid with no failures and 7 advisory signals, as at rc.23; 137 frame tests, the frame check over 15 declarations and the link check over 81 files and 6,682 relative links pass; the 27 cohort-tool tests pass. The inventory differs from rc.23's only in the digests of the two plugin manifests (the version), the bytes and digest of `release-note.md` (48,624 bytes, 1,109 more) and of `standards/PRODUCT_DEFINITION.md` (126,131 bytes, 14 more, P131). |
| Source close checks | `close/`: `check-references` on the payload is a measure with 0 breaches and 0 notes in 79 files, exit 0; `generate --check` exits 0; no frame is over a limit, the largest read-first set 19,766 bytes (ticket-build, limit 20,000) and adopt-alone 43,918 (ticket-build, limit 44,000); `proof.py` resolves 6,725 references to 727 targets with 0 unresolved, one more than rc.23, the release note's U2 bullet citing FOUNDATIONS, Results; a new project made by Getting Started's setup from the shipped templates is a predicate with 0 breaches and 0 broken links. Every other output equals rc.23's. PRODUCT_DEFINITION's Reference check is 33,608 bytes, 14 more than at rc.23's freeze (rc.13's `section_bytes.py`, `closing/section_bytes.txt`). |
| Manager tests | `manager-tests/`: in a replaced environment with the predecessor runtime's third-party wheels and the two added wheels, `test_toolchain` (48 tests), `test_repository_dogfood` (7) and `test_v3_package` (8) pass on the frozen manager source. The whole manager suite, outside this record's checks, is in `manager-suite/`: 598 tests pass on the manager source of the freeze (the worktree at commit B, whose `v2` equals the freeze's), rc.23's 595 and three added, `ParsedOnce`, `CoreValues` and `SectionMoves`, none removed (`closing/test_ids.txt`); the listing differs from rc.23's by those three tests and the count alone. Outcome rows 81 to 85 are cases of existing test methods. |
| Native cut | `native-commands/` and `native/`: the annotated cut is built in an isolated clone, its parent is the predecessor `b2e21ad0a2bab04e59afd5246b990da992417047`, and the tag exists only in clones under the rc.24 output directory. The frame check and link check pass on the tree exported from the cut-only repository, which holds no `comments/codex` path. Every output equals rc.23's. |
| Manager | `manager/`: the manager's source export excludes every `comments/codex` directory and holds none (counted before the build); the wheel (194,713 bytes) is built offline from committed source with committed build wheels, its package files equal the committed source, and the runtime (3,234,829 bytes) carries 23 wheels: the 20 third-party wheels of 3.1.0, byte-equal, the two added wheels markdown-it-py 4.3.0 and mdurl 0.1.2 (rc.12's `runtime-additions/ADDED.json`), and the manager's wheel; the runtime holds `THIRD_PARTY_NOTICES.md`. The constraints asset is byte-equal to rc.23's. The four assets are copied into the asset directory by recorded commands. Every output equals rc.23's but the wheel's and the runtime's bytes and digests. |
| Private installs | `install-1/`, `install-2/`, `INSTALLS.json`: two stores in replaced environments; both install and verify the same manifest, `0828e330…6ebd6`. Store 2 pins it from the manifest asset. The frame check, the link check and all 137 frame tests pass on the installed tree of store 1, which is read-only. Every output equals rc.23's. |
| New Project walk | `cases/`: the case copy scripts are written from the installed guide's template-copy block (`make_copy.py`, its paths moved to rc.24 by `D/scripts/s0-setup.sh`, 0 rc.23 paths left); the copy, run with the installed manager, gives owner-writable copies (mode 0644) with the template bytes. The compact basis reader returns `"status": "checked"`; a wrong manifest digest is refused. Every output equals rc.23's (the second run). |
| New Project recipe (install check 1, and 2) | `recipe/`, `INSTALLS.json`: Getting Started's Prerequisites block and New Project recipe of the installed cut, run on clean homes made with `env -i` and checked empty, with the named substitutions of `D/recipe/r/SUBSTITUTIONS.json`. Homes 1 and 3 install the manager offline, install and verify the cut, extract both companion archives, copy the templates and bind the basis by the guide's steps; `sync`, `status --verify`, `bootstrap --dry-run` and `bootstrap` pass; the last `check-references` is a predicate with the adoption recorded, 0 breaches in 8 files, exit 0, and the agent files equal the templates. The system-tools home 2 (`PATH=/usr/bin:/bin`) stops at the first line Prerequisites runs, exit 1, before any download or install, with one stderr line that names CPython 3.13 and where to get it. A clean home is not a clean machine. Every output equals rc.23's. |
| Agent route (install check 1) | `agent-route/`: on the Product home 1's recipe left, the installed work skill's default flow with the home's manager, every repair command read from the check's own message (`D/recipe/command_from.py`), the hand edits named and counted by `D/recipe/route_edits.py`. A heading rename with its alias, a move of the frame basis the definition locates, a page only pages cite moved into a path that holds a space, and a forgotten names record each end at a predicate with 0 breaches, by the command the check's message names; 7 hand edits in all. Every output equals rc.23's. |
| System Python | `recipe-python/`: `/usr/bin/python3` is 3.9.6; the guide's template-copy and basis blocks, with `STDO_PYTHON=/usr/bin/python3`, run under it and give the template bytes and the basis bound to this cut. `recipe-python-manager/`: under it, offline, the runtime's install by hash refuses (`offline-install`, exit 1). The manager needs CPython 3.13, as Prerequisites says. Every output equals rc.23's. |
| Agent bootstrap | `bootstrap/`, with the installed manager: `created` for a new Product's `AGENTS.md` and `CLAUDE.md`, each equal to the installed template; a Product pinned to 3.1.0-rc.3 left `unchanged`; the same Product re-pinned to this cut measured with 27 breaches and 12 notes, exit 0, then, after it records its adoption, stopped without a names record (exit 2) and, after `record-names`, a predicate that refuses with the same 27 breaches (exit 1). Every output equals rc.23's (the second run) but two file times in each of four of the fixture's state listings. |
| Product moved from rc.7 (install check 3) | `moved/`: a store holds only the private cut 3.3.0-rc.7, verified against `dd07f9fc…a1d9`. rc.7's New Project case is moved by the installed release note's "Moving an existing Product" alone: 26 breaches and 12 notes measured, 28 recorded hand edits and 1 for the adoption, the check stopped without a names record (exit 2), then after `record-names` a predicate with 0 breaches and 0 notes. The publication stand-in (the line's selector tag at the native commit in the clone) is a harness step. Every output equals rc.23's. |
| Product adopted on rc.10 (install check 4) | `moved-rc10/`: 1 breach and 1 note, a stop for the missing names record (exit 2), 2 hand edits and `record-names`, then a predicate with 0 breaches and 0 notes. Every output equals rc.23's. |
| Reviewed defects of rc.11 (install check 5) | `probes/`: `D/scripts/probes.sh` ran every probe in a fresh copy of the probe Product through `D/bin/stdo-private`, the copies under `rc.24-work/cut/probes-named-rc24/` and the outputs in `probes/named-rc24/`. The probe pages name the release under test; the source is rc.20's cut probe source with `3.3.0-rc.20` written `3.3.0-rc.24`, which `probes/PROBE_SOURCE.json` checks equal, file by file, to rc.23's source with its version written anew. All 26 outputs equal rc.23's `named-rc23/`. |
| Reviewed defects of rc.12 | `reproductions/`: the reviewer's two reproductions, each in a fresh copy of the Product the agent route left, through `D/bin/stdo-private`, and `--cited` of a fragment after `notes.txt` in `d1`'s copy (exit 2), run by a recorded step (`rc.24-work/logs/cut/repro-d1-cited-fragment.log`). All four outputs equal rc.23's. |
| Scope findings of rc.13 | `scope-probes/`: the 27 scope probes of rc.14's scope record through the installed manager and store 1, on fresh copies of the Product the agent route left. F1 to F4 (`p03`, `p05`, `p18`, `p02`, `p21`, `p21b`) are each reported or repaired as at rc.23. All 27 outputs equal rc.23's. The Product each probe copies was made before the step. |
| U4: a section move carries its sub-headings | `increment-probes/uncited-moves/`, rc.23's nine cases by `D/scripts/uncited_moves.py` through `D/bin/stdo-private`, each also run on installed rc.23 (`uncited-moves/before-rc23/`, through a wrapper of rc.23's installed manager and store 1 with its home and scratch in `rc.24-work/before/`; equal to rc.23's own cut outputs, 9 of 9). Three cases move a section that holds a sub-heading and differ at the check after `retarget --write`: on rc.23 the old page's entry kept the carried sub-heading's anchor, so `own-page-links` and `own-page-links-same-folder` stopped at the record not current, exit 2, and `section-variants` stopped there as well as at the breaches outcome row 74 states, exit 2; on rc.24 `retarget --write` drops the carried name with the moved heading's (`#part`, `#see-otherxmd`), the first two end at 0 and `section-variants` reports those breaches alone, exit 1. The other six end as on rc.23. `OPEN_FOR_OWNER.md`, U4, before and after, gives every step's exit. The carriage's other cases, a carried name the page holds under another anchor, no names record, a resolved citation of a carried name and a renamed sub-heading, ran as the statement read's probes on the source of `3fb8f39595eb2dcf3b81ccd5f7fe7b81c2efc334` (`closing/read/probes/`), not on the installed cut; ambiguity, two other pages or none holding the moved anchor, is shown by the manager's tests only (outcome row 85, `SectionMoves`). |
| rc.23's item 1 and the earlier increments' behaviours | `increment-probes/`, each in a fresh copy of the Product the agent route left: `section-moved/`, `heading-id-cases/`, `withdraw-one-step/`, `moved-together/`, rc.22's earlier probes, `remedy-cases/`, `heading-link/`, `heading-neighbours/`, `retarget-record/`, `reviewer-cases/` and `withdrawn-old-manager-record.txt` (run by `rc.24-work/cut/old-shape.sh`, `closing/old-shape.sh`) equal rc.23's: 79 of the 82 files common to rc.23's records and this cut's, the other three U4's above. Every output equals rehearsal 1's once scratch paths are written alike. |
| Repairs and the installed store | `repairs/`, after the cut and from the installed store only: `verify` by cut and by URI give the same report; a wrong digest and a member URI are refused; the installed reader reads all 67 standards members; under `/usr/bin/python3` (3.9.6) the reader checks the basis and lists the same 30 headings as under CPython 3.13; the reader's call as ACTIVATION, Acquisition writes it returns the section and refuses a basis that fails verification; the installed release equals the freeze's payload except the store's `manifest.json`; the installed manager's reference check of the payload is 0 breaches and 0 notes, valid, and lists 3 destinations as not checked, each an external URL. Every output equals rc.23's (the second run). |
| Successor dispositions | `PREDECESSOR_DISPOSITIONS.json`: 365 claims derived by the keyed derivation of T-009 against `b2e21ad0a2bab04e59afd5246b990da992417047` (98 superseded, 251 conserved, 16 intentionally removed) and 382 claims conserved by rule, each with evidence by path and digest. The judgments are T-009's proposals rekeyed on this cut's tree by `rekey_proposals.py`; against T-009's proposals 67 successor fingerprints differ, 70 statements were read again (`READ_AT.json`) and 27 restated (`dispositions/RESTATED.json`); one claim is new on this tree. Against rc.23's freeze the derived keys are equal, and against rc.23's record (`rc.24-work/cmp/compare_dispositions.py`) the 365 claim keys are equal and 26 claims' successor sources differ: the 14 kinds rc.23's differed in (the two plugin manifests, four sections of the release note, the seven predecessor-cohort claims and the manager) and the 12 claims on PRODUCT_DEFINITION's sections, whose evidence names the whole file's digest, which P131 changes, one of them (Bounded-context semantic resolution) also the Reference check section's own digest. 10 statements differ from rc.23's: 9 by the version alone (the two plugin manifests, the release note's title, the six predecessor-cohort claims on the Product archive and the companions) and the manager's, which names this increment's carriage of a moved section's sub-headings; 9 loci differ by the version alone, the dependency edges among them. No disposition differs from rc.23's. Each disposition is proposed by the build and awaits Product-owner acceptance; none is accepted. A derivation with one judgment missing is refused and writes nothing. |
| Measures | `measures/`: Markdown words of the release, 456,324 in 77 files before and 325,197 in 80 after; standards 438,528 in 65 and 292,122 in 67; frames 173,168 in 13 and 8,903 in 15. The release note's Size table states the same figures. |

Not qualified by this record:

- frame qualification under EVALUATION, Frame qualification: every
  declaration stands "not qualified in this form" in the frame index;
- any context index: the Purpose Context indexes of this cut are built on the
  installed cut and frozen in commit B, unassessed, and this record does not
  check them;
- any platform other than macOS arm64 with CPython 3.13, and the manager on
  any other interpreter;
- network publication, the atomic ref transaction and public readback: none
  ran;
- the successor dispositions: no Product-owner acceptance is recorded;
- independent review of this exact cut;
- the companion archives of Purpose Context and STDO Skills: packaged from
  commit B; this record does not check them, and the final mode of the cohort
  tool binds them by digest;
- the write law over every write of every move, a restore refused too, a
  file's mode and a symbolic link (`WriteFaults`), each command on each
  names-record state and a record cut at every byte (`RecordStates`), the
  printed-remedy law with its address comparison over every row of the
  outcome table (`RemedyLaw`, its `NOT_MECHANICAL` list), the one-step
  removal over every row (`ScopeTable`, `NamesAPageNoLongerHolds`), the law
  that `retarget` rewrites enough over every move, the own links of a moved
  text found by the move and the names a moved section carries
  (`RetargetLaws`), the carriage over section moves (`SectionMoves`), the
  core-value mapping's totality (`CoreValues`) and one parse per page text
  past 512 texts (`ParsedOnce`): the manager's tests on the source show
  them; on the installed cut only the reviewer cases, the remedy cases and
  the increment probes above ran;
- a sub-heading renamed in the move: not carried, its citations reported
  dead by the check, as the design states and a probe shows
  (`closing/read/probes/`, `sub_heading_renamed`); `OPEN_FOR_OWNER.md`,
  choice 4b;
- the check's alias remedy for a heading renamed on another page
  (`OPEN_FOR_OWNER.md`, Found during this increment): listed for the owner,
  not changed;
- the manager's other writers (`OPEN_FOR_OWNER.md`, the class C list): the
  write law does not cover them;
- the Products moved from rc.7 and rc.10, the Product the agent route changed,
  the probe Products, the scope probes' Products, the increment probes'
  Products and the reproductions' Products: copies in this cut's scratch
  directory;
- whole-method qualification, human exact-cut acceptance and consumer
  adoption.

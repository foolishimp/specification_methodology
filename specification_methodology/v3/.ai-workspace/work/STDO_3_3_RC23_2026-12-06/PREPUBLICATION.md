# 3.3.0-rc.23 prepublication scope

This file records what the build checked on the private cut 3.3.0-rc.23
before any publication decision. The cut is native commit
`82009b2a975779cbb060e7f4cad588644176f85b`, tag object
`a78578d5d86b35efaea25b33b9708daeac88109b`, built from the frozen source
`058caa64560747879504dcd697c017b1fca52814`. Its status is
`identity-and-operation-checks-passed-not-qualified`: the checks below ran and
passed, refused as intended, or stand as the named findings, and they qualify
no claim on their own. An independent review of this exact cut and the
Product owner's acceptance of the disposition record have not happened.

The check reports two classes: a breach fails a predicate; a note never
changes the exit. Counts below give both where a check printed both.
"Equals rc.22's" below means line for line once the cut's identities
(commits, trees, tag objects, digests, release labels), test timings, file
times, scratch paths and the records directory's date are written alike
(`rc.23-work/compare_groups.py`, `compare_dirs.py`).

| Obligation | Observed evidence and limit |
|---|---|
| Source freeze and package | `method/`: the inventory of 98 files froze (inventory SHA-256 `92c3b1b0…d13d`); the package check is valid with no failures and 7 advisory signals, as at rc.22; 137 frame tests, the frame check over 15 declarations and the link check over 81 files and 6,682 relative links pass; the 27 cohort-tool tests pass. The inventory differs from rc.22's only in the digests of the two plugin manifests (the version) and the bytes and digest of `release-note.md` (47,515 bytes, 373 more). |
| Source close checks | `close/`: `check-references` on the payload is a measure with 0 breaches and 0 notes in 79 files, exit 0; `generate --check` exits 0; no frame is over a limit, the largest read-first set 19,766 bytes (ticket-build, limit 20,000) and adopt-alone 43,918 (ticket-build, limit 44,000); `proof.py` resolves 6,724 references to 727 targets with 0 unresolved; a new project made by Getting Started's setup from the shipped templates is a predicate with 0 breaches and 0 broken links. Every output equals rc.22's. PRODUCT_DEFINITION's Reference check is 33,594 bytes, as at rc.22's freeze (rc.13's `section_bytes.py`). |
| Manager tests | `manager-tests/`: in a replaced environment with the predecessor runtime's third-party wheels and the two added wheels, `test_toolchain` (48 tests), `test_repository_dogfood` (7) and `test_v3_package` (8) pass on the frozen manager source. The whole manager suite, outside this record's checks, is in `manager-suite/`: 595 tests pass on the manager source of the freeze (the worktree at commit B, whose `v2` equals the freeze's), rc.22's 595 with none added or removed (`closing/test_ids.txt`); the outcome table's rows 73 to 80 and the law that `retarget` rewrites enough are cases of existing test methods. |
| Native cut | `native-commands/` and `native/`: the annotated cut is built in an isolated clone, its parent is the predecessor `b2e21ad0a`, and the tag exists only in clones under the rc.23 output directory. The frame check and link check pass on the tree exported from the cut-only repository, which holds no `comments/codex` path. Every output equals rc.22's. |
| Manager | `manager/`: the manager's source export excludes every `comments/codex` directory and holds none (counted before the build); the wheel (192,574 bytes) is built offline from committed source with committed build wheels, its package files equal the committed source, and the runtime (3,232,676 bytes) carries 23 wheels: the 20 third-party wheels of 3.1.0, byte-equal, the two added wheels markdown-it-py 4.3.0 and mdurl 0.1.2 (rc.12's `runtime-additions/ADDED.json`), and the manager's wheel; the runtime holds `THIRD_PARTY_NOTICES.md`. The constraints asset is byte-equal to rc.22's. The four assets are copied into the asset directory by recorded commands. Every output equals rc.22's but the wheel's and the runtime's bytes and digests. |
| Private installs | `install-1/`, `install-2/`, `INSTALLS.json`: two stores in replaced environments; both install and verify the same manifest, `355aa39e…4adf`. Store 2 pins it from the manifest asset. The frame check, the link check and all 137 frame tests pass on the installed tree of store 1, which is read-only. Every output equals rc.22's. |
| New Project walk | `cases/`: the case copy scripts are written from the installed guide's template-copy block (`make_copy.py`, its paths moved to rc.23 by `D/scripts/s0-setup.sh`, 0 rc.22 paths left); the copy, run with the installed manager, gives owner-writable copies (mode 0644) with the template bytes. The compact basis reader returns `"status": "checked"`; a wrong manifest digest is refused. Every output equals rc.22's. |
| New Project recipe (install check 1, and 2) | `recipe/`, `INSTALLS.json`: Getting Started's Prerequisites block and New Project recipe of the installed cut, run on clean homes made with `env -i` and checked empty, with the named substitutions of `D/recipe/r/SUBSTITUTIONS.json`. Homes 1 and 3 install the manager offline, install and verify the cut, extract both companion archives, copy the templates and bind the basis by the guide's steps; `sync`, `status --verify`, `bootstrap --dry-run` and `bootstrap` pass; the last `check-references` is a predicate with the adoption recorded, 0 breaches in 8 files, exit 0, and the agent files equal the templates. The system-tools home 2 (`PATH=/usr/bin:/bin`) stops at the first line Prerequisites runs, exit 1, before any download or install, with one stderr line that names CPython 3.13 and where to get it. A clean home is not a clean machine. Every output equals rc.22's. |
| Agent route (install check 1) | `agent-route/`: on the Product home 1's recipe left, the installed work skill's default flow with the home's manager, every repair command read from the check's own message (`D/recipe/command_from.py`), the hand edits named and counted by `D/recipe/route_edits.py`. A heading rename with its alias, a move of the frame basis the definition locates, a page only pages cite moved into a path that holds a space, and a forgotten names record each end at a predicate with 0 breaches, by the command the check's message names; 7 hand edits in all. Every output equals rc.22's. |
| System Python | `recipe-python/`: `/usr/bin/python3` is 3.9.6; the guide's template-copy and basis blocks, with `STDO_PYTHON=/usr/bin/python3`, run under it and give the template bytes and the basis bound to this cut. `recipe-python-manager/`: under it, offline, the runtime's install by hash refuses (`offline-install`, exit 1). The manager needs CPython 3.13, as Prerequisites says. Every output equals rc.22's. |
| Agent bootstrap | `bootstrap/`, with the installed manager: `created` for a new Product's `AGENTS.md` and `CLAUDE.md`, each equal to the installed template; a Product pinned to 3.1.0-rc.3 left `unchanged`; the same Product re-pinned to this cut measured with 27 breaches and 12 notes, exit 0, then, after it records its adoption, stopped without a names record (exit 2) and, after `record-names`, a predicate that refuses with the same 27 breaches (exit 1). Every output equals rc.22's but two file times in each of four of the fixture's state listings. |
| Product moved from rc.7 (install check 3) | `moved/`: a store holds only the private cut 3.3.0-rc.7, verified against `dd07f9fc…a1d9`. rc.7's New Project case is moved by the installed release note's "Moving an existing Product" alone: 26 breaches and 12 notes measured, 28 recorded hand edits and 1 for the adoption, the check stopped without a names record (exit 2), then after `record-names` a predicate with 0 breaches and 0 notes. The publication stand-in (the line's selector tag at the native commit in the clone) is a harness step. Every output equals rc.22's. |
| Product adopted on rc.10 (install check 4) | `moved-rc10/`: 1 breach and 1 note, a stop for the missing names record (exit 2), 2 hand edits and `record-names`, then a predicate with 0 breaches and 0 notes. Every output equals rc.22's. |
| Reviewed defects of rc.11 (install check 5) | `probes/`: `D/scripts/probes.sh` ran every probe in a fresh copy of the probe Product through `D/bin/stdo-private`, the copies under `rc.23-work/cut/probes-named-rc23/` and the outputs in `probes/named-rc23/`. The probe pages name the release under test; the source is rc.20's cut probe source with `3.3.0-rc.20` written `3.3.0-rc.23`, which `probes/PROBE_SOURCE.json` checks equal, file by file, to rc.22's source with its version written anew (rc.22's is in `rc.22-work/`, which this work does not touch). All 26 outputs equal rc.22's `named-rc22/`. |
| Reviewed defects of rc.12 | `reproductions/`: the reviewer's two reproductions, each in a fresh copy of the Product the agent route left, through `D/bin/stdo-private`, and `--cited` of a fragment after `notes.txt` in `d1`'s copy (exit 2), run by a recorded step (`rc.23-work/logs/cut/repro-d1-cited-fragment.log`). All four outputs equal rc.22's. |
| Scope findings of rc.13 | `scope-probes/`: the 27 scope probes of rc.14's scope record through the installed manager and store 1, on fresh copies of the Product the agent route left. F1 to F4 (`p03`, `p05`, `p18`, `p02`, `p21`, `p21b`) are each reported or repaired as at rc.22. All 27 outputs equal rc.22's. The Product each probe copies was made before the step. |
| Item 1: `retarget` of an uncited moved text | `increment-probes/uncited-moves/`, by `D/scripts/uncited_moves.py` through `D/bin/stdo-private`, nine cases, each also run on installed rc.22 (`uncited-moves/before-rc22/`, through a wrapper of rc.22's installed manager and store 1 with its home and scratch in `rc.23-work/before/`). On rc.22 a section moved by hand to a page in another folder, which nothing cites, kept its own link dead after `retarget`: `section`, `section-no-place` and `split` end at a check exit 1, and `section-variants` and `own-page-links` report the dead links. On rc.23 `retarget` finds the moved text by the move and re-bases its own links: those three end at 0 breaches; `section-variants` ends as outcome row 74 states; the two `own-page-links` cases keep the links to the old page's other heading and to the page whole naming the old page and re-base those to the moved heading and to the carried sub-heading. The moved page, the moved folder and the section moved within its folder end at 0 on both. `OPEN_FOR_OWNER.md`, Item 1, before and after, gives every step's exit. |
| The one-step removal and rc.22's hazards | `increment-probes/heading-id-cases/`, `withdraw-one-step/` and `moved-together/` equal rc.22's. `section-moved/` differs by item 1: the section moved by hand that nothing cites has its own link re-based by `retarget` and the check ends at 0 breaches, where rc.22's left the link dead (rc.22's Found during this increment, closed). |
| Earlier increments' behaviours | `increment-probes/`, each in a fresh copy of the Product the agent route left: rc.22's earlier probes, `remedy-cases/`, `heading-link/`, `heading-neighbours/`, `retarget-record/`, `reviewer-cases/` and `withdrawn-old-manager-record.txt` (run by `rc.23-work/cut/old-shape.sh`, `closing/old-shape.sh`) equal rc.22's. Every output equals rehearsal 2's once scratch paths are written alike. |
| Repairs and the installed store | `repairs/`, after the cut and from the installed store only: `verify` by cut and by URI give the same report; a wrong digest and a member URI are refused; the installed reader reads all 67 standards members; under `/usr/bin/python3` (3.9.6) the reader checks the basis and lists the same 30 headings as under CPython 3.13; the reader's call as ACTIVATION, Acquisition writes it returns the section and refuses a basis that fails verification; the installed release equals the freeze's payload except the store's `manifest.json`; the installed manager's reference check of the payload is 0 breaches and 0 notes, valid, and lists 3 destinations as not checked, each an external URL. Every output equals rc.22's. |
| Successor dispositions | `PREDECESSOR_DISPOSITIONS.json`: 365 claims derived by the keyed derivation of T-009 against `b2e21ad0a` (98 superseded, 251 conserved, 16 intentionally removed) and 382 claims conserved by rule, each with evidence by path and digest. The judgments are T-009's proposals rekeyed on this cut's tree by `rekey_proposals.py`; against T-009's proposals 67 successor fingerprints differ, 70 statements were read again (`READ_AT.json`) and 27 restated (`dispositions/RESTATED.json`); one claim is new on this tree. Against rc.22's freeze the derived keys are equal, and against rc.22's record 14 claims' successor sources differ: the two plugin manifests, four sections of the release note, the seven predecessor-cohort claims and the manager. 11 judgments differ from rc.22's: 10 in their statements (the two plugin manifests, the release note's title, the six predecessor-cohort claims on the Product archive and the companions, and the manager, whose statement names this increment's `retarget` change) and the dependency edges in their locus alone. No disposition differs from rc.22's. Each disposition is proposed by the build and awaits Product-owner acceptance; none is accepted. A derivation with one judgment missing is refused and writes nothing. |
| Measures | `measures/`: Markdown words of the release, 456,324 in 77 files before and 325,010 in 80 after; standards 438,528 in 65 and 292,119 in 67; frames 173,168 in 13 and 8,903 in 15. The release note's Size table states the same figures. |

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
  removal over every row (`ScopeTable`, `NamesAPageNoLongerHolds`), and
  item 1's law that `retarget` rewrites enough over every move, the own
  links of a moved text found by the move (`RetargetLaws`): the manager's
  tests on the source show them; on the installed cut only the reviewer
  cases, the remedy cases and the increment probes above ran;
- the 28 statements the statement read found not held (`closing/statement-read.md`;
  `OPEN_FOR_OWNER.md`, The statement read): U1, a run over more than 512
  texts parses some again; U2, no report carries a core value; U4, a moved
  section's sub-heading anchors stay in the old page's entry until the next
  write; each listed with its size, none started;
- the manager's other writers (`OPEN_FOR_OWNER.md`, the class C list): the
  write law does not cover them;
- the Products moved from rc.7 and rc.10, the Product the agent route changed,
  the probe Products, the scope probes' Products, the increment probes'
  Products and the reproductions' Products: copies in this cut's scratch
  directory;
- whole-method qualification, human exact-cut acceptance and consumer
  adoption.

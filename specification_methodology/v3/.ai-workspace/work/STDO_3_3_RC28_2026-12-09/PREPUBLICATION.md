# 3.3.0-rc.28 prepublication scope

This file records what the build checked on the private cut 3.3.0-rc.28
before any publication decision. The cut is native commit
`e4b8e06d4eac328e5fbba4c7970e1b04a7206bfc`, tag object
`8ffe9b3cb5991d8e2dab462a9afb0accc42c8a84`, built from the frozen source
`66f69ec16f52f5e66b43e2c36177c309ac32b72c`. Its status is
`identity-and-operation-checks-passed-not-qualified`: the checks below ran and
passed or refused as intended, and they qualify no claim on their own. No
independent review of this exact cut has happened, and no Product-owner
acceptance of the disposition record is recorded.

The manager is 3.3.0-rc.27's with its version moved, its `--help` epilog
and its bootstrap refusal printing `--definition`: `cli.py`,
`product_definition.py` and the refusal `test_toolchain.py` expects change.
The payload is rc.27's with the version moved and the repairs made after an
independent review of rc.27: `git diff 49439ac73 66f69ec16` over
`specification_methodology/v2` and
`specification_methodology/v3/build_tenants` holds the five version
lines, the manager's two printed forms, the `--definition` forms of
`standards/SPEC_METHOD.md`, Citing and checking,
`standards/SDLC_DEFAULTS.md`, Verification and stopping, and the
stdo-review, stdo-ticket and stdo-work skills, the release note's added
sentences and recounted Size table, and the frame pages,
`standards/frames/FRAME_INPUTS.json` and the frame index regenerated on
the two standards (commits `2883e2927`, `96c7f292c` and `16565bcef`). The
same commits repair `releases/3.3.0-rc.27/MIGRATION.md` and re-enter
Purpose Context's rules W14, W33 and W41. The cut ran rc.27's procedure
once, its scripts moved one candidate on
(`…-3.3-candidates/rc.28/scripts/`). Each group's command records
(`COMMANDS.json`, each command's stdout and stderr) are kept outside the
repository, in `…-3.3-candidates/rc.28-work/records/<group>/` (T-009 row
12q). "Equals rc.27's" means line for line once versions, 40- and 64-hex
identities, short digests, scratch paths and test timings are written alike
(`rc.28-work/compare_groups.py`, `compare_dirs.py`), rc.27's records read
from `rc.27-work/records/`.

| Obligation | Observed evidence and limit |
|---|---|
| Source freeze and package | `method/`: 98 files froze (inventory `85e2971d…65304`); the package check is valid; 137 frame tests, the frame check over 15 declarations and the link check over 81 files and 6,686 relative links pass; 27 cohort-tool tests pass. The inventory differs from rc.27's in 14 members: the two plugin manifests by the version alone; `release/release-note.md` by the version and its repairs; the three skills, `standards/SPEC_METHOD.md` and `standards/SDLC_DEFAULTS.md` by the repairs; `standards/README.md`, `standards/frames/FRAME_INPUTS.json` and four frame pages (`bootstrap`, `candidate-evaluate`, `member-build-assess`, `ticket-build`) by regenerated sizes and digests alone. |
| Source close checks | `close/`: the payload's reference check is 0 breaches and 0 notes in 79 files; `proof.py` resolves 6,729 references with 0 unresolved; no frame is over a limit (largest read-first 19,844 bytes of 20,000, adopt-alone 43,996 of 44,000, both ticket-build); a new project is a predicate with 0 breaches. |
| Manager tests | `manager-tests/`: 48, 7 and 8 tests pass. `manager-suite/`, outside this record's groups: 598 tests pass on the worktree at commit B, whose `v2` equals the freeze's. |
| Native cut, manager, installs | `native-commands/`, `manager/`, `install-1/`, `install-2/`: the tag exists only in this cut's private clones; both stores install and verify manifest `a63699cb…f9b07`; the constraints asset is byte-equal to rc.27's. |
| Every other group | `cases/`, `recipe/`, `recipe-python/`, `recipe-python-manager/`, `bootstrap/`, `moved/`, `moved-rc10/`, `agent-route/`, `repairs/`, `measures/`, `tools/`, `index/`, `pc-freeze/`, `pc-commit-b/`, `catalog/`, `compare/`, `close/`, `dispositions/`: names and exits equal rc.27's. Outputs equal but for: the wheel's and runtime's bytes and digests and a pip cache folder's random name; file times in four bootstrap state listings; a scratch folder's random name in one tool test's refusal; the frame sizes, from the two repaired standards (ticket-build adopt-alone 43,996 and read-first 19,844, against 43,918 and 19,766); the payload's words (325,816, against 325,680) and the standards' (292,134, against 292,122); the members compared with rc.27's (84 equal and 14 differing, against 93 and 5); and the rekey's and derivation's counts (249 conserved and 100 superseded, against 251 and 98; fingerprint changed, read again and restated 73, 77 and 38, against 71, 74 and 31). The link checks', `proof.py`'s and the package check's counts equal rc.27's. |
| Install checks 1 to 5, reproductions, scope and increment probes | Run once on the installed cut, in scratch; every common output file equals rc.27's recorded output (26, 4, 27 and 1,269 files, and the old-shape record). The increment probes' one fixture repository, `reviewer-cases/w-record-cut-by-hand`, differs in its `.git` folder alone, as at rc.27: its commit's time and its committed `stdo_default.json`, which names the cut's version, repository and manifest digest. |
| Successor dispositions | `PREDECESSOR_DISPOSITIONS.json`: 365 claims (249 conserved, 100 superseded, 16 intentionally removed) and 382 conserved by rule; each names its authority: 284 a rule of the method, 62 a recorded owner decision, 6 a mechanical fact, 13 none found, for the owner. Two dispositions differ from rc.27's: stdo-review's Evaluate and stdo-ticket's Procedure, conserved at rc.27, are superseded, each gaining the obligation to run the reference check, on SPEC_METHOD, Citing and checking. 20 statements differ: 9 by the version alone and 11 beyond it. 17 authorities differ, each in a form `rc.28-work/compare_dispositions.py` allows: the release note's Corrected method extends its part not covered; COORDINATED_HANDOFF's Review Flow From The Selected Basis and eight frame tasks take the fourth form over their rc.27 authority, kept byte for byte; five frame tasks add REFERENCE_FRAME, Minimal frame declaration to P1-a; the two skill sections move from SPEC_METHOD, Reference binding to Citing and checking. |
| Measures | `measures/`: the payload is 325,816 words in 80 files, the standards 292,134 in 67, the frames 8,903 in 15; the frames as at rc.27. |

Not qualified by this record: frame qualification; any context index; any
platform other than macOS arm64 with CPython 3.13; network publication, the
atomic ref transaction and public readback (none ran); the successor
dispositions (no acceptance recorded); independent review of this exact
cut; the companion archives (packaged from commit B, bound by
digest only in the final mode of the cohort tool); whole-method
qualification, human exact-cut acceptance and consumer adoption.

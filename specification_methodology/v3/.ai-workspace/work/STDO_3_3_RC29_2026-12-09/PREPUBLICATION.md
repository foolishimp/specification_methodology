# 3.3.0-rc.29 prepublication scope

This file records what the build checked on the private cut 3.3.0-rc.29
before any publication decision. The cut is native commit
`deb75b38e7465f19c5a8ed6c878e94c95dc17ce6`, tag object
`7a0a2249628679116a66c4ec9ee518887bbb374d`, built from the frozen source
`30435b966b9b4ce322d14cbde9de1017e8aec446`. Its status is
`identity-and-operation-checks-passed-not-qualified`: the checks below ran and
passed or refused as intended, and they qualify no claim on their own. No
independent review of this exact cut has happened. The owner settled twelve
of rc.28's thirteen open dispositions and re-entered one (T-009, row 12y);
no acceptance of the disposition record as a whole is recorded.

The manager is 3.3.0-rc.28's with only its version moved. The payload is
rc.28's with the version moved and the repair of the disposition the owner
re-entered: `git diff 66f69ec16 30435b966` over
`specification_methodology/v2` and
`specification_methodology/v3/build_tenants` holds the five version lines,
frame `member-build-assess`'s task, which again ends "without self-review
standing in for independent review", that task's row in the frame table of
`standards/README.md` and `standards/frames/FRAME_INPUTS.json` regenerated,
and the release note's Size table recounted, 8 files (commit `bf21b9af7`).
`claim_authority.py` carries the owner's word of row 12y (commit
`20426c254`). The cut ran rc.28's procedure once, its scripts moved one
candidate on (`…-3.3-candidates/rc.29/scripts/`). Each group's command
records (`COMMANDS.json`, each command's stdout and stderr) are kept outside
the repository, in `…-3.3-candidates/rc.29-work/records/<group>/` (T-009
row 12q). "Equals rc.28's" means line for line once versions, 40- and 64-hex
identities, short digests, scratch paths and test timings are written alike
(`rc.29-work/compare_groups.py`, `compare_dirs.py`), rc.28's records read
from `rc.28-work/records/`.

| Obligation | Observed evidence and limit |
|---|---|
| Source freeze and package | `method/`: 98 files froze (inventory `5646389a…7aac3`); the package check is valid; 137 frame tests, the frame check over 15 declarations and the link check over 81 files and 6,686 relative links pass; 27 cohort-tool tests pass. The inventory differs from rc.28's in 6 members, 92 equal (`compare/`): the two plugin manifests by the version alone; `release/release-note.md` by the version and its Size table; `standards/frames/member-build-assess.md` by the repair; `standards/README.md` and `standards/frames/FRAME_INPUTS.json` by the frame's regenerated row, sizes and digests. |
| Source close checks | `close/`: the payload's reference check is 0 breaches and 0 notes in 79 files; `proof.py` resolves 6,729 references with 0 unresolved; no frame is over a limit (largest read-first 19,844 bytes of 20,000, adopt-alone 43,996 of 44,000, both ticket-build, as at rc.28); a new project is a predicate with 0 breaches. |
| Manager tests | `manager-tests/`: 48, 7 and 8 tests pass. `manager-suite/`, outside this record's groups: 598 tests pass on the worktree at commit B, whose `v2` equals the freeze's. |
| Native cut, manager, installs | `native-commands/`, `manager/`, `install-1/`, `install-2/`: the tag exists only in this cut's private clones; both stores install and verify manifest `df832225…4cb566`; the constraints asset is byte-equal to rc.28's; the wheel, the runtime and both companion archives differ from rc.28's by the version alone (`rc.29-work/compare_assets.py`). |
| Every other group | `cases/`, `recipe/`, `recipe-python/`, `recipe-python-manager/`, `bootstrap/`, `moved/`, `moved-rc10/`, `agent-route/`, `repairs/`, `measures/`, `tools/`, `index/`, `pc-freeze/`, `pc-commit-b/`, `catalog/`, `compare/`, `close/`, `dispositions/`: names and exits equal rc.28's. Outputs equal but for: the wheel's and runtime's bytes and digests and a pip cache folder's random name; file times in four bootstrap state listings; a scratch folder's random name in one tool test's refusal; the payload's words (325,830, against 325,816), the standards' (292,148, against 292,134) and the frames' (8,910, against 8,903), and `member-build-assess.md`'s words and bytes; and the members compared with rc.28's (92 equal and 6 differing, against 84 and 14). The frame sizes, the rekey's and derivation's counts (249 conserved, 100 superseded, 16 removed; fingerprint changed, read again and restated 73, 77 and 38), the link checks', `proof.py`'s and the package check's counts equal rc.28's. |
| Install checks 1 to 5, reproductions, scope and increment probes | Run once on the installed cut, in scratch; every common output file equals rc.28's recorded output (26, 4, 27 and 1,305 of 1,306 files, and the old-shape record's 15). The increment probes' one differing file is in one fixture repository's `.git` folder, `reviewer-cases/w-record-cut-by-hand`, which differs as at rc.28: its index, its objects, its commit's time and its committed `stdo_default.json`, which names the cut's version, repository and manifest digest. |
| Successor dispositions | `PREDECESSOR_DISPOSITIONS.json`: 365 claims (249 conserved, 100 superseded, 16 intentionally removed) and 382 conserved by rule; each names its authority: 284 a rule of the method, 75 a recorded owner decision, 6 a mechanical fact, none "for the owner". No disposition differs from rc.28's. 11 statements differ: 10 by the version alone and one beyond it, frame `member-build-assess`'s task, restated on the repaired task. 13 authorities differ, each in a form `rc.29-work/compare_dispositions.py` allows: the twelve the owner accepted cite row 12y, name the accepted part and repeat their rc.28 authority byte for byte after "the rest stands on"; `member-build-assess`'s task, whose successor now changes mood alone, stands on P1-a with REFERENCE_FRAME, Minimal frame declaration, as the five other such frame tasks do. |
| Measures | `measures/`: the payload is 325,830 words in 80 files, the standards 292,148 in 67, the frames 8,910 in 15; `member-build-assess.md` 473 words and 5,143 bytes, against 466 and 5,087 at rc.28. |

Not qualified by this record: frame qualification; any context index; any
platform other than macOS arm64 with CPython 3.13; network publication, the
atomic ref transaction and public readback (none ran); the successor
dispositions as a whole (twelve changes accepted, no acceptance of the
record recorded); independent review of this exact cut; the companion
archives (packaged from commit B, bound by digest only in the final mode of
the cohort tool); whole-method qualification, human exact-cut acceptance and
consumer adoption.

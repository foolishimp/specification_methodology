# 3.3.0-rc.25 prepublication scope

This file records what the build checked on the private cut 3.3.0-rc.25
before any publication decision. The cut is native commit
`d3f192b9027c915490059a3902a10dd80b195a32`, tag object
`6066e45ed63b76aaea69d00709a77a70a13cf211`, built from the frozen source
`a09a68ce86d21c3ad370299d5dca4e83f496e121`. Its status is
`identity-and-operation-checks-passed-not-qualified`: the checks below ran and
passed or refused as intended, and they qualify no claim on their own. No
independent review of this exact cut has happened, and no Product-owner
acceptance of the disposition record is recorded.

The payload and the manager are 3.3.0-rc.24's with only the version moved:
`git diff 8f10cec43 a09a68ce8` over `specification_methodology/v2` and
`specification_methodology/v3/build_tenants` holds the five version lines
alone. The cut ran rc.24's procedure once, its scripts moved one candidate
on (`…-3.3-candidates/rc.25/scripts/`). Each group's command records
(`COMMANDS.json`, each command's stdout and stderr) are kept outside the
repository, in `…-3.3-candidates/rc.25-work/records/<group>/` (T-009 row
12q). "Equals rc.24's" means line for line once versions, 40- and 64-hex
identities, short digests, scratch paths and test timings are written alike
(`rc.25-work/compare_groups.py`, `compare_dirs.py`).

| Obligation | Observed evidence and limit |
|---|---|
| Source freeze and package | `method/`: 98 files froze (inventory `3e420278…fc25b`); the package check is valid; 137 frame tests, the frame check over 15 declarations and the link check over 81 files and 6,682 relative links pass; 27 cohort-tool tests pass. The inventory differs from rc.24's in the two plugin manifests and `release/release-note.md`, the version alone. |
| Source close checks | `close/`: the payload's reference check is 0 breaches and 0 notes in 79 files; `proof.py` resolves 6,725 references with 0 unresolved; no frame is over a limit (largest read-first 19,766 bytes, adopt-alone 43,918); a new project is a predicate with 0 breaches. |
| Manager tests | `manager-tests/`: 48, 7 and 8 tests pass. `manager-suite/`, outside this record's groups: 598 tests pass on the worktree at commit B, whose `v2` equals the freeze's. |
| Native cut, manager, installs | `native-commands/`, `manager/`, `install-1/`, `install-2/`: the tag exists only in this cut's private clones; both stores install and verify manifest `3cf55e36…b1fe3`; the constraints asset is byte-equal to rc.24's. |
| Every other group | `cases/`, `recipe/`, `recipe-python/`, `recipe-python-manager/`, `bootstrap/`, `moved/`, `moved-rc10/`, `agent-route/`, `repairs/`, `measures/`, `tools/`, `index/`, `pc-freeze/`, `pc-commit-b/`, `catalog/`, `compare/`: names and exits equal rc.24's; outputs equal but for the version label in command names, the wheel's and runtime's bytes and digests, file times in four bootstrap state listings, the records directory's date, and the freeze catalog, which lists the indexes the freeze holds (rc.24's build). |
| Install checks 1 to 5, reproductions, scope and increment probes | Run once on the installed cut, in scratch; every common output file equals rc.24's recorded output (26, 4, 27 and 81 files, and the old-shape record). |
| Successor dispositions | `PREDECESSOR_DISPOSITIONS.json`: 365 claims (251 conserved, 98 superseded, 16 intentionally removed) and 382 conserved by rule; each names its authority: 285 a rule of the method, 61 a recorded owner decision, 6 a mechanical fact, 13 none found, for the owner. No disposition differs from rc.24's; 10 statements differ, by the version alone. |
| Measures | `measures/`: the payload is 325,197 words in 80 files, the standards 292,122 in 67, the frames 8,903 in 15, as at rc.24. |

Not qualified by this record: frame qualification; any context index; any
platform other than macOS arm64 with CPython 3.13; network publication, the
atomic ref transaction and public readback (none ran); the successor
dispositions (no acceptance recorded); independent review of this exact
cut; the companion archives (packaged from commit B, bound by digest only
in the final mode of the cohort tool); whole-method qualification, human
exact-cut acceptance and consumer adoption.

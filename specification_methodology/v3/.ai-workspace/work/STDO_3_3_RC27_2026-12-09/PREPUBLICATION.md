# 3.3.0-rc.27 prepublication scope

This file records what the build checked on the private cut 3.3.0-rc.27
before any publication decision. The cut is native commit
`97350ec2757630f930a9242088bee1994e5c74be`, tag object
`b973012f46568be0dce2fbd07278eac290fb3659`, built from the frozen source
`49439ac73544102ab4d1de4194a2fd1008629953`. Its status is
`identity-and-operation-checks-passed-not-qualified`: the checks below ran and
passed or refused as intended, and they qualify no claim on their own. No
independent review of this exact cut has happened, and no Product-owner
acceptance of the disposition record is recorded.

The manager is 3.3.0-rc.26's with only the version moved. The payload is
rc.26's with the version moved and three pages repaired:
`git diff 325548eec 49439ac73` over `specification_methodology/v2` and
`specification_methodology/v3/build_tenants` holds the five version lines
and the repairs of `plugins/spec/references/GETTING_STARTED.md`,
`plugins/spec/skills/stdo-work/SKILL.md` and `release/release-note.md`
(commits `c26289570`, `425b08ca2`, `dc12a1692` and `5d0854f5a`). The same
commits repair STDO Skills' `GETTING_STARTED.md` and
`scripts/INSTALLATION.md`, which reach a user only in the Skills archive.
The cut ran rc.26's procedure once, its scripts moved one candidate on
(`…-3.3-candidates/rc.27/scripts/`). Each group's command records
(`COMMANDS.json`, each command's stdout and stderr) are kept outside the
repository, in `…-3.3-candidates/rc.27-work/records/<group>/` (T-009 row
12q). "Equals rc.26's" means line for line once versions, 40- and 64-hex
identities, short digests, scratch paths and test timings are written alike
(`rc.27-work/compare_groups.py`, `compare_dirs.py`), rc.26's records read
from `rc.26-work/records/`.

| Obligation | Observed evidence and limit |
|---|---|
| Source freeze and package | `method/`: 98 files froze (inventory `bae98884…71253`); the package check is valid; 137 frame tests, the frame check over 15 declarations and the link check over 81 files and 6,686 relative links pass; 27 cohort-tool tests pass. The inventory differs from rc.26's in five members: the two plugin manifests by the version alone, and `references/GETTING_STARTED.md`, `skills/stdo-work/SKILL.md` and `release/release-note.md` by the version and the repairs. |
| Source close checks | `close/`: the payload's reference check is 0 breaches and 0 notes in 79 files; `proof.py` resolves 6,729 references with 0 unresolved; no frame is over a limit (largest read-first 19,766 bytes, adopt-alone 43,918); a new project is a predicate with 0 breaches. |
| Manager tests | `manager-tests/`: 48, 7 and 8 tests pass. `manager-suite/`, outside this record's groups: 598 tests pass on the worktree at commit B, whose `v2` equals the freeze's. |
| Native cut, manager, installs | `native-commands/`, `manager/`, `install-1/`, `install-2/`: the tag exists only in this cut's private clones; both stores install and verify manifest `c56a0417…c46ab`; the constraints asset is byte-equal to rc.26's. |
| Every other group | `cases/`, `recipe/`, `recipe-python/`, `recipe-python-manager/`, `bootstrap/`, `moved/`, `moved-rc10/`, `agent-route/`, `repairs/`, `measures/`, `tools/`, `index/`, `pc-freeze/`, `pc-commit-b/`, `catalog/`, `compare/`: names and exits equal rc.26's. Outputs equal but for: the wheel's and runtime's bytes and digests and a pip cache folder's random name; file times in four bootstrap state listings; a scratch folder's random name in one tool test's refusal; the link checks' counts (6,686 relative links and 6,396 with a fragment, against 6,682 and 6,392) and `proof.py`'s (6,729 references, against 6,725), the repaired pages' links; the package check's inventory digest, its count of checked local references (7,519, against 7,515) and one advisory signal's line in `GETTING_STARTED.md` (1,031, against 980); the payload's words (325,680, against 325,197); the members compared with rc.26's (93 equal and 5 differing, against 95 and 3); and the rekey's counts of claims whose fingerprint changed, read again and restated (71, 74 and 31, against 67, 70 and 27). |
| Install checks 1 to 5, reproductions, scope and increment probes | Run once on the installed cut, in scratch; every common output file equals rc.26's recorded output (26, 4, 27 and 1,269 files, and the old-shape record). The increment probes' one fixture repository, `reviewer-cases/w-record-cut-by-hand`, differs in its `.git` folder alone: its commit's time and its committed `stdo_default.json`, which names the cut's version, repository and manifest digest. |
| Successor dispositions | `PREDECESSOR_DISPOSITIONS.json`: 365 claims (251 conserved, 98 superseded, 16 intentionally removed) and 382 conserved by rule; each names its authority: 285 a rule of the method, 70 a recorded owner decision, 6 a mechanical fact, 4 none found, for the owner. No disposition differs from rc.26's. 18 statements differ: 10 by the version alone and 8, the sections of the repaired pages, beyond it. Each of the 4 names the part no rule or recorded decision covers and keeps, byte for byte, the authority it had at rc.26 for the rest. |
| Measures | `measures/`: the payload is 325,680 words in 80 files, the standards 292,122 in 67, the frames 8,903 in 15; the standards and the frames as at rc.26. |

Not qualified by this record: frame qualification; any context index; any
platform other than macOS arm64 with CPython 3.13; network publication, the
atomic ref transaction and public readback (none ran); the successor
dispositions (no acceptance recorded); independent review of this exact
cut; the companion archives (packaged from commit B, bound by
digest only in the final mode of the cohort tool); whole-method
qualification, human exact-cut acceptance and consumer adoption.

# 3.3.0-rc.30 prepublication scope

This file records what the build checked on the private cut 3.3.0-rc.30
before any publication decision. The cut is native commit
`a6a37eddaacb5baef2b4e00ebf4b0047ded9dd01`, tag object
`c8e2b70d31db3d552c524c4da37939f5d2c6b062`, built from the frozen source
`3e80f5d6871e982128dce7be21b6da6d311f6280`. Its status is
`identity-and-operation-checks-passed-not-qualified`: the checks below ran and
passed or refused as intended, and they qualify no claim on their own. No
independent review of this exact cut has happened, and no acceptance of the
disposition record as a whole is recorded.

The manager is 3.3.0-rc.29's with only its version moved. The payload is
rc.29's with the version moved and the release note's Moving an existing
Product repaired after an independent review of rc.29 (A1, commit
`7b171e7a5`): step 1 runs `stdo sync --definition <definition>` first and
gives the adoption with `--accept-plan-sha256 <digest>`, step 4 names a 3.1.0
definition's entry point by its uri, step 5 gives the `adopted` value, and
the Size table is recounted. `git diff 30435b966 3e80f5d68` over
`specification_methodology/v2` and
`specification_methodology/v3/build_tenants` holds the five version lines and
that repair, 5 files. The release's migration page carries the same repair.
The derivation tests each statement that a text is kept byte for byte against
the two trees, or declares it with its reason, and refuses when one fails
(`step7b/byte_claims.py`, `935e537d0`; A2 of the review). The cut ran rc.29's
procedure once, its scripts moved one candidate on
(`…-3.3-candidates/rc.30/scripts/`), with one new step, `s8h`. Each group's
command records (`COMMANDS.json`, each command's stdout and stderr) are kept
outside the repository, in `…-3.3-candidates/rc.30-work/records/<group>/`
(T-009 row 12q). "Equals rc.29's" means line for line once versions, 40- and
64-hex identities, short digests, scratch paths and test timings are written
alike (`rc.30-work/compare_groups.py`, `compare_dirs.py`), rc.29's records
read from `rc.29-work/records/`.

| Obligation | Observed evidence and limit |
|---|---|
| Source freeze and package | `method/`: 98 files froze (inventory `6c4115a5…be02e`); the package check is valid; 137 frame tests, the frame check over 15 declarations and the link check over 81 files and 6,686 relative links pass; 27 cohort-tool tests pass. The inventory differs from rc.29's in 3 members, 95 equal (`compare/`): the two plugin manifests by the version alone, and `release/release-note.md` by the version, the repaired Moving an existing Product and its Size table. |
| Source close checks | `close/`: the payload's reference check is 0 breaches and 0 notes in 79 files; `proof.py` resolves 6,729 references with 0 unresolved; no frame is over a limit (largest read-first 19,844 bytes of 20,000, adopt-alone 43,996 of 44,000, both ticket-build, as at rc.29); a new project is a predicate with 0 breaches. |
| Manager tests | `manager-tests/`: 48, 7 and 8 tests pass. `manager-suite/`: 598 tests pass on the worktree at commit B, whose `v2` equals the freeze's. |
| Native cut, manager, installs | `native-commands/`, `manager/`, `install-1/`, `install-2/`: the tag exists only in this cut's private clones; both stores install and verify manifest `8c0bcb30…149c`; the constraints asset is byte-equal to rc.29's; the wheel, the runtime and both companion archives differ from rc.29's by the version alone (`rc.30-work/compare_assets.py`). |
| Moved across version lines (new) | `moved-lines/`, 43 commands: a Product governed on 3.1.0, in its own store, moved to this cut by the steps the migration page and the installed release note print, in a fresh store that holds this cut alone, as New Project's launcher leaves a user. Before step 1's sync the adoption dry run is refused, exit 2, "STDO release is not installed: v3.1.0-rc.3", as intended; each printed command form is found in both pages before it runs; after step 1 the definition names this cut's basis and selector; step 2 measures and reports the entry point's ordinal breach; after steps 3 to 5 the check is a predicate with 0 breaches; bootstrap and `status --verify` pass. The line's selector tag is a harness stand-in in this cut's private repository. |
| Every other group | `cases/`, `recipe/`, `recipe-python/`, `recipe-python-manager/`, `bootstrap/`, `moved/`, `moved-rc10/`, `agent-route/`, `repairs/`, `measures/`, `tools/`, `index/`, `pc-freeze/`, `pc-commit-b/`, `catalog/`, `compare/`, `close/`, `dispositions/`: names and exits equal rc.29's, but that `dispositions/` adds `derive-refuses-rc29-judgments` (exit 2, refused as intended). Outputs equal but for: the wheel's and runtime's bytes and digests; file times in four bootstrap state listings; a scratch folder's random name in one tool test's refusal; the records directory's date in the freeze record's path; the payload's words (325,917, against 325,830); the members compared with rc.29's (95 equal and 3 differing, against 92 and 6); the rekey's counts (fingerprint changed 73, read again 115 and restated 89, against 73, 77 and 38); and the derivation's byte-claim figures, new at this cut. The frame sizes, the dispositions' counts, the link checks', `proof.py`'s and the package check's counts equal rc.29's. |
| Install checks 1 to 5, reproductions, scope and increment probes | Run once on the installed cut, in scratch; every common output file equals rc.29's recorded output (26, 4, 27 and 1,305 of 1,306 files, and the old-shape record's 15). The increment probes' one differing file is in one fixture repository's `.git` folder, `reviewer-cases/w-record-cut-by-hand`, which differs as at rc.29: its index, its objects, its commit's time and its committed `stdo_default.json`, which names the cut's version, repository and manifest digest. |
| Successor dispositions | `PREDECESSOR_DISPOSITIONS.json`: 365 claims (249 conserved, 100 superseded, 16 intentionally removed) and 382 conserved by rule; each names its authority: 284 a rule of the method, 75 a recorded owner decision, 6 a mechanical fact, none "for the owner". No disposition and no authority differs from rc.29's. 70 statements differ: 9 by the version alone, and 61 restated after the independent review of rc.29, each equal to the statement `rc.30-work/make_rc30_block.py` wrote (`rc.30-work/compare_dispositions.py`). The derivation tested 102 candidate sentences that say a text is kept byte for byte: 57 tested and holding, 45 declared with their reason, 0 failing. With rc.29's own judgments it refuses, exit 2: 40 byte claims fail, and it writes nothing. |
| Measures | `measures/`: the payload is 325,917 words in 80 files, the standards 292,148 in 67, the frames 8,910 in 15; the standards and frames as at rc.29. |

Not qualified by this record: frame qualification; any context index; any
platform other than macOS arm64 with CPython 3.13; network publication, the
atomic ref transaction and public readback (none ran); the successor
dispositions as a whole (no acceptance of the record recorded); independent
review of this exact cut; the companion archives (packaged from commit B,
bound by digest only in the final mode of the cohort tool); the Products
moved in this cut's directory; whole-method qualification, human exact-cut
acceptance and consumer adoption.

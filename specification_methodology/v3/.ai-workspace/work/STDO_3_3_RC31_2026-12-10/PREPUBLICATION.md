# 3.3.0-rc.31 prepublication scope

This file records what the build checked on the private cut 3.3.0-rc.31
before any publication decision. The cut is native commit
`1e5e757717b4e301b30ee3b955d0307d5cfff627`, tag object
`6ecc472e1a0b1e487cbbb88eb2f1befe5de2f291`, built from the frozen source
`8772eee24d3eaeee6a776993982f37b7dbb28718`. Its status is
`identity-and-operation-checks-passed-not-qualified`: the checks below ran and
passed or refused as intended, and they qualify no claim on their own. No
independent assessment of this exact cut is accepted, and no acceptance of
the disposition record as a whole is recorded.

The manager is 3.3.0-rc.30's with only its version moved. The payload is
rc.30's with the version moved and three family-table citations that had
dropped a paragraph the predecessor cited by its place restored by name after
an independent review of rc.30 (SPEC_METHOD F11-R4, TRAVERSAL_OCCURRENCE
F19-R9, WORLD_MODEL F21-R6; T-009 row 12ab, commit `bb8011ea1`): three frame
pages, `FRAME_INPUTS.json` and the frame index are regenerated and the release
note's Size table is recounted. `git diff 3e80f5d68 8772eee24` over
`specification_methodology/v2` and
`specification_methodology/v3/build_tenants` holds the five version lines and
that repair, 13 files. The derivation fails a statement that states the text
of a cited element or part (`step7b/byte_claims.py`, `cedcb427e`; A3 of the
review). The cut ran rc.30's procedure once, its scripts moved one candidate
on (`…-3.3-candidates/rc.31/scripts/`). Each group's command records
(`COMMANDS.json`, each command's stdout and stderr) are kept outside the
repository, in `…-3.3-candidates/rc.31-work/records/<group>/` (T-009 row
12q). "Equals rc.30's" means line for line once versions, 40- and 64-hex
identities, short digests, scratch paths and test timings are written alike
(`rc.31-work/compare_groups.py`, `compare_dirs.py`), rc.30's records read
from `rc.30-work/records/`.

| Obligation | Observed evidence and limit |
|---|---|
| Source freeze and package | `method/`: 98 files froze (inventory `15085bc5…efb3`); the package check is valid; 137 frame tests, the frame check over 15 declarations and the link check over 81 files and 6,686 relative links pass; 27 cohort-tool tests pass. The inventory differs from rc.30's in 11 members, 87 equal (`compare/`): the two plugin manifests by the version alone, `release/release-note.md` by the version and its Size table, and the eight members of the repair: `standards/README.md`, `SPEC_METHOD.md`, `TRAVERSAL_OCCURRENCE.md`, `WORLD_MODEL.md`, `frames/FRAME_INPUTS.json`, `frames/binding.md`, `frames/dm-task-d.md` and `frames/traversal-task-f.md`. |
| Source close checks | `close/`: the payload's reference check is 0 breaches and 0 notes in 79 files; `proof.py` resolves 6,729 references with 0 unresolved; no frame is over a limit (largest read-first 19,844 bytes of 20,000, adopt-alone 43,996 of 44,000, both ticket-build, as at rc.30); a new project is a predicate with 0 breaches. |
| Manager tests | `manager-tests/`: 48, 7 and 8 tests pass. `manager-suite/`: 598 tests pass on the worktree at commit B, whose `v2` equals the freeze's. |
| Native cut, manager, installs | `native-commands/`, `manager/`, `install-1/`, `install-2/`: the tag exists only in this cut's private clones; both stores install and verify manifest `24e5de0c…4d6e`; the constraints asset is byte-equal to rc.30's; the wheel, the runtime and both companion archives differ from rc.30's by the version alone (`rc.31-work/compare_assets.py`). |
| Moved across version lines | `moved-lines/`, 43 commands: a Product governed on 3.1.0, in its own store, moved to this cut by the steps the migration page and the installed release note print, in a fresh store that holds this cut alone. Before step 1's sync the adoption dry run is refused, exit 2, "STDO release is not installed: v3.1.0-rc.3", as intended; each printed command form is found in both pages before it runs; step 2 reports the entry point's ordinal breach; after steps 3 to 5 the check is a predicate with 0 breaches; bootstrap and `status --verify` pass. Names, exits and outputs equal rc.30's. |
| Every other group | `cases/`, `recipe/`, `recipe-python/`, `recipe-python-manager/`, `bootstrap/`, `moved/`, `moved-rc10/`, `agent-route/`, `repairs/`, `measures/`, `tools/`, `index/`, `pc-freeze/`, `pc-commit-b/`, `catalog/`, `compare/`, `close/`, `dispositions/`: names and exits equal rc.30's, but that `dispositions/` runs `derive-refuses-rc30-judgments` in place of `derive-refuses-rc29-judgments` (exit 2, refused as intended). Outputs equal but for: the wheel's and runtime's bytes and digests; file times in four bootstrap state listings; a scratch folder's random name in one tool test's refusal; the payload's words (325,943, against 325,917) and the standards' (292,174, against 292,148); the members compared with rc.30's (87 equal and 11 differing, against 95 and 3); the rekey's counts (fingerprint changed 76, read again 140 and restated 114, against 73, 115 and 89); the refusal of the predecessor's judgments (76 byte claims failing, against 40); and the offset at which `cmp` first finds the two conserved-by-rule records differ (character 621, against 610), the rule text being 11 characters longer. The frames' words, the frame sizes, the dispositions' counts, the link checks', `proof.py`'s and the package check's counts equal rc.30's. |
| Install checks 1 to 5, reproductions, scope and increment probes | Run once on the installed cut, in scratch; every common output file equals rc.30's recorded output (26, 4, 27 and 1,305 of 1,306 files, and the old-shape record's 15). The increment probes' one differing file is in one fixture repository's `.git` folder, `reviewer-cases/w-record-cut-by-hand`, which differs as at rc.30. |
| Successor dispositions | `PREDECESSOR_DISPOSITIONS.json`: 365 claims (249 conserved, 100 superseded, 16 intentionally removed) and 382 conserved by rule; each names its authority: 281 a rule of the method, 78 a recorded owner decision, 6 a mechanical fact, none "for the owner". No disposition differs from rc.30's. Three authorities differ, each the one `claim_authority.py` gives on T-009 row 12ab (a changed citation the owner ruled names the same element as before), with rc.30's authority kept after it. 61 statements differ: 10 by the version alone, and 51 restated after the independent review of rc.30, each equal to the statement `rc.31-work/make_rc31_block.py` wrote (`rc.31-work/compare_dispositions.py`). Each conserved-by-rule record carries the rule text of row 12ab item (3). The derivation tested 125 candidate sentences that say a text is kept byte for byte: 57 tested and holding, 68 declared with their reason, 0 failing. With rc.30's own judgments it refuses, exit 2: 76 byte claims fail, and it writes nothing. |
| Measures | `measures/`: the payload is 325,943 words in 80 files, the standards 292,174 in 67, the frames 8,910 in 15; the frames as at rc.30. |

Not qualified by this record: frame qualification; any context index; any
platform other than macOS arm64 with CPython 3.13; network publication, the
atomic ref transaction and public readback (none ran); the successor
dispositions as a whole (no acceptance of the record recorded); independent
review of this exact cut; the companion archives (packaged from commit B,
bound by digest only in the final mode of the cohort tool); the Products
moved in this cut's directory; whole-method qualification, human exact-cut
acceptance and consumer adoption.

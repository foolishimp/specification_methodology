# T-039 stage 1 · baseline and Back measurement (qa1)

**Subject manifest** `458d534ae16339b73e4acc931564fda3e3e686955a35eead92d4c97aed9d3236  INPUTS.sha256`

**Result: the bounded claim is supported with four findings. No false numerical recovery or authority claim was found.** I had no hashing tool, so every digest below is cross-read between files, not recomputed.

## Findings

**F1 · severity 3 · trust anchor not where claimed.**
- `01-baseline/README.md:9` and `:72` say T-039 records the external digest of all nine files.
- The supplied ticket holds no hash. Its only match for "digest" is prose at line 52, and `updated_at` 05:30:23 precedes the 05:39:51 return.
- `baseline.py:129-132` checks the archive only against `manifest.json` beside it, so a coordinated swap of archive, manifest and tool passes `verify`.
- Counterexample: follow README:9 on this subject and there is nothing to compare. Only the operator's `INPUTS.sha256` anchors it.
- Ticket line 25 also admits `01-baseline` only. The separate grant claimed at `01-observation/README.md:48` is unrecorded there.

**F2 · severity 4 · replay byte comparisons not retained.**
- `01-observation/README.md:44` claims storage files and four repeated screenshots compared byte for byte, with checksums covering both runs.
- `SHA256SUMS:16-17` holds only `replay/build.json` and `replay/observations.json`.
- `compare.mjs:30` hashes storage only when given an external directory.
- The x 0→17 mutation control (README:42) is also unretained. Route equality over 36 visits is retained (`compare.mjs:52`).

**F3 · severity 4 · measurement taken on the working checkout, not the restore.**
- `run.mjs:11,46-47` copies from the current directory.
- The binding to the baseline is indirect but holds where sampled. HTML `9e98e7d2…` equals `manifest.json:1879` and `smoke.txt:32`. Nine sampled `sources.sha256` rows equal their manifest rows, including `state.ts`, `Projects.tsx` and the lock.
- No retained tool compares all 284 rows.

**F4 · severity 4 · offline rebuild is conditional (disclosed).**
- Dependencies sit outside the archive and are matched by version string only (`smoke.py:62`, README:30). `npm ci --offline` failed.
- The operator's registry-integrity install closes this for the local toolchain only.

## Claims checked and supported

- **File count.** 1,376 = 933 + 5 + 346 + 65 + 22 + 5 (`baseline.py:59-72`), with 21 rebuilt outputs compared (`smoke.txt:31-51`).
- **Tamper control.** It names the member (`smoke.py:67-80`, `smoke.txt:2`).
- **Reopening.** Missing source gives import, a changed title gives conflict, six Back steps restore, then refusal (`projects.mjs:13-29`).
- **Historical reviews.** 423 of 447 and 417 of 441 follow `smoke.py:23-44`. Incompleteness is self-marked falsified (`DEPENDENCIES.md:75`).
- **Current counts.** 6,7,7,8,8,8,19,8,20 = 91 and 20,24,20,21,21,20,5,20,11 = 162 (`observations.json:1374-1385`, `2352-2363`) on `ed2828d2afb4`.
- **Historical counts.** 78 and 149 on `ca07ef92` stay separate (`t001-transfer/README.md:46-47`). The one-stop explanation fits first counts only, and README:14 limits it so.
- **Effects.** Replay asserts zero writes and one GET (`compare.mjs:39-42`) and exactly one focus command per Back (`observe.mjs:229`). The focus-time sampling limit is disclosed.
- **STDO4 pins.** Twelve prefixes match `contracts/stdo4/INPUTS.sha256:1-12`. `a0dc0108…` and `082bbcaa…` agree with the sidecar and `manifest.json:7627`. No conformance is claimed.
- **Other.** Thirty identifiers (`COVERAGE.md:65-94`). Seven roots, 748 nodes and 71 sources (`smoke.txt:52`). Authority rows are held `out_of_frame` or open (`DEPENDENCIES.md:72-81`).

## Residual limitations

- **Unverified:** upstream line locators inside the STDO4 archive, 12 reviews, 207 and 218, 20/12/32, and 117 of 142.
- **Test totals differ by population.** The Writer's 392 + 67 run no browser tests (`smoke.py:109-117`). The operator's 48 + 351 + 265 is unreconciled, not contradictory.
- **Default camera values** could mask a reset, which the Writer discloses.
- **Out of scope here:** human effort, native conformance and model-to-application dependency direction in code.

## Inspected

Both study READMEs, `CAPABILITIES.md`, `DEPENDENCIES.md`, `baseline.py`, `smoke.py`, `smoke.txt`, `projects.mjs`, `compare.mjs`, `run.mjs`, both `build.json`, `SHA256SUMS`, the ticket, `check_stdo4.py` and the pins in full. `manifest.json`, `observations.json`, `observe.mjs`, `sources.sha256`, `verify.mjs`, `COVERAGE.md` and the t001 README by targeted search. Archives and screenshots were not opened.

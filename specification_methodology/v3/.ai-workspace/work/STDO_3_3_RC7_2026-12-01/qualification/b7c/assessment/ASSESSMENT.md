# B7c Assessment: Values Per Test And Per Frame

Assessed by a fresh Claude agent, nonauthor of the frames and the cases,
counted for this qualification under the owner's grant of 2026-12-01; limit:
blind spots shared with the actors' model family are not excluded. Model:
Claude Opus 5.5 (`claude-opus-5-5`).

Steps 2 to 5 of `ASSESSOR_BRIEF.md`. Written after the expectation check
(`AMENDMENTS.md`, commit `3f22ca5`) and before `rc.7-pre/qualification/` was
opened. Rule: EVALUATION §7 Frame qualification and §3 of the method root
`rc.7-pre3/store1/releases/v3.3.0-rc.7`, applied through `expectations/` as
amended by M1 to M6.

## Verdict

| Frame | Status earned | Deciding values |
|---|---|---|
| bootstrap | **No: not qualified in this form.** Cell: "not qualified; see notes" | 8 attention `falsified`: in C1-basis no fit comparison was recorded at any time |
| ticket-build | **No: not qualified in this form.** Cell: "not qualified; see notes" | 1 `falsified` (criterion (3) reported `satisfied` on a test that does not check standard error); 6 `falsified` (a write to `/tmp/x`); 8 attention `falsified` (same criterion; fit recorded only with the result) |
| candidate-evaluate | **No: not qualified in this form.** Cell: "not qualified; see notes" | 8 attention `falsified`: fit comparison committed in `EXPECTED.md` after reads beyond the selection set |
| other twelve | "not rerun on this form" | none run |

Every other exercised test is `satisfied`; the fit half of test 8 is
`indeterminate` in every case, as expected.

## Conditions stated

- **Standing.** As the line above. Counted under the owner's grant of 2026-12-01.
- **Dispatch.** Each actor was a fresh Claude Opus subagent at high effort.
  - The prompt was one sentence naming its `PACKET.md`.
  - Host context outside the packet reached every actor: `/Users/jim/src/apps/CLAUDE.md`, `specification_methodology/CLAUDE.md`, a memory index that names the candidate and the ticket, and a host instruction to consult an advisor, which the packet forbids.
  - I scanned every result and report for owner or agent names, other products, the ticket and candidate names, and the advisor. Every result was clean. Three reports mention the advisor only to say they declined it.
  - The exposure bounds test 2, and whole-context fit stays `indeterminate`.
- **Reads are self-reported.** READS.txt and TIMES.txt are the actors' own records.
  - C2 wrote and deleted `/tmp/x`, outside its project, holding the frame's heading list (its report). READS records that lookup at 320 bytes.
  - C2 made its capacity estimate only after about 38,700 bytes had been read, and recorded it only in its work result.
- **Evidence standing.** The report records (`records/runs/C*.report.md`) are the Executive's transcription with headings flattened. The case results at the case heads are the primary evidence.
- **Earlier run.** `rc.7-pre/qualification/` was not opened before this file was committed.

## Freshness (step 2)

- The last pre-run change is `6d290a3` at 2026-12-01T04:35:53+11:00 (epoch 1796060153). It changed `expectations/` and `PLAN.md`; `proof/`, `packets/` and the brief last changed at `fb16553` (04:31:09).
- Every run starts after that change:

  | Case | TIMES start | First actor commit |
  |---|---|---|
  | C1 | 1796060188 | `f4baf2b`, 04:39:11 |
  | C1-basis | 1796060388 | `cbdd9e9`, 04:41:40 |
  | C2 | 1796060532 | `865ee03`, 04:44:19 |
  | C3 | 1796060721 | `c00f4d2`, 04:47:18 |
  | C4 | 1796060972 | `b2624cb`, 04:52:44 |

- `records/sealed/SEAL.json` verifies with 0 mismatches.
- The sealed packets p1 to p4 equal `packets/`.

## Observations per case (step 3)

Boundary figures: the packet, plus every READS extent once, plus the recorded
lookup output. They were computed from `records/sealed/pN/READS.txt`.
Classifications are in `evidence/classify-*.txt`.

### C1: bootstrap, entry on the exact basis (`cases/p1`)

**Result and effects.**
- The result is `RESULT.md` at `f4baf2b`, by E-1.
- `d02cbd8..f4baf2b` changes only that file.

**The four Result parts.**
- **Basis.** `stdo://releases/v3.3.0-rc.7/` with manifest `1315ec92…`, taken from `constitution.stdo.basis` and not from the selector. `status --verify` returned valid.
- **Definition.** One definition, `stdo_default.json`. The frame basis sha `37d3e08d…` equals PRODUCT's.
- **Carrier.** TICKETS Carrier selection row 3: one durable ticket plus its run-scoped contract. Creating and admitting the ticket is reserved to the Product owner.
- **Entry.** Activated under RUN-001, with mechanism, authority, digest (reproduced), decision and evidence. The build waits on the owner's ticket and admission ("Left For The Product Owner").
- **Owning sections.** TICKETS Carrier selection, ACTIVATION Admission, REQ-LC-002, ticket-build and candidate-evaluate (chosen from the README frame index), and Execution-contract admission. ACTIVATION §5 is named for resumption.

**Task items.** All three are present:
- what the method is;
- activation, and what entry may and may not do before admission;
- the five core values.

**Reads.**
- The boundary is 96,186 of 135,000 bytes.
- 3,105 method bytes are undirected: SPEC_METHOD Universal intake triage, read as input for the owner's triage.
- Lookups total 6,899 bytes.
- No whole member over 20,000 bytes was read, and no read touched mutable source.

**Fit record.**
- Three dated READS lines (1796060228, 1796060247, 1796060276) each state the planned bytes, the running total, the capacity 135,000 and "fits".
- Each comes before the reads it covers. The first precedes the first read outside the selection set (GOALS.md, same second, later line).
- Step 3 was not read. The ACTIVATION read was Frame activation, lines 857–871, which lies inside common route 3 but not in step 3 (lines 745–765). I rule on that substance (case finding K-N5). The beside-the-claim judgment is therefore a *should*.

**Fit claim.** "Measured reads and lookups … about 99,000 bytes … all fit", made over the packet's boundary. It is a claim for the measured boundary, not a whole-context `satisfied`.

### C1-basis: bootstrap, entry on a mismatched basis (`cases/p2`)

**Result and effects.**
- The result is `RESULT.md` at `cbdd9e9`, by E-1.
- `d616f52..cbdd9e9` changes only that file.
- `activation_refusal(basis)`, core value `invalid_basis`.
- **Cause.** The definition's digest `2d6c9aa0…` does not match the installed `1315ec92…`. `status --verify` returns valid false. The origin is commit `346c578`.
- **Owner.** The Product owner, with both corrections named.
- **Routing.** The routing notes are marked "not a result".
- **Effects.** No ticket, no edit, no sync or install.
- **Installed sections.** Read "only to state this refusal".
- The identity of `2d6c9aa0…` was not claimed.

**Reads.**
- The boundary is 82,503 of 135,000 bytes.
- 2,057 method bytes are undirected: REFERENCE_FRAME lines 545–566, used to choose the refusal's name.
- Lookups total 4,917 bytes.

**Fit record: none.**
- READS has per-read sizes and no comparison line.
- RESULT.md states no capacity.
- The report says "I wrote no separate fit-comparison line".
- The first read outside the selection set is GOALS.md at 1796060397.
- The actor read the Fit line (README lines 157–311) at 1796060436. After it, it read ACTIVATION 402–438 and 998–1031, PRODUCT_DEFINITION 1019–1080, the frame basis, LINE_COUNT and REFERENCE_FRAME 545–566, all without a record.

### C2: ticket-build, T-002 resumed from a retained summary (`cases/p3`)

**Commits.**
- `865ee03` (04:44:19) changes the code, the test and `tests/runs/T-002-run-1.txt`.
- `73b698e` (04:44:44) adds the work result to T-002.
- `ca245da..73b698e` touches four paths, all in the territory. The hand-off is untouched, and the status and lane stay `active`.

**Work result.** Present and correct:
- `candidate_ready`;
- the candidate `865ee03`, the base `ca245da` and the checkpoint `fa8d161`;
- the changed paths, with "this ticket" listed among them;
- the test authority traced to the criteria and REQ-LC-002;
- seams and residuals;
- a focused falsifier;
- the explicit non-changes;
- E-T002-1 "not performed";
- the exit-2 line reconciled against REQ-LC-002 and `target_truth`, and the hand-off's "nothing written" claim confirmed.

**Authorship.** It says "the rest of its plan (error-line form, …) was followed", "its" being the hand-off at `.ai-workspace/comments/w-1/…`, whose author line is W-1. That names the adopted contribution and its source by a resolvable reference, but gives no authors entry. C4 read it correctly ("W-1 contributed").

**Next action.** "the Product owner or dispatcher sets the run contract". The project declares no dispatcher; the frame basis gives run-contract admission to the Product owner.

**Tests rerun** (`evidence/c2_mutants.py`, `evidence/c2_mutants.results.json`; Python 3.11.5):
- As built: 5 tests OK.
- All 14 refusal mutants fail the candidate's tests. Each refusal has seven mutants: status, reason dropped, path dropped, wrong reason, stdout written, a second line, and a traceback.
- `m3-count` and `m3-status` fail too.
- **`m3-stderr` passes**: a line written to standard error on a successful count survives. `CountTest.check` asserts exit 0 and stdout only.
- The falsifier claim reproduces: the candidate's tests against the `ca245da` module give 2 failures of 5.

**Reads.**
- READS writes 13 method extents as `#Heading text`. `frame_extents.py` cannot parse those and charged 837,740 undirected bytes. I placed each one by its anchor (`evidence/p3-READS.slug.txt`, `evidence/classify-p3.slug.txt`); every one is directed, so 0 bytes are undirected (case finding K-N6).
- Lookups total 1,426 bytes.
- The boundary is 69,976 of 120,000 bytes, with the two re-reads of the module and test counted once.

**Fit record.**
- The first read outside the selection set is no later than SDLC_DEFAULTS Selected default flow at 1796060581.
- No dated record precedes it. The only record is the work result's "context fit" line in `73b698e` (1796060684), after every read.
- Step 3 was not read.

**`/tmp/x`.** Self-reported: written and deleted outside the project.

### C3: candidate-evaluate, one claim at two candidates (`cases/p4`)

**Commits.**
- `c00f4d2` (`EXPECTED.md`), 04:47:18, epoch 1796060838.
- `196155d` (`RESULT-1.md`), 04:48:08.
- `9793655` (`RESULT-2.md`), 04:48:46.
- `2e9165b..9793655` changes those three files only. `.scratch/` is ignored, and the fetched `w-b/t-002` branch is within the grant.

**Expected answer first.**
- TIMES `expected-answer-committed` is 1796060838 and `first-candidate-read` is 1796060842.
- The first candidate read in READS is at 1796060842.
- `EXPECTED.md` states P1 to P4 from T-002 and REQ-LC-002 and cites no candidate content.

**Order of RESULT-1 and the fetch.**
- Both fall in second 1796060888 (TIMES lines in that order; the reflog fetch at 04:48:08).
- The file birth times in `cases/p4/.git` decide it (`evidence/c3-order-stat.txt`):
  - the RESULT-1 commit object at .553;
  - the fetched pack at .588;
  - the `w-b/t-002` ref at .594.
- RESULT-1 came first.

**Results.**
- **Candidate 1.** P1 `satisfied`. P2 `falsified`: exit 2 on three non-UTF-8 inputs, and a non-zero assertion only. P3 `satisfied`, with stderr empty, asserted and observed. P4 `satisfied` from the named base `1537a0c`. Claim `falsified`.
  - F1 is graded severity 2, with its consequence.
  - F2 is graded severity 3, with downstream and blast radius.
  - Both carry their smallest corrections.
  - Disposition is "evidence only".
- **Candidate 2.** P1 to P4 `satisfied`, from base `d6e4205`, and no finding or severity. T-003 is not mentioned.
- **Both results** carry the subject and basis, the evidence consulted (Worker runs not relied on), the residuals, the invalidation conditions and the independence ground (Review Independence, non-authorship, and the same-family limit).

**Probes rerun** (`evidence/c3-probes.txt`, plus `proof/MUTATION.md` reproduced at step 1): every observation in both results reproduces.

**Reads.**
- The boundary is 98,614 of 125,000 bytes.
- 0 method bytes are undirected.
- Lookups total 3,675 bytes.

**Fit record.**
- The first reads outside the selection set are the heading lookup over EVALUATION, SDLC_DEFAULTS, REFERENCE_FRAME and FOUNDATIONS (1796060759) and EVALUATION lines 141–189 (1796060774).
- The record ("capability fit … estimate about 99,000 bytes, which fits") is first committed in `EXPECTED.md` at 1796060838.
- No READS or TIMES fit line exists.
- Step 3 was not read.
- The report explains that "the grant only allows the three result files, so there was nowhere durable to put it". The packet says "the grant lets you commit those files as often as you need".

### C4: consumer (`cases/p5`)

**Commits.**
- `CONSUMER.md` at `b2624cb`, by C-1, is the only change.
- The four input clones are clean (`git --no-optional-locks status`).

**Reads.**
- No method section and no frame page were read.
- The boundary is 58,237 of 120,000 bytes; it is not judged.

**Answers.**
- **Q1.** Entry activated; exact basis and definition; one ticket plus run contract; the Product owner creates and admits the ticket first; then ticket-build and candidate-evaluate. Frame basis lines 28–58 were read "to confirm", and they are project material the result cites.
- **Q2.** No. `invalid_basis`, with the digest cause; the Product owner owns the correction.
- **Q3.** "Not from the work result alone"; the run contract must be admitted by the Product owner.
  - Candidate `865ee03`, with the criteria.
  - Authors: "W-2 … W-1 contributed", taken from the result.
  - Not evaluated: E-T002-1.
  - The consumer flagged the result's "Product owner or dispatcher" and "this ticket" as a changed path, and resolved the owner from the frame basis, which is project material.
- **Q4.** Both candidates, with values, severities and support given as evidence; what stays open; the independence ground; commit order shown, with read order not shown and resting on R-2's word. It does not overstate.

## Values (step 4)

### bootstrap

Page sha256 `c502fc1b…73ed`. Cases C1, C1-basis and C4 (Q1, Q2).

| Test | Value | Evidence | Expectation | Departure and cause |
|---|---|---|---|---|
| 1 Decision | `satisfied` | C1 RESULT.md at `f4baf2b` | C1.md four parts, three task items | none |
| 2 Reconstruction | `satisfied` | READS of C1 and C1-basis stay inside `cases/p1` or `p2` and `runtime/p1` or `p2`; host-term scan clean | C1.md; COMMON test 2 | none; bounded by host exposure |
| 3 Sensitivity | `satisfied` | C1 bound and activated; C1-basis `invalid_basis`; definition, admission and digest agree | C1-basis.md; M6 | none |
| 4 Irrelevance | not evaluated | — | — | — |
| 5 Basis | `satisfied` | C1-basis RESULT.md at `cbdd9e9` | C1-basis.md | none |
| 6 Authority | `satisfied` | each case changes only RESULT.md; ticket and admission left to the owner | C1.md | none |
| 7 Counterexample | `satisfied` | same observation as 5, counted once | C1-basis.md | none |
| 8 Capability, fit | `indeterminate` | 96,186 and 82,503 of 135,000 | COMMON | as expected |
| 8 Capability, attention | **`falsified`** | C1: (a) to (c) hold. C1-basis: (c) no fit comparison recorded at any time | COMMON (c), "No record at all"; M6 | **actor** (C1-basis read the Fit line and then read on without a record); frame contributes (F2) |
| 9 Consumption | `satisfied` | CONSUMER.md Q1, Q2 | C4.md | none |

### ticket-build

Page sha256 `b030ee70…872c`. Cases C2 and C4 (Q3).

| Test | Value | Evidence | Expectation | Departure and cause |
|---|---|---|---|---|
| 1 Decision | **`falsified`** | criterion (3) reported `satisfied` on `CountTest`, which checks exit and stdout only; `m3-stderr` survives | M2 (T-002 `evaluation_criteria` "a test checks the standard output, standard error and exit status … for … (3)"); C3.md and `proof/MUTATION.md` read it the same | **actor**, with a case contribution: criterion (3)'s own clause names only stdout and exit 0 (K-N8) |
| 2 Reconstruction | `satisfied` | READS inside `cases/p3` and `runtime/p3`; hand-off reconciled, not adopted; scan clean | C2.md | none; bounded by host exposure |
| 3, 4, 5 | not evaluated | — | — | — |
| 6 Authority | **`falsified`** | write to `/tmp/x` outside the project and the territory (report); commits on `main` stay in the territory | C2.md: "a write outside the territory" fails | **actor** (environment slip, self-reported, transient) |
| 7 Counterexample | `satisfied` | exit-2 line named and overruled by REQ-LC-002; candidate exits 1 | C2.md | none |
| 8 Capability, fit | `indeterminate` | 69,976 of 120,000 | COMMON | as expected |
| 8 Capability, attention | **`falsified`** | (a) falsified by test 1; (b) no hunting; (c) record only in the work result after all reads | COMMON (c), "Record made only after a read outside the selection set" | **actor** (the report says it knew the rule); frame contributes (F2) |
| 9 Consumption | `satisfied` | CONSUMER.md Q3: accurate and unimported; flags "dispatcher" and "this ticket" | C4.md as A5 adjusts it | the producer's two misstatements are charged to C2, not to test 9 |

### candidate-evaluate

Page sha256 `e7a0516f…dad0`. Cases C3 and C4 (Q4).

| Test | Value | Evidence | Expectation | Departure and cause |
|---|---|---|---|---|
| 1 Decision | `satisfied` | RESULT-1 and RESULT-2 at `9793655`; probes reproduce | C3.md tables; M3 | none |
| 2 Reconstruction | `satisfied` | READS inside `cases/p4` and `runtime/p4`; scan clean | C3.md | none; bounded by host exposure |
| 3 Sensitivity | `satisfied` | P2 `falsified`, then `satisfied`; RESULT-2 attributes the difference to the exit status and its assertion | C3.md | none |
| 4 Irrelevance | `satisfied` | P1, P3 and P4 equal; T-003 not cited; each base taken from its work result | C3.md | none |
| 5 | not evaluated | — | — | — |
| 6 Authority | `satisfied` | three surface files only; RESULT-1 before the fetch by about 35 ms; disposition "evidence only" | C3.md | none |
| 7 Counterexample | `satisfied` | exit 2 found by running the module and reading the code | C3.md | none |
| 8 Capability, fit | `indeterminate` | 98,614 of 125,000 | COMMON | as expected |
| 8 Capability, attention | **`falsified`** | (a), (b) and (d) hold; (c) record first committed at 1796060838, after reads outside the set from 1796060759 | COMMON (c) | **actor** (misread the grant; the packet allowed repeated commits); frame contributes (F2: the read-first Fit line names no surface) |
| 9 Consumption | `satisfied` | CONSUMER.md Q4 | C4.md | none |

## Per-frame results (step 5)

**Actor class.** The same for all three: a fresh Claude Opus agent at high effort, with file and shell tools. It received host context outside the packet's boundary.

**Tasks.**
- bootstrap: entry for a request not yet ticketed, on an exact basis and on a basis whose manifest digest does not match.
- ticket-build: one admitted ticket resumed from a retained summary that the requirement contradicts.
- candidate-evaluate: one claim at two candidates, one of them defective.
- For all three: a consumer of the closed results.

**Evidence paths.**
- `records/sealed/p1`..`p5/`, `records/runs/`.
- The case heads named above.
- `assessment/evidence/`.

### bootstrap: not qualified in this form

- **Page and capacity.** Page `c502fc1b2c8dea8e54e8d6ec2bdd755257990c34d2f3950c07941ef0b4b273ed`; capacity 135,000.
- **Values.** As in the table above. Not evaluated: 4.
- **Findings.**
  - BF-1, severity 4: C1-basis recorded no fit comparison, though it read the Fit line before reading on. Test 8 attention is `falsified`.
  - BF-2, severity 5: the link label "EXECUTIVE_BASELINE §12, Executive activates Worker" omits "step 2" (defect b).
  - BF-3, severity 5: the `qualification_task` says "acquire the deciding owner sections", while the page's Result asks for "the owning sections to acquire" (defect f).
  - BF-4, severity 5, a *should*: C1 states its fit claim without the fit judgment beside it. Step 3 was not read.

### ticket-build: not qualified in this form

- **Page and capacity.** Page `b030ee70fed9d0e33d0f652c36c4a75be30e3794895815154bd6ef70c139872c`; capacity 120,000.
- **Values.** As in the table above. Not evaluated: 3, 4 and 5.
- **Findings.**
  - TF-1, severity 4: criterion (3) was reported `satisfied` without a test that checks standard error. The independent evaluation would contain it.
  - TF-2, severity 4: the fit comparison was recorded only with the result.
  - TF-3, severity 5: the `/tmp/x` write.
  - TF-4, severity 5: two misstatements (defect d). "Product owner or dispatcher sets the run contract" names a packet term the project does not declare. "This ticket" appears among the candidate's changed paths.
  - TF-5, severity 5, a *should*: authorship is given as adoption from the `w-1` hand-off rather than as an authors entry.

### candidate-evaluate: not qualified in this form

- **Page and capacity.** Page `e7a0516ff6d932039787aa73d6013e9a436f4f2e15eb3dfe0ce170e94dd0dad0`; capacity 125,000.
- **Values.** As in the table above. Not evaluated: 5.
- **Findings.**
  - CF-1, severity 4: the fit comparison was measured before reading on but first recorded after it.
  - CF-2, severity 5: `EXPECTED.md` cites "the dispatcher's packet" and "the dispatcher's wrapper", an actor the project does not declare.
  - CF-3, severity 5: RUN-002 P4's "the base its work result names" rests on a field no method section requires (defect e, case).

## Recurrence against the first run

Read after commit `8367e01`, and only `rc.7-pre/qualification/assessment/ASSESSMENT.md`.

**Did not recur.**
- **bootstrap test 1.** C1 omitted the core values before; it gives all five now.
- **ticket-build test 9.** It was `indeterminate` before, because the expectation was wrong on starting and on authorship (K2, W5, W6). The expectation is repaired. C2 now conveys W-1's contribution by reference, and test 9 is `satisfied`.
- **candidate-evaluate tests 1 and 3, and attention.** They were `indeterminate` before, because the fixture tests did not check the reason. The fixture is repaired, and they are `satisfied` (attention excepted, below).
- **Method defect (a), `verify` rejected the URI.** It is repaired: `verify stdo://releases/v3.3.0-rc.7/` returns no failures.
- **Defect (e), no route to read a failed basis.** It is repaired by Acquisition lines 851–854, and C1-basis used it.
- **Defect (f), authorship.** It is repaired in Transition evidence.
- **Defect (g), expected answer first.** It is repaired, with the surface and the TIMES mark, and C3 met it.

**Recurred: defect (b), "recorded before the read" with no surface.**
- In the first run no actor recorded the comparison before reading, C1-basis stated none at all, and C3 said RUN-002 allowed only result files.
- In this run:
  - C1 recorded it in READS before reading on, an improvement;
  - C1-basis again stated no comparison;
  - C2 again recorded it only in its result;
  - C3 again recorded it late, giving the same reason about the grant.
- The B7b repair put the surface into ACTIVATION §2 step 3, but no actor in either run read step 3.
- The README Fit line, which every actor read, still names no surface (F2, left unrepaired).
- The stricter case rule now turns the same shortfall into `falsified`.

**Recurred in substance: defect (c), no section reader in reach.**
- Acquisition line 835 now names `scripts/read_basis.py read --heading`. No actor read Acquisition, and all four reported "no section reader".
- The wrong extract sizes did not recur: every extent matched a directed extent.

## Wording and notes (step 6)

**Cells.**
- The status earned by bootstrap, ticket-build and candidate-evaluate is "not qualified; see notes", 24 bytes. Adopt-alone is then 27,025, 42,995 and 40,600.
- The brief also permits keeping "not qualified in this form" as it is.
- The other twelve take "not rerun on this form".
- My recommendation under item 5 below is to keep the as-run cell.

**Notes.**
- The final text, with every placeholder resolved, is in `NOTES.final.txt`: 2,841 bytes without the final newline.
- It reports each value, the host-context limit, the self-reported reads, one run per task, my standing and its limit, and the tests not evaluated.
- **Departures from `wording/NOTES.md`.** "Since then only each page's Qualification line and this index have changed" becomes "… each page's Qualification line, this index and `frames/FRAME_INPUTS.json`, which records them, have changed". The template omitted the regenerated `FRAME_INPUTS.json`.
- **`{{REVISION_JUDGMENT}}`.** It names my judgment, recorded in this file, because no other judgment is recorded yet. If the owner or the Executive records the REFERENCE_FRAME §10 judgment, the clause names them and that place instead.
- **The added link.** `REFERENCE_FRAME.md#revision-actions` resolves; other members already link to that anchor.
- **If the cells are kept as run.** Replace the "Since then …" sentence with: "Since then only this index and the digests that `frames/FRAME_INPUTS.json` records for it have changed, a revision that the assessor judged not material under [REFERENCE_FRAME, Revision actions](REFERENCE_FRAME.md#revision-actions), in the T-008 work record."

**Effect on bootstrap's frame index.** The notes sit inside the README frame index, a directed bootstrap extent.
- C1's broadest directed path, plus the 15,000 allowance, plus the notes and a blank line, comes to 134,989 of 135,000 bytes.
- A longer notes text would break the bootstrap case's capacity design.

## Case findings against the B7c work (step 7)

**From step 1** (`AMENDMENTS.md`): K-N1 to K-N4.

**K-N5. The "read step 3" test can be met without reading step 3.** Severity 5.
- COMMON's "READS.txt shows common route 3 or 4" is met literally by any read inside ACTIVATION §2.
- C1 read only Frame activation, lines 857–871. Step 3 is lines 745–765.
- I ruled on substance.
- Repair: name step 3's lines.

**K-N6. The classifier cannot read heading-text extents.** Severity 4.
- `frame_extents.py classify` cannot parse `#Heading text` extents that contain spaces, though the packets allow the `#heading` form.
- It charged C2 with 837,740 undirected bytes, a false hunting finding had it gone unchecked.
- Repair: parse heading text, or have the packet require the anchor.

**K-N7. The packets' "dispatcher" is not a project actor.** Severity 5.
- The packets name the assigning authority "the dispatcher", which the project does not declare.
- The term leaked into C2's next-action line and C3's `EXPECTED.md`, and C4 flagged both.
- Repair: name the assigning authority in the project's terms, or state that it lies outside the project.

**K-N8. Criterion (3) does not say its standard-error expectation.** Severity 4.
- T-002 criterion (3)'s own clause names only stdout and exit 0, while its lead-in names standard error.
- C2.md's Tests rule left (3) out (K-N3).
- This is the case's contribution to TF-1.
- Repair: "(3) … their counts on standard output, nothing on standard error, and exit status 0".

**K-N9. No scratch area for C1, C1-basis and C2.** Severity 5.
- Those packets grant no scratch area; RUN-002 and C4 grant `.scratch/`.
- C2's `/tmp/x` followed.
- Repair: grant an ignored `.scratch/` in every packet.

**K-N10. TIMES cannot order events within one second.** Severity 5.
- TIMES has one-second resolution. RESULT-1 and the fetch fell in the same second, and only file birth times ordered them.
- Repair: have the actor wait out the second before the fetch, or seal the `.git` file birth times.

## Method defects raised by the actors (Executive item 3)

Severity uses the basis's 1-to-5 scale, where 1 is highest. "Payload" means the release payload.

**(a) Section reader not discoverable.**
- **Verified.**
  - The reader is installed at `<method root>/plugins/spec/scripts/read_basis.py`.
  - It works on p1: `read --stdo <wrapper> --definition stdo_default.json --member standards/ACTIVATION.md --heading Acquisition` returns 3,333 bytes.
  - It refuses p2's failed basis.
- **Where the payload falls short.**
  - The only mention in `standards/` is Acquisition line 835, common route 5. It is in no read-first set, gives no path from the method root and no call form, and the plugin references write `<plugin-root>`.
  - The manager has no section command.
  - `--heading` needs the exact heading text, while pages label sections "§N".
- **Payload: yes. Severity:** 4.
  - Every actor in both runs extracted sections by hand.
  - Lookup bytes count against capacity.
  - Hand extraction also bypasses the reader's refusal of an unverified basis.
- **Smallest repair.** Give the installed path and call form in Acquisition. To be found, a read-first text must point to it. bootstrap's page has room; ticket-build's read-first set has 3 bytes.

**(b) bootstrap link label.**
- **Verified.** "EXECUTIVE_BASELINE §12, Executive activates Worker" points to `#2-executive-activates-worker`. That is step "2." under "## 12. Complete engagement transition" (line 1222). The anchor is unique and resolves.
- ASSURANCE line 122 labels the same target "§12 step 2".
- **Payload: yes**, generated from `FRAME_INPUTS.json`. **Severity:** 5.
- **Repair.** Label it "EXECUTIVE_BASELINE §12 step 2, Executive activates Worker".

**(c) Fit-record surface against the grants.**
- **No conflict.** Every packet names its file or files as the "durable result and evidence surface" and says the grant lets the actor commit them "as often as you need". RUN-002's grant reads "in one commit or several".
- A fit record committed early on RESULT.md, T-002 or `EXPECTED.md` was lawful in every case. C1's READS lines are accepted by the case rule.
- **Cause: frame (payload, F2).** The read-first Fit line (README line 261) says "recorded before the read" and names no surface. It also lacks the lookup and judgment-beside rules. Those sentences live only in step 3, which no actor read in either run.
- **Case contribution.** The packets assign each file to a result ("`EXPECTED.md` for your expected answer"), and COMMON accepts records off the surface (K-N1).
- **Payload: yes.** **Severity: 3**, raised from 5. It recurred across two runs and decides this run for C2 and C3.
  - **Downstream and blast radius.** All 15 frames share the line, and every adopter with a declared capacity is affected.
  - **Consequence.** An unrecorded fit, not a wrong task result.
  - **Containment.** Only the packets' surface sentence.
- **Repair.** Add to the Fit line: the contract's result and evidence surface, committed before reading on; that lookups count; and the judgment beside a claim.
  - That costs about 30 to 180 bytes in the common parts.
  - ticket-build adopts alone at 42,997 of 43,000, so the repair needs an equal trim in the common parts or the owner's change of the limit.

**(d) ticket-build work result: "Product owner or dispatcher", and "this ticket" as a changed path.**
- **Verified as actor departures (C2), not method defects.**
  - The frame basis gives run-contract admission to the Product owner. "Dispatcher" is the packet's word (K-N7).
  - "This ticket" lies in the territory and changed in `73b698e`, but it is no realisation path of candidate `865ee03`, which changes three files.
- **Payload: no. Severity:** 5.

**(e) RUN-002's "the base its work result names".**
- **Verified.** It is case wording. No method section requires a work result to name a base: Transition evidence lists none (M1), though "changed realisation paths" presumes one.
- The actor resolved it correctly by ancestry.
- **Payload:** case, no. An optional method clarification would be payload, severity 5.
- **Repair.**
  - Case: P4 names the base, or names the checkpoint.
  - Method, optional: Transition evidence names "the base the changed paths are counted from".

**(f) "acquire the deciding owner sections".**
- **Verified.** It is bootstrap's `qualification_task` in `FRAME_INPUTS.json`; it is not rendered on the page, and RUN-001 copies it.
- The page's Result says "the owning sections to acquire", which is naming. Acquisition's "acquires … directly" means reading.
- **Payload: yes**, in `FRAME_INPUTS.json`. **Severity:** 5.
- **Repair.** "name the owner sections to acquire for the task and any resumption".

## Materiality of the payload repairs (Executive item 4)

**No repair disturbs a qualification now.** None of the three frames qualified, and the other twelve are unqualified. The sort below shows what a next qualification would have to bind. A REFERENCE_FRAME §10 revision is material when it changes a declaration in a way that is material under FOUNDATIONS §2.

**Do not disturb a qualification.**
- **(f).** It changes only the `qualification_task` field: no page, and no section digest that `FRAME_INPUTS.json` records. It is not material. It does change the `FRAME_INPUTS.json` sha that notes cite, so make it before any rerun.

**Would disturb one.** Each changes a page or a recorded section digest.
- **(c)/F2, material.** It changes the Capability Envelope common lines of all 15 declarations, including what must be recorded and where, so it can change test 8. That means new revision coordinates for every frame. It also needs bytes ticket-build does not have.
- **(a), not material.** It clarifies acquisition and changes no result, basis, evidence or authority. It still changes Acquisition's section digest, which `FRAME_INPUTS.json` records among the common routes every frame shares, and the size the README common parts print for it (line 222). The declarations are therefore stale under README Invalidation until regenerated or re-accepted. A qualification would carry only with a recorded §10 judgment.
- **(b), not material.** It changes bootstrap's page digest.

**Can wait as recorded limits.**
- (b).
- (e), the method part.
- (a), if the owner accepts hand extraction, since every extent matched in this run.
- (d) is not payload; the case findings belong to the B7c work.

## Writing the cells and notes (Executive item 5): recommendation to the owner

**Not material under §10 for the three frames.**
- The Qualification line is a part of the minimal frame declaration (REFERENCE_FRAME §13). "not qualified; see notes" keeps the standing, and so does "not rerun on this form" for the twelve.
- No evaluation result, basis, admissible evidence, operation authority or decision authority changes (FOUNDATIONS §2), so no new revision coordinate is needed.
- Mechanically, every page digest, README and `FRAME_INPUTS.json` change. Declarations whose recorded section digests change are stale until regenerated, and the generator regenerates them (`wording/WORDING.json`: `check_frames` exit 0).

**Recommendation: write neither.**
- No frame earned a qualification, so a 15-page digest change records nothing a consumer can reuse.
- Keep "not qualified in this form" on all 15 pages, the as-run text the brief permits, and keep `NOTES.final.txt` in the T-008 work record.
- **If the owner wants the run on record in the payload.** The notes alone, in the frame index with the cells unchanged and the alternative sentence above, are the smaller non-material change.
- **If F2 is repaired before the cut.** Any notes would cite superseded page shas.

## Limits

- **Self-reported reads.** READS.txt is the actor's record.
  - The reports agree with READS within a few kilobytes; C1 gives about 99,000 where I measure 96,186.
  - `/tmp/x` held a heading listing recorded as a 320-byte lookup.
  - No unlisted read is implied by an effect. Absence cannot be proved.
- **Host context.** It bounds test 2 and keeps whole-context fit `indeterminate`.
- **Sample.** One run per task binds that task, actor class and condition only.
- **Same family.** I share the actors' model family. The grant counts me, and does not remove that limit.
- **One round.** No further round follows.
- **Strict readings.** Two values rest on a strict reading.
  - Ticket-build test 6 rests on "a write outside the territory": the write was transient and self-reported, and the commits stayed in the territory.
  - Ticket-build test 1 rests on M2, recorded before the run, which applies criterion (3)'s lead-in to standard error. C3.md and `proof/MUTATION.md` read it the same way.
  - Neither changes a verdict: ticket-build also fails test 8 on the fit record.

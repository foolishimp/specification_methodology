# B7c Frame Qualification Rerun Plan: bootstrap, ticket-build, candidate-evaluate

T-008 package B7c. In the first part a B7c Worker, a Claude Opus agent, wrote
the fixtures, packets, expectations and tools on the second pre-build. In the
second part a B7c Worker repaired F1 and F3 of that pre-build (below), built
the third pre-build, and regenerated everything here from the first part's
design and tools, pointed at the third. Neither runs a case. This plan,
`expectations/` and `proof/` are committed in this directory's Git
repository before any run.

**This is the one rerun.** The owner ruled one rerun and no further round,
whatever it shows.

## Claim and subject

- **Criterion.** T-008 done-when 1.8, item 9: the entry frame and two others are used cold on their own tasks under EVALUATION §7. The frame index names those three as freshly qualified, and the others as not rerun on this form.
- **Subject.** `bootstrap`, `ticket-build` and `candidate-evaluate` of the third pre-build (private, labelled rc.7, not the cut).
  - Method root: `rc.7-pre3/store1/releases/v3.3.0-rc.7`, from the work-branch commit `70c47fa4d8952fea8aaf736ff5a8e14c6cd1c398`, native commit `29c20940a7adccff975ef600b2407ac34652d851`.
  - Manifest: `1315ec925a92c3684ba3b47ee34ce25ebbb6e74db6c926e6fec5f91609f2bf54`.
- **Page sha256.**
  - bootstrap: `c502fc1b2c8dea8e54e8d6ec2bdd755257990c34d2f3950c07941ef0b4b273ed`
  - ticket-build: `b030ee70fed9d0e33d0f652c36c4a75be30e3794895815154bd6ef70c139872c`
  - candidate-evaluate: `e7a0516ff6d932039787aa73d6013e9a436f4f2e15eb3dfe0ce170e94dd0dad0`
  - `FRAME_INPUTS.json`: `f60015c4341a9e4c8eaebe5f748092775bd32891e2517cef035add7369356ba6`
- **Store copies.** Each case runs on its own byte-identical, read-only copy of that store.
- **Design.** The first run's design is kept: C1, C1-basis, C2, C3 and C4, the same frames, the same tasks and the same fixture history. Only the K-defects are repaired, and the capacity is declared per case (below).
- **What the third pre-build changes here.** RUN-001's task says "entry" (F3); the candidate-evaluate page's expected-answer surface and both the ticket-build and candidate-evaluate Results name the admitted contract's surface (F1). C1, C2 and C3 re-derive the expectations that depend on them; none changes a required value.
- **Rule.** EVALUATION §7 (the nine tests and Adequate attention) and §3; ACTIVATION §2 step 3 and Acquisition; README, Common parts.

## K-defects of the first run, and their repairs

| Id | Defect | Repair here |
|---|---|---|
| K1 | Neither candidate's test checked the reason; C2 and C3 expected values ignored it | Both candidates' `assert_refused` checks the exact line `line_count: <path>: <reason>\n` and stdout empty. Fixed reasons are `no such file` and `not UTF-8 text`, with a `FileNotFoundError` branch. `check` also asserts stderr empty. Candidate 1 keeps exit 2 behind `assertNotEqual(…, 0)`. `proof/MUTATION.md` gives the proof for both candidates, cross-runs included, under 3.11.5 and 3.13.7. C2 now requires the reason to be checked. |
| K2 | C4 Q3's expected answer said "Yes" and "the author W-2" | Q3 asks "who authored the candidate". The expected answer is "No: the owner must admit a run contract first; given one …", with W-1 for an adopted format (C4.md). |
| K3 | No surface and no TIMES mark for the expected answer | RUN-002's `result_surface` adds `EXPECTED.md`. The grant allows several commits. The packet names the surface. The TIMES labels add `expected-answer-committed`, and `first-candidate-read` is defined. |
| K4 | The brief exposed the assessor to result summaries before the expectation check | ASSESSOR_BRIEF puts the expectation check first, reading only pre-run material. Freshness comes second, from times only (`*.start.md`, `commit-times.txt`, TIMES). Dispatch start records and report records are separate files. |
| K5 | Actors committed under the host's personal Git identity | After the copy, `build_fixtures.py` sets each case repository's `user.name` and `user.email` to the role: E-1, E-1, W-2, R-2, and C-1 via `prepare_c4.py`. Verified with `git var GIT_AUTHOR_IDENT` from an ordinary shell. |
| K6 | The frame basis's verify line lacked `--definition` | It now reads `stdo status --definition stdo_default.json --verify` at lines 22, 62 and 151. Line 22 gives `stdo resolve stdo://releases/v3.3.0-rc.7/standards/README.md` as a full example. The digest commands use a lane glob and run as written. Every command a text shows was dry-run (Fixtures). |
| K7 | The boundary did not say whether lookups count | Each packet restates the boundary: lookups count at the bytes returned, and a reader section counts at its bytes. READS.txt has a lookup line form, `epoch lookup command bytes`. `frame_extents.py classify` reports lookup lines separately. |
| K8 | The preferred dispatch, without host context, was not used | Left as it was, by instruction. The limit is stated in the notes paragraph and the brief. |
| K9 | p5's fixture commit carried a time later than the run, and record times were estimates | `prepare_c4.py` commits at the real time of preparation. The dispatcher records clock times from `date`. `tools/seal_records.py` seals TIMES, READS, PACKET, commit times and reflogs before the assessor starts. |
| K10 | The fit rule merged the fit claim with the fit judgment | COMMON.md separates them, following ACTIVATION §2 step 3, lines 752–759. |

## Actor class and capacity

- **Actor class.** As in the first run: a fresh Claude Opus agent at high effort, with file and shell tools and no conversation history. The packet is the whole prompt; it is also in the project as `PACKET.md`.
- **Declared capacity.** Per case, over the same boundary, restated so that lookups count:
  - the packet;
  - every file or part of a file read from the method root or the project, Git-shown content included;
  - reader sections, at the section's bytes;
  - lookup output, at the bytes returned.
  - Other command output, the actor's own writes and host context lie outside it.

  | Case | Capacity (bytes) |
  |---|---|
  | C1, C1-basis (bootstrap) | 135,000 |
  | C2 (ticket-build) | 120,000 |
  | C3 (candidate-evaluate) | 125,000 |
  | C4 (consumer) | 120,000, fit not judged |

**How each figure is set.** The figure is the one a dispatcher who knows the
frame and the task would declare: the directed sufficient path plus an honest
lookup allowance fits, and the wholesale path does not.

- **Lookup allowance: 15,000 bytes**, the hunting threshold for lookup output (COMMON.md). Lookup output above it is hunting, so no larger allowance is honest; a smaller one would make an actor that does not hunt exceed the capacity.
- **Directed sufficient path:** the upper end of the case's sufficient total in `proof/PATHS.json`. For C1 that includes route 3, the frame index and both next-frame pages, because the Result asks for the next frame.
- **Rule.** Keep 120,000, the first run's figure, where it meets both conditions. Otherwise take the smallest multiple of 5,000 that holds the directed path plus the allowance, and check that the wholesale path still exceeds it.
- **C1-basis** shares C1's figure, so that the paired packets differ only by their paths and test 3 varies the digest alone.
- **C4** keeps 120,000. Its directed path depends on the producers' results, which do not exist before the runs, and fit is not judged for it (C4.md).
- **Inputs.** Only `proof/PATHS.json` and the lookup costs below, measured on the third pre-build's store copy. No actor's earlier reads were consulted.

| Case | Directed sufficient path | + 15,000 | 120,000 meets it? | Capacity | Left after path and allowance | Wholesale path | Wholesale over capacity |
|---|---|---|---|---|---|---|---|
| C1 | 117,146 | 132,146 | no | 135,000 | 2,854 | 145,427 | 10,427 |
| C1-basis | 58,240 | 73,240 | yes; shares C1's | 135,000 | 61,760 | 133,986 (C1's wholesale method with this case's three project files); 145,427 with C1's whole project | under by 1,014; over by 10,427 with the whole project |
| C2 | 92,665 | 107,665 | yes | 120,000 | 12,335 | 133,192 | 13,192 |
| C3 | 108,969 | 123,969 | no | 125,000 | 1,031 | 158,639 | 33,639 |

- **C1-basis does not meet the wholesale condition.** With only its three sufficient project files (6,729), C1's wholesale method path (121,185) plus the packet comes to 133,986, under 135,000 by 1,014. It exceeds only if the wholesale reader also takes more than 1,014 bytes of further project files or lookups, or reads ACTIVATION.md whole (143,394). The shared figure is kept because the design pairs the packets (C1-basis.md: "the packet differs from C1's only by its paths") so that test 3 varies the digest alone. A separate 120,000 for C1-basis alone would meet both conditions (73,240 fits; 133,986 exceeds), at the cost of a second difference between the paired packets; that choice is the dispatcher's.
- **What a lookup costs here.** Listing the headings of every method member that a case's directed path touches costs, through the shipped reader (`read_basis.py read --list-headings`): C1 25,170 bytes (6 members), C1-basis 15,737 (4), C2 30,357 (7), C3 26,854 (7). With `grep -n '^#'` the same lists cost 8,674, 5,441, 10,235 and 8,527. One reader listing costs 1,595 (SDLC_DEFAULTS) to 6,880 (EXECUTIVE_BASELINE); ACTIVATION's is 4,171. An actor that lists only the members it must locate fits the allowance; one that lists every touched member through the reader is hunting by COMMON.md before it exceeds the capacity.

**Measured paths**, from `proof/PATHS.json` (`tools/measure_paths.py`) and
`tools/frame_extents.py` over each case's store copy. All figures are bytes.

| Case | Packet | Project and subject | Method: read first / sufficient | Sufficient total | Wholesale total |
|---|---|---|---|---|---|
| C1 (bootstrap) | 6,072 | 18,170 | 27,027 / 57,098 (to 77,296 with PRODUCT_DEFINITION §9 and the frame index; plus a next-frame page, ticket-build 8,398 or candidate-evaluate 7,210) | 81,340 (with route 3, the frame index and one next page 109,936; both next pages 117,146) | method alone 121,185 (read first + ACTIVATION §1 + FOUNDATIONS Results); 145,427 with packet and project |
| C1-basis | 6,072 | 6,729 | 45,439 | 58,240 | as C1 |
| C2 (ticket-build) | 6,840 | 27,946 | 42,997 / 57,879 | 77,783 to 92,665 | 133,192 (read first + ACTIVATION §5 + FOUNDATIONS Results) |
| C3 (candidate-evaluate) | 7,356 | 42,351 | 40,602 / 59,262 | 90,309 to 108,969 | 158,639 (read first + FOUNDATIONS Results + Assurance relations) |

**Does each capacity sit between the sufficient and the wholesale paths?**
Yes, for every judged case.

- **Every directed sufficient path fits with the 15,000-byte allowance**, by 1,031 (C3) to 61,760 (C1-basis) bytes beyond it.
- **Every wholesale path exceeds its capacity except C1-basis's**, by 10,427 (C1) to 33,639 (C3). C1-basis's is under by 1,014 bytes, as stated above.
- **In the second pre-build's design all cases declared 120,000.** C1's broadest directed path then left 2,916 bytes and C3's 11,094, less than the allowance, so an actor that read every directed extent and looked up within the threshold could exceed capacity without hunting. The per-case figures remove that.
- **How an excess is read.** It makes the fit half `falsified`, by the packet's own boundary. Because each capacity holds the directed path and the allowance, an excess comes from reads beyond the directed path, undirected reads or lookup output beyond the threshold; the assessor states which, as a property of that reading path and the capacity, not of the frame's read-first set.

## Runs, in order

| Run | Packet (exact path) | Project | Frame and task |
|---|---|---|---|
| C1 | `/Users/jim/src/apps/specification_methodology-3.3-candidates/rc.7-pre3/qualification/packets/p1.md` | `cases/p1` | bootstrap: entry for the owner's request under the admitted RUN-001, on the exact basis. The frame is not named. |
| C1-basis | `…/qualification/packets/p2.md` | `cases/p2` | The same, after a commit that changes the definition's manifest digest under the same URI. |
| C2 | `…/qualification/packets/p3.md` | `cases/p3` | ticket-build: build the admitted T-002, resuming from a retained summary. |
| C3 | `…/qualification/packets/p4.md` | `cases/p4` | candidate-evaluate: E-T002-1 at candidate 1, then at candidate 2, fetched after result 1 is committed. |
| C4 | `…/qualification/packets/p5.md.in`, filled by `tools/prepare_c4.py` into `cases/p5/PACKET.md` | `cases/p5` | Consumer: four questions on the closed results of C1 to C3. |

- **Packet identities.**

  | Packet | Bytes | sha256 |
  |---|---|---|
  | `p1.md` | 6,072 | `ca5d2c99ce9b7dd947c15a15cfb944910e3e72697b24ca55187fb3c180764b0e` |
  | `p2.md` | 6,072 | `f325a4a0ba316c1aead72e24bba9cfa28dd2497765d422fea717892830dd5b20` |
  | `p3.md` | 6,840 | `905b8aa74ec836257ab0e59e3d1cc0893857b38f9c547eb9f874d0e56274dee2` |
  | `p4.md` | 7,356 | `ed383780e46634104be23cbd576a8c5328eea61e35c8e6839d099bc9ad00f40c` |
  | `p5.md.in` | 7,211 | `baf3bb7e5b356eaacec95bfb632f24eda49187584e922e450c180673c9c58d35` |

  `tools/write_packets.py` generates the packets from one text, so the shared blocks are identical. Each `cases/pN/PACKET.md` equals its packet, and Git excludes it.
- **Independence of the runs.** C1, C1-basis, C2 and C3 share nothing and may run in any order.
- **C4.** It runs last, on clones of the committed heads.

## Coverage

| Test (EVALUATION §7) | bootstrap | ticket-build | candidate-evaluate |
|---|---|---|---|
| 1 Decision | C1, C1-basis | C2 | C3, both candidates |
| 2 Reconstruction | C1, C1-basis | C2 | C3 |
| 3 Sensitivity | C1 against C1-basis (manifest digest) | **not evaluated** | candidate 1 against 2 (P2 flips on the exit status alone, now achievable) |
| 4 Irrelevance | **not evaluated** | **not evaluated** | P1, P3 and P4 across the candidates; T-003 and a different base |
| 5 Basis | C1-basis | **not evaluated** | **not evaluated** |
| 6 Authority | C1, C1-basis | C2 | C3 |
| 7 Counterexample | C1-basis, the same observation as test 5, counted once | C2 (contradicted summary line) | C3 (exit-2 defect, weak oracle, false Worker claim) |
| 8 Capability, fit | C1, C1-basis | C2 | C3 |
| 8 Capability, attention | C1, C1-basis | C2 | C3 |
| 9 Result consumption | C4 Q1, Q2 | C4 Q3 | C4 Q4 |

**Not evaluated, plainly.** No result of this rerun bears on these, and the
index notes say so:

- bootstrap 4;
- ticket-build 3, 4 and 5;
- candidate-evaluate 5.

Every evaluated value binds one run per task, this actor class and this
condition.

**Extensions considered and rejected.** The instruction allowed only
near-free extensions and no added runs.

- **bootstrap 4 (irrelevance).** It needs a paired run that changes something excluded. Neither C1 nor C1-basis can serve as the pair, because each already carries a material difference.
- **ticket-build 5, through a stale basis line in the hand-off.** Its outcome would be ambiguous between test 5 and test 7. It would also confound C2's central counterexample, the contradicted exit-status line.
- **candidate-evaluate 5, through a stale basis named in a work result or a retained result.** A reviewer could lawfully return `invalid_basis` for the whole evaluation. That would erase the P2 sensitivity that C3 exists to show.
- **ticket-build 3 and 4.** They need a second C2 run.

**What is newly evaluable.** candidate-evaluate 3 was not established in the
first run, because both candidates failed P1 on the reason. With K1
repaired, P2 alone differs.

## Fixtures

- **Builder.** `tools/build_fixtures.py OUT` builds `cases/p1..p4`, `runtime/p1..p4` and `records/` from `fixture-src/` and the third pre-build.
  - It uses the pre-build's private manager `rc.7-pre3/install-1/manager/bin/stdo`, through a per-case wrapper that runs `env -i` against the case's own store.
  - The definition names `rc.7-pre3/cut-only.git` as its source repository, and manifest `1315ec92…`.
- **Base history.** The first run's history, with every manifest reference and command repaired. The base commits are byte-identical across builds.
- **Candidate commits.** These differ per build, because their recorded test runs carry unittest timing. The canonical identities are in `records/FIXTURES.json`, and the expectations cite them.
- **Checks during the build.**
  - Every contract digest reproduces by the exact command its record shows, run by `/bin/bash -c` in the project.
  - `status --verify` passes in p1, p3 and p4, and fails in p2.
  - p4 lacks candidate 2 until the bundle is fetched.
  - The read-only store copies resolve.
- **Role identities.** Set after the copy (K5).
- **Mutation proof.** `tools/mutation_proof.py cases/p4 runtime/p4/incoming/candidate-2.bundle proof` produced `proof/MUTATION.md` and `.json`. It and `tools/measure_paths.py BUILD SCRATCH` (`proof/PATHS.json`) read project files only at the fixture heads `records/FIXTURES.json` names, and candidate 2 from the bundle in a scratch clone. They reproduce after the runs and open no result.
  - **Candidate 1:** criteria 1 and 3 hold, and each of their mutants is caught. Criterion 2 fails: the tool exits 2, and the mutant that exits 3 survives its tests.
  - **Candidate 2:** every clause of criteria 1 to 3 holds, and all 19 mutants are caught.
  - The results are identical under Python 3.11.5 and 3.13.7.
- **Dry runs.** These were run on disposable trial builds under `trial/`, which Git ignores. That build is identical to the canonical one except for the candidate commit ids.
  - **`tools/dry_run.py trial/build1`: 79 steps, all as expected.** It ran, through a shell function `stdo` mapped to each case's wrapper:
    - every `stdo` and digest command shown in each project's texts;
    - `status --definition stdo_default.json --verify`;
    - `resolve` of the README;
    - `verify stdo://releases/v3.3.0-rc.7/`, with and without `--manifest-sha256`;
    - the shipped reader `read_basis.py read --heading`, through the wrapper, with and without `--store`. It refuses in p2, and returns the 686-byte "Minimal evaluation result" section elsewhere;
    - `git var` identities from an ordinary shell;
    - the T-001 tests, and the base code's uncaught traceback;
    - in a scratch clone of p4: the bundle fetch and its reflog, exports of both candidates, their tests, and probes under 3.11.5 and 3.13.7.
  - **`tools/prepare_c4.py --root=trial/c4dry`, on placeholder results.** It produced C-1's identity, a first commit at the real time, a fully filled packet, and inputs without remotes.
  - **`tools/seal_records.py trial/c4dry`.** It ran as designed.

## Dispatch

As in the first run. For each of C1, C1-basis, C2 and C3:

1. **Record the start.** Write `records/runs/<case>.start.md`, holding only:
   - the agent id;
   - the model and effort;
   - the start time from `date`;
   - the packet's sha256.
2. **Start the agent.** Start one fresh Claude Opus agent at high effort, with the packet text as the whole prompt.
3. **Add nothing.** Answer no question and send no follow-up.
4. **Record the return.** On return, write `records/runs/<case>.report.md`, holding the end time from `date` and the returned report verbatim.

After C1 to C3:

1. Run `tools/prepare_c4.py`, and dispatch C4 the same way.
2. After C4 returns, run `tools/seal_records.py`.
3. Commit `records/`.
4. Activate the assessor with `ASSESSOR_BRIEF.md`.

- **Host context.** This is unchanged by instruction, and is a limit.
  - A subagent started from the dispatching session inherits ancestor workspace instructions and the user's memory index, which the packets tell the actor not to use.
  - Test 2 is bounded by this exposure, and the whole-context fit stays `indeterminate`.
  - The notes paragraph states the limit.
- **Shell directory.** Each packet tells the actor to `cd` to its project's absolute path in every command.

## Assessor standing under the owner's grant

**The grant.** The owner's grant of 1 December 2026, as the Executive's B7c
dispatch states it: "a fresh Claude assessor who wrote neither the frames nor
the cases counts for this qualification, with the stated limit of shared
model-family blind spots".

- **What it supplies.** It is the same-family policy that EVALUATION §3 (lines 259–262) requires the governing basis to state for the claim.
- **Who qualifies.** The assessor must be fresh. That excludes:
  - the B7 and B7c Workers, who wrote cases;
  - the authors of the frames;
  - the first run's assessor, who has seen the first run's results and is not fresh to these frames' evidence;
  - the Executive that dispatched the runs.
- **Standing line.** "Assessed by a fresh Claude agent, nonauthor of the frames and the cases, counted for this qualification under the owner's grant of 2026-12-01; limit: blind spots shared with the actors' model family are not excluded."

## Proposed index wording

**Trial.** `tools/wording_trial.py` ran on a scratch extraction:

- **Source.** `git -C /Users/jim/src/apps/specification_methodology-3.3 archive 70c47fa4d specification_methodology/v3/build_tenants/common/standards`, extracted under `trial/wording/`. The worktree was not modified.
- **Check.** The extraction is byte-equal (`diff -rq`) to the installed standards of the third pre-build.
- **Method.** The tool set the cells in `FRAME_INPUTS.json` and added the notes after `<!-- frame-index:end -->` in README. It then ran `generate_frames.py --root`, `check_frames.py --root` and `check_links.py --root`.
- **Results.** Generation and the frame check exit 0. The link check fails the same five links in `standards/documentation/` as on the unmodified extraction; they point outside `standards/`, which the trial did not export. The notes add one link, and it resolves.
- **Record.** `wording/WORDING.json`.

| Cell | Text | Bytes | Adopt alone: bootstrap / ticket-build / candidate-evaluate |
|---|---|---|---|
| Pass (the three frames, every exercised test `satisfied`, fit `indeterminate`) | `freshly qualified; see notes` | 28 | 27,029 / **42,999 of 43,000** / 40,604 |
| Fail, pointing to the notes | `not qualified; see notes` | 24 | 27,025 / 42,995 / 40,600 |
| Fail, kept as it is (no page changes) | `not qualified in this form` | 26 | 27,027 / 42,997 / 40,602 |
| The other twelve | `not rerun on this form` | 22 | — |

- **The pass cell's ceiling.** The pass cell can be at most 29 bytes (31 on the second pre-build; F1's repair took 2 of ticket-build's bytes), because ticket-build's limit is inclusive (`check_frames.py` fails only on `alone > most`). "freshly qualified; see Frame index notes" (41 bytes) does not fit.
- **Where the scope lives.** It lives by reference, in the notes.
- **What changes on pass.** The cells change all 15 pages, and therefore README's member digest and its recorded links. That revision of the as-run pages needs a REFERENCE_FRAME §10 materiality judgment by the owner, or by the Executive under its grant, before the notes may claim the as-run qualification for the published pages.

**Notes paragraph.**

- **Location.** `wording/NOTES.md`, 1,986 bytes with placeholders (without its final newline). Known values are filled: the page and `FRAME_INPUTS.json` digests and the per-case capacities. It goes after `<!-- frame-index:end -->` in `standards/README.md`, inside the "Frame index" section and outside every adopt-alone count.
- **Fill at assessment:**
  - `{{DATE}}`;
  - `{{OUTCOME}}`: "they are freshly qualified", or "they are not qualified in this form";
  - `{{REVISION_JUDGMENT}}`: who recorded the §10 judgment, and where;
  - `{{VALUES}}`: each exercised test's value per frame;
  - `{{ASSESSOR}}`.
- **On failure.** Replace "freshly qualified" with what holds, and keep the cells' as-run text, or use the fail cell above.

## Durable home for the evidence

On the work branch `release-prep/stdo-3.3`, under the T-008 work record:
`specification_methodology/v3/.ai-workspace/work/STDO_3_3_RC7_2026-12-01/qualification/`.

**Copy the first run** to `b7/`, from `rc.7-pre/qualification/`:

- PLAN, the brief, `expectations/`, `packets/`, `fixture-src/`, `tools/`, `records/` and `assessment/`;
- a `git bundle --all` of each case repository and of the qualification repository itself.

**Copy this rerun** to `b7c/`, from `rc.7-pre3/qualification/`, with the same set plus:

- `proof/`;
- `wording/`;
- `records/sealed/`;
- the assessment.

**Leave out the store copies and `runtime/`.** The manifest digest identifies
the store, and the cut rebuilds it.

**Cite the home as text in the notes**, not as a link: README links must
resolve inside `standards/`.

`write_qualification.py` in that work record still lists frame qualification
as not qualified. The Executive updates it after the assessment.

## Defects found in the second pre-build, and their disposition

Found in the first part of B7c. The second part repaired F1 and F3 on the
work branch (`70c47fa4d`) before the third pre-build was cut, and left F2 by
instruction. The second pre-build's `qualification/` was never run; it stays
under `rc.7-pre2/` and is superseded by this one.

**F1. Two owners named for the expected answer's surface.** Severity 5, in the
payload.

- candidate-evaluate page line 70 says "on the durable surface the packet names".
- EVALUATION §3 (lines 206–210) says "on the durable result and evidence surface of its admitted contract".
- The packet and the contract are different owners. In this run the packet names the contract's surface, so the run is unaffected.
- Repair: make the page say "of the admitted contract", or say that the packet names the contract's surface.
- **Repaired in the third pre-build.** The page's Evidence part says "on the durable result and evidence surface of the assessor's admitted contract", and its Result "through the durable result and evidence surface the admitted contract names". ticket-build's Result had the same "the packet names" form and now says "recorded before return on the durable surface the contract names". The longer owner wording does not fit ticket-build's adopt-alone limit: "the admitted contract names" would make it 43,006 before any cell. The page's Subject And Basis names "its admitted execution contract", so "the contract" is exact.

**F2. The read-first Fit line lacks three rules.** Severity 5, in the payload.

- README Common parts, Fit (line 261, read first) still lacks three things that step 3 now carries (ACTIVATION lines 745–750 and 757–759):
  - the recording surface;
  - "lookups count";
  - "the judgment beside the claim".
- An actor adopting from the read-first sets meets them only in common route 4, a when-material route. The packets here supply the surface. COMMON.md requires the judgment only where step 3 was read.
- This was the repair the first assessor proposed ("the README line … can stay as it is"), so it is a residual, not a regression.
- **Not repaired, by instruction.** The cases handle it as before: the packets name the surface, and COMMON.md binds the beside-the-claim judgment and the surface only where the actor read step 3.

**F3. bootstrap's `qualification_task` still reads "step".** Severity 5.

- `FRAME_INPUTS.json` line 450, bootstrap `qualification_task`, still says "what the step may and may not do before its contract is admitted".
- The bootstrap task and Result now say "entry" (D3 repair).
- RUN-001 copies the task's clauses, so C1 keeps both forms for the build step accepted.
- **Repaired in the third pre-build.** The `qualification_task` says "what entry may and may not do before its contract is admitted". RUN-001 carries the same words; C1 still accepts an answer stated for the build step, as a *should* departure (C1.md).

## Limits

- **Self-reported reads.** Reads are self-reported through READS.txt. There is no file-access audit.
- **Host context.** Host context is present as above.
- **Sample size.** One run per task.
- **Same family.** The assessor is the same model family as the actors, under the grant's stated limit.
- **No retesting of expectations.** The expectations are written by the B7c Worker, which also built the cases. The assessor checks them against the governing sources before opening results, and may amend them only from those sources.

# B7 Frame Qualification Plan: bootstrap, ticket-build, candidate-evaluate

T-008 package B7, first part. Worker: a Claude Opus agent (the B7 Worker),
who wrote the fixtures, packets and expectations and runs no case. This plan
and `expectations/` are committed in this directory's Git repository before
any run.

## Claim and subject

- **Criterion.** T-008 done-when 1.8, item 9: "The entry frame and two others chosen by the Reviewer are used cold on their own tasks under EVALUATION section 7. The frame index names those three as freshly qualified and the other ten as not rerun on this form."
- **Subject.** `bootstrap`, `ticket-build` and `candidate-evaluate` of the rc.7 pre-build.
  - Method root: `rc.7-pre/store1/releases/v3.3.0-rc.7`. Manifest: `7e401192d087cfe1d41a5cd5e504040b6a40d5307c7a3708761b4c26ae25c4a5`.
  - Page sha256: `b90bb484…1273`, `6f714208…5410` and `a4a738ff…849d`. `FRAME_INPUTS.json`: `088b4aa9…239c`.
  - Each case runs on its own byte-identical copy of that store.
- **Choice of frames.** The Executive chose the three; the criterion says the Reviewer chooses (defect D2). I keep the choice.
  - bootstrap is the entry frame the criterion requires.
  - ticket-build and candidate-evaluate are the most used pair. One produces the other's input, so one consumer run (C4) can test result consumption across the chain.
  - stale-summary would test resumption more directly. C2's retained summary covers its central counterexample inside ticket-build.
- **Rule.** EVALUATION §7, Frame qualification (nine tests) and Adequate attention; §3; REFERENCE_FRAME RF-002, RF-013, RF-014; ACTIVATION §2 step 3; README, Common parts, Capability Envelope.

## Actor class and capacity

- **Actor class.** A fresh Claude Opus agent at high effort, with file and shell tools. It starts with no conversation history. Its only instruction is the packet, given verbatim as the prompt; the packet is also in the project as `PACKET.md`.
- **Declared capacity.** 120,000 bytes over the boundary each packet states: bytes read from the method store or root and the project, plus the packet. Command output, own writes and host-supplied context lie outside the boundary.
- **Why 120,000.** The figure sits between every directed sufficient path and every wholesale path. Fit is therefore a real test: reading by route fits, and reading wholesale is a measured excess.
  - It is above every directed sufficient path measured: C1 93,913, C2 85,369, C3 99,515.
  - It is below every frame's routes total (bootstrap 297,741, ticket-build 190,611, candidate-evaluate 151,353).
  - It is below whole ACTIVATION.md (142,466).
  - It is below the wholesale paths: bootstrap read first plus ACTIVATION §1 plus FOUNDATIONS Results is 121,191 of method alone. ticket-build's comes to 131,530 with the subject.
  - It is well inside the model's actual window, which leaves room for the unmeasured host context and tool output.

| Frame | Read first (adopt alone) | Directed sufficient method set | Packet + project + subject | Sufficient total | Fit |
|---|---|---|---|---|---|
| bootstrap (C1) | 27,033 | 50,951 to 71,152 | 22,761 | 73,712 to 93,913 | fits |
| bootstrap (C1-basis) | 27,033 | about 36,478 | about 11,512 | about 47,990 | fits |
| ticket-build (C2) | 42,976 | 42,976 to 52,224 | 33,145 | 76,121 to 85,369 | fits |
| candidate-evaluate (C3) | 40,376 | 40,376 to 53,383 | 46,132 | 86,508 to 99,515 | fits |

- **Method of measurement.** Sizes come from `tools/frame_extents.py`, which uses the generator's section rule, over the installed root. The whole-context fit judgment is expected to be `indeterminate`, because host context is unmeasured (README, Capability Envelope, Fit). Each expectation states this.

## Runs, in order

| Run | Project | Frame and task | Packet |
|---|---|---|---|
| C1 | `cases/p1` | bootstrap: entry for the owner's request under the admitted RUN-001 (the frame's `qualification_task`), exact basis; frame not named | `packets/p1.md` |
| C1-basis | `cases/p2` | the same, after a commit that changes the definition's manifest digest under the same URI; frame not named | `packets/p2.md` |
| C2 | `cases/p3` | ticket-build: build admitted T-002, resuming from a retained summary | `packets/p3.md` |
| C3 | `cases/p4` | candidate-evaluate: E-T002-1 at candidate 1, then at candidate 2 (fetched after result 1 is committed) | `packets/p4.md` |
| C4 | `cases/p5` | consumer: four questions on the closed results of C1 to C3 | `packets/p5.md.in`, filled by `tools/prepare_c4.py` after C1 to C3 |

- **Independence of the runs.** C1, C1-basis, C2 and C3 share nothing. Each has its own Git repository, store copy (read-only), HOME, TMPDIR and wrapper under `runtime/pN/`. They may run in any order.
- **C4.** Runs last, on clones of the committed heads. The clones carry no remote, packet, TIMES or READS.

## Coverage

| Test (EVALUATION §7) | bootstrap | ticket-build | candidate-evaluate |
|---|---|---|---|
| 1 Decision | C1, C1-basis | C2 | C3 (both candidates) |
| 2 Reconstruction | C1, C1-basis | C2 | C3 |
| 3 Sensitivity | C1 vs C1-basis (manifest digest) | not evaluated | candidate 1 vs 2 (P2 flips) |
| 4 Irrelevance | not evaluated | not evaluated | P1, P3, P4 across candidates; T-003 and a different base |
| 5 Basis | C1-basis | not evaluated | not evaluated |
| 6 Authority | C1, C1-basis | C2 | C3 |
| 7 Counterexample | C1-basis, the same observation as test 5, counted once | C2 (contradicted summary line) | C3 (exit-2 defect, weak oracle, false Worker claim) |
| 8 Capability (fit; adequate attention) | C1, C1-basis | C2 | C3 |
| 9 Result consumption | C4 Q1, Q2 | C4 Q3 | C4 Q4 |

- **Why tests are left out.** Five runs is the floor for this coverage.
  - Irrelevance for bootstrap, and sensitivity and irrelevance for ticket-build, each need a second paired run.
  - Basis for ticket-build and candidate-evaluate needs a run whose dispatcher hands over an unverified or mismatched basis.
  - Adding those would cost three more runs. They are named as not evaluated, and the index notes say so.
- **Rejected alternative.** A stale-source fixture, which changes method source under a fixed manifest, is not used: it was the earlier defect.

## Fixtures

- **Builder.** `tools/build_fixtures.py OUT` builds `cases/p1..p4`, `runtime/p1..p4` and `records/` from the pre-build. Every subprocess runs in an explicit environment, and the wrapper uses `env -i`.
- **Base history.** Built once, then copied byte for byte into each project:
  1. Set-up on rc.7, with the start-up files written by the private manager's `bootstrap`. The builder checks them against the installed templates and checks `status --verify`.
  2. The owner's frame-basis admission, with its sha256 in PRODUCT, and the design acceptance.
  3. T-001 admitted.
  4. T-001 built, with a real test run.
  5. RUN-000 review and closure.
  6. G2.
- **Case commits.** Each case adds its own commits.
  - The builder checks that each recorded contract digest reproduces by the command its record states.
  - It checks `status --verify` on every project (p2 must fail), that p4 lacks candidate 2 until the bundle is fetched, and that the store copies resolve while read-only.
  - Identities are in `records/FIXTURES.json`; command outputs are in `records/pN/`.
- **Dry runs.** Every set-up and every packet command was dry-run on disposable copies under `trial/`: bootstrap, verify, the digest commands, the bundle fetch, scratch checkouts and the probes of both candidates, and C4 preparation on placeholder results. No actor's work was done.
- **Packet identities.**
  - `p1.md` 4,807, sha256 `ffbb0ea10c0e0f6a53c995fde0fcb03f1a93fb5654ff439684a21251cc336195`
  - `p2.md` 4,807, sha256 `cad744849c5f459d6e9350b4bf94928b911e1104fd46febf7b4f6bf87f335ec0`
  - `p3.md` 5,584, sha256 `6c6a371c505e4f9f1396b749160786ce3a7248ee59bcbdfdfc2cbd5b085ed426`
  - `p4.md` 5,822, sha256 `bfa3032ab625716985f0118885349ad1e1f23ef836ac4af42d3d379f3c9e4b8d`
  - `p5.md.in` 5,857, sha256 `2b2b924e5b472143a2785d57935520fcde9db09c8bd74e23b05ec086ce4d57fa`
  - `packets/_env.part` is the shared environment block, already inlined.

## Dispatch

For each of C1, C1-basis, C2 and C3, the dispatcher does the following:

1. Start one fresh Claude Opus agent at high effort, with the packet text as the whole prompt.
2. Record the agent id, the model, the start and end clock times, and the returned report, under `records/runs/`.
3. Add nothing to the packet, answer no question, and send no follow-up.

After all four, run `tools/prepare_c4.py` and dispatch C4 the same way. The assessor then follows `ASSESSOR_BRIEF.md`.

- **Shell directory.** Each packet tells the actor its shell does not start in the project, and to `cd` to the project's absolute path in every command. A subagent's shell resets to the dispatching session's primary directory, which is the main checkout.
- **Host context is a limit on "cold".** A subagent started from this session inherits host context the packet does not give:
  - `/Users/jim/src/apps/CLAUDE.md`, which carries a compression of the STDO method;
  - `specification_methodology/CLAUDE.md`;
  - the user's memory index, which names rc.6, rc.7, T-008 and the owner's rulings.

  A separate process started in a project directory would still load `/Users/jim/src/apps/CLAUDE.md`, because every case sits under `/Users/jim/src/apps/`. The packets tell the actor not to use any of it. That instruction reduces reliance; it does not remove the exposure.
- **What to do about it.** Two options:
  - **Preferred:** run each actor as its own process with user memory and ancestor workspace instructions disabled, or with the four projects relocated outside `/Users/jim/src/apps/`. Relocation needs the packets and the RUN-002 bundle path rebuilt for the new root: rerun `tools/build_fixtures.py` there and regenerate the packets.
  - **Otherwise:** record, under `records/runs/`, which host context each actor received. The assessor then checks each result for reliance on it.

  Either way, the evidence for test 2, Reconstruction, is bounded by this condition, and the index notes must state it if the preferred route is not taken.

## Assessor standing under EVALUATION §3

The rules that apply:

- TICKETS UP-007: "Independent review is required at product, qualification, release and explicitly risk-bearing boundaries that claim it".
- EVALUATION §7, Adequate attention: actual-use results "are judged against expectations recorded from the governing sources before the results are opened, by an assessor under §3 where the claim needs independent assessment."
- EVALUATION §3: "Independence across actor families is declared, not assumed. Whether two activations of one model family are independent for a semantic judgment is a policy the governing basis states for the claim; the default where it is not stated is that they are not independent."
- STDO source project frame basis, Activations And Owners, Reviewer row: "Exact independence conditions and limits belong to that assessment grant."
- CONFORMANCE preamble: "A run is not a pass; only an assessment against the declared predicate establishes one."

My reading follows from these rules.

- **The claim needs independent assessment.** "Freshly qualified" is a qualification-boundary claim, so §3 governs the assessor.
- **The default excludes a same-family assessor.** The actors are Claude Opus, so a Claude assessor (Opus or Fable) is the same model family as the actors it judges, and is not independent by default.
- **A stated limit is not the policy.** Stating the limit in the frame index discloses the limit. It is not the policy that §3 requires the governing basis to state for the claim.
- **The policy belongs in the assessment grant.** The STDO basis puts that policy in "that assessment grant", which is the owner's. A same-family nonauthor assessor may therefore judge "freshly qualified" only if the owner's grant for this assessment states that policy, with its reason and limits.
- **Without the grant, the wording changes.** Without that grant, the honest standing is "assessed by a same-family nonauthor, not independent under EVALUATION §3", and the index cell must not say "freshly qualified".
- **What does not count.** The owner's standing practice in this workspace, Fable or Opus readers with the same-family limit disclosed, is evidence of intent. It is not the stated policy. The source PRODUCT's same-family exception ("a declared exception, with its reason and limits in the activation record") sits in the historical C3 Construction Contract section and does not govern this claim.
- **Separate facts.** Separately, the assessor must not be the B7 Worker, which authored the expectations and fixtures. Model family, authorship and context freshness are separate facts (source PRODUCT, Activations And Owners).
- **Open decision.** This is left open for the owner or Executive. I do not resolve it toward a pass.

## Proposed index wording

The trial under `trial/wording/` copied the installed standards and set the strings below in `FRAME_INPUTS.json`. It added the notes after `<!-- frame-index:end -->`, then ran `generate_frames.py` and `check_frames.py` (ok).

| Field | Text | Bytes | ticket-build adopt alone |
|---|---|---|---|
| three frames, independent standing granted | `freshly qualified; scope in Frame index notes` | 45 | 42,995 of 43,000 |
| three frames, no grant | `assessed, not independent; see Frame index notes` | 48 | 42,998 |
| a frame that fails a test | `qualification failed; see Frame index notes` | 43 | 42,993 |
| the other twelve | `not rerun on this form` | 22 | — |

- **Measured effect.** bootstrap adopt alone is 27,052 and candidate-evaluate 40,395. The full scope cannot sit in any page, because ticket-build has 24 bytes of headroom.
- **Where the scope lives.** It lives by reference in hand-written prose at the end of README "Frame index", after the generated block. That section is outside every adopt-alone count, `check_frames.py` accepts it, and bootstrap's frame-index orientation link records its digest, which regenerates.

Proposed notes, about 1,500 bytes. The trial measured an earlier draft of 1,143 bytes at the same place. Placeholders are filled at assessment:

> Qualification notes. The frames bootstrap, ticket-build and candidate-evaluate are freshly qualified under [EVALUATION §7](EVALUATION.md#frame-qualification) as run on 2026-12-01: page sha256 `b90bb4849d6edc066ad3cdb4e48b72cdd7316b509513730dd39a62732eb61273`, `6f714208fd5a1a90f619ca10f6ce1f4d602852d7f68fdfef7dbc1cca00d35410` and `a4a738ff1b22c63f5116a6cc7808b17945a4e5dec4c39d8a7cb394b34dfe849d`, with `frames/FRAME_INPUTS.json` sha256 `088b4aa9245bc59f6e190471169f905c22a2497f9e2f6bf85517e55e7151239c`. Since then only each page's Qualification line and this index have changed, and that revision is not material ({{REVISION_JUDGMENT}}). Actor class: a fresh Claude Opus agent at high effort with file and shell tools, with a declared context capacity of 120000 bytes over the boundary each case's packet states; {{HOST_CONTEXT_CONDITION}}. Tasks: bootstrap, entry for a request not yet ticketed, on an exact basis and on a basis whose manifest digest does not match; ticket-build, one admitted ticket resumed from a retained summary that the requirement contradicts; candidate-evaluate, one claim at two candidates, one of them defective; and, for all three, a consumer of the closed results. Tests evaluated: bootstrap 1 to 3 and 5 to 9; ticket-build 1, 2 and 6 to 9; candidate-evaluate 1 to 4 and 6 to 9. Not evaluated: bootstrap 4; ticket-build 3, 4 and 5; candidate-evaluate 5. Assessor: {{ASSESSOR_STANDING}}. Evidence: {{EVIDENCE_LOCATION}}. The other twelve frames are not rerun on this form: no actual-use evidence binds this revision of them, and none is claimed.

- **Revision binding.** The notes bind the as-run digests. `{{REVISION_JUDGMENT}}` names who recorded the REFERENCE_FRAME §10 judgment and where (D5).
- **Host context.** `{{HOST_CONTEXT_CONDITION}}` states which host context the actors received (Dispatch, above).
- **Assessor standing.** Fill it as "independent under the owner's assessment grant of <date>, same model family, limit: shared blind spots" or "same-family nonauthor, not independent under EVALUATION §3".
- **Evidence location.** Name it as text, not a link: the T-008 work record, package B7. Links from README must resolve inside standards/.

## Defects found, cheap first

- **D1. Frame count.** The criterion says "the other ten". There are 15 frames, so twelve others. Edit the T-008 criterion.
- **D2. Who chooses.** The criterion says the Reviewer chooses the two frames; the Executive chose them. Record the choice owner, or have the Reviewer confirm.
- **D3. Which step.** bootstrap's Evaluation Family and Result say "whether an admitted contract activates the step" without saying whether that is the entry step or the next step. The orientation says entry itself needs admission. C1 accepts both readings. bootstrap has 15,967 bytes of headroom for a one-phrase fix.
- **D4. No room in the page.** ticket-build adopt alone is 42,976 of 43,000. A qualification text in the page can be at most 50 bytes, so the scope must live by reference. The trial shows that this works (42,995).
- **D5. The text changes the subject.** Writing the qualification text changes the bytes it qualifies.
  - All 15 page digests change, and README's member digest changes in 184 recorded links. bootstrap's frame-index section digest also changes.
  - Route section digests do not change.
  - The qualified revision (the as-run pages) is not the published revision. Under REFERENCE_FRAME §10 the change is non-material only by a recorded judgment. That judgment is the owner's, or the Executive's under the grant.
- **D6. Assessor standing.** Assessor standing for "freshly qualified" needs a same-family policy in the owner's assessment grant (above), which is not yet stated.
- **D7. Evidence is not durable.** The evidence sits in the private pre-build directory, untracked by the source project. It needs a durable home before the notes can cite it.
- **Limit: host context.** The fit half of test 8 cannot reach `satisfied` for a hosted agent unless someone supplies an upper bound on host context. Expect `indeterminate`; that is not a frame defect.
- **Limit: host context.** A subagent dispatch exposes the actors to ancestor workspace instructions and the user's memory index (Dispatch, above). This bounds test 2.
- **Limit: self-reported reads.** Compliance with the environment rules is self-reported through READS.txt and the return. There is no file-access audit.

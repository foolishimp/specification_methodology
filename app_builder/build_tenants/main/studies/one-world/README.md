# One world without a screen

Run from the main tenant:

```sh
node studies/one-world/check.mjs
```

This stages and checks the four real implementations with no session copies. The corrected candidate passes **72 returned private tests and 20 integration tests**. The unmodified returns fail six additional integration regressions. See [the findings](FINDINGS.md) before adopting any returned source.

The recommendation is **pass for the corrected bounded headless candidate**, subject to independent review. This is Writer verification, not Product acceptance. T-036 can use the APIs below for a separately authorised view experiment. Continuous UI, the two view adapters, host consent, sensitive retention, live services and release are outside this result. The coordinator reports its original-platform offline host rerun passed 17/17 in the parent environment. That separate host result is not a check performed by this Writer or an acceptance of this repaired platform.

## What is staged

[inputs.json](inputs.json) lists 18 shared baseline files, 18 selected returned additions, exact receipt identities, original and corrected source hashes, proof membership and the installed Zod package identity. `candidate/` preserves tenant-relative code, design and test paths. `stage.mjs` verifies every selected input before copying it to a temporary Product-shaped tree. Product examples retain their relative paths. Existing dependencies are linked read-only; no package installation, build or Git operation is performed. The tested runtime is Node 24.7.0, using native TypeScript support, with Zod 4.1.12.

Only selected files are copied. No whole Product, session, private receipt, QA folder or adjacent study is needed. The fixed proof list deliberately excludes this README, evidence, future QA reports and the optional comparator. The only `parallel/` input in ordinary proof execution is the dated G7 JSON data. Neither kit logic nor expected kit answers enters the consumer or candidate adapters.

By default the command writes only to a disposable directory and removes it, including after failure. To retain fresh local evidence, pass an explicit output directory:

```sh
node studies/one-world/check.mjs --output /tmp/one-world-review
```

Keep the delivered study frozen. New review evidence belongs elsewhere. Digest drift causes refusal rather than silently selecting different inputs. The installed dependency check verifies package identity metadata; it is not an adversarial verification of the entire package installation.

## What the proof establishes

| T-035 obligation | Executed check | Retained evidence |
|---|---|---|
| 1. Reconcile and assemble | Helper checked board and four exact receipts; fresh four-way join passed 17 seeded comparator pairs and 72 private tests together. Actual assembled exports were loaded. | `evidence/initial-runs.json`, `unmodified-headless.log`, `unmodified-private.log`, `exports.json`; identities in `inputs.json` |
| 2. One history across readers | All 16 original/supplemental decisions; zero, one and three readers; 92 distinct event prefixes, 1,408 positions, 2,816 authorised prefix reads; JSON restarts, corrections, delivery forks and declaration ordering. | `evidence/r4/candidate/decisions.json`, `prefixes.json`, `recovery.json`, `perspectives.json`, `process-reader-counts.json` |
| 3. Knowledge and diagnosis | Desk/controller differ at 17:08. Identical 17:32 receipt-level outcomes have `[1,7,24]` versus `[25,7,0]` supported durations. A 16:28 start admits at 17:00 before sealing. Sydney reads 09:32 on 7 March. | `evidence/r4/candidate/comparisons.json`, `gaps.json` |
| 4. Interrupted readers | Real Node child processes lose the final notice, expire the confirmation lease, fail a refresh, duplicate replies, cross times/trials/branches and replace grants mid-request. Actual views are captured before, during and after each interruption. Recovery issues no domain command. Withheld delivery stays confirmed waiting. | `evidence/r4/candidate/process-interruptions.json`, `process-crossings.json` |
| 5. Transfer and substitution | STDO, Builder, Multiverse and business use the same read/diagnostic consumer. Static evidence paths, a replayed Builder queue, recovery gaps and all five oil clock stops are checked. An independent forward-support diagnostic implementation replaces the returned recursive implementation at the unchanged consumer. | `evidence/r4/candidate/transfers.json`, `transfer-paths.json`; `substitute.mjs`, `perspective.mjs` |
| Evaluation criteria | Omitted cause, future answer, double-counted work and a reader-generated event each fail the joint checks. Hidden ready and hard-blocked histories yield identical observer answers. Twenty-four changed arithmetic/identifier cases are checked from two standpoints. | `evidence/r4/candidate/negative-controls.json`, `hidden.json`, `arithmetic.json` |

Each retained answer carries its exact question, revision/subject, standpoint and owner confirmation. Full event traces retain causes, original source pins, order, commands, cost and the separate queue assumption. The final prefix check covers every distinct recorded prefix and every minute from the first nonzero input through trial end, plus the empty initial boundary. Equal-minute phases are an indivisible position in this API. An earlier run also exhausted all 21,776 minutes across the cases; it is retained separately and is not substituted for final-candidate verification.

Static publications are inspected without inventing run events. Builder ticks, Shipment 42 local minutes and dated G7 UTC minutes remain separate. Missing cross-clock mappings are refused. Legacy catalogue labels are descriptive; traversal does not infer typed computation, authority or compliance. A missing realisation stays a gap. The new perspective operates only on permitted answer data and changes no provider.

## Reproduce the original failures

```sh
node studies/one-world/check.mjs --returned
```

Expect **exit 1**, with all 72 private tests passing and all six T035-R regressions failing. Platform/index.ts, simulation/index.ts and analysis/index.ts now differ from their returns. Simulation/evidence.ts retains its exact supplied bytes; optional admitted receipt evidence is unchanged. The helper reverses only [repairs.json](repairs.json), then checks the reconstructed bytes against the exact returned hashes. It needs no join. [repairs.patch](repairs.patch) is the readable difference. `evidence/r5-r6/returned/` records this successful reproduction of failure. No modified source is labelled identical to a return.

The optional kit comparator is separate:

```sh
node studies/one-world/compare-kit.mjs
```

It tests the staged candidate against the public kit at seed 4242; 17 trial/rule pairs and rejection checks pass. All six extra P-only inputs now match exact plan, complete raw history, read and diagnosis, including the tied receipts. No normalization or conditional history-equality exception remains. The separate comparator also checks 28 exact read/diagnosis windows across record and participant roles, with independent known/effective bounds. It is not part of the proof execution path. Scoped TypeScript checking also passed; the exact command and timings are in `evidence/typecheck.json`. An initial compiler invocation unnecessarily requested unavailable Node type declarations; its failure is retained as `typecheck-before.*`. The selected pure TypeScript adapters require no such extra package.

## Continue at T-036

`node studies/one-world/stage.mjs` prints a disposable tenant directory and leaves it for inspection. A programmatic caller can use `const workspace = await stage()` and must call `workspace.close()` when done. A separately authorised T-036 Writer can overlay only the two selected UI additions in their tenant-relative paths in that disposable tree. Keep this proof and its source selections unchanged; do not copy another entire session.

Use these verified boundaries:

1. `models/index.ts`: `compile({format, publications, application, inputs})` produces the actual plan. `simulation/index.ts`: `simulate({format, plan, commands})` produces its history. The owner alone uses `createRun`, `stepRun`, `appendCorrection` or `forkRun`.
2. `platform/index.ts`: `read({format, history, question, request, grant})` returns only the authorised reply. `analysis/index.ts`: `diagnose({format, answer: reply.answer})` supplies its matching diagnosis. `inspectEvidence` and `compareAnswers` expose supported gaps and comparisons without raw-history access.
3. Give a participant only `host.reader` from `createProcessHost`; keep `host.owner` private. `createReader` requires a current synthetic grant, a unique pending request and the whole matching question. Apply responses only through `accept`. Render `view(performance.now())` and schedule another render at confirmation-lease expiry even if no notice arrives. A lost final notification must become visibly unknown without another world event.
4. Feed the accepted answer and matching diagnosis to the future `navigate`/`project` adapters. Pins, perspectives and cameras stay local. Sharing a view grants no authority. Restart begins paused without a grant or answer; fresh permission and a fresh read are required.

The supplied substitute establishes compatibility for the exercised authorised v3 answer domain, including partial and withheld cases; it is not qualified as a general replacement validator for hostile input. The executable G7 runner supports one bound call; two distinct calls compile to twice the cost but execution explicitly refuses that unsupported workload. Resource evidence consists of recorded work/cost and the explicit queue assumption, not a general scheduler or infrastructure measurement. No UI usability, unaided player or production security claim follows.

## Corrective history and final R4 result

The first R2 repair was on the wrong side and remains withdrawn. Optional admitted receipt pairs belong in consume/close evidence even when unconsumed. The R2 correction restored simulation/evidence.ts and repaired platform validation. R1/R3 remain intact.

The coordinator then authorised R4 to resolve the extra tied-receipt discrepancy. Simulation/index.ts now schedules admissions at a separate priority after same-minute receipts and before seal/consumption. Stable task ordering follows recorded receipt order, with supplied input first on a tie. No committed facts are sorted or rewritten. The former discrepancy and each failing-before result remain in evidence/correction and evidence/r4/before.log; they are historical, not current open failures.

The R4 regression exercises nine combinations: hard, waiting and P-only at minutes 1311, 1320 and 1321. It checks complete receipt/admission order, optional R flags, prefix reads/replay and resumed JSON RunState snapshots. All existing non-tied cases still pass. A read-only restorePrefix is not a resumable owner RunState; the first test confused those APIs, and its failure and test bytes are retained under evidence/r4/candidate-first and prefix-resume-test-before.mjs. The corrected test respects both boundaries.

The R4 proof and broad traces remain in evidence/r4. Current verification is in evidence/r5-r6/candidate and returned, with exact kit comparisons in evidence/r5-r6/comparator.log. These compact logs rerun the full proof without duplicating earlier large traces. The public API and T-036 staging instructions above are unchanged. No tied-history equality gap remains for the exercised cases; broader scheduling, UI, independent review and acceptance remain outside this proof.

## R5/R6 knowledge correction

A record answer now omits path until start is actually visible after all time filtering; the terminal receipt is named by the protocol’s derived slot. Participants receive no path. When start first becomes visible, diagnosis supports only that first link, without fabricating later facts.

Effective application, occurrence, knowledge and confirmed position remain distinct. A question may request an effective bound later than its known prefix or earlier than it. Analysis accepts that question while retaining all per-fact occurrence, knowledge, effective-bound and identity checks. The bound itself adds no evidence; attempted future-fact disclosure is rejected by both analysis and the reader.

Both failures were captured before implementation in evidence/r5-r6/before.log. Current compact proof logs retain their questions, visible fact IDs and diagnosis. Use `node studies/one-world/check.mjs --compact --output /tmp/one-world-review` to retain counts and test logs without copying the full trace collection again. Earlier freezes and evidence remain historical and identifiable. The standard command and T-036 interfaces are unchanged.

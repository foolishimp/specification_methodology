# One world headless checkpoint

## Predict before reading the evidence

Use 6 March 2026 in New York. P&L reaches the controller at 16:51. Risk work starts at 17:00. Calculation takes 1 minute, recording takes 7 minutes and delivery to the controller takes 24 minutes. The desk can see the recording when it finishes. Both inputs are required. One rule seals the inbox at 17:00 after any receipts at that minute. A separate rule waits for both inputs.

Write your predictions for these questions before running the command or reading below.

1. What can the desk and controller each know at 17:00, 17:08 and 17:32? What happens under each rule?
2. What changes with calculation, recording and delivery durations of 25, 7 and 0 minutes? Which evidence would distinguish the two trials?
3. What changes if only the original start moves to 16:28? What changes if delivery is withheld through the end of the trial?
4. What should happen to the recorded history when another reader opens it or loses its final notification?

After recording your predictions, launch the headless check from the repository root.

```sh
cd app_builder/build_tenants/main
node studies/one-world-verification/check.mjs
```

To read this page in TextEdit on Jim's Mac, run this separately from the repository root.

```sh
open -a TextEdit app_builder/build_tenants/main/studies/one-world-review/README.md
```

**Spoiler break. Record your predictions before continuing.**

---

## Result and exact subjects

The coordinator records **REVISE for the initial 207 files**, followed by **PASS with qualifications for the combined 218 files**. The supported scope is the bounded G7 explanation and permitted read transfers. This page preserves that technical checkpoint for Jim and the Executive. It supplies no Product acceptance or new independent judgment.

| Record | Exact subject | Standing |
|---|---|---|
| [Original QA](qa-public.json) | [207-file manifest](../one-world-verification/subject.json), SHA-256 `0d65fbea14bf5c6a993d32e0d164fa8c5e49e5c4c85bb2580d77595dbd290ab0` | Independent REVISE at 05:26 ACDT on 27 December |
| [Independent recheck](review-public.json) | [218-file combined manifest](combined-manifest.json), SHA-256 `4635d9b6517770c1fc66b4d61f478fc981706cfde492491990a9d1a299cbd0a2` | Independent PASS with qualifications at 05:37 ACDT |
| [Original input selection](../one-world/inputs.json) | SHA-256 `317ab79c8057d50843d85362c82cc43fc389ac8d8efc9103fa7295c057c22010` | Narrower execution inputs and original receipt identities |

The combined subject adds 11 supplemental files to the unchanged 207-file study. Both QA JSON files and the combined manifest are copied byte-for-byte. Each QA file preserves the original result, expectations, hashes, identity and audit. Hash the decoded UTF-8 `result` and `expectations` strings to verify their embedded digests. The [attestation](attestation.json) records this Writer's custody checks and evidence-file hashes.

The baseline is `b87ba2489f1564ec991900dd1ecba6979cf6306d`. The recorded board is `9bcbc0579c1a6df4e4d5a002d3801530eeedce70e9cab8cbb9fb7a1af9a18204`. The [Product definition](../../../../stdo_app_builder.json) verifies on `stdo://releases/v3.3.5/`, manifest `7cf6d4c240011a70b9f9efe65c291e4d6626bc7517ba757eb436d662463b7ad4`. This checkpoint adopts no successor Method.

## What the predictions can be compared with

The baseline desk sees the risk record at 17:08 and the controller receives it at 17:32. The hard close remains blocked. The separate wait rule becomes ready at 17:32. Slow calculation gives the same controller receipt time with supported durations `[25,7,0]`, compared with `[1,7,24]`. Starting the original work at 16:28 gives a 17:00 receipt and admission before the seal. Withheld delivery leaves the waiting trial waiting. Additional readers preserve the owner's history. Lost confirmation must become visibly unknown even without another world event.

The coordinator recomputed every subject hash and ran the supplemental command in an archive of the baseline with the exact additions and a dependency symlink. [Combined raw evidence](combined.txt) records **96 passes**, comprising 72 private, 20 integration and 4 supplemental tests. [Earlier clean evidence](clean-check.txt) records the 72 + 20 run. The [headless readiness record](headless-ready.json) predates the independent assessments and retains its original scope.

## How the review findings resolve

| Finding | Qualified reading of the recheck |
|---|---|
| F1 and F2 | The supplement invokes actual substituted functions through the same consumer. The original vacuous analysis assertion and output edits remain frozen historical evidence. |
| N1 | Count **seven substantive injected failures**. `appendAttempt` calls a denial stub and is excluded from that claim. The frozen supplemental Writer return's count of eight remains unchanged. Input mutation detection supplies the substantive reader-generated-event check. |
| N2 | Provenance is checked at the read-side consumer. Analysis does not authenticate arbitrary answers. |
| F3 | **33 analysis substitution comparisons** support one bounded substitute through the same consumer. The consumer uses the original `inspectEvidence` helper. Agreement establishes the exercised compatibility only. |
| F4 | **16 transfers** support permitted reads. Diagnosis outside G7 remains unresolved with empty mechanisms and null durations. Static traversal uses the existing perspective helper. |
| F5 | Four explanation records combine diagnosis and evidence inspection on the same input. The public diagnosis schema is unchanged. Altered-answer cases remain robustness probes. |

The first QA audit contains **11 probe calls**, including a failed trial lookup. Its original self-report and `operatorNotes` are preserved. The first gate's dash append set an array property instead of appending a fact. Disregard that injection. The [isolated operator probes](assessment-probes.json) preserve the corrected append, moved-receipt-only result and future-fact refusal. The corrected disconnected append left diagnosis unchanged. Moving only the receipt truncated the mechanism at the desk and removed durations.

## Six lanes and integration custody

The [frozen operator inventory](operator-inventory.json) retains all six clients, prompt digests, first runnable reports with their stated time sources, return times, receipt digests, proposed-file hashes and deterministic operator reruns. Its active Play entry is omitted. The first runnable times are Writer reports. They are separate from operator rerun observations.

| Lane | Ticket | Operator tests | Comparator pairs at seed 674991 | Type check |
|---|---|---|---|---|
| Models | T-029 | 26 | 17 | Passed |
| Simulation | T-030 | 18 | 17 | Passed |
| Analysis | T-031 | 15 | 17 | Passed |
| Platform | T-032 | 13 | 17 | Passed |
| Interaction | T-033 | 19 | 17 | Passed |
| Visualisation | T-034 | 15 | 17 | Passed |

These are six separate lane observations. Only the four headless adapters enter this assessed integration. The inventory also preserves the original integration activation and the align, tie, windows and supplemental revise activations, with assignment and return digests. Receipt digests identify custody. They establish no acceptance.

[R1–R6](../one-world/FINDINGS.md) were repaired in the integration candidate. Platform repairs cover prefix pins, optional admitted evidence, clock mapping and visible paths. Simulation repairs tied receipt ordering. Analysis repairs the distinction between effective and known bounds. The initial R2 simulation repair was withdrawn and the original evidence module restored. Three implementation files differ from their private returns. Original private sources remain intact. The unmodified returns passed 72 private tests and failed all six added integration regressions.

The coordinator's [17 platform tests](platform-host.txt) ran on the unmodified T-032 private copy after CLI loopback was blocked. This is separate offline packaged browser and MCP evidence. It establishes no actual desktop, live host or human trial, and supplies no host recheck of the repaired integration platform.

## Reproduction and continuation

Use Node 24.7.0 with the pinned existing dependencies identified by the input manifest. A clean checkout needs the baseline plus both exact frozen study trees. The command above uses their public staging helper, verifies source identity before and after, and cleans up disposable staging. It needs no private session or evidence room. Keep fresh output outside the two frozen studies.

For the additional operator comparison, run this from `app_builder/build_tenants/main`.

```sh
node studies/one-world-review/operator-check.mjs
```

This portable version uses public `stage.mjs` and cleanup. It compares exact plans, histories, replies and diagnoses against the public kit across 108 cases per matrix. The original [grid](grid-after.txt) records 1,296 comparisons and [window matrix](window-after.txt) records 3,240, each with zero errors. [Ordered evidence](ordered.txt) retains the optional-receipt checks. This Writer's [fresh operator output](operator-check.txt) is separate from those raw records and the independent assessments. The comparator is outside the ordinary headless proof and supplies no new independent semantics or counterfeit controls.

T-029's intake assignment wording came from the coordinator operating the helper. Its receipt is preserved. The only direct Jim quotation supplied for this checkpoint is “im going to bed, work through each one, i will review in the morning do not block”.

[T-035](../../../../.ai-workspace/tickets/backlog/T-035-prove-one-world-without-a-screen.md) remains in backlog. The coordinator records T-036 as eligible for bounded consideration. The separate activation owns final Play evidence, T-036 and the morning handoff. This Writer stops at the headless checkpoint. Broad security, retention, arbitrary histories, general simulation, UX, deployment, experience and Product acceptance remain outside the claim. Any intervention in the assessed candidate or tests invalidates reuse. Changes to the basis, manifests, inputs or evidence require affected-claim re-entry.

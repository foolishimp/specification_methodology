# Verification and review

[Planning entry](../../BACKLOG.md) · [Admission](INTAKE.md) · [Board readback](evidence/board.txt) · [Run consistency checks](check.py)

## Scope

30 December 2026, Adelaide. Multiverse only. This is a planning snapshot with local evidence. The direct Writer compared capabilities before adding work. Installed STDO 3.3.6 verified the Product Definition. The [retained development selection](../../contracts/stdo4/dev-l1/README.md) matched all 16 live inputs. The current Builder reported W52B. The direct intake exercises the proposed 4.0 principles manually. It supplies no evidence of an enforced 4.0 workflow, release or protected write. No change to installed software, upstream tickets, the Product Definition, older evidence or Git history.

## Checks performed

| Check | Result | Limit |
|---|---|---|
| [Earlier evidence](../comments/codex/20261229T021715-multiverse-poc-audit/sources.sha256) and [observer evidence](../../build_tenants/main/studies/observer-calculus/SHA256SUMS) | All 303 and 31 file digests matched. The audit CSV, catalogue and development selection have separate checks. | Byte identity alone cannot establish truth. The historical cases and Lean comparison were read from retained results. |
| [Earlier carriers](previous.sha256) and [Builder readback](evidence/board.txt) | All 52 pre-existing files unchanged. Ten unique backlog paths added. Reapplying the same prepared set added zero. Builder reports 59 backlog, one active, two done. | Local replay used content comparison and exclusive file creation. Semantic deduplication was manual. Builder reports the event log absent for active T-039. Do not infer a running or resumable Builder operation. |
| [Evidence routing](trace.csv) | 770 original rows plus 11 separately identified observer findings. Every study has one primary outcome. Each refuted row has a distinct place in the challenge table. Each new ticket and its study and feature routes agree in both directions. | The routing is a proposed grouping. One negative control can inform multiple outcomes. Cases, artefact copies, test assertions and delivered features have different counts. |
| [Tenant](evidence/tenant.log) | In a separate copy with local dependencies and no previous distribution, npm test rebuilt the offline tenant. 48 parallel and lifecycle checks, 351 unit and host checks and 265 browser checks passed. | These 664 checks cover their own paths only. The succession tests had previously shown that equal totals can conceal a changed return position. No unaided trial. |
| [Navigation 5 and history](evidence/navigation-and-history.log) | 88 controller and domain tests passed. The Navigation 5 browser journey passed at 1440 and 390, including minimap, saved views, instruments and pinning. T-040 gesture and recovery scripts also ran. | Chromium automation does not verify a physical Mac trackpad. The two builds use different catalogues. This is a capability comparison, not a controlled attribution of performance. |
| [T-040 browser](evidence/history-readback.log) | Passed after supplying three baseline inputs in scratch. The runner verified the expected hashes. No unexpected events reported. | The initial [log](evidence/navigation-and-history.log) ends with a missing dataset. Restoring that from the self-build archive exposed the [next missing page](evidence/missing-input.log). Copied both retained comparison pages into scratch, then reran. The history build alone does not supply these browser dependencies. |
| [Control sample](controls.json) | The [probe](probe.mjs) opened both rebuilt pages offline, with separate browser contexts and normal motion at 1600 × 1000. It captured visible controls at opening and with settings open. | Different states can expose additional controls. The sample establishes presence and initial settings. It cannot certify removal, usability or whole-product parity. |
| [Build chain](evidence/build-chain.log) | The checker exited 1 on the changed UX source. B-010 still applies. | Component and Method checks succeeded. Withhold the aggregate claim. |
| [Offline explorer](index.html) | Chromium at 1440 and 390 verified counts, search, filters, nested evidence links and width. All local planning links and explicit anchors resolve in the source tree. | Markdown presentation depends on the local reader. No publication. |

[442 selected source and baseline digests](evidence/tested.sha256) matched between the scratch copy and the working tree. These include code, tests, example JSON, locks, selected studies and the two retained comparison pages. They exclude dependencies, earlier parallel work copies and the execution environment. Scratch path prefixes in the study logs are abbreviated to $SCRATCH.

## Independent review

Fable 5.2 performed two read-only, single-turn reviews of selected material. Each folder has the assignment, hashes, exact subject archive, return and receipt. The local checker reconstructs both packets. Fable had no tools and ran no tests.

1. [Initial assessment](review/assessment/review.md) held filing. The second subject included the missing return regression, earlier route and prediction work, explicit editor and privacy dependencies and ranked priorities.
2. [Recheck](review/recheck/review.md) found all three earlier high findings resolved and made filing conditional on corrections. The final Writer applied all five groups below before filing. The reviewer did not see or approve the final bytes.

| Recheck | Disposition in filed scope |
|---|---|
| 1 · One-way links and standing | Added study back-references and checks for A19, D09-04, untrusted claims and transferred examples. T-029 and T-047 cover the unfamiliar case. T-043 keeps the independent host comparison on G7. T-050 and T-043 are explicit F05 and B16 consumers respectively. Verify the relationship in both directions. |
| 2 · Duplicate authority test | T-050 limits the judgement to the execution mandate and recourse. Durable saved-view authority belongs solely to T-046. |
| 3 · Continuity scope | T-047 points to [the comparison table](PRESERVATION.md) with the control sample as a minimum. Test named places, Observations, Reset HUD, the optional earlier layout action and self-inspection. The report limits the arrangement finding to what was sampled. |
| 4 · Build chain | T-049 carries the B-010 restriction on mixed evidence. |
| 5 · Existing recovery defects | T-051 checks B-005 and B-008 before routing a break as a new handoff problem. |

## Recheck the snapshot

From the Multiverse directory with the repository environment selected, run these read-only commands.

```sh
python3.13 -IB .ai-workspace/feature-plan/check.py
python3.13 -IB scripts/check_stdo4_l1.py --live
stdo-builder show .
```

The first check intentionally compares the specific intake snapshot. On a changed board or changed inputs, review the affected decisions against the new facts and retain this snapshot as evidence. The live comparison is separate so upstream changes remain visible. To reproduce the optional browser comparison, build the two pages in a disposable tenant copy with its installed dependencies. Supply their HTML paths to [the probe](probe.mjs). Keep the original test subject unchanged.

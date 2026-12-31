# T-039 independent reviews

Jim authorised the twelve local tasks. The Executive assigned separate Writers and received read-only assessments from Claude Fable 5.2 (`claude-fable-5-2`). Each report below links to its own session receipt. Times come from `duration_ms`. The [source-first expectations](expectations/review.md) preceded candidate access ([56.641 s](expectations/receipt.json)).

| Report | Session receipt | Seconds | Inputs / context | Assignment and limit |
|---|---|---:|---:|---|
| [QA1](qa1/review.md) | [ba6fbc16](qa1/receipt.json) | 127.856 | 27 / 375 | Tasks 1–3. Baseline and Back measurement before reconciliation. Four findings. |
| [QA2](qa2/review.md) | [f94a1836](qa2/receipt.json) | 125.726 | 30 / 375 | Tasks 4–6. Recursive self-model and navigation. Four findings. |
| [QA3](qa3/review.md) | [6ce8fac2](qa3/receipt.json) | 390.947 | 113 / 472 | Tasks 7–10 with the earlier work and reconciliation. Reducer evidence leaves shared effects and protective duties open. |
| [QA4](qa4/review.md) | [23ddf8db](qa4/receipt.json) | 205.574 | 188 / 476 | Task 11. The first recipe conflicted with focused control behaviour. |
| [QA4r](qa4r/review.md) | [1985ccb0](qa4r/receipt.json) | 169.066 | 212 / 476 | Recheck of focus and negative tests in revised source. The comparison was still prospective. |
| [QA4s](qa4s/review.md) | [82b65477](qa4s/receipt.json) | 129.979 | 248 / 478 | Layout repair and stage 5 intake. The 04r failure stands. Actual comparison remained open. |
| [QA5](qa5/review.md) | [9445bafa](qa5/receipt.json) | 368.800 | 317 / 526 | Task 12. Narrow local comparison supported as recorded. Six findings remain. A Writer authored the proposal using successor measurements. |

Each `inputs.sha256` fixes the subject of that report. Each `context.sha256` fixes the material supplied alongside it. Earlier findings stay with those exact files. A later review covers its own assignment even where the inventory includes earlier stages. Listing a file supplies no evidence that the reviewer executed it.

## Verify from app_builder

```sh
R=build_tenants/main/studies/self-build/reviews
python3.13 -IB "$R/check.py"
python3.13 -IB "$R/check.py" --zip-only
```

The [checker](check.py) pins the receipts and uses their hashes for reports and both lists. It reads each ticket from that review's `T-039.txt`, never the active ticket. QA1, QA2 and QA3 captured different revisions. For QA4, QA4r, QA4s and QA5 respectively, `PRIOR.md` means the retained QA3, QA4, QA4r and QA4s report. Only QA4s uses the operator's [browser diagnostic](qa4s/LAYOUT.txt) and [two source hashes](qa4s/LAYOUT.sha256). Both diagnostic files match the context and both source files are checked.

The default checks the installed `build_tenants/main/dist/multiverse-lab/self-build` tree and the [offline ZIP](../05-offline/Multiverse.zip). For an absent installation, `--zip-only` checks the same reviewed bytes under `Multiverse/` inside the ZIP. A fresh extraction at the installed path also works. File hashes say nothing about whether the original installer reproduced timestamps. Missing or changed evidence fails the selected check. Trust the checker separately to detect replacement of the archive. Private request and tool history digests in receipts have no retained payload here and remain unchecked.

## Writer return · 29 December 2026, Adelaide

The operator assigned Codex direct Writer only this review directory under the [project frame](../../../../../specification/REFERENCE_FRAME_BASIS.md). I used the verified [Product Definition](../../../../../stdo_app_builder.json) on installed STDO 3.3.6 and checked the [working contract](../../../../../specification/requirements/STDO_4.md) snapshot and twelve pins. The worker selector returned `starter_not_selected`. I used the installed sources directly without an SDLC default. Full local hashing was sufficient for preservation.

Started 06:47:22 ACDT. First byte comparison completed 06:48:00. All six earlier lists of inputs and their contexts matched by 06:48:08. I kept the original expectations and QA1–2 records, added the ticket copies and diagnostic pair, and preserved the later reports, receipts and lists verbatim.

QA5 receipt observed 06:53:11. Its input list matches the operator's frozen SHA-256 `7c763fc0013ce450aed80c68c1b098c4b0ab64ad918d41d3abb58ed73548d41b`. The 50 delivered files belong to context. The ZIP belongs to inputs. Both commands passed at 06:53:28 with zero unmatched digests across 1,135 input and 3,178 context rows, counting repeated paths per review.

Disposable copies rejected changes to a receipt, report, input list, ticket, diagnostic, subject file, installed page and ZIP. A missing ticket failed. Removing the installed tree produced 50 failures in default mode. ZIP mode passed, as did default mode after fresh extraction. The Product reference check passed. This study falls outside the manager's authored pages, so archive links have a separate local check.

Returned to the Executive at 06:53:52 ACDT for assessment. No proof subject or live ticket changed. Independent findings, the [T-012 intake gap](../../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md), [T-028 joint demonstration](../../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md), human trials and Jim's decisions remain separate. This record grants no build, publication or deployment authority.

# Evidence for the architecture review

[Reconciliation](README.md) · [Assignment](ASSIGNMENT.md) · [Source ranges](SUBJECT.json) · [Closed input](packet.txt.gz)

## What each reviewer could see

Two fresh clients received the same 102,467 UTF-8 bytes via standard input. The thirteen source ranges include Multiverse's existing Product and working agreement, selected design and investigation records, the proposed contracts, the example observations and the narrow Lean model. The assignment asks each reviewer to attack the decomposition and supply an alternative. It excludes earlier opinions and the other reviewer's work. The reviewers had no tools available for checking the host. The following checks were made separately in the Multiverse workspace.

The receipts preserve client observations and answer hashes. The Codex client printed the selected model, max reasoning and read-only sandbox, echoed the packet and returned the same answer on stdout and in its final-message file, allowing a final newline. For Fable the running process showed `--model claude-fable-5-2 --effort max`. Its initial event indicates per-turn effort and no tools or MCP servers. Fable completed one invocation in three client turns. The first two hit output limits. The client issued two automatic continuations in the same session. Neither contained human input or peer evidence. I verified the one final answer against the success event and the model actually reported. These are observations of client settings. The underlying inference budget is opaque. The receipts omit private client state and intermediate events.

## Independent checks of the examples

**Two visits can publish the same view.** The [Projects control](projection.mjs) runs the existing tenant code against two visits in [before.json](../T-051/results/before.json). Both select `mv.record / mv.return.2 / corrected`. As recorded, their framing differs. The control aligns layer, position and zoom only. The two publications now equal [shared.json](../T-051/results/shared.json). Back still leads to `wrong` and `binding`, respectively. A recipient goes back to their own overview. Adding run, branch and event fields ad hoc fails the current portable schema. This shows why restoring a private route requires more information than the shared publication contains. It does not establish how a future service will handle permissions. [Results](projection.json)

A separate, synthetic change of owner keeps the local key and changes the stamp. The reader reports a conflict. That is a useful defence against substitution. It supplies no evidence that the local key alone can identify a subject across independent publishers.

Fable raised the effect of renaming a relationship. I changed its label under an unchanged pin in memory. The computed focus key changed. Back restored the original visit including the old focus string, and the reader reported a source conflict. This distinguishes restoring the stored address from finding a usable focus target. The test does not exercise browser focus or a valid version migration.

**A trial is already represented in the local example.** The [host projection](../../../build_tenants/main/design/induction/journey.mjs#L23) supplies the trial as `Scope.revision` to [Return.lean](../../../build_tenants/main/design/induction/Return.lean#L11). The formal result assumes an accurate disclosed snapshot. The [five probes](run-scope.py) send data directly to the unchanged Lean entry point. They use one positive path and a receipt with no disclosed producer. [Actual outputs](run-scope.json)

| Input | What the local resolver returned |
|---|---|
| Recorded `start`, selected `R@3` | Moved to `R@3` |
| Same request, another disclosed trial | No target |
| Another trial with a synthetic producer and matching choice | No target |
| Same local scope with the synthetic producer and matching choice | Moved to `second-source` |
| Recorded `P.in` | No target, stayed on `P.in` |

The synthetic row intentionally breaks the host premise. It demonstrates where the check ends. It establishes neither a host mix-up nor a failure of the proved theorem. A real mesh must bind the projected trial to the source owner, the invocation and the disclosed relations before relying on the result.

**Offline replay has an explicit limitation elsewhere.** [REQ-RUN-002](../../../specification/requirements/DELIVERY.md#req-run-002-contain-and-reproduce-experiments) preserves the original subject to access and retention rules. [R07](../../../specification/requirements/DECISIONS.md#r07-what-can-still-be-proved-after-access-changes) leaves retention to the data owner and allows exact replay to become impossible. [REQ-BUILD-003](../../../specification/requirements/DELIVERY.md#req-build-003-preserve-project-history) excludes personal history from ordinary exports. Those texts sit outside the reviewers' packet. No approved field-level retention policy or implemented revocation mechanism was verified here.

**Lost replies already have a local precedent.** [REQ-BUILD-001 and 002](../../../specification/requirements/DELIVERY.md#req-build-002-observe-and-resume-builder-work) require distinct requests, recovery by inspection and an explicit unresolved result. [R04](../../../specification/requirements/DECISIONS.md#r04-can-a-lost-reply-cause-a-second-request) holds the consequential route pending target support. [R17](../../../specification/requirements/DECISIONS.md#r17-which-authority-did-the-target-act-on) asks which authority the target used. The [trade example](../../../specification/requirements/TRADE.md#handover-and-recovery) requires independent recovery of a simulated approval.

I ran the [existing tests](../../../build_tenants/main/tests/executive-builder.test.ts#L110) of the [rehearsal bridge](../../../build_tenants/main/code/executive/builder.mjs#L146) using `node --test --test-reporter=spec tests/executive-builder.test.ts` in `build_tenants/main`. [All six passed](intake.log). With a lost reply and no visible listing, the bridge reports unknown. When the matching record becomes visible it reports observed and preserves the unknown reply. An altered ticket or missing write leaves the result unknown. A durable reservation prevents a second write within the rehearsal. The tests substitute both Git and Builder. They provide no evidence of atomicity at a live target, coordination across independent copies, or delivery of a build. A recorded backlog ticket has a narrower meaning than commissioning or accepting the built successor.

## Development dependency comparison

The verified Multiverse definition selects installed STDO 3.3.6. The reviewers saw the pinned Multiverse working agreement. For the independent projection check, I compared the [existing L1 experiment](../../../contracts/stdo4/dev-l1/README.md) with the private [T-053 F1 source kit](../../../../specification_methodology/v3/.ai-workspace/work/T-053/freeze/RETURN.md). Both consumer directories were separate scratch copies. I checked the two package manifests and identical Lean and Lake locks, matched all nine dependency revisions and used Lean 4.35.0. For F1 I followed the packaged README through the typed examples, graph comparison and verifier. All 72 retained results matched the existing output byte for byte in each kit. The five probes also matched each other. [Kit identities and output hashes](compatibility.json) · [F1 verification](f1-verification.log)

This comparison covers one consumer. Neither the Product binding nor the review packet changed. No inference about qualification, other consumers, deployed services, or concurrent operation follows from the comparison.

## Replay

Run from `app_builder`. The first command checks the archived packet, independent client records and raw answer hashes. The second also requires the original source tree, Node 24 and the existing tenant dependencies and will report any source drift.

```sh
review=.ai-workspace/work/T-051-architecture-red-team
python3.13 -IB "$review/check.py"
python3.13 -IB "$review/check.py" --live
```

To rerun the Lean comparisons, prepare the L1 and F1 kits under the instructions linked above. Use their verified, built `consumer` directories with the locked toolchain on PATH and LEAN_PATH unset. Add `--consumer "$L1/consumer" --consumer "$F1/consumer"` to the second command. The 72 comparisons and five probes run against each. Replay checks the retained records. It makes no model calls.

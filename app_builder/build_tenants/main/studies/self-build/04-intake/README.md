# T-039 QA3 F5 · Acknowledged private intake

**Writer result for the operator · satisfied for one synthetic ticket.** Jim’s 29 December grant covered this directory and one fresh private fixture. Medium effort covered two byte changes and the effect boundary. I produced this evidence locally as the assigned direct Writer. Fable QA remains open.

[Installed W52B](proof/receipt.json) adds a full stop after the workspace argument at src/library/library.js line 173. For workspace `.` the [reply](proof/reply.txt) ends in `run ..\n`. [Adapter line 308](intake.py) and [reader line 60](verify.mjs) each gain one period. [Delta check](delta.sh) pins both [original tools](../03-intake/README.md) and the unchanged [generator](synthetic.mjs), reconstructs the expected bytes with sed and compares every byte. The [previous failure](../04-duty/README.md) stands.

## Local production record

Adelaide time, 29 December 2026. First reading 06:05:58 during intake. At 06:06:49 the exact diff and installation checks had passed. I generated [review.json](proof/review.json) with `node synthetic.mjs` and bound a [five-minute grant](proof/grant.json) at 06:06:57. The synthetic packet is deterministic. The directory, grant, checkout and reservation were new.

Historical arguments only. From this directory I used the direct environment below and ran the two commands in separate processes. Never replay this case.

```text
c=/private/tmp/mv-intake-8S6dXKp2
p=5f01399d6d22dcd4b63fc4c3da7b066a6533bee07ad37e002846c451f04dd539
g=73a7b8f83b6c3ded2277f058a5fa5d36c7f16f0cf66bea83b7a7f7c0c05cd3e9
python3.13 -IB intake.py take "$c" "$p" "$g"
python3.13 -IB intake.py status "$c" "$p" "$g"
```

| Time | Observation |
|---|---|
| 06:07:02–07 | Normal take exited 0. One main fixture commit, no remote. Empty show and pinned registry preceded one ticket [event](proof/events.log) at 06:07:05. Show found one backlog ticket. Export and seal completed. |
| 06:07:08 | Fresh status exited 0 with the same path, acknowledged reply and proposal digest. |
| 06:07:15 | Four-argument reader matched the copied [receipt](proof/receipt.json) against the take pin `6f81b250e6edeaedf8366bb76dac9705aab30283a9317fba43b06ad80b55ffa1`. |
| 06:07:28 | Rechecked origin, reservation, marker, seal and all 581 [ticket bytes](proof/ticket.md). In process, take refused “already reserved” with mkdir blocked. Observe refused “reply mismatch” when only the read of reply.txt returned one period. Board tree digest stayed `9145cb1793709449596f7280ca6ebf0535443f848cb1f786019bf84aff25116d`. Added REVOKED. Fresh status exited 2. Left the private case sealed and reserved. |
| 06:07:53 and 06:08:04 | Offline checks passed. |

## Recheck offline

Run here with the existing tenant dependencies. [Checks](check.py) regenerate the packet, compare grant, event and reply, and run fresh readers on temporary proof copies. Five omissions, five alterations and three changed replies with recomputed pins failed. The old reader accepted the single period and refused the authentic reply. Use four arguments for this proof. The unchanged zero-argument demo embeds the earlier interrupted receipt pin and fails here.

```sh
shasum -a 256 -c INPUTS.sha256
python3.13 -IB check.py
```

## Later operator use after Fable QA

Hold real intake. Require independent review of the [exact candidate and proof](INPUTS.sha256), separate QA of the actual packet and fresh authority for one private write. From app_builder in an exclusive direct shell with the bridge off use the following setup.

```sh
export PATH="/Library/Developer/CommandLineTools/usr/bin:$PATH"
. ../scripts/stdo-env.sh
STDO=$(python3.13 -IB .agents/stdo-skills/decision.py --manager)
"$STDO" status --definition stdo_app_builder.json --verify
I=build_tenants/main/studies/self-build/04-intake
umask 077
case_dir=$(mktemp -d /private/tmp/mv-intake-XXXXXXXX)
```

Follow the [four-file grant specification](../03-intake/README.md#later-licensed-operator) with this new I. Verify review.json, authority.txt, qa.txt and grant.json against actual issuers, scope, expiry and withdrawal. Keep secrets out of command arguments and proposals. Confirm proposal_sha and grant_sha independently before take. Set receipt_sha from the separately recorded successful export. Stop at any mismatch.

```sh
node build_tenants/main/code/executive/builder.mjs preview "$case_dir/review.json"
python3.13 -IB "$I/intake.py" take "$case_dir" "$proposal_sha" "$grant_sha"
python3.13 -IB "$I/intake.py" status "$case_dir" "$proposal_sha" "$grant_sha"
node "$I/verify.mjs" "$case_dir/review.json" "$proposal_sha" "$case_dir/proof" "$receipt_sha"
```

Consume the reservation once across operators. Never repeat take or replace an uncertain case. While authorised use status for readback. Only for a confirmed match with absent export may recover replace status once to export and seal. Withdrawal blocks all three verbs. Preserve the trigger, original deadline and permitted evidence. The [04-duty read path](../04-duty/README.md#what-survives-withdrawal) needs separate confidential examiner standing limited to the named evidence. It grants no write, retry or restored access. Its simulated credential cannot serve this case. Without such standing keep the outcome unknown and seek independent examination and an empowered impartial decision maker through the operator. No appointment or remedy delivery is established.

## Basis and limits

[Multiverse](../../../../../stdo_app_builder.json) on verified installed STDO 3.3.6 with manifest in the receipt, [project frame](../../../../../specification/REFERENCE_FRAME_BASIS.md) and [STDO 4](../../../../../specification/requirements/STDO_4.md#check-the-baseline) snapshot, embedded selection and 12 live pins checked. Direct Worker returned starter_not_selected. Used installed bootstrap, ACTIVATION, TICKETS and EVALUATION directly without an SDLC default. This study changes no Product pages.

[Goals](../../../../../specification/GOALS.md), [strategy](../../../../../.ai-workspace/comments/codex/20261228T224807_STRATEGY_multiverse-product-definition.md#evidence-before-a-successor), [T-012](../../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md) and [T-028](../../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md) separate historical observation from commissioning. Digests cannot authenticate my account or prove current state. Real delivery and successor fitness remain indeterminate. No owner decision, launch, live dispatch, publication or deployment.

**Writer return to the operator · 2026-12-29 06:08:47 ACDT.** Final pins, offline tests and local link targets passed. Submit this exact subject for independent Fable QA.

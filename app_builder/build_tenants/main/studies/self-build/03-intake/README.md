# One isolated backlog intake

**T-039 tasks 3 and 8 · Writer return to the operator.** W52B wrote one synthetic ticket in a new private repository. After the adapter exited before saving the reply, a new process found that exact ticket. The [receipt](proof/receipt.json) retains the empty and occupied board responses, registry output, installed versions, six workspace pins, fixture identity and Builder's written marker. The reply remains unknown.

The [ticket](proof/ticket.md) is the 581 UTF-8 bytes of the [native preview](proof/preview.json), including its final newline. Its [SHA-256](proof/ticket.sha256) is `5f01399d6d22dcd4b63fc4c3da7b066a6533bee07ad37e002846c451f04dd539`. Receipt SHA-256 is `ea328864b4076ce70497bfe42af9e1ecd4abff5eb99ad8be3791180b0716f0e0`.

## Inspect without writing

From app_builder with the existing Node 24 and tenant dependencies, run the offline check.

```sh
I=build_tenants/main/studies/self-build/03-intake
node "$I/verify.mjs"
```

The [reader](verify.mjs) regenerates the [synthetic packet](synthetic.mjs), calls the native preview, compares ticket bytes, independently calculates Git's blob identity and checks the receipt, pinned registry and recorded lane. It issues no Builder command. It also rejects each missing file, each altered file, a different review revision and a changed lane even with a recomputed receipt digest. This proves historical consistency only. It cannot establish authorship, present board state or independent QA.

## Later licensed operator

Use only with separate, current authority for one private intake, after QA of the exact revision. No real proposal was used here. Run from this app_builder checkout with its existing dependencies and installations. Start in a direct shell with the old bridge off. No existing checkout can be passed as the target.

```sh
export PATH="/Library/Developer/CommandLineTools/usr/bin:$PATH"
. ../scripts/stdo-env.sh
STDO=$(python3.13 -IB .agents/stdo-skills/decision.py --manager)
"$STDO" status --definition stdo_app_builder.json --verify
I=build_tenants/main/studies/self-build/03-intake
umask 077
case_dir=$(mktemp -d /private/tmp/mv-intake-XXXXXXXX)
```

Place only four owner-controlled, single-link regular files there. Use the exact reviewed `review.json`, the authorising record `authority.txt`, the independent result `qa.txt` and a UTF-8 `grant.json` with exactly these fields. Keep private evidence outside the board. Check all material against the actual mandate, QA and revocation source. Include only proposal text suitable for local command arguments, a private ticket and the permitted export. No secrets.

| Grant field | Required value |
|---|---|
| case | Final directory name from mktemp |
| scope | `one-private-backlog-ticket/1` |
| packet | SHA-256 of the reviewed review.json file |
| proposal | Reviewed SHA-256 of the exact native proposalText |
| authority, qa | Separate SHA-256 strings of the two nonempty records |
| expires | Integer Unix time in seconds within the actual grant |

Inspect `node build_tenants/main/code/executive/builder.mjs preview "$case_dir/review.json"` before intake. Set `proposal_sha` and `grant_sha` from the independently confirmed proposal and grant digests, in lowercase hex. The records bind bytes. The operator must verify their meaning, issuer, scope, validity interval, completeness and QA result. Refuse on uncertainty. Place a `REVOKED` marker in the case to block further use on withdrawal. This single-operator procedure assumes exclusive control of the host, installation and case through the effect. It cannot detect an unreported withdrawal or protect against concurrent privileged changes.

**One intake command**

```sh
python3.13 -IB "$I/intake.py" take "$case_dir" "$proposal_sha" "$grant_sha"
```

The [adapter](intake.py) verifies the native sources, Zod, packet, proposal, Method manager result, W52B launcher and package inventory. It creates an exclusive attempt directory and a fresh main repository inside it with hooks disabled, no remote, no copied tickets and a single fixture commit. It checks the empty board, registry, Git state and bindings, persists the reservation, then rechecks before sending the words once. The only Builder verbs are show, registry and ticket. Proof export uses exclusive creation and seals the board read-only. File modes protect against accidental edits. They do not provide permanent immutability.

**Never repeat take after uncertainty.** Preserve the case. With the original valid grant, inspect without writing. Only if the ticket matches and proof is absent, use recover once to export the observation and seal the fixture. Neither path sends a ticket.

```sh
python3.13 -IB "$I/intake.py" status "$case_dir" "$proposal_sha" "$grant_sha"
python3.13 -IB "$I/intake.py" recover "$case_dir" "$proposal_sha" "$grant_sha"
```

A refusal, missing target, expired permission, partial export or conflicting evidence leaves the affected claim unresolved. Return it to the operator. Reservations protect one intact case only. Do not delete a reservation, reconstruct a case or change the path to resolve uncertainty. Use the printed receiptSHA256 from take or recover as a separately retained pin. Before disposal, retain the four proof files intact under the authorised retention terms and verify them with the original packet.

```sh
node "$I/verify.mjs" "$case_dir/review.json" "$proposal_sha" "$case_dir/proof" "$receipt_sha"
```

## What was exercised

[Jim's local mandate](../../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md) and the direct 29 December 2026 Writer assignment admitted this exact study under the [project frame](../../../../../specification/REFERENCE_FRAME_BASIS.md). I used high effort to check effect permissions, identity and recovery. The boundary was this directory and my private disposable tests. The Executive receives the result. The shared ticket, Product pages, design, [historical adapter](../../../code/executive/builder.mjs), original evidence and existing changes remain untouched.

The [plan](../../../../../.ai-workspace/comments/codex/20261228T224807_STRATEGY_multiverse-product-definition.md#evidence-before-a-successor) and [goals](../../../../../specification/GOALS.md) lead through [T-012](../../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md), [delivery requirements](../../../../../specification/requirements/DELIVERY.md#req-build-001-review-the-exact-build) and [working design](../../../design/DESIGN.md#conversation-and-successor-review). The [T-028 reader boundary](../../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md) keeps observation separate from command. G7 transfer remains unassessed.

I verified [Multiverse](../../../../../stdo_app_builder.json) on installed STDO 3.3.6 by manager and native reader. The direct Worker read returned `starter_not_selected`. I used installed bootstrap, ACTIVATION, TICKETS and EVALUATION directly. No SDLC default or assessed context coverage applies. The [STDO 4 working contract](../../../../../specification/requirements/STDO_4.md) snapshot, embedded selection and 12 live pins passed. The [baseline](../01-baseline/README.md) restored 1,376 files. The six copied inputs matched the restored definition, frame, settings, graph, registry and ignore file. This is a board fixture. It omits application sources, previous tickets, history and model files. Only [proposalText](../../../code/executive/review.ts) crosses into Builder. Using the historical rehearsal port would have recorded its hard-coded older Method and definition.

For a newly authorised synthetic exercise only, `python3.13 -IB "$I/exercise.py"` makes a new isolated case and one real ticket. It prints the private path and leaves it for inspection. The [test](exercise.py) kills the adapter after CLI success and before saving its reply. It uses real processes for refusal, restart, status, recovery and duplicate attempts. Ten preflight refusals covered proposal, grant digest, expiry, scope, packet bytes, invalid review, revocation, managed session, wrong Builder and wrong Method store. No attempt directory existed after those checks. Then one ticket and one log line survived two duplicate refusals. The log alone supplies no proof.

A further read fault test substituted changed or missing bytes, the wrong Method, checkout and grant, then tried duplicate intake and repeat export. All seven refused. The first test implementation also distorted its own checksum. Restoring the original reader before comparison fixed that test. The unchanged original board tree digest was `eabcd36a53f1f6b45064917823e631eb6033b43ad1863612b4d1f4f11282e678`. No second ticket was issued. I tightened record shape, input freshness, STDO 4 pin and sealing guards after the write, then repeated status and refusal checks. The successful interrupted write used intake.py SHA-256 `8b26670324ccd76170d4fd06981800e11b97f073cfc4a94e024d4c875b10dab5`. The final candidate is `3ee3476d11ba3859649f5d3df4d6034d53ae287309c625923d1bef3e97ae6a66`. Its normal acknowledged path and real QA route remain unexercised.

## Standing and timing

All times below are Adelaide time on 29 December 2026. Start 05:36:04. First native synthetic preview 05:38:43. Empty fixture and registry confirmed 05:40:04. The default Git launcher required Xcode licence acceptance. The installed Command Line Tools Git 2.54 worked without escalation. The first private fixture checked reads only. A fresh exercise fixture received the one write at 05:41:35. Fresh recovery recorded 05:41:39. Export matched original files and the separate reader passed at 05:42:41. Final board fault checks passed at 05:44:02.

**Satisfied for the observed synthetic case** are exact intake, durable readback, interruption recovery and refusal to repeat. A different ticket byte or a second write would falsify the claim. **Indeterminate** are real proposal delivery, historical B-006-F2, human fitness and independent assessment. The Writer's deterministic checks confer no decision. The operator should submit the frozen result for independent challenge before reliance. Jim retains decisions. Independent examination, remedy authority and deadlines for any affected people remain unestablished. Hold dependent disclosures and live use. No successor, managed run, answer, live handoff, publication, deployment, qualification or release follows.

**Return to the operator at 2026-12-29 05:45:49 Adelaide time.** Both private cases were disposed at 05:45:43 after byte comparison. Status then refused the unavailable target with exit 2 and the offline match still passed. The shared reference check reported zero breaches in 343 files, 240 notes and 22 external destinations unchecked. The names write and repeat reference check ran in the restored copy with the study added. Names were current and no shared record was written. The study lies outside the declared Product pages. Local study link targets resolved separately.

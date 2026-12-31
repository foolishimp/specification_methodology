# T-039 · What the frozen comparison supports

**A Writer supplied the witness model and brief, then used the successor kit to make a follow-up proposal grounded in successor measurements.** The [Fable 5.2 report](../reviews/qa5/review.md) found no severity 1 or 2 contradiction in the narrow local experiment. The Executive supports that limited conclusion. QA5 was read-only. This supplement and its new execution came afterwards.

## Reading the six findings

**F1 · Severity 3.** Both kits contain identical native CLI bytes. Neither automatic invention nor in-app authoring was demonstrated. The [assembly](../04s-assembly/build.mjs) checked exact ticket bytes and the acknowledged receipt as prerequisites. Only the reviewed model packet supplied the selected rule to the [fixed handwritten compiler](../04s-recipe/compile.mjs). Selection controlled the measured difference within that implementation. Guard policy, layout and translation were human-designed. Builder did not translate the ticket into code. The [first comparison](../05-first/README.md) remains falsified. In the [revised comparison](../05-results/README.md) Back worked in both, the chord only in the successor. At 390 px the successor ended at window Y 810 versus 815. Equal screen position is falsified.

**F2 and F4 · Severity 4.** Compare the [operator ZIP run](reopened.txt) with the [Writer replay](replay.txt). All 50 regular files under [dist](../../../dist/multiverse-lab/self-build/index.html) and independently all 50 extracted files matched the paths and SHA-256 values in [QA5 context](../reviews/qa5/context.sha256). The [subject list](../reviews/qa5/inputs.sha256) omitted dist. I compared the archived report, receipt and both lists byte for byte with the supplied QA5 originals. The ZIP digest was `d826a8d781a3b528b7256c780d361686eb4e8ac5f60aa5b0a0ee5c16c57e8f1a`.

The full pair check reproduced the [summary](../05-results/summary.json). Both CLIs verified, resumed and rendered both applications from the combined project, matching proposal, review and history bytes. Both refused the missing witness and a substitution at the same pin. The successor refused an unsupported need. The seed reopened the untouched original. All five [retained outputs](../05-next/README.md) matched. Replay events agreed after excluding the scratch header and timestamps. This reuses recorded browser observations. It launches no browser.

**F3 and F5 · Severity 4.** Times below are 29 December 2026 ACDT, UTC+10:30. The [single-use grant](../05-intake/authority.txt) ran from 06:23:29 to 06:38:29 by clock. Its one use was consumed at the first ticket, [acknowledgement observed](../05-intake/proof/receipt.json) at 06:23:53. It excluded assembly and had yet to expire at both assemblies.

| Review | Result written | Receipt created | Executive authorised | Assembly started |
|---|---|---|---|---|
| QA4r | 06:27:00.897 | 06:27:06.563 | 06:27:14 | 06:27:16.379 |
| QA4s | 06:35:03.726 | 06:35:04.265 | 06:35:07 | 06:35:09.315 |

The direct Executive reports two separate decisions under Jim's original 29 December mandate, each after the relevant Fable evidence and proof checks. These decision times come from the operator's account given for this supplement. No backdated grant, signed time, issuer authentication or third-party authorisation is claimed. QA4s was written at 20:05:03.726Z on 28 December before the revised start at 20:05:09.315Z. The layout rerun overlapped A1. The [QA4s context](../reviews/qa4s/context.sha256) binds PRIOR.md by digest only. The replay prints that pin without claiming a fresh read of PRIOR.md.

At 06:53:37 the operator extracted [timings](review-times.json) from local Claude result.json files, recording written_at, result hashes and review and receipt filesystem birthtimes. The operator reports checking session, trimmed returned review with final LF, is_error false, reviewer model, duration and receipt pins. I checked all seven archived receipts against those rows and hashed each review and both lists. Raw result files and original clocks remain outside this check.

**F6 · Severity 5.** Use the full manifest and file digests in [replay lines 18–25](replay.txt). Both proxy.mjs files hash to `9cc7c03520c4b30ec45bd105ee04c6a3537905afef98c04054c7344b933088b5`. The differing embed.html files share presentation tag `35616f312337`. Projects displays `ed2828d2afb4` and `e5845170a37c`. Labels cannot establish byte identity or equivalent embed, review or sidecar behaviour. The [offline ZIP](../05-offline/README.md) was made around 20:15 UTC before the results Writer's 20:16:41 return and QA5. This check compares the frozen bytes now. The archive contains no subsequent assessment.

## Repeat privately

From app_builder with Node 24.7.0 and the pinned tenant dependencies, run the following. Keep local paths private.

```sh
set -e
export PATH="/Library/Developer/CommandLineTools/usr/bin:$PATH"
. ../scripts/stdo-env.sh
STDO=$(python3.13 -IB .agents/stdo-skills/decision.py --manager)
"$STDO" status --definition stdo_app_builder.json --verify
python3.13 -IB scripts/check_stdo4.py
tar -xOzf contracts/stdo4/baseline-20261229.tar.gz INPUTS.sha256 | cmp - contracts/stdo4/INPUTS.sha256
shasum -a 256 -c contracts/stdo4/INPUTS.sha256
cd build_tenants/main/studies/self-build/05-readback
shasum -a 256 -c SHA256SUMS
python3.13 -IB check.py
```

The [check](check.py) verifies the ZIP, extracts it into fresh private scratch and copies files/builds.json to report.json there only. It runs [verify](../05-results/verify.mjs) with --pair and [recheck](../05-next/recheck.mjs) with --pair and --browser pointing to files/comparison.json. No original temporary pair is needed. A changed pin, bad order or accepted substitution defeats the affected claim. Trust the local tools and compare the checksum list against the separately returned digest.

## Writer return

Jim's grant through the Executive admitted this direct Codex Writer for T-039 post-review evidence only in 05-readback and private scratch. Medium effort for deterministic byte and chronology checks. Applied the [strategy](../../../../../.ai-workspace/comments/codex/20261228T224807_STRATEGY_multiverse-product-definition.md), [Goals](../../../../../specification/GOALS.md), [frame](../../../../../specification/REFERENCE_FRAME_BASIS.md) and [working contract](../../../../../specification/requirements/STDO_4.md). The [definition](../../../../../stdo_app_builder.json) verified on installed 3.3.6 manifest `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba`. Worker prototype returned starter_not_selected. Used installed sources directly with no SDLC default or assumed context coverage. Snapshot and all 12 live pins matched.

F_D satisfied for byte recovery and recorded ordering. F_P supports selection within this recipe. F_H stays with Jim. Keep [T-028](../../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md) and [T-012](../../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md) open. Human effort, benefit, shortest route, unaided trial, UX, OS shortcuts, IME, assistive technology, independent execution and STDO 4 conformance remain unresolved. Preserve the [disclosure and duty holds](../04-spec/APP_SPECIFICATION.md), evidence and recourse pending independent examination, impartial correction, named duty holders and deadlines. No new build, Builder action, acceptance, commissioning, publication or release follows.

29 December ACDT · Started 06:54:08. First result by 06:54:20 confirmed the Method, working pins and operator run hash. Replay ran 06:55:27.217–06:55:33.471. Names dry run current. All 29 local links resolved. Return prepared for the Executive at 06:56:24. The study sits outside Product pages. The parent study and ticket remain with their assigned Writer.

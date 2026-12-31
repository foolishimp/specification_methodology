# What did Back restore?

**T-039 task 12 · successor authoring · Writer return to the operator**

Read [the proposal](packet/proposal.txt) or reopen [the two applications](project.json).
The successor produced a new proposal from a copy of the [original project](../04-spec/project.json).
Both kits can still open either application and the seed can open the untouched original.
The proposed reporting option has not been built.

## Why ask this question?

In the fresh Chromium comparison, the same control regained focus in both successor routes.
At 390 CSS pixels wide its top edge landed five pixels higher with the shortcut.
The recorded project, selection, camera, focus and command agreed. The window position differed.

| Successor sessions, counted from zero | Window Y just before activation | Window Y after Back | Inspector after | Focus top after |
|---|---|---|---|---|
| 20 and 21 · 390 · button then shortcut in separate sessions | 0 / 815 | 810 / 815 | 0 / 0 | 726.40625 / 721.40625 |
| 24 and 25 · 390 · map at 125%, x 41, y −7 | 0 / 815 | 810 / 815 | 0 / 0 | 726.40625 / 721.40625 |
| 8 and 9 · 1344 · button and shortcut | 0 / 0 | 0 / 0 | 349 / 349 | 715.046875 / 715.046875 |

See `finalBrowser/report.json` under `sessions[i].cases[0]`, fields `before.screen` and `after.screen`.
For 20 and 21 the reopened window was at 815. Six Tabs reached Back before Enter.
The shortcut ran from Evidence. A different starting position, browser focus scrolling or layout could matter.
The final positions alone cannot establish distance travelled or a shortcut defect.
The [probe](../04r-browser/probe.mjs) tests the centre of the control and a focus indicator.
The [comparison](../04r-browser/journey.mjs) deliberately takes screen geometry out of the state comparison.
The [focus command](../../../code/projects/runtime.tsx) can restore list scroll and bring a control into view.
It carries no earlier window or inspector reading.

On the exact 390 save the seed button in session 18 also ended at 810. Its chord in 19 left nine visits.
Both buttons and the successor chord took nine visits to eight with one navigate/back and one focus command.
The recorded list offset was zero. No storage writes were recorded in those cases.
The [earlier button record](../03-evidence/current.json) remains a separate reading.
The fresh comparison lacks the earlier link rectangle immediately before Follow on those journeys.
It cannot decide which route recovered that rectangle.

**Proposed test.** Measure the same incoming link before Follow and after one Back.
Hold the pre-activation window position constant across routes and then vary only that position.
If the difference disappears at matched starts, investigate the approach to the button.
If it persists, trace focus scrolling and layout separately. Require an unknown result for a missing baseline.
Keep the comparison local and transient. Give readers a way to challenge the interpretation.
The [proposal](packet/proposal.txt) gives further controls. Human effort and need remain indeterminate.

## Open or reproduce

From app_builder with Node 24.7.0, use the operator's read-only final inputs or byte-identical private copies.
The [recheck](recheck.mjs) also needs the local files pinned by both reports, including Playwright's package file.
It creates a fresh private directory in /private/tmp, prints its path and leaves it for inspection.
It reads the browser report without starting a browser, rebuilding the kits or invoking Builder.

```sh
G=/private/tmp/mv-mission.X4qYIFhW
S=build_tenants/main/studies/self-build
N="$S/05-next"
P="$G/finalPair"
H=b0aff4c1aa90e5753d4311e187c4e2f346ca820795fb21ca8eabcc2c3a69163d
R=84d4c45aea440c1e37f36e9b09f7f8d5598c134c63ae4334e34c429bc01dcb8c
node "$N/recheck.mjs" --pair "$P" --browser "$G/finalBrowser/report.json"
(cd "$N/packet" && shasum -a 256 -c proposal.sha256)
node "$P/successor/proxy.mjs" resume --packet "$N/packet/review.json" --expect "$R"
node "$P/seed/proxy.mjs" resume --project "$N/project.json" --expect-project "$H" --app projects-back-study
node "$P/successor/proxy.mjs" inspect --project "$N/project.json" --expect-project "$H" --model back-screen --revision 1 --item narrow
d=$(mktemp -d /private/tmp/mv-present.XXXXXXXX)
node "$P/successor/proxy.mjs" present --project "$N/project.json" --expect-project "$H" --out "$d/page"
```

For standalone reading use the explicit [review file](packet/review.json) with either packed CLI.
Use [history](packet/history.json) with `--history` and `--expect-history` for revision selection.
The compact packet omits the generated website and extra exports required by directory mode.
External report bytes are needed to check the observations against the run. They are outside this return.

## Native construction and checks

1. Checked both report pins, the [recipe](../04s-recipe/README.md), [assembly](../04s-assembly/README.md), [browser inputs](../04r-browser/README.md), [specification](../04-spec/APP_SPECIFICATION.md) and four [historical proof files](../05-intake/proof/) against the reports. Compared repeated outputs within each revision first. Checked both manifests and all 16 files per kit before execution.
2. Used the successor's packed proxy to verify and resume the original review and project and inspect `return-observation@1/forward`. Matched the thirteen [model publications](../02-model/models.json) and the [current observation](../03-evidence/current.json) to that review. Kept both original mapping revisions.
3. I wrote the interpretation, steps, evidence mapping and tests. The proxy composed `back-screen@1` into a scratch copy, created `show-return-place` there and rendered its packet. I used compose again on a fresh original with the new history and selected the new application. Each history has one root review. No feedback, parent, pending correction or owner answer was supplied. Native headings such as “Executive interpretation” are template text.
4. Both CLIs verified and resumed each packet file, history and application in the combined project against exact IDs and sources. Rendering each application reproduced the review, history and proposal bytes. The seed also resumed the original file at its original digest after both negative tests. All five retained files reproduced byte for byte.
5. Both kits refused verification against a library missing the new witness and a library with a changed reading at the same pin. The successor refused to create a proposal citing unknown `back-screen@1/need` as support. Missing and substituted browser reports separately stopped the recheck. A normal packet check alone cannot authenticate a report or its issuer.
6. The packager's exact present command succeeded in scratch. Its page matched the successor's embed template with the complete project inserted. The template reports build `35616f312337` in both kits. An initial Writer assertion wrongly expected the Projects tag. I corrected it to check the template, payload and byte digest. No viewer interaction was tested here.

## Identities and timing

All hashes below use SHA-256. The report paths are relative to the operator's input directory.

| Input or result | Identity |
|---|---|
| finalPair/report.json | `1062bc5fa72a9dc02b98905ec69c41661c85bad64eb9acfe8e99faf9d2af37c6` |
| finalBrowser/report.json | `46ec2b2188a911785d73816a2d704c76f909feea3aad78b02e5531e73e02eae7` |
| Seed ed2828d2afb4 · manifest | `dc80ed0cf7c789c27c72a11319e8dc391cc8bc1b9d1369bcf29dc887d49787ab` |
| Successor e5845170a37c · manifest | `ec608b9829fbf2ded234a125aff1dd11588f3171069245264ae6152327ffd1cd` |
| Successor Projects page | `d41359e95740b5034e8aad7d4040bacff817069e4aee911aad19a189ba05b6fa` |
| Packed proxy in both kits | `9cc7c03520c4b30ec45bd105ee04c6a3537905afef98c04054c7344b933088b5` |
| [Original project](../04-spec/project.json) | `1df0803973900f4a263353aac758acd4a5af208cdefa800381302da4efb2ebb4` |
| [Original review](../04-spec/packet/review.json) · native ID | `38d993148b7267e930959a9d7109d5e2bfac34227aa6652773142b0e3b7e3503` |
| [Combined project](project.json) | `b0aff4c1aa90e5753d4311e187c4e2f346ca820795fb21ca8eabcc2c3a69163d` |
| [New review](packet/review.json) · native ID | `84d4c45aea440c1e37f36e9b09f7f8d5598c134c63ae4334e34c429bc01dcb8c` |
| New review file | `188b4037b461cdc9138a9451525a8daffbb30511fb86e79dfda6fcbd5a346b21` |
| [New history](packet/history.json) | `427af2ab966698592dbc0a88a8770475f7d55a1f8f8181e254255ecc1c4b9964` |
| [Proposal pin](packet/proposal.sha256) for proposal.txt | `8c0548552ccac8dd5c522b4de31c1db17607c65a26f64cbdcad1c7f22a5f46d6` |
| Scratch presentation | `61a768e994b8533a3d33a28009f0712f3c82296d6812db6e767ebdbbf78229fa` |

The evidence item `back-screen@1/pair` carries both output source and page identities.
The two CLIs have identical bytes. The result shows continued use of this authoring capability in the successor.
It says nothing about a new authoring engine or an automatic route from model to software.

**28 December 2026 UTC, 29 December in Adelaide.** The [first experiment](../05-first/README.md) remains falsified at host height 654 versus 652.8125. Its timings stand separately. Only the fresh comparison enters this return.

| UTC | Observation |
|---|---|
| 20:05:09.315–20:05:41.207 | Operator assembly, revisions 1, 2, 2, 1 |
| 20:05:41.540–20:06:05.401 | Operator browser result satisfied, Chromium 145.0.7632.6, 30 sessions, 166 cases, no reported failures |
| 20:06:20 | Writer start, first host time |
| 20:06:41 | First input result, both final report hashes matched |
| 20:07:44 | Original verified, resumed and inspected with successor |
| 20:09:59.434 | First scratch proposal created. Further wording edits preceded the retained root |
| 20:10:38 | Presentation tag assumption falsified |
| 20:10:56.561–20:10:59.963 | Retained proposal created through successful scratch presentation |
| 20:11:07.517–20:11:11.695 | First full byte comparison passed |
| 20:11:42.084–20:11:46.443 | Pinned recheck passed in 4.359 seconds |

## Authority and outstanding work

Jim's explicit 29 December grant through the operator admitted this [T-039](../../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md) task 12 direct Writer assignment after QA4s for the two final report hashes above. Only 05-next and private scratch were writable for this assignment. I chose high effort for evidence identity, negative tests and preservation of both histories. This is a local study under the [project frame](../../../../../specification/REFERENCE_FRAME_BASIS.md) and [current goal](../../../../../specification/GOALS.md). It changes no requirement, design, original evidence or application code. The [strategy](../../../../../.ai-workspace/comments/codex/20261228T224807_STRATEGY_multiverse-product-definition.md#evidence-before-a-successor), [T-012](../../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md) and [T-028](../../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md) retain their separate checks.

The [design](../../../design/EXECUTIVE.md) and [coverage limits](../../../design/COVERAGE.md) govern this narrow test of [proposal recovery](../../../../../specification/requirements/DELIVERY.md#req-build-003-preserve-project-history). The [interaction requirements](../../../../../specification/requirements/UX.md#req-ux-001-keep-both-views-consistent) still need evidence for full return and personal recovery.

The [definition](../../../../../stdo_app_builder.json) verified on installed STDO 3.3.6, manifest `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba`. Direct worker prototype returned `starter_not_selected`. I used installed bootstrap and work sources directly. The SDLC index requires adopted defaults, absent here. No assessed context coverage. The [STDO 4 working contract](../../../../../specification/requirements/STDO_4.md) archive, embedded selection and twelve live pins matched.

```sh
. ../scripts/stdo-env.sh
STDO=$(python3.13 -IB .agents/stdo-skills/decision.py --manager)
"$STDO" status --definition stdo_app_builder.json --verify
python3.13 -IB scripts/check_stdo4.py
tar -xOzf contracts/stdo4/baseline-20261229.tar.gz INPUTS.sha256 | cmp - contracts/stdo4/INPUTS.sha256
shasum -a 256 -c contracts/stdo4/INPUTS.sha256
```

**Limits.** The model records selected measurements and pins as evidence text. It loses the complete event trace, personal context, authority chain and duty clocks. Its links explain a comparison and cannot execute it. The observation model starts a local revision without certified ancestry. The portable histories describe proposals, separate from the project/1 investigation and its trail. The paired results establish a bounded association. External recipe, host and handwritten interpretation still matter. No proof of sole cause, universal Back behaviour, visual fit, OS routing, real IME or assistive technology support, unaided use or benefit.

**Writer return prepared at 20:13:41 UTC.** The operator receives a candidate for independent final challenge. Recheck if the reports, source pins, layout, interpretation or permissions change. Earlier QA4, QA4r and QA4s findings remain scoped to their subjects. This Writer check supplies no independent judgement. Before any trial or disclosure, the responsible owner must resolve affected and omitted people, consent, combined effects, independent confidential examination, impartial correction, named duty holders and finite deadlines. These remain open. Historical intake consistency gives no issuer authentication or renewed rights. No board action, new intake, personal import, live commissioning, publication, deployment or release. Jim retains decisions. Ticket closure and STDO 4 conformance remain withheld.

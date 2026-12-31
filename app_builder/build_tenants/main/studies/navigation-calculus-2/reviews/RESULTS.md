# Multiverse navigation · MV-NAV-02 results for Jim

**Executive disposition, 28 December 2026 — all five bounded technical PoC items delivered.** No action is required. Human usability, unaided acceptance and Product adoption remain open. This disposable offline study grants no operational authority.

[Open the offline lab](../../../dist/multiverse-lab/navigation-calculus-2/index.html) · [Walkthrough](../README.md) · [Dataset](../../../dist/multiverse-lab/navigation-calculus-2/dataset.json) · [Delivery history](../DELIVERY.md)

## A short tour

Choose **Run project recovery** on the initial Multiverse screen. Follow **See the outcome** → **Trace the action** → **Check admission**. With the supplied models the second Follow reaches the saved place and the trail grows from seven to eight. Choose **Omit transfer**. The same request is refused and the trail stays at seven. Inspect twice, expand the prior visit and use Back twice to recover the refusal. One more Back restores the original library.

For a different decision, find **Proposed payable**. Compare the original USD 4,250 with the hypothetical **16:10 copy** at USD 4,500. The later correction leaves the original cutoff intact.

## What Claude Fable 5.2 assessed

| Stage | Result within the tested scope |
| --- | --- |
| 1 · Observation and return | [First assessment](stage1/REVIEW.md) falsified the Original timing label. [Repair recheck](stage1b/REVIEW.md) confirmed synthetic timing was marked simulated and missing answers stayed distinct. |
| 2 · Machine separation | [Satisfied](stage2/REVIEW.md). Harbour and G7 use the same reader with separate computations, evidence and settings. |
| 3 · Shared identity | [Satisfied](stage3/REVIEW.md). The catalogue retains 76 records across 61 revision pins, with 14 shared pins. Equivalent items link across projects without replacing either copy. |
| 4 · Recursive investigation | [Satisfied](stage4/REVIEW.md). The page runs the Product model and state modules. A generated Project navigates one hop of the result. The lab owns the longer history and inspection. |
| 5 · Transfer | [Initial technical support](stage5/REVIEW.md) used a clinic example. Fable saw the handoff log before designing that case. A [fresh blind recheck](stage5b/REVIEW.md) using a fictional seed library was satisfied, with 13 Node checks and 24 browser steps across two widths. Prior studies, reviews, delivery log and local evidence were withheld. |

The clinic and seed library were reviewer-authored, in-memory variants outside the shipped page. The seed case changed a lending result from 86% to a hypothetical 75% and restored it on Back. Its browser probe omitted the embedded font. Save and resume for that case were checked in Node only. Initial browser failures came from an extra Drill up and a focus assumption. The reviewer corrected both probes' assumptions without changing the candidate. A denied probe-edit command ran nothing.

## Limits worth keeping visible

- “Observed” can mean a local computation on authored example inputs, a local visit or an attributed report. There is no live organisation or production feed. Implementation excerpts are authored pointers. Returned state always shows the Back excerpt, even after Follow. Generated item labels are broader than the lab's separate design and execution labels.
- The bundle is closed. Trusted authors supply rules, standing, links and layout. Registration occurs at module load. The blind probe added nodes through `prepare` and marked guarded edges directly. It did not test editing the registry and rebuilding a new case. Structure and Owner come from the catalogue. Machines answer Evidence, Cost and Risk. Each surface has one roll-up.
- An unsupported assumption can look like an ordinary gap on Evidence. Other revisions need search. Catalogue conflicts stop the build without a recovery screen. Private files are trusted and tied to one dataset. Back retains 128 visits and Inspect retains eight captures. Scripted journeys and accessibility checks leave unaided use and visual quality for human evaluation.

## Evidence and optional replay

The [final host verification](verify5.log) returned zero. All 34 tests, React checks, offline Chromium journeys at 1440 and 390 pixels, 24 automated axe checkpoints, matching double builds and source readback passed. Page SHA-256 is `c9d2d124651f0b7a2cf201a0bbf4452f0ed27b8bacd68a1e2ad6c4246e570382`.

The [445-file final manifest](final-inputs.sha256) differs from [Stages 4 and 5](stage4/review-inputs.sha256) only in README and DELIVERY. All [425 blind inputs](stage5b/review-inputs.sha256) match it. The [156 runtime pins](runtime-inputs.sha256) cover contributing bundle files, font and selected esbuild and package files, with incomplete dependency coverage. [Handoffs](handoffs.json) records CLI returns, observed models and ordering through the blind recheck. Archive retention overlapped the initial Stage 5 review in a separate area.

1. Use a disposable copy of the matching app_builder tree with the original tenant dependencies. From app_builder run `shasum -a 256 -c build_tenants/main/studies/navigation-calculus-2/reviews/final-inputs.sha256`. From the study directory run `node verify.mjs --node-only` or, on the equipped host, `node verify.mjs` for browser coverage. These rebuild the disposable output.
2. For historical checks use the matching surrounding files and generated outputs. Extract the relevant stage's study.zip at app_builder using its stored paths. Stage 5 shares [Stage 4's archive](stage4/study.zip). The [archive readback](archives-stage4.json) records all five reconstructions. Check the stage manifest before replay. Copy that stage's .mjs probes together into build_tenants/main/reviewer/ and run the probe entry files with Node from app_builder. See the [historical replay notes](../DELIVERY.md) for helper modules.
3. For Stage 5b use only the blind manifest files from the final tree plus matching dependencies. No archive or evidence file is needed. Put [seedlot.mjs](stage5b/seedlot.mjs), [seedprobe.mjs](stage5b/seedprobe.mjs) and [seedbrowser.mjs](stage5b/seedbrowser.mjs) together in build_tenants/main/reviewer/. From app_builder run `node build_tenants/main/reviewer/seedprobe.mjs` and, with offline Chromium, `node build_tenants/main/reviewer/seedbrowser.mjs`. The fixture loads alongside them.

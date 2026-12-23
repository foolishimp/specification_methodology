# T-023 Share a navigation log

| Field | Value |
|---|---|
| id | T-023 |
| title | Share a navigation log |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| goal | Tell the Executive where I got stuck, even after I went back or closed Trace. |
| change_intent | Keep an in-memory record of navigation in one review. Let the modeller inspect, copy or clear it. |
| change_class | `design_reframe` |
| re_entry_point | [Trace a review](T-022-trace-a-review-without-effects.md) and [review map](../../../build_tenants/main/design/REVIEW_MAP.md#navigation-log) |
| affected_boundary | [Interaction guarantees](../../../specification/requirements/UX.md) · REQ-UX-001, REQ-UX-003 and REQ-UX-004 |
| intake_source | Jim said “we should track navigation so i can tell you where i got stuck” and “tracing log”. |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| triaged_at | 2026-12-22T21:18:10+11:00 |
| created_at | 2026-12-22T21:18:10+11:00 |
| updated_at | 2026-12-23T12:16:19+11:00 |

The Executive admitted this direct local increment on `416581589a68e1acf5f3043985376f9d80a5eea1` under the [Multiverse frame](../../../specification/REFERENCE_FRAME_BASIS.md#multiverse-scope). The working Product Definition `bd8a0bfe…` selects verified Method 3.3.3, manifest `14b5570a…`. The Writers share a host. Managed work stays `drafted`. Jim retains acceptance.

## What I can report

**target_truth.** From the review or Trace, open **Log** to see the order of visits, returns and refusals with the exact review and step. Preview the text, copy it or select it by hand and decide what to paste into the conversation. Closing Trace preserves this review’s log. Clearing it or switching reviews leaves no earlier visits in the next log.

**superseded_truth.** [Save place](../../../build_tenants/main/design/REVIEW_MAP.md#selection-and-recovery) still carries a resumable inspection. The log is separate. Keep drafts, private text, imported place contents and source bodies out. Do not automatically send, persist or replay the log.

- **evaluation_criteria** · Exercise keyboard and pointer routes in standalone and embedded reviews. Return from evidence, refuse a pasted place, reopen Trace and recover focus. Check clipboard success and refusal, clearing and review isolation.
- **proof_surface** · [Browser checks](../../../build_tenants/main/tests/executive-navigation-log.mjs) against the [five-application project](../../../examples/self-evolution/challenge-project.json) plus a fresh build and portable kit.
- **non_closure_conditions** · A missing refusal, retargeted visit, leaked text, stale entry, silent write or false copy success keeps the affected check open.
- **closure_law** · Return a repeatable candidate, observed limits and regression evidence. Human usability, independent evaluation and acceptance stay separate.

## Handoff to the sidecar trial

**23 December 2026.** The navigation log is recorded at `76787d8a9`. A clean checkout of `9deb75b61` passed the four [Chromium log checks](../../../build_tenants/main/tests/executive-navigation-log.mjs). The modeller can preview and copy a log from the current review. Max has no automatic access to it. In [T-024](T-024-multiverse-sidecar.md), distinguish sharing a selection from sharing a log. Ask a recipient to locate the missed turn from the voluntarily supplied text. The human result is still outstanding.

## Candidate for review

Open **Open Multiverse.html** in the extracted kit. Choose **Trace** → **One record, two origins** → **Follow the layers** → **Ledger proposal** → **Back**. Open **Log**. The current place is **Follow the layers** and the preceding visit names **Ledger proposal**. [Check the preview](../../../build_tenants/main/code/executive/README.md#show-where-you-got-stuck) before copying. Titles and IDs may reveal details. Play and Scenario record entry and exit only. The [journal](../../../build_tenants/main/tests/navigation-log.test.ts) groups consecutive camera changes and retains up to 48 entries in an 8 KiB preview.

On 22 December 2026, `npm test` in the main tenant with Node 24.7.0 and `STDO_G7_SANDBOX` unset passed 256 Node and server checks and 192 Chromium checks, no skips. These include eight journal and four browser checks. The prior build lacked the launcher. In the candidate, Back and the refused restore remained visible, the private draft and pasted text stayed out, and clearing invalidated a late copy notice. The standalone and embedded tests used controlled clipboards.

| Local artifact | SHA-256 |
|---|---|
| Kit manifest · build `116dc3873316` | `9be1a5e41d868387363a23c6b1d8954bdf043ac54f05150d6e16b2f1e5f212cc` |
| Presented project · host `35616f312337`, review frame `0710a51fca5b` | `6dde8006ce7f212e83135b234057b926eb506a531feeb5226cefcde5cd6d6dfd` |
| `multiverse-log.zip` | `53a71aa07c63d19a2c233001dd296ed0a8b82be49f4de5abef8b1300754b9506` |

Two builds, two 16-file kits and two 20-entry ZIPs matched. All 241 inputs and 156 previous lab files stayed unchanged. The extracted kit reproduced the presentation. Chromium and WebKit followed both domains, including switching reviews and clearing in place. No extra requests or intercepted Storage writes appeared. The packaged MCP regression covered nine pins and three queues with unchanged project export.

The Executive also verified the local preview on port 4191. Chromium at 1400 × 870 and WebKit at 320 × 640 covered both origins of the same ledger entry, motion stop, queue, branch, Map and a T-022 place, including refusal from the wrong step. The log kept 48 of 57 actions and reported nine omissions. Clearing preserved camera and selection. Automated axe checks passed for the three Log launchers.

A human trial is still needed to learn whether the recipient can identify the difficulty. Manual accessibility remains open. Some automated contrast checks elsewhere, including dark playback and 3D views, were inconclusive. These are local construction checks.

# T-039 QA4 browser repair

Jim's 29 December grant assigns this direct Multiverse Writer the browser checks only. Return to the Executive for fresh Fable challenge under [stage 4](../../../../../.ai-workspace/comments/codex/20261228T224807_STRATEGY_multiverse-product-definition.md#evidence-before-a-successor). High effort for event timing and exact effect attribution. [Goals](../../../../../specification/GOALS.md), [T-012](../../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md) and [T-028](../../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md) stand. The operator's qa4/review.md SHA-256 was 062a274d2d8ef64ee4710cbccb777a2759865326c97aa33664792f8b4def604b.

## Derivation

Copied the [original CLI and controls](../04-browser/README.md) at the same depth. All original lines retained in order. SHA-256 values below.

| File | Frozen source | This copy |
|---|---|---|
| [compare.mjs](compare.mjs) | 357f1b98f81088f4dcf895b419b541b5e18ae41c4533b5958b38ab11b5964369 | identical |
| [probe.mjs](probe.mjs) | 28691a2ee2ae669743b7bf4baeba4adc32853be7af4bf7bc58b91801faa35f04 | identical |
| [journey.mjs](journey.mjs) | 5999e7dc54fbbaa829954ffc45f84109207321fe6dcfa0e1b6c9cf8333473e95 | 3ed659db9685085f09d2d3f363789dbf9f550af81868a65f0da5f14ec7c06dc5 |

1. Under the Executive's [event contract](../04-spec/APP_SPECIFICATION.md#event-and-state-contract) reading, focused interactive controls own their interaction. Assert actual enabled Keep, jump and every available connection button in the working inspector with focus and data-place. Require inert Alt+Shift+Left. The original evidence heading remains the positive target on a future B with a trail. Other noninteractive, noneditable working places remain eligible under the same conditions.
2. Add trusted Playwright chords alongside the old untrusted composition and stale target cases. Capture starts on focused evidence. The report's capture array records valid initial conditions, retained target, location focused and composing, in order. Simulate composition by shadowing isComposing on that event. Simulate stale focus by moving to the real location heading during capture. Allow exactly the imposed focus call and focused notice, changed host place and cleared commands per [host](../../../code/projects/host.ts). Expect no navigation, clicks or cancellation. The report labels the notice “other”. No real IME was used.
3. In separate simulated cases lend the evidence place to an input, textarea, editable div, select, textbox, link and button widget inside the same inspector. Check actual focus, host place and live trail. Restore the heading each time. Earlier unplaced fixtures remain. These tests challenge observable exclusion. Overlapping guards may mask an individual veto. A alone cannot demonstrate any successor guard.

## Repeat locally

Use the [original verification commands](../04-browser/README.md#writer-return) for the [project frame](../../../../../specification/REFERENCE_FRAME_BASIS.md). Verified 3.3.6 manifest 1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba. Worker prototype returned starter_not_selected. Used installed bootstrap and stdo-work directly with no SDLC default. [STDO 4](../../../../../specification/requirements/STDO_4.md) snapshot, embedded selection and twelve live pins matched.

```sh
export TMPDIR=/private/tmp
unset STDO_G7_SANDBOX
d=build_tenants/main/studies/self-build/04r-browser
a=/private/tmp/mv-mission.X4qYIFhW/seed-check/index.html
t=$(mktemp -d "$TMPDIR/qa4browser.XXXXXXXX")
for f in "$d"/*.mjs; do node --check "$f" || exit; done
diff -u "$d/../04-browser/journey.mjs" "$d/journey.mjs"
node "$d/compare.mjs" --seed "$a" --out "$t/preflight"
node "$d/compare.mjs" --seed "$a" --candidate "$a" --out "$t/control"
```

## Writer return · 29 December 2026 ACDT

- 06:21:25 first host timestamp. Verified the operator seed at SHA-256 9e98e7d284afcceb66416f5989803502b08d198bbbebb0dff17f734f554322e3.
- 06:22:23 first browser result falsified the assumption that imposed focus sends no message. At 06:22:57 an explicit state expectation also failed because it retained prior commands. The final assertion requires only the location change and empty commands after the single focus notice.
- 06:23:10.559–25.502 [Seed preflight](preflight.json.gz) satisfied, exit 0. 83 cases across 15 sessions in 14.943 s. Report SHA-256 a4446dfb71d1dea078371b7d99dee451486637834ab6f61eaed4a2041bb4be73 before compression.
- 06:23:10.564–39.948 [A as B](control.json.gz) falsified, exit 1. 166 cases across 30 sessions in 29.384 s. Five B shortcut cases emitted no message, focus call or click. Distinct identity also failed. Report SHA-256 fe62505671143b2c92d8d988811a7e50f37f97ec963ff51854042fe1db588380 before compression.
- Node syntax, source line preservation, report script digests, gzip round trips and capture witnesses checked. Each guard session had 35 cases at 1344 or 390, including one real connection. One intercepted request per session and no recorded browser faults.

QA4 findings 3–6 remain limits. The seed's contribution is narrow, authority and renewal remain unresolved, full assembly is compulsory and the nonempty trail condition extends to search. No intake, B, recipe reliance, model change or activation here. Hold successor behaviour, independent review, OS routing, assistive technology, human benefit and owner decisions. Examiner, impartial decider and deadline remain open. Withhold dependent disclosure.

**06:24:04 ACDT** Returned to the operator for fresh challenge.

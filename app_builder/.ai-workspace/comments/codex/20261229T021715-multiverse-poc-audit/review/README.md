# What the review supports

[Decision guide](../README.md) · [Feature register](../audit.md) · [Method, local scope and checks](../checks.md)

**Use the audit to choose the next experiment.** The evidence supports asking whether independent observers can follow one event history across model instances while each keeps a private HUD, time and return path. Separate studies show parts of that behaviour. None demonstrates the combined case under distinct user grants. The review establishes no new calculus primitive, adoption, self-hosting, qualification or release.

## What Fable examined

Claude Fable 5.2 derived [challenge criteria](expectations/review.md) from source before seeing the candidate ([receipt](expectations/receipt.json)). It then conducted two read-only reviews across model families, independent of the audit Writers. It sampled evidence and did not run the software. Fable had authored the cited QA3, first navigation and T-040 recheck reviews. Agreement with those earlier findings adds no independent confirmation.

[Original files](original.zip) preserve two overlapping frozen subjects. Use each manifest to identify its exact scope.

- The [synthesis review](synthesis/review.md) covered eight files including B, D, E, F, the decision guide and catalogue. It challenged three proposed patterns, the transfer claim in M13 and the combination of separate observer results. [Inputs](synthesis/inputs.sha256) · [Context](synthesis/context.sha256) · [Receipt](synthesis/receipt.json)
- The [inventory review](inventory/review.md) covered ten files including all six families and the comparison, with particular attention to A and C. It found expected interventions mixed with integrated results, missing limits on reader tests and roles counted as readers. [Inputs](inventory/inputs.sha256) · [Context](inventory/context.sha256) · [Receipt](inventory/receipt.json)

A fresh Fable session checked **only supplied extracts** from the [11 amended files](recheck/amended.zip). It had no tools and some lines were truncated. The same reviewer revisited its own findings. The [recheck](recheck/review.md) found no remaining severity 1–3 issue in those extracts. [Inputs](recheck/inputs.sha256) · [Context](recheck/context.sha256) · [Receipt](recheck/receipt.json)

The records Writer verified receipt hashes, input manifests against the archives and context hashes against frozen sources. Private inputs and tool records stay outside this report.

## Corrections and remaining concerns

The amended text separates independent views from profile transfer (P15), knowledge at a cutoff from export filtering (P09), and scheduling from storage caps (P18). It records refusals and leaves transfer indeterminate in M13. It distinguishes proposed features, partial tests and observed behaviour, including cases where a static display could only leave execution unchanged.

**Five low-severity notes remained in the extracts.** The Executive confirmed that T-022 line 58 already supported queue restoration, and that the frozen guide already recorded the first navigation claim’s overall failure at line 25 and labelled exclusions “Outside this test” at line 11. The Executive also checked the comparator in `compare.mjs` lines 14–23 and B’s retained time in `browser.mjs` lines 48–63.

Separate editorial work after recheck adds the whole-claim locator to M13, moves T-027 figures into the P18 evidence with estimates distinguished from measurements, and removes P18 from C02-04 and D05-04 and P09 from C15-04 and C06-01. Fable did not assess those edits or the final generated report. The three groups remain proposals.

## Work record

All intervals are UTC on 29 December 2026. Add 10 hours 30 minutes for ACDT.

| Family record | Work through return |
|---|---|
| [A · Foundations](../01-foundations.json) | 02:20:49–02:31:08 |
| [B · Authoring](../02-authoring.json) | 02:20:48–02:25:44 |
| [C · Play](../03-play.json) | 02:20:55–02:27:20 and supplement 02:27:57–02:30:34 |
| [D · Canvas](../04-canvas.json) | 02:21:01–02:26:08 |
| [E · Navigation](../05-navigation.json) | 02:21:03–02:26:57 |
| [F · Self-build](../06-self-build.json) | 02:21:02–02:26:53 |

Criteria ran 02:22:14–02:22:43, synthesis 02:30:29–02:34:06, inventory 02:32:31–02:36:50 and recheck 02:40:07–02:41:10. Catalogue, generator and synthesis design used high effort. Parallel audit and focused corrections used medium effort. Records work used low to medium effort. Packaging was mechanical.

Independently of the generator Writer, the Executive checked the explorer in Chromium 145 at desktop (1440×960) and phone (390×844) widths. Navigation, combined filters, clearing filters, reloading a URL with a hash and following evidence links to the catalogue and back produced no page errors.

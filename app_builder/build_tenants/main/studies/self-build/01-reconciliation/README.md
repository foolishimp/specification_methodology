# T-039 · Stage 1 evidence for the Executive

Jim's 29 December grant via the operator assigns this direct Writer the [ticket append](../../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md), this reconciliation and the [limited Stage 2 integration](../02-integration/README.md). Medium effort for deterministic comparisons. No model, host or QA1 subject changes. All times below are UTC on 28 December 2026.

Started 19:13:22. First copy verified at 19:13:49. Stage 2 froze at 19:14:07. The [restored replay](replay/build.json) ran 19:14:27.451–19:14:38.394. Six file comparisons passed by 19:14:50 and both controls by 19:15:18.

## QA1 findings

**F1 · Which ticket was checked?** QA1 correctly described its 58-line ticket, updated 05:30:23 Adelaide time. The [excerpt](old-ticket.txt) preserves lines 16–25 and 56–58. Its full source SHA-256 was f893fe3b8f9308592e3b8493302103c1641e86ff45437abffc7d429a94f07db7. The [QA1 inventory](qa1-inputs.sha256) covers 27 study files and excludes the ticket. All 27 matched. The separately granted [observation](../01-observation/README.md) returned at 19:05:24. The [baseline return](return.txt) records 19:09:51. The ticket updated at 19:10:08 and its pre-append SHA-256 was 82d8a7568181baa550dfed28779173c0902c23ba9717952dc8e10b19de35dece. The new append records the observation scope. The [check](check.py) verifies the nine-file digest against that return in the current ticket. Keep an independently trusted copy of the digest. Local equality cannot detect coordinated replacement of all trust records.

**F2 · Replay evidence.** The original manifest omitted repeat images and storage. We cannot recover those earlier comparisons from it. This new [comparison](check.log) gives both SHA-256 values for each of two storage files and four screenshots. All matched. Storage is supplied to replay. The two prior images belong only to preparation. Four routes matched across 36 visits. Changing only the first returned x from 0 to 17 in a private copy failed the same comparator with exit 1. Default camera values still limit evidence about reset behaviour.

**F3 · Build identity.** The first observation used a checkout. This run restored 1,376 files and built from the restore. All 284 unique source rows match the [manifest](../01-baseline/manifest.json). The new list is byte identical. Changing the last digest failed. The saved index, original build, retained replay and new build agree on HTML SHA-256 9e98e7d284afcceb66416f5989803502b08d198bbbebb0dff17f734f554322e3.

**F4 · Dependencies.** The [baseline](../01-baseline/README.md) reports a cache miss and version checks. This replay copied installed modules and matched the original tree digest. The operator reports a separate clean restore with npm ci --ignore-scripts using a private cache, registry integrity checks and matching page hashes. The [operator test log](testseed.log) establishes the test results only. The [suite](../../../tests/run.sh) passed 48 parallel and lifecycle tests, 351 main and server or CLI/MCP tests and 265 browser tests. [Smoke](../01-baseline/smoke.py) grouped 392 tests including world canvas and separately ran 67 navigation checks. The populations overlap. Do not sum them. A fresh offline install still requires suitable cached packages and browser binaries.

## Reliance and reproduction

On ed2828d2afb4 the first focus took 6 Tabs or 20 Shift+Tabs before Enter. Totals across nine visits were 91 and 162. The [earlier case](../../../../../scripts/t001-transfer/README.md#keyboard-observations) measured 5 and 19 first, 78 and 149 overall on ca07ef92. These scripts establish a route. Whether people need a shortcut, find it unaided or benefit from it requires human evidence. Keep [T-012](../../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md), [T-028](../../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md), independent review and acceptance open. The operator retains review archival. Other QA1 sampling limits stand.

Applied direct stdo-work on the [project frame](../../../../../specification/REFERENCE_FRAME_BASIS.md) and installed bootstrap under the [same verified basis and pins](../02-model/RECORD.md#reproduction-basis). Worker with --prototype returned starter_not_selected. No SDLC default or assessed coverage assumed. The STDO 4 archive and all twelve pins matched. From app_builder run the linked basis checks then the following commands.

```sh
s=build_tenants/main/studies/self-build
a=$s/01-reconciliation
(cd "$a" && shasum -a 256 -c SHA256SUMS)
python3.13 -IB "$a/check.py"
w=$(mktemp -d /private/tmp/mv039.XXXXXXXX)
python3.13 -IB "$s/01-baseline/baseline.py" restore "$w/seed"
cp -R build_tenants/main/node_modules "$w/seed/app_builder/build_tenants/main/"
cp -R "$s/01-observation" "$w/"
(cd "$w/seed/app_builder" && TMPDIR="$w" node "$w/01-observation/run.mjs" --replay)
python3.13 -IB "$a/check.py" "$w"/mv-t039-*/results
# In a disposable page copy with the same definition
"$STDO" record-names --definition stdo_app_builder.json --write
# In the checkout
"$STDO" check-references --definition stdo_app_builder.json
```

The disposable names record matched the checkout. The manager reported zero breaches across 343 files, 240 notes and 22 unchecked destinations. Study links require separate checks.

Writer return to the Executive on 2026-12-28 at 19:16:31 UTC. Relative file targets resolved and both comparator runs reproduced the retained log.

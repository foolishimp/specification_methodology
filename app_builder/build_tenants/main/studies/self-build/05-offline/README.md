# T-039 task 12 · Jim's private offline copy

Keep [Multiverse.zip](Multiverse.zip) private. Reports include local paths. Verify the ZIP first, extract it into an empty private folder, then open **Multiverse/index.html** in Chrome. Keep the folder together. Open World or try the successor. With Evidence focused, press **Option Shift Left Arrow**. Expect **Choose a task**, trail 8 and focus on the connection to **Recorded checks**. No server or installation is needed to view it.

## Verify from this directory

```sh
python3.13 -IB verify.py
```

Compare with the operator's trusted hashes. The ZIP is 32,316,480 bytes with SHA-256 `d826a8d781a3b528b7256c780d361686eb4e8ac5f60aa5b0a0ee5c16c57e8f1a`. The separate [source inventory](SHA256SUMS) has SHA-256 `02b8b8e470ba1699304f826ce7215ecbce08ef440b6dfa461b3f5e512fc852e1`. Paths start inside Multiverse. The [verifier](verify.py) has SHA-256 `2e1b6b1bd254e77c3096388cb39ac5389f7b5ab13940db881bac51274cebdc5d`. Keep these three files together. Co-replacement of the verifier and evidence requires an independent trusted pin to detect.

The [package witness](../05-package/SHA256SUMS) with SHA-256 `a8cf9c7364dde0ee98d286a1af34fe90224dcf1382881031b1f3c585d2614ff5` covers **48** files. The two remaining hashes match the [original World record](../02-canvas/README.md) for dataset.json and index.html. The combined inventory covers every file in the [source study](../../../dist/multiverse-lab/self-build/index.html). The ZIP stores only these 50 regular files under one prefix. Fixed metadata and uncompressed bytes allow a full ZIP comparison without depending on a compression library version.

## Repeat in the checkout

```sh
python3.13 -IB verify.py --build --browser
python3.13 -B reject.py
unzip -tq Multiverse.zip
```

Build compares the source tree and constructs the ZIP in memory. It creates a missing archive and refuses to overwrite a differing one. Browser replay uses macOS ditto, Node 24 and the tenant's installed Playwright. It checks the extracted tree, moves it under a new parent with spaces and a number sign, renames the study folder, runs the [existing browser checks](../05-package/offline.mjs) offline and checks the tree again.

**F_D · satisfied for this copy.** [Browser run](run.txt) took 11.483 seconds including build and verification. Chromium 145.0.7632.6 passed all 18 links to 16 local files at widths 1344 and 390. World opened, both native review pages displayed their saved revisions and the JSON links opened inline. Both native manifests matched 16 files each. Seed ed2828d2afb4 stayed at trail 9 on the shortcut. Successor e5845170a37c restored trail 8 and focus. Its Back metadata advertised Alt+Shift+ArrowLeft. Enter on Back worked in both. No page errors or HTTP(S) requests were observed. The [negative checks](reject.py) [rejected nine changes](reject.txt) including changed content, traversal, symlink, FIFO and trailing data before extraction. The package check, repeat byte comparison and unzip integrity check passed.

The credential pattern scan initially stopped on six copies of a Shipment 42 token. The [starter generator](../../../code/projects/starters/files.mjs) derives this identity from content and the [catalogue](../../../code/projects/starters/catalogue.ts) uses it in project IDs. The verifier allows that exact match in context. No other hits. Pattern checks cannot exclude every secret. This test covers one relocated local copy and automated Chromium journeys. Finder interaction, other browsers, human usability and arbitrary filesystem limits remain untested.

## Writer return to the operator

Jim's 29 December 2026 grant and direct intake admitted mechanical delivery only in this study and private scratch. Medium effort for byte checks and real browser replay. ACDT start 06:43:08, first package hash result by 06:43:34, source checks by 06:43:49, successful archive and browser run 06:45:05–06:45:17, negative checks by 06:45:37 and final source comparison by 06:45:43.

Applied the [project frame](../../../../../specification/REFERENCE_FRAME_BASIS.md), [Goals](../../../../../specification/GOALS.md), [strategy](../../../../../.ai-workspace/comments/codex/20261228T224807_STRATEGY_multiverse-product-definition.md#evidence-before-a-successor), [T-012](../../../../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md) and [T-028](../../../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md). The installed manager verified stdo_app_builder.json at 3.3.6 manifest 1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba. Used Command Line Tools Git for environment setup after an Xcode licence warning. Direct worker returned starter_not_selected. Used installed sources directly with no SDLC default or assessed index coverage. The [STDO 4 contract](../../../../../specification/requirements/STDO_4.md) snapshot, embedded selection and all 12 working pins matched.

Source and historical evidence unchanged. No Builder invocation, external service, commit, deployment or publication. Independent assessment, human trial and Jim's decisions remain separate. Recheck against these pins before relying on any moved copy. Return any mismatch to the operator and hold use of that copy.
06:46:16 ACDT · Returned to the operator for independent checks.

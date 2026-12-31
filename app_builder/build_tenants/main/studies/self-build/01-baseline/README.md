# T-039 · Recover the Multiverse seed

**Stage 1, tasks 1–3.** This is the direct Codex Writer return to the Executive under [Jim's 29 December grant](../../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md). The entire directory is the frozen study subject. The ticket sits outside it. Use the [capability inventory](CAPABILITIES.md) for evidence and limitations and the [dependency map](DEPENDENCIES.md) for the seven record families, moral duties and next disproofs.

**Result.** A fresh local copy reproduced all five seed pages, ten study pages, five catalogues and the lifecycle licence file byte for byte. The separate Play licence text matched the installed licences. [The isolated run](smoke.txt) passed 392 tests from 59 files and 67 navigation tests. It exercised local data and code only. This evidence supports a comparison baseline. Independent challenge, native STDO conformance, human evaluation, successor construction and acceptance remain open.

## Recover without a checkout history

From `app_builder`, check the externally recorded directory digest in T-039 before executing the tools. Use Python 3.13.7 for the tested archive recipe. The following leaves a private inspection copy.

```sh
b=build_tenants/main/studies/self-build/01-baseline
work=$(mktemp -d)
python3.13 -IB "$b/baseline.py" verify &&
python3.13 -IB "$b/baseline.py" restore "$work/seed" &&
python3.13 -IB "$b/baseline.py" check "$work/seed" &&
python3.13 -IB "$b/baseline.py" repack "$work/seed"
```

Read `$work/seed/app_builder/build_tenants/main/dist/index.html` (build `ed2828d2afb4`) or `dist/multiverse-lab/navigation-calculus-5/index.html` offline in a fresh profile. The saved investigation and models are under `examples/project-recovery/`. The application project, review and standalone proposal are under `.ai-workspace/comments/codex/20261228T224807-multiverse-product-definition/build-multiverse/`. Keep `head/` separate. It contains the five pre-edit versions needed for earlier review comparisons.

### Rebuild and test

```sh
python3.13 -IB "$b/smoke.py" "$PWD/build_tenants/main/node_modules"
```

[Smoke](smoke.py) creates another private restore, runs a damage test, checks the STDO snapshot, copies trusted local dependencies, matches their declared versions, moves the old dist aside, then runs `npm run build`, [saved-project probes](projects.mjs), the parallel checker, Node tests and study builds. The lifecycle build needs its study as current directory. Navigation 5 runs `verify.mjs --node-only` with consecutive builds. Old outputs cannot satisfy missing rebuilds. The temporary directory is discarded on return. The transcript replaces its random path with a label.

Tested on Darwin arm64 with Node 24.7.0 and npm 11.5.1. [Package](../../../package.json) and [lock v3](../../../package-lock.json) cover runtime and development dependencies including TypeScript 5.9.3, esbuild 0.28.2, React 18.3.1, Zod 4.1.12 and Playwright 1.58.2. Lock SHA-256 is `ccfc2e0d0fcd2bae1ff708a78400206b2a7e71f71073c4b25ebaa95fd586cf92`. The copy matched 117 of 142 non-root package entries. The 25 absent entries were optional. Version checks do not authenticate installed binaries. Keep a matching trusted dependency installation available. A fresh `npm ci --offline --ignore-scripts --no-audit --no-fund` in a disposable restore failed with ENOTCACHED for zod-to-json-schema 3.25.2. No network fallback was used. Viewing the saved pages and checking the archive need no npm installation.

## What was frozen

[BASELINE.tar.gz](BASELINE.tar.gz) is 28,269,605 bytes. SHA-256 is `78b86c2baf8506acca287ee1cd7c3a8041f335dc595d01812f3ac106f9a28241`. The [manifest](manifest.json) records origin, normalised mode, size and SHA-256 for 1,376 files. Its SHA-256 is `c41f1b69563a95fa7e8306886c084a831fffbb9a1049034acab812ea199cb3ae`.

- Base commit `26f86e6c2e510811a04b2e603507971c92eb53d8`. Working inputs include 933 unchanged tracked files and five modified files covering Goals, Product, frame, requirements index and names. Five original Git blobs are stored separately.
- 346 untracked files include the navigation series, proposals, working adoption and snapshot. Another 65 ignored review logs retain failures and rechecks. The study sources, earlier tickets, examples, tests, reviews, tours and trial patches remain together. Only 22 generated pages, datasets and licence files were selected from dist.
- Exclusions cover the entire self-build tree, T-039, dependency trees, client installations, local receipts and state, caches, browser profiles, personal projects, private parallel work copies, previous boards and remaining distribution output. The saved cases are repository examples and study materials. Keep these internal. Filename exclusions and a credential-pattern screen cannot guarantee absence of sensitive material or authorise disclosure.

[The tool](baseline.py) uses sorted regular files, fixed tar metadata and gzip time zero. It normalises private modes to 0600 or 0700 and retains executable status. Metadata, ownership, extended attributes, timestamps and Git history are outside the comparison. The checker tests archive digest, exact membership, type, mode, size and bytes before extracting to a new directory. It rejects additional paths, symlinks, missing or changed restored bytes. SHA-256 comparison requires an independent trusted digest.

For the original checkout only, `python3.13 -IB "$b/baseline.py" source` repeats selection and checks equality. `python3.13 -IB "$b/baseline.py" capture "$work/repeat"` writes a new pair for comparison. Use the same Git and compression environment. For later recovery use repack on a pristine restore. Repacking needs neither sibling sources nor Git. Never recapture over the frozen subject.

The final navigation review matches 423 of 447 listed files using the five HEAD originals. The initial subject matches 417 of 441 using those originals and all 17 entries of the retained change archive. Each excludes 24 client installation files. [Initial finding](../../navigation-calculus-5/reviews/initial/REVIEW.md) and [recheck](../../navigation-calculus-5/reviews/REVIEW.md) describe their own observations. No historical verdict transfers.

## Basis and work log

Jim's named direct instruction admitted T-039 stage 1 under the [definition](../../../../../stdo_app_builder.json) and [actual frame](../../../../../specification/REFERENCE_FRAME_BASIS.md). High effort was chosen for mixed tracked, ignored and untracked evidence and independent recovery checks. No authorisation to edit upstream truth, run another agent or make a decision was inferred. The Executive retains coordination.

```sh
export PATH="/Library/Developer/CommandLineTools/usr/bin:$PATH" GIT_OPTIONAL_LOCKS=0
. ../scripts/stdo-env.sh
STDO="$(python3.13 -IB .agents/stdo-skills/decision.py --manager)"
"$STDO" status --definition stdo_app_builder.json --verify
python3.13 -IB scripts/check_stdo4.py
tar -xOzf contracts/stdo4/baseline-20261229.tar.gz INPUTS.sha256 | cmp - contracts/stdo4/INPUTS.sha256
shasum -a 256 -c contracts/stdo4/INPUTS.sha256
```

The host Git shim required an Xcode licence. The existing Command Line Tools Git worked without changing settings. The manager and installed source reader verified `urn:stdo:product-definition:stdo-app-builder`, definition SHA-256 `279a115da25c545040d70fc4103a9de528863f849a2372c2598e0724ed51723f`, basis `stdo://releases/v3.3.6/`, manifest `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba`. The direct worker read with prototype returned `starter_not_selected`. Applied installed stdo-work, bootstrap and deciding standards directly. Purpose Context catalog `8e37b6b1a94d3fcb67552804cad0b9b3264ef7ef2466f9acb3698058b32e9a97` offered SDLC workflow and Python refactoring. No adopted default, pure refactoring task or assessed coverage applies. Whole-host context fit remains indeterminate.

| 29 Dec 2026 ACDT | Observation |
|---|---|
| 05:28:07 | First host timestamp after assignment. Read grant, inventory and direct Writer controls. |
| By 05:28:59 | First basis result. Installed selection verified and all 12 retained and live pins matched, including T-049. |
| 05:32:27–30 | First archive and restore verified. Offline package cache incomplete. |
| By 05:32:54 | Private dependency copy rebuilt the seed, navigation 5 and world-canvas. |
| 05:34:17 | Exact source comparison and clean repack passed. |
| By 05:35:30 | Fixed the standalone checker's shallow-directory assumption. Corrupt archive refused before output. Existing restore destination and extra file refused. Smoke independently rejects a one-bit change to the saved models and accepts the restored original. |
| 05:35:36–55 | Final source and repack checks passed. Expanded smoke passed in 14.59 seconds. |
| By 05:38:36 | On an isolated seed copy, manager record-names with --write reported current. Check-references reported zero breaches in 343 files, 240 advisory notes and 22 unchecked destinations. Product pages unchanged. |
| 05:39:51 | Writer return to the Executive. Rechecked source equality and the full set of relative destinations. The ticket records the external digest of all nine files. |

Return the frozen directory to the operator for separate Fable 5.2 challenge. Reopen affected claims on drift. Next work is the constituent model, recursive composition and native project load under the Executive's assignments. Keep the [strategy](../../../../../.ai-workspace/comments/codex/20261228T224807_STRATEGY_multiverse-product-definition.md#evidence-before-a-successor), [goals](../../../../../specification/GOALS.md), T-012 and T-028 limits in force. No release, live Builder dispatch, publication, deployment, owner decision or commit.

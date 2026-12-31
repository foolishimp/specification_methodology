# T-039 · Back in two local builds

At both 1344 and 390 pixels, the first Back button took **5 Tab or 19 Shift+Tab** presses in the historical build and **6 or 20** in the [current study](../01-observation/README.md). Enter then reached “Choose a task” with eight history entries remaining. Across two widths, two directions and nine steps, all 36 corresponding headings, layers, queries, remaining trail lengths and disabled states matched. Traversal recorded no storage writes or mutations. Preparation created synthetic saves separately. This automated Chromium observation establishes neither human usability nor a cause for the count difference.

The operator restored ca07ef92d546bf9c2c76353e531dc815828bdfb8. I hashed the supplied HTML directly and matched [T-001](../../../../../.ai-workspace/tickets/backlog/T-001-build-the-phase-1-multiverse-prototype.md) and [fresh observations](observations.json). The [log](release.log) covers the successful run at 19:20:20.119–19:20:25.385 UTC. The historical HTML lacked the build meta tag. The operator reports that the first trial hit the current revision 2 assertion. The [two-line adaptation](probe.diff) labels the archive by Git revision and expects the actual stdo-builder revision 1. Its reconstructed bytes match the supplied release.mjs. No first-trial trace or HTML is retained here.

Current build ed2828d2afb4 is a bundle identifier. Its [source list](../01-observation/results/sources.sha256) checked against the checkout at HEAD 26f86e6c2e510811a04b2e603507971c92eb53d8. The Git comparison below shows additions/deletions in Projects.tsx (45/28), host.ts (87/15), state.ts (11/1) and three added feedback files (217/0). Multiple changes separate the subjects.

## Verify or reproduce

From app_builder run the first block for read-only checks.

```sh
S="$PWD/build_tenants/main/studies/self-build"
H="$S/03-history"
old=ca07ef92d546bf9c2c76353e531dc815828bdfb8
python3.13 -IB "$H/check.py"
shasum -a 256 -c "$S/01-observation/results/sources.sha256"
git diff --numstat "$old" 26f86e6c2e510811a04b2e603507971c92eb53d8 -- build_tenants/main/code/projects/{Projects.tsx,host.ts,state.ts,feedback}
```

The operator used git archive, npm ci --ignore-scripts with a private cache and node code/preview.mjs. For a disposable repeat use a populated private npm cache and installed Playwright Chromium. The probe intercepts the local URL. Fresh times and project IDs vary.

```sh
lab=$(mktemp -d /private/tmp/history.XXXXXXXX)
mkdir -p "$lab/oldproof/main" "$lab/results"
git archive "$old:app_builder/build_tenants/main" code package.json package-lock.json tsconfig.json | tar -xf - -C "$lab/oldproof/main"
(
  set -e
  cd "$lab/oldproof/main"
  npm ci --ignore-scripts --offline --cache "${PRIVATE_CACHE:?set private npm cache}"
  node code/preview.mjs
  python3.13 -IB "$H/check.py" dist/index.html
  cp "$S/01-observation/observe.mjs" release.mjs
  patch release.mjs < "$H/probe.diff"
  shasum -a 256 release.mjs
  node release.mjs
)
```

## Writer return to Executive

Jim’s 29 December direct grant covered mechanical archival only, low effort. On 28 December UTC I started at 19:21:03, matched the supplied hashes at 19:21:07 and passed the [checker](check.py) including external HTML at 19:22:19. Installed STDO 3.3.6 verified stdo_app_builder.json. With starter_not_selected I used the [project frame](../../../../../specification/REFERENCE_FRAME_BASIS.md) directly and verified the [working pins](../../../../../specification/requirements/STDO_4.md). No SDLC default or successor decision follows.

[Expectations](../reviews/expectations/review.md), [QA1](../reviews/qa1/review.md) and [QA2](../reviews/qa2/review.md) retain their supplied receipts and available manifests byte for byte. [Full digests](SHA256SUMS) cover all ten supplied review files. Expectations had no manifests. External keys identify records only and confer no authority. Private prompts and sessions are excluded.

From app_builder use shasum -a 256 -c on each QA inputs.sha256 and context.sha256. All 27 and 30 subject entries matched respectively. Each context matched 374/375 entries. The active T-039 ticket differed from both snapshots (observed SHA-256 40f816987aec55ff19b97ec5659b1c5034a170e65c8d7e51316608456524cec6). Executive retains reconciliation of later ticket changes and any successor assessment. I did not rerun QA or rebuild the operator’s experiment.
Returned to Executive on 2026-12-28 at 19:22:51 UTC.

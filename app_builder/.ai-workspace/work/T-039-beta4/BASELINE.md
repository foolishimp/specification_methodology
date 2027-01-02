# Multiverse engineering baseline

2 January 2027 · Public engineering tag `multiverse/main/v0.1.0` · [Writer evidence](INTEGRATION.md)

Jim selected the recursive canvas for comparison with future work. The public tag identifies the `app_builder` subtree on main. The original local baseline includes a review explicitly reserved for local use. The public history omits that report and the earlier self-build study's `01-baseline/BASELINE.tar.gz` containing it. The study's manifest and instructions describe the original local evidence. Replaying that historical archive requires its local copy. All current application, control, test and example sources are unchanged. The checksums below cover the same seven pages.

Multiverse commits following the first public branch carry their original commit IDs in the `Multiverse-source` trailer. Earlier evidence and the separate historical build-chain test refer to the local objects. Use the original checkout for those historical checks. The current application builds and tests from this public tag alone with the dependencies below.

## Baseline prerequisites and results

| Prerequisite | Evidence |
|---|---|
| Identify the product, scope and version | [Private manifest](../../../package.json) at the tag, [Product Definition](../../../stdo_app_builder.json) and [Phase 1 goals](../../../specification/GOALS.md#phase-1-discovery). The Main package and lockfile stay pinned for the earlier studies. |
| Verify the construction basis | The installed STDO 4.0.0-beta.4 Method and retained STDO inputs verified. All eight work and evaluation frames resolved in the configured checkout. The separate W52B Builder supplied the paired observations. |
| Rebuild from tracked files | Fresh product export, Node 24.7.0, npm 11.5.1, locked dependencies and Playwright Chromium. After populating the package cache, offline installation succeeded. All seven [generated pages](BASELINE.sha256) matched the existing build byte for byte. |
| Prove the application works without examples | [B-011](../../tickets/backlog/B-011-optional-examples.md) tested a clean build, user composition, execution, navigation and reopen without examples. A blank project also stayed empty with examples installed. |
| Protect navigation, layout and execution | [Browser and file checks](INTEGRATION.md#move-zoomed-worlds-and-open-a-canvas-at-any-depth) include private split views, 141 canvas entries, 2,048 nested file layers, repeated placements and unchanged project data during navigation. The existing 64-operation budget applies. |
| Establish a comparison point | 784 Main tests passed across six groups with zero skips. Lean 4.35.0 checked 65 theorems and reproduced `mv.canvas.12`. All nine [paired checks](../../../build_tenants/main/studies/world-canvas/trial/evidence-recursive-v4.0.0-beta.4.json) passed and rejected their controls. |
| Preserve remaining decisions | The findings below travel with the tag. No ticket changes, formal acceptance, deployment or publication follow from this baseline. |

## Reproduce the comparison

From the repository root, use a fresh directory. These steps leave the working checkout and local projects alone. Have Playwright Chromium available or set `CHROMIUM_PATH` to a compatible executable. The first install needs registry access or a populated npm cache.

```sh
(
set -e
tag=multiverse/main/v0.1.0
git rev-parse "${tag}^{commit}" "${tag}:app_builder"
work=$(mktemp -d)
git archive "$tag" -- app_builder | tar -xf - -C "$work"
cd "$work/app_builder"
node -p "require('./package.json').version"
(cd build_tenants/main && npm ci --no-audit --no-fund && npm test)
shasum -a 256 -c .ai-workspace/work/T-039-beta4/BASELINE.sha256
)
```

For the separate Method, Lean and paired checks, use the [configured checkout](../../../README.md#working-in-a-checkout) and [verification commands](INTEGRATION.md#reproduce-the-work). A source export does not include host receipts.

## Before claiming acceptance or release

1. **Agree the scope.** Apply [R16](../../../specification/requirements/DECISIONS.md#r16-what-counts-as-completion-of-the-first-build) to the proposed milestone. Trace applicable requirements and UX cases to results, keep open obligations visible and record owner decisions about deferrals.
2. **Reconcile evidence.** The [B-010 comparison](../B-010/README.md) checks an older snapshot. Four of its 25 linked-pane files differ today (`Projects.tsx`, `runtime.tsx`, `projects.css` and `projects-starters.mjs`), as does `examples/starters.json` in the publication set. The wider check reports both sets unverified. The live STDO comparison also flags two indexes, Goals and tickets T-047 and T-053. Keep the retained inputs until changed claims have been assessed.
3. **Evaluate the experience independently.** Recheck the relevant [bounded reads](../../tickets/backlog/T-038-bring-bounded-reads-to-the-authoring-canvas.md), B-011 isolation and [split controls](../../tickets/backlog/T-047-split-canvas-parity.md). Exercise real Safari trackpad and wheel input, private recall and accessibility with users. The WebKit evidence uses simulated input. Prioritise unresolved defects by user impact and priority.
4. **Record decisions against the exact build.** Independent assessment, owner acceptance and release qualification have separate evidence. The [successor study](../../tickets/active/T-039-multiverse-defines-multiverse.md) and governed intake remain open. A publication needs its own authorised namespace, eligible version, payload and verified release record. The historical repository tag `v0.1.0` belongs to Axiom Indexer.

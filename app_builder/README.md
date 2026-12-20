# STDO App Builder

STDO App Builder lets a process owner define how people and software work together, try the process on a small example and decide what to build. **World Model Manager** exposes the algorithms and evidence of peer world models. **App Builder** combines them into a process, applies rules and compares ways of doing the work. The proposed Product uses one STDO Builder for both workflows.

Try the [local preview](#try-the-local-preview) to inspect a model, follow a gas delivery into App Builder and compare simulated outcomes. The preview cannot publish a model, commission work or act on a trade. The separate [managed Builder run](.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#managed-run) awaits the owner's decision on the sequence of work.

The [Executive frame and checkpoint](.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#second-checkpoint) records the delivery scope, repairs and review results. The [coverage map](contracts/preview/COVERAGE.md) connects 79 passing checks to partial evidence for 28 of 29 requirements and 13 of 15 interaction cases. All 29 requirements remain active. The specification is proposed for owner review.

| Read | Use it for |
|---|---|
| [Goals](specification/GOALS.md) and [intent](specification/INTENT.md) | The current delivery and the outcome it serves |
| [Product](specification/PRODUCT.md) and [requirements](specification/requirements/README.md) | Ownership, user journeys, constraints and scenarios |
| [STDO's answers to the four modelling questions](STDO_ANSWERS.md) | How the installed Method applies to this independent Product |
| [Peer models and hierarchies](specification/requirements/COMPOSITION.md) | Which changes alter the result and which only change the view |
| [Risk and ambiguity register](specification/requirements/DECISIONS.md) | One record per issue for this build, including its owner, consequence, decision, treatment and evidence |
| [Industry cases](specification/requirements/USE_CASES.md) | Follow capital, production, trading, delivery and settlement across seven pillars |
| [Project frame](specification/REFERENCE_FRAME_BASIS.md) and [UX review cases](contracts/ux/REVIEW.md) | Evidence expected from design, implementation and evaluation |
| [Preview design](ux-preview/DESIGN.md) | The provisional interaction design, local storage and evidence limits |
| [Bootstrap record](.ai-workspace/comments/codex/BOOTSTRAP.md) and [tool findings](.ai-workspace/comments/codex/FINDINGS.md) | Earlier setup, limits and reproductions |

## Try the local preview

From `app_builder/`, use Node.js 22.18 or later with npm. The preview runs independently of the STDO installation.

```sh
cd ux-preview
npm ci
npm run build
npm start
```

Open [the local preview](http://127.0.0.1:4176/) and stop the server with Ctrl+C when finished. For offline use, open the generated `ux-preview/dist/index.html` directly. Drafts and saved runs use this browser's local storage. Return to the same address and browser profile to reopen them. If the browser restricts storage for local files, use the local server.

1. In **World Model Manager**, open **Price fixings** at revision A. Inspect the publication times in **Evidence**.
2. In **App Builder**, choose **Run & save** at the original 16:00 UTC cutoff. Look for USD 4,250.00 due Tuesday 10 March. Follow the fixing back to the manager.
3. Change the cutoff to 16:10 UTC and run again. Use **Compare runs** to find the first difference and **Runs** to reopen the original. The later correction adds USD 250.00. The due date stays the same.

Run the checks from `ux-preview/` after `npm ci`. They use the built page and need no server. Install Playwright Chromium once with `npx playwright install chromium` if needed. To use an existing Chromium executable, set `export CHROMIUM_PATH=/absolute/path/to/chrome-headless-shell` in the shell running the checks.

```sh
npm run build && npm test && npm run test:browser && node --test tests/repair.mjs tests/manager.mjs
```

The [first review](.ai-workspace/comments/codex/20261220T163038_REVIEW_ux-r1.md) found four problems. The [first recheck](.ai-workspace/comments/codex/20261220T163930_REVIEW_ux-r1b.md) confirmed those repairs and found a comparison that changed two inputs. The [comparison recheck](.ai-workspace/comments/codex/20261220T164422_REVIEW_ux-r1c.md) passed on the repaired preview. Full accessibility and managed evaluation remain open.

## The first user journey

The first demonstration follows a buyer's payable across both surfaces. The local preview stops at build review. Submitting a reviewed revision to an authorised test target remains a separate demonstration goal.

```mermaid
flowchart TD
  M["World Model Manager<br/>Inspect published models, evidence and revisions"]
  A["App Builder<br/>Choose the buyer's payable as the outcome"]
  G["Confirmed delivery<br/>1,250 MMBtu"]
  F["Eligible fixing<br/>USD 3.40 per MMBtu"]
  C["Next open day<br/>Tuesday 10 March"]
  O["Proposed payable<br/>USD 4,250.00 due Tuesday"]
  P["Compare machine capacity<br/>Four workers normally, three when degraded"]
  R["Compare manual and automated preparation<br/>Trace the handover to a reviewer"]
  T["Simulate the process<br/>Inspect delays, deadlock and recovery"]
  D{"Owner reviews the revision"}
  B["Submit the reviewed revision to STDO Builder"]
  M --> A --> G
  G --> F --> O
  G --> C --> O
  O --> P --> T
  O --> R --> T
  T --> D
  D -->|Revise| A
  D -->|Build when eligible| B
```

In the [gas trade](specification/requirements/TRADE.md) the machine can calculate a whole batch within the deadline while one case waits indefinitely for a reviewer. The owner can examine the same revision by outcome or by responsibility, inspect the reason for the delay and leave without commissioning work. All trade effects stay simulated.

## Working in a checkout

The [definition](stdo_app_builder.json) selects the installed STDO Method. Use the private SDLC installation in the [bootstrap record](.ai-workspace/comments/codex/BOOTSTRAP.md) for Builder, Skills and Purpose Context. It is separate from sibling development sources.

Run these commands in this directory with `STDO_PREFIX` set to the absolute installation prefix. The first command installs checkout-local Skills on a fresh checkout, or verifies the existing receipt. Keep the prefix and receipt local.

```sh
export PATH="${STDO_PREFIX:?select the private installation}/bin:$PATH"
python3 -B scripts/bind.py "$STDO_PREFIX"
stdo status --definition stdo_app_builder.json --verify
stdo-sdlc doctor .
stdo check-references --definition stdo_app_builder.json
python3 -B scripts/check_frames.py "$STDO_PREFIX"
stdo-builder registry .
stdo-builder show .
```

Use a clean, dedicated checkout of the parent repository for a managed run. Builder switches the repository branch and records commits. Do not start setup again in this directory. Ticket `261220-135643-6e41-i-want-to-build` contains the original request. Locate its current lane with `stdo-builder show .` in the relevant checkout. The [delivery checkpoint](.ai-workspace/comments/codex/20261220T163034_HANDOFF_executive-ux.md#managed-run) identifies the current isolated subject. The earlier bootstrap trial predates the mixed organisation proposal. Decisions belong to the owner and apply only to the subject presented in that history.

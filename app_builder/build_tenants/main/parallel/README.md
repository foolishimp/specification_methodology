# Run Multiverse subsystem sessions in parallel

**Current entry point — [One world, many readers](ROUND.md).** Start with [T-028](../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md). Check `python3.13 -B parallel/sessions.py status` from the tenant. The [round settings](round.json) keep old prompts, claims and joins unavailable during contract preparation. An assignable board also requires a `multiverse.g7-flow/3` case at `parallel/g7-v3.json` in every lane's sources. These checks guard the handoff. T-028 still needs the behavioural evidence.

## Version 2 reference

The [time and causality experiment](TIME.md), [cases](g7-v2.json) and instructions below describe the previous kit. Use them for regression and for the rules on private copies, claims and returns. Its adapters, order of integration and prompts are superseded for the [next round](ROUND.md#order-of-work).

Jim assigns each session. Models and simulation can work from the recorded inputs, as can analysis, interaction, visualisation and platform. Integrate the model, clock and receipt decision first. The guide prepares separate proposals. It grants no acceptance or dispatch.

| Send one session per row | Owns | Existing streams | First result to show |
|---|---|---|---|
| `simulation` | 09–13 clock, flows, resources, decisions, scenarios | H | A loss of capacity creates a queue. Restore the worker and replay the same events. |
| `interaction` | 14–16 layout, camera, selection, commands | B, A | Zoom from app to run, weighted composition and model. Back restores focus and view. |
| `visualisation` | 17–18 rendering, animation, overlays | B | Read the same selected batch and queue in isometric and top-down views. |
| `models` | 01–08 models, induction, composition, requirements, calculus, stack | C, D, E, F, G | Turn one application and a versioned theoretical stack into a plan. Refuse a wrong unit. |
| `analysis` | 19–21 metrics, causality, comparison | H, E, G | Explain why the first batch after recovery still finishes late. |
| `platform` | 22–24 history, MCP, build feedback | A, I | Reopen paused. Preserve private navigation and the fixed shared origin. |

The [assignment list](lanes.json) gives each capability one owner, source paths, an effort recommendation and a counterexample. The [original streams](../../../specification/WORKSTREAMS.md#what-each-stream-owns) describe responsibilities across the Product. Each session owns just its output below. These are local proposals for one joint experiment. Existing Product decisions, ticket lanes and the frozen comparison stay intact.

## Launch from the repository root

These commands describe an assignable board. Until T-028 supplies the version 3 kit, only inspect the status or run regression checks. An old printed prompt carries no assignment.

The local work areas freeze the on-disk inputs. Use the committed baseline for a new checkout and prepare once before issuing prompts. If the root helper is absent, follow the [private installation instructions](../../../README.md#working-in-a-checkout) in this shell first. Check the board, then copy the printed prompt for each chosen session into a separate client at this repository root. Jim sends the assignment. Nothing starts automatically.

On this Mac, select the installed Command Line Tools Git in the current shell. The default system wrapper stops at an Xcode licence prompt. On other machines with a working Git and Python, omit the first line.

```sh
export PATH="/opt/homebrew/bin:/Library/Developer/CommandLineTools/usr/bin:$PATH"
if [ -f scripts/stdo-env.sh ]; then
    . scripts/stdo-env.sh
fi
stdo status --definition app_builder/stdo_app_builder.json --verify
tool=app_builder/build_tenants/main/parallel/sessions.py
python3 "$tool" status
python3 "$tool" prompt simulation
python3 "$tool" prompt interaction
python3 "$tool" prompt visualisation
```

Substitute `models`, `analysis` or `platform` for additional sessions. If no baseline exists, the coordinating Writer runs `python3 "$tool" prepare` once against the intended source. Preparation refuses to overwrite work. `status` checks each copy and reports actual starts and returns. A prepared row is unassigned. A start records a claim, with no implication that a client is still running. To exercise the coordination checks on disposable inputs run `python3 -B app_builder/build_tenants/main/parallel/test_sessions.py`.

For a short assignment, copy this line and replace the session name as needed.

> Take the Multiverse simulation Writer assignment in app_builder/build_tenants/main/parallel/README.md. Claim only simulation, work in its private copy, run the checks and return the result to the coordinator.

### If the base changes

Ticket notes are work records. Adding a result to them does not change the frozen inputs. The tool checks the selected governing pages, code, design, tests, examples and kit. When a checked input changes, a started session can still check and hand over its original work. Status, new starts and a join reject drift. Reconcile the change before using a return. A changed mandate always needs re-entry even when its file is outside the watch list.

Once every claimed row has returned, the coordinating Writer can run `python3 "$tool" refresh` from the repository root. This preserves the complete previous board under `.previous-<baseline>/`, including its receipts and local evidence, and prepares new copies. The tool refuses active or invalid rows. A new board grants no automatic carry-forward. Check each return against the new inputs. Before removing local evidence, retain the reviewed paths and exact receipts in an authorised checkpoint or on another disk.

## Session instructions

1. **Bind the assignment.** Use Jim’s message, this page and your entry in [lanes.json](lanes.json). Follow the root and [Multiverse instructions](../../../AGENTS.md) and installed STDO Work procedure for your actual assignment. Source `. scripts/stdo-env.sh` at the root. Verify `(cd app_builder && stdo status --definition stdo_app_builder.json --verify)` against the [Product Definition](../../../stdo_app_builder.json) and [project frame](../../../specification/REFERENCE_FRAME_BASIS.md). The exact release URI and manifest are in `constitution.stdo.basis`. A copy is part of this main tenant. It has no separate Product definition. Use the client’s model. Start with deterministic checks and use the recommended effort for the difficult design decision. Record any host limit.
2. **Claim one row.** Example from the root, with your own session label, `python3 app_builder/build_tenants/main/parallel/sessions.py start simulation sim-01`. The first claim wins. On resumption verify the owner and use `check simulation`. If occupied by another writer, return the conflict. Never reset another session. The tool checks local files. It does not isolate processes or grant permission.
3. **Work in the printed directory.** Use the [Product journey](../../../specification/PRODUCT.md#simulate-an-application-on-alternative-stacks), [application requirements](../../../specification/requirements/APPLICATION.md), [run requirements](../../../specification/requirements/DELIVERY.md#req-run-001-exercise-a-process), [play design](../design/PLAY.md#compare-stacks-for-g7) and [coverage gaps](../design/COVERAGE.md#simulation-foundations). For player work apply [UX requirements](../../../specification/requirements/UX.md) and the [interaction checks](../../../contracts/ux/REVIEW.md). For interchange use [workspace interchange](../design/MCP.md#workspace-interchange). Resolve governing documents in the original Product. Read the assigned tenant sources in the private copy.
4. **Return a small change.** Trace the requirement first. Write the design, specify tests and follow the applicable evaluation steps before implementation. Record a gap or a failing example if a dependency needs another owner. Continue the independent portion. Preserve evidence for each step. Use the checks and return route below.

### Write boundaries

Each directory under `parallel/work/` is a disposable **copy of the inputs** with a private place for new work. New work stays local and Git-ignored until collected. Keep it until receipt. The session helper records claims and returns beside the copies. The only Writer outputs in your copy are these paths, substituting your session name.

- `build_tenants/main/design/continuous/<name>/` for scope, alternatives and design.
- `build_tenants/main/tests/continuous-<name>.test.ts` for independent tests.
- `build_tenants/main/code/simulation/continuous/<name>/` for implementation with public adapter `index.ts`.
- `evidence/` and `RETURN.md` for local observations, proposed changes to shared files and the result.

Keep existing files, sibling sessions, dependencies, the shared shell, style sheets, definitions, pins, ticket lanes and Git state untouched. No package install, shared build, desktop automation, live cloud or Builder calls. Use offline MCP interchange for pairing. The sidecar supports any host and a browser fallback. A test client supplies no evidence of an unaided trial.

## Joint examples

**Can the player explain why batch 4 is late after capacity returns?** The existing [G7 comparison](../../../.ai-workspace/tickets/backlog/T-027-simulate-an-application-on-alternative-stacks.md) covers one batch. This proposed example adds five arrivals of 1,000 confirmations at one-second intervals. A single pool takes the oldest waiting batch. Changes at an instant precede starts. Running work retains its worker count. The pool loses a worker at 1,000 ms and recovers at 3,000 ms. Late batches stay in the history. No approval or external effect follows.

For this example the extra deadline runs from arrival. The existing service limit still applies to computation alone. Batch 3 runs until 3,204 ms. Batch 4 then needs 850 ms of service and finishes at 4,054 ms. Its 204 ms wait explains the 54 ms miss. Batch 5 is back inside the deadline. These are theoretical inputs. They establish no cloud performance, price or new Product requirement.

### Exchange only data

The queue in [g7.json](g7.json) remains a version 1 regression. Implement `multiverse.g7-flow/2`. Read [the dated inputs](g7-v2.json) and run `node parallel/check.mjs --examples` to print each full exchange. The variants change the worker recovery, rule, projection and Follow action, inspect the trade at cutoff and remove a required mapping. The test oracle in `parallel/cases.mjs` is off limits to implementations. Use the named fields below. Each public adapter takes one object with `format` and **only** its input fields, and returns `format` with one output field. Use the example’s format string. Reject an unsupported format by throwing or rejecting the call. Leave inputs unchanged. A private implementation can use richer types. Keep adapters independent of another session’s code, host and rendering library.

| Session | Export | Input fields | Output field |
|---|---|---|---|
| models | `compile` | scenario | plan |
| simulation | `simulate` | plan | trace |
| analysis | `diagnose` | plan, trace, visit | diagnosis |
| interaction | `navigate` | visit, command | nextVisit |
| visualisation | `project` | trace, diagnosis, nextVisit | scene |
| platform | `restore` | plan, trace, nextVisit, saved, session | reopened |

Use recorded inputs until a producer returns. Expected outputs belong in tests only. Show at least one variant from your assignment as well. The check requires the declared fields and permits additional internal evidence on plans, traces and diagnoses. The scene and reopened state have closed disclosure boundaries. For platform, saved holds a copy of the plan, trace and visit. Reject a difference in any of them. An offer keeps the recipient in place. A local Follow visits the shared batch. Neither grants authority on restart. UI behaviour, persistence, privacy and generalisation need their own evidence. For a contract change, send the owner a minimal failing input, expected result, affected consumers and compatibility plan. Keep the old example working while evaluating a new version side by side. No team needs another team’s private imports.

### Checks and return

Run these commands from the repository root, changing `name`. The first command inside the copy checks the example against the existing G7 calculation. With an implementation, the next three check the private tenant, focused tests and public adapter. They reuse the installed main tenant dependencies read-only.

```sh
name=simulation
main="$PWD/app_builder/build_tenants/main"
tool="$main/parallel/sessions.py"
(
  set -e
  unset STDO_G7_SANDBOX
  cd "$main/parallel/work/$name/build_tenants/main"
  node parallel/check.mjs
  node --test parallel/*.test.mjs
  if [ "$name" = platform ]; then
    node --test tests/replay-boundary.test.ts tests/sidecar.test.ts
    node parallel/platform.mjs
  fi
  "$main/node_modules/.bin/tsc" --noEmit
  node --test "tests/continuous-$name.test.ts"
  node parallel/check.mjs "$name"
)
python3 "$tool" check "$name"
```

The platform check uses the session's own sources and installed dependencies in a disposable directory. It creates its own offline page, runs the private interchange checks over stdio, MCP Apps and the loopback browser fallback, then removes the temporary copy. The in-memory checks need no page or display. The separate conversation-side Show me path depends on host consent (B-008 F3). A successful local Follow does not establish consent for that path.

In `RETURN.md` give the owner, actual start, first runnable result, return time, baseline, scope and effort. List changed paths, exact commands, outcomes, evidence paths, remaining gaps, affected peers and next decision. Label blocked work explicitly. Record any independent review interval separately or say pending. A design-only or blocked result can return without code. Once ready, run `python3 "$tool" handoff "$name"`. Report its digest and return path in the coordinating conversation. Freeze the copy. The tool records byte identities and detects later edits. It cannot judge completion or quality.

## Coordinator and integration

The Executive reconciles the returned files and authority against the start record. The board is local coordination evidence. Durable Product decisions stay with Jim and the governing tickets. Refer a failing example to the producer. Hold only affected dependencies. Reuse unchanged checks. For a changed baseline preserve the work areas and reconcile the named inputs before preparing a new round.

One separately assigned integration Writer owns any proposed shared wiring. Check the receipts and choose the results suitable for integration. From the repository root run the following command with only those names. It creates a fresh joint copy of the same base and prints its tenant path. It verifies byte identities, collects design, tests and implementation files, and leaves reports and evidence with their owners. It runs no returned code. Never copy a whole session over the Product.

```sh
python3 app_builder/build_tenants/main/parallel/sessions.py join models simulation analysis interaction visualisation platform
```

1. Connect models → simulation → analysis. Compare healthy and degraded histories. Reweight without rerunning.
2. Join interaction and visualisation on the same selected batch. Demonstrate both projections, the drill down, keyboard return and reduced motion.
3. Attach platform last. Reopen paused, change the local camera, withdraw sharing and verify that the origin and peer stay fixed. Run `node parallel/check.mjs together` from the joint tenant against the actual six adapters.
4. Before any authorised landing, verify the shared entry, offline suite, pins, reference checks and affected UX paths. Give an independent reviewer the frozen result and review scope. Keep unaided evaluation, ticket decisions, real services and acceptance separate.

The [prior comparison](../design/COVERAGE.md#simulation-foundations) remains available for independent review in parallel. It establishes the one-batch starting point. No assignment here changes that subject.

### Preparation record

Jim requested an arrangement for multiple subsystem sessions. On 25 December 2026 the Executive mapped ownership and dependencies. The same client then used its direct local Writer assignment for this guide, work areas and mechanical checks. It retained its existing context and could not independently set or verify reasoning effort. The local `work/base.json` records the preparation time and exact source and control hashes. No worker, integration Writer or independent reviewer was dispatched by preparation.

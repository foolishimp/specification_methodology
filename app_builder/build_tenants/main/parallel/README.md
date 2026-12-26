# Run Multiverse subsystem sessions in parallel

The [round guide](ROUND.md) and [T-028](../../../.ai-workspace/tickets/backlog/T-028-one-world-contract.md) define this handoff. Check `python3.13 -B parallel/sessions.py status` from the tenant. During review the [round settings](round.json) keep new claims and joins closed. Jim assigns sessions after reconciliation. No command in this guide starts a client.

## Version 3 contract

Use the [v3 contract](CONTRACT.md), [dated inputs](g7-v3.json) and [time rules](TIME.md). Each session can work against the same immutable inputs while another producer is pending. Join models, simulation, platform and analysis for the first proof. Interaction and visualisation can work independently on local visits and permitted answers.

| Send one session per row | Owns | Existing streams | First result to show |
|---|---|---|---|
| `simulation` | 09–13 clock, flows, resources, decisions, scenarios | H | Recover the cutoff decision after removing all later events. |
| `interaction` | 14–16 layout, camera, selection, commands | B, A | Pin a decision while a linked visit moves. Back restores the path. |
| `visualisation` | 17–18 rendering, animation, overlays | B | Compare a timeline and producer with the same permitted evidence. |
| `models` | 01–08 models, induction, composition, requirements, calculus, stack | C, D, E, F, G | Two paths to one invocation cost once. Inspect a standalone model. |
| `analysis` | 19–21 metrics, causality, comparison | H, E, G | Distinguish slow calculation and delivery only with evidence. |
| `platform` | 22–24 history, MCP, build feedback | A, I | Keep the last confirmation visible on failure. Reject crossed answers. |

The [assignment list](lanes.json) gives each capability one owner, source paths, an effort recommendation and a counterexample. The [original streams](../../../specification/WORKSTREAMS.md#what-each-stream-owns) describe responsibilities across the Product. Each session owns just its output below. These are local proposals for one joint experiment. Existing Product decisions, ticket lanes and the frozen comparison stay intact.

## Launch from the repository root

These commands describe an assignable board. During the contract phase inspect status and run the checks without preparing a board. An old printed prompt carries no assignment.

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
python3 "$tool" prompt models
python3 "$tool" prompt simulation
python3 "$tool" prompt platform
python3 "$tool" prompt analysis
python3 "$tool" prompt interaction
python3 "$tool" prompt visualisation
```

If no baseline exists, the coordinating Writer runs `python3 "$tool" prepare` once against the intended source. Preparation refuses to overwrite work. `status` checks each copy and reports actual starts and returns. A prepared row is unassigned. A start records a claim, with no implication that a client is still running. To exercise the coordination checks on disposable inputs run `python3 -B app_builder/build_tenants/main/parallel/test_sessions.py`.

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

Can a controller explain why a packet was blocked when the desk says the work was done? The [v3 inputs](g7-v3.json) ask the question under two rules. Compare the same receipt from different causes. Then change delivery, start time or unrelated queue recovery independently. Preserve the trade and both input revisions.

### Exchange only data

Implement the export in [public calls](CONTRACT.md#public-calls). Print the twelve base trials, four additional trials, participant reads, commands, corrections and transfer examples with `node parallel/check.mjs --examples`. The [queue](g7.json) and [previous proposal](g7-v2.json) remain frozen regressions. Keep `parallel/` and other sessions out of your module graph. The check loads each implementation in a fresh process containing only its own directory, Node built-ins and the existing `code/simulation/time.ts`. It supplies JSON at each public boundary. Private tests may use the installed dependencies.

Report a desired change to the shared contract with the smallest failing input, the affected consumers and a compatibility plan. Keep the public answer within its declared disclosure limits. Save other evidence in the return.

### Checks and return

Run these commands from the repository root, changing `name`. Run the reference cases first. Then test your export with its own checks and `node parallel/check.mjs <name>`. The real adapter check reports a seed. Set `MV_G7_SEED` to that integer to reproduce its additional perturbation. They reuse the installed main tenant dependencies read-only.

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
python3 app_builder/build_tenants/main/parallel/sessions.py join models simulation platform analysis
```

1. In the printed tenant run `node parallel/check.mjs headless`. It requires four real exports and passes their actual results forward. The [T-035 proof](../../../.ai-workspace/tickets/backlog/T-035-prove-one-world-without-a-screen.md) also requires replay, isolation, failure and substitution evidence.
2. After that proof, join the same four names plus `interaction visualisation`. In that joint tenant run `node parallel/check.mjs together`. [T-036](../../../.ai-workspace/tickets/backlog/T-036-compare-linked-views-in-play.md) retains the unaided player trial.
3. Before any authorised landing verify the shared entry, offline suite, pins, reference checks and affected UX paths. Give independent QA the frozen subject. Ticket decisions, real services and acceptance stay separate.

The [prior comparison](../design/COVERAGE.md#simulation-foundations) remains available for independent review in parallel. It establishes the one-batch starting point. No assignment here changes that subject.

### Preparation record

Jim requested an arrangement for multiple subsystem sessions. On 25 December 2026 the Executive mapped ownership and dependencies. The same client then used its direct local Writer assignment for this guide, work areas and mechanical checks. It retained its existing context and could not independently set or verify reasoning effort. The local `work/base.json` records the preparation time and exact source and control hashes. No worker, integration Writer or independent reviewer was dispatched by preparation.

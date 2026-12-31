# What can one Back action restore?

[T-039](../../../../../.ai-workspace/tickets/active/T-039-multiverse-defines-multiverse.md) · Stage 3 technical preparation for tasks 7–9 · direct Writer return to the Executive

**One press of the existing Projects button restored one visit.** The reopened project went from Letter in Box b to Match the revision. The trail went from eight visits to seven. The host requested focus on the original evidence link at scroll position 59. Selection, pan, zoom and kept references matched. There was no save or domain command. With an empty trail the control was disabled.

**Hypothesis for later challenge.** A direct keyboard action could send that same message once. This study adds no shortcut. The [older keyboard script](../../../../../scripts/t001-transfer/README.md#keyboard-observations) on `ca07ef92` recorded **5** forward Tabs to reach Back on visit one, then Enter to activate it. The reverse route took 19 Shift+Tabs. The nine-visit totals to reach the control were 78 and 149. The [current seed](../01-baseline/README.md) has page build `ed2828d2afb4`. Here we counted **one emitted message**, using a different saved example. We have no keyboard count for that page from this run. The old count loses support when we remove the table row or change the build. Neither a shortest route nor human effort follows.

## Run the evidence

From `app_builder` use the existing trusted main tenant installation. Tested with Python 3.13, Node 24.7.0 and the [tenant lock](../../../package-lock.json). No installation, server, browser or network is needed.

```sh
s=build_tenants/main/studies/self-build/03-calculus
python3.13 -IB "$s/check.py"
python3.13 -IB "$s/check.py" --trace button
python3.13 -IB "$s/check.py" --trace completion_unknown
python3.13 -IB "$s/check.py" --trace 'pin and return'
python3.13 -IB "$s/check.py" --report | cmp - "$s/summary.json"
```

The [runner](check.py) verifies the [manifest](../01-baseline/manifest.json) against its recorded digest, checks 436 current inputs and copies the matching bytes into a private temporary directory before importing the lab. It checks installed versions of TypeScript, Zod, React and esbuild against the lock. It trusts the local binaries and transitive packages. It runs TypeScript with no emit, then the checks. Each process has 30 seconds. The test process has a 384 MiB old space limit. Temporary copies are discarded.

Expected result is **55 traces matched, 244 steps**. The [summary](summary.json) includes six concrete JSON recipes, outcomes, readings, command kinds and a SHA-256 per complete trace. Use any case name with `--trace` to recover its expanded messages, input binding, grants, outcomes, every state and command, stop and final state. Keep these test records private. The lab input is identified by digest and rebuilt from source including the indicated [test variations](transfer.mjs). Projects includes the full fixture. Trace hashes use UTF-8 of Node's compact `JSON.stringify` in construction order. They detect differences under that encoding. They supply no authenticity or semantic judgement. `--report` calculates a fresh comparison without replacing the retained file.

## How the reduction works

Read [typed recipes](recipes.ts), [input validators and expansion](language.ts), the [interpreter](calculus.ts) and the [lab](lab.ts) and [Projects](projects.ts) adapters. The proposed [pattern manifest](../../../../../specification/requirements/COMPUTATIONAL_PATTERNS.md), [PoC return rule](../../../../../contracts/POC.md#returning-computational-patterns) and [sidecar comparison](../../../../../examples/sidecar-calculus/README.md) motivate a finite left fold. Each step receives the last accepted state. It returns a state, a batch of zero or more messages and commands, optional evidence and a possible stop. Preserve empty batches and order. An empty fold would preserve state with no commands. The input contract requires a nonempty recipe. Regrouping can only preserve meaning if state, tick, stops and command order travel across the boundary. Reordering two actions can change a reading even when final state agrees.

For example, `compare(id, revision, changes)` expands to **find → ask for Evidence → read → branch → read → Back → read**. Only arguments change. Choice retains every matching occurrence. A singular hit can select directly. Multiple hits require an exact placement or cancellation. Sequence stops on refusal, cancellation, expiry, revocation or unresolved outcome. A missing reading is itself a result. Requiring an unsupported standing stops the sequence. Queueing actions remains a proposal and fails recipe validation. The Harbour waiting scenario describes a simulated handover.

| Boundary and existing pattern | Inputs, results and permitted change | Counterexample to merging the operations |
|---|---|---|
| Spatial placement · map and filter over [atlas sites](../../navigation-calculus-5/geometry.mjs) | Dataset, path and surface give ordered local coordinates and placement IDs. Private Move changes the surface and pick entry in the layout. | Both regional R7 sites refer to one reading. Moving audit leaves terminal in place. A placement count cannot establish a measured total. |
| Navigation · [Update](../../navigation-calculus-5/navigation.mjs), Sequence and Return | Find takes an ID and revision. Follow also checks the outgoing edge and destination. A visit retains path, arrival, selection, question, camera and cases. Back consumes at most one visit. | A genuine edge with a different destination fails. Back in a trial restores its earlier visit. It cannot undo a consequential act. |
| Representation · [View](../../navigation-calculus-5/presentation.mjs) | Drawing, map or list and overlay project a mark or answer. No model change. | Operations can display simulated evidence under a formal Structure question. A mark and a claim can have different standing. |
| Movement · Update with bounded pan and zoom | Finite coordinates and scale update the local camera within the same surface. | Moving to a different scale leaves the knowledge clock still. Crossing regions in a gesture needs extra origin bookkeeping outside this subset. |
| Interaction · Choice and guarded Sequence | Select by reference and optional placement. Cancel or return the hits without dispatch. Apply only a control supported by the active machine. | First match changes when input order reverses. An explicit audit pick still selects audit. Seek cannot silently branch. |
| Observation · [View and domain reads](../../navigation-calculus-5/runtime.mjs) | Question, role, clock, branch and source return value, basis, gap, control values and context. Read changes no state. | A complete inbox can support a hold while the reading is unknown. An incomplete inbox leaves the decision open. |
| Personal workspace · [Update and private persistence](../../navigation-calculus-5/workspace.mjs) | Pin captures inputs for one answer. Visit pin recalls a route with the current trial. Test storage round-trips the HUD separately from navigation. | At 12:05 visiting the pinned location returns unknown while the saved 12:07 pin still resolves to 30 kWh. No grant travels in a pin. |
| Proxy agency · guarded [protocol Update](../../../code/executive/sidecar/protocol.ts) and ordered commands | Explicit fixture consent binds a project visit, selected projection, share ID and one citation index. Only that simulated Show can move the sidecar state. Withdraw ends it. | The same requested citation after withdrawal, another visit or revocation fails. Returning from the citation leaves the project trail alone and cannot rearm Show. |

**Authority and effects.** A separate synthetic grant binds issuer, actor, session, receiver, exact input digest, rights and a half-open interval in expanded step ticks starting at zero. Revocation applies at its tick. Every operation needs view access. Move, Pin and Save also require private access. Private state in memory, a proposed save, its observed receipt and a confirmed record are distinct. Undo of a draft, compensation and submission have no authority here. Seeking changes perspective or playback time. Branch keeps a prior visit. A simulated role, saved state or predicted preference supplies no consent.

The runner is a trusted local observer. A trace includes the starting fixture even on denial. It is unsuitable for returning to an untrusted actor. This is a model of policy checks on supplied facts. There is no login, cross-run lease, real consent service, paired session or protection against a caller inventing a grant. Each run starts independently. A share command and a simulated observation test the reducer only. No command has an external executor. No appointment of an independent examiner or empowered impartial decider, investigation of omitted claimants or remedy deadline is evidenced. Withhold any actual disclosure, preserve recourse and refer these duties to the adopting owner.

**Bounds.** At most 32 terms, 48 expanded steps, 65,536 UTF-8 bytes for recipe, grant and outcome tape together, and 2,000,000 bytes for the initial state plus step records. These bounds cover the trusted finite examples. They exclude the host environment, catalogue construction and repeated fields in pretty output. Pins stop at 20. The lab's own place validator checks every replayed navigation state. A malformed envelope, unsupported version or stale dataset fails before dispatch. A semantic stop keeps the prefix and explains the failure.

## What changes the answer?

| Same expression | First reading | Isolated change | Back |
|---|---|---|---|
| [Multiverse](../../navigation-calculus-5/recovery.mjs) | Local Follow reached transfer@1/place, trail 7 → 8 | With the exact transfer model missing the step refused at recovery@1/match, trail 7 → 7 | Original target and observed standing |
| [Harbour Works](../../navigation-calculus-5/harbour.mjs) | Held at close | Faster gives $6 eligible. Adding four minutes of waiting restores a late arrival in another trial | Original hold |
| [Trading desk](../../navigation-calculus-5/settlement.mjs) | USD 4,250 due 10 March 2026 | A 16:10 cutoff admits the correction and gives USD 4,500 | Original amount and cutoff |

[Transfer checks](transfer.mjs) compare domain calculations, exact states and source readings. They separate Harbour seconds after noon from G7 minutes since midnight. They distinguish pending publication, missing history, no eligible publication by cutoff and wrong units. One synthetic unfamiliar lot returns 17 crates. Reversing events and changing quantity to 17 gives USD 57.80. STDO & Builder, Oil & power, Cloud & compute and Capital to crops exercise shallow inspection and return only. Removing Cloud & compute from a derived atlas and its links leaves six tested routes. The original catalogue still requires its build inputs. This does not demonstrate independent package removal or a new machine implementation.

[Projects checks](project-checks.mjs) follow uses and tested by from [project recovery](../../../../../examples/project-recovery/project.json), inject a non-default camera and focus, and reopen through actual in-memory storage. They compile the Back element from [Toolbar](../../../code/projects/Projects.tsx), invoke its enabled handler and compare the result with [host navigation](../../../code/projects/host.ts) and the expected [visit](../../../code/projects/state.ts). Forced raw Back on empty reports an error. The disabled button emits nothing. No actual DOM focus, key binding, browser persistence or accessibility in use was measured.

For Save the test first observes [storage](../../../code/projects/storage.ts) in memory. A lost readback returns `completion_unknown` despite a write. The host retains the matching request, blocks a repeat and can reconcile from a fresh shelf. A failed write with intact prior bytes returns `not_effected`. A completed save orders focus, save and load across two steps. A substituted command digest cannot confirm a save. [Raw replay](witnesses.mjs) folds expanded messages independently of recipe dispatch and compares each state and ordered command batch. Re-expansion from JSON checks all trace fields, including outcomes. Neither replay path invokes storage. Altering message order or reversing commands breaks comparison.

## Handover

[Assignment, checks and timings](RETURN.md) · [Working design](../../../design/DESIGN.md) · [Open coverage](../../../design/COVERAGE.md)

Keep this as a bounded executable reduction for challenge. No new shared primitive is established. Model/1 and project/1 remain Projects formats. Project/2 histories remain separately sourced catalogue data. The lab's navigation and HUD formats keep their existing boundaries. No App Specification, model integration, successor, product decision or independent review is supplied here.

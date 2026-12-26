# One world, many readers · v3 candidate

## Scope and design

T-028 is a proposed data boundary for a local experiment on the installed STDO 3.3.5 basis.
The World Model Mesh review supplies counterexamples. No successor adoption follows.
The test oracle supplies missing **inputs** during a single capability check. A joint
run starts with real adapters and passes their actual outputs forward. No reference
implementation belongs in the application or in a session's implementation.

- REQ-MODEL-004 and REQ-COMPOSE-002–005 put definitions and typed edges in a standalone publication. An application binds calls, paths, stack and preferences. Owners may upgrade independently by preserving a version or refusing it. Inspect an unbound publication without running it.
- REQ-FLOW-002 and REQ-RUN-001/002 give the owner exclusive control of commands and the ordered branch log. A sealed inbox can prove absence for its scope. A partial import cannot. A later correction preserves the earlier answer. Changing a rule selects a different trial.
- REQ-UX-001 keeps navigation local. A perspective follows a different relationship, a camera changes presentation and evolution reads a different prefix. Multiple readers can inspect the same history at different times without contributing work.

## Tests specified before assembly

1. Start from the old kit. Demand a plan without future observations, distinct trade and mark pins and actual causes on every fact. Force a copied plan, substituted revision, missing cause, impossible ordering, constant reply, crossed trial and unsupported version. Each must fail.
2. Check the six dated G7 rows under both policies. At equal times exchange the seal and receipt, withhold all risk delivery and remove a mapping. Distinguish a required risk input from the controller's actual evidence. At 17:32 a controller cannot diagnose either delay from a receipt alone.
3. Compare zero, one and three successful readers. Lose the last notice, fail a refresh and replace a grant before the delayed reply arrives. Check freshness before recovery, the owner log throughout, and identical permitted bytes with and without a hidden fact.
4. Take STDO obligations, Builder decisions, recovery and Shipment 42 through the same questions. Isolate the provider, add a perspective downstream, substitute a compatible implementation and refuse a display field upstream.
5. Rehearse all prompts and a real offline platform check in a fresh board. Preserve a returned copy across a ticket edit. Stop a join after a material change. With no returned adapters the headless command must fail.

## Public calls

Each named export in `code/simulation/continuous/<session>/index.ts` accepts one JSON
object containing `format: "multiverse.g7-flow/3"` and the fields below. Return a
JSON object with that format and just the named result, synchronously or by promise.
Throw or reject on a wrong format or invalid binding. No input mutation. The exact
nested fields and variants are printable with `node parallel/check.mjs --examples`.
Keep any additional internal evidence in the private return.

| Session | Export | Fields beside format | Result |
|---|---|---|---|
| models | `compile` | publications, application, inputs | plan |
| simulation | `simulate` | plan, commands | history |
| platform | `read` | history, question, request, grant | reply |
| analysis | `diagnose` | answer | diagnosis |
| interaction | `navigate` | visit, command | nextVisit |
| visualisation | `project` | answer, diagnosis, nextVisit | scene |

The read boundary is on the owner's side. Only permitted answers leave it. No
platform grant comes from a view command. No read or analysis can advance the clock.
Use local synthetic grants, offline MCP interchange and the browser fallback. Keep
retention after revocation open under R07.

## Published definitions and bindings

- A publication has a revision-qualified `id`, `owner`, `unit`, `definitions` and `links`. A link has `from`, `type` and `to`. Only `input` adds a unique `role` per operation. Traverse `part` and `realisation` for detail. Follow `producer`, `consumer`, `owner` and `rule` for a different question. A missing or ambiguous target cannot supply an operand.
- Inspect a publication alone with null `application` and `inputs`. Return the supplied publications in the plan. The same mode accepts the pinned Product catalogues in `multiverse.model/1`. An unresolved reference keeps its model, revision and item. A missing realisation leaves its claim open.
- The [application](g7-v3.json) binds the two decision slots to P and R. Its `rule` selects a revision from `rules`. A call identifies one performance of a definition. A reference adds its own ID and parent path to that call. Two references to one call add no extra cost. Two distinct calls do, even with identical arguments. The bounded G7 runner schedules one. Preference changes leave the workload unchanged.
- Add each trial row to the common `inputs`. The row label is for the test driver. Use the run ID plus the rule revision as the trial key. Keep queue restoration in milliseconds separate from the work durations in minutes. The [time rules](TIME.md#version-3) govern the remaining fields. Reverse input declarations without changing the compiled order of trade, mark and P&L.
- Only the plan and history may add an optional `provenance` array of nonempty `source` and `detail` strings. This travels internally to the next capability. Keep plan forecasts, private notes and undeclared fields out of public answers.

## History and decisions

`history` identifies the subject revision, trial and branch, and fixes its clocks, calendar, rule, inputs, commands, costs, queue assumption, roles and covered horizon. Input IDs and event IDs are disjoint within a branch. The owner orders events from one. Resolve each member of `causes` to a pinned input or an earlier event in that branch. No scheduled time alone establishes a fact.

An event has `id`, `kind`, `subject`, `branch`, `order`, `clock`, `actor`, `source`, `at`, `effective`, `causes` and `visible`. The selected rule and source revisions are immutable. A role's knowledge starts at its explicit `known` minute when present, otherwise at the event for a listed role. The record inspector can see the full prefix. A trade valuation can apply to 17:00 yet reach a controller at 17:32. Keep effective, occurrence, recording and receipt distinct.

1. The work facts name the call. Recording, desk visibility and controller receipt are separate events. A receipt carries a role in the computation, P or R. Admission requires the actual receipt and rule.
2. A hard seal records the controller inbox after same-minute receipts. The decision names its evidence, policy and state. Track `required`, `available`, `admitted` and `consumed` per input. A required R can have no actual evidence edge. An admitted P can stay unused. Only actual consumption of both operands permits a ready packet. No real posting occurs.
3. Under waiting, record the initial decision and append readiness only when supported. The hard decision never reopens. To test an amendment append `{"type":"correct","at":1357,"source":"risk@4","target":"desk"}` to the baseline commands. The appended fact retains its target and earlier effective time. It changes the desk record's revision without changing the rule or rewriting a previous event.
4. A causally incomplete import cannot pass as a full branch. Refuse broken references. A valid partial prefix with `complete:false` can report recorded facts but cannot prove absence. Diagnosis stays unresolved without a relevant seal for a hard exclusion.

## Questions, replies and views

`question` pins `subject`, `trial`, `branch`, simulated `role`, `position`, `effective` and `known`. A position includes all events up to and including that minute in source order. For `latest`, the owner resolves the permitted horizon. Knowledge must be within that prefix. A static inspection uses null trial, branch and times. The read side of a static history holds the catalogue alone with subject and allowed roles. Do not manufacture an execution.

The separate `request` carries an ID unique to the pending operation, a caller and a grant ID. The current synthetic `grant` binds the caller, ID, subject, trial, branch and role and must be active. The reply echoes the request beside its answer. Check the entire pending request, question, current authority and confirmed position before applying anything. Recheck on reconnect. Distinct callers can compare canonical answer bytes by sorting object keys recursively and preserving array order.

`answer` returns the question, owner-confirmed position and permitted facts, or the static publications. A participant sees no hidden cause, global order, private work ID or other role's knowledge. An observer allowed P alone sees no consequence of whether R exists. A record reader can inspect the additional actual causes. Only a complete chain supports `durations` in compute, record and deliver order. A lost notice or failed refresh leaves the last explicit confirmation with unknown freshness. A later confirmed wait differs from an unconfirmed display. A pin is a local choice.

`navigate` changes only the selected visit coordinate for its current question. The three sample commands select a camera, change perspective or pin a visit. `project` requires the same question and confirmed answer as the diagnosis. Preserve event order, supported causes, both dates and actual input use. The sample scene is a data check. The full split, follow, back and accessible rendering trials belong to the view sessions.

## Reproduction and scope

From the tenant run `node parallel/check.mjs`, `node --test parallel/*.test.mjs studies/lifecycles/model.test.mjs` and `python3.13 -B parallel/test_sessions.py`. The [guide](README.md#checks-and-return) also covers private copies. The example export contains twelve trial exchanges and fifteen transfer reads. The source of the transfer inputs is [the fixture adapter](v3/transfer.mjs). The [test harness](v3/check.mjs) also probes individual variations and refusals.

A real adapter check adds a seeded change to computation and delivery. The seed is printed for reproduction. It runs each export in a fresh module root and refuses missing exports. Module isolation is a dependency check for trusted local proposals. It confers no security assurance. These synthetic comparisons leave actual worker failures, independent assessment, product integration and player evaluation to their respective tickets.

## Reconciliation checks

Vary the visit command while holding the question and policy fixed. Include a pin and a second camera. Test a participant scene and a full record scene. A rule-keyed pair of canned results cannot establish that navigation responds to a command.

For the bounded trade fixture, resolve the application paths against pinned publications before compiling. Verify the declared inbox audience, role, event kind and required causes on import. A packet must follow actual consumption and a ready decision. A partial explanation cannot cite an absent input. A reader must reject a repeated latest response from another request or facts outside the requested times, even if the response headers are correct. Each fresh question uses a distinct request ID. Only the printed fixtures fix their IDs for reproducible comparison. The owner checks its current position. A returning client rejects a latest position behind its previous confirmation for the same subject, trial, branch and role, including after a failed refresh. This check needs no raw history. An explicit historical pin can still move backwards. A hard seal also forbids importing a later admission from the waiting trial.

# T-034: permitted answer to inspectable scene

Writer visualisation-01, design re-entry under the coordinator's exact direct
local assignment and T-034. Baseline
9bcbc0579c1a6df4e4d5a002d3801530eeedce70e9cab8cbb9fb7a1af9a18204;
root b87ba2489f1564ec991900dd1ecba6979cf6306d. Product
urn:stdo:product-definition:stdo-app-builder, installed v3.3.5 manifest
7cf6d4c240011a70b9f9efe65c291e4d6626bc7517ba757eb436d662463b7ad4 verified.
The claim receipt is custody, not admission. The direct assignment is the
existing scoped operation grant; Jim's quoted overnight instruction is retained
as quoted in the intake, and the coordinator's detailed wording is not attributed
to Jim. No role transition, dispatch, acceptance or shared writes.

## Construction decision

Keep the required `project({format, answer, diagnosis, nextVisit})` result exact:
`{format, scene}` with the contract's fields only. Validate matching question and
confirmation before projection. Timeline and systems retain supplied fact order;
responsibility joins typed owner relations on permitted event ID, groups by owner
name and preserves order within each group. Never sort by event actor. Missing
or ambiguous owners remain unknown. No event outside the answer creates even a
gap marker. No runtime access to fixtures, oracle, peer code, filesystem or host.

Separate exported pure functions provide downstream presentation: responsibility
groups; declarative ordered business lanes; producer/part drill-down; a scene with
geometry and dependency paths; and ordered text. Camera affects coordinates only.
The incoming focus remains the selection; drill-down carries a separate path.
The caller passes local freshness explicitly. Historical pin, confirmed waiting
and unknown latest confirmation are distinct. No wall clock or run commands.

Facts, InputUse, Question, Confirmation and Visit are shared local TypeScript
carriers. A scene is disposable derived state, not a provider extension. No UI,
DOM, Msg reducer, effects, Sub, animations or styles are introduced: T-033 owns
navigation, T-032 permission/read confirmation, and T-036 shell/focus/keyboard.
Pure calls return data or a refusal without changing input. Text is a complete
reading equivalent, including dates, supported dependencies, input use and gaps.
Geometry supplies labelled nodes, ordered IDs and edges for a later UI.

## Trace and invariants

- T-034 and REQ-UX-001/004: same answer, question, focus, identity and evidence in
  every perspective; crossed binding refuses before a visible result.
- REQ-UX-003 and REQ-RUN-001: text works without colour, animation or pointer;
  preserve equal-time source order, local/reader dates and missing calendar.
- REQ-FLOW-002: draw only supplied causal edges and typed relationships; missing
  operands/relationships stay unknown, with no semantic inference from labels.
- T-034 catalogue limit: multiverse.model/1 allows exact pinned item inspection
  and explicit descriptive paths only. Its labels do not grant typed producer,
  owner or part semantics. Missing revisions remain gaps. No catalogue migration.
- Required/available/admitted/consumed are independent supplied flags. Never
  infer consumed from ready/admitted. Display unused inputs explicitly.
- The scene adds no domain cost/work, changes no result and reads no raw history.
  Costs are absent from the permitted v3 answer; do not recover private costs.

## Alternatives and evaluation before implementation

Reject a second simulation or provider camera fields: both change ownership.
Reject grouping by actor label: changing an owner link must move the same event.
Keep scene geometry separate from the exact adapter to avoid breaking consumers.
Business lane declarations are caller presentation inputs (streaming/batch/events),
restricted to permitted event IDs; sealing is shown only by an actual seal fact.
Missing mapping gives null dates plus an explicit textual gap, never a guessed
UTC origin. Existing G7 calendar is the declared minute mapping of CONTRACT/TIME.

Tests before implementation: independently authored small event sets with equal
minutes, owners different from actor labels, changed/removed/ambiguous links,
restricted-event relations, unused input, producer and nested parts, cycle/missing
path, static catalogue labels, missing calendar, confirmed wait versus stale latest,
wrong format/crossed question, immutable input, and camera equivalence. Run red
before implementation; then guide reference checks, all kit tests, tsc --noEmit,
private tests and isolated adapter seeds 4242, 815, 999983. Add poisoned adapters
as negative controls if supported by the existing harness, without shared edits.

This is Writer design/self-verification for a local proposal. Independent design
and implementation QA, T-035 integration, T-036 actual player/unaided trial, visual
legibility, focus and WCAG observations remain pending. No page in the governing
Product is renamed or edited, so its shared name registry is outside this grant.

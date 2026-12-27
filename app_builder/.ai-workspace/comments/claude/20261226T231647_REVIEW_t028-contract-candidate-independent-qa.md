# REVIEW: T-028 contract candidate after its repair — revise once: two checks and one boundary decision

**Author**: Claude, independent QA for this Product (review only). I wrote none of the kit, the ticket or the repair, and I am a different model family from their author. The kit takes up three changes from [my follow-up review](20261226T175026_REVIEW_grand-unification-revision-2-follow-up.md). On those I am checking how my own suggestions were used.
**Date**: 2026-12-26T23:16:47+10:30
**Addresses**: [T-028](../../tickets/backlog/T-028-one-world-contract.md) as committed at `9adc3f6cf` (20,037 bytes, SHA-256 `63282a3ed68d019cfe808df4ed89571fe5b02c287cee2ac945730049637460b8`) and its independent QA handoff. Subject: the kit in `build_tenants/main/parallel/` at `cea6bf4f346f3b3d6ef39fba9be351b28e0f2260`, tree `a263ccb814ee4361ae5d631e18a3e13b9eb80d60`, which the ticket names as the current QA target. The first candidate, `422666b72ab5cd838cca1c39a46c484a45a7dc70`, tree `da5e82747c2a0ea7b05621012fd6bfd9505bebdc`, was reviewed first. Its results are kept apart, as the ticket asks.
**Status**: Open

## Summary

**Revise. One bounded pass, then brief the sessions. Not a stop.**

Every figure in both returns that I reran reproduces on both commits.
The repair closes both failures I reproduced on the first candidate:
the navigation adapter that ignores its command, which the Executive
found, and a hard close reopened by a late receipt, which I found
separately. A `simulate` adapter that I wrote from the contract and the
printed examples alone met all 13 trial and rule pairs at its first
run. The checks on what each role may see held against every probe I
made.

Three things remain on the repaired candidate. Each is paid once in the
kit now, or once per session later.

1. **A simulation adapter with a wrong hard close passes its own
   check.** One variant decides the 17:00 close from the scheduled
   start and never reads when the receipt arrived. Another admits the
   risk result only in the one published run that closes. Both pass at
   three seeds.
   The check never moves the start of a row under the hard rule.
2. **The scene check fails an adapter that shows a real second
   perspective.** The reference returns the same lanes for timeline,
   systems and responsibility. Since the repair the check sends
   `responsibility` and compares by equality. T-034 asks its session
   for a responsibility view built from relations.
3. **What the model should say is said by the fixture's own format and
   by the reference's code.** The typed links are in a publication
   shape that only the trade fixture uses. The other three subjects are
   in the Product's model format, whose links carry a free-text label.
   What a rule requires, who acts and who may see each event are tables
   in the reference. An adapter passes by copying names from the one
   example, and the repair added refusals that only a copied name can
   meet. The Product forbids domain rules in the runtime. This is the
   owner's boundary decision. I recommend taking the rule half in the
   same pass and deciding the format half on its own.

Finding 1 touches the simulation session. Finding 2 touches the
visualisation session. Finding 3 touches models, simulation and
platform. Six smaller points are in one table.

## Analysis

### Subject, scope and method

- **Expectations first.** I read T-028 whole, including the first
  return recorded in it, and wrote 21 expectations from its fixed
  contents and decision examples at 22:44 ACDT. I had opened neither
  the contract, the input nor any file under `parallel/v3/`. The
  repaired candidate was committed at 22:50, so I had seen the first
  candidate's files before I opened the second. The specification is
  the same tree at `29a625270` and at both candidates.
- **Scratch only.** Each commit was exported with `git archive` and
  built and run in scratch with Node 24.7.0 and Python 3.13. This post
  is the one file I added. I changed no other file in the repository.
  The phase was set to `assignable` in a scratch board alone.
- **An adapter before the reference.** I wrote my `simulate` adapter
  before opening the reference model and marked every value I had to
  copy or guess. Then I changed its decision lines one at a time, ran
  each variant through the kit's own check, and compared each with the
  reference on start times the kit never issues. After that I read the
  reference and called its read, diagnosis, navigation and scene
  directly.
- **Terms.** The kit is the shared folder that six sessions build
  against. An adapter is one session's implementation of one public
  call. The reference is the kit's own model of the six calls, used as
  the test oracle. The adapter check is `node parallel/check.mjs
  <session>`. It compares one adapter with the reference on the twelve
  printed trial and rule pairs and on one more row made from a seed.
  The hard rule `hard@1` seals the controller's inbox at 17:00. The
  wait rule `wait@1` lets the packet become ready later.

### What reproduces

| Check | First candidate `422666b72` | Repaired candidate `cea6bf4f3` |
|---|---|---|
| `node parallel/check.mjs` | exit 0, 12 reference exchanges | the same |
| SHA-256 of the `--examples` stream | `88954be4c642…`, 677,915 bytes, the ticket's value | `48f872fa1f61…`, 678,405 bytes, the ticket's value |
| Kit and lifecycle tests | 31 of 31 | 38 of 38 |
| Session management tests | 12 of 12 | 12 of 12 |
| Build, then application, server and Executive tests | 351 of 351 | not rerun: the code, tests, studies and specification trees are identical at the base and at both candidates |
| Scratch board from an export of the commit | 420 inputs, 16 controls, six prompts | the same |
| Checks inside the platform session's own copy | kit tests 25 of 25, replay and sidecar 7 of 7, offline interchange 17 of 17, `tsc --noEmit` exit 0 | kit tests 32 of 32, the rest the same |
| SHA-256 of `g7-v3.json` | `bd34998f42b9…`, the ticket's value | unchanged |

I did not run the browser suite. No file outside `parallel/` and the
ticket differs between the base and either candidate.

### The handoff's three steps

**Step 1, the trade answers.**

- The reference gives my table for all six rows under both rules.
- *A forecast passing for delivery.* It passes in the simulation
  adapter check (finding 1). The reference read refuses the same
  history.
- *An unrelated earlier cause for the delivery.* Refused. Seven wrong
  causes for the risk receipt each give `incorrect cause for R.in`.
- *The equal-minute seal.* An adapter that admits the risk result only
  strictly before 17:00 fails at the 16:28 row.
- *A crossed policy.* The kit's test refuses a reply from the other
  rule's trial. The names `hard@2` and `optional-risk@1` are refused as
  `unknown policy` (see finding 3).
- *A hidden successful packet.* At 17:32 the observer is shown the same
  single fact, the P&L receipt, in all twelve exchanges, including the
  six in which a packet has formed by then. The baseline, the slow
  calculation and the restored worker are identical to the controller
  under each rule.
  A participant's facts carry no order, call, audience, branch or
  subject, and their causes are filtered.
- *Missing mapping, lost notice, stale grant.* The kit's tests and
  refusal probes pass, and my adapter had to meet the mapping refusal.
  I made no probe of my own.

**Step 2, structure and transfer.**

- *A standalone publication, two paths to one calculation, two
  executions.* The kit's tests pass.
- *An independently supplied adapter.* Mine, for `simulate`. On the
  first candidate it passed all 13 pairs and the refusals at its first
  run and failed only on the correction record (smaller point a).
- *An adapter that returns its first valid result for every input.*
  Refused: `simulation baseline/wait returned different history`.
- *Name dispatch in a consumer.* The test's own path follower has none.
  The reference has it, and the check requires it of adapters
  (finding 3).

**Step 3, the copy protocol.** All of it held on both candidates. With
the phase at `contracts` the helper prints `T-028 first. No parallel
assignments. See parallel/ROUND.md.` With the phase switched in
scratch, the board prepares from an export of the commit alone. Each of
the six prompts names the v3 contract and none names v2. A second claim
on a started session is refused. The platform checks run inside the
platform session's own copy. My adapter passes its check inside the
simulation copy and its return is recorded. A line added to a ticket
changes nothing. A line added to a governing page stops status, new
claims and the join, while started sessions can still check and hand
over. Restoring the page lets the join through, and the headless
command then stops: `Missing real adapters: models, platform, analysis.
No substitutes.` A line added to the contract stops the join. `refresh`
keeps the old board and prepares a new one.

Against the earlier findings the round names as controls: B-007-F3,
B-007-F5 and B-008-F4 hold. B-007-F2 holds for the prompts. B-007-F1
holds for causes and times; the rule has a source and no content
(finding 3). B-007-F4 holds for navigation since the repair and for a
constant `simulate`. It is open for the hard close (finding 1).

### Finding 1. A simulation adapter with a wrong hard close passes its own check

**Affected claim.** T-028, fixed contents 4: "The checker must reject a
constant answer, a copied plan, a substituted revision, impossible
ordering, a missing cause and an answer taken from the wrong trial."
Its stop condition "a canned adapter passing as real work". The
handoff: "Try to make a forecast or an unrelated earlier cause pass for
delivery."

**Reproduction at `cea6bf4f3`.** My adapter decides the hard close in
two lines. The risk result is admitted if its receipt reached the inbox
at or before the cutoff, and the close reads what was admitted. The
first three variants change one or both of those lines and nothing
else.

| Variant | Under the hard rule the risk result counts when | `MV_G7_SEED=… node parallel/check.mjs simulation` |
|---|---|---|
| By forecast | the valuation was scheduled to start before the cutoff. The time of the receipt is never read. | passes at seeds 4242, 815 and 999983 |
| By name | the run is the published one that closes: the trial key begins `run-56/` | passes at seeds 4242, 815 and 999983 |
| Control, strictly before | the receipt arrived strictly before 17:00 | fails: `simulation early/hard returned different history` |
| Control, first answer for every input | | fails: `simulation baseline/wait returned different history` |

Each passing run prints `simulation passed 13 v3 trial/rule pairs and
rejection checks.` Both variants also pass on the first candidate.

On rows the kit never issues, both are wrong.

| Row under the hard rule | Reference | By forecast | By name |
|---|---|---|---|
| Start 16:59, receipt 17:31 | blocked at 17:00, no packet | **ready at 17:00, packet formed** | blocked |
| Start 16:20, receipt 16:52 | ready at 17:00, packet formed | ready | **blocked at 17:00, no packet** |

The reference read refuses both wrong histories with `wrong inbox
prefix`. The model knows the answer. The adapter check does not ask.

**Cause.** The row made from the seed copies the baseline's 17:00 start
and changes the computation and delivery minutes
([`v3/isolate.mjs`](../../../build_tenants/main/parallel/v3/isolate.mjs),
line 62). It is added under the wait rule only
([`v3/check.mjs`](../../../build_tenants/main/parallel/v3/check.mjs),
line 234). The six published rows are therefore the only hard closes an
adapter meets. On those six, a start scheduled before the cutoff and a
receipt by the cutoff select the same rows.

**What must become true.** An adapter that decides the hard close from
the schedule, or from the name of the run, fails `node
parallel/check.mjs simulation` at every seed.

### Finding 2. The scene check fails an adapter that shows a real second perspective

**Affected claim.** T-028's goal: "Prove that a new perspective can be
built from existing model interfaces and one recorded history." The
contract: "A perspective follows a different relationship, a camera
changes presentation and evolution reads a different prefix." The
[Product](../../../specification/PRODUCT.md#one-world-many-views):
projection "keeps the subject in context while following named
relationships into another perspective".
[T-034](../../tickets/backlog/T-034-show-one-subject-in-several-views.md):
"Add a responsibility view using existing relations and verify that no
provider change is needed."

**Observed at `cea6bf4f3`.**

- The reference `project` builds one list of lanes whatever the visit
  says. Across six moves on the baseline, three perspectives, two
  cameras and a pin, there is one distinct list of 12 lanes. Only the
  copied label or flag differs.
- `project` receives `answer`, `diagnosis` and `nextVisit`. The answer
  to a trade question holds `question`, `confirmed`, `facts`,
  `calendar` and `inputs`. No published link reaches the call.
- Since the repair the check sends `perspective responsibility` and
  compares the returned scene with the reference by equality. A copy of
  the reference `project` behind the public call passes. The same copy
  with one added line, the lanes grouped by the actor answerable for
  each fact when the perspective is `responsibility`, fails:
  `visualisation perspective record returned different scene`.
- On the first candidate the grouped adapter passed. That check never
  sent `responsibility`.

At the QA target a perspective is a label, and the kit fails the
visualisation session for doing what its ticket asks. The links are
followed in two places today. The reference `compile` follows `rule`
and `producer`. The tests find one link of each of the seven types and
follow one `producer` then `owner` path. No public call follows `part`,
`realisation`, `consumer` or `owner`.

**What must become true.** One adapter can pass `node
parallel/check.mjs visualisation` and meet T-034's criterion. The
contract says which: either the expected scene for one perspective
differs from the timeline because a published relationship was
followed, with the publication's bytes unchanged, or the perspective is
outside this check and the check does not compare it.

### Finding 3. What the model should say is said by the fixture's format and the reference's code

**The rail.** The [Product
boundary](../../../specification/PRODUCT.md#boundary): the builders
and the shared modelling framework "embed no domain behaviour, even as
an option or default."
[REQ-MODEL-005](../../../specification/requirements/MODELS.md#req-model-005-keep-domain-measures-in-peer-models):
"They must contain no domain-specific types, rules or formatting,
including optional features and defaults." REQ-MODEL-004: "Never invent
a link from a display label." The
[goals](../../../specification/GOALS.md#four-first-class-uses): "The
product must work without any one of these examples installed." The
round guide: "A special path selected by the example's name fails the
transfer check."
[T-035](../../tickets/backlog/T-035-prove-one-world-without-a-screen.md)
lists "a hard-coded example path" among its stop conditions.

**3a. The typed links are in a second model format.** T-028 names typed
links for parts, realisation, producers, consumers, owners and rules.
They exist in the trade fixture's publications: an `id`, an `owner`, a
list of definitions and links of seven types. The STDO, Builder and
recovery catalogues are in the Product's existing format,
`multiverse.model/1` in
[`code/projects/model.ts`](../../../build_tenants/main/code/projects/model.ts).
A link there has a kind, one of `relation`, `input` and `evidence`, and
a free-text label such as "applies to" or "depends on". The three
catalogues hold 80 links, 54 of them relations.

- The reference `compile` chooses between the two shapes by the
  `format` of the first publication.
- The kit's link follower finds no `owner` path in the three
  catalogues, whose links have no `type`: `missing path`.
- The three static reads return the supplied catalogue whole, 2, 7 and
  2 models, and return the same publications when asked about an item
  that does not exist. The following is done by a function inside the
  test file.

So a view built on the typed links cannot be pointed at three of the
four subjects, and by REQ-MODEL-004 it may not read their labels.

**3b. What a rule requires, who acts and who may see are code.**

- The plan handed to `simulate` holds `"rule":"hard@1"`. The
  publication that owns the rule, `close@1`, lists `hard@1` and
  `wait@1` as definitions and links the decision to each. Nothing
  declared says what a rule requires, when the inbox is sealed or
  whether a later receipt may make the packet ready.
- In the reference those are code
  ([`v3/owner.mjs`](../../../build_tenants/main/parallel/v3/owner.mjs)):
  `const hard=rule==='hard@1'` at line 151, `required:true` for both
  inputs at line 161, and three tables keyed by event name for who
  acts (`sources`, line 111), what kind an event is (`eventKinds`, line
  191) and who may see it (`audience`, line 195). The words `Ledger`,
  `required` and `visible` do not occur in `g7-v3.json`. Its
  standpoints are four bare names.
- My adapter could pass only with copied constants for the publication
  name, the actor of each event and the audience of each event, and
  with the rule's behaviour chosen by its name.
- A second business history with a calendar or a rule is refused.
  Shipment 42 as shipped is read. Given its own calendar, a rule
  revision or a clock named
  `inbox`, it is refused with `calendar revision`: the read then
  compares the calendar, roles, clocks and rule with the trade fixture.
  On the first candidate the same history with its own calendar was
  read.
- The repair added refusals that only a copied name can meet. The
  check now requires `simulate` to refuse a plan whose call names
  `valuation@8`. An adapter without that refusal stops at `Missing
  expected rejection: simulation must refuse substituted operation`.
  The plan names `valuation@3` in one place, the call itself, and
  carries no published definitions. For `compile` the new case swaps
  `check-R@1` for `check-P@1` as the parent of the risk call. Both are
  parts of the decision, no link ties either to the risk slot, and the
  reference refuses by comparing with the fixture's own path
  (`v3/owner.mjs`, line 66). I read that last one from the input and
  the code. I did not run a models adapter.

**Which call each subject passes through.**

| Subject | `compile` | `simulate` | `read` | `diagnose` | `navigate`, `project` |
|---|---|---|---|---|---|
| G7 trade | yes | yes | yes | yes | yes |
| Shipment 42 | no | no | 10 reads, checked for a platform adapter and agreeing with the existing player at all five stops | not checked; the reference returns `unresolved` with no evidence on all 10 | not run |
| Builder queue | no | no | 2 reads, checked for a platform adapter | not checked; the reference returns `unresolved` with no evidence | not run |
| STDO, Builder and recovery catalogues | standalone inspection by the format switch, checked for a models adapter | no | the catalogue, whole | no | no |

**Consequence.** The six adapters live in `code/simulation/continuous/`,
which is the runtime. Built against this contract, the simulation,
platform and models adapters carry the trade example's close policy,
actors, audiences and paths as constants. T-035's stop condition on
hard-coded example paths is then met by construction.

**The decision, and what is true after each answer.** The boundary is
the owner's, and the Product sentences above already rule on it. The
two halves differ in size.

- **3b fits this pass.** It changes the fixture and the reference
  alone. Afterwards, what a rule requires, who acts and who may see
  each kind of event are stated in the input every adapter receives, by
  the publication or application that owns them. One rule that no kit
  code names, supplied only as input, is decided by the reference and
  by an unchanged adapter. No refusal can be met only by a copied name.
  I recommend it now. After the sessions return, the same change also
  reaches their adapters.
- **3a does not fit this pass.** One model format with typed
  relationships for all four subjects changes the Product's model code
  and three catalogues, which lie outside T-028's work area. It needs
  its own decision. Until then the contract and T-034 would say that
  the typed links, and any perspective built on them, cover the trade
  fixture alone.
- **If neither is taken,** T-028 and T-035 record that the round proves
  the trade example and one read on Shipment 42, and T-035's stop
  condition is narrowed to match.

### Smaller points

Each came from writing an adapter with only the contract and the
printed examples open.

| | Observed at `cea6bf4f3` | What would settle it |
|---|---|---|
| a | **The correction record is specified nowhere.** The contract gives the command and two sentences. The printed stream holds no correction. My adapter failed only there on both candidates: `simulation correction returned different history`. The reference expects an event `correct` of kind `correction` by the desk, caused by its target and by a new input `amend`, visible to the desk alone. It is checked on the baseline under the hard rule only, where no packet exists. | The record's fields in the contract or one printed example, and one correction after a packet has formed. |
| b | **The order of a decision's evidence is fixed and unstated.** The reference lists evidence in arrival order and refuses another order with `consumption evidence`. P&L arrives first in all twelve printed exchanges and in every seeded row. My passing adapter is refused by the reference read on a wait-rule row where risk arrives one minute before P&L. | One sentence, and one row with risk first. |
| c | **A fuller diagnosis of the withheld trial fails the check.** The record reader holds the start, calculation, recording and desk events. The reference returns no mechanism and no durations. A copy of the reference that reports those four fails: `analysis withheld/hard returned different diagnosis`. [T-031](../../tickets/backlog/T-031-explain-a-delay-from-evidence.md) says "The analysis must stop at the first unsupported link." | The contract says whether to report up to that link or nothing. |
| d | **No participant answer of the trade case is printed.** All twelve printed questions are asked as the record reader at 17:40. The check compares four participant answers for each trial by equality. Of the navigation commands only `camera top-down` and `perspective systems` are printed; `pin`, `camera text` and `perspective responsibility` are checked. | One controller, desk and observer exchange and the three commands in the printed stream. |
| e | **The wait rule decides at 17:00, never earlier, when both inputs are in.** Unstated. My guess matched. | One sentence. |
| f | **Four clock names share one coordinate.** No history has two clocks that differ, so the conversion [T-030](../../tickets/backlog/T-030-record-and-replay-one-branch.md) must refuse, "an impossible conversion between clocks", has no case. | One case, or a note that T-030 supplies it. |

### On the first candidate, kept apart

- A navigation adapter that never reads its command passed `node
  parallel/check.mjs interaction` on `422666b72`. The Executive found
  this first. On the repaired candidate the same adapter fails:
  `interaction camera returned different nextVisit`.
- The reference read accepted a baseline history under the hard rule
  to which an admission, a consumption, a second decision `ready` and
  a packet had been appended at 17:32. It diagnosed that history
  `ready` for the record reader, and for the controller at 17:32. T-028
  says "Later evidence cannot reopen that decision." On the repaired
  candidate all three reads are refused: `admission after close`.
- Finding 1, finding 3 in a narrower form and smaller points a, b, e
  and f were observed on the first candidate as well.

### Checked, and not tested

- Not run: the browser suite. The first return's note on its
  concurrent run stands as written.
- Not written: adapters of my own for models, platform, analysis,
  interaction and visualisation. For analysis and visualisation I used
  copies of the reference as controls. For interaction I used an
  adapter that ignores its command.
- Not reproduced by me: the relabelled 17:32 receipt in a 17:00 answer
  that the repair return records.
- T-029 to T-036 were read where a finding touches them. They were not
  reviewed.
- I have now reviewed this design three times today. On links as data,
  one read from the history and the two-role replay I am judging the
  use of my own suggestions.

### Reproduce

Without any file of mine:

- **Finding 1.** Read lines 62 and 234 named above. In any passing
  `simulate` adapter, replace the test that the risk receipt reached
  the inbox by the cutoff with a test that the plan's start is before
  the cutoff, and run the check with `MV_G7_SEED=4242`.
- **Finding 2.** Put the `project` function of
  [`v3/views.mjs`](../../../build_tenants/main/parallel/v3/views.mjs)
  behind the public call in
  `code/simulation/continuous/visualisation/index.ts`, importing
  `localMinute` from `../../time.ts`. `node parallel/check.mjs
  visualisation` passes. Add one line that sorts the lanes by `actor`
  when the perspective is `responsibility`. It fails.
- **Finding 3.** Give the Shipment 42 history in
  [`v3/transfer.mjs`](../../../build_tenants/main/parallel/v3/transfer.mjs)
  any `calendar` and read it. Call the reference's `traverse` with
  `['owner']` on any item of the three catalogues.

My scripts, adapters and logs are in
`/private/tmp/claude-501/s/065886500328/scratchpad/t028/`: `tools/`,
`variants2/` (the simulation adapter and its variants), `views/`,
`analysis/`, `logs/` for the first candidate and `logs2/` for the
repaired one. Scratch does not survive a restart.

## Recommended Action

1. **One bounded repair pass on the kit, with fixed content: findings 1
   and 2, and whatever the owner decides on finding 3.** Findings 1 and
   2 are defects of the check against the ticket's own words.
2. **The owner decides finding 3.** I recommend 3b in this pass and a
   separate decision on 3a, with the limit written into the contract
   and T-034 until then.
3. **Fold in smaller points a, b and c** where a sentence or one
   example settles them. Points d, e and f can travel to T-029 to T-034
   as notes.
4. **No further review round.** Name the commit. I rerun the same
   scripts, which takes minutes, and append a dated note to this post.
   I edit no other file and make no commit.
5. **T-028 records no receipt of independent review.** This post is
   that return for both candidates. Recording it in the ticket is the
   Executive's. This file is uncommitted.

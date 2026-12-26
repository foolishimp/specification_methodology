# T-033 local visit model

Writer interaction-01; design_reframe enters REQ-UX-001, with UX-002–004,
REQ-RUN-001/002 and T-033 as closure obligations. This is a local proposal,
not adoption of a Product design. The coordinator's exact direct Writer grant
admits design, tests, implementation and local return under the existing holds.
No additional approval or dispatch is part of this work.

## Ownership and structure

```
Layout(session, immutable shared origin, active pane, paused)
  1 -> many Pane(id, link group, subject mode, time mode, detached)
              -> Place(question, selection, incoming path, focus,
                       camera, perspective, viewport, panels, scroll, kept)
              -> Back stack of Places
              -> optional Pending(request, grant, epoch, generation, question)
              -> optional permitted Answer and confirmation high-water marks
```

The framework is domain neutral. Callers supply exact revision IDs, ordered
relationships and time coordinates; no model traversal is inferred from labels.
The incoming edge identifies the chosen use of a shared calculation. Source
contracts still own whether an edge is permitted and meaningful. This reducer
validates the explicit edge continuity, not publication authenticity.

State = Layout; Msg = VisitAction plus read lifecycle calls; Update =
updateVisits; Cmd = an always-empty tuple. No Sub, timer, DOM or effect membrane
is needed for this pure projection-only module. The host supplies all IDs,
questions, grants and responses. It owns read transport and actual focus.
View = describeVisits, an ordered text/control model; rendering, contrast and
physical focus are T-036 integration/independent evaluation obligations.

## Decisions and alternatives

Keep the required navigate JSON adapter small: camera, perspective and pin
operate on an exactly matching question and preserve unrelated visit fields.
The player model is exported alongside it rather than expanding that frozen
adapter protocol. There is no import from the shell, checker or peers.

Subject linkage carries subject/trial/branch/role atomically; time linkage
carries position/effective/known atomically. Split starts both linked but copies
no pending read, grant or answer. Only linked sources propagate to linked
recipients in the same group. Pinned and local coordinates ignore propagation;
explicit moves are allowed to move their own pin. Camera, selection, path,
focus and viewport never propagate. Invalid combined coordinates refuse the
whole transition. Follow-to-peer explicitly copies one coordinate. Back is
strictly local and restores the complete Place, not authority or cached answers.

Every place transition invalidates pending replies, including perspective,
camera, focus and Back (ABA protection). Correlate request, session, pane,
generation, question and current active grant before applying any answer.
Refused/expired/crossed replies return the identical State with no visible
mutation. A successful reply changes only answer/freshness, never focus.
Keep the last confirmation after a failed refresh and mark freshness unknown.
For latest, reject regressions against earlier confirmation for the same read
identity; explicit historical pins may move backwards. Navigation clears the
old display answer to avoid showing a previous projection under new labels.

Persist only declarative places, modes, topology and Back trails. Restore
requires the same supplied project/revision/origin and a different caller-
supplied session identity, validates every place, restores paused, and restores
no requests, answers, grant or temporary share. Detached panes become local,
retain their place, and can explicitly rejoin a coordinate. No window opens.

## Lifecycle and recovery

| Entity | Create/read | Transition | Exit/recovery |
|---|---|---|---|
| Layout | createLayout / describeVisits | updateVisits | saveLayout / restoreLayout; caller discards |
| Pane | split / ordered descriptors | local navigation, modes, detach, activate | close except last; Back or overview supplied by caller |
| Place/path | createPlace / descriptors | follow explicit edge, select, seek, camera, viewport | Back restores opener and exact path |
| Pending | beginRead | acceptReply with current grant | failRead, navigation invalidation, revokeReads; retry uses new request ID |
| Answer | acceptReply / descriptors | new confirmed answer | clear on navigation/revoke/restore; failed refresh retains last confirmation |
| Shared origin | constructor input / read | none | preserved for layout lifetime; mismatched restore refuses |

No semantic edit, run, fork, share creation, file write or transport command
exists in the action algebra. Unsupported actions refuse without mutation.
A missing relationship is a refusal with Back still available. Back at the
start and closing the last pane are explicit no-ops. Keyboard and pointer
activate the same semantic messages; the modality is discarded.

## Tests specified before implementation

Independent tests will assert adapter behavior and invalid bindings, split
and independent pins, 17:00/17:32 and exact keyboard Back, two paths to the same
calculation, refinement through declared layers, local camera/focus, detached
visits, restored paused/no authority, stale trial/grant/request/projection/ABA
replies, refresh failure and latest regression, pure input preservation and
empty command sequences. Run them red before adding implementation; then run
reference and parallel tests, no-emit TypeScript, public seeds 4242/815/999983
and helper check. Mutant negative controls will challenge the meaningful
invariants. Independent QA and the unaided DOM player trial remain pending.

## Local evaluation refinement

The pre-handoff replay exposed an extra-stop problem: camera and viewport
changes inside an inspection were adding Back entries. The corrected model
records these presentation changes without a Back push. Focus and the typed
presentation patch (panels, scroll, kept items, layer) do likewise. Navigation
(follow, select, perspective, subject/time movement) owns Back stops. Thus one
Back after inspecting and zooming still restores the initiating place. Two
new tests were recorded failing before this correction. Local runtime checks
support this proposal; they do not supply independent design evaluation.

```
User/control -> intentFromControl -> updateVisits -> new local State, Cmd=[]
Host read intent -> beginRead -> Pending token (no transport)
Host permitted reply + current grant -> acceptReply
  exact token/question/grant/position -> confirmed answer, navigation untouched
  expired/crossed token -> identical State
Host failure -> failRead -> last answer retained, freshness unknown
Save -> reference-only SavedLayout -> fresh session restore -> paused, ungranted
```

The subject coordinate means the read binding (subject/revision, trial,
branch, standpoint). Selection is a fact/node within that read; its path stays
local. A renderer must not infer an inter-model edge or a subject binding from
an event label. For linked selection as an additional player affordance,
T-036 must choose its explicit semantic action and preserve the local path.

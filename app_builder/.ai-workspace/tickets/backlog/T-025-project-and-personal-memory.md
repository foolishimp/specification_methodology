# T-025 Keep project and personal memory separate

| Field | Value |
|---|---|
| id | T-025 |
| title | Keep project and personal memory separate |
| type | feature |
| ticket_category | ordinary |
| status | backlog |
| priority | P0 · Project persistence and recovery hardening |
| goal | Two people can pick up their own investigations in the same project and choose what to share. |
| change_intent | Give every remembered value an owner, lifetime, recovery path and way to forget or retire it. |
| change_class | `product_reprice` |
| re_entry_point | [Multiverse projects](../../../specification/PRODUCT.md#multiverse-projects) |
| affected_boundary | [Stream A](../../../specification/WORKSTREAMS.md#p0-project-persistence-and-recovery) · REQ-BUILD-003 and REQ-UX-001 to 004 in both workspaces and the sidecar |
| source_ticket | [T-001](T-001-build-the-phase-1-multiverse-prototype.md#resume-multiverse) · [T-024](T-024-multiverse-sidecar.md#project-opening-and-return) |
| intake_source | Jim identified “1. project level 2. local user” and agreed to add ownership, persistence, recovery and forgetting to P0. |
| build_tenant | `urn:stdo-app-builder:build-tenant:main` |
| triaged_at | 2026-12-23T15:13:22+11:00 |
| created_at | 2026-12-23T15:13:22+11:00 |
| updated_at | 2026-12-23T16:38:00+11:00 |

## Whose place do I recover?

**target_truth.** Apply the [memory scopes](../../../specification/requirements/DELIVERY.md#who-remembers-what) to **Save project**, **Resume** and **Share view**. My last folder is local to me. My last visit is local to me in this project. A view I deliberately share can travel with the project. A session ends without leaving a permission to move my canvas.

**superseded_truth.** A single saved cursor cannot stand for every reader's last visit. Preserve earlier files and their saved views. The [current sidecar shortcut](../../../build_tenants/main/code/executive/README.md#switch-or-reopen-a-project) lasts only in its tab. A folder offered by a browser proves neither persistent user identity nor recovery after restart.

## First delivery check

1. Open the [same project](../../../examples/self-evolution/challenge-project.json) under two isolated local profiles. Take the two routes to **Ledger proposal**. Restart both clients. Each person must resume at their own zoom, incoming link and Back destination.
2. Share one reviewed view. Open it in the other profile and return to that person's private place. Compare the project export and the assistant disclosure separately. Repeat with oil and power.
3. Forget one person's view, remove a recent file and reset a preference separately. Try a same-name project, a moved file, lost access, an unavailable revision and damaged local state. Verify that the previous confirmed work and the other profile survive.

**evaluation_criteria.** Walk the [two-profile cases](../../../contracts/ux/REVIEW.md#two-people-one-project) by keyboard and pointer. Check the displayed owner, actual saved values, scope of removal and outcome of failed storage. A new session needs new pairing and sharing.

**proof_surface.** Capture the initial files, profile boundaries, before and after records, displayed views, Back results, exported fields and ordered effects. Include a fresh profile and the [existing write recovery finding](T-001-build-the-phase-1-multiverse-prototype.md#bug-items) B-005-F1. That finding retains its own owner and disposition.

**non_closure_conditions.** A private value crossing profiles, disclosure by ordinary Save, loss of good records, a silently substituted revision, a replayed command or an unverified claim of saving or forgetting leaves the affected case open.

**closure_law.** Return the working candidate and evidence for independent evaluation and Jim’s decision. The accepted first round and its six Phase 1 checks retain their scope.

## Work record

### First private return from Trace

**23 December · [MV-024-W continuation](T-024-multiverse-sidecar.md#host-independent-interchange-and-recovery).** Walk both routes to Ledger proposal, then Agree a credit and Ledger proposal in oil and power. Remember each inspection in a separate browser profile. End the client and service. Verify the same file again, Resume explicitly and go Back. Check the actual incoming link and camera, an empty conversation share and refusal of the old receipt. Try another file with the same name and use a second tab to challenge Forget. Keep the [remaining two-person checks](../../../contracts/ux/REVIEW.md#two-people-one-project) open.

**Local candidate.** Follow [Resume a private Trace](../../../build_tenants/main/code/executive/README.md#resume-a-private-trace). One isolated browser profile on a dedicated loopback origin remembers one place per verified application project. The project ID selects it. Exact file bytes, review, step and replay validate it. Identical copies share the same slot. A different file with the same ID cannot silently take it. The default temporary address, file and panel retain places only for the life of the page. No account assumption, migration or durable grant.

**Evidence.** Use the [T-024 kit and test results](T-024-multiverse-sidecar.md#host-independent-interchange-and-recovery). Compare `evidence/{chromium,webkit}/recovery/{ledger,oil}-{one,two}.json` beside that kit. Each file retains the project and place digests, visible positions, actual disclosure, old-request outcome, Back destination and ordered operations. The Chromium folder also shows the four narrow-screen states.

**Observed.** The [restart journeys](../../../build_tenants/main/tests/sidecar-recovery.mjs) used two private profiles and a clean third profile with the unchanged challenge project. The first returned to Ledger proposal via Follow the layers at 120% with Sources. The second returned via Go straight there at 80% with Path. Back reached those two origins. In oil and power the two selections were Agree a credit and Ledger proposal. Both went Back to Review adjustments. Focus, scroll, pan, kept count and review ID matched before and after. Fresh logs contained only the opening events. Old requests failed. Only a fresh share disclosed a point. Opening an earlier revision preserved feedback in the review behind it.

**Recovery.** A changed file was refused, a moved copy resumed and a different project with the same name started clean. Cancellation retained the place. A stale tab could not recreate it. Removing a shortcut retained the place. The [storage checks](../../../build_tenants/main/tests/sidecar-memory.test.ts) require readback on denied and uncertain writes. A deliberately damaged place remained available for confirmed removal and the next save worked. This leaves B-005-F1 with its original owner.

**Rechecks.** The original page offered manual text only. The first denial test retried an unchanged value, so the readback still matched. Changing the camera before denial distinguished the outcomes. The same panel reports withdrawal while a new process starts empty. Narrow-screen captures exposed low contrast on the resumed record ID and a save control without a visible fill. The two checks reproduced both before the style repair and passed afterwards.

**Next work.** Apply the [same ownership rules](../../../specification/requirements/DELIVERY.md#who-remembers-what) to model project saves and exports. Preview a named shared view, cancel and then transfer it to the second profile. Check one Back to the private place and no assistant disclosure. Legacy migration, separate bookmarks and preferences, actual folder retention, independent evaluation and Jim’s decision remain open.

### Earlier specification work

**23 December 2026 · specification and planning.** Direct Writer in the existing client on `476b6baef`. Jim's instruction covers the Product distinction, P0 workstream, requirements, design implications, walkthrough and scoped checkpoint. The [Phase 1 goal](../../../specification/GOALS.md#phase-1-discovery) and [intent](../../../specification/INTENT.md) already require recovery. This change clarifies who owns the remembered state. Managed execution remains `drafted`.

**Basis and model use.** Multiverse on verified Method 3.3.3 with its [existing frame](../../../specification/REFERENCE_FRAME_BASIS.md#project-configuration). The installed SDLC index declined query `eb23c052adaf242f15ac9877e6e5f1e83d3921c0ffddf9df5d3283e27d1ac1c7` because this frame has no SDLC_DEFAULTS selection. Used the owning Method sections directly. The private 3.3.5 Executive revision 3 check admitted the 62,568 tokens in the 19 selected inputs alone. Whole-chat usage remains unknown. Deterministic checks sufficed without delegated models.

**Baseline.** The [T-025 replay](../../../build_tenants/main/tests/sidecar.test.ts) saves two independent place values and restores them in reverse order. It checks both examples, 120% and 80% zoom, the exact incoming routes, Back targets and unchanged project content. The 45 focused Projects, project history, Trace and sidecar checks passed on Node 24.7.0. This is in-memory evidence only. The [profile, export and restart checks](../../../build_tenants/main/design/COVERAGE.md#project-investigation) remain open.

**Next action.** Walk the first two profiles through [the proposed design](../../../build_tenants/main/design/DESIGN.md#personal-and-shared-views). Establish how the client identifies a private profile across restarts, how it distinguishes project copies and how earlier views are offered safely. Verify those decisions before migrating records or claiming durable local recall.

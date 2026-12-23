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
| updated_at | 2026-12-23T19:48:29+11:00 |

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

### Named views in model projects

**23 December 2026 · MV-025-W.** On Jim’s continuation the released Executive recovered the [existing grant](T-024-multiverse-sidecar.md#host-independent-interchange-and-recovery). The separate direct Writer on this client checkpointed [the world models](T-008-trace-the-build-chain.md#world-models-on-335) at `9a78ccf5e6a12e739d238f45a27fae89345c60f7`. Eight pre-existing migration edits remain separate. Continue in the main tenant on that checkpoint with the same installed definition, released 3.3.5 Method and frame. Work covers model project files, sharing, return, tests, source rechecks, local package, documentation, names and scoped local checkpoint. Preserve earlier records. No migration of users’ files, desktop automation, dispatch, client configuration, owner decision or lane change.

**Criteria.** Apply [the memory requirements](../../../specification/requirements/DELIVERY.md#who-remembers-what) at [Projects](../../../build_tenants/main/design/DESIGN.md#personal-and-shared-views). Check a cancelled preview, a named view, ordinary export before and after private movement, a second reader with a different private trail, one Back, updating and retiring, conflicts, refused references and a fresh profile. Exercise the build chain and oil and power. Capture MCP observations separately. Return findings here. The application Trace journeys, independent assessment and owner acceptance remain distinct.

**Basis check.** The Executive checked 71,311 tokens across 27 selected inputs. High effort for the boundaries between older files, private recovery and disclosure. The running session’s actual effort and total consumption are unknown. The workflow query `a6563232d22f6241b41324e0c9251ab06ae202d79dd1da1c22c21abe3e639aa6` refused applicability without adopted defaults. The installed owners apply directly. No new client.

**Writer return.** Follow [Pass on a model view](../../../build_tenants/main/code/executive/README.md#pass-on-a-model-view). **Save** keeps the local working copy. **Export project** takes the ID, name, stamped model references and confirmed views. **Export models** supplies the data separately. **Export private copy** preserves the older personal record with no named views. Updating or retiring a view affects future exports from that copy. A downloaded copy remains with its reader. The application history already owns `multiverse.project/2`. Model-only files use `multiverse.model-project/1`. Each reader refused the other format even for the same ID.

**Observed transfer.** For The build chain and Oil and power, [two isolated clients](../../../build_tenants/main/tests/workspace-interchange.mjs) exchanged a file from a browser to a sandboxed MCP App. Cancellation left the export unchanged. Private movement and search after confirmation also preserved it. The reader visited the chosen item and camera. One Back restored the entire private copy and its saved status. Neither connection sent a share. Both selection requests were refused. A [fresh STDO investigation](../../../build_tenants/main/tests/projects-starters.mjs) opened at overview, kept the chosen view through a reload and returned to overview on Back.

**Repairs and checks.** A different project ID now points the reader to the shelf without writing. The [replay](../../../build_tenants/main/tests/project-views.test.ts) refused stale edits, a changed stamp and unsupported evidence. A failed write kept the previous record. A lost reply required readback of the private place and names together. Checking the two file formats initially caught the earlier browser build. A rebuild passed. The [source check](../../../examples/build-chain/SOURCES.md#check-the-source-snapshot) passed 22 Multiverse inputs, eight frames, 15 publication files and 22 exact reader responses. Two disposable copies substituting the earlier host or storage failed as expected.

**Local candidate.** Under the main tenant, `dist/multiverse-lab/t025-views/` contains the kit, three model and project pairs, the challenge example, an uninstalled local MCP configuration and evidence. Two packs of build `8659aac4d60e` matched byte for byte. Kit manifest SHA-256 `2ee28ccd540cedcbfb95b6a94060cdec6916b2d300aecf701dd6636fa3b17f7d`. The sibling `multiverse-t025-views.zip` has SHA-256 `db38711f1c8759026b01c85bb1c415b4fd101824e301e5e4e7c3a6625f4bbfa8` and excludes the configuration and observations. Importing all three extracted examples in one temporary store checked ten distinct revision 2 models, the exported values, Visit and Back.

**Self-check.** The disconnected main suite passed 280 Node and service checks and 223 headless Chromium checks. The extracted kit passed 29 sidecar, interchange and recovery checks in Chromium and 29 in Playwright WebKit, all without skips. See `evidence/{chromium,webkit}/` beside the kit. Local SDK clients used stdio and a scripted host. No desktop automation or live host trial.

**Executive disposition.** Keep this candidate for independent review with the 3.3.5 migration edits separate. Use the [two-person walkthrough](../../../contracts/ux/REVIEW.md#two-people-one-project) to check consent, return and the two exports. Next, extend the same distinction to application Trace. Preserve earlier files and verify migration separately. Profile preferences, bookmarks, actual folder retention, independent evaluation, B-005-F1 and Jim’s decision remain open. Neither ticket changes lane.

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

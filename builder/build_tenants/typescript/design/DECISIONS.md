# Decisions of the build

Choices made where the requirements or the design are silent or ambiguous,
each the simplest reading within the intent's guard rails. Commentary for the
product owner's acceptance, not law.

## Where things are

- D1. Layers, top down: `kit`, `graph`, `algorithms`, `services`, `flows`, `library`, `programs`. A module imports from its own layer or one above; an algorithm may use another (design §3: `open` is "by `passes`"). The services are carried out by kit modules (design §4); the library is the public surface; a program imports the library alone.
- D2. `src/graph/` is the graph language (REQ-GRAPH-001 to 006). `src/method/` holds data only: the method's graph and registry.
- D3. `tests/` and `scripts/` sit beside `src/`, where the pinned `tsconfig.json` and `package.json` put them. Tests may import vitest, Node's own modules and the parts of Effect in §4; the import rules bind `src/`.
- D4. In the kit, C14 imports Effect's schema module alone; C1, C10 to C13 and C15 import the effect type and the one platform module each wraps; the rest import nothing of Effect. Deep paths only; the bare `effect` path is refused. Only C14 calls `JSON.parse`, `JSON.stringify` and the schema's decoders and encoders (design §4, §6).
- D5. Header of a module: `@carries Cn` in the kit; elsewhere `@uses` (entries of the set) and `@is` (requirement names). `@uses` names every entry the module imports directly and only entries reachable through its imports, except entries not yet built (design §6).
- D30. The checks of design §6 are `scripts/compliance.mjs`, tested by `scripts/compliance.test.mjs`. They read the set from design §1 and the requirements from their headings, and check `src/` and the headers of `tests/`. A graph module names a REQ-GRAPH requirement: the graph language is neither an algorithm nor a flow. The allowed Effect paths are those of §4 found in the pinned release; the bare package paths are refused. D49 lists the checks added with the flows.

## The graph language

- D6. Written form: JSON. A term is an object tagged by `term` (`session`, `sequence`, `workflow`, `reference`); the governing graph is a workflow; a registry is `{ "entries": [...] }` (REQ-GRAPH-001, 004, 005).
- D7. What runs a check is one of five kinds: `exists`, `command`, `ticket_field`, `ticket_kept`, `traced`. Any other kind is refused on reading (REQ-ALG-002, REQ-METHOD-002, 005).
- D8. The verdict of a declared evaluation and the answer to a declared decision are read by `passes` as outcomes of their own; the graph does not list them among its checks. A decision with a condition is in force only where the condition holds (REQ-ALG-004, REQ-GRAPH-002).
- D9. The first vector's asset is the branch's ticket, which no node declares. Its identity is kept under the key `the ticket`, which no name can be: names have no white space (REQ-GRAPH-002, REQ-ALG-006).
- D10. Node and vector names are unique in their workflow, node names across the graph (REQ-GRAPH-003).
- D11. A term that does nothing is an empty sequence or a workflow with no vectors. Constructors give the normal form (design C5).
- D12. A registry entry's `needs` and `produces` are text for a person; they are not checked against the graph (REQ-GRAPH-005).

## `well_formed`

- D13. It takes the graph and registry as written, so that the two conditions about the written form can fail. A reason is `{ rule, where, says }`. A reading fault inside a check's `run` is rule `checks`; one elsewhere is `terms`, or `registry` outside a definition in the registry (REQ-ALG-002).
- D14. It also refuses a cycle of needs (C7 orders only a graph without cycles) and a name that leads back to itself (C6): rule `cycle`. A node declared twice is `terms`; a vector that produces, or is judged against, an undeclared node is `needs` (REQ-ALG-002; design §1).
- D15. Needs are checked across the whole graph, inner workflows and reached registry definitions included (REQ-ALG-002).

## The algorithms

- D31. The snapshot types the algorithms share live in `src/algorithms/facts.ts`, which is not an algorithm; its header names the algorithms it serves. `open` also carries REQ-GRAPH-006: an outer vector is closed by its own checks alone.
- D16. `applies` gives yes, no or cannot. A condition that could not be run gives cannot; `next` passes the vector by and `done` names it, so the run stops rather than guess (REQ-ALG-003; REQ-FLOW-003, "it stops and says so").
- D17. A verdict or answer stands when its recorded identities equal those now of exactly the vector's asset, its needs and, at the entry vector, the ticket. Other recorded identities are ignored, so a vector a done ticket entered by is closed on main. It is read through C4 (REQ-ALG-004, 005).
- D18. A check with no result in the snapshot was not run on this content; `passes` counts it as cannot (REQ-ALG-004).
- D19. `next` and `done` take the vectors of one workflow: the governing graph, or an inner one. A need that no vector of that workflow produces counts as given from outside it (REQ-ALG-006, REQ-GRAPH-006).
- D20. A need whose producer does not apply holds up the vectors that need it: `next` asks for a closed producer, as written (REQ-ALG-006).
- D21. `progress` counts every outcome that is not yes as failing, cannot included (REQ-ALG-009).
- D22. `take_up`: the limit counts every active ticket; a named ticket that does not meet the conditions gives none; under a graph with no first vector, tickets other than the simplest are passed over, with a note (REQ-ALG-010, REQ-FLOW-004).
- D23. `brief` gives the graph's statements of the result (they are the graph's, not an asset's) and names a no answer by the path where it and its reason are kept (REQ-ALG-007, REQ-FLOW-006).
- D24. `trespass` does not protect findings from a working session (the requirement lists verdicts only), and lets the first vector's working session change the branch's own ticket, which is its asset (REQ-ALG-008).
- D25. `stands`: an active ticket is held up when a check of the next vector, as last found on the content now, says no or cannot, or a standing verdict says no; otherwise in build. It takes the log as one fold whose step it gives; the pass over the log is C10's reader (REQ-ALG-012).
- D26. The log events `stands` reads: `run ended`, `session started`, `session returned`, `session failed`, with `ticket`, `vector`, `kind`, `agent`, `seconds`, `cost`, `ending`, `why` (REQ-FLOW-007).

## The method's graph

- D27. Places follow the method's default layout: `specification/INTENT.md`, `specification/PRODUCT.md`, `specification/requirements`, and `build_tenants/main/` for the design, tests, code and evaluations. Fitting them to an existing system (S8) is left to set-up (REQ-METHOD-001, REQ-FLOW-002).
- D28. Small work: the decisions on the intent and the product definition are asked only where the ticket does not say `small: yes`. The answer then given on the requirements is also to be written as the answer of each needed vector whose decision was not asked ("that answer is given on all three"); the answer flow of phase 2 does this (REQ-METHOD-003).
- D29. The tests run by `sh build_tenants/main/tests/run.sh`, which the tests vector's result requires. The framework reads the ticket field `enters` for the node the work enters at (REQ-METHOD-004, REQ-FLOW-004).

## The services and the flows

- D32. C11 is a file holding the holder's process id, made by exclusive create. A hold whose process has ended is taken. "The OS releases it" is met by that check: after a kill the file remains and the hold does not (REQ-FLOW-003).
- D33. Identities (C1) and branches, checkouts, commits, merges and change counts (C13) start git through C12; no other module starts a process. The framework commits as "STDO Builder", with the user's hooks and signing turned off (REQ-FLOW-001, 008).
- D34. Tracked under `.stdo-builder/`: `settings.json`, `graph.json`, `registry.json`, `answers/<vector>.json`, `given/<vector>.json` (the identities a verdict was given on) and `.gitignore`. Untracked, under `.stdo-builder/local/`: the event log, the holds, the tickets' checkouts (git worktrees), the question, and in each checkout `found/`, `briefs/` and git's index of identities (REQ-FLOW-001, 007).
- D35. The done lane is the method's `completed` lane. A ticket's branch is `stdo/<ticket>`. Main is the line the workspace's own checkout is on; set-up names it `main` when it makes the repository (REQ-FLOW-004, 008).
- D36. A ticket's name is the date, four characters of the identity of its text (C1) and its first four words (REQ-FLOW-004). `ticket` does not commit it; the next run commits what is uncommitted on main (REQ-FLOW-003 step 1). The simplest ticket carries `- simplest: yes`.
- D37. Set-up writes the definition file before it installs the release (step 3 before step 2): the method's release manager, `stdo sync --definition <file>`, takes the release from that file. It is started through C12 by the files service, the one write outside the workspace. Its default release is v3.1.0-rc.2, the one this build was tested on (REQ-FLOW-002).
- D38. A verdict is `{"verdict": "yes"}` or `{"verdict": "no"}` at the place the graph names; the default agent command says so, since the brief names only the place. An answer is `{says, reason?, on}`, on the identities as they are when the user answers (REQ-FLOW-005, 006).
- D39. A run commits what an interrupted step left in the checkout before it takes main in: that is the step's result, judged as it stands (REQ-FLOW-005 laws; S2).
- D40. `take_up`'s third rule turns on `done` on main. The run gathers main for it only when the first two rules give nothing, since gathering runs main's checks (REQ-ALG-010).
- D41. An evaluation is made after every working session, and otherwise only where no verdict stands. A check that cannot run on an asset that is there stops the run before any session (REQ-FLOW-005 steps 1 and 4).
- D42. An answer of yes closes its vector, since the user is asked only when every other outcome passes; the answer flow logs `vector closed` for it, so the log names that step. The answer flow holds the ticket while it writes; a run at work on the ticket refuses the answer (REQ-FLOW-006, 007).
- D43. The stand-in agent is the second sessions layer. A program selects it by `run --stand-in <folder>`, so the settings stay as set-up wrote them. Its fixtures: `<vector>/<kind>/files/**` copied into the checkout, `append` added to the ticket, `seconds` to wait (REQ-VERIFY-002; REQ-FLOW-002 acceptance 2).
- D44. Exit codes: done and waiting 0, stopped 1, refused 2, a workspace that cannot be read or written 4. The words say what the user can do next (REQ-FLOW-003 laws).
- D45. `stands` is given, for an active ticket, its checkout's snapshot and the changes `main...branch`; for a done ticket, what the merge whose second parent is its branch's tip brought (REQ-ALG-012).
- D46. An algorithm's `@uses` names the entries whose results it takes: `identity` and `trespass` take C1's identity map, `stands` gives C10's fold step. Each imports that type, so the check of §6 sees it (design §2, §6).
- D47. A law shown by a test outside the case files is listed under `elsewhere` in its case file, and the runner checks that the test names it. REQ-ALG-001 law 1 and acceptance 1 are shown in `tests/kit_effects.test.ts`, in a new repository (REQ-VERIFY-004).
- D48. S9's stand-in writes code that differs from S1's by a comment, as a new session's would. With the same bytes the answer given in S1 still stands, and the user would be asked nothing (REQ-ALG-004; S9).
- D49. Checks added to §6: the parts of Effect for each kit entry and each layer; only C12 starts a process and only C1 and C13 start git; every exported flow is typed `Flow`, whose type names the seven services and no other; the library's exports name nothing of Effect; a program imports the library alone (design §6).
- D50. The scenario driver builds the product into the tenant's ignored `dist/`, runs it with `~/.local/bin` (the method's release manager) on the path and an empty git configuration, and drives only the command-line program (REQ-VERIFY-002).

## Needed, not in section 4

- E1. `effect/Stream`, in C12 alone: to read a child's output and wait for its exit from one start, and to give it its input. Section 4 lists streams as not used.
- E2. Node's `process` global, with no import: in C11 for the holder's process id and its liveness (`process.kill(pid, 0)`), and in the program for the exit code.

## Needed, not in the set

- N1. Place containment, "a path is the place or lies below it": one predicate, `covers`, in `src/graph/terms.ts`, used by `well_formed`, `trespass` and `stands` (REQ-GRAPH-003).
- N2. Ordering names by their characters, for "the first by name": a minimum in `take_up` (REQ-ALG-010).
- N3. Testing a name for white space: one regular-expression test in `src/graph/terms.ts` (D9).
- N4. The `traced` check finds names by a regular expression over the text of the places, in the checks service (REQ-METHOD-005). Pattern search is not in the set.
- N5. A ticket's fields are read as lines `- field: value`, the first of each name, by `fieldsOf` in C14 (REQ-FLOW-004).
- N6. The agent's command gets the brief's path by replacing `{brief}`, or by adding it at the end: one substitution in the sessions service (REQ-ALG-007).

## Not built

- REQ-FLOW-009, REQ-ALG-013 and S11, which are deferred; with them the collision part of `brief`.
- Inner terms run in a vector's place (REQ-FLOW-005 step 2, REQ-GRAPH-006; S6): the run stops and says so.
- A workspace reached through a service (REQ-INTERFACE-002), and set-up naming an existing system's places (S8; D27).
- A limit on sessions or time for one run (REQ-PARAM-003); the measurements of REQ-PARAM-002.
- The release and its one-command install (REQ-INTERFACE-003); the other two programs, after the first build.
- Scenarios S4, S6, S8 and S10.

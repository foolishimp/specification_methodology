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
- D30. The checks of design §6 are `scripts/compliance.mjs`, tested by `scripts/compliance.test.mjs`. They read the set from design §1 and the requirements from their headings, and check `src/` and the headers of `tests/`. A graph module names a REQ-GRAPH requirement: the graph language is neither an algorithm nor a flow. The allowed Effect paths are those of §4 found in the pinned release; the bare package paths are refused. D42 lists the checks added with the flows.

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

- D32. C11 is a file holding the holder's process id, made by exclusive create; a hold whose process has ended is taken. "The OS releases it" is met by that check: after a kill the file remains and the hold does not (REQ-FLOW-003).
- D33. C1 and C13 start git through C12, without the caller's git variables; no other module starts a process. The framework commits as "STDO Builder", with the user's hooks and signing off. A ticket's branch is `stdo/<ticket>`; main is the line the workspace's own checkout is on, `main` where set-up makes the repository; the done lane is the method's `completed` (REQ-FLOW-001, 004, 008).
- D34. Tracked under `.stdo-builder/`: the settings, the graph and registry, `answers/<vector>.json`, `given/<vector>.json` (the identities a verdict was given on) and `.gitignore`. Untracked, under `.stdo-builder/local/`: the event log, the holds, the tickets' checkouts (git worktrees), the question, and in each checkout `found/`, `briefs/` and git's index of identities (REQ-FLOW-001, 007).
- D35. A ticket's name is the date, four characters of the identity of its text (C1) and its first four words. `ticket` does not commit it; the next run commits what is uncommitted on main. The simplest ticket carries `- simplest: yes` (REQ-FLOW-003 step 1, REQ-FLOW-004).
- D36. Set-up writes the definition file before it installs the release (step 3 before step 2): the method's release manager, `stdo sync --definition <file>`, reads the release from it. It is started through C12 by the files service, the one write outside the workspace. The default release is v3.1.0-rc.2, the one this build was tested on (REQ-FLOW-002).
- D37. A verdict is `{"verdict": "yes"}` or `{"verdict": "no"}` at the place the graph names; the default agent command says so, since the brief names only the place. An answer is `{says, reason?, on}`, on the identities as they are when the user answers (REQ-FLOW-005, 006).
- D38. A run commits what an interrupted step left before it takes main in, and judges it as it stands. It gathers main for `take_up`'s third rule only when the first two give nothing. An evaluation follows every working session, and otherwise only where no verdict stands. Any outcome that cannot be run, on an asset that is there, stops the run before a session (REQ-FLOW-003, 005; REQ-ALG-010).
- D39. Whether the user is asked is one predicate, `asksUser`, beside `passes`; the step, the answer and `stands` use it. An answer of yes closes its vector, and the answer flow logs `vector closed`. The answer flow holds the ticket, so a run at work on it refuses the answer (REQ-FLOW-006, 007).
- D40. Exit codes: done and waiting 0, stopped 1, refused 2, a workspace that cannot be read or written 4; the words say what the user can do next. `stands` is given, for an active ticket, its checkout's snapshot and the changes `main...branch`; for a done ticket, what its merge brought (REQ-FLOW-003 laws, REQ-ALG-012).
- D41. The stand-in is the second sessions layer, chosen by `run --stand-in <folder>`, so the settings stay as set-up wrote them. Its fixtures: `<vector>/<kind>/files/**` copied in, `append` added to the ticket, `seconds` to wait, and `gate` to wait for a file the driver makes. The driver builds `src/` alone (`tsconfig.build.json`, as `pnpm build` does) into the ignored `dist/`, and drives the command line alone. S9's code differs from S1's by a comment, as a new session's would; with the same bytes the old answer stands (REQ-VERIFY-002; S9).
- D42. Checks added to §6: the parts of Effect each kit entry and each layer may use; only C12 starts a process and only C1 and C13 start git; every exported flow is typed `Flow`, which names the seven services and no other; the library's exports name nothing of Effect; a program imports the library alone. An algorithm's `@uses` names the entries whose results it takes, by importing their types: `identity` and `trespass` C1's identity map, `stands` C10's fold step (design §2, §6).
- D43. A law shown by a test outside the case files is listed under `elsewhere` in its case file; the runner checks that test names it. REQ-ALG-001 law 1 and acceptance 1 are shown in `tests/kit_effects.test.ts`, in a new repository (REQ-VERIFY-004).

## Repairs after the first review

- D44. `trespass` is asked of two folders: the ticket's checkout, and main's own folder, which holds the graph, registry, settings and definition file the run reads. On main every file the graph or the definition file names is protected, the vector's own asset included, since all work on a ticket is done in its checkout; main's ticket lanes are not, since the user may change the board on main at any time (REQ-FLOW-004). The framework's own files that git ignores are in both snapshots (C1: `ls-files --ignored`, then `hash-object --stdin-paths`), except git's index of identities, which every reading of identities rewrites, and the checkouts. The snapshots are taken after `session started` is logged and before `session returned`, and also after a session that failed (REQ-ALG-008; QA-01). **For the product owner:** other runs add to the event log during a session (S1's refused run), so the log is protected as only added to: the bytes it held at the start must still be its first bytes at the return. That reads the log twice per session, where design §5 says a run never reads it. Measured: 23 ms at 100 entries, 27 ms at 10,000, 76 ms at 100,000 (REQ-PARAM-002 allows under a second of growth).
- D45. A verdict counts only where this step's evaluating session wrote it: the identities it is given on (`given/<v>.json`) are written only when the verdict file is there at the session's return and was absent at its start, or differs from it by identity, by when it was last written or by the node of the disk that holds it. Otherwise the old record stays, so an old verdict never stands for new content, and `verdict not written` is logged (REQ-ALG-004; QA-02). **For the product owner:** the triage allowed the framework to remove the void verdict before the evaluating session. That was not used: in REQ-FLOW-001's table of effects only an evaluating session writes a verdict, no effect of the framework removes a file, and the product definition says neither writes the other's. Comparing the file's stamp needs no new effect. A session that rewrites the same bytes within the same millisecond, in place, is read as not having written.
- D46. The first vector has one outcome besides its declared checks, a check of the framework's: "the ticket enters by a vector that declares an evaluation or a decision". `entryOf` (beside `passes`) works it out from the graph's vectors and the ticket's `enters`; the snapshot carries it as the first vector's `entry`. It tests what the vector declares, not whether its decision is in force, so small work entering at the intent passes. While it fails the placing session runs again and the attempt bound stops the run; the user is not asked to confirm (REQ-FLOW-004; QA-03). The case files' expected outcomes for the first vector gain this outcome.
- D47. A merge git could not make is never committed. C13's `commit` refuses while `unresolved` names a file: one git left unmerged, or a changed file with a line starting `<<<<<<<` or `>>>>>>>`. A run checks first and stops, naming the files from the workspace's folder and the checkout to resolve them in; on main it is refused before any step. A merge in progress whose files are all resolved is completed by the next commit, as a kill in the middle of a merge leaves it (REQ-FLOW-008; QA-04). **For the product owner:** where the user edited the active ticket on main since the branch last took main in, the branch first takes the ticket as main has it, by `git checkout main -- <ticket>`, and commits it, before main is merged in. The placing the branch had added is then gone, so the placing runs again and the user confirms again (REQ-FLOW-004), and the user's edit never meets the placing in a conflict. This settles REQ-FLOW-008 step 3 for the ticket file: main's side wins it whole. A file of the user's whose own lines start with seven `<` or `>` is read as unresolved.
- D48. Whether the ticket still lies in the active lane is read on main's board, after main is taken in. On the branch the ticket is where it lies (`hereOf`): in the active lane, or in the done lane where a run moved it and was stopped before the merge, or main was returned to a commit before the merge; the move to done is then not made again, and `ticket_kept` reads main's copy in main's active lane. The next run merges the ticket as done (REQ-FLOW-001, REQ-FLOW-008; QA-05). Not handled: a lock file git leaves when it is killed inside a command; git refuses until the user removes it.
- D49. Every path the framework names to the user is given from the workspace's folder (`seenFrom`): a question names the ticket's file and each asset in the ticket's checkout, `.stdo-builder/local/checkouts/<ticket>/...`; so do a stopped run's "what the checks found", `show`'s held-up line and a trespass's files. Main's own files are named as they are (REQ-FLOW-006; QA-06).
- D50. C11 is a run of numbered files, `<hold>` (number 0), `<hold>.1`, `<hold>.2` and on; the greatest names the holder's process, or `free`. A taker makes the next number above a greatest whose process has ended, only where it is not there (C15), then reads again and lets go if a greater number is there; release makes the next number `free` before it removes the files below, so the greatest never goes back. Two takers of one dead hold try to make the same number and one of them can. C15 now writes the file beside its place and links it in, so a file appears whole. A process number the system has given again to another process still reads as a holder until that process ends (REQ-FLOW-001; QA-07, which replaces D32's taking of a dead hold).
- D51. One implementation of each entry (QA-12): a run's attempts go on by C9's `goesOn`, with `progress`'s measure (`again`), and a failed session's by C9's `within`; the term that carries a vector out is found by C6's `definitionOf` (`carriedOut` in the graph's walk); `ticket_kept` takes the user's lines lost from C2's difference. The compliance script refuses a kit function no module of the product calls, except one named with its reason (C2's `isEmpty`, a law shown by the kit's tests).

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

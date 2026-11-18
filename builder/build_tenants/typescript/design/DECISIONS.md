# Decisions of the build

Choices made where the requirements or the design are silent or ambiguous,
each the simplest reading within the intent's guard rails. Commentary for the
product owner's acceptance, not law.

## Where things are

- D1. Layers, top down: `kit`, `graph`, `algorithms`, then `flows` and `programs`. A module imports from its own layer or one above; an algorithm may use another (design §3: `open` is "by `passes`").
- D2. `src/graph/` is the graph language (REQ-GRAPH-001 to 006). `src/method/` holds data only: the method's graph and registry.
- D3. `tests/` and `scripts/` sit beside `src/`, where the pinned `tsconfig.json` and `package.json` put them. Tests may import vitest and Node's own modules; the import rules bind `src/`.
- D4. Only the C14 module imports Effect, by the deep paths `effect/Schema` and `effect/SchemaIssue`; the bare `effect` path is refused. Only it calls `JSON.parse`, `JSON.stringify` and the schema's decoders and encoders (design §4, §6).
- D5. Header of a module: `@carries Cn` in the kit; elsewhere `@uses` (entries of the set) and `@is` (requirement names). `@uses` names every entry the module imports directly and only entries reachable through its imports, except entries not yet built (design §6).
- D30. The checks of design §6 are `scripts/compliance.mjs`, tested by `scripts/compliance.test.mjs`. They read the set from design §1 and the requirements from their headings, and check `src/` and the headers of `tests/`. A graph module names a REQ-GRAPH requirement: the graph language is neither an algorithm nor a flow. The check on a flow's type waits for the flows. The allowed Effect paths are those of §4 found in the pinned release; the bare package paths are refused.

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

## Needed, not in the set

- N1. Place containment, "a path is the place or lies below it": one predicate, `covers`, in `src/graph/terms.ts`, used by `well_formed`, `trespass` and `stands` (REQ-GRAPH-003).
- N2. Ordering names by their characters, for "the first by name": a minimum in `take_up` (REQ-ALG-010).
- N3. Testing a name for white space: one regular-expression test in `src/graph/terms.ts` (D9).
- N4. Not built yet: the `traced` check's runner will need to find names by a pattern in text (REQ-METHOD-005). Pattern search is not in the set.

## Not built in this phase

- C1, C10 to C13 and C15, the services, the flows and the programs. `identity` is a lookup in the identities C1 will give; its one-byte acceptance line is a skipped test until then (REQ-ALG-001). The collision part of `brief` waits for REQ-ALG-013, which is deferred.

# First build: the library and the command-line program

- type: task
- ticket_category: implementation
- status: active
- goal: goal 3, "First build" (specification/GOALS.md)
- change_intent: build the library and the command-line program over it, so that scenario S1 runs from end to end
- change_class: realization of accepted direction; no change to the intent or the product definition
- re_entry_point: design, in build tenant `typescript`
- build_tenant: urn:stdo-builder:build-tenant:typescript
- created_at: 2026-11-19
- triaged_at: 2026-11-19
- updated_at: 2026-11-19

## Authority

The product owner approved starting the build on 19 November 2026. It builds
to the requirements as they stand at `1f0393983` and to the design draft
`build_tenants/typescript/design/COMPUTATIONAL_ALGORITHMS.md`. The product
owner has not yet stated acceptance of either page; a later change to them
re-enters here.

Decided by the product owner: the lessons of the 5.0 graph language are taken
as a design and the code is written new; TypeScript; Effect, pinned to 4.1.4.

## Scope: the steel thread

1. The kit, the algorithms, the graph language, the registry and the method's
   graph as data, each tested by its value.
2. The services, the flows, the stand-in agent and the command-line program,
   with scenario S1 run from end to end with the stand-in agent.
3. A compliance review, graded by severity. Its triage is the table below.
4. Scenario S1 with a live agent, on the smallest product.

## Excluded

Several tickets at once (REQ-FLOW-009, REQ-ALG-013, scenario S11). The program
for the Model Context Protocol and the service. Release and installation.

## Acceptance

- Scenario S1 ends as it should (REQ-VERIFY-001).
- Every check of section 6 of the design page passes.
- No bug item of severity 1 or 2 is open.

## Progress

One line for each phase, as it closes.

- Phase 1 closed at `2ee54492f`: 9 kit modules, 12 algorithms, the graph
  language and the method's graph as data. Type check, 204 tests and the
  compliance checks pass, run again by the Executive. For the product owner:
  four small things were needed that are not in the prescribed set (place
  containment, ordering by name, a white-space test, pattern search), listed
  in `build_tenants/typescript/design/DECISIONS.md`.
- Phase 2 closed at `65cf7958d`: the rest of the kit, the seven services, the
  flows REQ-FLOW-001 to 008, the stand-in agent, the library and the
  command-line program. Scenario S1 passes through the command line with the
  stand-in agent, each of its six end lines asserted; S2, S3, S5, S7 and S9
  pass too. Type check, 256 tests and the compliance checks (65 modules) pass,
  run again by the Executive. For the product owner: two parts used that are
  not on the design page's list (Effect's stream module to read a child's
  output; Node's process global), and three more small things outside the
  prescribed set (reading a ticket's fields, placing the brief in the agent's
  command, and the pattern search now built). Not built: S4, S6, S8, S10, the
  release and install, the run limits and measurements of the parameters.

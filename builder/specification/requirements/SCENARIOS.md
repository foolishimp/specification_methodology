# Scenarios

Each scenario names what it exercises, what exists before it starts, what the
user does, and what must be true when it ends. REQ-VERIFY says how a scenario
is run and judged.

## S1 Set up and build the smallest product

- Exercises: REQ-SETUP, REQ-BUILD, REQ-AGENT-001 and 002, REQ-METHOD, REQ-LOG.
- Before: an empty folder, and a request of one paragraph saying what the
  product is to do.
- The user: sets up a governed product in the folder, writes the request into
  the workspace, starts a run, and answers when asked. While the run is under
  way the user asks for a second run.
- At the end: the second run was refused. Every vector of the method's graph is
  closed. The workspace holds the intent, the product definition, the
  requirements, the design, the tests and code that passes them, and the user's
  last decision. The event log names every step.

## S2 Interrupt and resume

- Exercises: REQ-RESUME-001 and REQ-RESUME-002.
- Before: S1 under way, with the code step running. The driver places a marker
  beside the files the agent has written.
- The user: kills the framework and the agent, then starts a run.
- At the end: as S1. The marker is still there.

## S3 Go on without the event log

- Exercises: REQ-RESUME-003.
- Before: S1 stopped after the requirements were accepted.
- The user: deletes the event log, then starts a run.
- At the end: as S1. The new log shows the agent started on no vector whose
  checks already passed, and the user asked for no decision the workspace
  already records.

## S4 Change one requirement

- Exercises: REQ-CHANGE-001 to 003 and REQ-BUILD-008.
- Before: the workspace S1 left.
- The user: changes one requirement, starts a run, and answers when asked.
- At the end: the run asked the user to accept the changed requirements. The
  log shows the agent started only on vectors that depend on them. The user's
  last decision is recorded again.

## S5 A step that does not close

- Exercises: REQ-BUILD-006, 007 and 009, REQ-AGENT-004 and REQ-SHOW-001.
- Before: S1 under way, with a stand-in agent that returns without producing
  working code.
- The user: starts a run and, when it stops, asks where the work stands.
- At the end: the run stopped after the attempts the graph allows. The answer
  names the vector, the check that did not pass and where its findings are. The
  file the stand-in agent wrote is still there, unchanged.

## S6 A second graph, the registry and an arrangement

- Exercises: REQ-GRAPH, REQ-REGISTRY, REQ-HOG and REQ-SETUP-003.
- Before: an empty folder; a graph of three nodes that is not the method's
  graph and has one arrangement in it; and a second copy of that graph which
  names a graph function that is not in the registry.
- The user: sets up a governed product, lists the registry, puts the second
  copy in place and starts a run, then puts the first in place and starts a
  run.
- At the end: the first run was refused before any step, with the reason. The
  second reached the three nodes. The framework was not changed.

## S7 The agent changes an accepted requirement

- Exercises: REQ-CHANGE-004 and REQ-BUILD-008.
- Before: S1 under way, with a stand-in agent that changes an accepted
  requirement during the code step.
- The user: starts a run again when that one ends.
- At the end: the run asked the user to accept the requirements again, and
  started the agent on no later vector before the answer.

## Not exercised

REQ-AGENT-003, a run repeated with a second LLM agent, has no scenario yet.

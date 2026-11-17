# Scenarios

Each scenario names what it exercises, what exists before it starts, what the
user does, and what must be true when it ends. REQ-VERIFY says how a scenario
is run and judged.

## S1 Set up and build the smallest product

- Exercises: REQ-SETUP, REQ-BUILD, REQ-AGENT, REQ-METHOD, REQ-LOG.
- Before: an empty folder, and one paragraph saying what the product is to do.
- The user: sets up a governed product in the folder, starts a build, and
  answers when asked.
- At the end: every vector of the method's graph is closed. The workspace holds
  the intent, the product definition, the requirements, the design, the code
  and passing tests. The event log names every step.

## S2 Interrupt and resume

- Exercises: REQ-RESUME-001 and REQ-RESUME-002.
- Before: S1 under way, with the code step running.
- The user: kills the framework and the agent, then starts a build.
- At the end: as S1. Nothing was reset, and no file the agent had written was
  discarded.

## S3 Resume without the event log

- Exercises: REQ-RESUME-003 and REQ-LOG-004.
- Before: S1 stopped after the design was accepted.
- The user: deletes the event log, then starts a build.
- At the end: as S1. No step ran for a vector whose checks already passed, and
  the user was not asked again for a decision the workspace already records.

## S4 Change one requirement

- Exercises: REQ-CHANGE.
- Before: the workspace S1 left.
- The user: changes one requirement and starts a build.
- At the end: the design, the code and the tests agree with the changed
  requirement. No step ran for a vector that does not depend on it.

## S5 A step that does not close

- Exercises: REQ-BUILD-005, REQ-BUILD-006, REQ-BUILD-008 and REQ-SHOW-003.
- Before: S1 under way, with an agent that returns without producing working
  code.
- The user: starts a build and, when it stops, asks where the work stands.
- At the end: the build has stopped after the allowed attempts. The answer
  names the vector, the check that did not pass and where its output is. The
  workspace is as the agent left it.

## S6 A second graph

- Exercises: REQ-GRAPH-003, REQ-GRAPH-004, REQ-GRAPH-005 and REQ-HOG-002.
- Before: a graph of three nodes that is not the method's graph, and an empty
  folder.
- The user: sets up a governed product, puts that graph in place of the
  method's graph, and starts a build.
- At the end: the three nodes are reached, with no change to the framework.

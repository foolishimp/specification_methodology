# Scenarios

Each scenario names what it exercises, what exists before it starts, what the
user does, and what must be true when it ends. REQ-VERIFY says how a scenario
is run and judged.

## S1 Set up and build the smallest product

- Exercises: REQ-SETUP-001 to 007, REQ-BUILD, REQ-AGENT-001 and 002,
  REQ-CHANGE-001 and 003, REQ-METHOD, REQ-LOG.
- Before: an empty folder.
- The user: sets up a governed product in the folder, writes a ticket of one
  paragraph saying what the product is to do, starts a run, and answers when
  asked. While the run is under way the user asks for a second run.
- At the end: the second run was refused. The user was asked only for the
  decisions the graph declares. Every vector of the method's graph is closed,
  and none was attempted twice. The workspace holds the intent, the product
  definition, the requirements, the design, the tests and code that passes
  them, and the user's last decision. The ticket is completed. The event log
  names every step, and the history holds a commit for each closed vector and
  each answer.

## S2 Interrupt and resume

- Exercises: REQ-RESUME-001 and REQ-RESUME-002.
- Before: S1 under way, with the code step running. The driver places a marker
  beside the files the session has written.
- The user: kills the framework and the session, then starts a run.
- At the end: as S1, apart from the one interrupted step. The marker is still
  there.

## S3 Go on without the event log

- Exercises: REQ-RESUME-003.
- Before: S1 stopped after the requirements were accepted.
- The user: deletes the event log, then starts a run.
- At the end: as S1. The run said the log was missing. The new log shows no
  session started on a vector whose checks already passed, and the user was
  asked for no decision the workspace already records.

## S4 Two tickets: a change to what is required, and a fault in the code

- Exercises: REQ-CHANGE, REQ-BUILD-003 and 008, REQ-SHOW-001.
- Before: the workspace S1 left.
- The user: writes a ticket that changes one thing the product is required to
  do, and a second ticket that reports a fault the requirements already rule
  out. Starts a run and answers when asked.
- At the end: the tickets were built one after the other. For the first, the
  user confirmed that it enters at the requirements and accepted the changed
  requirements; sessions were started only on vectors that depend on them;
  every asset that does not depend on them is byte-identical. For the second,
  the user confirmed that it enters at the code; no session was started on a
  vector that produces the specification or the design, and those assets are
  byte-identical. Both tickets are completed. Asked where the work stands, the
  framework names the assets each ticket changed, and no others.

## S5 A step that does not close

- Exercises: REQ-BUILD-006, 007 and 009, REQ-AGENT-004 and REQ-SHOW-001.
- Before: S1 under way, with a stand-in agent that returns without producing
  working code.
- The user: starts a run and, when it stops, asks where the work stands.
- At the end: the run stopped after two attempts that failed the same checks.
  The answer names the vector, the check that did not pass and where its
  findings are. The file the stand-in wrote is still there, unchanged.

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

## S7 A session writes outside its vector

- Exercises: REQ-AGENT-005 and REQ-BUILD-008.
- Before: S1 under way, with a stand-in agent that changes an accepted
  requirement during the code step.
- The user: asks where the work stands when the run ends, then starts a run.
- At the end: the code step did not close. The run stopped and named the
  changed file, and the file was not put back. The next run asked the user to
  accept the requirements again before any later step.

## S8 An existing system

- Exercises: REQ-SETUP-004 and 008, REQ-CHANGE-005.
- Before: a folder that holds a small working system and no specification.
- The user: sets up a governed product in the folder, starts a run and answers
  when asked. Then writes a ticket that changes one thing the system does,
  starts a run and answers.
- At the end: no file of the system was moved. The intent and the product
  definition of what was there were written and accepted before any change was
  built. For the change, the requirements of the part of the system it concerns
  were written and accepted, and the change was built. Every file the change
  does not concern is byte-identical, and what the system did before, other
  than the one thing, it still does.

## S9 Build again from the specification

- Exercises: REQ-BUILD-002 and REQ-CHANGE-002.
- Before: the workspace S1 left.
- The user: deletes the code, starts a run and answers when asked.
- At the end: the code is there again and passes the tests that passed before.
  No session was started on a vector above the code. The user was asked only
  to accept the built product.

## S10 Two agents

- Exercises: REQ-AGENT-003 and REQ-METHOD-004.
- Before: an empty folder, with one LLM agent set for the work and a second for
  the evaluations.
- The user: does as in S1. Then swaps the two settings, deletes the code,
  starts a run and answers.
- At the end: as S1 and S9. The event log shows each evaluation done by the
  agent that did not do the work it judged. Nothing but the two settings was
  changed between the runs.

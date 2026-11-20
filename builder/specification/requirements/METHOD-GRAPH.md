# The method's graph

**Family**: REQ-METHOD-*
**Status**: Active
**Category**: Capability

These requirements cover the graph the product comes with: the method's own
work expressed as a graph.

### REQ-METHOD-001 The product comes with the method's graph

The product comes with one graph for software work under the method. It covers
the method's order: from a ticket, through the intent, the product definition,
the requirements and the design, to tests, code that passes them and the
user's acceptance. The design, the tests and the code are built in a build
tenant, as the definition file declares. Each vector declares the frame of
its working session and, where it has an evaluation, of its evaluating
session (REQ-GRAPH-002).

Acceptance:

- Set-up puts this graph in place for a governed product without the user
  writing a graph.
- Every vector of the graph declares the frame of each of its sessions.

From: product definition, "Product boundary"; intent, purpose.

### REQ-METHOD-002 The first vector for a ticket says what the method requires

The method's graph declares the first vector for a ticket (REQ-FLOW-004). Its
session adds to the ticket what the method requires it to say of the change: its
kind, its class, and the node at which it enters, which is the method's
re-entry point. The frame of its session names the file and the section of
the method release that state the kinds of ticket and the classes of change.

Acceptance:

- After the first step for a ticket, the ticket holds each of the three.
- The file and the section the frame names for the kind and for the class
  are there in the method release the product selects.

From: product definition, the term "Ticket"; intent, purpose, "specification,
ticketing, design and outcome-driven development".

### REQ-METHOD-003 What is wanted is agreed before it is designed

The vectors that produce the intent, the product definition and the
requirements each end in a decision by the user. For work confirmed as small
(REQ-FLOW-004), the user is asked once, after the specification is written
(REQ-METHOD-006), and that answer is given on all three. No vector that
produces a design runs before the user has accepted the requirements.

Acceptance:

- A run of a new governed product that is not small work waits for the user at
  each of the three.
- In scenario S1, where no vector fails and the user says yes each time, the
  user is asked three times: to confirm the ticket, to accept the
  specification and to accept the built product.

From: intent, purpose, "what is wanted is written down and agreed before it is
designed, and designed before it is built"; product definition, "Ask".

### REQ-METHOD-004 The author of an asset is never its only judge

The tests are written from the accepted requirements, in a vector of their own,
before the vector that produces the code. They exercise the product from end to
end, as a user of it would. The design, the tests and the built product are
each evaluated against the accepted requirements. The vector that produces the
code ends in a decision by the user, who accepts the built product against the
requirements. Small work is the exception: one session writes the design, the
tests and the code, and one evaluation judges them (REQ-METHOD-006).

Acceptance:

- For work not confirmed as small, the vector that produces the code does not
  run before the tests exist and have been evaluated.
- The vector that produces the tests does not name the code among the assets
  it needs.
- A run does not end as done before the user's last decision is recorded.

From: product definition, the term "Evaluation"; intent, purpose, "have an LLM
agent build it reliably".

### REQ-METHOD-005 Nothing is orphaned

Every requirement is named in the design, in at least one test and in the code
that carries it out, or is marked as deferred in the requirements the user
accepted. Nothing in the design, the tests or the code names a requirement that
is not there. Checks establish both.

The design, the tests or the code may hold another product's data, such as the
requirements of a sample product that a test builds. The names of that
product's requirements are no part of the tracing. A check that traces names
leaves out every name of a requirement family that the graph declares, for
that check, to be another product's. A check that so declares a family the
requirements have cannot be run.

Acceptance:

- A requirement with no test leaves the vector that produces the tests open.
- Code that names a requirement which does not exist leaves the vector that
  produces the code open.
- The tests name requirements of another product, of a family that the check
  of the tests declares to be another product's. Those names do not make that
  check say no. Without the declaration, they leave the vector that produces
  the tests open.
- A check that declares a family the requirements have to be another
  product's cannot be run.

From: product definition, "Build", "until the two agree"; the method's rule
that requirements are traced into the design, the tests and the code.

### REQ-METHOD-006 Small work takes four sessions

Work confirmed as small (REQ-FLOW-004) is carried out by two graph functions
of the registry of its own, one step each, after the placing:

1. **The specification.** One working session writes whichever of the intent,
   the product definition and the requirements the ticket's node opens. The
   user's one decision follows (REQ-METHOD-003). There is no evaluation.
2. **The build.** One working session writes the design, the tests and the
   code. The checks of all three run on what it leaves. One evaluating
   session, which did not write them, judges the three against the
   requirements, with one verdict. The user's decision on the built product
   follows.

Each step produces one asset, made of the assets it writes (REQ-GRAPH-003).
The method's graph declares the two steps before the six vectors of
REQ-METHOD-003 and REQ-METHOD-004, and they apply only where the work is
small. A small ticket enters by the step whose asset holds its node, so one
that enters at the design, the tests or the code starts no session on the
specification. A step's session may write the whole of its asset: in
confirming the work as small, the user accepts that this may reach above the
ticket's node.

What closes a step closes the six vectors of its parts with it. The user's
answer is written also as the answer of each of them that declares a
decision, and a verdict of yes as the verdict of each that declares an
evaluation, each for the content that vector's own answer or verdict stands
for (REQ-ALG-004). So, where every part is there, no session is started on
the six, and on main, where there is no ticket, they are closed.

What is given up: the session that writes the code also writes the tests, so
the tests are not judged before the code is written against them. The one
evaluation therefore judges, among its grounds, whether the tests exercise
the product as a user would and were not bent to fit the code.

A ticket placed as small that turns out not to be goes back when the user
says no to the placing, or edits the ticket: the placing is then asked again
(REQ-FLOW-004).

Acceptance:

- In scenario S1, where no vector fails and the user says yes each time, four
  sessions are started: the placing, the specification, the build and its
  evaluation. Every check of the design, the tests and the code passes, and a
  run started after the merge is refused, with nothing to build.
- A ticket not confirmed as small starts no session on either step.
- The evaluation of the build says no: the next working session on the build
  is told where the findings are.
- Small work that enters at the design starts no session on the
  specification.
- The user edits a ticket confirmed as small to say it is not: the next run
  asks the user to confirm the placing again, and the run after it starts its
  next session on one of the six vectors.
- Both packets of the build name the design, the tests and the code and every
  check of each. The working one lets its session write all three, and the
  evaluating one names, among the results, the ground on the tests above.

From: product definition, "Ask", "whether it is small work", and the terms
"Step" and "Registry"; the method's REFERENCE_FRAME standard, RF-017.

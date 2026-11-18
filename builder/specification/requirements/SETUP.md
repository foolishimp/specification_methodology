# Install and set-up

**Family**: REQ-SETUP-*
**Status**: Deferred
**Category**: Capability

These requirements decompose "Set up" in
[the product definition](../PRODUCT.md#what-the-product-does).

### REQ-SETUP-001 The user sets up a governed product

The user sets up a governed product by naming a workspace by its URI, a name for
the product and a method release. Set-up asks for nothing else.

Acceptance:

- Set-up completes with those three and no other input.

From: product definition, "Set up"; intent, outcome 5.

### REQ-SETUP-002 The workspace becomes a governed product under the method

After set-up the workspace is under git and holds what the method requires of
a governed product. That is a definition file, which selects the method release
by its exact identity and names the places for the goals, the intent, the
product definition, the requirements, the three ticket lanes and a build
tenant: the folder that holds one build of the product, its design, tests and
code. It is also a page that says how work on the product is done and accepted,
which set-up writes to say: by this product, under the governing graph.

Set-up also writes the product's own settings file: which LLM agent does each
vector's work and each evaluation. Its defaults work as they are, and the user
may change them.

Acceptance:

- The method's own verification of the definition file passes.
- The selected method release is installed and verified.
- Scenario S1 runs with the settings as set-up wrote them.

From: product definition, "Set up" and the term "Governed product".

### REQ-SETUP-003 The governing graph is in the workspace

After set-up the graph that governs the product is in the workspace, written in
the graph language, together with the registry of its graph functions. By
default it is the method's graph. The user may put another graph in its place.

Acceptance:

- From the workspace alone, the framework lists the nodes and vectors of the
  governing graph.

From: product definition, "Set up"; intent, guard rail 4.

### REQ-SETUP-004 Existing files are left as they are

Set-up works on an empty folder and on a folder that already holds files. It
does not change, move or delete a file that was there before it ran, with two
exceptions: it adds to an event log that is already there, and it adds its own
block to an agent instruction file that is already there (REQ-SETUP-007). Over
an existing system, the definition file names the places where that system's
files already are.

Acceptance:

- After set-up on a folder with files, every other file that existed before is
  byte-identical and in the same place.
- Where another file that set-up would write already exists, set-up reports it
  and does not overwrite it.

From: product definition, "Set up", "an existing system, which is left where it
is"; intent, guard rail 2.

### REQ-SETUP-005 Set-up is recorded, can be run again and writes only in the workspace

Set-up adds its events to the event log in the workspace. Running it again on a
workspace that is already set up changes no file other than the event log.
Set-up writes inside the workspace; the one exception is installing the
selected method release where the method keeps its releases.

Acceptance:

- After set-up the entries of the event log name the files set-up wrote, by
  path, and none is outside the workspace and the method's release store.

From: intent, model and guard rails 4 and 6.

### REQ-SETUP-007 An agent in the workspace is told how to run the product

Set-up writes, into the agent instruction files the definition file names, the
product's commands for its user: to start a run, give an answer, show where the
work stands and list the registry. It writes nothing else there.

Acceptance:

- An agent started in the workspace and asked in plain words to start a run,
  to give an answer and to say where the work stands does each with no other
  instruction.
- What set-up writes there is the same for every governed product.

From: product definition, "Set up"; intent, guard rail 7 and outcome 5.

### REQ-SETUP-008 An existing system is brought under the method by its first ticket

Where set-up finds a system with no specification, it writes a first ticket: to
write the intent and the product definition of what is there, from the existing
files, for the user to accept. The requirements, the design and the tests of an
existing system are written as later tickets call for them: each ticket adds
those of the part of the system it concerns.

Acceptance:

- Scenario S8 ends as it should.

From: product definition, "Set up" and "Ask".

### REQ-SETUP-009 The product is installed from a release, with instructions for users

The product is installed on the user's machine from a release, by one command.
The release holds the product's instructions for users: how to install it, set
up a governed product, write a ticket, start a run, give an answer and see
where the work stands. They assume no knowledge of the framework's source.

Acceptance:

- A person who has only the instructions installs the product and completes
  scenario S1.

From: goals, "First build"; intent, outcome 5.

### REQ-SETUP-010 A workspace is named by a URI, and the framework is not distributed

The framework runs within a single address space: no part of it runs anywhere
else. It reaches the workspace only by the URI the user named, to read and
write files and to use git. The workspace may be on a mounted file system, or
reached through a service that gives access to one, and the framework treats
the two alike. A session is given the same URI and works in that workspace,
never in a copy. The framework sets no limit on how a session reaches the
workspace: an agent that can do the work through a service does so.

Acceptance:

- Scenario S1 ends as it should on a workspace on a mounted file system, and on
  one reached through a service.
- While a run is under way, the framework is one process.

From: the product owner, 18 November 2026: "it runs within a single address
space, its not distributed its workspace is a URI"; intent, guard rails 2 and 5.

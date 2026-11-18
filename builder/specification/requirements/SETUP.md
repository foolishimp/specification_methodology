# Set-up

**Family**: REQ-SETUP-*
**Status**: Deferred
**Category**: Capability

These requirements decompose "Set up" in
[the product definition](../PRODUCT.md#what-the-product-does).

### REQ-SETUP-001 The user sets up a governed product

The user sets up a governed product by naming a workspace folder, a name for
the product and a method release. Set-up asks for nothing else.

Acceptance:

- A person who has not read the framework's source sets up a governed product
  by following the product's instructions for users.

From: product definition, "Set up"; intent, outcome "The person using the
product acts as a user of it."

### REQ-SETUP-002 The workspace becomes a governed product under the method

After set-up the workspace holds a definition file that selects the method
release by its exact identity, and the places for the goals, the intent, the
product definition, the requirements and the tickets.

Acceptance:

- The method's own verification of the definition file passes.
- The selected method release is installed and verified.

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
does not change, move or delete a file that was there before it ran, other than
adding to an event log that is already there. Over an existing system, the
definition file names the places where that system's files already are.

Acceptance:

- After set-up on a folder with files, every other file that existed before is
  byte-identical and in the same place.
- Where a file that set-up would write already exists, set-up reports it and
  does not overwrite it.

From: product definition, "Set up", "an existing system, which is left where it
is"; intent, guard rail 2.

### REQ-SETUP-005 Set-up is recorded and can be run again

Set-up adds its events to the event log in the workspace. Running set-up again
on a workspace that is already set up changes no file other than the event log.

Acceptance:

- After set-up the event log is in the workspace, and its entries name the
  files set-up wrote, by path.
- A second run of set-up leaves every other file byte-identical.

From: intent, model and guard rail 6.

### REQ-SETUP-006 Set-up writes only in the workspace

Set-up writes inside the workspace. The one exception is installing the
selected method release where the method keeps its releases.

Acceptance:

- A record of the files written during set-up shows none outside the workspace
  and the method's release store.

From: intent, guard rail 4.

### REQ-SETUP-007 An agent in the workspace is told where the law is and how to run the product

Set-up runs the method's own agent bootstrap, which writes the method's block
into the agent instruction files the definition file names. Set-up adds to
those files the commands that start a run and show where the work stands. It
writes nothing there about how to do the work of a step.

Acceptance:

- An agent started in the workspace and asked in plain words to start a run,
  and to say where the work stands, does both with no other instruction.
- What set-up adds to those files is the same for every governed product.

From: product definition, "Set up"; intent, guard rail 7; intent, outcome "The
person using the product acts as a user of it."

### REQ-SETUP-008 An existing system is brought under the method by its first ticket

Where set-up finds a system with no specification, it opens a ticket to write
the intent and the product definition of what is there, from the existing
files, for the user to accept. No other ticket is built before that one is
done. The requirements are written as later tickets call for them: each ticket
adds the requirements of the part of the system it concerns.

Acceptance:

- Scenario S8 ends as it should.

From: product definition, "Set up" and "Ask".

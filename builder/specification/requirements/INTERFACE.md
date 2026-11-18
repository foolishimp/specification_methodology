# The interfaces

**Family**: REQ-INTERFACE-*
**Status**: Deferred
**Category**: Capability

These requirements cover how the user reaches the product and its workspace.

### REQ-INTERFACE-001 One library, instanced in four ways

The product's commands are functions of one library: to set a product up, start
a run, give an answer, show where the work stands and list the registry. The
library can be instanced in four ways:

- within a command-line program;
- within a program that serves the commands as tools an agent calls over the
  Model Context Protocol;
- as a service with an API;
- built directly into an application of the user's own.

The product comes with the first three: the command-line program first, and
the other two after the first build (goals, "First build"). All four give the same commands, take
the same inputs and return the same results. None holds a rule of the product:
each passes the command to the library and gives back what it returns. The
library is published with the product and documented for use.

Acceptance:

- For the first build: scenario S1 ends as it should driven from the command
  line, and the command-line program's code holds nothing but the passing of
  commands to the library.
- Each command, given in each way the product then offers on the same
  workspace, gives the same result.
- Adding the second and the third way changes no line of the library.
- The code of the first three holds no check, no decision and no step of a run.
- A small application that holds the library and nothing else of the product
  sets a product up and starts a run.

From: the product owner, 18 November 2026: "the core is a library, that it can
be instanced within a cli program, or an mcp program, or just pure api hence a
service, or accessed directly through the embedded library"; intent, outcome 5.

### REQ-INTERFACE-002 A workspace is named by a URI

The framework reaches the workspace only by the URI the user named, to read
and write files and to use git. The workspace may be on a mounted file system,
or reached through a service that gives access to one, and the framework
treats the two alike.

Acceptance:

- Scenario S1 ends as it should on a workspace on a mounted file system, and on
  one reached through a service.

From: the product owner, 18 November 2026: "its workspace is a URI"; intent,
guard rails 2 and 5.

### REQ-INTERFACE-003 The product is installed from a release, with instructions for users

The product is installed from a release, by one command. The release holds the
product's instructions for users: how to install it, set up a governed
product, write a ticket, start a run, give an answer and see where the work
stands. They assume no knowledge of the framework's source.

Acceptance:

- A person who has only the instructions installs the product and completes
  scenario S1.

From: goals, "First build"; intent, outcome 5.

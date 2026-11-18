# The interfaces

**Family**: REQ-INTERFACE-*
**Status**: Deferred
**Category**: Capability

This requirement covers how the user reaches the product.

### REQ-INTERFACE-001 One library, reached in three ways

The product's commands are functions of one library: to set a product up, start
a run, give an answer, show where the work stands and list the registry. The
user reaches every one of them in three ways: from a command line, as a tool an
agent calls over the Model Context Protocol, and as a call a program on the
user's machine makes. The three give the same commands, take the same inputs
and return the same results. None holds a rule of the product: each passes the
command to the library and gives back what it returns.

The library is published with the product and documented for use. The user can
build it into an application of their own, which then has every command
without the command line or an agent.

Acceptance:

- Each command, given in each of the three ways on the same workspace, gives
  the same result.
- Scenario S1 ends as it should when driven wholly in any one of the three
  ways.
- The code of the three holds no check, no decision and no step of a run.
- A small application that holds the library and nothing else of the product
  sets a product up and starts a run.

From: the product owner, 18 November 2026: "a core library and shell functions
accessed through the 3 interfaces" and "i can compile it into my own
application"; intent, outcome 5.

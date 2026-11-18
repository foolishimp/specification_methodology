# Show

**Family**: REQ-SHOW-*
**Status**: Deferred
**Category**: Capability

These requirements decompose "Show" in
[the product definition](../PRODUCT.md#what-the-product-does).

### REQ-SHOW-001 The user can ask where the work stands

The user can ask where the work stands. The answer names, in the graph's own
names, the vectors that are closed, the vector that would run next, and
anything that is waiting for the user. It lists the tickets and says which is
being built. For that ticket it names every asset changed since the user
confirmed the ticket's node and how many lines of each, and gives the sessions
and attempts so far, how long each took and what each reported that it cost. For a run that stopped, it
gives the vector, the reason and where in the workspace the findings are.

When no run is under way, the framework works the answer out by running the
checks. While a run is under way, the answer is what the event log last
recorded, and it says so.

Acceptance:

- With no run under way, the answer agrees with what a person finds by hand
  from the graph and the workspace.
- A person who has not read the framework's source can say from the answer
  what is done, what is next and what is asked of them.
- After scenario S4 the answer names the assets the ticket changed, and no
  others.

From: product definition, "Show"; intent, guard rail 3; intent, outcome "The
person using the product acts as a user of it."

### REQ-SHOW-002 The answer comes from the workspace

The answer is worked out from the graph, the workspace and the event log, all
of which are in the workspace. The framework keeps no other store for it.

Acceptance:

- A copy of the workspace folder, on another machine with the product
  installed, gives the same answer.

From: intent, guard rail 4; intent, outcome "The result can be verified from
the workspace alone."

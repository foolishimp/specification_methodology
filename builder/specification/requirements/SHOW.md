# Show

**Family**: REQ-SHOW-*
**Status**: Deferred
**Category**: Capability

This requirement decomposes "Show" in
[the product definition](../PRODUCT.md#what-the-product-does).

### REQ-SHOW-001 The user can ask where the work stands

The user can ask where the work stands, at any time. The answer names, in the
graph's own names, the vectors that are closed, the vector that would run next
and anything that is waiting for the user. For each asset the user gave to ask
for work, which under the method's graph is a ticket, it says whether the work
is done, in work or waiting. For the one in work it names every asset changed
since the user confirmed it and how many lines of each, taking the earlier
content from the workspace's history. From the event log it gives
the sessions and attempts so far, how long each took and what the agent
reported each cost, in tokens or money, where it reports any. For a run that
stopped, it gives the vector, the reason and where in the workspace the
findings are.

Asking runs no check, starts no session and changes nothing in the workspace.
Where an asset has changed since its vector closed, the answer says so, and
that its checks have not been run since.

Acceptance:

- The answer agrees with what a person finds by hand from the graph and the
  workspace.
- A person who has not read the framework's source can say from the answer
  what is done, what is next and what is asked of them.
- After scenario S4 the answer names the assets each ticket changed, and no
  others.
- Asking leaves every file in the workspace byte-identical.

From: product definition, "Show"; intent, guard rails 3 and 4 and outcome 5.

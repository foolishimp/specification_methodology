# Reference-frame basis

Identity: `urn:stdo-builder:frame-basis:1`.
Scope: all work on the product whose definition is
`urn:stdo:product-definition:stdo-builder`.

## Method

Work follows the method release selected in the
[definition file](../stdo_builder.json). The method's default flow for software
work (`standards/SDLC_DEFAULTS.md`) is selected. The method's optional
arrangement of an Executive with workers and reviewers is not adopted: there is
no coordinating agent and no standing arrangement of workers and reviewers.

## How the product is specified and built

The requirements state the product's functions as algorithms and process
flows. Its scale, costs and limits are stated apart, as parameters.

The design chooses, for each algorithm and flow, a computational algorithm
from a prescribed set, and says why that choice meets the parameters. It
invents none where the set has one that fits.

The technology stack is bound last, in the build tenant's design. No
specification page names one.

A build is correct when it returns what each algorithm returns.

## Roles

| Role | Does | Does not |
|---|---|---|
| Product owner | Writes or approves every sentence of the intent and the product definition. Accepts requirements and designs. Decides each loan. Makes the human decisions a step calls for. | |
| Executive | Coordinates the work and answers to the product owner for its compliance: with the requirements, with the prescribed set of computational algorithms and with the layers of the design. Has a reviewer check compliance at the end of each phase, and takes back a verdict and the exceptions only. | Write or review the work itself. Accept on the product owner's behalf. |
| Writer | One at a time. Writes within the territory a task names, inside `builder/` only. | Change the intent or the product definition. Accept its own work. |
| Reviewer | Reads a finished piece of work that it did not write, at the end of a phase. States what it tested the meaning against. | Repair what it reviews. Stand in for the product owner's acceptance. |

## Acceptance

A specification page is accepted only by the product owner's own statement. A
review is advice to the product owner. A check of form is reported as a check
of form.

A request to plan or to close work gives no licence to change the goals, the
intent or the product definition. A writer who finds that a task needs such a
change says so first and stops.

## Progress and weight

Progress is stated as what a user can now do with the installed product, by
scenario. A count of tests, tickets, commits or reviews is not progress.

One ticket is in work at a time, on one line of the repository.

A rule, a role or a record is added to this page only with what it protects and
what it costs. One that no longer protects anything is removed.

Nothing from a scenario's sample product enters the intent, the product
definition or the requirements.

## Work records

Tickets are kept under `.ai-workspace/tickets/` and commentary under
`.ai-workspace/comments/<author>/`. Commentary is not law.

## Not yet covered

Release, installation and qualification of the product have no frame yet. They
are added when the first build is done.

## What makes this page stale

A change to the intent, to the product definition or to the selected method
release. The page is then read again against them before further work.

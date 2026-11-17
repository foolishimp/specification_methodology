# STDO Builder

## Product Position

STDO Builder is a governance framework over an LLM agent. One person uses it to
set up a product under the method and to have the agent build that product
reliably.

Identity: `urn:stdo:product-definition:stdo-builder`.
Bounded context: `urn:stdo-builder:bounded-context:governed-construction`.

The method's outcome-driven development profile describes a product as a
declared graph, and names a runtime that governs how the graph is traversed.
STDO Builder is that runtime, together with the method's own work expressed as
a graph and the means to set a product up under it.

## Product Terms

- **Method.** The selected release of specification, ticketing, design and
  outcome-driven development that a governed product is built under.
- **Governed product.** A product set up under the method. Its files live in
  one workspace.
- **Workspace.** The folder that holds a governed product. It is mutable, and
  it is the truth about the work.
- **Asset.** A declared, typed part of the workspace, such as the requirements,
  the design or the code.
- **Graph.** Nodes and vectors. A node names an asset and the state it must be
  in. A vector is an allowed transition between nodes. It declares the assets
  it needs, the asset it produces, and the checks that decide whether it is
  done.
- **Step.** One traversal of one vector.
- **Agent.** The LLM agent. It does the work of a step. How it does that work
  is its own.
- **Framework.** The deterministic part. It finds the vectors that may run
  next, starts the agent on one step, runs the vector's checks against the
  workspace, and records what it decided.
- **Graph function.** A named program that realises a vector.
- **Higher-order graph function.** A graph function that composes other graph
  functions.
- **Graph language.** The notation in which graphs and graph functions are
  written and published.
- **Registry.** The published list of graph functions the framework may run.
- **Event log.** The framework's record of its own events. It is kept in the
  workspace and is only added to.
- **User.** The person who sets up a governed product and says what is to be
  built or changed. Where the graph calls for a human decision, the user makes
  it.

## Goal Model

Goals name the current wave of work and are kept in `GOALS.md`. A goal orients
work; it is not a requirement.

## Product End State

A person who is not a software engineer changes the specification of an
existing governed product, and the framework has the agent build that change
reliably. The governance does not depend on which agent does the work.

## Current Product Definition

1. **Set up.** The user sets up a governed product: a workspace with the method
   selected and the method's graph in place.
2. **Build.** The framework traverses the graph one step at a time. For each
   step it gives the agent references into the workspace. When the agent
   returns, the framework runs the vector's checks against the workspace as it
   is now.
3. **Resume.** A run that stops is resumed from the workspace as it stands.
4. **Show.** The user can see where the work stands, from the workspace and the
   event log.

One agent works in one workspace, one step at a time.

## How this product reads the method

Where the method's wording admits more than one reading, this product takes
these:

- Where the profile names its runtime, this product's framework is meant.
- "An immutable ledger and event log record the admitted work": the record is
  the event log in the workspace. It names files in the workspace and holds
  none of their content.
- "Current state is a projection over constructive history": this is the
  framework's own state, meaning where the traversal stands. The state of the
  work is the workspace as it is now.
- "Prove the vector closed": a vector is closed when its checks pass against
  the workspace as it is now. The event records that decision; it is not the
  proof.
- "Retry and correction control": the framework may run a step again over the
  workspace as it stands. It never rolls the workspace back.

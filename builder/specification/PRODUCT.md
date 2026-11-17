# STDO Builder

## Product boundary

Identity: `urn:stdo:product-definition:stdo-builder`.
Bounded context: `urn:stdo-builder:bounded-context:governed-construction`.

STDO Builder is the runtime that the method's outcome-driven development
profile calls for: the part that governs how a declared graph is traversed. It
comes with the method's own work expressed as a graph, and with the means to
set a product up under it.

The purpose, the model and the guard rails are stated in the
[Intent](INTENT.md) and are not restated here. The method release is selected
in the [definition file](../stdo_builder.json). How work on the product is done
and accepted is in the [reference-frame basis](REFERENCE_FRAME_BASIS.md).

## Terms

Workspace, agent, framework and event log have the meanings the Intent's model
gives them.

Graph, node, vector, graph function and traversal have the meanings the
method's outcome-driven development standard gives them in its section 5. In
plain words: a node names an asset and the state it must be in; a vector is an
allowed transition between nodes; a graph function is a named program that
carries out a vector.

This product adds:

- **Governed product.** A product set up under the method. Its files live in
  one workspace.
- **Asset.** A declared, typed part of the workspace, such as the requirements,
  the design or the code.
- **Step.** One traversal of one vector by the agent.
- **Higher-order graph function.** A graph function that composes other graph
  functions.
- **Graph language.** The notation in which graphs and graph functions are
  written and published.
- **Registry.** The published list of graph functions the framework may run.
- **User.** The person who sets up a governed product and says what is to be
  built or changed. Where the graph calls for a human decision, the user makes
  it.

## What the product does

1. **Set up.** The user sets up a governed product: a workspace with a method
   release selected and the method's graph in place.
2. **Build.** The specification of a governed product says what that product
   should be. The rest of the workspace is what it is so far. The framework
   traverses the graph one step at a time until the two agree. For each step it
   finds the vectors that may run next, starts the agent on one, runs the
   checks that vector declares, and records its decision in the event log.
3. **Change.** The user changes the specification. It then describes a state
   the workspace is not yet in, and the framework builds the difference.
4. **Resume.** The framework continues a run that stopped.
5. **Show.** The user can see where the work stands.

One agent works in one workspace, one step at a time. One person uses the
product, on their own machine. The framework does not depend on which LLM
agent does the work.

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

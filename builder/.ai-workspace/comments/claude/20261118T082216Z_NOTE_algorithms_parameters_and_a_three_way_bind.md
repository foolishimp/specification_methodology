# Algorithms, parameters and a three-way bind

**Type:** NOTE. Commentary for the product owner, not law.
**Author:** claude (Fable 5.2) · 18 November 2026
**Source:** the owner's words of today, and the product page of his
`computational_calculus` project, transcribed from four photographs in
`20261118T082216Z_SOURCE_computational_calculus_product_page.md` beside this note.

## The owner's words

"its more about my changed philosophy to building software, i want to define
the application (aka business functions) as algorithms and process flows, i
want to identify the parameters of the business architecture e.g. 1million
records in 5 mins, 100k observers etc. I then have a prescribed set of
computational algorithms, and then do a three way bind between the business
algorithms, computational algo & the tech stack"

## The philosophy, in four statements

1. **The application is its business functions, stated as algorithms and
   process flows.** An algorithm takes named inputs to an output. What it
   returns is its meaning, and the one test of everything built from it.
2. **The business architecture is stated as parameters.** How much, how fast,
   for how many: a million records in five minutes, a hundred thousand
   observers. These are stated beside the algorithm, not inside it.
3. **The computational algorithms are a prescribed set.** They are known ways
   to compute, each with rules for how it may be combined and rewritten, and a
   stated condition for what each rewrite preserves. They are chosen from, not
   invented for each product.
4. **Building is a three-way bind.** A business algorithm, with its
   parameters, is bound to a computational algorithm that can meet them, and
   that is bound to a technology stack that can run it. A stack is correct when
   it returns what the business algorithm returns, within any tolerance the
   parameters allow.

## How this differs from the graph the draft assumes

The draft's graph for the method runs: intent, product definition,
requirements, design, tests, code. Design there is written by an agent from the
requirements, with nothing prescribed.

| | The draft's graph | This philosophy |
|---|---|---|
| What the product is | Requirements in prose | Algorithms and process flows |
| How much and how fast | Mixed into the requirements | Parameters, stated on their own |
| Design | An agent writes it | A choice from a prescribed set, by rule |
| The stack | Chosen in the design | Bound last, and replaceable |
| The test of correctness | Tests written from the requirements | The algorithm's own value |

## What it means for STDO Builder

- **The framework does not change.** A graph is data. This philosophy is a
  different graph, with different nodes: algorithms, parameters, the chosen
  computational algorithm, the binding. The draft's scenario S6, a graph that
  is not the method's, is the proof that the framework can carry one.
- **The method's graph may change.** Whether the graph that comes with the
  product is the draft's six nodes or this one is the owner's decision. It
  changes the family "The method's own work as a graph" and nothing else.
- **The prescribed set is not Builder's.** It belongs to the
  `computational_calculus` project. Builder would refer to it, never copy it.
- **Builder is itself an example.** Its business algorithm is the traversal of
  a graph. Its parameters are one address space, one session at a time and a
  small bounded cost for each step. Its computational algorithm is the term
  language of the graph language. Its stack is the build tenant's choice.
- **A scenario this would add:** a small product stated as one algorithm and
  its parameters is built to a bound stack, and its output equals the
  algorithm's value.

## Open

- I have read the product page only, not the calculus itself or its
  requirements. They are on the owner's other machine.
- Much of that page concerns data volumes, change rates, tiers and labels.
  Which of it the first build of Builder needs is not settled.

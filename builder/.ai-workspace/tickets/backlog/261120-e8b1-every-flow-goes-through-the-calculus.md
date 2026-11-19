# Every flow goes through the calculus

- kind: feature
- from: the product owner, 20 November 2026: "all lawful flows must go
  through the calculus"

The design page `build_tenants/typescript/design/CALCULUS.md` gives eight
combinators and eleven laws, and writes each flow as one term. Today that page
describes the flows. Nothing makes a flow be one of its terms.

1. The combinators that sequence, decide, repeat and hold are one module of
   the kit. A flow is built from them and from the services, and uses nothing
   else of Effect to do so.
2. The build's checks refuse a flow that is built any other way.
3. A check reads the event log each scenario leaves and refuses one that the
   flow terms of the page do not allow.
4. Where the code and a term of the page differ, one of them is corrected, and
   the page says which.

## Acceptance

- Every scenario that passes today still passes.
- A flow written outside the combinators fails the build's checks, shown by a
  planted break.
- An event log with an event out of order fails the check of item 3, shown by
  a planted break.

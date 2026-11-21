# Induction chooses the graph

- kind: feature
- class: requirement_reprice
- enters: requirements

From the product owner, 21 November 2026: the special path of small work is a
hack and goes. "induction/initialisation over a workspace does a
triage/analysis then chooses the proportional and appropriate processes to
solve the problem - under the hood this should all be implementable with our
existing gtl/graph/HoG machinery"; "graphs are first class citizens and
recursive"; "induction drives the missing gap to be built, that's the
requirements change, I don't think I need a product change".

The requirements changed under the product owner's instruction of 21 November
2026, for his reading. The intent and the product definition are unchanged:
the product definition's first step, which settles where the ticket enters
and whether it is small work, stays true of induction.

The Executive's reading:

1. The first vector, `place-ticket`, is `induct-ticket`: one session, its
   packet, a computed check and the user's confirmation. No session is added.
2. Induction writes on the ticket the method's triage (kind, class, the node
   the work enters at, the node it ends at, how much it touches) and one term
   of the graph language over the registry's entries. The `small` field goes.
3. The induction's packet lists the registry: each entry's name, needs,
   produces and purpose. Each purpose says when the entry fits.
4. One computed check of the term, read through the constructors: each name
   is in the registry; each entry's needs are met by the workspace or by an
   entry before it; the term ends at the node the triage says. A term that
   fails is a no with its findings.
5. A run carries out the ticket's term. The conditions of small work go
   (D109, D110, D117; D118 dissolves). The simplest ticket is not inducted
   and keeps the default. Nodes made of parts (D108) stay.
6. A term may name the induction itself only if that falls out; otherwise the
   check refuses it, for the product owner. The session limit is the only
   bound.
7. The graph calculus on paper (design, CALCULUS.md section 10), each law
   tested; `round(t)` steps on what the ticket's term denotes; the check of
   the event log refuses a session the term does not name.

Acceptance:

- Hello from an empty workspace takes four sessions: the induction, the
  specification, the build and one evaluation.
- A term of the six single-asset functions takes them one by one, and a term
  that ends at the specification builds nothing after it.
- `pnpm check` passes, and the definition verifies.

## State, 21 November 2026

In progress: built by a writer under the Executive (D120 to D131), not yet
reviewed or committed. Open for the product owner: D123 (the default leaves
out the two steps), D124 (nested induction refused), D126 (the proportion
line on every packet), D130 (REQ-FLOW-008's acceptance amended), D131 (his
own graph and registry need the change by hand).

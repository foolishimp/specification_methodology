# Proposal: algorithms, parameters and the three-way bind as method law

**Type:** PROPOSAL. Commentary for the product owner and the holder of the pen
for the common standards. Not law, and no standard is changed by it.
**Author:** claude (Fable 5.2) · 18 November 2026
**Read against:** the installed release 3.1.0-rc.2: SPEC_METHOD §2 and §11,
FOUNDATIONS §2 "Accounts of a construction", ODD §5 and §11.3. I read §11 and
the Foundations passage in full, and the other sections by their headings.

## The owner's words

"i want to define the application (aka business functions) as algorithms and
process flows, i want to identify the parameters of the business architecture
e.g. 1million records in 5 mins, 100k observers etc. I then have a prescribed
set of computational algorithms, and then do a three way bind between the
business algorithms, computational algo & the tech stack"

"i would like to make this cannonical within STDO - its part of spec method and
outcome driven develoopment"

## What the method already says

Most of this is in the method now, as a permitted shape:

- FOUNDATIONS §2 keeps three accounts of a construction apart: the steps, what
  the data means, and how it is carried out.
- SPEC_METHOD §11 has the chain: the requirements calculus, a declared
  computational calculus, an execution environment, and a binding in two parts
  that joins them. Rule 5 lets a computational calculus be reused. Rule 3 asks
  for a unit and a boundary on every measure.
- ODD §11.3 says the catalogue of graph functions is published.

## What is missing

| | Missing today | Proposed | Where |
|---|---|---|---|
| A | Nothing says in what form the WHAT is stated | Where a product computes, its functions are stated as algorithms, each from named inputs to an output with its laws, and as process flows. Prose obligations remain for what has no algorithm | SPEC_METHOD §2 |
| B | Volumes, rates and service levels have no place of their own in the WHAT | They are stated as parameters, beside the algorithms and never inside them, each with its unit and boundary | SPEC_METHOD §2, pointing to §11 rule 3 |
| C | A tenant declares a computational calculus; nothing says it is chosen from a set | Where a published set exists, the tenant chooses from it and records why the choice meets the parameters. A change of plan states what it preserves | SPEC_METHOD §11 rules 1 and 5, pointing to ACTIVATION §4 Refinement |
| D | The test of a realisation is "the obligations decide fitness" | For an algorithm, the realisation returns the algorithm's value, or a value within a tolerance the parameters state | SPEC_METHOD §11 rule 4 |
| E | The binding is described in two parts | Name it as one bind of three things, made last: algorithm with parameters, computational algorithm, stack | SPEC_METHOD §11, terms |
| F | Nothing ties graph functions to the computational calculus | The published catalogue of graph functions is where a product's computational algorithms are declared, with the effects each may have. A refusal is an answer and is not retried; an operational failure may be | ODD §5 and §11.3 |

## Decisions that are the owner's

1. **Required, or the default?** "Canonical" could mean every product must
   state its WHAT this way, or that this is the method's default form and a
   product may say why it departs. I recommend the default: §11 lets a human
   process be a realisation, and not every obligation is an algorithm.
2. **Who edits.** Codex holds the pen for the common standards and returns on
   23 November. I have not edited them.

## Limits on the edit, from earlier rulings

- The method names no product built with it. The owner's calculus project is
  an example of a published set, as the ledger is an example of a tool.
- The standards hold about 270,000 words. A to F should add a few hundred, as
  pointers to what §11 and ACTIVATION already own.
- This changes what the method requires, so it re-enters at the method's
  requirements, not at its wording.

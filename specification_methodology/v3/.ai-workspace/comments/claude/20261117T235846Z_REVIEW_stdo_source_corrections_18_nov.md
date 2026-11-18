# Review: two corrections to the STDO source, 18 November 2026

**Type:** REVIEW. Commentary for the product owner, not law.
**Reviewer:** claude (Fable 5.2). I wrote neither correction and am a different
model family from their author. I wrote the defect report the first one
answers, so I am not neutral about it.
**Basis:** `urn:stdo:product-definition:stdo-3` on `stdo://releases/v3.0.4/`,
manifest `102817a3…dda9f95b`, verified installed and valid.

## Subjects

| | Self-contained method | Product template |
|---|---|---|
| Work record | `.ai-workspace/work/STDO_SELF_CONTAINED_2026-11-18/` | `.ai-workspace/work/STDO_PRODUCT_TEMPLATE_2026-11-18/` |
| Frozen candidate | `CANDIDATE.json` `25a23d84…`, 40 files | `CANDIDATE.json` `06e52435…`, 3 files |

Both candidates equal the current source, file for file. Neither is committed.

## Result

- **Self-contained method: not complete.** The name removal is correct in the
  standards. Two lines of the same kind were missed (finding 1). The larger
  matter is a choice the correction made without asking: it kept the ledger
  design in the method and made it answer to the workspace (decision A).
- **Product template: satisfied** against the owner's two rulings. The wording
  I misread is still in the owning standard (finding 3).
- **The two earlier "satisfied" results** came from one sub-agent of the
  author. This is the first review by another model family.

## What I tested the meaning against

The owner's words: "it should never reference downstream systems built on it,
thats a circular dependency"; "it cannot do that and must be self contained
within stdo"; "product does the future state definition of the product"; "goal
is more like the current epics being worked one"; "spec method asks us to
define a single truth surface". For decision A only: his statement of
17 November that proof and evidence live in the workspace.

## Verified

- No whole-word use of ABG, GTL, HoG, worksite or ABIogenesis in the 24
  standards and 13 generated frames, nor in templates, schemas or examples.
- All 13 frames regenerate with no drift.
- The clauses my report named are changed (§10, premise I2, §11.5 and its
  title, A1a), and so are A1, A1b and A16. A stale ledger no longer outranks
  the workspace.
- No live link into the corrected ODD file points at a renamed heading.
- I read all 150 changed passages of the six standards in before-and-after
  form, and §11.5, A1 to A1b and A13 to A16 in full.

## Findings

Severity runs 1 (worst) to 5, the scale the author's review brief used.

| # | Sev | Where | Finding | Repair |
|---|---|---|---|---|
| 1 | 4 | `PRODUCT_DEFINITION.md:347`, `templates/README.md:72` | Both name `.genesis`, the folder ABIogenesis installs itself into. Each rule has meaning only to a reader who knows that product, which the correction's own new PROFILES §1 rules out ("rely on those products' source, specifications or behaviour to supply a rule's meaning"). Its check looked for four words only. | Two lines |
| 2 | 4 | `plugins/spec`, three files | The shipped plugin says "worksite" eight times. The standards no longer use or define the word. The work record declares plugins out of scope; a release cut from this source ships both vocabularies. | Eight words |
| 3 | 3 | `SPEC_METHOD.md:216`, also 878 and 1109 | The owning rule still says the Product page "defines the current product realisation of the mutable source project". I read "current" there as "what exists now" on the Builder page, and my report carried that error into the author's first template candidate. The correction changed the template and its guide and declared "no intended change to the owning law". The owner's ruling is now stated only in a starter and a README. | Three sentences; decision B |
| 4 | 5 | `ODD.md` premise I2, A1a | "mutable workspace" became "persistent workspace" (three uses, now one). | Owner's word |
| 5 | 5 | `ODD.md` | "truth" still names six surfaces: workspace, runtime, closure, traversal, replay and model. | With decision A |
| 6 | 5 | `specification/requirements/README.md:52` | The new requirement cites a run-scoped work record as its source and narrates the repair. No other requirement in the file cites a work record. | One paragraph |

## Decisions that are the owner's

**A. Does the method keep the ledger design?** After the correction, §11.5D
still requires an immutable ledger that records "observed deltas, file refs,
digests, execution evidence, obligations, claims, evaluator inputs and
outputs" (A1a), and requires every decision to be reproducible from the event
log, that ledger and other recorded carriers; the workspace is not among them
(A13). An observation still counts only once it is in the ledger: "Unadmitted
observations … never become traversal decisions by themselves" (A1b). Thirteen
typed carrier and function names remain (114 uses), with a 16-step
"constitutional equation" and the command names `start`, `iterate` and `next`.
The three names I traced entered the method in May 2026, at version 1.6.0, so
they are the method's own text and not a reference to ABIogenesis.
ABIogenesis's source uses all thirteen.

*Recommendation revised the same day, after the owner asked whether the ledger
is a generic tool for LLM work.* It is, and the core already states it.
Principle P4b in FOUNDATIONS has each step record the "judgments, residuals,
observations and authority decisions" that the next actor cannot recover, with
"evidence by reference", and says an observation "reproducible from declared
sources is re-acquirable and is not one".

The ODD ledger goes past that rule in three ways. It calls every
"closure-relevant callout" a step-produced fact (`ODD.md:128`), so it records
what can be re-read from the workspace. It makes the ledger the only route
from the workspace to a decision. It fixes one runtime's names and equation.

So the choice is not to keep or cut the ledger. I recommend bringing §11.5D
back inside P4b: record judgments and decisions, hold evidence by reference,
and let an evaluation read the workspace. The typed names and the equation go
to whichever product builds a runtime, as the correction's own PROFILES §1
says: "Concrete implementation selection and bindings belong to the consuming
Product." As I read it, the over-reach is the method-level form of what the
owner on 17 November called "this incorrect understanding" when he found it in
ABIogenesis; he has not ruled on it for the method. Nothing waits on it.

**B. Put the Product ruling in SPEC_METHOD §2** (finding 3), so the template
follows the rule and not the other way round.

## How the corrections were reviewed

Contract 04:01, candidate frozen 04:09, review posted 04:16. Template:
candidate 04:25, review 04:27. Both reviews are by the same sub-agent of the
author, on the author's brief, which named "conservation of still-required
graph, admission, evidence, replay" as what to assess. So keeping the ledger
design was a premise of that review, not a question put to it. It disclosed
that it was same-family.

## Beside the subject

- `specification/GOALS.md:311` to 318, "Historical ABG Case Inputs", links two
  files in the ABIogenesis checkout. They left the disk in the mothball of
  18 November. Only one, the handoff of 2 October, is in that repository's
  history at `main`. The other, my post-mortem of 20 September, was ignored by
  git and is lost. (Corrected on 18 November: this entry first said both were
  in the history.)
- `requirements/PRINCIPLES.md:104` names HoG; `STDO_3_0_1.md:88` names GTL.
- STDO Builder is not affected: it is pinned to 3.1.0-rc.2. On a later cut from
  this source its override of ODD stays, since A1a conflicts with its guard
  rails 5 and 6.

## Limits

- The owner's instructions to the author are as the work records quote them. I
  did not see that conversation.
- I did not read all 1,859 lines of ODD, nor any unchanged standard.
- I did not establish when ABIogenesis first used the carrier names.

A change to a candidate file, or to a ruling quoted here, voids this result.
Findings 1, 2, 4 and 6 return to the common pen as repairs. Decisions A and B,
and with them findings 3 and 5, return to the product owner.

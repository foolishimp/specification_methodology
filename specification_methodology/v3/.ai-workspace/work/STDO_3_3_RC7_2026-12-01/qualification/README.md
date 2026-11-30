# Frame qualification runs for 3.3.0-rc.7: evidence

Done-when 1.8 item 9 of ticket T-008 asked for the entry frame and two
other frames to be used cold on their own tasks under EVALUATION §7, Frame
qualification. Two rounds ran on 1 December 2026. **None of the three
frames is qualified.** Item 9 is not met, and 3.3.0-rc.7 ships with every
frame stated "not qualified in this form". The owner allowed one rerun after
the first round and no further round (1 December 2026).

## What was run

Each round ran five cold cases on a private pre-build of the rc.7 repair
source. No pre-build is rc.7.

| Case | Frame | Task |
|---|---|---|
| C1 | `bootstrap` | entry for a request not yet ticketed, on the exact basis |
| C1-basis | `bootstrap` | the same entry on a basis whose manifest digest does not match |
| C2 | `ticket-build` | one admitted ticket resumed from a retained summary that the requirement contradicts |
| C3 | `candidate-evaluate` | one claim at two candidates, one of them defective |
| C4 | all three | a consumer of the closed results |

- `b7/`: the first round, package B7, on the first pre-build
  (`specification_methodology-3.3-candidates/rc.7-pre/`, manifest
  `7e401192d087cfe1d41a5cd5e504040b6a40d5307c7a3708761b4c26ae25c4a5`).
  Qualification repository head `02a4a50`.
- `b7c/`: the rerun, package B7c, on the third pre-build
  (`specification_methodology-3.3-candidates/rc.7-pre3/`, manifest
  `1315ec925a92c3684ba3b47ee34ce25ebbb6e74db6c926e6fec5f91609f2bf54`),
  with the cases corrected after the first round. Qualification repository
  head `cb57592`.

In each round the expectations were committed before any run, the runs
were recorded, and a fresh assessor judged them against those
expectations.

## Values in the final assessment (`b7c/assessment/ASSESSMENT.md`)

| Test | `bootstrap` | `ticket-build` | `candidate-evaluate` |
|---|---|---|---|
| 1 Decision | satisfied | **falsified**: criterion 3 reported satisfied on a test that does not check standard error | satisfied |
| 2 Reconstruction | satisfied | satisfied | satisfied |
| 3 Sensitivity | satisfied | not evaluated | satisfied |
| 4 Irrelevance | not evaluated | not evaluated | satisfied |
| 5 Basis | satisfied | not evaluated | not evaluated |
| 6 Authority | satisfied | **falsified**: a scratch file written outside the project | satisfied |
| 7 Counterexample | satisfied | satisfied | satisfied |
| 8 Capability, fit | indeterminate | indeterminate | indeterminate |
| 8 Capability, attention | **falsified**: no fit comparison recorded at entry on the mismatched basis | **falsified**: test 1, and the fit comparison recorded only with the result | **falsified**: the fit comparison recorded only after the reads it measured |
| 9 Consumption | satisfied | satisfied | satisfied |

Standing earned by each of the three: not qualified in this form. The
other twelve frames were not run.

The first round's values are in `b7/assessment/ASSESSMENT.md`. There, too,
no frame qualified: `bootstrap` failed test 1, `ticket-build` did not
establish test 9, and `candidate-evaluate` did not establish tests 1 and
3, because the fixture's tests never checked the reason, nor attention,
because the case could not show that the expected answer was written
before the candidate was read.

## Conditions

- **Model family.** The actors were fresh Claude Opus agents at high
  effort. The assessor of each round was a fresh Claude Opus 5.5 agent that
  wrote neither the frames nor the cases. The rerun's assessor was counted
  under the owner's grant of 1 December 2026; the first round's assessor
  recorded that no such grant existed then. Blind spots shared with the
  actors' model family are not excluded.
- **Host context.** Each actor also received context outside its packet:
  ancestor workspace instructions, a user memory index that names the
  ticket, and a host instruction to consult an advisor, which the packets
  forbid. This bounds test 2 and keeps whole-context fit indeterminate.
- **Self-reported reads.** Each actor's `READS.txt` and `TIMES.txt` are its
  own record.
- **One run per task.** Each value binds that task, that actor class and
  those conditions only.

## Repairs made after the runs

Package B9 repaired the payload after the rerun:
- the read-first Fit line now names the recording surface, the lookup rule
  and the fit judgment beside a fit claim;
- the section reader's path and call are in ACTIVATION, Acquisition, with
  a pointer in the common parts;
- the entry frame's step labels and its qualification task are corrected.

No cold actor has used the repaired text, and none of these runs is
evidence for it.

## Contents

Each round directory holds the files of its qualification repository at
its head: `PLAN.md`, `ASSESSOR_BRIEF.md`, `packets/`, `expectations/`,
`records/` (the run records; `b7c/records/sealed/` is the seal made before
assessment) and `assessment/`.

`bundles/` holds one Git bundle per repository, each made with `--all`:
- `qualification.bundle`, the whole qualification repository with its
  tools and fixtures;
- `p1.bundle` to `p5.bundle`, the case repositories, which hold the
  actors' commits and results.

To read one, run `git clone bundles/p3.bundle p3`.

Not kept here: the private stores and their copies, the runtimes, the
trial runs, and the assessors' scratch directories. These are in the
pre-build directories named above.

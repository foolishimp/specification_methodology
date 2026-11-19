# Evaluation of the design: findings of the first use on itself

Subject: `build_tenants/typescript/design/` as it stands in the checkout's
working tree. `CALCULUS.md` and `DECISIONS.md` are changed on top of
`d3139cb` and not committed. The change holds D79 to D83, the `set-up`,
`step`, `evaluate` and `answer` terms, and notes on D7, D38, D39, D41, D65,
D74 and D78. Judged as small work: on whether it covers the ticket's items and
no more.

Tested against:

- `specification/requirements/` as this ticket changed them: REQ-FLOW-001,
  REQ-FLOW-002 and REQ-METHOD-005 (`git diff 5c13358 HEAD`);
- the requirements the change touches and the ticket left as they were:
  REQ-FLOW-004, REQ-FLOW-005, REQ-FLOW-006, REQ-ALG-005 and REQ-ALG-007;
- the ticket `261120-9636-findings-of-the-first-use-on-itself`, with its
  placing.

What was done: the design's change, the requirements' change and the earlier
evaluation's F1 to F5 were read. The claims the design makes of the code were
tested by reading these files:

- `src/kit/three_way_merge.ts` (`isRepository`);
- `src/library/library.ts` (`opened`, and the folder made first);
- `src/services/files.ts` (`real`);
- `src/flows/step.ts` (the step's decisions, and the `given` record);
- `src/algorithms/open.ts` (`changed`);
- `src/algorithms/passes.ts` (`standingKeys`);
- `src/algorithms/brief.ts`;
- the method's graph, `src/method/graph.json`.

The tests were not run and nothing was built.

## Check of form

A grep of `REQ-[A-Z]+-[0-9]+`, with `REQ-HELLO-` left out, finds the same 43
names in the requirements and in the design. This is a check of form only. It
shows nothing about this ticket: each new decision names requirements that
were there before.

## Tested against the meaning

- **Item 1, against REQ-FLOW-002 and its new acceptance line.** D79 and the
  `set-up` term:
  - Set-up asks C13 for git's top folder (D33) before any write, and decides
    between three cases.
  - A folder below the top is refused with exit 2. The words name the
    repository and both kinds of folder the user may use.
  - A refused set-up writes nothing, not even to the log, so the folder and
    the repository stay as they were.
  - The cause D79 names is in the code. `isRepository` reads `--show-prefix`,
    so it calls a folder below the top no repository
    (`three_way_merge.ts:72`).

  Met, with F3. The earlier F1 is answered.
- **Item 2, against REQ-FLOW-006 step 3.** D80 and the `answer` term:
  - The answer flow gathers nothing. It finds the vector asked from the record
    that D74 keeps.
  - It reads the identities through C1, with no check. It writes the answer on
    them only where they equal the record's, and otherwise refuses the answer.
  - It then writes the record again with the answer, so `show` does not keep
    asking.
  - D74's gathering after the answer is marked superseded, and `CALCULUS.md`
    §9 item 1 is marked repaired.

  Met. The earlier F2 is answered.
- **Item 3, against REQ-FLOW-001.** This covers the new effect, the new
  sentence on a run that ends after a failed session, and the new acceptance
  line. D81:
  - C12 gives what the child printed, up to its deadline where it runs over.
    The sessions service gives it as `printed`, or why the session could not
    be started.
  - The step writes the last of each vector and kind at
    `.stdo-builder/local/printed/<vector>.<kind>.txt` in the checkout. Git
    ignores that place, and no snapshot holds it.
  - The log stays as D26 has it (REQ-FLOW-007).
  - Every ending of the run names the places.
  - The stand-in gains `print` and `fails`, for the acceptance test.

  The `step` and `evaluate` terms keep the output before `trespass` is asked.
  That is harmless, since no snapshot holds the file. Met. The earlier F3 is
  answered.
- **Item 5, against REQ-METHOD-005's new paragraph and its two new acceptance
  lines.** D83:
  - `traced` gains `others`. Names of a declared family found in `into` are
    taken out before the two sides are compared.
  - A declared family found in `from` gives `cannot`, so the run stops.
  - The families are in the memo's key, and a graph without `others` reads as
    before.
  - D78 is marked to be replaced once the installed release reads `others`.

  Met, with F2. The earlier F4 is answered. Its question on `REQ-VERIFY-` is
  put to the product owner in D83. It is the owner's to settle, and is no
  finding here.
- **Item 4, against REQ-FLOW-005 step 1, REQ-FLOW-004 step 4, REQ-ALG-005 and
  REQ-ALG-007.** The earlier F5 asked what happens in the step after a failed
  evaluation. D82 and the `step` term answer it by changing the order of every
  step whose asset is there and whose vector declares an evaluation. Not met:
  F1.
- **Item 6.** Not built here, as the ticket says. No finding.
- **No more than the ticket asks.** Apart from D82 (F1), each change repairs
  one item. The notes added to the older decisions point to the decision that
  repairs it.

## Findings

Severity is on the frame basis's scale.

### F1. Severity 2: a ticket can close at its entry vector with nothing built

Under D82's order, a ticket can close at the vector it enters by without a
working session, so its change is never built.

The trace below is for a ticket that is not small work and enters at the
design or at the tests. For small work, the brief says the asset is judged on
what the ticket asks.

1. The asset is there and the vector declares an evaluation. Its verdict
   record is an earlier ticket's, so no verdict stands. Every check passes.
   Under D82 the evaluation comes first.
2. The evaluating brief names no ticket (REQ-ALG-007; `EvaluationBrief` and
   `lines` in `brief.ts`). For work that is not small, it says nothing of what
   the ticket asks. An evaluator that finds the asset meets the requirements
   as they are says yes.
3. The verdict's identities are written at the standing keys. At the vector a
   ticket enters by, those keys hold the ticket (`step.ts:276`; `standingKeys`
   in `passes.ts`). So `changed` no longer names the ticket (REQ-ALG-005), and
   "a working session is needed" says no.
4. Neither write-design nor write-tests declares a decision
   (`src/method/graph.json`), so the user is not asked.
5. The vectors below have needs that did not change, and the ticket is not
   among their keys. So their verdicts and answers stand. `done` says yes, and
   the branch is merged with nothing built.

At write-code the user's decision is a way round: the user says no. At the
design and the tests the only way round is a change by hand.

This breaks two requirements:

- REQ-FLOW-005 step 1. It lists "the ticket is `changed`" as a cause of a
  working session. It does not add the qualifier "and the vector declares no
  evaluation", which it does add for a changed asset.
- REQ-FLOW-004 step 4: "The run builds from there".

D82's own test sets up this case: after the repair, the ticket gets no
working session unless the evaluator says no.

D82's note for the product owner names the mechanism: the cause "acts only
where no evaluation is declared". It does not name this consequence. The same
note says that the other reading of step 1 needs the requirements. That is a
question from the writer, not a ruling.

D82 also goes further than the ticket. Item 4 is a working session that
follows a failed evaluating session. D82 changes the first attempt of every
ticket at an entry vector that declares an evaluation.

In the run the ticket names, D82's own reading of the log found a different
cause. The working session after the failure followed the tests' `traced`
check, which is item 5. No verdict record was there, so `changed` was empty
(`open.ts:30`). With D83 that check passes, and D38's order would then have
made the evaluation again with no working session.

**For the product owner.** Choose one:

- The requirements say that an evaluation made first stands for a changed
  ticket, and that the evaluating brief at the entry vector names the ticket
  (REQ-FLOW-005, REQ-ALG-007).
- D38's order stays. The cause that D82 found at an entry vector is placed as
  a requirement change of its own.

What depends on it: the code and the test for item 4, the `step` term, and
the second ticket of scenario S4, which enters at the code.

### F2. Severity 4: a declared form can leave out part of this product's own family

D83 decides that "the requirements have" a family when a declared form finds a
name in `from`. A form that covers only part of one of this product's families
can find nothing there. One such form is `REQ-FLOW-9[0-9]+`.

The check then runs. It leaves names in that range out of `into`, where they
should make the check say no.

This breaks two sentences of REQ-METHOD-005:

- "A check that so declares a family the requirements have cannot be run."
- "Nothing in the design, the tests or the code names a requirement that is
  not there."

A repair is to test the family itself, the part between `REQ-` and the number,
against the families the requirements have.

What depends on it: the code and the test for item 5.

### F3. Severity 5: D79 does not say what is compared for a folder not yet there

D79 compares git's top folder with the workspace's folder by real path, using
`real`, which is `fs.realPath`. Where the folder is not there yet, `real`
refuses it, and D79 does not say what is compared instead.

One sentence would settle it. A folder not yet there lies below the top of any
repository that its nearest folder lies in.

What depends on it: the code for item 1. Without that sentence, the case may
end with exit 4 instead of as refused.

## Verdict

The verdict is no, and it rests on F1. F1 breaks no guard rail, but it breaks
REQ-FLOW-005 step 1.

The design covers items 1, 2, 3 and 5. It does not cover item 4 as the
requirements are written.

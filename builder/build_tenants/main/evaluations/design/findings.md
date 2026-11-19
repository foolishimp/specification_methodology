# Evaluation of the design: minor findings of the first build

Subject: `build_tenants/typescript/design/` as it stands in the checkout. The
change is D74 to D77 and the notes they add to D1, D17, D25, D40 and D68.
Judged as small work: on whether it covers the ticket's three items and no
more. Tested against `specification/requirements/` and the ticket
`261119-b20d-minor-findings-of-the-first-build`.

What was done: the requirements and the design were read. To test D76's claim
about `show`'s git calls, the code was read (`src/flows/show.ts`,
`src/flows/workspace.ts`, `src/kit/three_way_merge.ts`). The tests were not run
and nothing was built.

## Check of form

A grep of `REQ-[A-Z]+-[0-9]+` found the same set of names in the requirements
and in the design. Before the change the design lacked REQ-ALG-005,
REQ-INTERFACE-001, REQ-VERIFY-001 and REQ-VERIFY-003. The deferred REQ-ALG-013
and REQ-FLOW-009 are named in both. `traced` allows that: it requires only the
names that are not deferred, and it refuses a name the requirements do not
state. This is a check of form only.

## Tested against the meaning

- **D74 (item 1), against REQ-ALG-012.** The laws are "It starts no session
  and changes nothing in the workspace" and "Nothing it gives about a ticket is
  kept. Each is worked out when asked for". The input is `workspace`. `show`
  gathers nothing, so it runs no check and writes nothing: the first law is
  met. The record holds facts: identities, check results, conditions, and
  whether a verdict and an answer stand (`src/algorithms/facts.ts:29-60`). It
  does not hold what `stands` gives, and `stands` works the standing out on
  every call. REQ-FLOW-001 lets the framework write its own files ("What its
  checks found") and says these are "in the workspace". So when `stands` reads
  the record, it reads the workspace. That answers D74's note to the PO: the
  second law is met. The ticket's own words ask for this: "It reports from what
  the last run found." Met.
- **D75 (item 2), against REQ-FLOW-003.** The sentences tested are "exactly
  one of four ways", "Each ending is shown to the user in plain words, with
  what the user can do next", and the law "Where the framework cannot do what
  the graph declares, it stops and says so". A fault becomes refused before
  any step and stopped after one. It says what failed and what to do next, and
  it is logged as `run ended`. Met. D75 leaves out the race on main before the
  hold, the shared run id and the detached HEAD. That is correct, because the
  ticket's item 2 asks for none of them.
- **D76 (item 3), against REQ-ALG-012 and REQ-FLOW-003.** Without the gather,
  `show`'s remaining git calls are `for-each-ref`, `rev-list --merges`,
  `rev-parse` and `diff --numstat` (`src/kit/three_way_merge.ts:189-210`).
  `boardOf` reads files only. None of these writes an index, so the design's
  claim holds. It names the test the ticket's acceptance asks for. Met.
- **D77, against the vector's result** "says how each requirement that is not
  deferred is met, and names it". The vector's own `traced` check makes it
  necessary, so it is in scope. REQ-ALG-005 (D17) and REQ-INTERFACE-001 (D1)
  point to text that already said how. See F1 and F2.
- **No more than the ticket asks.** The placing said the design would not be
  re-entered. The step opened anyway, because `traced` said no. Once it is
  open, D25 ("on the content now"), D40 (the checkout's snapshot, exit 4) and
  D68 (the note on the race) would contradict the repaired code if they stood
  unchanged. The notes that supersede them, and D74 to D76, are what the three
  items need. Nothing else in the design is changed.

## Findings

Severity is on the frame basis's scale.

- **F1. Severity 4.** D77: "each scenario except the deferred S11 is a test of
  its own, `tests/s<n>.scenario.test.ts`". S12 (`SCENARIOS.md:143`) is not
  deferred, and `tests/` holds no `s12.scenario.test.ts`. QA-10 found S12
  unbuilt. The sentence is false as written. It is outside the ticket's three
  items and misleads only on S12. Repair: name S12 as not yet built, as D77
  already does for QA-14.
- **F2. Severity 5.** D77 calls itself "a repair of form only, and no meaning
  changes". Its sentences on REQ-VERIFY-001 and REQ-VERIFY-003 are new text on
  how those requirements are met.
- **F3. Severity 4.** D74 does not say what `show` gives for an active ticket
  whose checkout has no record. That happens to a checkout made before this
  repair, as this ticket's own is, and when a run is killed before its first
  gathering. `stands` then gives no `waits` (`src/algorithms/stands.ts:184`),
  but REQ-ALG-012 asks what an active ticket waits on. Starting a run gets
  round it in these cases. It does not in one more. D74 writes the record only
  when "a run's step gathers the checkout". A run can stop with no step: a
  condition gives cannot, `next` passes the vector by, and `done` names it
  (D16; REQ-FLOW-003 steps 4 and 6). On a ticket's first run that leaves no
  record, and every later run stops the same way. `show` still gives the last
  run's ending and why from the log, so the finding stays bounded.
- **F4. Severity 5.** D75 names "the step's vector" when the fault comes after
  the last step, in `done` or the merge (REQ-FLOW-003 step 6). It does not say
  which vector that is. Also, for the PO: REQ-FLOW-003's list of reasons for
  stopped names no fault, and D75 rests on the law "it stops and says so".
- **F5. Severity 5.** The new section's header says D68 is amended "as the
  placing offered". The placing offered that only on an answer of no, and the
  user answered yes. The amendment is needed anyway (see "No more than the
  ticket asks"). Only the header's reason is wrong.

No finding breaks a guard rail or is of severity 1 or 2.

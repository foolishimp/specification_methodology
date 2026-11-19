# Evaluation of the code: minor findings of the first build

Subject: `build_tenants/typescript/src`, `scripts` and `packaging` at HEAD
`30bafb6`, trees `09fc03f`, `ee1edc9` and `25e60d2`. The ticket's change is
the one `0b88d6a` made to `src/flows/` (gather, question, run, show, step,
workspace) and `src/library/library.ts`. Since the last evaluation the only
change is the user's hand change on main, `faf851e`, merged in `30bafb6`:
comments in `src/flows/setup.ts` and `src/services/checks.ts`, a split literal
in `scripts/compliance.test.mjs`, and the pattern of the code's naming check
in `.stdo-builder/graph.json`. `.stdo-builder/given/write-code.json` still
names the trees before it; that file is the framework's.

The meaning was tested against `specification/requirements/` (tree `f31806c`;
for this ticket REQ-ALG-012 and REQ-FLOW-003), the intent's guard rails, the
ticket and its acceptance, and design D74 to D76. It is judged as small work:
does the code cover the ticket's three items, and no more?

## The check of form

"The code names every requirement and no other" said no at the last
evaluation (its F1). That finding said only the PO could close it, and the
user's hand change does. With the new pattern `REQ-(?!HELLO-|VERIFY-)…`, an
`rg` search finds 39 names in the requirements and 38 in the code's places.
The one not named is REQ-ALG-013, whose section says "Deferred"
(`ALGORITHMS.md:293`); `stated` in `checks.ts:72-83` gives it that section,
so the check passes it over. The code names nothing the requirements do not.
This is my search, not the framework's run of the check, and it is a check of
form. `.stdo-builder/local/found/write-code.md` was written before the hand
change, so its "no" is stale. The verdict does not rest on this.

## What was run

- `sh build_tenants/typescript/tests/run.sh`: `tsc --noEmit` passes. Vitest
  gives 29 files and 377 tests, all passing. `compliance.mjs` reports 90
  modules against 43 requirements and no break. It exited with 0, and the
  checkout was left clean.
- The `rg` search above. `tests/measure.mjs` and the installed `stdo-builder`
  were not run.

## Tested against the meaning

- **Item 1 (QA-08), against REQ-ALG-012, "starts no session and changes
  nothing in the workspace", and D74.** `show.ts` calls no `gather`. For each
  active ticket it reads `.stdo-builder/local/found/snapshot.json` through
  `recordIn` and decodes it with `snapshotOf`. Nothing else uses `snapshotOf`,
  so no step reads the record in place of the workspace (guard rail 3).
  `gather` writes the record of a ticket's checkout each time it runs
  (`gather.ts:146-158`), beside its place and then renamed onto it. The answer
  flow gathers again after its commit (`question.ts:108-109`). The written
  form covers every field of `Snapshot`, `VectorFacts`, `Given` and
  `CheckResult`. It holds identities and results, not content (guard rail 5),
  under `.stdo-builder/local/`, which git ignores. Met.
- **Item 2 (QA-13), against REQ-FLOW-003, "exactly one of four ways", "it
  stops and says so", "with what the user can do next", and D75.** `run` has
  the type `Flow<Ran>`. Its outermost `Effect.catch` (`run.ts:141-147`) turns
  every `Fault` into an ending, and `faultWhy` covers all three members of the
  union. With no step started the ending is refused (exit 2). Once a step has
  started it is stopped at `at.vector` (exit 1). `step` sets `at.vector`, and
  sets it again after an inner workflow (`step.ts:209,235`). The why names
  what failed and says "Put right what it names, then start a run again". The
  ending is logged as `run ended`. Where the log itself refuses, the ending is
  shown and not logged. Met.
- **Item 3, against REQ-ALG-012, REQ-FLOW-003 and D76.** `show` makes no
  identity and does not use C1 (`@uses` drops it). Its git calls read lines
  and commits only, and none writes an index. That rests on the last
  evaluation's reading of `kit/three_way_merge.ts`, which has not changed
  since. `show_during_run` passes. Met.
- **No more than the ticket asks.** Each part of `0b88d6a` serves one of the
  three items. The comments and the split literal of `faf851e` are the
  user's own edits, made to close the old F1. They change no behaviour. I
  judged them for truth, below, and not as work past the ticket. Met.
- **The names the user added, against the requirements they name.**
  - `setup.ts` names REQ-METHOD-001, 002 and 004 as carried by the graph it
    puts in place. `library.ts:122-126` reads `src/method/graph.json` and
    hands it to `setUp`, which writes it without the user writing a graph
    (REQ-METHOD-001). In that graph `place-ticket` is first and checks kind,
    class and enters (REQ-METHOD-002). `write-code` needs `tests`, and
    `write-tests` has an evaluation (REQ-METHOD-004). True.
  - `checks.ts` says no check runs again on content it has judged. The memo
    is keyed on the content (`keyOf`, `checks.ts:166-172`). True. It also
    says this "keeps the framework's own time for a step within
    REQ-PARAM-002". See F8.
  - The split `"REQ-ALG-" + "099"` builds the same planted name at run time.
    The self-test still proves that compliance catches it.

## Findings

Severity is on the frame basis's scale. F2 to F7 are as the last evaluation
gave them. The code they rest on has not changed, and I read the lines again.

- **F2. Severity 5. Carried.** A fault after take-up and before any step is
  logged without its ticket. `faultEnding`'s refused branch (`run.ts:75`)
  drops `at.ticket`, so `logStep` passes the entry over
  (`algorithms/stands.ts:54`). `show`'s "last run" for that ticket then still
  gives the run before.
- **F3. Severity 5. Carried.** When a run stops on a vector's first attempt,
  the record names no found file. `step` writes `found/<v>.md` after its last
  gather (`step.ts:286-288`), and `gather` sets `found` only where that file
  already exists (`gather.ts:135`). `show`'s held-up line then leaves out
  where what was found is kept (REQ-ALG-012). The run's own ending still
  names it.
- **F4. Severity 5. Carried.** The answer command runs every command check a
  second time. The memo key holds the checkout's root (`checks.ts:166-172`),
  and the committed answer changes it. For this product that costs about
  50 s. No requirement bounds the answer's time.
- **F5. Severity 5. Carried.** A fault after the last step, in the merge for
  example, ends as "stopped" at the last step's vector. So does a
  `LogRefused` on the `run ended` note of a run that has merged. The user then
  reads "stopped" for a ticket that is done. D75 accepts the first case.
- **F6. Severity 5. Carried.** An active ticket with no record yet is shown
  only as "active", with nothing it waits on. That happens for a checkout made
  before this build, or one whose run faulted before its first gather.
  REQ-ALG-012 asks what an active ticket waits on. D74 chooses this.
- **F7. Severity 5. Carried.** The library's `run` calls `opened` before the
  run flow (`library.ts:89-102,207-209`), outside D75's bound. A fault there
  still exits 4 with raw words and is not logged. It happens only when git
  cannot start or runs over, or when the folder's real path cannot be read.
- **F8. Severity 5. New, in the user's comment, outside the ticket.** The
  comment in `checks.ts` claims the memo keeps a step's own time within
  REQ-PARAM-002. The memo does not do that for this product's graph. `gather`
  runs the checks of every vector that takes part (`gather.ts:115-131`), and
  the memo key holds the whole checkout's root. So after a session changes
  the checkout in any step other than write-code's, the next gather runs
  `write-code`'s `sh run.sh` again, about 50 s, and that check is not the
  step's own. D68's figures come
  from a graph whose checks are all `exists`, so they do not cover this. The
  finding depends on reading "less the time the vector's checks take" as the
  step's own vector. `tests/measure.mjs` was not run.

Count: none of severity 1 to 4, and seven of severity 5 (F2 to F8). No finding
breaks a guard rail, and none is inside the acceptance of the ticket's three
items.

For the PO, and not findings of the code:

- REQ-FLOW-003's list of reasons for stopped names no fault. The stopped
  ending for a fault rests on "it stops and says so" and on D75.
- D67 and D68 still name `scripts/measure.mjs`, which is now
  `tests/measure.mjs`.
- Only this workspace's graph leaves out REQ-VERIFY names. The shipped
  `src/method/graph.json` keeps `REQ-[A-Z]+-[0-9]+`.

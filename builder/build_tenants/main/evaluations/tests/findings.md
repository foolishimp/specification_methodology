# Evaluation of the tests: every flow goes through the calculus

Subject: `build_tenants/typescript/tests/` as the working tree holds it, at
tree `f5a5401`. It is uncommitted. Since the last verdict (no, finding T1) it
adds `event_log_terms.ts` and `event_log.test.ts`, and changes
`scenario_driver.ts`.

The tests are tested against:

- `specification/requirements/` at tree `cafc439`. For item 3 that means
  REQ-FLOW-007: the entries of the log, its laws, and its acceptance line
  "From the log alone, a person can say which steps ran, in what order".
- The ticket `261120-e8b1-every-flow-goes-through-the-calculus` at `4176f9d`:
  its items 1 to 4, its three acceptance lines and its placing.
- `design/CALCULUS.md` sections 5 and 8, in the design at tree `559ebe7`,
  whose verdict stands. These say where the check lives and what it refuses.

The tests are judged as small work: do they cover what the ticket asks, and
no more?

What was done:

- Read the ticket, the three changed files, section 8 and the terms of
  section 5, and the log service (`src/services/log.ts`).
- Ran `event_log.test.ts`: 13 passed. Ran `tsc --noEmit` on the tenant: no
  errors.
- Ran `s1.scenario.test.ts`: its 20 tests passed, and the file failed only
  at `afterAll(clean)`. The check refused both S1 logs, because today's code
  names the run only in `run started` and `run ended`.
- Probed the check with hand-written logs, outside this repository.
- Copied the tenant outside this repository. In the copy, the driver gave
  each entry that names no run the id of the innermost run open when it was
  written. This approximates the code's repair; set-up and answers were left
  without a run. Then every test file was run there. Every scenario file passed except the half of S1 that
  installs from a release, and no scenario's log was refused. The four files
  that failed (`algorithms`, `graph`, `release`, S1's installed half) read
  the specification or git outside the tenant, which the copy does not have.
- `git status` is as it was before. No file in the repository was written
  but these two.

## Check of form

By the pattern `REQ-[A-Z]+-[0-9]+`, with `REQ-HELLO-` left out, the tests
name 42 of the 43 names the requirements state, and no other. The one left
out, REQ-FLOW-009, is Deferred. This is a check of form only.

## Tested against the meaning

- **Item 3, a check of each scenario's event log.** Met. The last
  evaluation's T1 asked for three things. Each is now there:
  1. A check that refuses a log the terms do not allow:
     `event_log_terms.ts`, `refusals` (lines 133-163). Its grammar (lines
     78-102) is section 8's, term by term. It reads the log in section 8's
     three parts. It allows a cut-off word (L11) and passes over a line it
     cannot read. It refuses two runs that share an id (D75).
  2. The driver applies it to the log of every workspace it makes, before it
     removes the folder: `scenario_driver.ts`, `clean` and the constructor
     of `Workspace`. Every product workspace in the tests is made by
     `Workspace`, and every file that makes one calls `clean` after all its
     tests. A refusal fails the file: vitest fails a file whose `afterAll`
     throws, as the S1 run shows.
  3. A test of its own: `event_log.test.ts:107-124` moves one entry of an
     allowed log, in six ways, and the check refuses each.
     `event_log.test.ts:171-181` shows the driver failing on a refused log
     and removing the folder anyway.
- **Acceptance, "an event log with an event out of order fails the check of
  item 3, shown by a planted break".** Met by the six planted breaks above.
- **Acceptance, "every scenario that passes today still passes".** Every
  scenario file now fails at `clean` until the code names the run in every
  entry a run adds. That repair is the code's (section 8, and the last row
  of section 9), so it is not a finding here. The copy's run shows that once
  the run is named, the check refuses no scenario's log.
- **Items 1, 2 and 4.** These are the design's and the code's work, not the
  tests'. Not counted.
- **No more than the ticket asks.** Met. The only additions are the check,
  its test, and the driver's call to it.

## Findings

Severity is on the frame basis's scale.

**T2. A run whose end is noted twice is allowed. Severity 5.**

- Reviewed: `event_log_terms.ts:145-147`.
- Claim broken: section 8's `run`, which ends with one `run ended`, and the
  term `run` of section 5, which notes `run ended` once.
- Evidence: the check strips one trailing `run ended` and asks whether the
  rest begins a word of `run`. For `run started, run ended, run ended`, the
  rest is a whole word, so it passes. The probe gave it no refusal.
- What depends on it: nothing in the scenarios. A defect that noted the end
  twice would pass the check. The repair is local: strip the trailing
  `run ended` only where the rest holds no `run ended`.

**T3. The check reads some lines the log service passes over. Severity 5.**

- Reviewed: `event_log_terms.ts:120-130`, against `src/services/log.ts`,
  `EntryShape`.
- Claim broken: section 8, "An entry the check cannot read is passed over,
  as the log service passes over it".
- Evidence: the check needs only `at` and `event` as text, and `run` and
  `vector` as text where given. The service reads by the full shape. A line
  with `seconds` as text is passed over by the service but read by the
  check: the probe's log `set-up` and then such a line with `ticket merged`
  was refused. The file's own header states this difference.
- What depends on it: nothing the program writes, since it writes every line
  in the full shape. A line written by hand could be refused when the
  product ignores it.

Observed, not counted. Section 8 reads its three parts apart and relates no
part to another. So the check allows an entry of a run between one of its
sessions' start and its return. The term `session` and a law of
REQ-FLOW-007 ("A run adds nothing between the start of its session and that
session's return") refuse that, and no test asserts this law. The check also
allows a run's entries before set-up, and an answer inside a run. The check
follows the page here, so this is the design's to answer, not the tests'.

Carried, and not counted for this ticket: F1 (severity 5), F2 (severity 4)
and F3 (severity 5) of the evaluation closed at `67049aa`. They are about
tests this ticket does not touch, and stand as written there.

Count: severity 5, two (T2, T3). None of severity 1 or 2. Neither breaks a
guard rail.

## Verdict

The verdict is yes. The tests now carry item 3 and its planted break, which
the placing puts in the tests, and nothing more. T2 and T3 are minor and
open no new round.

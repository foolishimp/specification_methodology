# Findings: write-build, ticket 261126-142522-5e02-give-an-activated-worker

Verdict: yes.

Judged: the design, tests and code as they stand in the folder. That is the
branch at `2d07299`, plus the working session's uncommitted rework in 10
changed files. At `2d07299` the trees of design, tests, `src` and `packaging`
are the ones the last no judged (`f9344a9`, `e4b0a39`, `25c2584`, `9f1d4dd`).
Under the gap rule, only the rework was judged. It was tested against:

- `specification/requirements` as it now is: REQ-ALG-007, REQ-FLOW-002 and
  REQ-INTERFACE-003;
- the ticket's Tests and Pages clauses and its rulings;
- the three findings of the last no.

Paths are from `build_tenants/typescript/` unless they begin with
`specification/`.

## Checks of form

- Requirement names, in design, tests and code: each names every requirement
  that is not deferred, and none that the requirements do not state.
  REQ-HELLO-* is left out. The tests do not name REQ-FLOW-009, and the code
  does not name REQ-ALG-013 or REQ-VERIFY-003. All three are deferred.
- `sh build_tenants/typescript/tests/run.sh`, run in this folder with no
  variable set: exit 0. run.sh printed no skip line. The typecheck passed.
  1013 tests passed and 1 was skipped. The cuts passed 140 of 140, among them
  `tests/context.scenario.test.ts` (10) and
  `tests/context_provider.scenario.test.ts` (17, none skipped). The scale
  test (2) and compliance passed.

## The last findings, as the rework stands

1. **run.sh skipped "Done when" 1.** Fixed. run.sh and the gated file each
   default to the provider's `context.py` in the 3.1-rc3 checkout beside this
   workspace and to `notes/trialCONTEXT/rc3`. Both are on this machine. The
   file now runs on a plain run.sh (`tests/run.sh`,
   `tests/context_provider.scenario.test.ts:55-59`), and it skips only where
   either is absent, which run.sh reports.
2. **Instruction lines the ticket does not ask for.** Fixed. The paragraphs
   on the two blocks and `stdo bootstrap` / `--dry-run` are removed from
   `packaging/INSTRUCTIONS.md`, and so is their test in
   `tests/release.test.ts`. No mention of either is left in packaging or the
   tests.
3. **Acceptance 20's check route, end to end.** Fixed.
   - `tests/context.scenario.test.ts` now runs the no-path ticket on a built
     product. It asserts the whole start line, with "a check's command names
     it".
   - The evaluating brief asserts that route alone.
   - The gated file asserts the whole line with its reason.

## Rework judged against the unchanged-line rule

Each changed hunk traces to the ticket's work or to a finding:

- **A path is named once, with every input that names it**
  (`src/algorithms/context.ts` `wanted` and `startLines`,
  `src/flows/context.ts` `startOf`). This is what makes the check route
  observable where the last findings also name `run.sh` (finding 3).
- **The gated file sets its products up with `installed()` instead of
  `build()`.** The ticket and acceptance 14 ask for "a disposable installed
  product" and "the ordinary installed Builder path".
- **`delivered`** (`src/algorithms/context.ts`, used in `brief.ts`), its
  lines, D261 and the INSTRUCTIONS clause "and only where it is reused".
  - An evaluating session is given a context's places, and leave to read it,
    only where it is reused.
  - No finding asked for it. REQ-ALG-007 asks for it: a context with no
    coverage "is otherwise as with no binding", and an evaluating session's
    context is never its evidence. The ticket asks the same: "a separate
    evaluation receives only its eligible context and evidence".
  - Working sessions keep the place. REQ-ALG-007's acceptance on a working
    session after a no requires that ("given the context as verified bytes
    whose answer does not stand").
  - It is tested pure (`tests/context.test.ts`), portably
    (`tests/context.scenario.test.ts`, "evaluation own") and with the real
    provider: the "purpose" case, where every check holds, `action`
    differs, the trace shows `select` and `check` only, and no place is
    named.
- **The fixture agent's first act now reads the bytes of the file its
  start line names** (`tests/context_provider.scenario.test.ts`, `opens`).
  This is acceptance 14: "the place each first opens are inspected".

## Further findings, not grounds

- `design/DECISIONS.md:804` (D261, Tests) says `notes/trialCONTEXT/rc3`
  lies in "the repository it lies in", and
  `tests/context_provider.scenario.test.ts:9` says "the repository this
  workspace lies in". The workspace is itself the git repository.
  `notes/trialCONTEXT/rc3` lies in its parent folder,
  `stdo-builder-self`, which is not a git repository. The paths in the code
  are right. Only the wording is wrong, and no behaviour depends on it.
- The "no such check" half of acceptance 20 is still covered only by the
  pure test (`tests/context.test.ts`). The last findings did not raise it.

## Not judged as a ground

- **The qualification measure** (REQ-ALG-007 acceptance 23) is still not
  made. It is owed, and this verdict does not stand for it.
- As the last findings left them:
  - A changed binding runs no provider.
  - The example binds `task` to `ticket`.
  - The by-hand paragraph in `packaging/INSTRUCTIONS.md` stands.

## The workspace

- `git status --porcelain --ignored` after the run is as it was before it.
- The run left no `stdo-builder-*` folder in the system's temporary folder.
- The gated file only reads the trial: it copies `hello/query.json` and
  `hello/assessment.json` into a temporary folder.
- During the run, `notes/trialCONTEXT/rc3/self-first-repair-intake/` and
  `notes/trialCONTEXT/rc3/assessment-request-review-and-repair.txt`
  appeared outside this folder (18:48). No test or source names them, and
  this session did not make them. They are named here and were left as they
  are.

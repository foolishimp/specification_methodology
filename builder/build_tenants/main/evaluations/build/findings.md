# Build evaluation: a governed product records the Builder release that builds it

Verdict: yes.

Ticket: `261122-220203-6a87-a-governed-product-records`.

## What changed and was judged

The last evaluation said no. Both of its grounds were in the tests. Since
then, only the tests have changed. These working-tree changes are against the
tests tree `f59e842`, the one judged before:

- `tests/release_record.scenario.test.ts` has two new tests in its third
  `describe`. Its header comment is amended.
- `tests/kit_effects.test.ts`: the sha256 test's name now names REQ-FLOW-010,
  and so does the file's `@is`.

Design and code are what the last evaluation judged. `git diff HEAD` over
`design`, `src`, `scripts`, `packaging` and `specification` is empty, and no
untracked file lies there. The requirements tree is still `c5d5dfa`. The last
evaluation's "What holds" for design and code rested on that content, and
none of it has changed. Per the packet's gap rule, this evaluation judges the
changed tests, and judges the code against them.

## Checks of form

- The design, the tests and the code each name every requirement that is not
  Deferred, and no other. Deferred: REQ-ALG-013, REQ-FLOW-009,
  REQ-INTERFACE-005, and REQ-INTERFACE-002 in part. REQ-INTERFACE-002 is
  named in the design, the tests and the code anyway. The HELLO family is left
  out, and so is REQ-VERIFY-* for the code. All three checks pass.
- `sh build_tenants/typescript/tests/run.sh` exits with 0. It ran tsc, then
  vitest, where 48 of 48 files and 676 of 676 tests passed, then compliance:
  "112 modules checked against 17 entries, 6 helpers and 46 requirements; no
  break". There are 676 tests, up from 674 at the last evaluation, so vitest
  ran the two new tests. Afterwards, `git status --porcelain` and
  `git diff --stat` were the same as before the run.

## Meaning

Tested against REQ-FLOW-010 as it now stands, chiefly its laws "A record the
user edits by hand is read as it stands" and "Only a run is refused for its
release". Also tested against the REQ-FLOW-001 law on main, and against the
ticket's scope for the packet's `work` rule.

### The last evaluation's grounds

1. **`answer` under a record that names another release: now tested.** In
   the third `describe`, the user records the second release with
   `record-release` and runs it, which leaves the ticket waiting on
   induct-ticket. The run by the first release is then refused. After that,
   the user gives `answer yes` with the first release, the one the record does
   not name. The test "law: only a run is refused for its release; an answer
   given by a release the record does not name is not" checks four things:
   - the answer exits with 0;
   - it does not say the run is refused, and does not name `record-release`;
   - the log gains one "answer written" entry, for induct-ticket, yes;
   - the record still names the second release.

   With the second `describe`'s show, registry and ticket, all four commands
   the law and the ticket name are now given while the record does not match
   what is running.
2. **The sha256 test now names its requirement.** Its name begins
   "REQ-FLOW-010:" and its file's `@is` adds REQ-FLOW-010. The test checks
   C1's sha256 against FIPS 180-2's values. That digest is the one by which
   the record names a release's manifest. The result "Each test names the
   requirements it tests" holds for it.

### Also added

The test "law: a record the user edits by hand is read as it stands; edited
to what is running, a run goes on ..." was a note at the last evaluation. The
user edits the record by hand to the first release, which is running, and
runs the first. The test checks four things:
- the run exits with 0 and does not name `record-release`;
- the log holds no "run ended" entry for the release, and does hold a
  "session started";
- the settings on main hold the edited record;
- the latest "what the user changed by hand on main" commit includes the
  settings.

The law is now tested both ways: an edit that refuses a run and an edit that
lets one go on. In `run.ts`, `releaseRefused` reads the settings as they stand
in main's folder, and `commitMain` commits them as the user's change. The
tests reach that through the command-line program alone.

### Work

Each change tests what REQ-FLOW-010 states and the ticket's scope names: "Only
a run is refused; ticket, answer, show and registry are not touched", and the
hand-edit law. Nothing in them falls outside the ticket.

### Noted, not grounds

- `byHandAfterEdit` finds the newest "what the user changed by hand on main"
  commit with `git log -1 --grep`. The earlier by-hand commit from `ranSecond`
  also holds the settings, so these two assertions alone cannot tell the two
  commits apart. The assertion that main's settings hold the edited record
  shows the edit reached main. `commitMain` is the only path that commits
  main's folder, so that assertion pins the by-hand commit. The second
  `describe` already tests that commit precisely, with the settings and
  `NOTES.md` in it. The law asks only that the record be read as it stands.
- The last evaluation's note still stands. `record-release` writes the whole
  settings file back in its one written form (C14). Settings the user
  formatted otherwise would have their other lines rewritten, with values
  unchanged. D197 states this.

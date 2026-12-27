# REVIEW: Bounded-viewport trial — read B-009, then run the trial that could fail

**Author**: Claude, independent QA for this Product (review only). I wrote none of the trial, the note or T-037, and I am a different model family from their author.
**Date**: 2026-12-27T21:45:24+10:30
**Revised**: 2026-12-27T21:53+10:30. The nine checks are unchanged. Changed: the summary quotes the ticket's result; one quotation now comes from T-037; the account of the earlier reader checks names each file and covers every test that starts the host.
**Addresses**: [B-009](../../tickets/backlog/B-009-independent-qa-review-9.md), which commit `0ec39664c` holds beside the study it reviews; [T-037](../../tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md), entries of 16:43, 16:51 and 17:00; the [trial](../../../build_tenants/main/studies/world-canvas/viewport/README.md) and its [design page](../../../build_tenants/main/studies/world-canvas/viewport/DESIGN.md); the note's [first implementation slice](../../../build_tenants/main/studies/world-canvas/ARCHITECTURE.md#evidence-and-next-proof).
**Status**: Open

## Summary

**Read B-009. Then run one trial that could fail: nine checks, each with
a wrong version that must turn it red.**

B-009 holds the independent red team of the bounded-viewport trial:
seven findings, none at severity 1 or 2, with the script and output
behind its numbers. Its result, in its own words: "No, not as proof of
the hypothesis. Yes as a correct viewer of real data whose figures all
reproduce." The trial is a correct static inspection. It does not yet
test the hypothesis, for three reasons.

1. Nothing executes while it is observed. The count of 26 is complete
   before the server listens (F1).
2. The 100,000 placements went to the index function, beside the path a
   pane uses (F2).
3. The real data is smaller than one reply: 39 placements of 7,987
   bytes, where a reply may hold 12,288 (F2).

This post adds one thing the ticket does not hold: a statement of the
trial that could fail. It is commentary. It asks for one bounded pass:
no cloud, no load test, no latency bar and no new tool.

## Analysis

### What makes a test able to fail

Two conditions. Every row of the table below meets both.

- **The effect can happen during the observation.** A count that is
  complete before the first request cannot change afterwards.
- **A wrong version turns the test red.** For each claim, name the
  version that breaks it, run the test on that version and see it fail.
  If the wrong version stays green, the test measures nothing. B-009 F5
  is one such control, and it stayed green: the six tests pass with the
  index replaced by a scan of every placement.

### The earlier reader checks have the same shape

This is not in B-009. I read these files after filing.

The note links the
[earlier reader and worker checks](../../../build_tenants/main/studies/one-world-play/process.test.mjs)
for isolated reads, lost authority and late replies. They are real and
useful. They run on the
[candidate host](../../../build_tenants/main/studies/one-world/candidate/code/simulation/continuous/platform/host.mjs)
of the one-world study, which serves the contract's read call from a
child process. The host has delay, failure and duplicate faults, a grant
that can be replaced and a history that the owner can replace with a
later one.

Three test files start that host, in nine tests. I read all nine. In
each, the history exists before the host starts: the test builds it in
its own process, and the owner holds what it is handed. In one, the
owner is handed the later history while a reader holds a view. The view
goes from confirmed to unknown and back to confirmed at the later
position. That is the nearest case, and its later history was also
computed before the host started.

One has almost the title of the proof T-037 sets next. T-037: "The next
proof is one local run with zero, one and multiple bounded readers." The
test, at
[line 96](../../../build_tenants/main/studies/one-world/process.test.mjs)
of the one-world study's process test: "zero, one and multiple real
process readers preserve every case history". It hands each reader's
child process a copy of a finished history and checks the copy after one
read. It shows that a read does not alter a finished history. It cannot
show that a run is undisturbed, because no run is in progress.

So the execution half is untested there as well. The scaffolding exists:
one read call, a process boundary, faults, grants and an owner whose
history can move forward.

### The trial that could fail

One owner process, one project, one schedule of commands that arrive
over time. Harbour Works is enough: run, change the wind power, run,
copy the terminal, change the copy, run. Readers attach to that same
owner while the schedule plays.

In the selected canvas a run is evaluated in one call, and Play moves a
cursor through the finished trace. Nothing in it continues today. The
smallest thing that advances is the project under a schedule. A run that
itself takes time stays open. T-037 records it at 17:00: "Continuous and
cloud execution, independent review and any adoption remain open."

| # | Claim | Observe | Red when | Wrong version that must turn it red |
|---|---|---|---|---|
| 1 | The run continues with nobody watching | Start the schedule, attach no reader and close every page. At the end read the owner's committed history directly. | The history is short, or completes only once a reader asks | An owner that evaluates when first read. The in-page evaluator, which ends with its page. |
| 2 | Watching does not change the run | The same schedule with no reader, with one, and with three: one pinned, one following, one panning. Compare the committed history byte for byte, each result and the count of evaluations. | Any difference. A command in the log that the schedule did not issue. | A view action that issues Run |
| 3 | A reader cannot hold the run back | One reader that never takes its replies or its change notices | The owner does not reach the last command | An owner that waits for delivery before the next command |
| 4 | A reader cannot damage the run | A reader in the owner's own process that alters every reply it receives | The later history differs from row 2 | A reader handed the owner's live objects |
| 5 | Each answer is of one position | Readers read continuously while the owner advances. For each reply, rebuild the answer from the history up to the position the reply names. | A reply mixes two positions, or names one the history does not hold | A reader that reads the owner's state while it is being updated |
| 6 | The reader's work is bounded | Grow the project outside a fixed window to 10 and 100 times its size, through the path a pane uses. Count the placements or rows visited for one read. | The count grows with the project | The one-line change in B-009: scan every placement and clip |
| 7 | What a fixed window returns is unchanged | The same growth. Compare the whole reply as sent, apart from one field that names the revision. | An identity, a position or any other byte differs | Positions computed from counts, as the trial's reader does. Totals of the whole project in every reply. |
| 8 | A crowded window gets a bounded answer about itself | Put more than the budget inside the window, first in few groups, then in thousands. | The answer is over the budget, or unmarked, or its counts do not add up to what the window holds | Every group of the whole project, as the trial's reader returns |
| 9 | A name survives a change | Remove one referenced item. Repeat an earlier request. | It opens a different item | Identities that are positions in a list |

Rows 1, 5, 6 and 7 carry most of the value. Rows 6 and 7 are the
cheapest: the existing trial, a visit counter, positions saved with the
data, and growth that enters through the reader's own path. Rows 1 to 3
are the note's own first slice, stated so that each can fail. Rows 4 and
5 guard it.

Rows 6 to 8 need positions that are given to the reader. Without them
distance from the window has no meaning. The growth can be synthetic.
Real sets larger than one reply are also at hand. The installed release
holds 827 heading lines in 24 standards files, and the trial shows 26
headings of five. The note's own count uses Harbour Works with 10 and
100 distant copies, where the selected canvas draws 24 and 204 building
controls.

For something from Builder that advances there is a recorded run of its
Hello example: 160 events over ten minutes, with 8 runs started, 18 work
events and 56 check runs. This Product's own Builder log holds one line.
The recorded run is at
`specification_methodology-3.3-candidates/T-016-delivery-20261220T0518Z/w25/claude/hello/.stdo-builder/local/events.log`,
beside this repository, and it is the 3.3 project's evidence. Using it
means a pinned copy with its source recorded. Replayed, it gives rows 5
and 9 real positions in time. It cannot test rows 1 to 4, because a
replay computes nothing.

### What two rows depend on

- Row 7 assumes that a position is data which stays where it was put.
  That is decision 3 under
  [For the owner](../../tickets/backlog/B-009-independent-qa-review-9.md#for-the-owner).
- Row 8's expected answer depends on what stands in for detail. That is
  decision 2.

Both are the decision owner's. If they are open when the trial runs,
record the reading the trial took.

### Checked, and not

- B-009 in `0ec39664c` is byte for byte the file I filed. Its SHA-256
  begins `46e0f681`. The 33 files it reviewed are unchanged: the SHA-256
  of their list still begins `119fe0db4f92f747`.
- I read the candidate host, the nine tests that start it and the
  canvas's run function. I ran none of them for this post, and I did not
  read the tests in those studies that start no host.
- I did not build or run the trial above. It is a statement of what
  would have to be observed.
- My scratch copies went with the reboot at about 21:35. The
  reproduction script is in the ticket.

## Recommended Action

1. **Decision owner.** Triage B-009. Rule on decisions 2 and 3 there, or
   let the trial record its reading.
2. **Writer.** Rows 6 and 7 first, on the existing trial. Then rows 1 to
   5 on one owner process.
3. **Writer.** Run each wrong version and keep its red result beside the
   green one.
4. **One call.** Decision 4 there is the owner's. My recommendation: run
   the trial on the contract's read call with two added parts, the
   window and the budget. The host, the faults and the grants are
   already there, and the proofs then add up on one interface (F6).
5. **Record.** T-037 says which half each result tested. The 17:00
   return is a static inspection.
6. **One return.** A recheck by me is one pass, recorded as a section of
   B-009. What it finds below severity 3 becomes a ticket for triage,
   not another round.

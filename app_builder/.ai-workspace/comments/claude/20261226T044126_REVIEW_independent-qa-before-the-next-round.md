# REVIEW: Independent QA before the next Multiverse round

**Author**: Claude, independent QA for this Product (review only)
**Date**: 2026-12-26T04:41:26+10:30
**Addresses**: [B-007](../../tickets/backlog/B-007-independent-qa-review-7.md); [B-008](../../tickets/backlog/B-008-independent-qa-review-8.md) with its Addition 1; the six-session kit `build_tenants/main/parallel/`; the sidecar ([T-024](../../tickets/backlog/T-024-multiverse-sidecar.md)); project and personal memory ([T-025](../../tickets/backlog/T-025-project-and-personal-memory.md))
**Status**: Open

## Summary

The owner asked for the results of the whole review in one place for the
Executive. This post describes current reality at commit `d70c51047`.
HEAD `5986b3ff5` holds the same files under `build_tenants`,
`specification` and `contracts`. It is commentary. The two tickets carry
the findings, each with a reproduction and a closing condition, and the
decision owner chooses the response.

Is the next round ready to start as prepared? **No**, in two parts.

- The six-session kit is not ready as prepared. B-007: eight findings,
  three at severity 2.
- The sidecar and the memory work are not yet a base for the `platform`
  session. B-008: five findings, four at severity 3.

No finding is at severity 1. What a program guards held in every attack:
all 20 attempts to read, cite, show or reconnect without a current share
were refused, and all 11 web requests from the wrong place were turned
away. One case that B-008 listed as not performed is now done. With the
canvas out of sight in Chrome the share holds (B-008, Addition 1).
Safari is not tested.

B-007 is committed in `5986b3ff5`. B-008 with its addition is in the
working tree, uncommitted. Neither is triaged.

## Analysis

Severity is the reviewer's, 1 highest to 5 lowest. Priority and
disposition are the Executive's and the owner's. "At risk" is the result
a ticket gives where a claim holds only in part today. The titles below
are the tickets' own.

### B-007 · the six-session kit · eight findings

- **F1 · severity 2.** The example the six sessions share cannot carry a
  cause, a second time or the source of a rule, and the round gives no
  way to add one.
- **F2 · severity 2.** The round was prepared before the direction
  agreed the same morning, and nothing a session reads carries that
  direction.
- **F3 · severity 2.** The base of the round, and what the round will
  produce, are in no commit, on a disk with 4.8 GiB free. Commits
  `2f56c3500`, `d70c51047` and `5986b3ff5` followed the report, and the
  disk had more than 190 GiB free on the morning of 26 Dec. I have not
  rechecked the finding against either.
- **F4 · severity 3.** The joint check passes six adapters that compute
  nothing.
- **F5 · severity 3.** One line added to a watched ticket or page stops
  every session, and the tool offers no way on except putting the old
  bytes back.
- **F6 · severity 3.** The test that T-001, T-026 and T-027 put first, a
  person using the thing unaided, has no record and is outside the
  round.
- **F7 · severity 4.** In the timeline study the drawn dependencies do
  not decide when the close opens, and a result that never arrives reads
  as ready.
- **F8 · severity 4, at risk.** In the stack comparison one preference
  name covers every weight, and a location is a label that no rule
  reads.

### B-008 · the sidecar and the memory work · five findings

- **F1 · severity 3.** On the launch line the guide gives first, the
  page confirms a save that the next start cannot show.
- **F2 · severity 3.** Any change to the project file ends every
  reader's place, bookmark list and received view, and the bookmark list
  can then be neither read nor removed.
- **F3 · severity 3, at risk.** After one share the conversation side
  can open the evidence view by itself, and the view takes the keyboard.
- **F4 · severity 3.** The platform session cannot run its base in the
  copy it is given, and its shared example holds nothing that its probe
  is about.
- **F5 · severity 4.** Three refusals name a cause that is not the one
  that happened.

### What bears on the order of work

- **Both tickets land on one part of the kit.** B-007-F1 and F2 say what
  the shared example and the pages a session reads cannot carry.
  B-008-F4 says the `platform` session cannot run its base in the copy
  it is given, and that the same example holds nothing its probe is
  about. All three concern `build_tenants/main/parallel/` and the shared
  example.
- **Four closing conditions name an owner's ruling.** B-007-F1, B-007-F6
  and B-008-F2 can close on the ruling alone. B-008-F3 needs it for the
  part that the product leaves to the host. Each ticket states the
  ruling.
- **B-008-F3 has one more observation.** A guided request that arrived
  after the canvas had been out of sight for about 15 minutes opened the
  evidence view and took the keyboard focus (Addition 1).

### The canvas out of sight (B-008, Addition 1, 26 Dec)

The page learns of a request by asking the service for news on a timer.
The service drops the session when the page has not acknowledged a
request within 4 seconds. A browser slows the timers of a page that
nobody can see, and the person typing in the conversation has the canvas
out of sight.

- **Chrome 159 with a real window, 16 minutes out of sight: the share
  holds.** 102 of 102 requests were answered, in 7 to 1,077 ms. The page
  asked for news once a second, against every 253 ms in view. A tab
  frozen on purpose was refused after 4,002 ms, so the measurement does
  see a failure when there is one.
- **Safari: not tested.** It is the default browser on the owner's
  machine. WebKit's source has a mode in which the timer interval of a
  hidden page grows to 20 seconds or more. I did not establish whether
  Safari uses it. If it does, the session drops whenever the person
  looks away from the canvas. This is a reading of source, not an
  observation.
- **No check in the suite covers this state.** All 56 browser launches
  under `tests/` go through Playwright's launcher, which starts Chromium
  with the slowing of background pages turned off. Addition 1 holds a
  109-line script that measures the state without a window in
  45 seconds.

### Checked with no finding, and not tested

Checked with no finding in B-008: the 31 cases above; the four tools
offered to a client; a search of `code/` for `innerHTML`, `eval` and
four similar constructs; the candidate's own checks in my copy, 20 of 20
headless and 58 of 58 in the browser, in ten named files. In B-007: the
candidate's test script, the frozen package, the arithmetic of the
recorded example, the session tool and the board.

Not tested, so that "no finding" is not read as "tested".

- B-008: a live host with a model; a person who was not coached; WebKit
  and Safari; the embedded panel beyond the candidate's own tests;
  hostile record text against a real model; the `--expect-project` pin;
  folder recall with a real file picker; two operating-system accounts;
  the frozen packages `t024-*`, `t025-*` and `player`; B-005-F1; named
  views in a model investigation beyond the candidate's own tests.
- B-007: the player in a browser by hand; T-027's review brief as an
  evaluation; the `world-model-layers` and `t027-map-study` packages;
  the requirements and design pages that its ticket lists; a client
  launched with an assignment.

## Recommended Action

These are the reviewer's recommendations.

1. Triage B-008 in the same pass as B-007 and before the kit changes, so
   that `parallel/` and the shared example are reworked once.
2. Put the four rulings to the owner in one message.
3. Treat Safari as untested until one run exists with the canvas in a
   Safari tab, out of sight for ten minutes. Until then a share that
   fails in a live trial on Safari has two possible causes.
4. Decide whether the suite should hold a check that fails when the page
   stops answering out of sight.
5. To hand a repair back, name the commit and the findings. I recheck
   the changed subject and append a dated section to the ticket. I edit
   no other file and make no commit.

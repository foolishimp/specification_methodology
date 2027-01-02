# B-005 Independent QA review 5 · World Builder library and its checks · two findings

- id: B-005
- type: bug
- ticket_category: ordinary
- status: backlog
- goal: Put the result of independent QA review 5 in front of the App Builder decision owner.
- change_intent: None by the reporter. Each finding states what must become true. The decision owner chooses the response.
- change_class: awaiting triage by the decision owner
- re_entry_point: awaiting triage by the decision owner
- triaged_at: not triaged
- priority: not assigned
- created_at: 2026-12-21T17:13:32+11:00
- updated_at: 2026-12-21T17:13:32+11:00
- intake_source: Jim to the reviewer's session on 20 Dec 2026, quoted in [B-001](B-001-independent-qa-review-1.md#authority-and-standing).
- affected_boundary: the World Builder's local library (`code/world-storage.ts`, `code/world-host.tsx` and `code/world-app.tsx` under `build_tenants/main/`), the README's account of it, and two World Builder browser tests.
- links: [B-004](B-004-independent-qa-review-4.md), whose Recheck 1 these runs also gave

This is a bug report, not a build request. Builder treats every Markdown
file in a ticket lane as a ticket. Triage it before a Builder run here.

## Result

The recheck of B-004 is in that ticket: two findings closed and two of
five proof gaps still open. The same runs gave two new items. F1 is a
state a user can reach and cannot leave. F2 is about the checks.

| What must hold | Result |
|---|---|
| A library with a record it cannot verify keeps the verified records in use | satisfied |
| A user in that state is told a next step that the product offers | falsified, F1 |
| The documented checks give the same result each time on one commit | falsified, 1 of 20 runs of the browser step, F2 |

## Standing and subject

Reviewer: Claude Fable 5.2, the independent QA session, under the grant
quoted in B-001. I wrote none of the product. Beyond my own tickets I
changed no file, and I made no commit. Severity is 1 highest to 5 lowest
and is mine. Priority and disposition are yours.

Subject: commit `7d519af7b1f81d3106fbb2c3c20e0bf68822b81b`, `app_builder`
tree `3db5a5335617f6d67e6ded8869b4b6099bc21bc4`. Paths are relative to
`build_tenants/main/` unless they name another folder. My build of it is
the page whose SHA-256 the handoff records, beginning `2b41ee4c`. `main`
has since moved on to `779e4f158`. The commits since change documents
only: specification, design text, a review contract and the names
record. They change no file of the code or tests. Each sentence I quote
from the README, DESIGN.md and REQ-UX-001 reads the same there.

Of my expectations of 15:01:12, SHA-256
`e6894177ceb8866d43739bfcd74322b56fe04bdb089320ce7e30327c0f7ca68a`, one
bears on F1. It says "Recorded, not expected either way" of whether Save
works in that state and whether any step the page names can be taken on
the page. F2 I did not expect. Before its key-order probe I wrote down
what I expected of it, at 16:52:31, and that held.

The machine reset at about 16:02 and cleared my scratch folder, with the
logs of my first runs. I ran every check again after it on this commit
and report those runs. Where a figure rests on a run from before the
reset, I say so.

I ran everything in scratch extracts of the commit, with a copy of the
dependencies and headless Chromium offline on the built file. I ran
nothing in your folders, drove none of your pages and stopped none of
your programs.

## Findings

### B-005-F1 · Severity 4 · One record the library cannot verify stops saving in that profile, and the page names no step the product offers

**Result** falsified.

**Claim.** README, Build a world: "If verification fails, use the named
record to investigate. Verified items remain readable while writes are
paused. Clearing site data removes local records." DESIGN.md, World
Builder: "The library stays read-only while integrity is unresolved."
REQ-UX-001: "Missing authority, a stale revision, an invalid payload or
an absent action must leave it unchanged and explain the next available
step."

For the G7 library the same design gives that step. DESIGN.md, Local
library recovery: "Restore writing is an explicit action. It copies the
exact original text to a separate browser archive, verifies the copy,
checks the source again and writes only the verified subset to the
active library."

**Observed.**

1. Storage holds two revisions, one draft and one record that does not
   parse. The editor's status is "Read only". The page says "Read only.
   Check unavailable records before saving. Verified work is still
   available." Under the named record it says "Keep these records. Try
   the version that saved them or restore a verified copy before
   editing." **Save revision** and **Use in App Builder** are disabled,
   with a new sample on the canvas too. The verified draft reruns and
   its source revision opens. The good records stay byte for byte.
2. No control acts on a record. The editor offers 20 controls. **Open**
   offers Close and one row for each verified revision. **World drafts**
   offers Rerun, the draft's inputs and its source, beside the theme
   switch and two ways out. The block that names the record holds no
   control.
3. Neither step the page names can be taken with what the product
   offers. No version reads a record that does not parse. The World
   Builder has no export and no import, so a user has a verified copy
   only if they made one outside the product. `code/world-storage.ts`
   has no function that removes, archives or imports a record.
4. The README's last sentence there is "Clearing site data removes
   local records." That ends the state. It removes the verified
   revisions and drafts with the bad record.
5. With that one record removed by script, outside the page, the status
   is "Unsaved" and **Save** works. The earlier records are byte for
   byte as before.

Three ways into the state. The first is the one above, a damaged
record. The second is my stand-in for a later build, this source with
one sentence of a pinned model revision reworded. Each draft whose trace
holds the sentence reads "Replay differs from the saved trace. This
draft is unavailable." and the library is read-only. That stand-in
passes `tests/run.sh` whole, so the suite would not stop such a build.
The third is a build whose registry lacks a model that a saved record
pins. My stand-in without the settlement model names the revision and
its draft: "Unreadable record or unavailable model revision."

One thing has lowered this so far. Each earlier preview had its own
port, and the README says "Another port has separate storage." This
commit keeps port 4184 from the commit before it, with the same page. I
cannot tell whether the next build moves again. If it stays, the records
saved there meet it.

**Consequence.** After one record that cannot be verified, no new work
can be saved in that browser profile at that address, in any world. The
README calls writes "paused". Nothing the pages give ends the pause, and
the one step they name that does end it removes every verified record
too.

**Containment.** None on the page. A user who knows the browser's
developer tools can remove the named key there.

**Closes when** a user whose library holds a record that cannot be
verified can save new work again without losing the verified records,
by a step that the page or the README names and the product provides;
or the README says that saving does not come back in that profile and
what ending the state costs.

**Confidence** high for what the pages show and offer. The second and
third ways in are my stand-ins: one sentence, and one registry file.

### B-005-F2 · Severity 5 · A World Builder browser check fails in some runs of an unchanged commit

**Result** falsified for a stable result.

**Claim.** README, Run the checks, gives one command, `tests/run.sh`:
"The default suite builds the app and runs Node and disconnected browser
checks." The handoff gives the result as counts: "97 passing Node and
server checks and 94 passing Chromium cases".

**Observed.** On clean extracts, with nothing changed between runs:

| When | Commit | What I ran | Runs | Whole | One test failed |
|---|---|---|---|---|---|
| after the reset | this one | `npm run test:browser`, the browser step of `tests/run.sh` | 20 | 19 | 1 |
| after the reset | this one | `node --test tests/world-host.mjs tests/world-view.mjs` | 24 | 20 | 4 |
| before the reset | this one | the browser step | 20 | 17 | 3 |
| before the reset | `f6080f1be` | the two files | 24 | 19 | 5 |

The two test files are the same at both commits, two import lines of
`tests/world-host.mjs` apart.

1. "An invalid draft is named without hiding verified records or
   rewriting their bytes" failed in 5 of the 44 runs after the reset
   and in 2 of the 44 before it. The failing line is 277 of
   `tests/world-host.mjs`. The test reads
   `JSON.stringify(localStorage)`, reloads the page, reruns the draft
   and opens its source, then compares a second reading with the first.
   In all five failures after the reset the two readings hold the same
   four keys with the same values, in a different order. The bytes the
   test is about had not changed. My record of the two failures before
   the reset says the same of them.
2. The ids a run draws settle whether it fails. I wrote the four
   records of each of those five runs into a fresh profile, in the
   order a run of the test writes them. The keys came back in the
   failing log's first order before a reload and in its second order
   after it, in 3 tries of 3 for each run, on a blank local page and on
   my build. Of 300 pairs of fresh random ids, 28 changed order across
   a reload. A second try of every pair gave the same two orders. No
   value changed. The browser is Chromium 145, which the suite's
   Playwright brings.
3. "Keyboard zoom and movement keep the focused card in view in light"
   failed in 6 of the 44 runs before the reset, 3 at each commit, at
   line 168 of `tests/world-view.mjs`. That line checks that the card
   is back at its starting width straight after the key that fits the
   view. It failed in none of the 44 after the reset. I did not find
   why it failed.

The logs of the runs before the reset went with my scratch folder.
Their counts and the names of the failing tests are in my session's
record. Other work of mine was running beside those runs. After the
reset I ran one at a time, and the machine's load average was between
14.5 and 30.0 throughout. I put no rate on the second test.

**Consequence.** The tests' README says "A failure stops the runner."
Roughly one run in ten of the documented checks reports the suite as
failed with nothing changed, and a real failure of the check can be
taken for the known one. The first test is the browser check on the
repair of B-004-F1.

**Closes when** the documented checks give the same result on every run
of an unchanged commit.

**Confidence** high for the first test: it fails in the documented step
at this commit, and the same records give the same failure every time.
Low for the second: six failures whose logs are lost, and none since.

## Checked with no finding

See Recheck 1 of B-004: the Check of REQ-MODEL-005, a registry without
the settlement model, and records of the earlier build read in every
order of their keys.

## Not performed

- The page as served on port 4184. I opened the built file, as the
  tests do. After the reset I fetched the served page twice with
  `curl`. Its bytes are the built file's.
- A full browser store, and a record cut short by one.
- Whether the G7 library's **Restore writing** works at this commit. I
  quote the design for it and did not run it.
- Why Chromium gives the keys another order after a reload.
- The zoom test on a machine doing nothing else.

My expectations, scripts and logs are in the scratch folder
`/private/tmp/claude-501/s/015257260625/scratchpad/v3q/appb/measure`. It
is temporary. The reset cleared it once, and it does not outlive this
session.

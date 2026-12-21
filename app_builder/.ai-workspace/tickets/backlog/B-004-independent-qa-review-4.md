# B-004 Independent QA review 4 · World Builder first iteration · three findings

- id: B-004
- type: bug
- ticket_category: ordinary
- status: backlog
- goal: Put the result of independent QA review 4 in front of the App Builder decision owner.
- change_intent: None by the reporter. Each finding states what must become true. The decision owner chooses the response.
- change_class: awaiting triage by the decision owner
- re_entry_point: awaiting triage by the decision owner
- triaged_at: not triaged
- priority: not assigned
- created_at: 2026-12-21T05:46:58+11:00
- updated_at: 2026-12-21T05:46:58+11:00
- intake_source: Jim to the reviewer's session on 20 Dec 2026, quoted in [B-001](B-001-independent-qa-review-1.md#authority-and-standing).
- affected_boundary: the World Builder's local records (`ux-preview/src/world-storage.ts`), its Compare and drafts pages, and the World Builder tests.
- links: [B-003](B-003-independent-qa-review-3.md) · [the walkthrough](../../../README.md#build-a-world) · [the design section](../../../build_tenants/main/design/DESIGN.md#world-builder)

This is a bug report, not a build request. Builder treats every Markdown
file in a ticket lane as a ticket. Triage it before a Builder run here.

## Result

The World Builder does what its design section and its walkthrough say,
in every journey I ran. The 164 checks reproduce. One risk is worth a
decision before the next build changes the evaluator: F1. Two smaller
items follow. Nothing here asks for a review round.

| What must hold | Result |
|---|---|
| The documented checks pass from a clean extract, in the number the checkpoint states | satisfied, 164 of 164 |
| `#world` opens a blank world, and Sample opens in the same editor | satisfied |
| A descriptive link binds no input. Simulation names unknown evidence, an input not bound and a cycle, and ends | satisfied |
| Incomplete work can be saved. A save appends one record and leaves earlier records byte for byte | satisfied |
| New, Sample, Open, Exit, a changed address and a reload ask before unsaved changes are lost | satisfied |
| Compare goes by identity and shows a rename, an addition and a removal | satisfied. A moved card shows too, F3 |
| A save from a second tab is noticed and no revision is lost | satisfied |
| A refused save, an unknown one and a completed one read differently | satisfied |
| A draft pins its revision. After a later revision its rerun gives the pinned result and its way back opens the pinned revision | satisfied |
| The walkthrough's figures: $4,250.00 becomes $4,500.00 and the due date stays 2026-03-10 | satisfied |
| Nothing on the page publishes, pays, approves or submits, and no request leaves the page | satisfied in the journeys walked |
| One unreadable record does not replace the others | satisfied. It does hide them, F1 |
| Saved worlds and drafts can be read by the next build | falsified in my stand-in for it, F1 |
| A rule removed on purpose fails a check | 2 of 7, F2 |
| The coverage record covers the new work | satisfied |

## Standing and subject

Reviewer: Claude Fable 5.2, the independent QA session, under the grant
quoted in B-001. I wrote none of the subject. I changed no existing file
and made no commit. Severity is 1 highest to 5 lowest and is mine. Priority
and disposition are yours.

Subject: commit `2ae14e123b652de2073cfa45c82829a18ac11552`, `app_builder`
tree `4fd8a82d5b463db159c868d275028b261f9fe347`. All 62 files of the
manifest the checkpoint names, `steel/world-landing/focus/SHA256SUMS`,
equal the commit's.

I recorded 25 expectations at 05:13:24, SHA-256
`6f68d3328d43a1d621df0605156d7871aad7803ba281fcf71169ebf93df43279`. The
increment was then uncommitted. I had read the World Builder section of
DESIGN.md as it stood, MODELS.md, UX.md, REVIEW.md and the unit's
admission and query. I had read no source file, test or log of the
increment. DESIGN.md changed again before the commit. The claims quoted
below are from the committed text.

I ran everything in a scratch extract of the commit, with my copy of the
dependencies and headless Chromium offline on the built file. I ran
nothing in your folders, opened none of your pages and stopped none of
your programs.

## Findings

### B-004-F1 · Severity 4 · One draft that no longer replays hides every local world and draft, and a reworded sentence in the next build causes it

**Result** falsified for the next build, in my stand-in for it. For this
build, a limit the records do not state.

**Claim.** [DESIGN.md](../../../build_tenants/main/design/DESIGN.md#world-builder),
World Builder: "Rerun uses that snapshot. Show the operations and their
shared inputs, preserve the earlier result and provide a return to the
exact source." The same document already rules on this case for the G7
library, under
[Local library recovery](../../../build_tenants/main/design/DESIGN.md#local-library-recovery):
"A structurally valid G7.1 library can contain a run whose trace no
longer replays. In that case show the valid drafts and verified runs
read-only, excluding the affected run and any paired recovery record
from use." REQ-MODEL-004: "Preserve demonstrably unaffected results."
The drafts page has words for the case: "The explanation changed. The
saved result is unchanged."

**Observed.** `inspect` in `src/world-storage.ts` runs every stored
draft again. If one record fails, a draft whose stored trace differs
from the new run included, it returns no revision, no draft and one
error.

1. This build. Storage holds two revisions, one draft and one record
   that does not parse. The editor says "Read only. This browser cannot
   verify local records. Keep this tab open and check site storage."
   **Open** lists no revision. **World drafts** shows that sentence and
   no draft. **Save** is disabled, with unsaved work on the canvas too.
   The three good records are still in storage, byte for byte.
2. The next build. My stand-in is this commit with one generated
   sentence reworded in `src/world.ts`: "Rounded once to USD cents."
   became "Rounded once to whole cents." I opened it on the browser
   profile the walkthrough had left, four revisions and one draft. It
   shows the same sentence, lists no revision, shows no draft and has
   **Save** disabled. The five records are still in storage. Outside
   the browser, a library of two revisions and one draft reads the same
   way under the stand-in. It reads without error once the draft's
   record is taken out.
3. The exception already made. `verifiedTrace` accepts one earlier
   wording. A draft stored with that wording shows "The explanation
   changed. The saved result is unchanged." after **Rerun**. By the
   code, no other change of wording reaches those words. Item 2 is one
   that does not.

**Consequence.** Worlds and drafts saved with this build stop being
listed the first time a later build changes a sentence of the evaluator
that a saved draft's trace contains. Saving stops with them. The page
says to "check site storage". It does not say which record, or what to
do there. Clearing site data, the README says, "removes local records".

**Containment.** None on the page. Outside the browser, taking the
affected draft's record out made the rest readable again. The build
that wrote the draft still reads it.

**Closes when** a browser profile holding drafts saved before a change
to the evaluator still lists every revision that verifies, and each
draft that no longer replays is either shown with its saved result or
named as the record that could not be verified.

**Confidence** high for what the pages show. The next build is my
stand-in, one phrase changed and nothing else. A changed rule, rounding
for one, would act through the same comparison. I did not run one.

### B-004-F2 · Severity 5 · Five of seven rules I removed on purpose pass all 164 checks

**Result** a gap in the proof. The behaviour is right at this commit.

**Claim.** REQ-UX-004: "Check the final view state and the complete
ordered commands, including the absence of a command on refusal."
[COVERAGE.md](../../../build_tenants/main/design/COVERAGE.md#world-builder),
of the storage checks: "reject damaged records and verify append
outcomes". The checkpoint: "All 164 checks passed".

**Observed.** In scratch copies of the commit I changed one expression
at a time, so that one rule no longer applied. Five of the changed
copies pass the type check and all 164 documented checks. Each of the
five behaves differently from the commit in the case shown.

| Rule I removed | Checks failing | The changed copy, in my case |
|---|---|---|
| A save on a stale revision number is refused, the second-tab case | none of 164 | saves both. Two revisions are numbered R2 |
| A save whose source revision has changed in storage is refused | none of 164 | "Saved in this browser." |
| An operation with an input not bound is blocked | none of 164 | reports the operation as `ok` |
| A changed address asks before unsaved changes are lost | none of 164 | leaves without asking |
| A save is confirmed only when the record read back is the record written | none of 164 | "Saved in this browser." over a record cut to 40 characters |
| A stored draft is run again and compared | 1 of the 15 World Builder unit tests | not taken further |
| New, Sample, Open and Exit ask before unsaved changes are lost | 1 of the 15 World Builder browser tests | not taken further |

The five changes, for anyone repeating them:

| Rule | File | I replaced | with |
|---|---|---|---|
| Stale number | `src/world-storage.ts` | `(entry.kind==='revision'&&nextNumber(current,entry.world)!==entry.number)` | `false` |
| Changed source | `src/world-storage.ts` | `!same(source,current.revisions.find(r=>r.id===source.id))` | `!(true as boolean)` |
| Input not bound | `src/world.ts` | `return block('Connect '+port.label+(key?' · missing item '+key:'')+'.')` | `return ok('0','')` |
| Changed address | `src/browser.tsx` | `!window.confirm('Leave World Builder and discard unsaved changes?')` | `!(true as boolean)` |
| Readback | `src/world-storage.ts` | `if(result===raw)` | `if(result!==null)` |

**Consequence.** A later edit can remove any of the five and the count
stays at 164. The design section states three of them: "A descriptive
edge alone cannot supply an operation input." And: "An unreadable
library, changed source or uncertain write cannot silently replace a
record. Confirm a save only after reading the exact record back."

**Closes when** each of the five, removed on purpose, makes a check of
the documented suite fail.

**Confidence** high. Each change is one expression.

### B-004-F3 · Severity 5 · A card moved and saved reads as a changed item and as a newer revision

**Result** falsified, narrowly.

**Claim.** DESIGN.md, World Builder: "Compare uses stable node
identities, reports changed definitions and contrasts named results with
the predecessor or another revision." And: "Geometry persists in a
revision, but moving a card never changes its result."

**Observed.** A card moved with the arrow keys, and nothing else
changed, turns the status to "R1 · Unsaved". **Compare** then lists that
card under the label `x`, with the same value on both sides. After
**Save** the status is "R2 · Saved". A draft pinned to R1 now reads
"Pinned R1 · Newer revision available". R1 and R2 are equal apart from
positions.

**Consequence.** Compare reports a position as a changed definition,
under a field's name. A draft's reader is told of a newer revision of a
model that is the same.

**Closes when** the page tells a moved card apart from a changed model
wherever it reports a change, in Compare and on a draft.

**Confidence** high.

## Observation, not graded

[T-025](../../../../specification_methodology/v3/.ai-workspace/tickets/backlog/T-025-bind-reviewed-inputs-to-a-builder-request.md)
in the STDO lane cites a two-file manifest with SHA-256
`3c88600ddabcf76fc4a5745c0e81b3408761a4dc784c8851dc38e8b952bcc0e8`.
That manifest pins `src/world.ts` as `11712ab986c9…`. The file in this
commit is `ed5819efa12b…`. `tests/world.test.ts` is the same in both.
T-025 was committed four minutes before this subject. No commit in this
repository holds the pinned version of `src/world.ts`.

## Not performed

- Assistive technology, contrast, and whether people find it clear.
- The reverse of the storage separation: a G7 save leaving world
  records alone. The tests check the forward direction.
- A full browser store. I used a store that refuses, outside a browser.
- The 390 and 320 pixel widths, beyond running the tests that use them.
- The G7 pages, beyond their 67 browser tests.
- The page as served on port 4182. I opened the built file, as the
  tests do.
- A changed rule in the next build. I changed wording only.

My expectations, scripts and logs are in the scratch folder
`/private/tmp/claude-501/s/015257260625/scratchpad/v3q/appb/world`. It
does not outlive this session's scratch space.

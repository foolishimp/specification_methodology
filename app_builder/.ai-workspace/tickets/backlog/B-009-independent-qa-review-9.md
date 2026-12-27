# B-009 Independent QA review 9 · red team of the bounded-viewport trial and its architecture note · seven findings

- id: B-009
- type: bug
- ticket_category: ordinary
- status: backlog
- goal: Put the result of an independent red team review of the bounded-viewport trial, its code and its architecture note in front of the Multiverse decision owner before the next step builds on the trial's reported result.
- change_intent: None by the reporter. Each finding states what must become true. The decision owner chooses the response.
- change_class: awaiting triage by the decision owner
- re_entry_point: awaiting triage by the decision owner
- triaged_at: not triaged
- priority: not assigned
- created_at: 2026-12-27T21:14:26+10:30
- updated_at: 2026-12-27T21:15:22+10:30
- intake_source: Jim to the reviewer's session on 27 Dec 2026: a request for a red team review of the architecture, the code and the implementation design, together with the Writer's report, which begins "The PoC is running against real STDO and STDO Builder data." The standing grant is quoted in [B-001](B-001-independent-qa-review-1.md#authority-and-standing).
- affected_boundary: the untracked study folder `build_tenants/main/studies/world-canvas/`, in particular its `viewport/` trial and `ARCHITECTURE.md`; ticket T-037; the report made from them. No Product page, requirement, shared publication or installed file.
- links: [T-037](T-037-build-and-run-apps-on-one-canvas.md), [the trial](../../../build_tenants/main/studies/world-canvas/viewport/README.md), [the architecture note](../../../build_tenants/main/studies/world-canvas/ARCHITECTURE.md), [B-008](B-008-independent-qa-review-8.md)

This is a bug report, not a build request. Builder treats every Markdown
file in a ticket lane as a ticket and takes the backlog in name order.
Triage it before a Builder run here. The file is uncommitted. A ticket in
the lane is not receipt: the Writer has it only when pointed at this path.

## Words used below

- The **trial** is the experiment under `studies/world-canvas/viewport/`:
  seven code files of 744 lines, a stylesheet, a README and a design
  page.
- The **note** is `studies/world-canvas/ARCHITECTURE.md`, the proposed
  architecture the trial was built to test.
- The **report** is the message the owner passed to the reviewer. It is
  not a file in the repository. Its claims are quoted here so the Writer
  can see what was assessed. The return on disk is the 17:00 entry of
  T-037.
- The **selected canvas** is the World canvas of the same study folder
  (`app.jsx`, `board.jsx`, `workspace.mjs`, `candidate/machine.ts`), which
  T-037 records as chosen "as the foundation for Multiverse".
- A **frame** is what Builder would hand one session, for work or for
  evaluation. The trial reads one part of it: its list of Method
  sections. The project's Builder graph holds 13 frames. A **section** is
  one heading of an installed Method standard. A **reference** is one
  entry of a frame's list.
- A **placement** is one frame or section with a position on the map. A
  **district** is one of the six groups the map shows: five Method files
  and Builder.
- A **window** is the rectangle a pane asks about: a centre, a width and
  a height. The **budget** is what one reply may hold: 16 placements and
  12,288 bytes.
- The **reader** is `viewport/reader.mjs`, which answers a window. The
  **served path** is the path a pane uses: adapter, reader, HTTP, page.
- A **run**, in the trial's vocabulary, is one of two data sets prepared
  at startup, named `original` and `omission`. Nothing in it advances.
- The **stamp** is the SHA-256 of a whole run. Every reply carries it.

## Result

**No, not as proof of the hypothesis. Yes as a correct viewer of real
data whose figures all reproduce.**

The trial tests a narrower claim than the one reported as supported:
bounded reads of a snapshot that is finished before the server starts
listening. Three things follow from the code and from my runs.

1. Nothing executes while it is observed. What the report counts as
   execution is 26 calls of a function that returns the list it is
   given, all made before the first request can arrive.
2. The 100,000 placements were handed to the index function beside the
   served path. On the served path, growth moves or replaces what a
   window shows and changes every reply.
3. The real project is smaller than one reply: all 39 placements are
   7,987 bytes and a reply may hold 12,288. On real data the bound never
   had to work.

No finding is at severity 1 or 2. None says the Writer hid a limit: the
trial's README states most of them. The findings are about the distance
between what the trial tested and what was reported upward, and about
what the next step would inherit.

| Report | What the evidence shows | Result |
|---|---|---|
| Real STDO 3.3.5 and Builder W52B verified | The trial's own checks pass on my run. My recount of the graph gives the same figures. | satisfied |
| 13 frames, 26 sections | Reproduced. | satisfied |
| "Actual dependencies", 176 | 176 entries of declared reading lists. Eight of the 13 frames carry the same 18. The README's word is "references". | satisfied as a count, F1 |
| 100,000 placements, "Change in viewport payload" 0 bytes | True of the index function on rectangles placed by the test. Not measured on the served path. | not shown, F2 |
| "Additional execution from opening views", none | True by construction. No view code can reach the function. | not tested, F1 |
| "Browser and MCP observations" identical | True by construction. The MCP tool fetches the same address and returns the body. | satisfied, F5 |
| "All six automated tests passed." | 6 of 6 on a fresh copy. The same six pass when the index is replaced by a scan of every placement. | satisfied, F5 |
| "This supports the architectural hypothesis." | The execution half is untested. The scaling half is tested beside the served path. | not shown, F1 and F2 |

The note is sound in outline: commands, observation and deployment kept
apart over a recorded history, each view a bounded question. Its risk is
in three things it does not yet decide: what stands in for detail at
each scale (F3), what a request names and at which revision (F4), and
whether a view has one read call or two (F6).

## Standing and subject

Reviewer: Claude Fable 5.2, the independent QA session, under the grant
quoted in B-001. I wrote none of the subject. Beyond this ticket I
changed no file, and I made no commit. Severity is 1 highest to 5 lowest
and is mine. Priority and disposition are yours.

Subject: 33 files in the working tree over commit `4d3ca0baa`. They are
the 30 files of `build_tenants/main/studies/world-canvas/`, tickets T-037
and T-036 and the generated page
`build_tenants/main/dist/multiverse-lab/world-canvas/index.html`. The
study folder and T-037 are untracked, T-036 is modified and the page is
in an ignored folder: no commit holds any of this work. I listed the 33
with their SHA-256 at 20:42 Adelaide time on 27 Dec. The SHA-256 of that
list begins `119fe0db4f92f747`. The list was unchanged at 21:13. The
Builder graph they read has the SHA-256 the README gives, beginning
`7294cead6ed8117b`.

Tested against:

- the trial's own hypothesis and falsifiers in its
  [design page](../../../build_tenants/main/studies/world-canvas/viewport/DESIGN.md);
- the note's own
  [first implementation slice](../../../build_tenants/main/studies/world-canvas/ARCHITECTURE.md#evidence-and-next-proof)
  and its three checks;
- T-037, entries of 16:43 and 16:51 and the experience baseline;
- the Product, [One world, many views](../../../specification/PRODUCT.md#one-world-many-views)
  and [Boundary](../../../specification/PRODUCT.md#boundary);
- the tenant design, [Event sourcing in Multiverse](../../../build_tenants/main/design/DESIGN.md#event-sourcing-in-multiverse)
  and [Proposed shared canvas and project state](../../../build_tenants/main/design/DESIGN.md#proposed-shared-canvas-and-project-state);
- the six-session contract,
  [Public calls](../../../build_tenants/main/parallel/CONTRACT.md#public-calls)
  and [Questions, replies and views](../../../build_tenants/main/parallel/CONTRACT.md#questions-replies-and-views);
- the owner's direction as T-037 records it, and the coordinating
  conversation, which I read and do not quote.

## Performed

1. Read all of the trial's code, its README and design page, the note,
   T-037, and `methodOf` in the installed Builder.
2. Recounted the Builder graph without the trial's code: 9 vectors, 13
   frames, 176 entries, 26 distinct sections in five standards. Eight
   frames carry the same 18 entries.
3. Ran the trial's six tests on a copy-on-write copy of the Product:
   6 pass, 0 fail, 55.8 seconds.
4. Ran the note's two reproduction blocks on that copy. Both print what
   the note states.
5. Ran my own script against the trial's modules: probes P1 to P7 under
   [Reproduction](#reproduction).
6. Ran the six tests on a second copy with one line of the reader
   changed (F5).
7. Read the Writer's running preview: four reads and one visit to the
   page with **Compare omission**. The two stamps equal the README's
   digests. Reply sizes were 937, 2,076, 1,717 and 936 bytes.
8. Checked the installed Method and Builder folders: no file changed
   since 15:00 on 27 Dec.

## Not performed

- Any trial with a person, and any judgement of the look or the ease of
  use.
- Safari, and any browser run beyond the Writer's own headless Chromium
  test on my copy.
- An independent derivation of the release manifest or of Builder's 67
  members. The trial's scoped checks passed on my run.
- The other tools the note names. The Writer assessed them from their
  documentation. I checked none of the note's statements about them.
- The selected canvas's own checks from the 15:55 return, beyond the one
  count in F7.
- An MCP client against the running preview. The retained test connects
  one on my copy.
- The older whole-project check that flags
  `specification/requirements/UX.md`.

## What holds

- Every figure in the report and in the README's evidence table
  reproduces: 13, 26, 176 and 175; both digests; 937, 2,076 and 1,712
  bytes; 26 calls.
- The adapter checks what it reads. It checks the graph, the release
  manifest, each member and each section's text by SHA-256, and compares
  every returned list with the frame's list.
- Nothing is dispatched or written. The adapter imports one pure
  function and runs two read-only checkers. The installed folders are
  unchanged.
- The service answers one loopback address under a random 40-character
  path, GET only, and checks Host, Origin and the fetch site. Replies
  hold no file body and no user path.
- The page drops a reply that no longer matches its request, keeps each
  pane's place apart and holds a return path of at most 32 visits.
- The README and the design page state their limits plainly. The report
  is the stronger text.

## Findings

### B-009-F1 · Severity 3 · Nothing executes while it is observed, so the trial could not have failed on the half of the hypothesis that separates execution from observation

**Result** not tested. The reported value holds by construction.

**Claim.** The report: "This supports the architectural hypothesis."
and "Execution and observation can be separated, with independent
viewports consuming bounded projections of a common underlying system."
Its table gives "Additional execution from opening views" as none. The
trial's design page: "An application can execute once without a viewer
and serve two independent observers. Changing a viewport, tracing a
relationship or reconnecting leaves the recorded output and execution
count unchanged." The note: "An independently hosted run can continue
with zero viewers." T-037 at 16:43: "The next proof is one local run
with zero, one and multiple bounded readers."

**Observed.**

1. What is counted. The count rises once for each call of the installed
   Builder's `methodOf` (`builder.mjs` lines 65 to 73). With a release
   path given, that function returns the frame's own list: its body
   reads `b.frame?.method ?? []`. Probe P1: every returned list equals
   the list given. The trial asserts the same by deep equality. The 176
   references are the graph's declared lists passed through unchanged.
2. When. `serve()` prepares the source and builds both runs
   (`server.mjs` lines 31 and 32) and only then starts listening
   (line 51). All 26 calls are over before a request can arrive. The
   request handler reaches the reader alone (line 48), and the reader
   holds frozen results with no reference to the function. That the
   count is 26 after any number of views is fixed by the shape of the
   program. No test could have found another value.
3. Nothing advances. There is no clock, event or position. The design
   page says so: "Start with the prepared observations. The only changes
   in the UI are local navigation."
4. The copy. The adapter removes one entry from one frame's list
   (`builder.mjs` line 87) and the function returns the shorter list.
   The page shows that removal: 18 sections and 17. No consequence of
   the omission is computed. The report offers the comparison "to see
   the consequences of removing one Method requirement from Builder’s
   reading list". The same omission was recorded on 22 and 23 Dec in
   [the build-chain sources](../../../examples/build-chain/SOURCES.md):
   "Omitting **Effect membrane** removed just that heading."
5. The check the note set for this half was not built. Its first slice:
   "Put one Harbour Works run behind a local process and serve two
   windows from indexed, authorised observations." Its second check:
   "With identical commands and inputs, compare committed history,
   result and simulated cost against a run with zero readers." Its
   third: "Flood, delay, reorder and interrupt updates." The trial has
   no history, cost or update.
6. The tenant's contract names what was built: "A static inspection
   uses null trial, branch and times. The read side of a static history
   holds the catalogue alone with subject and allowed roles. Do not
   manufacture an execution."

**Consequence.** "This supports the architectural hypothesis." beside
no added execution reads as evidence that a running system can be
watched without being disturbed. The trial could have returned no other
value. The next build
would rest the split between a running system and its viewers on a
result that did not test it. What the trial does show, that a prepared
snapshot can be read in bounded pieces by two panes and an MCP client,
was not in doubt.

**Containment.** The report adds: "Continuous execution, cloud
distribution and production scalability remain unproven." The README
says the adapter "prepares both observations once at server startup"
and that "A requested section establishes a reference. The experiment
makes no claim that an agent read it, that a review passed or that a
build completed."

**Closes when** either holds. A trial in which something advances while
panes attach, move and close returns the same committed history, result
and cost as the same inputs with no reader. Or the record states that
this trial is a static inspection and that the execution half of the
hypothesis is untested.

**Confidence** high, from the code and P1.

### B-009-F2 · Severity 3 · The 100,000 placements never passed through the served path, where growth moves or replaces what a window shows and changes every reply

**Result** not shown on the served path.

**Claim.** The report's table: "Additional synthetic off-screen
placements" 100,000 and "Change in viewport payload" 0 bytes. The design
page: "With a fixed camera and detail budget, adding distant placements
leaves the visible identities and payload unchanged." T-037 at 17:00:
"The 1,712-byte spatial result stayed identical with 100,000 synthetic
distant positions." The note: "The scaling target is a fixed client
working set for a fixed display budget as the project grows."

**Observed.**

1. What was measured. The third test builds a second index from the 39
   real placements and 100,000 more, each at a position the test
   chooses, far to the right (`proof.test.mjs` lines 69 to 74). It
   compares the text of the index function's answer: 1,712 bytes, the
   kind and the items alone. The reply a pane receives for that window
   is 2,076 bytes (P1) and also carries the run, the stamp, the totals,
   the focus and the mode.
2. The served path takes no position from outside. The reader computes
   every position from the number of items in its district (`reader.mjs`
   lines 20 to 35, under the comment "Only this adapter assigns display
   positions to the supplied observations."). A project cannot grow at a
   distance there. What growth does on that path, with the trial's
   reader and the real data plus added sections:
   - P5a. One section added in another district. The visible items are
     the same. The reply is not: the stamp and the totals differ. Every
     reply carries the digest and totals of the whole run, so a change
     anywhere changes every reply of every pane.
   - P5b. One section added to the district in view: 1 of the 13 earlier
     placements moves. Four added: the window no longer returns the 13.
     It returns the six-group summary.
   - P5c. 100,000 sections added to one district. That district's grid
     then spans x −43,594 to 41,094 and y −36,660 to 38,940 and lies over
     every other district. The Builder window that returned 13 items
     returns the six-group summary. The reader took 4.0 seconds and
     228 MiB to build its indexes in the run printed below, and between
     1.1 and 4.3 seconds across three runs.
3. The real data never needed the bound. P2: all 39 placements of the
   real project are 7,987 bytes and a reply may hold 12,288. Only the
   limit of 16 items keeps the whole project out of one reply. No
   district holds more than 13 (P3).
4. No page was given the 100,000. The README: "No synthetic items appear
   in the served project." So no payload, memory or drawing was measured
   in a browser.
5. The server's side grows with the project. A search over the grown
   catalogue reads every label. At 100,000 it took 69 ms in the run
   printed below, inside the one process that answers every pane.

**Consequence.** "0 bytes" beside "100,000" reads as: the view of a real
project stays the same as the project grows. What was shown is that the
rectangle index of SQLite returns the same rows when rows are added
elsewhere. The note had measured that at 16:47 on the Harbour Works
rectangles. On the served path the view depends on the size of the
project in three ways: where things are, when detail gives way to the
summary, and what every reply contains.

**Containment.** The README's sentence is exact: "Adding 100,000
synthetic distant placements left the 13-item spatial result
byte-identical at 1,712 bytes." It also says: "The test bounds results,
with no latency or constant server-memory claim."

**Closes when** either holds. The growth measurement runs through the
path a pane uses, counts the whole reply, and shows that what a fixed
window returns is unchanged when items are added outside it. Or the
record states the measurement as a property of the index function on
rectangles it is given.

**Confidence** high, from P1, P2 and P5.

### B-009-F3 · Severity 3 · A window over its budget is answered with every group of the whole project, and the groups are a table of six names inside the reader

**Result** at risk. The page labels the answer truthfully.

**Claim.** The design page: "With too much local detail, return indexed
summaries." The note, for the World view over budget: "Return site
summaries and boundary connections." Also: "Distinguish a summary from
an exact result." and "Keep cameras, tiles, subscriptions, cloud
providers and rendering code outside the models." The Product, Boundary:
"Each domain’s types, units, rules, algorithms and display conventions
live entirely in the owning model contracts." and "They embed no domain
behaviour, even as an option or default."

**Observed.**

1. The answer ignores the window. For more than 16 placements the index
   returns every group it holds (`reader.mjs` line 57). P4: a window
   holding 26 items of two districts and a window holding all 39 get the
   same six groups with whole-project counts, the same items as the
   overview. The page says so: "Dense area · Showing project totals".
2. There are two levels: up to 16 placements, or all groups. With 13
   placements in each of the two large districts, a pane shows the
   detail of one large district or of a few small ones, or the project
   totals. No answer exists for the two large districts together or for
   part of a district that has outgrown the limit.
3. The summary has no bound of its own. Its size is the number of groups
   in the project. P7, on the index function called directly as the
   trial's own 100,000 test calls it: 2,000 groups inside one window give
   2,000 items and 82,933 bytes. The served reader would refuse that
   reply (`Reply exceeds pane budget`), and the page would report the
   pane as disconnected. The case cannot arise in the trial because its
   groups are fixed at six.
4. The groups are typed into the reader. Lines 12 to 15 list five Method
   file names and `builder`, each with a label and a position. A section
   of any other file stops the reader with "Missing display group"
   (line 33); the trial's fifth test asserts that as a refusal. The
   installed release holds 827 heading lines in 24 standards files. The
   frames reference 26 headings of five.
5. The reader holds more of this one subject: the two run names
   (line 6), the rule that the two runs differ by exactly one reference
   (line 114) and the shape of frames and sections. The page draws the
   overview's connecting lines from each group's count of uses to one
   fixed point (`client.jsx` lines 72 to 75). That is right only while
   every reference starts at Builder. The summary reply carries no
   connections.
6. The note leaves the meaning of a summary open. It asks to "Precompute
   summaries at several scales." and to "Apply access and knowledge
   rules **before** counting, summarising or exposing connections." A
   summary prepared ahead of time has not had one reader's access and
   knowledge applied first, unless one is kept for each. The note does
   not say which rule gives way. The Product already has a relation that
   stands in for detail: "**Refinement** expands a declared composition
   or follows the mapping to its procedure and machinery. Collapse
   returns along the path taken."

**Consequence.** What stands in for the things that cannot be shown is
the question that decides whether the canvas can be zoomed out over a
large project. The trial answers it with six names in the reader. If the
reader is carried forward as built, each new subject needs its own table
in shared code, which the Product's boundary rules out.

**Containment.** The page says "project totals". T-037 at 16:47 keeps
this open: "Integration, dense summaries and load tests remain open."
The trial is a study, not shared code.

**Closes when** the answer for a window over its budget is about that
window; fits the budget whatever the size of the project, at each scale
between one item and everything; and takes its groups from something the
subject's model declares, with no name of a subject in the reader. A
check fails when any of the three is untrue.

**Confidence** high for 1 to 5, from the code, P4 and P7. Item 6 is my
reading of the note.

### B-009-F4 · Severity 4 · A request names an item by its position in a list and carries no revision, so the same request denotes another item after the source changes

**Result** falsified by P6 for a changed source. It cannot occur within
one process of the trial.

**Claim.** The note, on what a viewport sends: "Send a request identity,
generation, subject and revision, optional run and branch, position,
perspective, window and limits." On what comes back: "Identify the
answered question, confirmed position and coverage." The tenant design:
"One navigation state holds the active model or application and
revision, selection, trail, items kept in context, viewport, layer and
focus."

**Observed.**

1. An identity is a place in a list: `'f'+i` for a frame (`builder.mjs`
   line 96) and `'s'+sections.length` for a section (line 62). A request
   holds a run name, a mode, an id, a page, a centre, an extent and a
   search text (`reader.mjs` lines 5 to 11). It holds no subject, no
   revision and no identity of its own. The reply carries the stamp. The
   page compares the run, the mode and the focus of a reply with its
   request (`client.jsx` line 25) and does not compare the stamp.
2. P6. With one heading no longer referenced by any list, the same
   request, `{"run":"original","mode":"links","id":"s3"}`, opens
   "Constitutional chain" before and "Specification surface rule" after.
3. The trial's fifth test covers another case: a section missing from
   the catalogue while a frame still names it is refused. A consistent
   change of the source is not refused. It renumbers.
4. Within one process this cannot happen: the adapter loads one graph by
   its SHA-256. It happens across a restart on a changed graph or
   release, for a link, a saved place or an MCP caller that kept an id.
5. The request admits ids up to 9999 (`reader.mjs` line 7). P5c: `s9999`
   opens and `s10000` is refused. The wire form sets a ceiling of 10,000
   frames and 10,000 sections.

**Consequence.** A selection, a return path or an MCP question can come
to be about a different section without notice. T-037 asks to "Carry
this experience forward across STDO, STDO Builder, Multiverse and
business examples." and the page exists to compare an original with a
changed copy. For both, the name of a thing has to outlive a change to
the list it sits in.

**Containment.** One pinned graph for each process. The stamp lets a
caller that kept the earlier one see that something changed. The page
keeps no selection across a reload.

**Closes when** a request names its subject by an identity that survives
a change of the source and says which revision it asks about. A request
about another revision is answered for that revision or refused, and is
never answered about a different item.

**Confidence** high, from the code and P6.

### B-009-F5 · Severity 4 · The six tests pass with the index replaced by a scan of every placement, the failure the note's own check was written to catch

**Result** falsified for the note's criterion.

**Claim.** The note's first check: "Check transferred bytes, resident
records, render work and reader visits so a full scan hidden behind
clipping fails." The README: "21 windows matched the full scan." and
"Browser HTTP and MCP returned identical JSON for the overview, this
window and the changed page in both runs." The report: "All six
automated tests passed."

**Observed.**

1. In a copy I replaced the index query (`reader.mjs` line 54) with a
   loop over every placement. The change is under
   [Reproduction](#reproduction). All six tests pass. The third test,
   which holds the 100,000 placements, takes 2.7 seconds in place of 0.5
   and passes. The tests compare results. None counts rows read, visits
   or time.
2. The transport test compares browser HTTP with MCP on one request for
   each run, the second page of a reading list (`transport.test.mjs`
   lines 17 to 33 and 126). It does not compare the three replies the
   README names. The MCP tool fetches the same address and returns the
   body (`mcp.mjs` line 16), so the replies are equal by construction in
   either case.
3. The count of 26 is asserted before and after the views. See F1.
4. The dense case asserts at most 16 items on six fixed groups. See F3.

**Consequence.** The suite stays green if the bounded reader is replaced
by one that reads everything and clips, which is the failure the note
names. "All six automated tests passed." tells the owner that the
answers are right. It does not tell that the reads are bounded.

**Containment.** The README: "The test bounds results, with no latency
or constant server-memory claim."

**Closes when** a check counts the reader's work for one read, in rows
or placements visited, and fails when that grows with the size of the
project for a fixed window; and each statement of evidence in the README
names a check that is retained.

**Confidence** high, from the run.

### B-009-F6 · Severity 4 · The trial adds a second read call beside the one the tenant's contract already defines for this case

**Result** at risk.

**Claim.** The contract's table gives the platform session one export,
`read`, with the fields "history, question, request, grant" and the
result "reply". It says the question "pins `subject`, `trial`, `branch`,
simulated `role`, `position`, `effective` and `known`", that "The reply
echoes the request beside its answer." and that "Distinct callers can
compare canonical answer bytes by sorting object keys recursively and
preserving array order." The note: "Give commands, reads and projections
separate versioned interfaces." and "The canvas still needs its own
integration."

**Observed.**

1. The trial's read is a GET of an object of nine fields (F4, item 1).
   Its reply holds the run, the stamp, the totals, the focus and the
   mode, with a kind and items or with rows and a page. It shares no
   field with the contract's question, request, grant or reply.
2. The contract names this case, a static inspection (F1, item 6). An
   earlier study serves the contract's call across a process boundary
   with a delayed and duplicated reply and a withdrawn grant:
   [the process test](../../../build_tenants/main/studies/one-world-play/process.test.mjs).
3. What the trial has and the contract lacks is two things: the window
   and the budget. The note lists both as parts of the one request:
   "position, perspective, window and limits".
4. The trial's reply says how complete it is only by its kind and by a
   flag for a crowded window. It names no caller, grant or role. The
   design page states the limit: "This is a local inspection experiment
   on one access scope."

**Consequence.** The tenant now has more than one way to ask an owner
for a view. A proof made on one does not carry to the other. Late
replies and lost authority were shown on the contract's call. Bounded
windows were shown on the trial's.

**Containment.** The trial is a study and says so.

**Closes when** the design records one read call for a view, with the
window and the budget stated in the terms of the existing question and
reply; or records why a second call is kept and which one a pane uses.

**Confidence** high for the observations. That one call is enough is my
reading.

### B-009-F7 · Severity 4 · The page behind the report's link is a separate viewer of a reading list; the selected canvas is unchanged and still draws everything

**Result** at risk of being misread.

**Claim.** The report's link reads "Open the Multiverse canvas". T-037,
experience baseline, records the selection of the World canvas "as the
foundation for Multiverse" and asks to "Carry this experience forward
across STDO, STDO Builder, Multiverse and business examples." The note,
on that canvas: "[Board and Timeline](../../../build_tenants/main/studies/world-canvas/board.jsx)
enumerate all buildings and all lane-by-step cells respectively." and
"The canvas still needs its own integration."

**Observed.**

1. The page behind the link is `viewport/client.jsx`, 201 lines written
   for the trial. From the canvas study it takes the building artwork
   and one camera function (lines 5 and 6) and nothing else. It has no
   project, model, binding, run or timeline. Its tabs are World,
   Systems, Trace and Find over frames and sections.
2. The selected canvas is untouched by the trial. It holds its project
   in the page and draws every building. I reran the note's count on my
   copy: 4, 24, 204 and 204 building controls for 0, 10 and 100 distant
   copies and 100 stacked ones, as the note states.
3. The data are not a Multiverse project. The same two subjects exist in
   the Product's own model format: seven models in
   `examples/build-chain/models.json`, among them `builder`, and two in
   `examples/stdo/models.json`. The trial reads the Builder graph and
   the release through its own adapter and draws frames and sections as
   buildings.

**Consequence.** Nothing shown about a bounded view yet applies to the
canvas chosen as the foundation, or to a project made of models. A
reader of the report may take the link for that canvas working over a
backend.

**Containment.** The design page: "Keep the existing offline canvas
intact." The README says the trial keeps the offline canvas separate.

**Closes when** the record says which page is which, and the next trial
of the bounded view names its client and its subject: the selected
canvas or another viewer, a project of models or another data set.

**Confidence** high, from the code and the count.

## Observations, not graded

- **Every pan is a request.** The page sends the exact centre and extent
  for each step after 30 ms and keeps one reply for each pane. The
  note's "Use coarse tile addresses where exact camera coordinates are
  unnecessary." and "Share cached answers only for matching questions,
  positions and access." are untried. With a reader on another machine
  this sets the request rate and what the reader learns about where a
  person looks.
- **What makes an answer stale is undecided.** The stamp is the digest
  of the whole run, so any change makes every answer stale (P5a). The
  note ties changes to a base and a next position. Neither says which
  change concerns which window.
- **A second durable record.** The note suggests a delivery service
  "when independent services need durable delivery" and guards it:
  "Keep branch history and knowledge time under the run owner." The
  tenant design makes the recorded events of a branch the authority and
  rebuilds views from them. A durable delivery log is a second place a
  reader could recover from. Untried.
- **Tools.** The note: "The only new tool exercised here is SQLite." It
  is Node's built-in binding, which prints an experimental warning, and
  the trial calls it synchronously in the process that answers every
  pane.
- **What the trial had to invent.** A window, a budget, the kind of an
  answer, a placement, a group and a stamp. None is yet a named term of
  a model or of the contract. The 17:00 return lists what stays open and
  names nothing to carry back.
- **Record.** The trial's record is T-037 in the backlog lane with
  status `backlog`. It holds four Writer returns, each opened with
  "After Executive intake I resume". The folder for experiment records,
  `.ai-workspace/sprints/`, holds its template alone. The
  [guide](../../../contracts/POC.md) makes that record optional.

## For the owner

Four decisions sit behind the findings. Each is yours or the design
owner's. I state none of them as settled.

1. Whether the next step tests the execution half, something advancing
   with no reader, one and several, before anything is built on the
   split (F1).
2. What stands in for detail at each scale: the composition a subject's
   model declares, or a grouping chosen for display. And which rule
   gives way when a summary is prepared ahead and access must be applied
   first (F3).
3. Whether a position on the canvas is project data that stays where it
   was put, or a choice each reader makes (F2).
4. Whether a view has one read call or two (F6).

## What would invalidate this result

- A later state of the trial in which added items pass through the
  reader's own placement, or in which something advances after startup.
  This review is of the 33 files as listed above.
- A record of a running trial that I did not find. I looked in the
  study folder, T-037 and the newest posts.
- A Builder function other than the installed `methodOf` of
  `3.3.3-dev.w52b.g771c83dda8`.

## Reproduction

The script below imports the trial's own modules and writes nothing. I
ran it on a copy-on-write copy of the Product. Save it outside the
repository as `repro.mjs` and run it from the repository root after the
environment the trial's README names:

    . scripts/stdo-env.sh
    node repro.mjs app_builder/build_tenants/main/studies/world-canvas/viewport

It needs the main tenant's installed packages and takes about 40
seconds. It ended with exit code 0 at 21:06 Adelaide time on 27 Dec with
Node v24.7.0. The times and the memory figure in P5c differ from run to
run.

```js
// Usage: node repro.mjs VIEWPORT_DIR      (VIEWPORT_DIR = .../studies/world-canvas/viewport)
// Needs the environment of scripts/stdo-env.sh. Imports the study's own modules, writes nothing.
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {performance} from 'node:perf_hooks'

const base = process.argv[2]
const {prepare, execute} = await import(pathToFileURL(base + '/builder.mjs').href)
const {reader, spatial, LIMIT, MAX_BYTES} = await import(pathToFileURL(base + '/reader.mjs').href)
const sha = s => createHash('sha256').update(s).digest('hex')
const bytes = v => Buffer.byteLength(JSON.stringify(v))
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const inside = (places, w) => places.filter(p => Math.abs(p.x - w.x) <= w.w / 2 + 120 && Math.abs(p.y - w.y) <= w.h / 2 + 110)
const span = a => a.reduce((m, v) => Math.min(m, v), Infinity) + '..' + a.reduce((m, v) => Math.max(m, v), -Infinity)
const say = (...a) => console.log(...a)
// A run with n more sections in one file. Positions are left to the study's reader, as for every served item.
function grow(run, n, file) {
  const extra = Array.from({length: n}, (_, i) => ({id: 's' + (run.sections.length + i), title: 'Synthetic ' + i, file, line: 1, end: 2, sha: '0'.repeat(64)}))
  const result = {run: run.run, pins: run.pins, frames: run.frames, sections: [...run.sections, ...extra]}
  return {...result, digest: sha(JSON.stringify(result))}
}

const source = await prepare()
const original = execute(source, 'original'), copy = execute(source, 'omission')
const obs = reader([original, copy])
const places = obs.places('original')
const world = (r, w) => r.read({run: 'original', mode: 'world', ...w})
const builderWin = {x: 0, y: 0, w: 1120, h: 740}
const overview = world(obs, {}), w0 = world(obs, builderWin)

say('P1 figures: frames', original.frames.length, '| sections', original.sections.length, '| references', original.frames.flatMap(f => f.inputs).length,
  '| copy', copy.frames.flatMap(f => f.inputs).length, '| calls of methodOf', source.calls)
say('   digests', original.digest.slice(0, 16), copy.digest.slice(0, 16), '| overview', bytes(overview), 'bytes | window reply', bytes(w0), 'bytes,', w0.items.length,
  'items | items alone', bytes({kind: w0.kind, items: w0.items}), 'bytes')
say('   every projected list equals the list given:', source.frames.every(f => same(source.project(f.frame), f.frame.method)))
say('P2 the whole real project: all', places.length, 'placements are', bytes(places), 'bytes; one reply may hold', MAX_BYTES, 'bytes and', LIMIT, 'items')

const zones = new Map()
for (const p of places) zones.set(p.zone, (zones.get(p.zone) ?? 0) + 1)
say('P3 districts:', [...zones].map(([k, n]) => k + ' ' + n).join(', '))

for (const w of [{x: -625, y: 0, w: 2400, h: 900}, {x: 0, y: 570, w: 3600, h: 2300}]) {
  const held = inside(places, w), r = world(obs, w)
  say('P4 window', JSON.stringify(w), 'holds', held.length, 'items of', [...new Set(held.map(p => p.zone))].join(' + '))
  say('   reply:', r.kind + ', crowded', r.crowded + ',', r.items.map(g => g.label + ' ' + g.count).join(', '), '| same items as the overview:', same(r.items, overview.items))
}

{
  const one = reader([grow(original, 1, 'standards/TICKETS.md'), grow(copy, 1, 'standards/TICKETS.md')]), w1 = world(one, builderWin)
  say('P5a one section added in another district: visible items identical', same(w0.items, w1.items), '| reply byte-identical', same(w0, w1),
    '| fields that differ:', Object.keys(w0).filter(k => !same(w0[k], w1[k])).join(', '))
  one.close()
  const uxWin = {x: -1250, y: 0, w: 1120, h: 900}, before = world(obs, uxWin)
  const at = r => (r.items ?? []).map(p => p.id + '@' + p.x + ',' + p.y)
  for (const n of [1, 4]) {
    const more = reader([grow(original, n, 'standards/UX.md')]), after = world(more, uxWin)
    say('P5b', n, 'section(s) added to the district in view: before', before.kind, before.items.length, '| after', after.kind, after.items.length, '|',
      after.kind === 'detail' ? at(before).filter(k => !at(after).includes(k)).length + ' of the 13 earlier placements moved' : 'the 13 earlier placements are no longer shown')
    more.close()
  }
  const t0 = performance.now(), rss0 = process.memoryUsage().rss
  const big = reader([grow(original, 100000, 'standards/TICKETS.md')])
  const ms = Math.round(performance.now() - t0), mib = Math.round((process.memoryUsage().rss - rss0) / 1048576)
  const wb = world(big, builderWin), bp = big.places('original')
  say('P5c 100,000 sections added to one district: the same Builder window was', w0.kind, w0.items.length, 'and is now', wb.kind, wb.items.length, 'crowded', wb.crowded)
  say('   the reader built its indexes in', ms, 'ms and', mib, 'MiB; its layout spans x', span(bp.map(p => p.x)), 'y', span(bp.map(p => p.y)))
  const f0 = performance.now(), found = big.read({run: 'original', mode: 'find', text: 'synthetic 99999'})
  say('   find:', found.rows.length, 'row in', (performance.now() - f0).toFixed(1), 'ms')
  for (const id of ['s9999', 's10000']) {
    try { say('   open', id, '->', big.read({run: 'original', mode: 'links', id}).focus.title) }
    catch { say('   open', id, '-> refused by the request schema') }
  }
  big.close()
}

{
  const drop = source.sections[0]
  const frames = source.frames.map(f => ({...f, frame: {...f.frame, method: f.frame.method.filter(m => !(m.file === drop.file && m.section === drop.title))}}))
  const sections = source.sections.slice(1).map((s, i) => ({...s, id: 's' + i}))
  const later = reader([execute({pins: source.pins, frames, sections, project: f => f.method}, 'original')])
  const q = {run: 'original', mode: 'links', id: 's3'}
  say('P6 heading', JSON.stringify(drop.title), 'removed from every list; the same request', JSON.stringify(q), 'opens',
    JSON.stringify(obs.read(q).focus.title), 'before and', JSON.stringify(later.read(q).focus.title), 'after')
  later.close()
}

{
  // At the level of the study's own 100,000-placement test: the index function, called directly.
  const many = Array.from({length: 2000}, (_, i) => ({id: 'g' + i, group: 'group-' + i, count: 1, x: i % 9, y: 0}))
  const idx = spatial(many), r = idx.window({x: 0, y: 0, w: 1120, h: 740})
  say('P7 2,000 placements in 2,000 groups inside one window: the index answers', r.kind, 'with', r.items.length, 'items,', bytes(r), 'bytes')
  idx.close()
}
obs.close()
```

Its output:

```text
P1 figures: frames 13 | sections 26 | references 176 | copy 175 | calls of methodOf 26
   digests f6a40ee7915bc5fa 1f7739b77b9eb60c | overview 937 bytes | window reply 2076 bytes, 13 items | items alone 1712 bytes
   every projected list equals the list given: true
P2 the whole real project: all 39 placements are 7987 bytes; one reply may hold 12288 bytes and 16 items
P3 districts: UX 13, STDO Builder 13, Design 3, Tickets 1, Specification 7, World model 2
P4 window {"x":-625,"y":0,"w":2400,"h":900} holds 26 items of UX + STDO Builder
   reply: summary, crowded true, UX 13, STDO Builder 13, Design 3, Tickets 1, Specification 7, World model 2 | same items as the overview: true
P4 window {"x":0,"y":570,"w":3600,"h":2300} holds 39 items of UX + STDO Builder + Design + Tickets + Specification + World model
   reply: summary, crowded true, UX 13, STDO Builder 13, Design 3, Tickets 1, Specification 7, World model 2 | same items as the overview: true
P5a one section added in another district: visible items identical true | reply byte-identical false | fields that differ: stamp, totals
P5b 1 section(s) added to the district in view: before detail 13 | after detail 14 | 1 of the 13 earlier placements moved
P5b 4 section(s) added to the district in view: before detail 13 | after summary 6 | the 13 earlier placements are no longer shown
P5c 100,000 sections added to one district: the same Builder window was detail 13 and is now summary 6 crowded true
   the reader built its indexes in 3953 ms and 228 MiB; its layout spans x -43594..41094 y -36660..38940
   find: 1 row in 69.0 ms
   open s9999 -> Synthetic 9973
   open s10000 -> refused by the request schema
P6 heading "Types" removed from every list; the same request {"run":"original","mode":"links","id":"s3"} opens "Constitutional chain" before and "Specification surface rule" after
P7 2,000 placements in 2,000 groups inside one window: the index answers summary with 2000 items, 82933 bytes
```

The sections that P5 adds are referenced by no frame. Placement does not
depend on references.

The change for F5, made in a copy of the study folder and run with the
README's test command:

```diff
-        const hits=query.all(x+w/2,x-w/2,y+h/2,y-h/2,LIMIT+1)
+        const hits=[];for(let n=0;n<places.length;n++){const p=places[n];if(p.x-120<=x+w/2&&p.x+120>=x-w/2&&p.y-110<=y+h/2&&p.y+110>=y-h/2)hits.push({n})}
```

The six results on the changed copy. I removed the times, except the
third test's, which I give beside its time on the unchanged copy:

```text
✔ exact frames, one missing input, independent evaluation, no collateral change
✔ all 176 references are recoverable in both directions, with the original source coordinates
✔ indexed spatial hits equal full inspection and overflow gets explicit summaries (2705 ms; 527 ms unchanged)
✔ bounded views leave both completed runs alone and malformed requests fail closed
✔ a known missing observation is refused, never redirected to a different heading
✔ one backend with no viewers, the MCP reader, two panes, reconnect and stale replies
pass 6, fail 0
```

A session that STDO Builder starts takes its frame and its basis from its packet. Under the method release 3.3 a packet can say this in the method's own words. An agent whose packet names the frame to adopt, on an exact basis that its assigning authority verified, adopts that frame instead of the method's entry frame. Builder already verifies the release once in each run. Each packet it writes on a verified release should say so. Then an agent that also reads the method's bootstrap block in the folder's agent files has no second instruction to follow. This ticket does not change the intent or the product definition. The one exception: under 4.(b) below, the owner may choose to record his ruling in the product definition, in his own words.

How it is today. Read in the source on the branch `trial/builder-on-3.3-rc.6` at `292113bdf` on 30 November 2026. Not tried with an agent.

- Each vector of the method's graph (`src/method/graph.json`) declares its frames, by name and revision. Only the frame of `induct-ticket` names terms of the method: three sections, TICKETS "Types", SPEC_METHOD "Change classes" and SPEC_METHOD "Universal intake triage", 5,675 bytes on rc.6. Every other packet says `- frame: <name>, revision 1.` and `do not read: ... nor anything of the method`. A session that writes or judges the design, the tests or the code is told to read no byte of the method.
- A run asks the method's manager once to verify the release that the definition file selects. This is `releaseOf` in `src/flows/run.ts` and `methodAt` in `src/services/files.ts`. A packet gives the folder the release is installed in only where its frame names terms of the method (D104). For every other frame it names the release by its identity alone and does not say whether it was verified.
- Some folders' agent files hold the method's bootstrap block. Builder's own do, on main and on the trial branch. An agent that Builder starts in such a folder reads the block as part of the folder's CLAUDE.md. Step 4 of the block says to load the method's entry frame, `standards/frames/bootstrap.md`, with the common parts it links. On rc.6 that is 27,033 bytes; on 3.1.0-rc.3 the page alone is 101,990. On main, step 4 has no exception, and the packet's "nor anything of the method" has always contradicted it. The repin to rc.6 added an exception: it applies where the packet names the frame to adopt on a basis its assigning authority verified. Builder's packets do not say the basis was verified, so the exception is not met. Set-up writes no such block into a governed product (D106), so all this arises only where someone ran `stdo bootstrap`.
- Step 5 of the block sends the agent to Builder's own reference-frame basis, `specification/REFERENCE_FRAME_BASIS.md`. That page does not say that a session started with a packet takes its frame and its basis from the packet. The page that set-up writes for a governed product does say this.

Wanted:

1. Consider a packet whose method release the framework verified in this run. Its frame line states three facts: the frame is declared by the product's governing graph; this packet activates it, as the frame this session adopts; and the release named below is the one the framework verified at the start of this run. The line states facts and gives no instruction about the method's entry frame. The bootstrap block's own exception applies to those facts. Where the release was not verified, the line says so and says the session judges by the packet alone. Where no frame is declared, the line stays as it is. The installed folder is given only where the frame names terms of the method, as today. No line is added: the frame line is rewritten, so the packet keeps its number of lines.
2. Two parts of the minimum that the method's activation packet holds (REFERENCE_FRAME section 11; ACTIVATION, Intake) are missing from Builder's packets today. These lines change anyway, so this ticket adds them, each inside an existing line:
   - that no capability envelope is declared for the session's agent;
   - that the verdict's yes, no and cannot are the method's `satisfied`, `falsified` and `indeterminate`.
   The subject stays named by its place, read as it stands, by guard rails 2 and 3.
3. The line reads the same on every release. On a release whose bootstrap block has no such exception, it says no more than the set-up page already says.
4. Owner's decision, needed before induction. Four sessions write the intent, the product definition or the requirements: write-intent, write-product, write-requirements and write-specification. For them, the method's SPEC_METHOD section 4, "Procedures", says to load the entry frame when bootstrapping a project or repricing a requirement surface. The block's exception gives way to that rule. The method already asked this on 3.1.0-rc.3, and Builder's packets forbid it. One of:
   - (a) The frames of those four vectors name the entry frame and the common parts as terms of the method, at revision 2, and their packets do not claim the exception. Each such session then reads 27,033 bytes more. The packet still bars the rest of the method. So the session reads the entry page and the common parts, but not the routes they send it to "when material". That is a partial adoption, not the whole entry the method's rule describes.
   - (b) The framework's verified packet stands for the entry in those sessions too. The framework resolves the definition, verifies the basis and binds the frame, which is what the entry frame's evaluation returns. The owner says where this is recorded. Precedent: his words in ticket 261126-142522-5e02, "The installed bootstrap is for entry before the task is known. At dispatch the product and task are known."

Done when tests that fail on the trial branch pass, on a built product:

- With a stand-in manager that verifies the release, as in `tests/worker_context.scenario.test.ts`, the working and the evaluating packets of the build both say: the frame is the graph's, the release is verified, and the frame is adopted in place of the entry frame. Neither names a section of the method. Neither has more lines than today.
- Where the manager's report is wrong, missing or not valid (the modes that test already has), the line says the release was not verified and the session judges by the packet alone. No packet claims the exception.
- The induction's packet names its three sections as today, with the new frame line.
- Each packet says that no capability envelope is declared. Each evaluating packet maps yes, no and cannot to the method's three values.
- With 4.(a), the specification's packet names the entry frame and does not claim the exception. With 4.(b), it claims the exception like the build's.

Every acceptance of REQ-ALG-007 that this ticket does not change still passes as it does now.

Measured as qualification evidence. It is kept in the workspace, outside the event log, the ticket and the product's records. The subject is a disposable governed product on rc.6. Its agent files get the bootstrap block from `stdo bootstrap` against the private rc.6 store. Builder's own self-build runs the installed Builder, so it cannot show the new line before a release; use Builder built from source instead. Run the working session of the build cold three times on the trial branch and three times after this ticket, with the same ticket, model, tools and cache conditions. Record from each session's own transcript:
- the bytes the agent read of the method release;
- its reads of the method outside the sections its packet names;
- its calls to the method's manager;
- the time and input tokens to its first task-specific read.

Do the same for one requirements session if 4.(b) is chosen.

If the sessions before this ticket already read nothing of the method, the saving in bytes is nil. In that case, report that the line removes a contradiction between the block and the packet, and claim nothing more.

What stands:

- Guard rail 1: the framework, not the agent, settles the frame and the basis. The line comes from the verification the run already makes.
- Guard rail 5: the line names the frame and the release by identity and copies nothing.
- Guard rail 7: the line says which frame the session is on, not how it works.
- REQ-PARAM-001, a packet's size.
- D106: set-up writes no bootstrap block.
- The context binding (D261): a context adds no section of the method and replaces none.

Not in this ticket:

- Giving a session one of the method's shipped declarations as its frame, such as `ticket-build` for a working session or `candidate-evaluate` for an evaluating one. On rc.6 each would add 42,976 or 40,376 bytes to a session that reads no byte of the method today. Each would also ask for a result the packet does not return.
- A capacity declared for an agent, or the bytes a packet directs it to read. No agent declares a capacity, and the method then asks for no measurement.
- The place and size of each section a frame names. That would save the induction three searches.
- A context binding that names which terms of the method its assessed answer covers.
- Builder's own reference-frame basis. The owner re-accepts it on the 3.3 repin (T-008, package B1). At that re-acceptance it can name the method's shipped declarations for the roles worked by hand, and gain the sentence on packets.
- The method release that the library gives to the products it builds (its `RELEASE`).
- A change to the method release itself.

## Triage, by hand

- kind: feature
- class: requirement_reprice
- enters: requirements
- ends: code

It enters at the requirements: REQ-ALG-007 states what a packet says of its frame and its basis, and no accepted requirement asks the frame line to say that the framework verified the release, that no capability envelope is declared, or how a verdict maps into the method's core values. The design, the tests and the code follow. The intent and the product definition do not change.

## The owner's ruling on item 4

(b), given on 1 December 2026, when the owner approved the Executive's recommendation, including that a verified packet stands in for the entry frame. Relayed by the Executive of the method's ticket T-008. The specification's packets claim the exception like the build's.

## How it is worked

By hand, by a Worker under the Executive of the method's ticket T-008 (package B4), on the branch `release-prep/builder-3.3`, with Builder built from source; not by the installed framework. So the ticket holds no line the framework writes, and no term: no session of Builder's induction wrote it. The measure is the Executive's: for one working packet of the build and one induction packet, the packet's bytes and the bytes of the method it names, before and after.

## Result, 1 December 2026

Built by hand by package B4 of T-008 on `release-prep/builder-3.3`: REQ-ALG-007 (`f54d39159`), the design D267 (`5ed628cde`), and the tests and the code (`ea978955c`). Beside this ticket, on the Executive's instruction, the release's example binding names the pin a release user holds (D268, `3e5737996`).

Every packet with a frame now says that the graph declares it. On a release the framework verified in the run, it also says that the packet activates it as the frame the session adopts, on that release; otherwise, that the release was not verified and the session judges by the packet alone. The `write:` line says no capability envelope, and so no context capacity, is declared; an evaluating packet's `verdict:` line maps yes, no and cannot to the method's satisfied, falsified and indeterminate. No line is added. Item 4 is (b): the specification's packets carry the build's frame line, and no frame names the entry frame.

Done when, as built: `tests/worker_context.scenario.test.ts` (the build's two packets on a built product with a manager that verifies the release, line for line as many as before; the six modes of a report that fails; the induction's three sections where it holds), `tests/cases/brief.json` (fifteen cases re-expected, two new), `tests/induction.scenario.test.ts` (the specification's packet as the build's) and `tests/s1.scenario.test.ts` (every packet). Run on `5ed628cde`, before the code, the steel thread's nine changed and new cases failed, each on the frame, `write:` or `verdict:` line; all pass after. The other three are re-expected on those lines. Every other acceptance of REQ-ALG-007 passes as before. Builder's whole check, run by stages on `3e5737996` and compared test by test with the check on `bed8d5777`: the unit stage gains this ticket's ten new cases and two renamed titles and differs in nothing else; the cuts, the scale, the count of real-provider cases and the compliance check are unchanged, and each red there is the one that waits on the outside assessment of the context, as before.

Not done here: the draft's measure of live sessions, three cold before and after; it needs agents, and this package started none. The packet's own measure, bytes before and after, is kept with T-008, outside the event log, this ticket and the product's records.

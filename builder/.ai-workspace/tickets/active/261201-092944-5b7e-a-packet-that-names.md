A packet that names sections of the method should say how to read exactly those sections. Today the induction's packet names three sections by their file and title, and gives the folder where the release is installed. It does not say where a section ends or how to read one. In the live run of 1 December 2026 the induction's session read about 21,500 bytes of the method, by a script of its own, where the three sections hold 5,675. This ticket does not change the intent or the product definition.

How it is today. Read in the source on the branch `release-prep/builder-3.3` at `5baca8c4f` on 1 December 2026, and in the records of that live run (T-008, package B13).

- Only the frame of `induct-ticket` names terms of the method: TICKETS "Types", SPEC_METHOD "Change classes" and SPEC_METHOD "Universal intake triage", 171, 2,399 and 3,105 bytes on 3.3.0-rc.7. Its packet gives each as `- method term <term>: section "<title>" of <file> in the method release.` Where the framework verified the release in the run, the line above them gives the folder where it is installed (D104, D267).
- No line says where a section ends. REQ-ALG-007 says the brief is sufficient: a session needs to read nothing of the method outside the sections it names. Its exclusions bar the rest of the method. Neither is exact while a section has no stated end.
- In the live run, the induction's session read its packet and then ran `awk` over `TICKETS.md` and `SPEC_METHOD.md` in the installed folder. One call returned 21,757 bytes and a second 416. Its triage was right, but it read about four times what the packet names.
- The method release 3.3.0-rc.7 states where a section ends, in ACTIVATION section 2, "Acquisition": at the next heading of its own level or a higher one, or at the end of its file; a line inside a fenced code block is never a heading. The release ships a reader that returns one section of a verified basis by that rule, `plugins/spec/scripts/read_basis.py`. It is a member of the release's plugin, which the release's manifest lists by digest and `stdo verify` checks. The releases 3.1.0-rc.2 and 3.1.0-rc.3 hold the same reader. An older release may hold none.

Wanted:

1. A packet that names sections of the method, on a release the framework verified in the run, says how to read exactly those sections. It says so in a clause of the line that gives the release, so no line is added (REQ-PARAM-001).
2. Where the verified release holds the method's reader at its place in the release, the clause gives the reader's call, from the session's folder, for the file and the section each term line names. The framework knows this from the path alone and parses no version.
3. Where the release holds no reader there, the clause says where a section ends, in Builder's own words, and names no reader.
4. Where the release is not verified, or the frame names no section, the packet stays as it is.

Done when:

- `tests/cases/brief.json`: the induction's packets are re-expected on the release's line, and there is one new case each for a verified release with the reader and without it.
- `tests/worker_context.scenario.test.ts`, on the real release: the induction packet's call, run in the product's folder as the packet gives it, returns each section the packet names, checked.
- Every other acceptance of REQ-ALG-007 passes as it does now.

What stands:

- Guard rail 1: the framework, not the agent, settles what the packet says, from the verification the run already makes and a path it checks.
- Guard rail 5: the clause names the reader and the sections by their places, and copies nothing of the method.
- Guard rail 7: the clause gives the extent of what the packet names, and a command that reads it, as the packet already gives `git show <identity>` for an identity it names. It says nothing on how the work is done.
- REQ-PARAM-001, a packet's size; D106; D267; the context binding (D261).

Not in this ticket:

- The place and size of each section the frame names.
- One call for each file in place of one for each section.
- A change to the method release.

## Triage, by hand

- kind: bug
- class: requirement_reprice
- enters: requirements
- ends: code

It enters at the requirements. REQ-ALG-007 states what a packet says of the method's sections and claims the brief is sufficient, but no accepted requirement asks the packet to say where a section ends or how to read one. The design, the tests and the code follow. The intent and the product definition do not change.

## How it is worked

By hand, by a Worker under the Executive of the method's ticket T-008 (package B14), on the branch `release-prep/builder-3.3`, with Builder built from source; not by the installed framework. So the ticket holds no line the framework writes, and no term: no session of Builder's induction wrote it.

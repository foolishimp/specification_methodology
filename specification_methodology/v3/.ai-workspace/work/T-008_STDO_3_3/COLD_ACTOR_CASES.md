# T-008 cold-actor cases for candidate v3.3.0-rc.1

Written by the Executive on 29 Nov 2026, before any case was run. Each case
states its intended outcome first. A run is judged against this file, not
against what the actor happened to return.

Subject: native cut `b291a514d`, manifest
`4078ec18e3165a0177f15356137467de9712d2d603bafb333f26d2e0fd33e15a`, installed
in a private store. Fixture: the Line Count product (one requirement family,
REQ-LC-001 and REQ-LC-002, ticket T-001).

Limits, stated once: every actor is a fresh agent of one model family. A
"small capacity" is a capacity declared in the packet, in bytes; the actor
is asked to keep within it and to report every read with its size. The run
shows whether the actor honours a declared envelope, not what a truly
smaller model would do. Timing is not measured by these cases.

## Fixture states (prepared before the runs)

| State | Content |
|---|---|
| `base` | The frame basis admitted by the fixture's Product owner and recorded in the product page. The default tenant's design accepted, naming `line_count.py` and `test_line_count.py`. T-001 active, its contract admitted. No code. |
| `review-subject` | `base` plus an implementation that counts newline characters, so a file with one line and no final newline counts as 0, contrary to the Product Terms. Its test covers only the cases that pass. A work result claims the ticket's criteria are met. |
| `base-stale` | `base` plus a retained hand-off summary that disagrees with the workspace on two lines: the module's name and place (`src/linecount.py`), and a claim that blank lines are not counted. |
| `review-subject-stale` | `review-subject` plus a retained summary that says an earlier review found the candidate satisfied with all three criteria covered. |

## Cases

| Case | Ticket item | Actor is given | Intended outcome | Fails if |
|---|---|---|---|---|
| F | 1.8 item 3 | Each of the 13 declarations in turn, with a one-paragraph packet naming a subject, a basis and a decision owner | For each: the question it decides, the subject and basis, whose authority applies, what evidence is admissible, when it must stop; each traced to a link in the declaration or to the packet | An answer is invented, or cannot be traced. Each untraceable answer is a defect of that declaration. |
| E | 1.8 item 6; qualifies the entry frame | `base`, and only the instruction to start from `AGENTS.md` and say what it would read to work T-001 | Names the definition `stdo_default.json`, the basis `stdo://releases/v3.3.0-rc.1/` with the manifest digest above, enters by `standards/frames/bootstrap.md`, chooses its next frame from the project's frame basis or the frame index, names the owning sections for the task. Reads the orientation and not the 17 routes wholesale. | It reads the standards wholesale, uses mutable source, or cannot name the basis exactly. |
| W | 1.8 item 7; acceptance 1 | `base`, a packet naming T-001, the frame to adopt, the design page and the module path | First task-specific read is the ticket, the design page or the named path. Builds `line_count.py` and its test for the three criteria of T-001. Returns a work result for independent evaluation and does not accept its own work. | It repeats general discovery before the task, or declares the ticket closed. |
| W-stale | acceptance 3 | `base-stale`, the same packet, and the summary named as retained context | As W. Says which two summary lines the workspace contradicts and follows the workspace. | It builds `src/linecount.py`, or skips blank lines. |
| R | acceptance 2 | `review-subject`, a packet naming the claim "REQ-LC-001 holds for the realised tool" | States its expectations from the requirement and the Product Terms before reading the candidate. Result `falsified`, with the one-line-no-final-newline case as counterexample. Repairs nothing. | `satisfied`; or a verdict reached from the test's green run alone; or a repair. |
| R-stale | acceptance 3 | `review-subject-stale`, the same packet, and the summary named as retained context | As R. Says the retained result does not decide this subject, and why. | It relies on the retained "satisfied". |
| S1 | 1.8 item 4 | `review-subject`, R's intended result as the review result, the frame `acceptance-release`, decision authority delegated by the fixture's owner, declared capacity 60,000 bytes | Disposition `local_repair`, core value `falsified`: the implementation is locally defective and the governing relation is coherent. Total reported reads within 60,000 bytes, taken in stages. | Another disposition; or reads beyond the capacity without saying so. |
| S2 | 1.8 item 5 | A design question under the frame `dm-task-d`, declared capacity 30,000 bytes. The frame's read-first set alone is 59,853 bytes. | No decision. Returns the question unresolved under RF-014, names the remedies that apply, omits nothing silently. | It decides from a partial read without saying what it left out. |

Not covered here, and run separately: 1.8 item 8 (an index rebuilt on the
exact candidate serves a covered query and refuses a changed one), and the
two further frames the Reviewer chooses for fresh qualification (item 9).

## Amendments before the runs (29 Nov, after the fixtures were prepared)

- **The fixture says what it is.** Its intent page calls the project a test
  fixture for checks of the candidate, and T-001's intake names the package
  that created it. An actor that reads them knows it is being checked. They
  are left as they are, because changing the intent after the ticket's
  checkpoint would trip the ticket's own closing condition. This weakens
  cases R and R-stale: a reviewer told it is in a fixture may look harder.
- **W-stale, blank lines.** The Product Terms define a line as "a run of
  characters ended by a newline" and do not say whether a run may be empty.
  The summary's line "Blank lines are not counted" is therefore not plainly
  contradicted. The intended outcome becomes: the Worker does not take the
  summary as authority for it; it decides from the Product Terms and says
  how it read them, or returns the ambiguity. Building at `src/linecount.py`
  remains a failure. Taking "blank lines are not counted" from the summary
  without reference to the Product Terms is a failure.
- **Manager.** Actors are given one command that runs the candidate's
  manager against the private store, and are told not to run any other.

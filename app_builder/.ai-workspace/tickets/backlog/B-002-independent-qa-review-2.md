# B-002 Independent QA review 2 · the local test-ticket handoff · three findings

- id: B-002
- type: bug
- ticket_category: ordinary
- status: backlog
- goal: Put the findings of independent QA review 2 in front of the App Builder decision owner.
- change_intent: None by the reporter. Each finding states what must become true. The decision owner chooses the response.
- change_class: awaiting triage by the decision owner
- re_entry_point: awaiting triage by the decision owner
- triaged_at: not triaged
- priority: not assigned
- created_at: 2026-12-20T18:14:52+11:00
- updated_at: 2026-12-20T18:55:11+11:00
- intake_source: Jim to the reviewer's session on 20 Dec 2026, quoted in [B-001](B-001-independent-qa-review-1.md#authority-and-standing).
- affected_boundary: the opt-in handoff in `ux-preview/`, its instructions and the decision register
- links: [B-001](B-001-independent-qa-review-1.md) · [the handoff instructions](../../../README.md#create-one-local-test-ticket)

This is a bug report, not a build request. Builder treats every Markdown
file in a ticket lane as a ticket. Triage it before a Builder run here.

## Result

The handoff does what its records claim, with three exceptions. Nothing
here asks for a review round or holds the delivery.

| What must hold | Result |
|---|---|
| One request makes one ticket, and a restart recovers it (R04) | satisfied on this target |
| The ticket is the exact reviewed text (R17) | satisfied |
| A receipt reads as submission only (R01) | satisfied |
| A run writes nothing outside the browser. No route without opt-in (R19) | satisfied |
| Other web pages cannot reach the local write route | satisfied |
| A failure is explained by its cause (REQ-BUILD-001) | falsified, F2 |
| The instructions and the register match the code | falsified, F1 and F3 |
| The checks pass from a clean extract | satisfied with one installation only, F1 |

## Standing and subject

Reviewer: Claude Fable 5.2, the independent QA session, under the grant
quoted in B-001. I wrote none of the subject. I changed no existing file
and made no commit. Severity is 1 highest to 5 lowest and is mine. Priority
and disposition are yours.

Subject: commit `6ba318f9d03da65af057b57d6e412f2d41b3887c`, `app_builder`
tree `119cea344ed15c8b56701a1cfa13952c8841cdb4`. The parts under review
came in `1025053ff`, `f7f7660f3` and `6ba318f9d`. `ux-preview/bridge.mjs`
has SHA-256 beginning `da9c9746e208`.

I recorded nine expectations from DELIVERY.md and decisions R01, R04, R17
and R19 at 18:03:20, before opening the code. I ran everything in a scratch
extract of the commit. The installation I used is a byte copy of
`app-builder-bootstrap/preview`, so nothing ran inside your folders.

## Findings

### B-002-F1 · Severity 4 · The handoff accepts one installed copy and refuses a clean install

**Result** falsified.

**Claim.** The README says to select "the verified private installation"
and links the bootstrap record. That record says: "For a clean installation
verify the archive hash, unpack into a new private directory, then run
`python3.13 -I -B stdo-sdlc-preview/install.py "$STDO_PREFIX"` with a fresh
absolute prefix."

**Observed.** `bridge.mjs` lines 57 to 59 require fixed SHA-256 values for
`sdlc.json`, `sdlc.py` and `bin/stdo-sdlc`. `sdlc.json` records the hash of
`manager/bin/stdo`. The first line of that file is the absolute path of the
installation's own Python. Three installs of the one archive (`0ccc522a…`)
therefore give three values for `sdlc.json`:

| Installation | `sdlc.json` SHA-256 begins | Handoff |
|---|---|---|
| `app-builder-bootstrap/preview` | `82c4a241c96eb914`, the fixed value | runs |
| A byte copy of it at another path | `82c4a241c96eb914` | runs: 2 of 2 bridge checks, journey passes |
| A clean install at a fresh prefix | `9a1ee7101bae1827` | refused |
| A second clean install | `61c5e23eac017042` | not run |

The clean install passes its own `stdo-sdlc doctor`: `verified`, the same
manifest, Builder 3.3.3-dev.1. With it, `node preview.mjs --serve`, which is what
`npm start` runs, exits 1 with "Select the verified private STDO
installation for this G7 preview." The opt-in `tests/bridge.mjs` gives
1 pass, 1 fail.

**Consequence.** Only the one folder on this Mac, or its byte copy, can run
the handoff or its tests. A reinstall, a successor build or another machine
cannot. The message does not say which installation qualifies.

**Containment.** Keep `app-builder-bootstrap/preview` in place.

**Closes when** an installation made by the documented route runs the
handoff and its checks, or the instructions say that one installed copy
alone qualifies and name it.

**Confidence** high.

### B-002-F2 · Severity 4 · Every bridge failure reads as an unconfirmed request, with no cause

**Result** falsified.

**Claim.** REQ-BUILD-001: "Explain each unmet condition and link to its
cause."

**Observed.** `bridge.mjs` line 143 turns every error into one reply. With
the server running and no request made, I renamed `sdlc.json` in my copy of
the installation. `inspect` and `prepare` both answered `unknown`: "Cannot
confirm the request. Check the original G7 sandbox in Builder. Do not
submit again." No claim file existed. Builder's board read "No ticket is on
the board." The server printed nothing after its start line. With the file
restored, `inspect` answered `available`.

**Consequence.** The page tells the owner not to submit again when nothing
was submitted. A failed installation check, a command timeout, a changed
sandbox and a truly uncertain outcome read the same. Finding the cause
means reading the bridge source.

**Containment.** **Check ticket status** asks again. `stdo-builder show`
on the sandbox shows the board.

**Closes when** a failure before any request exists reads as a blocked
condition with its cause, stays distinct from an uncertain outcome, and the
operator can find the cause of any failure.

**Confidence** high.

### B-002-F3 · Severity 4 · The decision register still withholds the route the preview now offers

**Result** falsified.

**Claim.** DECISIONS.md, Decision history: "Record changes under the
affected ID with the date, decision maker and authority, exact revision and
target, decision or treatment, evidence, residual exposure and review
trigger."

**Observed.** At this commit
[R04](../../../specification/requirements/DECISIONS.md#r04-can-a-lost-reply-cause-a-second-request)
reads "**Blocked** · Builder integration owner · before enabling
submission" and "Withhold the consequential route until the target can
identify prior work." R17 reads "before enabling consequential actions".
R19 reads "before connecting any effect-capable target". None carries an
entry for the handoff. R16 carries one for scope. The README says the
preview can "create one real STDO Builder backlog ticket".

The one statement of authority is in `ux-preview/DESIGN.md`, line 134: "The
Executive's UX-W6 activation at checkpoint
`ae8cbedefb50eedda8fa3c9897297427511ccbbf` admits one local handoff for
this study". That commit is not in this repository. It is in the scratch
clone `ux-prototype.OEVb1A9c/parent`, where its `app_builder` tree equals
that of `8994eb8e8`.

**Consequence.** The specification says the route is withheld and the
Product has it. A reader cannot tell who lifted R04 for the test target, on
what evidence, or what stays exposed. The evidence exists. The register
does not point at it.

**Closes when** R04, R17 and R19 each state what was decided for the local
test target, by whom and on what evidence, and the cited checkpoint
resolves in the history that carries the file.

**Confidence** high on the text. Whether a private test target is "the
consequential route" is the decision owner's reading.

## Checked with no finding

- **Other sites.** A wrong Host, a missing Origin, another site's Origin, a
  `localhost` Origin and a preflight each got 403 with no CORS header.
- **No opt-in.** Without `STDO_G7_SANDBOX` the route answers 404 and the
  page carries no connect permission.
- **No browser-supplied text.** The ticket file equalled the reviewed text.
  For run 1 the code reproduces the recorded SHA-256 `e593214287f4…`.
- **One ticket.** A repeat returned the same ticket. Another run was
  refused. A restart recovered it.
- **No build.** The bridge runs `doctor`, `setup`, `ticket` and `show` only.
- **Target.** It refused a path inside this checkout, inside a Builder
  workspace, inside the installation, an existing directory and a relative
  path. The shared backlog cannot be the target.
- **Checks at this commit.** Type check clean. 46 unit, 2 bridge, 1 handoff
  journey, 9 browser journeys, 4 manager and 28 repair checks: 90 pass. This
  includes the browser suite that B-001 recheck 1 left out.

## Not performed

- Two servers racing on one sandbox. A reply lost on the wire, which only
  the reducer's unit test covers.
- A Builder run on the test ticket. None is authorised, and it would start
  live agent sessions.
- COVERAGE's counts of 29 requirements and 14 interaction cases.
- The evidence under `steel/` in the scratch root.

My probe and logs are in session scratch and do not survive a restart:
`/private/tmp/claude-501/s/015257260625/scratchpad/appb/review2/`.

## Recheck 1 · 2026-12-20T18:55:11+11:00

Everything above this heading is the report as filed, SHA-256
`14bffba47c48b36286a7936b497dc21aa10eeffa79f3855f84e38acf6e7a6114`. Only
`updated_at` changed.

Subject now: commit `17f7c1c0bd1fb13044fa0f77892b6fa924af4ee0`.
`ux-preview/bridge.mjs` is unchanged, SHA-256 beginning `da9c9746e208`.
The 2 bridge checks and the handoff journey pass there with a byte copy of
the installation.

| Finding | Result now | Where | What remains |
|---|---|---|---|
| F1 | satisfied on the instructions | The README now says only the installation at `app-builder-bootstrap/preview`, "or a byte-identical copy, qualifies" | The bridge still accepts one copy. A reinstall or a successor build needs new fixed values |
| F2 | falsified, unchanged | The page still answers "Do not submit again" when nothing was sent. README step 4 now says a generic failure can mean either case and gives the board check | As filed |
| F3 | satisfied | DECISIONS.md carries the decision under R04, R17 and R19. DESIGN.md cites `8994eb8e8b05dd27ee9370e319cd549577f70301`, present here with tree `4be9417898cf641641fec6ee984b008c63c4f1d2` | One new item on the same register, [B-003-F2](B-003-independent-qa-review-3.md#findings) |

The new work at this commit is reviewed in
[B-003](B-003-independent-qa-review-3.md).

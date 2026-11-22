# Build evaluation: the getting-started guide

Verdict: yes.

Ticket: `261123-054924-2092-add-a-getting-started`.

## What was judged, and against what

The subject is the working tree on `HEAD` `21026ea`, with changes not yet
committed. Six files are changed and one is new:

| File | Blob |
| --- | --- |
| `design/DECISIONS.md` | `5a166c5d2a7d` |
| `tests/release.test.ts` | `4e30c807bca4` |
| `scripts/release.mjs` | `6cae9237c29f` |
| `packaging/install.sh` | `923fd02e6173` |
| `packaging/INSTALL.md` | `e8bcbb0fd108` |
| `packaging/INSTRUCTIONS.md` | `2bc91941f42c` |
| `packaging/GETTING_STARTED.md` (new) | `060c320b6226` |

The paths are under `build_tenants/typescript/`. The sha256 of
`git diff HEAD -- build_tenants/typescript` is `d3d2d609…9cf74d8e`. That diff
leaves out the new file, which its blob in the table fixes. The verdict stands
for this content only. Nothing else in design, tests, src, scripts or
packaging differs from `main`.

The meaning was tested against three things:

- REQ-INTERFACE-003 and REQ-INTERFACE-004 as they now stand. They are the only
  requirements that changed.
- The ticket's ruling: the intent and the product definition are not touched,
  and the requirements change only where the guide needs it.
- The run as the ticket records it, in its nine parts.

What the guide quotes as printed was also compared with the code that prints
it.

## Checks of form

- **Names.** Design, tests and code each name every requirement not marked
  `Deferred`. None of them names a requirement that the requirements do not
  state. HELLO is left out of all three, and REQ-VERIFY is left out of the
  code. This is a check of form only.
- **Tests.** `sh build_tenants/typescript/tests/run.sh` exits with 0, after
  293 s. It ran three things:
  - the typecheck;
  - 52 test files with 735 tests, 3 more than at the last evaluation;
  - the compliance check: 115 modules and 46 requirements, with no break.

  After the run, `git status --porcelain` showed only the seven entries that
  were there at the start and this file.

## The results, by reading

1. **Design.** D207 says how each new part of REQ-INTERFACE-003 is met:
   - the page and where it lies;
   - that both other pages name it;
   - that it is written from one run, with commands and printed words taken
     from the ticket and the code, and `<...>` for what the run did not give;
   - the pointers to the instructions;
   - the cost sentence.

   D207 also covers REQ-INTERFACE-004's list: the release's top and its
   manifest hold the guide. D196 points to D207. D207 says why D191 is
   unchanged. It also splits what a test checks from what is judged by
   reading, as the ticket asked.
2. **Tests.** `tests/release.test.ts` works on a release that is cut and then
   installed, as a user would get it. It is written from the four new
   acceptance bullets:
   - both pages name the guide, in the release and as installed;
   - the guide names the run's release and date, and every version, date,
     session count and cost in it is one of the run's. The run's figures are
     taken from the ticket, not from the guide;
   - the parts come in the requirement's order;
   - the commands are ones the instructions give;
   - every pointer names a section that exists;
   - it has at most 1,500 words;
   - the manifest holds the guide by its bytes and sha256;
   - the release's top holds nothing else new.

   The `describe` titles name REQ-INTERFACE-003 and REQ-INTERFACE-004.
3. **Code.**
   - `scripts/release.mjs` copies the guide to the release's top and lists it
     in its header under REQ-INTERFACE-003.
   - `INSTALL.md` and `INSTRUCTIONS.md` each name the guide.
   - `install.sh` copies it beside `lib/`.
   - src is unchanged, since nothing the product prints changes.
4. **The guide against REQ-INTERFACE-003.**
   - **The run.** The guide names release 0.1.0-rc.5 and 23 November 2026.
   - **Figures.** Every figure it states is in the ticket: `v0.1.0-rc.5`;
     eight files; three questions; 4 sessions, 6.10 USD and about ten
     minutes; 4 sessions and 6.60 USD; 2 sessions and 2.10 USD. It gives no
     sum, no limit, no versions of Node.js or git, and no method release.
   - **Parts and length.** It has nine sections, in the ticket's order, and
     833 words. That is one page, read in ten minutes.
   - **Printed words.** Each quoted line matches the code:
     - set-up: `library.ts:160-162`. The eight files are named in the order
       `setup.ts:254-278` writes them, with `stdo_hellocli.json` from
       `labelOf("HelloCli")`;
     - the wait: `library.ts:202`;
     - the stop at the limit: `library.ts:214` and `step.ts:162`. The
       `, at <...>` part is printed whenever a step names its vector. A
       session limit always stops through `step.ts:341` and `step.ts:521`,
       and that path sets the vector;
     - the refusal: `library.ts:231,235`;
     - the ticket's `framework` lines: `facts.ts:157-170`.
   - **Cost.** It has one sentence on what the costs depend on: the agent and
     the size of the product.
   - **Pointers.** Each section ends with a `More in INSTRUCTIONS.md` line.
     The sections it names hold that part's detail. For example:
     - the change by hand points to "Write a ticket", which holds the run
       with no ticket;
     - the session limit points to "The settings";
     - the event log points to "See where the work stands".

     Three facts appear in both the guide and the instructions:
     - the `stdo/<ticket>` branch;
     - nothing outside the folder changed, uncommitted and staged files
       included;
     - the path of the event log.

     The ticket's parts (2) and (9) ask the guide to state these as what the
     run showed. For everything else, the guide sends the reader to the
     instructions.
5. **Work.** Every change is one the ticket asks for or one its scope names.
   The ticket's scope names copying the guide in `install.sh` and leaves it
   open. D207 decides it, for a reason: the instructions kept beside `lib/`
   name the guide. No part goes beyond the ticket.

## Notes, not grounds

- **Excerpts.** The set-up, wait and stop blocks are excerpts. The code also
  prints the method-release line, the settings-record line, the question and
  the `Next:` and `Answer:` lines. Quoting only what the ticket says was
  printed follows the ticket and D207. The guide's preface explains `<...>`
  but does not say that whole lines are left out.
- **The second ticket's words.** For the second ticket, the ticket records
  "adding an option --name", and the guide's command gives the words "add an
  option --name". This is not a figure. The preface does say, though, that
  the commands are the run's.

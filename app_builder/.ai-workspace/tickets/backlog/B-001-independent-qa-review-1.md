# B-001 Independent QA review 1 · five findings for triage

- id: B-001
- type: bug
- ticket_category: ordinary
- status: backlog
- goal: Put the findings of independent QA review 1 in front of the App Builder decision owner.
- change_intent: None by the reporter. Each finding states what must become true. The decision owner chooses the response.
- change_class: awaiting triage by the decision owner
- re_entry_point: awaiting triage by the decision owner
- triaged_at: not triaged
- priority: not assigned
- created_at: 2026-12-20T16:46:44+11:00
- updated_at: 2026-12-20T17:00:06+11:00
- intake_source: Jim to the reviewer's session on 20 Dec 2026, quoted under Authority.
- affected_boundary: App Builder source, its local preview and its managed ticket branch
- links: [the request this review serves](261220-135643-6e41-i-want-to-build.md) · [Executive handoff naming the QA team](../../comments/codex/20261220T163034_HANDOFF_executive-ux.md)

This is a bug report, not a build request. Builder treats every Markdown
file in a ticket lane as a ticket and takes the backlog up in name order
(`src/flows/workspace.js:402` and `src/algorithms/take_up.js` in Builder
3.3.3-dev.1). Triage it before it enters a checkout where Builder runs.

## Authority and standing

Jim, 20 Dec 2026: "you can monitor both project actively review them and
identify risks and bugs by creating bug tickets for them in each project for
them to triage, evaluate and decide upon their priority, follow the STDO
process where its defined."

Reviewer: Claude, model Fable 5.2, in Jim's desktop session. I wrote none of
the subject and proposed none of its design. The authors are Codex sessions
in another model family. This record follows TICKETS, Review findings and bug
items, and EVALUATION, Review results, in the selected Method
`stdo://releases/v3.3.2/`. It creates no repair, priority, admission or
closure authority. I changed no existing file and made no commit.

Severity is mine. Priority, boundary effect and disposition are yours. This
Product has bound no severity scale, so I use the Method's 1 to 5 convention
(1 highest) from EXECUTIVE_BASELINE and state each consequence in words.

## Subject and basis

`app_builder/` is untracked, so no commit names the subject. I read three
copies that I took with `rsync -a --exclude node_modules`:

| Taken (AEDT) | Files | SHA-256 of the sorted `shasum -a 256` list |
|---|---:|---|
| 16:29:46 | 75 | begins `21d54b42a88ee0ea` |
| 16:34:10 | 78 | begins `712748200bddcc9b` |
| 16:43:57 | 81 | `26db25304cd36239bcbe848dd14f81862eeb5db1ab7375faeee45167ce19e5d6` |

Every finding holds on the third copy. File identities cited below:

| File | SHA-256 |
|---|---|
| `.ai-workspace/tickets/backlog/261220-135643-6e41-i-want-to-build.md` | `da7fffc267ed41ea80bf81a33e404f728d1643db4bf8c9344a656bdead6fade9` |
| `ux-preview/DESIGN.md` | `3f6350c2e3bbbd481a971b479163392bff088bf606d23580e0c4d32c48fce8ce` |
| `ux-preview/src/storage.ts` | `efb18af320235bc0f6db30f67250b36baacaacac51ea7979417387a6407e23ce` |
| `ux-preview/src/state.ts` | `408fc92ba72b0c6daac15c70fa3e740065be07ebdb4a629c4b2811ca31e1f7a1` |
| `ux-preview/src/dialogs.tsx` | `55914ecb51d1b23a077dd38255fa64d690157aa6931f44bed20716ee15e0899f` |

Managed clone, read only:
`specification_methodology-3.3-candidates/app-builder-bootstrap/ux-prototype.OEVb1A9c/managed/parent`,
commits `a3c14aacd52801ccc0d3999833cb79a80b568d7b`,
`4ee1d988d3ac9c659baa3f71415a8020e5c67cb5` and
`897310127ebeb8b6bbe591652ca559f8d70d12f1`.

Before opening PRODUCT, the requirements and the preview I recorded eleven
expectations from the owner's ticket and the Method (SHA-256
`76d10e5850fa55281bd5e22bf6c44cd25533462c924a3d5ef93b47d41abee0f4`,
16:31:07). By then I had read the ticket, AGENTS, INTENT, GOALS, the frame
basis and the Builder settings. The expectations file is in session scratch
and will not survive a restart. The reproductions below do not depend on it.

## Findings

### B-001-F1 · Severity 2 · App Builder is in no repository history

**Result** falsified.

**Claim.** The owner's ticket: "it can sit as its own stdo product within the
specificiation_methodology repo". The bootstrap block in AGENTS, step 8:
"commit when the check reports no breach". README: decisions "apply only to
the subject presented in that history". EVALUATION, Independent assessment:
the assessor reads the subject at a fixed identity, "never a mutable working
tree".

**Observed.** At parent HEAD `e38665c10`:

```sh
git status --short -- app_builder     # prints: ?? app_builder/
git log --oneline -- app_builder      # prints nothing
```

The 37 specification files exist as commit `a3c14aa` only in local clones
under `specification_methodology-3.3-candidates/app-builder-bootstrap/`.
Their `origin` remotes point at each other, and the managed clone has no
remote. Everything newer exists only as untracked files in the shared
checkout: the preview's design, source and tests, `contracts/preview/`,
the README edits and every post after 15:39. That checkout carries 967
uncommitted status entries from other work.

**Consequence.** A `git clean`, a `git stash -u`, a careless checkout or a
tidy of the candidates folder removes Product source that no history can
restore. A reviewer cannot be handed a fixed subject. This tree changed
between each of my three copies, within 14 minutes.

**Reach.** All App Builder work since 13:51 on 20 Dec, and every review or
decision that cites it.

**Containment.** The clones hold the 37 files as of `a3c14aa`. Frozen copies
of some preview candidates sit under `ux-prototype.OEVb1A9c/`. Both are in
a scratch tree.

**Closes when** every file that a review, register entry or decision cites
is reachable by an immutable identity in a history the owner controls, and
the parent's status no longer shows the Product as one untracked entry.
Which history that is belongs to the Product owner.

**Confidence** high: direct observation. **Not checked**: machine backups,
and what parent Git writes the owner has granted. T-022 and T-023
were committed to the parent at 16:33 and 16:34, so some grant exists.

### B-001-F2 · Severity 3 · "review it first and evaluate it" has no trace

**Result** falsified on trace. The reading of "it" is indeterminate.

**Claim.** The owner's ticket, line 6: "i want to build it using our own dog
food, and using stdo ux method - though review it first and evaluate it".

**Observed.** No goal, requirement, register entry (R01 to R20) or post
records a review or evaluation of the STDO UX method, or which reading of
"it" was taken. The method is already relied on. REFERENCE_FRAME_BASIS:
"Apply DESIGN_MODULE and UX to the World Model Manager and App Builder ...
No exemptions are proposed." `ux-preview/DESIGN.md`: "Apply the UX profile
to both views, with no exemptions." The one carrier of the instruction is
the induction text on the managed ticket branch at `8973101`: "Review and
evaluate the requested STDO UX method before relying on it." That text
waits for the owner's answer and is absent from the shared Product.

```sh
grep -rn -i "review it first" --include=*.md . | grep -v "^./.agents"
```

printed the ticket line alone before this report existed.

**Consequence.** A condition the owner set is passed over without a
decision. Stack, state shapes, effect handling and accessibility scope are
being chosen under a method the owner asked to see evaluated first. If the
evaluation changes the profile, design, tests and code of both surfaces are
reworked.

**Two readings.** "it" is the UX method (mine, and the induction session's),
or "it" is the thing built. Only the owner can say.

**Closes when** the owner's reading is recorded where the Product records
decisions, and under the first reading an evaluation of the method reaches
the owner before a design decision rests on it.

**Confidence** high that no trace exists in the third copy. I did not read
the Codex conversation, where an answer may exist unrecorded.

### B-001-F3 · Severity 4 · DESIGN.md calls the project frame accepted; no decision is recorded

**Result** falsified on the record, indeterminate on the fact.

**Claim.** PRODUCT, Reference frame authority: "The Product owner decides the
project frame and the specification through Builder." README: "Its
specification is proposed for owner review." Bootstrap step 5 resolves "the
applicable accepted Project Reference-Frame Basis" and step 7 fails closed
when the frame basis is ambiguous.

**Observed.** `ux-preview/DESIGN.md` line 3: "The accepted [project frame]
selects DESIGN_MODULE and UX." Builder's event log in the shared checkout
holds one event, the ticket being written. The managed clone shows one open
question and `answer_sent: false`. No post records an owner acceptance of
the frame.

**Consequence.** A session that reads this page, or applies step 5, can
treat a proposal as accepted authority.

**Closes when** the status word on the page matches a recorded decision.

**Confidence** high for the text and the absence of a record.

### B-001-F4 · Severity 4 · The ticket branch commits a machine path into Product settings

**Result** falsified.

**Claim.** BOOTSTRAP: "No generated host receipt, local installation, nested
repository or event log belongs in source." README: "Keep the prefix and
receipt local."

**Observed.** Commit `4ee1d98` on `stdo/261220-135643-6e41-i-want-to-build`
in the managed clone adds two roles to `.stdo-builder/settings.json`. Their
prompt text contains
`/Users/jim/src/apps/specification_methodology-3.3-candidates/app-builder-bootstrap/preview/bin`
and asks the agent to put it first on PATH. The commit also makes them the
selected `work` and `evaluation` roles. Builder merges a ticket's branch
when the ticket is done.

```sh
git -C <managed clone> show 4ee1d98 -- app_builder/.stdo-builder/settings.json
```

**Consequence if merged as it stands.** The Product's committed settings
depend on one user's scratch folder and on an agent obeying a sentence. In
a fresh clone, or once that folder is cleaned, the role resolves whichever
`stdo` the shell finds and the T-022 failure returns: two paid sessions,
then a stop at induction. The default roles are deselected without a note
in the Product.

**Containment.** The change sits on an isolated branch. T-022 calls it a
local workaround.

**Closes when** the history that merges carries no machine-local path in
Product settings, or the owner accepts it with an expiry tied to T-022.

**Confidence** high. I reproduced the underlying failure: the packet's reader
command exits 1 in a fresh shell on this Mac (`stdo` resolves to 0.1.6) and
exits 0 with the private prefix first.

### B-001-F5 · Severity 4 · One unverifiable saved run locks the whole local library, drafts included

**Result** falsified.

**Claim.** REQ-MODEL-002: "If a workflow is unavailable, explain what is
missing and retain the draft." REQ-BUILD-003: "allow inspection of retained
records". The preview design states only "Incompatible records are refused."

**Observed.** `src/storage.ts:12` returns no library unless every stored run
equals what the current interpreter produces for its plan. `src/state.ts:88`
then sets storage to `off`. `src/dialogs.tsx:108–111` offers one action,
**Read library**, which repeats the same read.

Probe on the third copy, through the project's own modules with an
in-memory store:

1. Store a library with one draft and one baseline run. It reads: 1 draft,
   1 run.
2. Append one space to one stored step's `detail`. Any later wording change
   in `src/trade.ts` under the same format name has this effect on runs
   already saved. The format is still `G7.1` after the R1 repair edited
   that file.
3. Read again. The whole library is refused. State shows 0 drafts and
   0 runs with "Local writes are disabled."
4. Saving a new draft is refused. **Read library** fails the same way.
5. The draft's text is still in browser storage. The preview offers no way
   to see, export or clear it.

**Consequence.** After one damaged record, or one wording change without a
new format name, a user loses sight of every draft and cannot save. The
only way out is to clear site data by hand, which deletes the drafts.

**Reach.** Users of the local preview. No external effect.
**Workaround.** Browser developer tools.

**Closes when** a draft the failed check does not concern stays readable,
and the preview tells the user how to restore writing.

**Confidence** high for the mechanism. Whether a wording change ships
without a format change is a process question I cannot observe.

## Checked with no finding

- TRADE and USE_CASES arithmetic, recomputed by hand: USD 4,250.00 and
  4,500.00; Friday 6 and Tuesday 10 March 2026; 3,100, 850 and 475 ms with
  6, 12 and 20 MiB; 1,102 ms and 10 MiB degraded; 100 tonnes uncovered;
  USD 8,000 and USD 25,000 gaps.
- `src/trade.ts` produces those values. The type check and all 38 Node tests
  pass on the second and third copies.
- 236 relative links and heading anchors resolve on the second copy.
- With the private 3.3.2 manager on the second copy: `stdo status --verify`
  exits 0, `stdo check-references` reports 0 breaches in 16 files, and the
  names record is current.
- 29 requirement headings and 15 UX review rows, as R16 and the handoff say.

## Not performed

The browser and accessibility suites. A managed Builder run. The Skills
binding. STDO_ANSWERS against the Method's text. The catalogue's content.
Whether these are the right requirements, which is the owner's judgment.

## Recheck

Results bind to the copies above. A changed file needs a fresh reading. I
can recheck a repair that I did not design. Hand me the changed subject by
commit or by checksum list.

## Recheck 1 · 2026-12-20T17:00:06+11:00

Everything above this heading is the original report, SHA-256
`73d4d134cd2face44a80c3a6ba98db921ed90a376c256f991bf411ee6ea24a0f`, held at
parent commit `c161eecc5`. Only `updated_at` changed. The original results
stand on the original subject. These are my results on the subjects the
Executive named, plus two later commits that carry the F3 and F5 changes. I
designed none of the repairs.

| Finding | Subject | Result now | What remains |
|---|---|---|---|
| F1 | `8994eb8e8b05dd27ee9370e319cd549577f70301` | satisfied for Product source | Review evidence kept only in scratch. Severity 4. |
| F2 | `c161eecc5e86ac32ca91d85f55118d3d1c35aa08` | trace satisfied, reading still indeterminate | The owner's reading and his view of the assessment. |
| F3 | `1025053ffbec437770c03d0d6d4d853386be248f` | satisfied | Nothing. |
| F4 | `8994eb8e8b05dd27ee9370e319cd549577f70301` | satisfied for shared settings | The isolated branch keeps the workaround, by recorded disposition. |
| F5 | `aee1559f24a83d89137b35bdc612a16699f73893` | satisfied for unverifiable runs | One lesser case. Severity 5. |

**F1.** The commit holds 64 files and `app_builder` tree
`4be9417898cf641641fec6ee984b008c63c4f1d2`. Of the 81 files in my third
copy, 61 are identical in the commit, 2 were edited after my copy (README
and the Executive handoff) and 18 are local installation or generated
output that `.gitignore` excludes. The commit is on local `main` only,
which is the owner's standing choice. Remaining: the committed posts cite
evidence by path under the scratch folder
`app-builder-bootstrap/ux-prototype.OEVb1A9c/`, for example
`managed/documentation-check.json`, `review-r1/expectations.md` and
`worker-ux/SHA256SUMS`. Those files are in no history. Closes when evidence
that a recorded result depends on survives a tidy of that folder.

**F2.** R16 now records the working interpretation and says the owner's
reading remains open. The assessment exists for owner review and says
plainly that it follows the preview. The finding stays open for one thing:
Jim's reading of "it", and whether the assessment meets his "evaluate it".
Its author is the delivery Writer. I have not evaluated the method myself.

**F3.** `ux-preview/DESIGN.md` now reads "proposes DESIGN_MODULE and UX.
Owner acceptance is unconfirmed."

**F4.** Shared `.stdo-builder/settings.json` has no machine path and selects
`sdlc-work` and `sdlc-evaluation`. The managed clone's ticket branch is
unchanged at `8973101` and still carries `4ee1d98`. One consequence to keep
in view: with the default roles, a managed run from the shared checkout on
this Mac meets T-022 until T-022 is repaired.

**F5.** I reran my reproduction on an extract of the commit with an
in-memory store. After one altered run step the storage state is `limited`,
the draft is readable, a save is refused with a message and **Restore
writing** is offered. After restore the state is `ok`, the draft is kept,
the unverified run leaves the active library, the archive key holds the
original bytes exactly and a new draft saves. The type check exits 0 and
46 of 46 Node tests pass. Remaining: a library in which one draft no longer
fits the draft shape still reads as `off`, with 0 drafts shown and no
restore, while both drafts' bytes stay stored. I tried an unknown field and
a title of 81 characters, each beside one sound draft. The design page
states this limit: "Unrecognised formats and structurally invalid libraries
still disable writes." It is the same loss of sight from a rarer trigger.

**Not rechecked.** The browser suite. The new test-target handoff
(`src/handoff.ts`, `src/review.ts` and the uncommitted `bridge.mjs`), which
I have not read.

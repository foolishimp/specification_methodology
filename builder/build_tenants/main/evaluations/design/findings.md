# Evaluation of the design: findings of the first use on itself

Subject: `build_tenants/typescript/design/` as it stands in the checkout's
working tree. `CALCULUS.md` and `DECISIONS.md` are changed on top of
`e3b8cfb` and not committed. Against `d7ffeab`, the design the last
evaluation judged, the change:

- removes D82 and the `evaluate` term, and puts the `step` term back in
  D38's order;
- removes D38's note pointing to D82;
- adds to D79 the case of a folder not yet there;
- rewrites D83 so that a family is declared by its name;
- removes from D81 the `fails` fixture's one-time gate, which was there for
  D82's test.

Judged as small work: on whether it covers what the ticket asks and no more.

Tested against:

- `specification/requirements/` at tree `cafc439`, the tree the user's answer
  at `e3b8cfb` was given on. It is unchanged in the working tree. This ticket
  changed REQ-FLOW-001, REQ-FLOW-002 and REQ-METHOD-005 (`git diff main HEAD`).
- REQ-FLOW-005 and REQ-FLOW-006, which the change touches and the ticket left
  as they were.
- The ticket `261120-9636-findings-of-the-first-use-on-itself` as the user
  edited it, with its placing. Items 1, 2, 3 and 5 are to be covered. Item 4
  is withdrawn, and item 6 is not built.

What was done:

- Read `git diff HEAD` and `git diff main` of the design.
- Read the earlier evaluation's F1 to F3.
- Tested the design's claims of the code by reading:
  - `src/kit/three_way_merge.ts:72` (`isRepository` reads `--show-prefix`);
  - `src/flows/setup.ts:159` and `src/library/library.ts:96`;
  - `src/services/files.ts:92` (`real` is `fs.realPath`);
  - `tests/scenario_driver.ts:53` (workspaces are made under `tmpdir()`);
  - the `traced` patterns in `.stdo-builder/graph.json` and
    `src/method/graph.json`;
  - every place where `src`, `scripts` and `packaging` name `REQ-VERIFY-`.
- `git check-ignore -v .stdo-builder/local/printed/x.txt` gives
  `.stdo-builder/.gitignore:1:local/`.
- A grep of `specification/` finds no `HELLO`.

The tests were not run and nothing was built.

## Check of form

Run from the checkout's folder:

```
grep -rhoE 'REQ-[A-Z]+-[0-9]+' <folder> | grep -v '^REQ-HELLO-' | sort -u
```

Run over `specification/requirements` and over `build_tenants/typescript/design`,
it gives the same 43 names. The design names no `REQ-HELLO-` name. This is a
check of form only.

## Tested against the meaning

- **Item 1, against REQ-FLOW-002 and its new acceptance line.** D79 and the
  `set-up` term:
  - Set-up asks git's top folder before any write.
  - A folder below the top is refused with exit 2. The refusal names the
    repository and both kinds of folder the user may use.
  - A refused set-up writes nothing, the log included.
  - The cause D79 names is in the code (`three_way_merge.ts:72`).

  The new sentence settles the earlier F3. A folder not yet there is the top
  of no repository, so it is refused where its nearest folder lies in one,
  and is in none otherwise. `real` is not asked for it. That is what
  REQ-FLOW-002 asks: such a workspace "lies inside a git repository whose top
  folder is above it". Met.
- **Item 2, against REQ-FLOW-006 step 3 and its law.** D80 and the `answer`
  term are unchanged since the last evaluation:
  - The flow gathers nothing and runs no check.
  - It reads the identities now, at the asked vector's standing keys.
  - It writes the answer only on identities equal to the record's, and
    otherwise refuses.
  - It writes the record again with the answer.

  So the answer is on the content it was asked on, and the workspace, not the
  record, decides. Met.
- **Item 3, against REQ-FLOW-001's new effect, sentence and acceptance
  line.** D81:
  - What a session printed, or why it could not be started, is kept at
    `.stdo-builder/local/printed/<vector>.<kind>.txt`. Each write replaces
    the last.
  - That place is ignored by git (checked above), so it is neither in the
    history nor in a snapshot.
  - The event log stays as D26 has it.
  - Every ending of a run in which a session failed names the place.

  The `fails` fixture still makes a session fail after it has printed. Without
  the gate it fails on every attempt, so the run ends as stopped once the
  attempts are used up. That is enough for the acceptance line. Met.
- **Item 5, against REQ-METHOD-005's new paragraph and its two new acceptance
  lines.** D83, traced case by case:
  - A graph with no `others` reads as before, and the method's graph declares
    none. So tests that name `REQ-HELLO-1` make the tests' check say no. That
    is the "without the declaration" line.
  - With `"others": ["HELLO"]`, those names are taken out of `into` before the
    two sides are compared. They do not make the check say no.
  - Declaring `FLOW` gives `cannot`. The requirements' families are found in
    `from` by the method's form, `REQ-[A-Z]+-[0-9]+`, whatever the check's own
    pattern leaves out.
  - An entry that is not capital letters alone gives `cannot`, so a family
    cannot be declared in part. The earlier F2's case, a form that covers only
    part of the `FLOW` family, can no longer be written. F2 is answered.
  - `specification/` holds no `HELLO`, so Builder's own declaration, once
    installed, does not give `cannot`.

  Met.
- **Item 4.** Withdrawn by the user. The `step` term differs from main's only
  by `keep what it printed`, and D38 is as it is on main. So the order of a
  step stays as the ticket says. REQ-FLOW-005 step 1 is met as written, as it
  was before this ticket. Whether that requirement changes is the product
  owner's decision, outside this ticket. No finding.
- **Item 6.** Not built here, as the ticket says. No finding.
- **No more than the ticket asks.**
  - Each new or changed decision repairs one of items 1, 2, 3 and 5.
  - Each note added to an older decision points to the decision that repairs
    it.
  - Nothing of D82 is left. A grep of the design for `D82`, `evaluate(` and
    the one-time gate of `fails` finds nothing.
  - The number D82 is not used again.

## Put to the product owner, and no finding here

- D79: a folder below another repository's top that git ignores is refused
  too.
- D83: the code's check keeps its `VERIFY-` lookahead until the owner rules.
  REQ-METHOD-005 does not forbid it.

## Findings

None.

## Verdict

The verdict is yes. The design covers items 1, 2, 3 and 5 against the
requirements as accepted, builds nothing for item 4 or item 6, and goes no
further than the ticket.

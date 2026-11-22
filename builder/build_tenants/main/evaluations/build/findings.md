# Build evaluation: a product inside a larger repository

Verdict: yes.

Ticket: `261123-001543-eae1-a-product-can-be`.

## What was judged, and against what

The subject is the working tree on `HEAD` `05949cb`. Its uncommitted changes
are to the design (`CALCULUS.md`, `DECISIONS.md`), the packaging (`INSTALL.md`,
`INSTRUCTIONS.md`), the code (`flows/commit.ts`, `flows/workspace.ts`,
`kit/three_way_merge.ts`, `services/git.ts`) and the tests
(`cases/stands.json`, `kit_effects.test.ts`,
`setup_inside_repository.scenario.test.ts`). `scripts` is unchanged. These
changes are what changed since the trees the packet gives as they were
(`28a2f5f`, `05717ba`, `4dbd25f`, `0ea50f4`), which are `HEAD`'s. The last
evaluation said no to them, with four grounds.

The meaning was tested against `specification/requirements` as it stands,
chiefly REQ-FLOW-001, 002 and 008, REQ-ALG-001, 010 and 012,
REQ-INTERFACE-003 and S13, and against the ticket.

## Checks of form

- The design, the tests and the code each name every requirement whose
  section does not say `Deferred`. None of them names a requirement that the
  requirements do not state. HELLO is left out, and REQ-VERIFY is left out for
  the code.
- `sh build_tenants/typescript/tests/run.sh` exits with 0. It ran the
  typecheck, 50 test files with 701 tests, and the compliance check (114
  modules, 46 requirements, no break). The run left no change that git does
  not ignore.

## The last evaluation's grounds

1. **Closed: REQ-ALG-012 acceptance 7 on a ticket's branch.** A second
   workspace inside a larger repository has the user commit two files on the
   active ticket's branch, outside the folder. One is at the code's place from
   the repository's top. `show` is then read while the ticket is active. The
   assertion discriminates. The code's count is the fixture's 3 lines. Read
   from the top, the code would count 8 (7 added and 1 removed); in the first
   describe it would count 6. The file at no asset's place is not named.
2. **Closed: CALCULUS `take-in`.** The term now asks first whether the branch
   holds all of main under the folder. Where it does, it notes `already held`
   and merges nothing. That is `takeMainIn`'s order: `holdsAll`, then the
   edited ticket, then the merge. `round` asks the same, and section 5's table
   records the difference.
3. **Closed: pointers to D201.** D33, D47, D62 and D68 now point to D201, and
   D79 already did. D47's pointer says that, below the top, a merge in
   progress in the repository's own folder is the user's. D68's pointer says
   the root is the folder's tree within the whole, and gives where the
   commit's own index is kept.
4. **Closed: nothing kept outside the workspace.** `commitOf` makes
   `.stdo-builder/local/` and passes `.stdo-builder/local/commit.index` in the
   folder committed. `.stdo-builder/.gitignore` ignores that place on main and
   in every checkout. `git-path` is no longer called. The only git-folder path
   the code reads is `--git-dir` / `--git-common-dir`, which tells a checkout
   from the repository's own folder. S13 scans the larger repository's
   `.git`. The scan would have found the old `stdo-builder-commit.index`, and
   it now finds nothing of the framework's.

The last evaluation's observations are also met. D201 quotes set-up's whole
message, as `library.ts` gives it. `INSTALL.md` and D201 give git 2.31, and
2.38 below the top. S13 now runs on the installed product. REQ-ALG-001
acceptance 2 is now named on the assertion that tells: `done` says yes on
main after files at the assets' places from the top have changed.

## Newly judged

- **The merge into main takes the folder alone (`mergeInto`, `graft`).** This
  is what REQ-FLOW-008's law asks: after the merge, each file outside the
  folder on main is as main had it. Main's own tree gets the folder's tree
  from git's merge, and each tree on the way is rewritten by `mktree`.
  `ls-tree --full-tree` reads the trees whatever folder git starts in. A
  conflict outside the folder is not a conflict of the merge. The second
  describe tests it. Main keeps its own copy of a file that both lines
  changed outside the folder. A file only the branch has outside the folder
  does not reach main. The merge changes nothing outside the folder against
  its first parent.
- **`merge` names conflicts with `--relative`.** A conflicted file under the
  folder is named from the folder. `checkoutPlace` + `/` + file is then the
  right path. Before, it was the path from the top, put under the checkout's
  workspace.
- The instructions' new bullet and D201's note for the PO say the same as
  the code: a file the user commits outside the folder on a ticket's branch
  stays on that branch.
- No part goes beyond the ticket. The graft is needed by REQ-FLOW-008's law,
  `--relative` by step 3, the commit index's place by REQ-FLOW-001's law, and
  the git version by REQ-INTERFACE-003.

## Observations, not grounds

- **A take-in conflict outside the folder.** This was probed with plain git
  2.50.1, using C13's settings, in a sparse checkout like `checkoutOf`'s. The
  user commits `other/x.txt` on the ticket's branch, outside the folder. Main
  changes that file and a file under the folder.
  - Taking main in conflicts on `other/x.txt`. `diff --diff-filter=U
    --relative` lists nothing, so `merge` gives `refused`. Its `why` is git's
    stdout, which names the file. Stderr was empty.
  - The run ends as stopped, and the file is named. REQ-FLOW-008 step 3
    holds.
  - The file is not on disk in the sparse checkout. In the next run,
    `commit`'s `ls-files -u` is started in the subfolder and does not see
    the unmerged entry. `write-tree` then fails ("error building trees"), so
    every later run is refused (a fault) until the user resolves the merge.
  - The instructions now describe the user's commit outside the folder on a
    ticket's branch, so a documented action can reach this case. No
    acceptance line covers it.
  - For the PO: whether to handle it in a later ticket, for instance by
    taking main in for the folder alone, or by listing unmerged entries from
    the top.
- D34's list of untracked files under `.stdo-builder/local/` does not name
  `commit.index`. That list was not kept complete before this ticket either:
  `printed` (D81) and `found/snapshot.json` are not in it and have no pointer
  to it.
- S13 asserts that `.stdo-builder/local/commit.index` exists. That checks the
  design's choice of place, not a requirement.
- The S13 assertion now named REQ-FLOW-001, "the answer on the content asked
  is taken", reads the ticket's checkout. It would hold whatever main did.
- `kit_effects.test.ts` changes only the call to `commit`, for its new
  argument. Its assertions are as they were. This is a check of form.

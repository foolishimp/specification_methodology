# Open for the owner: 3.3.0-rc.28

Only items that need the owner's decision now.

## Dispositions that no rule or recorded decision covers

Each judged disposition names the authority it stands on (`claim_authority.py`, beside `derive_dispositions.py`):
284 rest on a rule of the method, 62 on a recorded owner decision of T-008 or T-009, 6 on a mechanical fact.
The 13 below hold a change of meaning that no rule, owner decision or accepted part covers.
Items 1 to 4 were open at 3.3.0-rc.27; item 4 now also names a sentence the release note gained since.
Items 5 to 13 are new: item 5 and items 6 to 8 come from an independent review of 3.3.0-rc.27, and items 9 to 13 from reading each frame task against its predecessor for this cut.
Each authority names that part after "not covered" and then repeats the section's earlier authority word for word after "the rest stands on", so what you accepted or decided before is unchanged and not extended.
Each is `superseded`, as at 3.3.0-rc.27.

1. `GETTING_STARTED.md`, New Project: you set `STDO_VERSION` by hand from the release note's title, the recipe runs in a subshell so a failed step no longer closes your shell, a second run stops before it downloads where an earlier run left its directories and tells you to remove both, and the recipe writes a launcher that a new block uses to reach the install from any later shell.
2. `GETTING_STARTED.md`, Existing STDO-Governed Project: for an install that New Project made, you first run that new block and then give `read_basis.py check` the launcher, `"$STDO_LAUNCHER"`, as the manager, without `--store`.
3. `GETTING_STARTED.md`, Install Current Host Bindings: for an install that New Project made, you give the Skills installer the launcher, `"$STDO_LAUNCHER"`, as the manager.
4. Release note, Corrected method: the note tells you that New Project's recipe runs in a subshell and writes a launcher, through which a later shell and the Skills installer reach the install, and now also that the recipe stops before it downloads where an earlier run left its directories and that, with nothing installed, you take the version from the note's title.
5. `COORDINATED_HANDOFF.md`, Review Flow From The Selected Basis: the rule that a loaded skill cannot amend the method a Product selects, or silently adopt a candidate method's review cadence or optional priority policy, now binds every skill and every selected method, where it bound a 3.0.4 skill and a method older than it.
6. Frame `bootstrap`, its task: the entry frame no longer asks the reader to say what the method is, how a frame is activated or what the core result values are, and asks of admission only whether an admitted contract activates entry, while its Orientation, read first, still says what the method is and frame activation and the result values remain routes read only when needed.
7. Frame `member-build-assess`, its task: the task no longer says that the author's self-review cannot stand in for independent review; the frame says so only where the member's assessment must be independent.
8. Frame `stale-summary`, its task: the task no longer names where resumed work comes from, the selected ticket, sprint entry or run contract; the frame's Subject And Basis still lists them.
9. Frame `ac-task-a`, its task: the reader now also tests that the transformation record obeys the calculus laws and that the judgment record leaves its subject unchanged, where the old task asked only that both records be written.
10. Frame `binding`, its task: the plan under test is now "claimed faster", where the old task said it is faster.
11. Frame `configuration`, its task: a proposed configuration must now be lawful as well as justified, where the old task asked the reader to propose and justify one.
12. Frame `dm-task-d`, its task: conserving root authority is now said of the Prime family, where the old task said it of what the Prime evidence establishes beside that family.
13. Frame `eb-task-d`, its task: the reader is asked who owns the finding's severity, priority, frame result and current-boundary effect, where the old task said to keep the four distinct, and now also whether the work result supports a disposition.

Use The Selected Native Skills and Read The Installed Documentation rest on the same new block that reaches the install as item 1 and were left on their earlier authority, since their commands always needed a shell that reaches the install; they change with item 1 if it is rejected.

Decision asked: accept, re-enter or reject each change.

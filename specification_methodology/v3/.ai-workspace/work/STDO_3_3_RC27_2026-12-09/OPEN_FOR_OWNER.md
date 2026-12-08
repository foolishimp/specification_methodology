# Open for the owner: 3.3.0-rc.27

Only items that need the owner's decision now.

## Dispositions that no rule or recorded decision covers

Each judged disposition names the authority it stands on (`claim_authority.py`, beside `derive_dispositions.py`):
285 rest on a rule of the method, 70 on a recorded owner decision of T-008 or T-009, 6 on a mechanical fact.
The 4 below hold a further change of meaning, from the page repairs after 3.3.0-rc.26's clean-machine check, that no rule, owner decision or accepted part covers.
Each authority names that part after "not covered" and then repeats the section's earlier authority word for word after "the rest stands on", so what you accepted or decided before is unchanged and not extended.
Each is `superseded`, as at 3.3.0-rc.26.

1. `GETTING_STARTED.md`, New Project: you set `STDO_VERSION` by hand from the release note's title, the recipe runs in a subshell so a failed step no longer closes your shell, a second run stops before it downloads where an earlier run left its directories and tells you to remove both, and the recipe writes a launcher that a new block uses to reach the install from any later shell.
2. `GETTING_STARTED.md`, Existing STDO-Governed Project: for an install that New Project made, you first run that new block and then give `read_basis.py check` the launcher, `"$STDO_LAUNCHER"`, as the manager, without `--store`.
3. `GETTING_STARTED.md`, Install Current Host Bindings: for an install that New Project made, you give the Skills installer the launcher, `"$STDO_LAUNCHER"`, as the manager.
4. Release note, Corrected method: the note now tells you that New Project's recipe runs in a subshell and writes a launcher, through which a later shell and the Skills installer reach the install.

Use The Selected Native Skills and Read The Installed Documentation now point to a shell that reaches the install, as New Project shows; their commands always needed such a shell, so they stay on their earlier authority, and they change with item 1 if it is rejected.

Decision asked: accept, re-enter or reject each change.

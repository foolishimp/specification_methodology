# Project entry and installer limits

**Try the [example](START.md) first.** Use the candidate in a disposable
checkout. Keep your current installation and project definition for rollback.
A release pin selects a Method. An STDO Skill installation binds that exact
definition, manager, store and Purpose Context. A host file only routes entry.

## Existing project

Use a copy of the intended Product and save a clean checkpoint. Use the
previous manager to verify the existing definition. The candidate manager
also needs the original Method in its own isolated store to validate the
source of the adoption. For a project pinned to the published 3.3.5, run
the following from the project before changing its selector.

```sh
rc="$HOME/stdo-336-candidate"
"$rc/bin/stdo" install v3.3.5 --repository "$rc/method.git" \
  --manifest-sha256 7cf6d4c240011a70b9f9efe65c291e4d6626bc7517ba757eb436d662463b7ad4
```

The installer retains the published tag and history locally. Other prior
versions need their own verified source. Preserve the old
installation and the receipts for each client. If the project authorises a
candidate migration, set `constitution.stdo.source.repository` in the copy
to the file URI printed by this command. A raw path with spaces will fail
schema validation.

```sh
python3.13 -IB -c 'from pathlib import Path; import sys; print(Path(sys.argv[1]).resolve().as_uri())' "$rc/method.git"
```

Set
`constitution.stdo.selector` to `stdo://channels/3.3.6`. Do not edit the
basis by hand. Use the matched manager to preview and apply the exact plan.

```sh
rc="$HOME/stdo-336-candidate"
def=stdo_default.json
"$rc/bin/stdo" adopt --definition "$def" --dry-run
# Set digest to the reviewed plan_sha256 from this preview.
"$rc/bin/stdo" adopt --definition "$def" --accept-plan-sha256 "$digest"
"$rc/bin/stdo" status --definition "$def" --verify
"$rc/bin/setup-project" plan "$def" both
"$rc/bin/setup-project" install "$def" both
"$rc/bin/stdo" bootstrap --definition "$def" --check
```

Read the Method release note for reference checks and migration obligations.
Apply the reviewed changes only in the project that owns the definition.
Keep local instructions outside the managed markers. Use `AGENTS.md` for
Codex and `CLAUDE.md` for Claude at the declared source project root. A
shared repository root may coordinate several products. Never overwrite it
with a guessed pin.

The manager treats text without either exact delimiter as local. A
single, repeated or reversed delimiter stops the plan. On each declared
target `setup-project` also stops if a line outside a complete pair
starts with `<!-- STDO_BOOTSTRAP_` or is the heading `## STDO Bootstrap`
after trimming whitespace. This includes an old block with both markers
lost and a local example using the same heading. Inspect the file before
retrying. Back up local edits, remove obsolete instructions or restore
the pair, and move any example using the reserved lines outside the
startup file. If the heading and both markers have all disappeared,
check for stale instructions by hand. Review the plan on both hosts.

## Moving an installed project

Before changing the definition, keep the original prefix and a checkpoint
of the working tree and index. Back up the host receipts and their digests.
Use the old Skills installer to verify and remove its own unchanged
bindings on each host before migration. If that check fails, preserve the
files and reconcile them. Repeat setup after a move. An old receipt can
still refer to the old location.

Keep instructions outside the two managed delimiters. A matched pair
encloses generated text which setup may replace. Missing, repeated or
reversed delimiters in a marked file stop setup. Preserve local changes
outside the block before proceeding.

To roll back, remove the new bindings with their own trusted installer
and receipts. Restore the saved definition and startup files at the
original location. Restore the original bindings there using the old
prefix and verify both receipts, the Method, the active ticket and
local edits against the checkpoint.

## What the installer cannot do

- `adopt` changes the basis after a checked plan. It does not refresh agent
  files or Skills. `sync` concerns the existing pin. For a private source,
  retain the local repository at its recorded path.
- The project helper accepts one project root and standard declared targets.
  For custom targets use `stdo bootstrap --definition FILE --dry-run`,
  inspect the plan, apply without `--dry-run`, then check with `--check`.
  This checks only declared targets. It cannot detect a client ignoring them.
- The helper preflights both selected hosts before writing. Writes across
  files and clients are separate. After an interruption, inspect files and
  receipts before retrying. An unchanged installation is verified and
  reused. A collision, drift or missing receipt requires reconciliation.
  For startup drift, inspect and apply the bootstrap plan above.
  Use the original installer and trusted receipt
  for removal. Never delete someone else's host directory to make space.
- Keep the receipt digests outside the project. Use the guide in
  `products/stdo_skills/scripts/INSTALLATION.md` to verify or remove
  individual bindings. A moved prefix, definition change or stale receipt
  needs a fresh check. An installed Skill does not configure provider,
  client trust, effort or native delegation. Reopen a fresh client.
- [Builder](BUILDER.md) remains a separate private experiment.

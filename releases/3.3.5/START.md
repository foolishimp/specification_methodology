# Start with STDO 3.3.5

This private candidate runs on macOS arm64 with Git and CPython 3.13.
Use the native coding agent for everyday work. No Builder installation or
model API key is required to set up STDO. The optional local decision script
uses Node 24. See the separate Builder notes for its offline limits.

## Install and try it on the disposable example

From the extracted kit, pick an unused absolute directory. Keep it at that
location after installation. The following commands install into that new
directory only. The final command adds project entries and host Skills to
the **example**, preserving its local instructions.

```sh
rc="$HOME/stdo-335-candidate"
bash install.sh "$rc"
cd "$rc/example"
"$rc/bin/setup-project" plan stdo_trial.json both
"$rc/bin/setup-project" install stdo_trial.json both
"$rc/bin/stdo" bootstrap --definition stdo_trial.json --check
```

Keep the receipt and digest printed for each host. You can substitute
`codex` or `claude` for `both` to install just those Skills. The bootstrap
always covers all targets declared in that Product Definition.

## Open a fresh client in the example folder

Start with `$stdo-status` in Codex or `/stdo-status` in Claude Code.
Ask for the selected Product, Method and work still needed. Expect Trial
and 3.3.5. For direct work try this request, using the matching host prefix.

> $stdo-work Implement the greeting in specification/requirements/GREETING.md.
> Limit edits to this example. Run the command, check the exact output
> and show me the evidence. Leave publication to me.

For coordination, use `/stdo-executive` or `$stdo-executive` and state the
outcome, limits and reserved decisions. A direct role needs no Executive.
See the [role guide](ENGAGEMENT.md)
inside the installed prefix for both routes, review and resumption.

## Use your own project

Use an existing Product Definition that already selects this exact Method,
or establish it through an authorised adoption. An existing 3.3.3 installation
can stay in place. Do not overwrite its selector, copy the trial definition
over your project or rebind a shared installation. The installer retains
the candidate source in `method.git` for an isolated pin. Keep its source available for
later sync. See MIGRATION.md in the download before changing any pin.

From your project, run the same plan with your real definition filename.
Read the project directory, proposed bootstrap targets and planned Skills.
If correct, run install with the same arguments. Open a fresh host there.
For custom layouts and existing Skill installations, use the individual
commands in the installed Skills installation guide. Preserve existing
receipts and local edits. This helper refuses collisions. It does not
provide an in-place upgrade, change host settings or guarantee discovery.

A pin selects the Method. The marked blocks route startup. The Skills
provide procedures. None grants authority. A broader human mandate leaves
the Executive role limited to coordination. Live Builder dispatch stays
disabled. Read the scenarios to avoid in the role guide before using Builder.

## Check again later

For the same project and prefix, use the manager check and the receipt
digest saved at installation. Substitute your digest for DIGEST and repeat
with `--host claude` and its own digest for Claude.

```sh
"$rc/bin/stdo" bootstrap --definition stdo_trial.json --check
python3.13 -IB "$rc/products/stdo_skills/scripts/manage_skills.py" verify \
  --workspace "$PWD" --host codex --receipt-sha256 DIGEST
```

A missing or mismatched receipt means you have not verified that installation.
Check the definition, prefix and previous receipts before changing anything.

# Optional Builder preview for STDO 3.3.5

Use the separate STDO candidate kit first. Native Codex and Claude work
needs no Builder. This preview contains the reviewed `3.3.5-dev.t039.10`
Builder and an offline launcher for the matching candidate Method. The
launcher checks the exact manager and pin before running. For setup only,
it resolves the unpublished Method from the installed local Git repository.

**Use a disposable, single-user Git project.** With Node 24 and Git on
PATH, run these commands from the preview folder. Replace the first
path if you installed elsewhere.

```sh
export STDO_RC_HOME="$HOME/stdo-335-candidate"
builder="$PWD/builder-preview"
project=$(mktemp -d)
git -C "$project" init -q -b main
git -C "$project" commit -q --allow-empty -m "Start example"
"$builder" setup "$project" --name Hello
"$builder" show "$project"
"$STDO_RC_HOME/bin/setup-project" plan "$project/stdo_hello.json" both
"$STDO_RC_HOME/bin/setup-project" install "$project/stdo_hello.json" both
"$builder" ticket "$project" "Print hello from the terminal and verify the exact output."
"$builder" show "$project"
```

Setup writes the Builder instructions and Product Definition. The separate
project step preserves those instructions and adds the pinned Method block
and Skills. Check that setup reports an installed, verified Method before
continuing. **Stop after inspection.** The preview offers setup, ticket and
show. Live model dispatch is disabled. A request to run stops before any
Git commit or ticket transition. The ticket remains in the backlog. For an ordinary change use the native Skills under an appropriate
work grant and record what actually ran.

The launcher does not install the earlier operator test harness. Its
policy examples are for inspection. They are never applied to your host.
Read the five scenarios to avoid in the [limits](LIMITS.md) before use.

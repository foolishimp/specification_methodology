# Builder and tools

[3.3.5 candidate startup](../../../stdo_skills/GETTING_STARTED.md#how-to-use-stdo) covers native Codex and Claude work, assigned coordination and optional Builder. Construction retains the published 3.3.3 Method.

The [Product Definition](../stdo_3.json) binds the published predecessor
Method used for construction. Resolve its exact basis every time. A release
being built has a different role. Each other Product keeps its own basis.

## Exact binding

Verify the manifest digest in `constitution.stdo.basis` and the complete
native installation. The manifest inventories the installed `plugins/spec/`
package, including the workflow skills and `scripts/read_basis.py`.
The [predecessor release](../../../releases/3.3.3/RELEASE.md) names its assets.
Use [the tool guide](TOOLS.md) for the separate companion Products.

## Enter future work

From `specification_methodology/v3/`, use the existing installed manager. Continue
only when the definition and helper report the selected basis and manifest,
with `installed: true`, `valid: true` and no failures:

```sh
set -eu
STDO_MANAGER="$(command -v stdo)"
"$STDO_MANAGER" status --definition stdo_3.json --verify
STDO_BASIS="$(python3 -I -c 'import json; print(json.load(open("stdo_3.json"))["constitution"]["stdo"]["basis"]["uri"])')"
STDO_RELEASE="$("$STDO_MANAGER" resolve "${STDO_BASIS}manifest.json" |
  python3 -c 'import json,pathlib,sys; print(pathlib.Path(json.load(sys.stdin)["path"]).parent)')"
python3 -I -B "$STDO_RELEASE/plugins/spec/scripts/read_basis.py" check \
  --stdo "$STDO_MANAGER" --definition stdo_3.json
python3 -I -B "$STDO_RELEASE/plugins/spec/scripts/read_basis.py" read \
  --stdo "$STDO_MANAGER" --definition stdo_3.json \
  --member standards/PRODUCT_DEFINITION.md \
  --heading 'Shared installed release basis and toolchain manager'
```

The definition's declared bootstrap is
the basis's `standards/frames/bootstrap.md`. Verify it and its deciding
source digests through the release's `FRAME_INPUTS.json` before relying on its
projection; enter exact owning sections when a question needs them. The compact
reader verifies the selected definition and named source member and emits only
the requested section. It owns no admission or dispatch.

For an admitted work task, explicitly read
`$STDO_RELEASE/plugins/spec/skills/stdo-work/SKILL.md` and follow it.
For assessment, tickets, status or help, select the corresponding pinned
`stdo-review`, `stdo-ticket`, `stdo-status` or `stdo-help` skill. Read shared
references relative to that installed package, including `PRODUCT_BASIS.md`,
`COORDINATED_HANDOFF.md` and `HOST_BINDING.md` where applicable. This direct
file-loading route is documented by the installed
`plugins/spec/references/GETTING_STARTED.md`; it needs no host-global plugin
registration. An actor's skill name alone does not identify its loaded bytes.
The installed skill and its relative package are the workflow authority route.

## Historical released source materialization

The [original adoption record](../.ai-workspace/work/STDO304_BUILDER_ADOPTION/README.md)
and [archived materialization instructions](https://github.com/foolishimp/specification_methodology/blob/0f24ec217eafaa5cebc6a0a4360db33f1d4aa324/specification_methodology/v3/development/BUILDER.md#historical-released-source-materialization)
apply to the earlier installed basis only. They remain available for
historical reproduction. Use the current installed workflow for new work.

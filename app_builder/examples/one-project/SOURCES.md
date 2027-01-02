# Multiverse and oil

The [project example](example.mjs) brings three application proposals and an independent [Work streams](../workstreams/models.json) model into one file. It uses two real requests about Multiverse and one fictional business case. The example carries no permission to implement a proposal or settle a dispute.

| Application | What to compare |
|---|---|
| Keep applications in one project | Open **Follow a shared source** and inspect **The effect boundary**. |
| [Review a Multiverse change inside an assistant](../embedding/SOURCES.md) | **Open the same review** cites the same item in `stdo-ux` revision 1. The applications keep separate decisions. |
| [Oil and power](../oil-app/SOURCES.md) | In **Review adjustments**, A holds the whole batch. B sets the disputed delivery aside. Both [alternatives](alternatives.json) revise the same original. B is selected. |

## How this proposal was built

The [previous kit](../../.ai-workspace/tickets/backlog/T-014-resume-a-proposal-after-restart.md#candidate-for-review) prepared the proposal in [T-016](../../.ai-workspace/tickets/backlog/T-016-keep-applications-in-one-project.md). In the [brief](brief.json), the request is Jim’s. The Executive supplied the interpretation and proposed checks. The first attempt cited the unknown result of a crash. The kit refused that input before creating a packet. The revised brief refers to the last confirmed copy. Recovery of unsaved work remains unknown.

From `app_builder` use Node 22.18 or later and the preserved continuation kit. Its manifest SHA-256 is `56dd212a96fb77c099c1495305886f4d206743d3af5d8b4f23d9270d4f67de20`.

```sh
kit=build_tenants/main/dist/multiverse-lab/continuation
out="$(mktemp -d)/project-request"
id=0ff0d525e8b79cd3384ccb5c5d2455ae3d1e1a463f0cdb5e180f69ce0ecf1dad
node "$kit/proxy.mjs" create --starter chain --brief examples/one-project/brief.json --out "$out"
node "$kit/proxy.mjs" verify --starter chain --packet "$out" --expect "$id"
node "$kit/proxy.mjs" resume --history "$out/history.json" --expect "$id"
```

| Record | SHA-256 |
|---|---|
| Input brief | `fe399f3db7b6c4744ce68076d57e3c94fdb66713d6a24def5071060837ee6b5f` |
| Review packet | `9f9696fdc1a004044ebd969a937912afc1d8ff6c1eee4671cfc79e557a2f4c82` |
| History | `fe61bf92b124526d6dc8e59015029c8aaf25970f3a5f2cc8ba7ea4cbec189608` |
| Proposal text | `8d87633d420dcf63a69fe5a1d79dbd282f0e08af49d02ee7c3a08ce6b1b1e994` |

## Reproduce the complete project

Use the new checkout with the main tenant dependencies installed. From `app_builder`, write a fresh file outside the checkout.

```sh
file="$(mktemp -d)/project.json"
node --input-type=module -e '
  import {exampleProject} from "./examples/one-project/example.mjs"
  import {writeFileSync} from "node:fs"
  writeFileSync(process.argv[1], JSON.stringify(await exampleProject(), null, 2) + "\n", {flag:"wx",mode:0o600})
' "$file"
```

The host builds the same example from these inputs. It preserves the [build chain](../build-chain/SOURCES.md) references and reconstructs the oil history from the [original brief](../briefs/oil.json) and its two corrections. Open the resulting file using the [project controls](../../build_tenants/main/design/ONE_PROJECT.md).

The sample contains three applications, five reviews and thirteen distinct source revisions. Four revisions serve both Multiverse proposals. The oil history retains its original SHA-256 `31b3b85f0744cd39c82b41d7ca351e3838666417069221348d4d12d64c2ff967`. The complete project file written above has SHA-256 `97e6dfe421bc366e811da1485fae4f704341583a30c222f5604475f53620496d`.

## Develop the fourth application

[T-017](../../.ai-workspace/tickets/backlog/T-017-develop-a-requirement-into-a-flow.md) starts from Jim’s words in [the request](requirement.json) and retains his follow-up as feedback in [the proposed flow](flow.json). The Executive proposed the five steps and their sources. The decision about which changes to adopt remains open.

Open the three-application file with [the MCP server](../../build_tenants/main/design/ONE_PROJECT.md#develop-a-flow) using `--project`. In one session supply these arguments.

1. Call `multiverse_create` with the first JSON object as `brief`. The resulting application has no steps. Its review is `721c45cecc0396fa29cc6726bc29175261ad559cf555748da3ce3abddead231a`.
2. Call `multiverse_revise` with that ID as `expected` and the second object as `brief`. Check the returned review `44d853df09e7991c9175830786284e7e48c0a37faf712d7a61120227a3b295a1`.
3. Call `multiverse_export` with `app` set to `parallel-upgrades`, the second ID as `expected` and `step` set to `replay`. Serialise the structured result with the same two-space indentation and final newline.

The exported project contains four applications and seven reviews. Its SHA-256 is `f79d38d4a6dfeb3b4f2ac11c91c2e14d8344fb289d9061b228b81360fefd2483`. The first three histories and the explicitly added model remain unchanged.

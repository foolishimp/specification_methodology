# Review a Multiverse change inside an assistant

Jim asked whether the Builder review could appear inside his assistant. The Executive prepared a proposed answer. The [working predecessor](../../.ai-workspace/tickets/backlog/T-012-conversation-to-next-multiverse.md#seed-and-handoff) made the review and supplied its words to a private Builder backlog. [T-013](../../.ai-workspace/tickets/backlog/T-013-embed-the-builder-review.md) uses these exact files to build and check the embedded experience.

## What came from where

| File | Origin and purpose |
|---|---|
| [brief.json](brief.json) | Original input. Jim’s two messages are in `request`. The Executive wrote the interpretation, five steps, questions and proposed checks. |
| [review.json](review.json) | The frozen kit built revision 1 using the [build chain](../build-chain/SOURCES.md). It contains the proposed project, its sources and eight references from steps to evidence. |
| [ticket.md](ticket.md) | Exact text written by standalone STDO Builder in the private backlog. The name here is a local copy. |
| [receipt.json](receipt.json) | Observed ticket name, lane, acknowledgement, digests, originating kit and workspace identity. A separate readback returned the same record. |

Review identity `7d5083238f73aab4d0a64aa5195813a892088b46551e3a675764fc6056ca8b8e`. The proposal and ticket share SHA-256 `fff99ee96d9148e74dcdf1b8baa2d10e3b9911dcf761a8b51a73e4b7381cb6b8`. The review identity names the typed contents. The JSON file also carries its wrapper and formatting.

The receipt establishes one observation on 22 December 2026. The target was a separate Multiverse-only checkout with the working Method 3.3.3 and standalone Builder 3.3.3-dev.w52b.g771c83dda8 bindings. No run or answer followed. An offline match checks the retained copies only. The current board, implementation, approval and choice of live assistant each need separate evidence.

## Reproduce the predecessor

Run from the repository root with the published seed commit available. This check uses a temporary folder and a populated npm cache. It issues no Builder command. With the original kit already available, start at the second block and set `kit` to that directory.

```sh
work=$(mktemp -d)
input="$PWD/app_builder/examples/embedding"
git archive d923e828f25fa62ecbe7b0b330eb28102315ea26 app_builder | tar -x -C "$work"
tenant="$work/app_builder/build_tenants/main"
kit="$tenant/dist/multiverse-lab/seed"
(cd "$tenant" && unset STDO_G7_SANDBOX && npm ci --offline --no-fund --no-audit && npm run seed)
shasum -a 256 "$kit/manifest.json"
```

The expected manifest SHA-256 is `b737da659669c46ce9fd637e1a538bff2d4b4d839bbbe7849103753d4e3c8ff8`. A clean export of the published tree with Node 24.7.0 and npm 11.5.1 reproduced the manifest and all nine kit files byte for byte. Its tracked Method 3.3.2 and Builder 3.3.3-dev.1 bindings stayed intact. Building the kit and inspecting the copies required no installed Method or Builder.

```sh
input="$PWD/app_builder/examples/embedding"
copy="$(mktemp -d)/review"
node "$kit/proxy.mjs" create --starter chain --brief "$input/brief.json" --out "$copy"
node "$kit/proxy.mjs" verify --starter chain --packet "$copy"
cmp "$copy/review.json" "$input/review.json"
cmp "$copy/proposal.txt" "$input/ticket.md"
node "$kit/builder.mjs" verify "$copy" "$input/receipt.json" "$input/ticket.md"
```

Open the new `index.html` to inspect the original proposal. The verified copy should name the backlog entry. Try a changed ticket in a separate file or omit the receipt. Neither supplies a match.

## Compare the successor

Use the [MCP interface](../../build_tenants/main/design/MCP.md) with the same retained data. A tools client can inspect the proposal and its steps. An [MCP Apps](https://modelcontextprotocol.io/extensions/apps/overview) host can display the review inside the conversation. In the reference host choose a step, inspect its sources and offer a correction. Check the exact revision and step received by the host. Repeat with an unrelated design and confirm the earlier ticket stays with its original revision.

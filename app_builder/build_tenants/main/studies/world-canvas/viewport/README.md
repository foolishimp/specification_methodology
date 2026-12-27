# STDO and Builder on the Multiverse canvas

[What this trial tests](DESIGN.md) · [Viewport architecture](../ARCHITECTURE.md) · [Canvas study](../README.md)

From the repository root with the private Method installation, standalone Builder W52B and the main tenant’s dependencies available, run

```sh
. scripts/stdo-env.sh
node app_builder/build_tenants/main/studies/world-canvas/viewport/server.mjs
```

Open the printed private loopback address in a browser. It expires after 12 hours or when you stop the process. This trial keeps the [offline canvas](../README.md#open-the-canvas) separate. It never starts an agent, submits a ticket, modifies an installation or sends project data to a cloud service.

## Try the two observations

1. Select **STDO Builder** to zoom into the work and evaluation frames. Drag empty space or use the arrow keys, plus, minus and Home. **Top down** changes the camera. **Split** lets you inspect two places in the same observation independently.
2. Select **Compare omission** from the single view. Both panes open at the same place in the code-writing reading list. Only the copy omits **Effect membrane**. The highlighted item in the original opens the source location, section fingerprint and frames that requested it. **Back** returns to that page of the list.
3. In the copy use **Find** and type **write code**. Select **Write code · evaluation**. It still requests 18 sections. Use **Trace** to browse the recorded projection order. Locate a selection on the map to see it in its district. The site positions and illustrations are presentation choices.

The [source adapter](builder.mjs) prepares both observations once at server startup. The installed Builder’s pure `methodOf` function projects each declared frame. The verified STDO section reader checks the actual headings, ranges and body digests. A requested section establishes a reference. The experiment makes no claim that an agent read it, that a review passed or that a build completed. The copy changes one input in memory. Trace records this experiment’s iteration order.

## Read the same run through MCP

Use [mcp.mjs](mcp.mjs) as a Node stdio server with `MULTIVERSE_WINDOW_URL` set privately to the address printed by the running study. Its only tool, `read_view`, sends a bounded question to that same process. For example, this reads the page with the changed input.

```json
{"run":"original","mode":"links","page":"change"}
```

Choose `omission` for the copy. For a detailed map, use `{"run":"original","mode":"world","x":0,"y":0,"w":1120,"h":740}`. The [reader](reader.mjs) also supports `trace` and `find` with zero-based pages. Access is local to this experiment. The URL is private. No pairing with a live desktop or shared host is required.

## STDO 3.3.6 on 28 December 2026

The adapter checks the release selected by the Multiverse definition and displays that version in the browser. The six checks below passed again on 3.3.6 and W52B. They cover two static observations, including a deliberate omission. For the running Harbour Works schedule and browser measurements with distant placements, use the [separate trial](../trial/README.md). [B-010](../../../../../.ai-workspace/tickets/backlog/B-010-reconcile-build-chain-ux-evidence.md) tracks the changed UX source in the wider project comparison.

## Evidence from 27 December 2026

Run both the [headless comparison](proof.test.mjs) and [MCP and browser checks](transport.test.mjs) after sourcing the environment above.

```sh
cd app_builder/build_tenants/main/studies/world-canvas/viewport
node --test --test-concurrency=1 proof.test.mjs transport.test.mjs
```

| Check | Observed |
|---|---|
| Released Method and standalone Builder | STDO 3.3.5 and Builder 3.3.3-dev.w52b.g771c83dda8. The installed Builder manifest, all 67 source members and instructions passed the scoped checks. |
| Original observation | 13 frames, 26 verified headings in five standards, 176 references, each checked in both directions. Digest `f6a40ee7915bc5fa37b5cb0ccb6f612991d67c54451b455c732e64495c4e111b`. |
| One omission | 175 references. Only write-code work changed, from 18 to 17. Evaluation stayed at 18. Digest `1f7739b77b9eb60c7b3abfd1038d95a39259b6f931a2017a1ed97d5f2a929eab`. |
| Spatial index | 21 windows matched the full scan. Adding 100,000 synthetic distant placements left the 13-item spatial result byte-identical at 1,712 bytes. Concentrating 100,000 placements at the centre returned explicit project summaries. No synthetic items appear in the served project. |
| Response sizes | The original six-group overview was 937 bytes, the full 13-item window reply including metadata was 2,076 bytes. Browser HTTP and MCP returned identical JSON for the overview, this window and the changed page in both runs. |
| Independence | 26 projections before opening any view and 26 after comparison, delayed replies, reopening and MCP reads. Six automated tests passed including three automated accessibility scans in isolated Chromium. |

The exact project inputs are the [Multiverse definition](../../../../../stdo_app_builder.json), Builder settings and graph. The graph SHA-256 is `7294cead6ed8117b6ee6a8aaf493eaafd2d46cb8e1165497377c134559d419c2`. Reuse only the matching checks in [check_build_chain.py](../../../../../scripts/check_build_chain.py). Its separate historical whole-project comparison reported a changed specification/requirements/UX.md. That earlier assessment stays unresolved. This experiment does not use that file as data.

The local [service](server.mjs) holds the observations and indexes in memory. The browser receives up to 16 detailed buildings or six project groups, five results per list page and at most 12 KiB per JSON reply. The search scans the small label catalogue. The test bounds results, with no latency or constant server-memory claim. SQLite in this Node installation reports experimental status. Continuous simulation, large live updates, cloud deployment, multiple access scopes, independent review and user acceptance remain open.

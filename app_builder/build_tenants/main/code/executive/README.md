# Work from a stable Multiverse

Use the [conversation guide](SKILL.md) with an existing assistant or run the local commands yourself. A kit needs Node 22.18 or later. It includes an offline viewer, three standalone command files, example briefs and a manifest. No package installation or global configuration is required.

## Pair with a conversation

Open `sidecar.html` for the full local workspace, or `dist/sidecar.html` after a checkout build. Pair through a local stdio host to use the conversation. The same app opens at **Projects** in a compatible MCP Apps panel and a browser. Choose where to connect. The first successful connection consumes the invitation for both.

Use one process per conversation. A host with the MCP Apps extension can render `ui://multiverse/workspace.html` and relay the app-only `multiverse_sidecar_exchange` tool. The panel uses its host connection and needs no network origin. A host without that relay can give you a private link for a browser on the server's machine. Both use the same four [conversation tools](SKILL.md#explain-a-shared-selection).

```json
{
  "mcpServers": {
    "multiverse": {
      "command": "/absolute/path/to/node",
      "args": ["/absolute/path/to/kit/mcp.mjs", "--sidecar"]
    }
  }
}
```

In a checkout, build once and substitute the absolute path to `code/executive/mcp/server.mjs` for `mcp.mjs`. The default loopback port is temporary. With a dedicated trusted local port, pass `--port 4190` to reuse that browser origin between starts. Start only one process on that port. If pinning an application file, add `--expect-project SHA256`. The supplied challenge file has SHA-256 `79cc29a7b90e8ca49321c0cf95725cd864454ee900eeafc9dc77cd00c92882dc`. That pin excludes other investigations.

1. Ask the host to open Multiverse. In **Projects**, name a new investigation or choose a saved one or an example. Use **Import JSON** for models and project references. Choose **Connect to conversation** on its canvas to send a fingerprint of the project identity and verified model set. Alternatively, **Open project** and **Explore Multiverse and oil** open application reviews and pair their verified file when invited. A link expires after two minutes. Continue locally or request another link.
2. On the project canvas or in a review’s **Trace**, select an item with evidence and choose **Share selection**. The session receives the exact review and record identifiers, item text, cited evidence and incoming link. Ask “Explain this.” Keep exploring. Only a fresh share can change the subject.
3. Check the originating route under **Evidence ready**. Say “Show me” or choose **Follow** to see the highlighted source. Press **Back** or Escape to recover the view you left. **Revisit** reopens the same evidence locally while the share remains active.
4. **Withdraw**, close Trace or **Disconnect** to stop sharing. A host may retain earlier messages. A tab that stops responding may take up to 30 seconds to expire. Ask for another link to share again. Open it in the same disconnected tab on the same address and choose **Connect to conversation** to verify the file and keep your view. In a new tab choose the project again. Either way, share explicitly.

The service accepts only bounded session messages. The host relays panel traffic, so use a trusted host. It has no tool to read the project, log or drafts, send an edit, run a command or commission work. Never combine `--sidecar` with a file-reading mode. [Save place](#trace-evidence) remains available for a manual transfer.

### Switch or reopen a project

Close Trace and choose **Project**. Choose another saved project, inspect its name, then **Switch project**. **Cancel** or Escape returns to the existing review. An unreadable file leaves the current review intact. Switching or closing releases the session and clears temporary feedback, view and log. The saved project stays intact.

After **Close project**, **Reopen** verifies the last chosen file again. If the file changed, moved or lost access, use **Open project** to select it afresh. **Forget → Forget shortcut** clears the tab's shortcut. Closing or reloading the tab also clears it. A browser that supports folder recall can start in the previous project folder. Browser preferences, a new server address and the standard file picker can change that starting location. The shortcut stores no path, permission or conversation key in browser storage.

**Save** on the model canvas is separate. It keeps the investigation in this browser profile and origin. With storage blocked by an embedded sandbox, **Session only** means projects, world revisions and drafts remain available until that panel closes. Use **Files** to export a model investigation and its models. Browser saves do not automatically transfer between origins. Pairing never survives a restart.

### Pass on a model view

In **Projects**, open a model investigation and select an item. Choose **Files → Share view**, enter a name and check the item, layer, pan and zoom. Choose **Add to project** or **Cancel**. **Update** and **Retire** apply to the open copy. Save locally to keep your changes. Earlier downloads stay as they were.

**Export project** writes a `multiverse.model-project/1` file with the project ID, name, exact model references and confirmed views. **Export models** supplies the data separately. In a fresh profile, use **Projects → Import JSON** for the models first, then the project. Open the project and look under **Files**. From an open copy with the same ID and model revisions, use **Files → Import JSON** to inspect the incoming views without replacing your own. Choose **Visit** and then **Back** to return to your place.

For a personal backup, **Export private copy** includes the current view, searches, kept items and trail in `multiverse.project/1`. It omits named views. Neither download sends a selection to the conversation. Application histories use the separate [application project](#keep-a-project) format.

### Pass on an application view

Open the same application project in the workspace on both sides. In **Trace**, a named view needs a selected record. For example, in **Oil and power**, follow **Agree a credit** and zoom in. Choose **Views**, enter a name and choose **Preview view**. Anyone with the file can read its name and identifiers. Verify the target, camera, file digest and review. Choose **Cancel** to discard the preview or **Confirm view** to keep it in the open project.

**Download view** requests a separate `trace-view.json` file. Check the download before closing. This file contains one view. The original project stays unchanged. **Update view** replaces the named perspective with the current selection and camera after confirmation. **Retire view** removes the name from this open copy. Neither operation changes previous downloads. Closing the project or reloading clears this list.

In the receiving profile, open that same file version, application and review. In Trace, take your own route to **Ledger proposal**. Choose **Views → Open view file** and select the received file. Check the preview, then **Visit**. Evidence comes from your own verified review. **Back** or Escape returns to Ledger proposal. Your next Trace Back follows your own route. If the identity or evidence check fails, reopen the matching original before trying again.

Use **Save place** for your own return point. Only **Share selection** sends a record to the assistant. Visiting a view also works offline.

### Resume a private Trace

Use a separate browser profile for each person. In your local MCP configuration, set the server arguments to `["/absolute/path/to/kit/mcp.mjs", "--sidecar", "--port", "4190"]` or choose another dedicated free port. Reserve the port for Multiverse. Open the private browser link in the same profile each time. Anyone using that profile and address can read its saved places. Clearing site data removes them.

1. Open an application project. In **Trace**, choose a route and adjust the view. Choose **Save place → Remember here**. Check where the app says it was saved. **Replace my place** updates the one private visit for this project. The route, kept items, queue, camera and reader stay local.
2. Close the browser and restart the MCP server on the same port. Open the same project again and choose **Resume**. Check the original link and use **Back**. Closing Trace returns to the underlying review. A new conversation needs a new invitation and share.
3. To remove only this visit, close Trace and choose **Forget place**. Review the target before confirming. Your project file and its shortcut stay intact. If another tab changed the place, check the current result before making a new choice.

Identical file copies use the same place. Moving a file works if its contents are unchanged. If its bytes changed, open the original or continue from the project start. **Check place** reads an uncertain result again. The app never adds the place to a project save or a conversation. The separate **Share selection** action sends the selected record and evidence.

An embedded panel, a standalone file and the default temporary port keep a place for the life of that page. Closing or reloading clears it. The manual [Trace text](#trace-evidence) is another way to keep an inspection privately.

### Keep more than one private route

Use **Trace → Save place**. Under **Private bookmark**, give the route a name and choose **Add bookmark**. Check the result before closing Trace. Choose **Bookmarks** in the application header to open a saved route. Give each route its own name even when both reach the same record. For example, remember Ledger proposal through Follow the layers at 120% and Go straight there at 80%. Open each bookmark and use Back to see the difference. Closing Trace returns to the review you left.

- **Remove** asks before deleting one bookmark. **Forget place** affects only Resume. Both actions leave the other records and original file alone.
- **Use plain background** hides terrain on the Trace canvas for this profile across application projects. **Reset appearance** restores it. The selected record, links and camera stay the same.
- Private bookmarks and appearance use the [same profile boundary](#resume-a-private-trace) as Resume. On a temporary browser link, a local file or an embedded panel they last only in the open page. Keep separate profiles for different people. A changed file with the same project ID cannot display the old bookmark names. Reopen the original file to recover them.
- After a storage error, use **Check storage** if offered. Confirm the current list before retrying a change. A damaged individual route can be removed separately. If the entire list is unreadable, **Remove damaged list** requires confirmation and affects only that project's bookmark list.

## Use an existing MCP host

Open `embed.html` to try the supplied examples in a local reference host. The examples use previously obtained SDK results. Choose **Open file** to review your own history or packet. Use **Download history** to keep work before you close or reload. The host cannot contact Builder.

For an interactive connection, point a host that supports local stdio MCP servers at the packed `mcp.mjs`. The operator chooses one project, history or packet at launch. For example, adapt this configuration locally to the host's format.

```json
{
  "mcpServers": {
    "multiverse": {
      "command": "/absolute/path/to/node",
      "args": ["/absolute/path/to/kit/mcp.mjs", "--sample"]
    }
  }
}
```

- `--sample` selects the earlier Multiverse proposal with its recorded backlog observation. Use Node 22.18 or later. From a development copy, the equivalent command after building is `node code/executive/mcp/server.mjs --sample`.
- To continue a project, launch with `--project /absolute/path/project.json`. Add `--expect-project SHA256` to bind the whole file and optionally `--app ID` to open one application. Use `multiverse_project` for the list of applications and the owners, consumers and items of each source revision. A recorded intake requires a separate matching `--receipt` and `--ticket`.
- To select your own review, replace `--sample` with `--packet /absolute/path/review.json`. Add `--expect FULL_ID` to require a particular digest. Only supply `--receipt RECEIPT.json --ticket TICKET.md` together for the recorded intake of that review. A mismatch stops the connection. The selected review includes its cited publications and any preceding review. Share it only with a permitted host.
- Use `--history /absolute/path/history.json` for a proposal with alternatives. Add `--expect-history SHA256` to check the entire file and `--expect FULL_ID` to check its current review. A separately supplied receipt and ticket can refer to any exact review retained there.
- Call `multiverse_review` with `{}`. A compatible host can display the proposal. Other clients get text and structured data. Ask to inspect a named step, such as `embed`, and check its evidence. The display shares a note only when requested. The host decides what it can retain.
- Use `multiverse_propose` to correct one step or the proposal text. Give the chosen parent’s full `expected` digest, the step ID or JSON `null` in `step`, the person's `feedback`, the replacement `action` and a new `revision` string. Invoke `multiverse_review` with the returned digest as `expected` to revisit the copy. Omitting it opens the current application in a project or the review selected at launch. The Builder observation stays on its own review.
- In a project session, call `multiverse_review` with an `app` ID to inspect one application. Give `multiverse_create` a first `brief`, even if `steps` is empty. For structural changes, call `multiverse_revise` with the current `expected` digest and the complete replacement `brief`. The original request and open questions remain. Use **Changes** to compare earlier checks, constraints and responsibilities. If another revision is current, read it before proposing more work.
- To resume the whole project, call `multiverse_export` with optional `app`, review `expected` and `step`. Save its entire `structuredContent` as JSON. It includes all the applications and their unfinished shared notes. The server has no file-writing tool.
- To keep just one application before disconnecting, call `multiverse_history` with the desired review ID in `expected` and, optionally, the step ID in `step`. Save its entire `structuredContent` as a private JSON file. It includes all known alternatives for that proposal, their sources and any pending note. The server keeps work only in memory.

The tools exchange data over the process's input and output. No account, network service or global installation is included. No client tool can select a file path, submit work or issue an owner answer.

## Trace evidence

In **Flow and sources**, open **Trace** from a step or one of its sources. Follow a named connection in **Direct** or **Cinematic** mode. **Back** retraces your visits. Keep two records and choose **Compare**. **Path** shows where feedback will return when you close Trace.

- **Queue** lets you preview related records from one starting point. Use **Add to queue** or Shift-click a destination. **Next in queue** visits one. **Cancel queue** drops the rest.
- **Replay** lets you revisit a recorded action. **Try another route** makes a temporary branch. **Discard branch** returns to the original at the fork. **Resume** returns to its latest action.
- Closing Trace discards unsaved navigation. In the sidecar you can [remember a private place](#resume-a-private-trace). For a handoff, use **Save place** and copy the text privately. Reopen the same review from the same step, paste the text in **Save place** and choose **Restore place**. Keep the project too. The place contains identifiers, titles and actions but cannot supply missing models.

For MCP, start with `--project`. Call `multiverse_trace` with `app`, the full review digest in `expected` and the opening `step` ID. Omit the step to start at the application. Read the returned `choices`. To visit one, repeat those inputs with the returned `place` string and that choice’s exact key in a one-element `route` array. To preview siblings instead, put their keys in `queue`. On the next call supply the latest place and `action` set to `next`, `cancel` or `back`. Each call returns a new place. Use the same text in the viewer. No inspection changes the proposal or submits work.

## Show where you got stuck

Choose **Log** in the review or inside **Trace**. The **Navigation log** keeps recent visits, returns and refused actions for this review. Even after **Back**, the log still shows the attempt. Read the preview before sharing. Identifiers and titles can reveal what you were working on.

1. Choose **Copy log**. If the browser blocks it, select and copy **Log text** manually.
2. Paste into your conversation and add what you expected to happen. Nothing is sent automatically.
3. Use **Clear log** to remove the history without moving. Closing Trace keeps the log in this review. Changing reviews or reloading clears it. The log stays out of project downloads. Use **Save place** to resume a visit.

## Keep a project

A `multiverse.project/2` file holds complete proposal histories, their pinned publications and any separate `multiverse.model/1` files you add. Empty projects and projects with only world models are valid. The Projects shelf’s older `multiverse.project/1` is a separate record of a visit. It does not contain the source models.

To begin with one application, run these commands from the kit.

```sh
work=$(mktemp -d)
node proxy.mjs create --starter oil-app --brief briefs/oil.json --out "$work/oil"
node proxy.mjs compose --name "My project" --history "$work/oil/history.json" --out "$work/start"
node proxy.mjs resume --project "$work/start/project.json"
```

- To start empty, omit `--history`. Repeat `--history FILE` for applications and `--models FILE` for one or more native publications in each file. A review packet is usable only if it includes all its ancestors. Give `--id ID` to select a reproducible project identity when creating it. Otherwise the tool generates a fresh ID. `--active APP` chooses an application by its brief ID.
- Keep the file digest reported as `projectSha256`. For an existing project use `compose --project FILE --expect-project SHA256` with the additions or new `--name` and a fresh `--out` directory. A file digest covers all applications, their selections and drafts. It establishes no authority or currentness outside the supplied material.
- Use `catalog`, `search` or `inspect` with `--project FILE` to explore the available publications. Use `resume --project FILE --app APP` to open one proposal. Use `create --project FILE --expect-project SHA256 --brief FILE --out NEW_DIRECTORY` to add a requirement. Cite only existing project sources.
- Use `correct --project FILE --expect-project SHA256 --app APP --expect FULL_ID --correction REPLY.json --out NEW_DIRECTORY` for a scoped change. See the [reply format](#resume-a-history) below. To develop the whole flow use `revise` with the same options and `--brief REVISED.json` in place of `--correction`. The revised brief must retain the exact request, application ID and open questions. Give the person's feedback and a fresh revision. Resolve any pending note separately. Earlier obligations stay in their original reviews. Every successful command writes a complete new project to `NEW_DIRECTORY/project.json`.
- `present --project FILE --expect-project SHA256 --out NEW_DIRECTORY` creates one standalone `index.html` with every application, source and shared draft. Share the page only with permitted readers. **Download project** keeps later changes. For a page limited to one selected application, use `render --project FILE --app APP --out NEW_DIRECTORY` and share only its `index.html`. Neither command opens a browser or submits work.

## Resume a history

Keep the history and its reported SHA-256 separately. Only share the material with a permitted host. The review ID identifies one version. The file digest also covers alternatives, selection and unfinished feedback. Without an external reference, a valid file alone cannot reveal whether a newer alternative exists.

1. Run `node proxy.mjs resume --history history.json`. Inspect the request, revision list, current step and any pending note. With a known digest, add `--expect-history SHA256`.
2. Prepare a private `reply.json`. Copy the exact target review ID into `expected` and the person's words into `feedback`. Set `step` to the original step ID, or JSON `null` for the whole proposal. Use a new revision label and supply the replacement wording in `action`. When a note is pending, its original target and feedback must match.
3. Run `node proxy.mjs correct --history history.json --expect-history SHA256 --expect FULL_ID --correction reply.json --out NEW_DIRECTORY`. Use the digest of the input file and the target's full ID. To answer a note on an earlier review or branch from it, also give `--select FULL_ID` with that same target. The command writes a fresh history, the selected review packet and a standalone page. The input stays intact.
4. Reopen the new `history.json` in the host. To give someone a standalone page of one earlier review, use `node proxy.mjs render --history history.json --select FULL_ID --out NEW_DIRECTORY`. The HTML includes the selected packet and its immediate parent. The separate history file carries the other branches. A packet missing earlier ancestors remains readable but cannot rebuild those ancestors.

An illustrative reply has this shape. Replace the placeholder ID and the wording with the actual exchange.

```json
{
  "expected": "FULL_ID",
  "step": "share",
  "feedback": "Keep the quoted note as I wrote it.",
  "action": "Show the original note beside the proposed change.",
  "revision": "B"
}
```

## Write a brief

Only write a person's own words in `request` and `feedback`. A minimal first example can state a requirement without choosing an implementation.

```json
{
  "id": "map-loan", "revision": "1", "title": "A loan to the museum",
  "request": "Can the museum display this map?",
  "interpretation": "Check permission to display a loan.",
  "outcome": "A documented decision by the curator.",
  "constraints": ["Keep the map in storage until permission is clear."],
  "questions": ["Who can confirm the owner's permission?"],
  "checks": ["A missing permission leaves display unresolved."],
  "steps": [],
  "proposal": "Trace permission from the loan record to the decision."
}
```

Use lowercase words joined by hyphens for the ID and each unique step ID. Reserve `outcome`. Keep the title within 80 characters. `assumptions` is an optional array of statements. A step has an `id`, `title`, `owner`, `action`, a `kind` of `human`, `program` or `mixed`, and `sources`. Use an empty array for no publication, or copy exact `{model,revision,item}` objects from search. Use strings even for revision numbers. Each supplied machine-readable source file is one `multiverse.model/1` or an array of those models.

## Try the supplied briefs

Set `work` to a new private working directory. Run inside the kit.

```sh
work=$(mktemp -d)
node proxy.mjs catalog
node proxy.mjs create --starter chain --brief briefs/multiverse.json --out "$work/first"
node proxy.mjs resume --packet "$work/first"
id=$(node -p 'require(process.argv[1]).review.id' "$work/first/review.json")
node proxy.mjs revise --from "$work/first" --expect "$id" --brief briefs/multiverse-revised.json --out "$work/second"
node proxy.mjs compare --from "$work/first" --packet "$work/second"
node builder.mjs preview "$work/second/review.json"
node proxy.mjs create --starter oil-app --brief briefs/oil.json --out "$work/oil"
```

The supplied correction illustrates a possible response. It records no owner decision. For your own correction, copy the earlier `brief.json`, retain its ID and request, and change the revision and terms. Include a nonblank `feedback` string. Supply another model file only to bind additional or newly revised sources. An existing pin must retain its content.

## Keep a revision

Keep `history.json` whenever available. Each new directory also contains a standalone `index.html`, the portable `review.json` with the immediate predecessor, the exact `brief.json`, importable `models.json` and `project.json`, and `proposal.txt`. Every packet includes the full text of cited publications. Keep private material local and share only with permission.

- `verify --packet DIR` reconstructs the proposal and checks its outputs. Use `--expect FULL_ID` to detect a different review or `--models FILE` to compare retained sources. Use `verify --history FILE` to check all branches. A content digest identifies bytes. It does not establish authorship, authority or the latest revision in another directory.
- `render --packet REVIEW.json --out NEW_DIRECTORY` rebuilds a page from a verified packet. If a write is interrupted, inspect what remains. Use a new directory and the retained packet, or recreate it from the exact inputs. No command overwrites an output.
- `fields --sample energy` lists input keys. Repeat `--set` on a trial for multiple fields. Each argument is a JSON array of three strings, the node, key and value. Blank means unknown. A result with issues may retain independent outputs.
- Intake is separate. An offline preview proves only what would be proposed. A recorded backlog entry proves intake alone. Retain the original workspace, evidence and exact review if a response is uncertain.

## Package a development copy

From the main tenant with development dependencies present, run `npm run build` and then `node code/executive/proxy.mjs pack --out NEW_DIRECTORY`. Keep the reported manifest digest separately. Use a separate directory for each version. The packaged assistant checks the listed files on use. Preserve the kit that proposed the change and compare a new candidate against it on the same task.

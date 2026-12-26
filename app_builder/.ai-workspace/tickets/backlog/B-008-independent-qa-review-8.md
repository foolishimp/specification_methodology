# B-008 Independent QA review 8 · red team of the sidecar and of project and personal memory · five findings

- id: B-008
- type: bug
- ticket_category: ordinary
- status: backlog
- goal: Put the result of independent QA review 8 in front of the Multiverse decision owner before the platform session builds on the sidecar and on project and personal memory.
- change_intent: None by the reporter. Each finding states what must become true. The decision owner chooses the response.
- change_class: awaiting triage by the decision owner
- re_entry_point: awaiting triage by the decision owner
- triaged_at: not triaged
- priority: not assigned
- created_at: 2026-12-25T19:04:17+10:30
- updated_at: 2026-12-26T04:39:04+10:30
- intake_source: Jim to the reviewer's session on 25 Dec 2026. From the three subjects the reviewer listed after B-007 he chose "Sidecar and memory", described there as "Attack T-024 and T-025, the base of the platform session". The standing grant is quoted in [B-001](B-001-independent-qa-review-1.md#authority-and-standing).
- affected_boundary: the sidecar under `build_tenants/main/code/executive/sidecar/` and its entry `code/executive/mcp/server.mjs`; the local save of a model investigation under `code/projects/`; tickets T-024 and T-025; the `platform` row of the six-session kit under `build_tenants/main/parallel/`.
- links: [T-024](T-024-multiverse-sidecar.md), [T-025](T-025-project-and-personal-memory.md), [B-007](B-007-independent-qa-review-7.md)

This is a bug report, not a build request. Builder treats every Markdown
file in a ticket lane as a ticket and takes the backlog in name order.
Triage it before a Builder run here.

## Result

No. The sidecar and the memory work are not yet a base the platform
session can build on as they stand.

What the local service guards, it guards. I made 20 attempts to read,
cite, show or reconnect without a current share, and all 20 were
refused. All 11 web requests from the wrong place were turned away. No
finding is at severity 1 or 2. The four at severity 3 are where a person
meets the product: a save the next start cannot show, a place and
bookmarks that end when anyone changes the project, an evidence view the
conversation side can open by itself, and a session that cannot run its
base in the copy it is given.

| What must hold | Result |
|---|---|
| Nothing reaches the conversation side without a current share | satisfied: 20 of 20 attempts refused |
| The local service answers only its own page and address | satisfied: 11 of 11 requests |
| The conversation side has no tool that reads a file, edits, runs or submits | satisfied |
| A save that the page confirms is there at the next start | falsified on the guide's first launch line, F1 |
| Two people each resume where they left off in one project | falsified once the project file changes, F2 |
| The page explains what it remembers and how to forget it | falsified for bookmarks after a file change, F2 |
| A shared view travels with the project | falsified once the project file changes, F2 |
| Only the person's “Show me” or Follow opens the cited evidence | at risk, F3 |
| The platform session can run its base in the copy it is given | falsified, F4 |
| A refusal names what happened | falsified in three cases, F5 |

## Standing and subject

Reviewer: Claude Fable 5.2, the independent QA session, under the grant
quoted in B-001. I wrote none of the product. Beyond this ticket I
changed no file, and I made no commit. This file is uncommitted.
Severity is 1 highest to 5 lowest and is mine. Priority and disposition
are yours.

Subject: commit `d70c51047` of 25 Dec 2026, on the paths
`build_tenants/main/code`, `tests`, `design` and `parallel`, and
`examples/`. Every run was on a build of a scratch copy of the working
tree. The copy matches that commit on those paths (step 0). I did not
test the frozen packages; see Not performed.

Words used below:

- The **sidecar** is the local program a conversation host starts,
  `code/executive/mcp/server.mjs --sidecar`. It serves the workspace
  page to a browser on the same machine and gives the conversation four
  tools: open a link, read the shared selection, cite one piece of its
  evidence, and show that evidence.
- The **conversation side** is whatever calls those tools: a host and
  its model, or in my runs a scripted client.
- A **share** is one item that the person at the canvas sends on
  purpose.
- The **project file** is the JSON file of applications and their
  reviews, such as `examples/self-evolution/challenge-project.json`.
- A **place** is one private return point for each project, kept in the
  browser. A **bookmark** is a named private return point. A **view
  file** is one named view saved as its own file, to hand to someone
  else.
- The **kit** is the six-session folder `build_tenants/main/parallel/`,
  as in B-007. The **platform session** is its `platform` row.

## Findings

### B-008-F1 · Severity 3 · On the launch line the guide gives first, the page confirms a save that the next start cannot show

**Result** falsified.

**Claim.** The page, after Save on the model canvas: "Saved in this
browser." DELIVERY, Who remembers what: "For every value Multiverse
remembers, identify its owner, where it applies, how long it survives,
who can read or change it, how to recover it and how to remove or retire
it." The same section: "If the client cannot isolate or retain personal
state, explain the limitation and allow temporary use." DESIGN.md,
Personal and shared views: "A shared machine needs an isolated local
profile or a clearly temporary mode." T-025 leaves a case open on "an
unverified claim of saving or forgetting".

**Observed** (step 4).

1. The guide's first configuration starts the sidecar with `--sidecar`
   alone. The service then listens on a port that the system picks, a
   different one at each start.
2. First conversation, address `http://127.0.0.1:54894`. In Projects I
   created "Credit dispute notes" and pressed Save. The page said
   "Saved" and "Saved in this browser." The Files dialog said "Save
   keeps your place in this browser." The browser held one record for
   that address, `multiverse.v1.project.` followed by the project's ID.
3. Second conversation, same browser profile, address
   `http://127.0.0.1:54897`. No saved project was listed. The browser
   held no record for that address.
4. A third start, with `--port 54894`, listed the project again. The
   record was never deleted. A browser keeps storage apart for each
   address, and the second start had a new address.
5. Nothing on the page said that the address was temporary. The private
   place has such a sentence for its own record, on the same page
   (`PrivatePlace.tsx` line 43): "To keep a place across restarts, use
   the private browser link with a dedicated server port."

**Consequence.** A person follows the guide's first configuration,
builds an investigation, saves it and reads "Saved". At the next
conversation the list is empty. The work is still in the browser, under
an address the person had no reason to note.

**Containment.** The guide says, after the configuration: "The default
loopback port is temporary." Later it says: "Browser saves do not
automatically transfer between origins." **Files** exports an
investigation. Three of the six local configurations under
`dist/multiverse-lab/` pass `--port 4190`.

**Closes when** what the page says at a save on a temporary address is
true at the next start: the saved investigation is listed again, or the
page said at the save that it lasts only for this address.

**Confidence** high, from the run.

### B-008-F2 · Severity 3 · Any change to the project file ends every reader's place, bookmark list and received view, and the bookmark list can then be neither read nor removed

**Result** falsified for a project that changes between two visits.

**Claim.** PRODUCT.md: "Two people can explore the same project and each
resume where they left off." T-025, goal: "Two people can pick up their
own investigations in the same project and choose what to share." T-025,
target truth: "A view I deliberately share can travel with the project."
DELIVERY: "Resume only against verified identities and permitted
revisions. Let the person replace or forget that place and manage
bookmarks separately." REQ-UX-001 gives one ground for not resuming:
"If the saved location is unavailable, explain the gap". REQ-UX-002:
"Explain what is remembered and how to forget it." The same requirement:
"Before forgetting, show exactly which shortcut, preference, bookmark or
private place will be removed and what will remain."

**Observed.**

1. I made the next version of the example project with the product's own
   command, `proxy.mjs correct`, on the application `one-project`
   (step 1). The guide says of these commands: "Every successful command
   writes a complete new project to `NEW_DIRECTORY/project.json`." The
   new file has the same project ID. Only `one-project` has a new
   review. The review of Oil and power, the application I had visited,
   has the same identifier and the same content in both files (step 2).
2. A place, a bookmark and a view file made in Oil and power on
   version 1 were all refused with version 2 (step 2). Each rule
   compares the SHA-256 of the whole file (`memory.ts`, `bookmarks.ts`,
   `traceViews.ts`). Version 1 written again with other spacing, the
   same content, was refused in the same way.
3. In the browser with version 2 (step 3) the place bar read "This place
   belongs to a different file with the same project ID. Open the
   original file to resume." It offered one button, **Forget place**.
   **Remember here** was not offered until the old place had been
   forgotten. The confirmation named the project only: "Forget the place
   for Multiverse and oil (multiverse-and-oil)? The file, current view
   and file shortcut stay intact." It did not say which visit would go.
4. The bookmarks dialog read "These bookmarks belong to different file
   contents. Reopen the original file." It offered no button for the
   list: no name to open and no removal. In Trace the same text ended
   "Close Trace to manage bookmarks." **Add bookmark** was not offered.
   After I forgot the old place and remembered a new one for version 2,
   **Add bookmark** was still not offered, and the list made on
   version 1 was still in the browser.
5. `PrivateLibrary.tsx` offers removal for a damaged list only
   (line 116), and it does not count a list from another file as damaged
   (line 132).

**Consequence.** In ordinary use the project file changes. Each accepted
correction writes a new one. For everyone who then opens the new file,
the place is unreadable until it is forgotten unseen, the bookmarks for
that project can be neither listed, added to nor removed, and a view
file received earlier will not open. In the two-person case the second
person loses their place when the first corrects a different
application. Bookmarks for that project stay out of use in that browser
profile for every later version, until the person reopens the old file
or clears the site's data, which removes everything else the page keeps
at that address.

**Containment.** The limit is deliberate and written down. MCP.md:
"Refuse a changed file or damaged record and retain the earlier place
for recovery or deliberate removal." The guide: "If its bytes changed,
open the original or continue from the project start." The guide again:
"A changed file with the same project ID cannot display the old bookmark
names. Reopen the original file to recover them." Nothing private is
lost or shown to anyone, and with the original file every record opens
again. T-025's checks and the seven two-person cases in
`contracts/ux/REVIEW.md` have a moved file, a project with the same
name, a damaged record and an unavailable revision. None changes the
project file while the review that a place names is still in it.

**Closes when** a person who returns after the project file has changed
can resume a place whose review is still in the file, or the owner has
accepted in writing that a place, a bookmark list and a view file last
only until the next change to the file; and, either way, the page lets
the person see or remove whatever it holds for the open project.

**Confidence** high for the behaviour, from the run. That the limit is
unwanted is my reading of the Product page and of T-025's goal. The
owner has not ruled on it.

### B-008-F3 · Severity 3 · After one share the conversation side can open the evidence view by itself, and the view takes the keyboard

**Result** at risk. The product enforces one guided view for each share.
Whether the person asked for it rests on the host.

**Claim.** T-024, step 4: "“Show me” or **Follow** authorises one guided
move." T-024, first delivery check: "Require deliberate new consent for
each new disclosure or guided move." REQ-UX-001: "Each explicit “Show
me” or Follow may open the cited evidence once." The kit's probe for the
platform session: "Only explicit Follow moves the recipient."

**Observed** (step 5).

1. I shared one item, went Back to another and began typing a bookmark
   name. Keyboard focus was in the name field. No evidence view was
   open.
2. From the conversation side, with nothing pressed at the canvas, I
   called three tools one after another: read the selection, cite its
   first evidence, show it. All three were accepted.
3. A modal view, "Cited evidence", opened over the canvas and took
   keyboard focus. The next four characters I typed did not reach the
   name field. Escape closed the view and returned focus to the field,
   with its text as I had left it. The item I had selected stayed
   selected.
4. During the three calls the page sent three acknowledgements and no
   Follow. T-024 says: "A fresh browser acknowledgement is required for
   each tool read, citation and guided request." The page sends that
   acknowledgement by itself for the current share (`protocol.ts`
   lines 64 and 65). It shows that the tab is alive. It is not an act by
   the person.
5. In the service, a `show` call and the page's own Follow set the same
   flag (`sidecar/server.mjs`, function `follow`, lines 31 to 34).

**Consequence.** The design leaves this consent to the host and says so:
"A trusted local host must honour consent, surface refusals and suppress
a withdrawn pending answer." The tool's description says: "Only after a
separate explicit Show me request." So T-024's sentence and the kit's
probe sentence hold only while the host and its model obey that
description. A model that ends its answer by calling show opens a view
over the person's work in the middle of a keystroke. So might a model
that follows an instruction inside record text it has just read; I did
not test that with a model. The platform session is asked to hold a
sentence that its base does not enforce.

**Containment.** The reach is small. For one share the conversation side
gets one read at a time, one citation and one view of the cited evidence
of the shared item. It has no tool that edits, runs or submits. The view
closes with Escape and the person's selection is kept. T-024's next
action already asks for the missing observation: "In particular, verify
that the host waits for “Show me” and withholds a pending explanation
after withdrawal."

**Closes when** T-024's sentence and the kit's probe sentence say what
the product itself enforces, and what they leave to the host has an
owner's ruling or an observation of a live host behind it.

**Confidence** high for the behaviour, from the run. Nobody has yet
observed what a real host does.

### B-008-F4 · Severity 3 · The platform session cannot run its base in the copy it is given, and its shared example holds nothing that its probe is about

**Result** falsified.

**Claim.** The kit's assignment for `platform`, in `lanes.json`. Brief:
"Use host-independent offline MCP interchange and keep build feedback
read-only." Probe: "Refuse a changed history or incompatible plan. On
reconnect restore no share or authority. Another person's camera stays
private. Only explicit Follow moves the recipient." Sources:
`design/MCP.md`, `code/simulation/replay.ts`,
`code/executive/sidecar/interchange.ts` and
`tests/private-interchange.mjs`. The kit's guide: "Use offline MCP
interchange for pairing. The sidecar supports any host and a browser
fallback." The guide also says: "No package install, shared build,
desktop automation, live cloud or Builder calls." And: "UI behaviour,
persistence, privacy and generalisation need their own evidence."

**Observed** (step 7). The session's copy is
`parallel/work/platform/build_tenants/main`.

1. The copy has no built page and no packages of its own. The sidecar
   reads its page from `dist/sidecar.html`. Started in the copy, it
   exits with "Cannot verify the selected review, evidence or kit."
2. The named test, `tests/private-interchange.mjs`, fails 17 of 17 in
   the copy.
3. `npm run build` in the copy fails. The build opens a font file under
   a `node_modules` folder beside it, and the copy has none. The guide
   forbids a package install and a shared build.
4. Of the two named code sources, `replay.ts` loads from Node.
   `interchange.ts` does not. It is browser code and stops with
   "document is not defined".
5. The shared example gives this session three inputs, `plan`, `trace`
   and `nextVisit`, and one answer, `reopened`. `check.mjs` line 39
   defines the answer as the next visit with two fixed values added:
   `{...nextVisit,playing:false,sharing:false}`. The example has no
   history that could have changed, no share, no second person and no
   Follow.
6. The fourth probe sentence is not true of the base (F3).

**Consequence.** The session can read its base and cannot run it.
Whatever it shows for persistence and privacy has to be built from
nothing in the copy, against sentences that its shared example cannot
exercise. The kit's check passes a one-line adapter (B-007-F4), and that
pass says nothing about the three capabilities in the row.

**Containment.** Two parts of the base do load from Node in the copy:
the service's in-memory exchange (`code/executive/sidecar/server.mjs`,
function `exchange`) and the page's rules (`protocol.ts`). My 20 refusal
checks used the first with no page. Neither is among the four named
sources. The first probe sentence has a function to call, `restore` in
`replay.ts`. No session has started: the tool's board shows six rows
`prepared`.

**Closes when** the platform session can run, inside the copy it is
given and within the guide's rules, the checks that its probe sentences
call for, and the shared example holds a case that those sentences
decide.

**Confidence** high, from the run.

### B-008-F5 · Severity 4 · Three refusals name a cause that is not the one that happened

**Result** falsified.

**Claim.** The two messages themselves. From the sidecar's entry:
"Cannot verify the selected review, evidence or kit." From the service
to the conversation side: "No current share for this request. Ask the
modeller to reconnect or share again." Each states a cause.

**Observed.**

1. A second sidecar started on a port already in use exits with code 1
   and the first message (step 6). Nothing names the port.
   `code/executive/mcp/server.mjs` line 33 catches every error and
   prints that one message. The guide says: "Start only one process on
   that port."
2. Every refusal to the conversation side is the second message
   (`sidecar/server.mjs` line 12). It came twice while the share was
   live (step 5). Two reads arrived together and the second got it. A
   `show` after the person had used Follow got it, while the page read
   "Evidence viewed". A read straight after each of these returned.

**Consequence.** A person who starts two conversations on the dedicated
port is told about verification and not about the port. A host that
sends tool calls together, or a model that offers to show what the
person has already opened, is told to ask the modeller to reconnect or
share again. The modeller is asked to repeat a share that was never
lost, and each new share allows another read and another guided view.

**Containment.** No state is lost and nothing is disclosed. One sentence
for every refusal tells the conversation side nothing about the canvas.
That may be intended. No page says so.

**Closes when** each of the three refusals names what happened (a port
in use, a request already in flight, a guided view already used), or a
page records why one sentence is kept for all of them.

**Confidence** high, from the run.

## Observations, not graded

- **Lane state.** T-024 and T-025 are in `backlog/` with status
  `backlog`. T-024 asks for "A single independent review of this
  checkpoint" and records "No Reviewer was launched." This is the first
  independent look at either ticket. Like the writer's own checks, it
  used scripted clients.
- **WebKit.** Both tickets report runs in WebKit. T-024 notes: "A WebKit
  launch needed a temporary browser installation." This machine's
  Playwright folder holds no WebKit build now, so that half of the
  results cannot be repeated here without a download.
- **Old page servers.** Four Node processes started on 22 Dec still
  listen on 127.0.0.1, ports 4184 to 4187 (process IDs 27877, 29063,
  26796 and 40994). They are preview and page servers, not sidecars. I
  left them running.
- **Starting application.** The correction in step 1 changed the
  project's `active` field from `self-evolution` to `one-project`. A
  reader of the new file starts in a different application. I did not
  assess that against REQ-BUILD-003.
- **Supplied configurations.** Of the six local configurations under
  `dist/multiverse-lab/`, three pass `--port 4190`, two pin the example
  file and one passes `--sidecar` alone. The current player package,
  `player/`, has none.

## Checked with no finding

- **Refusals by the service.** 20 of 20 refused: a wrong key; one link
  used twice; a second link while a canvas is connected; a wrong token;
  a read with nothing shared; a second read while one waits; show before
  any citation; an evidence number out of range; a second citation on
  one share; show with a wrong receipt; a replayed sequence number; show
  and read after withdrawal; an earlier share's identifier and receipt
  after a new share; a read with no acknowledgement, refused after
  4,000 ms; the session after that; a session after 30 seconds of
  silence; a link older than 120 seconds; a session after disconnect. A
  read returned only after the acknowledgement that matched its request
  and its share.
- **The listener of a real process.** 11 of 11 as designed. The page
  with the right Host: 200. Another Host name, any other path, another
  Origin, no Origin, a form content type and a preflight: 403. A wrong
  key, an unknown field, a session message with no token and a body over
  128 KiB: 409.
- **Tools.** A client without the panel extension is offered four:
  open, selection, cite, show.
- **Page code.** Under `code/` I found no `innerHTML`,
  `dangerouslySetInnerHTML`, `eval`, `new Function`, `window.open` or
  assignment to `location`. Browser storage is `localStorage` only, in
  four files.
- **What the page sends.** During the three tool calls of F3 the page
  sent acknowledgements only. The person's selection did not change.
- **The candidate's own checks, in my copy.** 20 of 20 in the five
  headless files `sidecar`, `sidecar-memory`, `private-bookmarks`,
  `trace-views` and `project-views`. 58 of 58 under Chromium in the five
  browser files `executive-sidecar`, `sidecar-recovery`,
  `private-interchange`, `workspace-interchange` and
  `projects-starters`. The whole test script passed in B-007.

## Not performed

- Any run with a live host and a model, and any trial by a person who
  was not coached. Every client was scripted.
- WebKit, for the reason above.
- A canvas tab that is hidden or covered while the person is in the
  conversation window. Browsers slow the timers of such a tab. The
  service drops a session after 4 seconds without an acknowledgement and
  after 30 seconds without a message. A browser without a window does
  not reproduce a hidden tab, and I opened no window on Jim's screen.
- The embedded panel, beyond the candidate's own tests.
- Hostile record text against a real model.
- The `--expect-project` pin.
- Folder recall by a real file picker, and two operating-system
  accounts.
- The frozen packages `t024-*`, `t025-*` and `player` under
  `dist/multiverse-lab/`. I tested a build of the working tree.
- B-005-F1, which T-025 leaves with its owner, and named views in a
  model investigation beyond the candidate's tests.

## Reproduction

One script, steps 0 to 7. Save it as `repro.sh` and run it from the
repository root:

    /bin/bash repro.sh

It copies the Product, copy on write, into a new folder under the
temporary directory, builds it there and writes nowhere else. It needs
the main tenant's installed packages and Playwright's Chromium, and
takes about 25 seconds. It ran to the end with exit code 0 at 18:58
Adelaide time on 25 Dec with Node v24.7.0. The step numbers are the ones
the findings cite. The addresses and the project's ID in step 4 differ
from run to run.

The 32 refusal checks under Checked with no finding came from a second
script of 88 lines. It is not in this ticket. I can append it on
request.

```sh
#!/bin/bash
# B-008 reproduction. Run with /bin/bash from the repository root. It copies the Product
# into a new folder under the temporary directory, builds it there and writes nowhere else.
# It needs the main tenant's installed packages and Playwright's Chromium. About 25 seconds.
set -u
export DEVELOPER_DIR=/Library/Developer/CommandLineTools
ROOT="$PWD"
W="$(mktemp -d "${TMPDIR:-/tmp}/b008.XXXXXX")"
cp -Rc "$ROOT/app_builder" "$W/" 2>/dev/null || cp -R "$ROOT/app_builder" "$W/"
T="$W/app_builder/build_tenants/main"
cd "$T" || exit 1
npm run build >"$W/build.log" 2>&1 || { echo "build failed, see $W/build.log"; exit 1; }
mkdir zz
export QA_TMP="$W"
EX="$W/app_builder/examples/self-evolution/challenge-project.json"
q(){ node "$@" 2>&1 | grep -v -E 'ExperimentalWarning|trace-warnings'; }

cat > zz/h.mjs <<'EOF'
// A real stdio MCP client, the real sidecar process and a real Chromium profile.
import {mkdtemp} from 'node:fs/promises'
import {resolve} from 'node:path'
import {createServer} from 'node:net'
import {once} from 'node:events'
import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js'
import {chromium} from 'playwright'
export const cmd=resolve('code/executive/mcp/server.mjs')
export const example=resolve('../../examples/self-evolution/challenge-project.json')
export async function freePort(){
  const s=createServer().listen(0,'127.0.0.1')
  await once(s,'listening')
  const port=s.address().port
  await new Promise(ok=>s.close(ok))
  return port
}
export async function host(args=[]){
  const client=new Client({name:'qa-probe',version:'1'})
  await client.connect(new StdioClientTransport({command:process.execPath,args:[cmd,'--sidecar',...args],env:{},stderr:'pipe'}))
  const call=async(name,a={})=>{
    const r=await client.callTool({name:'multiverse_sidecar_'+name,arguments:a})
    return {ok:!r.isError,data:r.structuredContent,text:r.content?.[0]?.text}
  }
  return {call,close:()=>client.close()}
}
export const scratch=name=>mkdtemp(resolve(process.env.QA_TMP,'profile-'+name+'-'))
export async function browser(dir){
  const context=await chromium.launchPersistentContext(dir,{headless:true,reducedMotion:'reduce',viewport:{width:1280,height:820}})
  const p=context.pages()[0]??await context.newPage()
  p.setDefaultTimeout(6000)
  return {context,p}
}
export const button=(p,name)=>p.getByRole('button',{name,exact:true})
export const press=(p,name)=>button(p,name).press('Enter')
export const dialog=p=>p.getByRole('dialog',{name:'Trace evidence'})
export const visit=(d,title)=>press(d.locator('.trace-list'),title)
export const say=(k,v)=>console.log('  '+String(k).padEnd(44),typeof v==='string'?v:JSON.stringify(v))
export const names=async scope=>(await scope.getByRole('button').allInnerTexts()).map(s=>s.trim()).filter(Boolean)
export const flat=async scope=>(await scope.innerText()).replace(/\s+/g,' ')
EOF

cat > zz/files.ts <<'EOF'
// What a remembered place, a bookmark list and a shared view file do when the project file changes.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {verifyWorkspace} from '../code/executive/project.ts'
import {begin,choices,update} from '../code/executive/trace/trace.ts'
import {encode,decode} from '../code/executive/sidecar/memory.ts'
import {addBookmark,readBookmarks} from '../code/executive/sidecar/bookmarks.ts'
import {previewTrace,readTraceView} from '../code/executive/sidecar/traceViews.ts'
import {say} from './h.mjs'
const [f1,f2]=process.argv.slice(2)
const open=async(bytes:Uint8Array)=>({workspace:await verifyWorkspace(JSON.parse(Buffer.from(bytes).toString('utf8'))),
  sha:createHash('sha256').update(bytes).digest('hex')})
const b1=readFileSync(f1)
const v1=await open(b1),v2=await open(readFileSync(f2))
const v1s=await open(Buffer.from(JSON.stringify(JSON.parse(b1.toString('utf8')),null,2)))
const oil=(p:typeof v1)=>{const h=p.workspace.applications.find(h=>h.reviews[0].brief.id==='delivery-review')!
  return {h,review:h.reviews.find(r=>r.id===h.current)!}}
const tried=(f:()=>unknown)=>{try{f();return 'accepted'}catch(e){return 'refused · '+(e as Error).message}}
const a=oil(v1),b=oil(v2)
say('project id · version 1, version 2',[v1.workspace.id,v2.workspace.id])
say('file SHA-256 · version 1, version 2',[v1.sha.slice(0,12),v2.sha.slice(0,12)])
say('applications whose current review changed',v1.workspace.applications.filter((h,i)=>h.current!==v2.workspace.applications[i].current).map(h=>h.reviews[0].brief.id))
say('Oil and power review · same id, same content',[a.review.id===b.review.id,JSON.stringify(a.review)===JSON.stringify(b.review)])
const start=begin(a.review,a.h.step)
const trace=update(start,{type:'visit',key:choices(start).find(c=>c.ref.item==='credit')!.key})
const visit={trace,display:{panel:'trail' as const,reading:true,scroll:68,focus:'canvas',expanded:false}}
const place=encode(v1,visit),list=addBookmark(v1,null,'Credit route',visit).value,view=JSON.stringify(previewTrace(v1,trace,'Credit'))
say('place · version 1',tried(()=>decode(v1,place)))
say('place · version 2',tried(()=>decode(v2,place)))
say('place · version 1 with other spacing',tried(()=>decode(v1s,place)))
say('bookmark names · version 1',readBookmarks(v1,list))
say('bookmark names · version 2',tried(()=>readBookmarks(v2,list)))
say('view file · version 1',tried(()=>readTraceView(v1,a.review,view)))
say('view file · version 2',tried(()=>readTraceView(v2,b.review,view)))
say('view file · version 1 with other spacing',tried(()=>readTraceView(v1s,oil(v1s).review,view)))
EOF

cat > zz/ui.mjs <<'EOF'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {browser,button,cmd,dialog,example,flat,freePort,host,names,press,say,scratch,visit} from './h.mjs'
const [scenario,arg]=process.argv.slice(2)
const keys=p=>p.evaluate(()=>Object.keys(localStorage).sort())
const evidence=p=>p.getByRole('dialog',{name:'Cited evidence'})

if(scenario==='save'){
  // The launch line the guide gives first (no --port), one browser profile, two conversations.
  const profile=await scratch('save')
  async function conversation(label,args,work){
    const h=await host(args)
    const origin=new URL((await h.call('open')).data.url).origin
    const {context,p}=await browser(profile)
    try{
      await p.goto(origin)
      await p.getByRole('heading',{name:'Projects',exact:true}).waitFor()
      say(label+' · address',origin)
      say(label+' · saved projects listed',(await p.locator('.pv-saved-list').count())?await flat(p.locator('.pv-saved-list')):'none')
      if(work){
        await p.getByLabel('Project name').fill('Credit dispute notes')
        await press(p,'Create project')
        await press(p,'Save')
        await p.locator('.pv-saved').waitFor()
        say(label+' · the page says',await p.evaluate(()=>[...document.querySelectorAll('.sc-lifetime,[role=status],[role=alert]')].map(e=>e.textContent.trim()).filter(Boolean)))
        await press(p,'Files')
        say(label+' · Files dialog says',(await p.getByRole('dialog').innerText()).split('\n').filter(l=>/Save keeps/.test(l)).join(' '))
      }
      say(label+' · stored keys',await keys(p))
      return origin
    }finally{await context.close();await h.close()}
  }
  const first=await conversation('first conversation',[],true)
  await conversation('second conversation',[],false)
  await conversation('first port again',['--port',new URL(first).port],false)
}

if(scenario==='files'){
  // One person, one profile, one dedicated port. Version 1 of the project, then its next version.
  const port=await freePort(),h=await host(['--port',String(port)])
  const {context,p}=await browser(await scratch('files'))
  const d=dialog(p),place=p.locator('section.sc-place'),lib=p.getByRole('dialog',{name:'My bookmarks'})
  const routes=lib.locator('section[aria-label="Private routes"]')
  try{
    await p.goto('http://127.0.0.1:'+port)
    await p.getByLabel('Project file').setInputFiles(example)
    await p.getByLabel('Application').selectOption('delivery-review')
    await press(p,'Trace')
    await visit(d,'Agree a credit')
    await press(d,'Save place')
    await press(d,'Remember here')
    await d.getByText('Place saved in this browser profile.',{exact:true}).waitFor()
    await d.getByLabel('Bookmark name').fill('Credit route')
    await press(d,'Add bookmark')
    await d.getByText('Bookmark saved in this browser profile.',{exact:true}).waitFor()
    await press(d,'Close trace')
    say('version 1 · place bar',await flat(place))
    await p.reload()
    await p.getByLabel('Project file').setInputFiles(arg)
    await button(p,'Trace').waitFor()
    await p.getByLabel('Application').selectOption('delivery-review')
    await place.waitFor()
    say('version 2 · place bar',await flat(place))
    say('version 2 · place bar buttons',await names(place))
    await press(p,'Bookmarks')
    say('version 2 · bookmarks dialog',await flat(routes))
    say('version 2 · bookmarks dialog buttons',await names(routes))
    await press(lib,'Close bookmarks')
    await press(p,'Trace')
    await visit(d,'Agree a credit')
    await press(d,'Save place')
    say('version 2 · Save place, bookmark part',await flat(d.locator('section[aria-label="New private bookmark"]')))
    say('version 2 · Remember here, Add bookmark offered',[await button(d,'Remember here').count()+await button(d,'Replace my place').count(),await button(d,'Add bookmark').count()])
    await press(d,'Close trace')
    await press(p,'Forget place')
    say('forget · what the confirmation names',await flat(place))
    await press(p,'Confirm forget')
    await p.getByText('Place forgotten.',{exact:true}).waitFor()
    await press(p,'Trace')
    await visit(d,'Agree a credit')
    await press(d,'Save place')
    await press(d,'Remember here')
    await d.getByText('Place saved in this browser profile.',{exact:true}).waitFor()
    say('after forgetting · Remember here','saved')
    say('after forgetting · Add bookmark offered',await button(d,'Add bookmark').count())
    say('after forgetting · stored keys',await keys(p))
  }finally{await context.close();await h.close()}
}

if(scenario==='show'){
  // After one share, what the conversation side can do while nobody touches the canvas.
  const h=await host([])
  const {context,p}=await browser(await scratch('show'))
  const d=dialog(p),wire=[]
  p.on('request',r=>{if(r.method()==='POST')wire.push(r.postDataJSON())})
  const focus=()=>p.evaluate(()=>{const e=document.activeElement
    return (e.closest('dialog')?.getAttribute('aria-label')??'page')+' › '+(e.getAttribute('aria-label')??e.tagName.toLowerCase())})
  try{
    await p.goto((await h.call('open')).data.url)
    await p.getByLabel('Project file').setInputFiles(example)
    await press(p,'Trace')
    for(const title of ['One record, two origins','Follow the layers','Ledger proposal'])await visit(d,title)
    await press(d,'Share selection')
    await d.getByText('Selection shared',{exact:true}).waitFor()
    await press(d,'Back')
    await press(d,'Save place')
    const name=d.getByLabel('Bookmark name')
    await name.click()
    await p.keyboard.type('Ledger thr')
    say('before · selected, focus, evidence views',[await d.locator('.trace-selected h2').innerText(),await focus(),await evidence(p).count()])
    const sent=wire.length
    const a=await h.call('selection'),c=await h.call('cite',{id:a.data.id,index:0})
    const s=await h.call('show',{id:a.data.id,receipt:c.data.receipt})
    say('tools · selection, cite, show',[a.ok,c.ok,s.ok].map(ok=>ok?'accepted':'refused'))
    await evidence(p).waitFor()
    say('after · selected, focus, evidence views',[await d.locator('.trace-selected h2').innerText(),await focus(),await evidence(p).count()])
    await p.keyboard.type('ough')
    say('bookmark name field holds',await name.inputValue())
    say('messages the page sent meanwhile',wire.slice(sent).map(m=>m.type).filter(t=>t!=='poll'))
    await p.keyboard.press('Escape')
    say('after Escape · focus, evidence views',[await focus(),await evidence(p).count()])
    // A fresh share, so that the one guided view is unused again.
    await press(d,'Withdraw')
    await press(d,'Close trace')
    await press(p,'Trace')
    await visit(d,'One record, two origins')
    await press(d,'Share selection')
    await d.getByText('Selection shared',{exact:true}).waitFor()
    const [x,y]=await Promise.all([h.call('selection'),h.call('selection')])
    say('two reads sent together',[x.ok?'returned':x.text,y.ok?'returned':y.text])
    await p.waitForTimeout(300)
    const b=await h.call('selection'),e=await h.call('cite',{id:b.data.id,index:0})
    await button(d,'Follow').waitFor()
    await press(d,'Follow')
    await evidence(p).waitFor()
    await p.keyboard.press('Escape')
    const t=await h.call('show',{id:b.data.id,receipt:e.data.receipt})
    say('show after the person used Follow',t.ok?'accepted':t.text)
    say('page label at that moment',(await flat(p.locator('.sc-label').first())).slice(0,60))
    say('read straight after',(await h.call('selection')).ok?'returned':'refused')
  }finally{await context.close();await h.close()}
}

if(scenario==='port'){
  const port=await freePort(),first=await host(['--port',String(port)])
  const second=spawn(process.execPath,[cmd,'--sidecar','--port',String(port)],{stdio:['pipe','pipe','pipe'],env:{}})
  let err='';second.stderr.on('data',d=>err+=d)
  const [code]=await once(second,'exit')
  say('second process on a taken port · exit code',code)
  say('second process · message',err.trim())
  await first.close()
}
EOF

echo "0 · is the working tree still the commit this report tested"
P="app_builder/build_tenants/main"
( cd "$ROOT" && GIT_OPTIONAL_LOCKS=0 git diff --quiet d70c51047 -- $P/code $P/tests $P/design $P/parallel app_builder/examples \
  && echo "  same as d70c51047 on the tested paths" || echo "  DIFFERS from d70c51047 on the tested paths" )
echo "1 · make the next version of the example project with the product's own correction command"
node -e '
const fs=require("fs"),p=JSON.parse(fs.readFileSync(process.argv[1],"utf8"))
const h=p.applications.find(h=>h.reviews[0].brief.id==="one-project"),r=h.reviews.find(r=>r.id===h.current)
fs.writeFileSync(process.argv[2]+"/reply.json",JSON.stringify({expected:r.id,step:null,feedback:"Say who keeps the project file.",
  action:r.brief.proposal+" Say who keeps the project file.",revision:"2"}))
fs.writeFileSync(process.argv[2]+"/target.txt",r.id)' "$EX" "$W"
node code/executive/proxy.mjs correct --project "$EX" --expect-project "$(shasum -a 256 "$EX" | cut -c1-64)" --app one-project \
  --expect "$(cat "$W/target.txt")" --correction "$W/reply.json" --out "$W/v2" >"$W/correct.log" 2>&1; echo "  correction exit $?"
echo "2 · a place, a bookmark list and a view file made on version 1, opened with version 2"
q zz/files.ts "$EX" "$W/v2/project.json"
echo "3 · the same in the browser"
q zz/ui.mjs files "$W/v2/project.json"
echo "4 · Save on the launch line without --port"
q zz/ui.mjs save
echo "5 · the conversation side after one share"
q zz/ui.mjs show
echo "6 · the dedicated port started twice"
q zz/ui.mjs port
echo "7 · the platform session's prepared copy"
C="$T/parallel/work/platform/build_tenants/main"
if cd "$C" 2>/dev/null; then
  echo "  build output and packages in the copy: $(ls -d dist node_modules 2>/dev/null | tr '\n' ' ')(none listed means none)"
  for f in code/simulation/replay.ts code/executive/sidecar/interchange.ts; do
    printf '  %-44s ' "load $f"
    node -e "import('./$f').then(()=>console.log('loads'),e=>console.log('fails · '+e.constructor.name+': '+String(e.message).split('\n')[0]))" 2>&1 | grep -v -E 'ExperimentalWarning|trace-warnings'
  done
  printf '  %-44s ' "start the sidecar in the copy"
  node code/executive/mcp/server.mjs --sidecar </dev/null 2>&1 | grep -m1 -o 'Cannot verify[^.]*\.' || echo started
  printf '  %-44s ' "tests/private-interchange.mjs"
  node --test --test-reporter=tap tests/private-interchange.mjs 2>&1 | grep -E '^# (tests|pass|fail) ' | tr '\n' ' '; echo
  printf '  %-44s ' "npm run build in the copy"
  npm run build 2>&1 | grep -m1 -E 'ENOENT|Built' | cut -c1-150
else echo "  no prepared copy at $C"; fi
echo "done · everything is under $W"
```

## Addition 1 · 2026-12-26T04:39:04+10:30

**The canvas out of sight: no new finding.** In Chrome the share holds
while the canvas cannot be seen. 102 requests of 102 were answered, the
slowest in 1,077 ms against the limit of 4 seconds, and the page was out
of sight for 16 minutes. Safari is the default browser on this machine
and is not tested. The engine's source gives a reason to expect a
different result there.

This addition performs the entry under Not performed that begins "A
canvas tab that is hidden or covered" and corrects that entry's last
sentence. It changes no finding and no severity. Everything above this
heading is the report as filed, SHA-256 `ece69064d22f8ace…`, except the
`updated_at` field. The subject is unchanged: HEAD `5986b3ff5` holds the
same files under `build_tenants` as `d70c51047`, and my built copy
matches HEAD in all 331 tracked files under `code`, `tests`, `design`,
`parallel` and `package.json`. This file is still uncommitted.

**Why the case matters.** The page learns of a request by asking the
service for news on a timer: every 250 ms while a share is live and
every second otherwise (`code/executive/sidecar/connection.ts`,
line 57). For each read, citation and guided request the service waits
4 seconds for the page's acknowledgement and otherwise drops the whole
session. It also ends a session that has sent nothing for 30 seconds
(`protocol.ts`, line 6; `server.mjs`, lines 38 to 47 and 74). A browser
slows the timers of a page that nobody can see. The person who is typing
in the conversation window has the canvas out of sight, so this is the
ordinary state of the product at the moment a request arrives. T-024,
`design/MCP.md` and the guide do not ask the person to keep the canvas
in view. The guide says: "Ask “Explain this.” Keep exploring."

**Method.** The real service, with a real stdio client as the
conversation side. Google Chrome 159.0.8154.113 with a window, started
plainly: an empty scratch profile and none of the switches a test
library adds. The machine was on mains power. A scripted setup paired
the page, opened the example project and shared the selection "Ledger
proposal", then disconnected, so nothing was attached to the page while
it was measured. The page kept its own record of when it was visible and
of every request it sent. I wrote the expectations from the source
before the first run. Two runs on 26 Dec, Adelaide time: 996 seconds
from 04:09 with reads at set times, and 136 seconds from 04:19 with 60
reads at irregular moments and 10 sent one straight after another.

**What put the page out of sight.** This desktop runs Stage Manager,
which keeps the windows of the program in use in view and shrinks the
others into a strip at the side. The test window went to the strip
0.4 seconds after the page's record began, and the page reported itself
hidden from then on: for 981 of the 984 seconds before the control in
the first run and for 121 of 124 in the second. The first run also put
another tab in front, then another program's window over the place, then
minimised the window. The page was hidden already each time, so the run
does not tell those three apart. At 04:21:21 both pages reported
themselves visible for about three seconds. No script of mine acts at
that moment, and I did not establish the cause.

**Result.**

| | Out of sight | In view |
|---|---|---|
| The page asks for news every | 1,000 ms (median; longest gap 1,195 ms of 1,096) | 253 ms (median of 18 gaps) |
| Requests from the conversation side | 102: 98 reads, 2 citations, 2 guided requests | 11 reads |
| Answered | 102 | 11 |
| Time to answer | 7 to 1,077 ms, median 555 ms | 245 to 257 ms for nine sent one straight after another |

- The citation and the guided request of the first run came about
  14 minutes 50 seconds after the page went out of sight, and took
  1,058 and 977 ms. A read 400 seconds into each of two phases was
  answered in 213 and 845 ms.
- All 1,122 of the page's own requests for news before the controls were
  answered.
- A request waits for the page's next question, so the slowest answers
  are as long as the gaps. That leaves about 2.8 seconds of the 4.
- Chrome documents a stronger slowing, once a minute, for a page that
  has been out of sight for five minutes and sets its timers from inside
  a timer's own callback. This page sets its next timer after an awaited
  request. In 16 minutes no gap passed 1.2 seconds.

**What the person returns to.** After the guided request the page, still
out of sight, had the view "Cited evidence" open with the keyboard focus
on its button. This is B-008-F3 seen once more: the person comes back to
a view that opened while they could not see it.

**Control.** A tab frozen by the browser's developer command cannot
acknowledge. The read was refused after 4,002 ms with "No current share
for this request. Ask the modeller to reconnect or share again." The
page then showed "Connection lost" and "Ask for a fresh link to
connect.", and the next read was refused in 1 ms. So the measurement
does report a lost acknowledgement when there is one.

**Correction to this report.** Not performed says: "A browser without a
window does not reproduce a hidden tab". That reason is wrong. A browser
started plainly reports a background tab as hidden with no window at all
and slows its timers to one a second. The script below shows it. On
25 Dec my probe started the browser through Playwright's launcher, and
there the page never reported itself hidden.

**Observation, not graded · no check covers this state.** 33 files under
`tests/` start a browser, in 56 places (53 Chromium, 3 WebKit), all
through Playwright's launcher with its default switches. Playwright
1.58.2 starts Chromium with `--disable-background-timer-throttling`,
`--disable-backgrounding-occluded-windows` and
`--disable-renderer-backgrounding`
(`playwright-core/lib/server/chromium/chromiumSwitches.js`, lines 57, 58
and 77), which turn this slowing off. No file under `tests/` mentions
the page's visibility state, minimising or the frozen state. So no check
in the suite would fail if the page stopped answering while out of
sight, in any browser. Today's result rests on where the page sets its
next timer and on the two limits of 4 and 30 seconds.

**Not covered.**

- **Safari.** It is the default browser on this machine (27.2), and the
  product hands the person a link, so the canvas opens there unless the
  person chooses another browser. I cannot drive Safari. Playwright's
  WebKit build is not on this machine and is not Safari. WebKit's source
  has a mode in which the timer interval of a hidden page grows with the
  time it has been hidden, to a ceiling of 20 seconds or more
  (`Page::updateDOMTimerAlignmentInterval` in
  `Source/WebCore/page/Page.cpp`;
  `WebProcessPool::updateHiddenPageThrottlingAutoIncreaseLimit` in
  `Source/WebKit/UIProcess/WebProcessPool.cpp`). I did not establish
  whether Safari turns that mode on. If it does, the page's gap passes
  4 seconds soon after the canvas leaves view. The next request is then
  refused, the session is dropped and the person must ask for a new
  link. This is a reading of source, not an observation. One run with
  the canvas in a Safari tab, out of sight for ten minutes, settles it.
- Firefox. Edge with sleeping tabs. Chrome on battery with Energy Saver.
  A tab that Chrome's Memory Saver has discarded. The Mac asleep.
- The embedded panel.
- A window in view for longer than three seconds. The in-view column
  comes from those three seconds. The windowless script below gives 253
  to 254 ms.

**Reproduction.** Without a window, 45 seconds. Save the script as
`zz/hidden-min.mjs` under `build_tenants/main` of a built scratch copy
of the Product, such as the copy that `repro.sh` above leaves, and run
it there:

    node zz/hidden-min.mjs

It starts Playwright's Chromium plainly, uses Playwright only to pair
and share, and measures over the browser's developer port. With
`CHROMIUM_PATH` set to the program of another Chromium browser it tests
that one. Both ways ran to the end with exit code 0 on 26 Dec: at 04:35
with Playwright's Chromium 145 in my copy, and at 04:36 with Chrome 159
in a copy that `repro.sh` left. The second printed:

    browser Chrome/159.0.8154.113
    canvas tab in front          page reports visible  · its requests   254 ms apart (median) · 12 reads took 53 to 243 ms
    another tab in front         page reports hidden   · its requests  1000 ms apart (median) · 12 reads took 197 to 979 ms
    canvas tab in front again    page reports visible  · its requests   254 ms apart (median) · 12 reads took 19 to 251 ms
    frozen tab (control)         refused after 4002 ms · No current share for this request. Ask the modeller to reconnect or share again.

The harness of the two runs with a window (328 lines) and the
pages' records are in my scratch folder, not in this ticket. I can
append them on request.

The script:

```js
// B-008 Addition 1. The canvas tab out of sight, measured without a window.
// Save as zz/hidden-min.mjs under build_tenants/main of a built scratch copy. Run there: node zz/hidden-min.mjs
// The browser is started plainly. Playwright's own launcher passes switches that turn background throttling off,
// and a page keeps reporting "visible" while Playwright is attached, so Playwright only pairs and shares here.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp} from 'node:fs/promises'
import {createServer} from 'node:net'
import {tmpdir} from 'node:os'
import {resolve} from 'node:path'
import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js'
import {chromium} from 'playwright'

const sleep=ms=>new Promise(ok=>setTimeout(ok,ms))
const probe=createServer().listen(0,'127.0.0.1')
await once(probe,'listening')
const port=probe.address().port
await new Promise(ok=>probe.close(ok))

// The conversation side: a real stdio client of the real service.
const client=new Client({name:'qa-probe',version:'1'})
await client.connect(new StdioClientTransport({command:process.execPath,
  args:[resolve('code/executive/mcp/server.mjs'),'--sidecar'],env:{},stderr:'pipe'}))
async function call(name,args={}){
  const t=performance.now()
  const r=await client.callTool({name:'multiverse_sidecar_'+name,arguments:args})
  return {ok:!r.isError,ms:Math.round(performance.now()-t),data:r.structuredContent,text:r.content?.[0]?.text}
}

const browser=spawn(process.env.CHROMIUM_PATH??chromium.executablePath(),['--headless=new','--no-first-run','--use-mock-keychain',
  '--user-data-dir='+await mkdtemp(resolve(tmpdir(),'mv-hidden-')),'--remote-debugging-port='+port,'about:blank'],{stdio:'ignore'})
let version
for(let i=0;!version&&i<80;i++)version=await fetch('http://127.0.0.1:'+port+'/json/version').then(r=>r.json(),()=>sleep(250))
// A few developer-protocol commands on a fresh socket, which is closed again. Nothing stays attached to the page.
async function cdp(steps){
  const ws=new WebSocket(version.webSocketDebuggerUrl)
  await once(ws,'open')
  let n=0
  const waiting=new Map()
  ws.addEventListener('message',e=>{const m=JSON.parse(e.data);waiting.get(m.id)?.(m)})
  const send=(method,params={},sessionId)=>new Promise((ok,fail)=>{
    const id=++n
    waiting.set(id,m=>m.error?fail(Error(m.error.message)):ok(m.result))
    ws.send(JSON.stringify({id,method,params,sessionId}))
  })
  try{return await steps(send)}finally{ws.close()}
}
const evaluate=(targetId,expression)=>cdp(async send=>{
  const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true})
  const r=await send('Runtime.evaluate',{expression,returnByValue:true},sessionId)
  await send('Target.detachFromTarget',{sessionId})
  return r.result.value
})

// Pair and share as a person would, then let go of the page.
const b=await chromium.connectOverCDP('http://127.0.0.1:'+port)
const p=b.contexts()[0].pages()[0]
const {url}=(await call('open')).data
await p.goto(url)
await p.evaluate(()=>{
  window.__polls=[]
  const f=window.fetch
  window.fetch=function(u,i){
    if(String(i?.body).includes('"poll"'))window.__polls.push(Date.now())
    return f.apply(this,arguments)
  }
})
await p.getByLabel('Project file').setInputFiles(resolve('../../examples/self-evolution/challenge-project.json'))
const d=p.getByRole('dialog',{name:'Trace evidence'})
await p.getByRole('button',{name:'Trace',exact:true}).press('Enter')
await d.locator('.trace-list').getByRole('button',{name:'One record, two origins',exact:true}).press('Enter')
await d.getByRole('button',{name:'Share selection',exact:true}).press('Enter')
await d.getByText('Selection shared',{exact:true}).waitFor()
await b.close()

const {targetInfos}=await cdp(send=>send('Target.getTargets'))
const canvas=targetInfos.find(t=>t.url.startsWith(new URL(url).origin)).targetId
const polls=async()=>JSON.parse(await evaluate(canvas,'JSON.stringify(window.__polls.splice(0))'))
async function sample(label){
  await sleep(1500)
  await polls()
  const took=[]
  for(let i=0;i<12;i++){
    await sleep(200+Math.random()*900)
    const r=await call('selection')
    took.push(r.ok?r.ms:Infinity)
  }
  const t=await polls(),gaps=t.slice(1).map((x,i)=>x-t[i]).sort((x,y)=>x-y)
  console.log(label.padEnd(28),'page reports',(await evaluate(canvas,'document.visibilityState')).padEnd(8),
    '· its requests',String(gaps[gaps.length>>1]).padStart(5),'ms apart (median)',
    '· 12 reads took',Math.min(...took),'to',Math.max(...took),'ms')
}
console.log('browser',version.Browser)
await sample('canvas tab in front')
const {targetId}=await cdp(send=>send('Target.createTarget',{url:'about:blank'}))
await sample('another tab in front')
await cdp(send=>send('Target.closeTarget',{targetId}))
await sample('canvas tab in front again')
// Control. A tab the browser has frozen cannot answer.
await cdp(async send=>{
  const {sessionId}=await send('Target.attachToTarget',{targetId:canvas,flatten:true})
  await send('Page.setWebLifecycleState',{state:'frozen'},sessionId)
  const r=await call('selection')
  console.log('frozen tab (control)'.padEnd(28),r.ok?'returned':'refused after '+r.ms+' ms · '+r.text)
})
await cdp(send=>send('Browser.close')).catch(()=>{})
await client.close()
if(browser.exitCode===null)browser.kill()
```

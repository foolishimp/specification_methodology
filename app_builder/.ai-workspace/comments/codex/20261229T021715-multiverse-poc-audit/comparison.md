# Can two people inspect the same run independently?

| Question | Strongest reported witness | What limits the claim |
|---|---|---|
| One common run? | Project Play recorded one simulation and 20 reads across four roles in one comparator [C22-02](audit.md#C22-02) | Play alternatives use other runs [C20-06](audit.md#C20-06). Starting work on read multiplied calls in a faulty variant [D05-03](audit.md#D05-03) |
| Independent readers? | Harbour history matched with zero, one and three readers [D05-03](audit.md#D05-03). The browser test passed its crossed-reply check [D05-07](audit.md#D05-07) | One local grant. Profile transfer needed a fresh process elsewhere [B19-03](audit.md#B19-03) |
| A private heads-up display (HUD) each? | One layout and two pins survived reload [E03-21](audit.md#E03-21). Scripted profile restarts resumed different paths [B17-01](audit.md#B17-01) | Capture lost role and time [D08-19](audit.md#D08-19). Two-user isolation remains proposed [E04-43](audit.md#E04-43) |
| Which history can we recover? | Scheduled answers replayed at seven positions [D05-06](audit.md#D05-06). Workspace recall added a new entry [E04-27](audit.md#E04-27) | Pans evicted layouts before repair [E04-31](audit.md#E04-31) [E04-32](audit.md#E04-32). An early effect journal accepted a receipt from another invocation [F05-07](audit.md#F05-07) [F05-08](audit.md#F05-08) |
| Multiple instances in view? | Harbour ran two named instances [D01-02](audit.md#D01-02). A single-user study displayed four panes on fixed data [E04-21](audit.md#E04-21) | An overview missed a case copy [D09-26](audit.md#D09-26). The suggested same-case comparison was unrun [E04-22](audit.md#E04-22) |

**Proposed test.** Give two separately authorised users different cutoffs on one branch. Have one split the view across two machine instances while the other rewinds. Check that neither action changes the run. After switching profiles, each person should recover only their own HUD, pins and history. Recheck access before revealing any saved reading.

## How to read the comparison

In the tables below, the first column links to each study. Feature links lead to the evidence and limits. The comparison draws on existing study records and ticket accounts. [Audit checks](checks.md) identify the selected checks the Executive reran. **—** means the audit gives no finding here. “Proposed” means unrun here. “Code only” means no preserved run. A refused action can show a working safeguard. A failed check marks a limit in that variant.

The subject column names what was examined. A shared file, model or comparison alone establishes no common execution. A role, cutoff, process or pane alone establishes no separate user identity. A branch changes the scenario. A second view can leave the scenario untouched. Keep domain events, navigation, effect receipts and workspace changes distinct.

**Why D04 and D05 differ.** In the [original static trial](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L114), the process comparison used precomputed histories. All six tests still passed with a full scan. A window showing 34 of 3,900 placements received totals for all 3,900. D05 tested a running schedule under one local grant. Its [browser assertions](../../../../build_tenants/main/studies/world-canvas/trial/boundary.test.mjs#L83) and [pass result](checks.md) are separate from the [preview account](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L122), where one pane advanced from 3 to 6 while another could inspect 3.

## A · Foundations

| Study | Subject or run | Reader or cutoff | HUD or privacy | History | Views or instances |
|---|---|---|---|---|---|
| [A01](audit.md#A01) Intake | Historical G7 ticket | — | Disconnected preview [A01-06](audit.md#A01-06) | Receipt recovered [A01-03](audit.md#A01-03) | — |
| [A02](audit.md#A02) Gas | Same delivery [A02-01](audit.md#A02-01) | 16:00 vs 16:10 | — | Fixing changed payable, lost reply reconciled [A02-07](audit.md#A02-07) | — |
| [A03](audit.md#A03) Explorer | One scenario | Earlier evidence pinned [A03-06](audit.md#A03-06) | — | Visits separate from entities [A03-05](audit.md#A03-05) | Pins cross views, fork barred from intake [A03-08](audit.md#A03-08) |
| [A04](audit.md#A04) Drafts | G7 price and date | — | Tab only | Step reveal lacks decision time [A04-04](audit.md#A04-04) | Two drafts combined [A04-06](audit.md#A04-06) |
| [A05](audit.md#A05) Measures | Pinned outputs [A05-07](audit.md#A05-07) | — | — | Draft survives edits | Model switch [A05-03](audit.md#A05-03) |
| [A06](audit.md#A06) Projects | Saved investigation | — | Camera and focus restored [A06-04](audit.md#A06-04) | Nine Back states, only saves wrote [A06-05](audit.md#A06-05) | — |
| [A07](audit.md#A07) Reading room | Role IDs [A07-04](audit.md#A07-04) | — | Focus failed [A07-02](audit.md#A07-02) then returned [A07-04](audit.md#A07-04) | — | Graph branches |
| [A08](audit.md#A08) Shelf | Four projects [A08-01](audit.md#A08-01) | — | — | Earlier publication reopened [A08-04](audit.md#A08-04) | Separate copies |
| [A09](audit.md#A09) Occurrences | Selected occurrence [A09-01](audit.md#A09-01) | — | Zoom and scroll [A09-02](audit.md#A09-02) | Search recovered | Map and list return [A09-02](audit.md#A09-02) |
| [A10](audit.md#A10) Feedback | Original target [A10-04](audit.md#A10-04) | — | Local draft | Trail jump kept feedback [A10-04](audit.md#A10-04) | — |
| [A11](audit.md#A11) Overview | Repeated destination | — | Focus retained | Distinct visit prefixes [A11-01](audit.md#A11-01) | Alternate steps [A11-02](audit.md#A11-02) |
| [A12](audit.md#A12) Play | Project file | — | — | Back without writes [A12-03](audit.md#A12-03) | Visit fork at six [A12-01](audit.md#A12-01) |
| [A13](audit.md#A13) Balcony | Route identities | — | — | Difference survives rejoin [A13-01](audit.md#A13-01) | Two destinations together [A13-02](audit.md#A13-02) |
| [A14](audit.md#A14) Build chain | Eight projections [A14-02](audit.md#A14-02) | — | — | Inspection paused playback [A14-04](audit.md#A14-04) | — |
| [A15](audit.md#A15) Publication | Old and new copies [A15-04](audit.md#A15-04) | — | — | Revision retained | Changed UX broke whole-project match [A15-06](audit.md#A15-06) |
| [A16](audit.md#A16) Transfer | Three example pairs | — | — | 37 returns per browser [A16-01](audit.md#A16-01) | Reordered inputs |
| [A17](audit.md#A17) Oil | One supplied record | Operator 17:55, reviewer 18:07 [A17-01](audit.md#A17-01) | — | 14:00 forecast unchanged [A17-06](audit.md#A17-06) | — |
| [A18](audit.md#A18) Index X | One index feeds two deals [A18-02](audit.md#A18-02) | — | — | Pinned baseline rerun [A18-07](audit.md#A18-07) | Revision comparison |
| [A19](audit.md#A19) Oil app | Supplied scenario [A19-04](audit.md#A19-04) | — | Trial excluded from export | Separate investigation history [A19-03](audit.md#A19-03) | Construction and simulation |

## B · Authoring and review

| Study | Subject or run | Reader or cutoff | HUD or privacy | History | Views or instances |
|---|---|---|---|---|---|
| [B01](audit.md#B01) Seed intake | Ticket receipt | Fresh process | Private rehearsal | Intake readback [B01-06](audit.md#B01-06), copies could not identify the author [B01-09](audit.md#B01-09) | — |
| [B02](audit.md#B02) Embedded review | Seed and successor | — | Local only [B02-05](audit.md#B02-05) | Stale reuse refused [B02-04](audit.md#B02-04) | Host alternatives [B02-02](audit.md#B02-02) |
| [B03](audit.md#B03) Portable edits | One proposal | — | Draft excluded [B03-07](audit.md#B03-07) | Parent chain [B03-04](audit.md#B03-04) | Feedback forks [B03-03](audit.md#B03-03) |
| [B04](audit.md#B04) Review map | Proposal steps | — | Focus restored [B04-01](audit.md#B04-01) | Retraced duplicate labels [B04-02](audit.md#B04-02) | — |
| [B05](audit.md#B05) Project | Four apps | — | — | 24 edits kept reviews [B05-02](audit.md#B05-02) | Alternating apps [B05-02](audit.md#B05-02) |
| [B06](audit.md#B06) Flow | Revisions | — | — | Order and owner diff [B06-02](audit.md#B06-02) | Comparison only |
| [B07](audit.md#B07) Self-model | Five proposals | — | Unsent preview [B07-06](audit.md#B07-06) | 11 reviews reproduced [B07-02](audit.md#B07-02) | Selected app [B07-02](audit.md#B07-02) |
| [B08](audit.md#B08) Way back | Step links | — | — | Four origins [B08-02](audit.md#B08-02), single address failed [B08-01](audit.md#B08-01) | Map and List |
| [B09](audit.md#B09) Recovery | Imported visit | — | Saved focus [B09-01](audit.md#B09-01) | Back 7→5 [B09-01](audit.md#B09-01) | Shipment fork proposed [B09-04](audit.md#B09-04) |
| [B10](audit.md#B10) Policy | Inspection rules | — | — | Unanswered effect stays open [B10-04](audit.md#B10-04) | — |
| [B11](audit.md#B11) Select | Two revisions | — | — | Preselection weakened test [B11-01](audit.md#B11-01), Back restored link [B11-02](audit.md#B11-02) | — |
| [B12](audit.md#B12) Trace | Pinned sources [B12-02](audit.md#B12-02) | — | Kept items per fork [B12-07](audit.md#B12-07) | Visit branch [B12-07](audit.md#B12-07) | Forked navigation |
| [B13](audit.md#B13) Log | Route | — | Drafts filtered [B13-04](audit.md#B13-04), titles may leak | Failed attempts [B13-01](audit.md#B13-01), clear in place [B13-05](audit.md#B13-05) | — |
| [B14](audit.md#B14) Pairing | Ledger link [B14-02](audit.md#B14-02) | One-use grant [B14-01](audit.md#B14-01) | Stale answer withheld [B14-04](audit.md#B14-04) | Citation follow [B14-03](audit.md#B14-03) | — |
| [B15](audit.md#B15) Workspace | Project | Delayed answer [B15-05](audit.md#B15-05) | Storage optional [B15-07](audit.md#B15-07) | Back after citation [B15-05](audit.md#B15-05) | Two investigations retained |
| [B16](audit.md#B16) Sidecar | Finite recordings | — | Withdrawal tested [B16-04](audit.md#B16-04) | Ignored input replay [B16-04](audit.md#B16-04) | Compared sequences [B16-02](audit.md#B16-02) |
| [B17](audit.md#B17) Restart | Ledger and oil [B17-02](audit.md#B17-02) | Scripted profile restarts [B17-01](audit.md#B17-01) | Fresh share required [B17-03](audit.md#B17-03) | Different Back origins | 120% and 80% on resume [B17-01](audit.md#B17-01) |
| [B18](audit.md#B18) Model views | Transferred file | Recipient client [B18-03](audit.md#B18-03) | No selection shared [B18-03](audit.md#B18-03) | Back to private copy | Named view export [B18-02](audit.md#B18-02) |
| [B19](audit.md#B19) Trace transfer | Named place [B19-01](audit.md#B19-01) | Separate processes [B19-03](audit.md#B19-03) | Active connection blocked transfer [B19-03](audit.md#B19-03) | Recipient’s own Back [B19-04](audit.md#B19-04) | Same 80% view, distinct routes |
| [B20](audit.md#B20) Bookmarks | Project files | Separate profiles [B20-01](audit.md#B20-01) | Private marker excluded [B20-05](audit.md#B20-05) | Routes restored [B20-01](audit.md#B20-01) | Appearance resets separately [B20-03](audit.md#B20-03) |

## C · Play and one world

| Study | Subject or run | Reader or cutoff | HUD or privacy | History | Views or instances |
|---|---|---|---|---|---|
| [C01](audit.md#C01) Queue | Builder decision | — | Rewind hides future [C01-06](audit.md#C01-06) | Export stable [C01-05](audit.md#C01-05) | Camera swap [C01-05](audit.md#C01-05), request fork [C01-02](audit.md#C01-02) |
| [C02](audit.md#C02) Recovery | Oil and G7 cases | Reviewer cutoff [C02-01](audit.md#C02-01) | Late entry hidden | Decision recovery [C02-06](audit.md#C02-06) | Runner copy [C02-02](audit.md#C02-02) |
| [C03](audit.md#C03) Trace B | Paused branch [C03-02](audit.md#C03-02) | — | Focus retained [C03-04](audit.md#C03-04) | Visible event [C03-03](audit.md#C03-03) | Two cameras mark it |
| [C04](audit.md#C04) Modules | Queue replay [C04-01](audit.md#C04-01) | — | — | Append checks [C04-05](audit.md#C04-05) | Display two alone rolls back [C04-03](audit.md#C04-03) |
| [C05](audit.md#C05) Player | Packaged example | — | Sidecar checks [C05-06](audit.md#C05-06) | Delayed close scoped [C05-02](audit.md#C05-02) | Dialog visits |
| [C06](audit.md#C06) Prediction | One service event | One observer | Prediction clears [C06-04](audit.md#C06-04) | Rewind hides later reports [C06-04](audit.md#C06-04) | — |
| [C07](audit.md#C07) Stacks | Synthetic batch | — | Private import [C07-10](audit.md#C07-10) | Saved trial protected [C07-09](audit.md#C07-09) | Alternative stacks [C07-01](audit.md#C07-01) |
| [C08](audit.md#C08) Worker map | Failed station | — | No share sent [C08-03](audit.md#C08-03) | Event five and return [C08-03](audit.md#C08-03) | — |
| [C09](audit.md#C09) Trade | Three closes [C09-02](audit.md#C09-02) | Time window [C09-04](audit.md#C09-04) | — | Risk receipt vs ledger output | Rule switch [C09-05](audit.md#C09-05) |
| [C10](audit.md#C10) Adapters | Shared example | — | — | Faulty example passed without causes [C10-01](audit.md#C10-01) | 253 of 265 passed together, failures passed separately [C10-07](audit.md#C10-07) |
| [C11](audit.md#C11) Contract | Trade history | Perspective varied [C11-01](audit.md#C11-01) | — | False parents passed early [C11-02](audit.md#C11-02) | Camera and pin challenged stub [C11-01](audit.md#C11-01) |
| [C12](audit.md#C12) Providers | Bound actors [C12-03](audit.md#C12-03) | — | — | Clock checks [C12-05](audit.md#C12-05) | Camera input refused [C12-04](audit.md#C12-04) |
| [C13](audit.md#C13) Branch | Simulated inbox | — | — | Append corrections [C13-04](audit.md#C13-04), imported oil stops [C13-06](audit.md#C13-06) | Pre-delivery fork [C13-05](audit.md#C13-05) |
| [C14](audit.md#C14) Diagnosis | Equal arrivals | Participant vs record [C14-01](audit.md#C14-01) | Invisible forecast withheld | First missing cause [C14-02](audit.md#C14-02) | Revision comparison [C14-04](audit.md#C14-04) |
| [C15](audit.md#C15) Readers (pre-repair private tests) | Trial and branch | Delayed process reads [C15-03](audit.md#C15-03) | Synthetic grants [C15-01](audit.md#C15-01) | Crossed histories rejected | — |
| [C16](audit.md#C16) Visits | Linked subject and time | Local or linked [C16-01](audit.md#C16-01) | Restore strips grants [C16-04](audit.md#C16-04) | Local Back [C16-01](audit.md#C16-01) | Split, detach, rejoin [C16-03](audit.md#C16-03) |
| [C17](audit.md#C17) Scenes | Trade facts | Knowledge states [C17-04](audit.md#C17-04) | Hidden outcomes indistinguishable [C17-05](audit.md#C17-05) | Historical pin [C17-04](audit.md#C17-04) | Separate renderings [C17-05](audit.md#C17-05) |
| [C18](audit.md#C18) Integration | One-world cases | Zero to many processes [C18-08](audit.md#C18-08) | Hidden results match [C18-08](audit.md#C18-08) | Histories unchanged [C18-08](audit.md#C18-08), tied receipts [C18-05](audit.md#C18-05) | Starting at 16:28 allowed admission at 17:00 before seal. Withholding delivery left the trial waiting [C18-11](audit.md#C18-11) |
| [C19](audit.md#C19) QA | G7 projection | Owner comparison [C19-04](audit.md#C19-04) | Future fact caught | Imported events [C19-09](audit.md#C19-09) | — |
| [C20](audit.md#C20) Play | Recorded trial [C20-03](audit.md#C20-03) | Controller and inspector [C20-05](audit.md#C20-05) | Reload drops grants [C20-11](audit.md#C20-11) | 17:00 held against 17:32 | A/B pins [C20-05](audit.md#C20-05), alternative run [C20-06](audit.md#C20-06) |
| [C21](audit.md#C21) Controls | Active visit | Linked playback [C21-02](audit.md#C21-02) | Tab-only theme on storage denial [C21-04](audit.md#C21-04) | Keyboard return [C21-02](audit.md#C21-02) | Detach recovery [C21-03](audit.md#C21-03) |
| [C22](audit.md#C22) Project Play | One simulation [C22-02](audit.md#C22-02) | Four roles × five times in [one comparator](../../../../build_tenants/main/studies/project-play/compare.mjs#L14). Each answer matched its baseline for that role and time | — | Nested return [C22-05](audit.md#C22-05), navigation issued no commands [C22-02](audit.md#C22-02) | Offline split and reopen [C22-08](audit.md#C22-08) |
| [C23](audit.md#C23) Builder induction | 18 saved W52B results [C23-04](audit.md#C23-04) | — | Browser test passed its checks that withdrawal blocked Show and Selection [C23-20](audit.md#C23-20) | Source visits and returns [C23-16](audit.md#C23-16) | Offline viewer [C23-18](audit.md#C23-18) |
| [C24](audit.md#C24) Layers (code only) | G7 receipt relabelled [C24-06](audit.md#C24-06) | Proposed [C24-12](audit.md#C24-12) | — | Separate selection trails [C24-03](audit.md#C24-03) | Diagram and table [C24-01](audit.md#C24-01) |

## D · Canvas and first navigation

| Study | Subject or run | Reader or cutoff | HUD or privacy | History | Views or instances |
|---|---|---|---|---|---|
| [D01](audit.md#D01) Harbour | One supplied result reused [D01-02](audit.md#D01-02) | Shared step [D01-07](audit.md#D01-07) | — | Computation order only | Two instance IDs [D01-02](audit.md#D01-02), three linked perspectives [D01-07](audit.md#D01-07) |
| [D02](audit.md#D02) Growth | Fixed 18 steps [D02-03](audit.md#D02-03) | — | — | Trace unchanged | Culling and grouping failed [D02-01](audit.md#D02-01) [D02-02](audit.md#D02-02) |
| [D03](audit.md#D03) SQLite | Rectangle index | — | — | — | One camera excluded 100,000 additions [D03-01](audit.md#D03-01) |
| [D04](audit.md#D04) Builder | 26 projections completed before listening [D04-07](audit.md#D04-07) | Static observations [D04-05](audit.md#D04-05) | Separate cameras | Reading list [D04-06](audit.md#D04-06) | Split, Trace in one pane [D04-05](audit.md#D04-05). [Scope correction](../../../../.ai-workspace/tickets/backlog/T-037-build-and-run-apps-on-one-canvas.md#L114) rules out inferring bounded reads [D04-03](audit.md#D04-03) or execution independence |
| [D05](audit.md#D05) Schedule | Harbour commands [D05-03](audit.md#D05-03) | 0, 1, 3 readers | Browser test passed for local pan [D05-07](audit.md#D05-07), one grant | Replay positions 0–6 [D05-06](audit.md#D05-06) | Browser test passed at A=6 and B=1 on reopen. B also opened at 1 initially, so pin recovery is inconclusive [D05-08](audit.md#D05-08) |
| [D06](audit.md#D06) Grid | Placement index | — | — | — | One window read 13 rows [D06-01](audit.md#D06-01) |
| [D07](audit.md#D07) Editor | Proposed bounded reads [D07-01](audit.md#D07-01) | Proposed panes [D07-02](audit.md#D07-02) | Policy open [D07-04](audit.md#D07-04) | Regressions unrun [D07-03](audit.md#D07-03) | Pinned and following proposed |
| [D08](audit.md#D08) Atlas | Seven worlds, meter clock failed to transfer [D08-20](audit.md#D08-20) | Role lost on capture [D08-19](audit.md#D08-19) | Private resume [D08-16](audit.md#D08-16) | 128 visits | Faster and Queued alternatives [D08-13](audit.md#D08-13) |
| [D09](audit.md#D09) Machines | Harbour and G7 separate [D09-08](audit.md#D09-08) | Standpoint and inbox | Saves stranded by revision [D09-30](audit.md#D09-30) | Alias trails [D09-07](audit.md#D09-07), message replay [D09-17](audit.md#D09-17) | Independent settings [D09-08](audit.md#D09-08), overview missed copy [D09-26](audit.md#D09-26) |

## E · Navigation and viewport history

| Study | Subject or run | Reader or cutoff | HUD or privacy | History | Views or instances |
|---|---|---|---|---|---|
| [E01](audit.md#E01) Travel | Faster trial retained [E01-18](audit.md#E01-18) | — | Local layout [E01-17](audit.md#E01-17) | Back per crossing [E01-06](audit.md#E01-06) | Nested aliases [E01-18](audit.md#E01-18) |
| [E02](audit.md#E02) Detail | Trial stays current [E02-19](audit.md#E02-19) | — | Layout stays local | Back through display changes [E02-20](audit.md#E02-20) | Named camera and scope [E02-19](audit.md#E02-19) |
| [E03](audit.md#E03) HUD | Fixed R7 data [E03-10](audit.md#E03-10) | Two cutoffs, one operator | Two pins and layout restored [E03-21](audit.md#E03-21) | Session activity [E03-17](audit.md#E03-17) | One map, frozen card [E03-10](audit.md#E03-10) |
| [E04](audit.md#E04) Workspace | Fixed dataset | One person, two users proposed by this audit [E04-43](audit.md#E04-43) | Local pins [E04-32](audit.md#E04-32) | Recall appends [E04-27](audit.md#E04-27), pane Back [E04-28](audit.md#E04-28) | Four simultaneous [E04-21](audit.md#E04-21), exact same-case test proposed [E04-22](audit.md#E04-22) |

## F · Multiverse builds Multiverse

| Study | Subject or run | Reader or cutoff | HUD or privacy | History | Views or instances |
|---|---|---|---|---|---|
| [F01](audit.md#F01) Seed | Recovered examples [F01-06](audit.md#F01-06) | Earlier evidence only [F01-10](audit.md#F01-10) | Personal state excluded | Snapshot recovery [F01-01](audit.md#F01-01) | Earlier splits inventoried |
| [F02](audit.md#F02) Projects | Saved question [F02-01](audit.md#F02-01) | — | — | Nine visits to eight [F02-03](audit.md#F02-03) | Pixel match failed [F02-04](audit.md#F02-04) |
| [F03](audit.md#F03) Self-model | Project unchanged by seek [F03-08](audit.md#F03-08) | — | Export omits trail [F03-07](audit.md#F03-07) | Separate canvas navigation [F03-13](audit.md#F03-13) | Named view starts empty |
| [F04](audit.md#F04) Recipes | Separate case runs | Reviewer and inbox [F04-12](audit.md#F04-12) | HUD pin carries no grant [F04-09](audit.md#F04-09) | 30 kWh pinned, earlier reading unknown | Recall answer vs place [F04-09](audit.md#F04-09) |
| [F05](audit.md#F05) Effects | Back and Save harness | — | Visit consent [F05-09](audit.md#F05-09) | Crossed receipt accepted [F05-07](audit.md#F05-07) then rejected [F05-08](audit.md#F05-08) | — |
| [F06](audit.md#F06) Binding | 17-model review [F06-01](audit.md#F06-01) | Proposed [F06-11](audit.md#F06-11) | Proposed private HUD | Proposed trial events apart from Back | Proposed instance comparison |
| [F07](audit.md#F07) Successor | Separate builds [F07-07](audit.md#F07-07) | — | — | One Back, no domain work seen [F07-10](audit.md#F07-10) | Map return [F07-12](audit.md#F07-12), phone match failed [F07-15](audit.md#F07-15) |
| [F08](audit.md#F08) Next study | Two applications [F08-03](audit.md#F08-03) | — | Private rehearsal (code only) [F08-05](audit.md#F08-05) | Separate root histories | Reopened both [F08-03](audit.md#F08-03) |

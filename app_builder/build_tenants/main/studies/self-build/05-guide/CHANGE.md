# T-039 offline guide repair

Jim’s 29 December grant assigned this direct Multiverse Writer the guide before interstage QA. Medium effort covered source comparison and regression tests. The [handover](README.md) gives the basis and commands. The verified 3.3.6 worker route returned `starter_not_selected`. Used installed sources directly without an SDLC default. STDO 4 archive, pin list and all 12 working inputs matched.

UTC on 28 December 2026, morning of 29 December in Adelaide. Started 20:02:24. First four-size pass 20:03:36. Final keyboard wording passed 20:03:58.

Compared [automatic Open](../demo/make.mjs), [keyboard Open](../04r-browser/journey.mjs), [Projects](../../../code/projects/Projects.tsx), [Inspector](../../../code/projects/Inspector.tsx), [key guards](../04s-recipe/keys.ts.in), [scroll observation](../01-observation/README.md), [canvas](../02-canvas/README.md) and [import order](../02-model/README.md).

Run `TMPDIR=$(mktemp -d /private/tmp/guide.XXXXXXXX) node test.mjs` here. Node 24.7.0 and Chromium 145.0.7632.6 passed 1440 × 900, 1024 × 768, 390 × 844 and 320 × 640. All 14 original targets plus both new ones matched. Review links came first in their sections. All 18 links received Tab focus in order. Four downloads remained. Both top actions fit, no horizontal overflow occurred and only the local document was requested. Prior renderer rejection and escaping checks passed.

## SHA-256

Before and after in file order. The renderer stayed unchanged.

```text
22f10ae56add9196c5d2bbbb6ad45c44cf24b0436da2acaea7cd5f9b32a11ba4  index.html
cc1d7496ac0e900006d91e32460d5820d8f8768734b12e5cb5face10c5ae0794  test.mjs
b03b1d8e723fce80807203aa1554f0f3acc2784983898269c686889176a78f3c  README.md

7e7c7778b264b94fd58d73b56711cbdd057927e21f417692d0784576d04838b7  index.html
842b84fa06503b84066300543c1f6c841fa1c87144995ff9faac3fc5f7b196e5  test.mjs
8c0586153aa8d914cbf6bfc5a40d2be9fbe9e3b729994da8d9c29b0c0795f912  README.md
65362f2fc908f6ac9d6cea196191bb58b0cb5f7d179c0275998542c4a50220d0  render.mjs

```

## Exact patch against the prior guide

This new record is outside the patch. Replay with `patch -p1 < guide.patch` in a copy of the prior directory.

````diff
--- a/index.html
+++ b/index.html
@@ -91,12 +91,14 @@
 <h2>Watch the trail. 9 → 8?</h2>
 <div class="keyline"><kbd>Option</kbd> + <kbd>Shift</kbd> + <kbd aria-label="Left arrow">←</kbd> or <strong>Back</strong></div>
 <p class="note">Use Chrome with a keyboard. Option is Alt on other keyboards. macOS or a browser shortcut may intercept the keys. Keyboard navigation settings can change where Tab stops.</p>
+<p>Try the shortcut in the successor’s Projects view with a visit to return to and keyboard focus on the <b>Evidence</b> or current location heading. Close dialogs first.</p>
+<p>Controls keep their keys. With focus on the map, the same keys pan it. In an editor they may move the caret or change the selection. Neither action sends Back.</p>
 </div>
 <ol>
-<li>In the successor trial, look for <b>Trail · 9</b> and focus on <b>Evidence</b> under Recorded checks. Press the shortcut once.</li>
-<li>Check for <b>Trail · 8</b>, <b>Choose a task</b> and focus on <b>tested by → Recorded checks</b>. Restart and use the app’s Back button to compare.</li>
-<li><a href="try-seed.html">Try the original seed</a> with the same synthetic case. Compare both controls. Only the successor should respond to the shortcut. It should do nothing in text fields or on the map.</li>
-<li>Use <b>Restart</b> to discard the trial or <b>Study</b> to return here. No imports or saving needed.</li>
+<li>Choose <b>Try the shortcut</b>. The rehearsal opens T039 automatically. In Projects, the keyboard equivalent is to Tab to the T039 project button (Open T039) and press Enter. Wait for <b>Trail · 9</b> and keyboard focus on the <b>Evidence</b> heading under <b>Recorded checks</b>.</li>
+<li>Without tabbing away, press the shortcut once. Look for <b>Trail · 8</b>, the <b>Choose a task</b> heading and focus on the <b>tested by → Recorded checks</b> connection.</li>
+<li>Choose <b>Restart</b>. This time Tab to the app’s <b>Back</b> button and press Enter. Compare the return. Back retraces one visit. The page or inspector can scroll to show the focused connection.</li>
+<li><a href="try-seed.html">Try the original seed</a> with the same practice trail. From the same heading, the shortcut should leave the seed’s trail unchanged. Tab to Back and press Enter to return one visit. Use <b>Study</b> to return here. No imports or saving needed.</li>
 </ol>
 </section>
 <section class="split">
@@ -104,31 +106,33 @@
 <h2>What should Back restore?</h2>
 <p>In the <a href="world/index.html">self-model</a>, follow <b>trace the button → compute → realised by → read source → challenged by</b>. Compare the rule for removing one visit with the code and its checks.</p></div>
 <div><h3>Read the count in context</h3>
-<p>The inspector’s <b>five Tabs</b> describe an earlier build. On the current seed, the first forward trip from reopened Evidence to Back took <b>six Tabs, then Enter</b>.</p>
+<p>The inspector’s <b>five Tabs</b> describe an earlier build. On the observed seed <code>ed2828d2afb4</code>, the first forward trip from reopened Evidence to Back took <b>six Tabs, then Enter</b>.</p>
 <p>These are scripted observations. They tell us nothing about human effort or which control people prefer.</p></div>
 </section>
 <section>
 <p class="eyebrow">Study files · Offline</p>
-<h2>Inspect the originals</h2>
+<h2>Review the proposals and explore the models</h2>
 <div class="files">
 <div><h3>Standalone builds</h3>
 <p>Open Projects in a full local copy. These are separate from the disposable trials.</p>
 <a href="seed/index.html#projects">Seed · Projects</a> <code>{{seed}}</code><br>
 <a href="successor/index.html#projects">Successor · Projects</a> <code>{{successor}}</code></div>
-<div><h3>Reopen the investigation</h3>
-<p>Download both JSON files. In a fresh Projects workspace use <b>Import JSON</b> for models, then <b>Import JSON</b> again for the project. Open <b>How Multiverse works</b>.</p>
+<div><h3>Reopen the model project</h3>
+<p>Download the models and their project below. In a fresh Projects workspace use <b>Import JSON</b> for models, then <b>Import JSON</b> again for the project. Open <b>How Multiverse works</b>.</p>
 <a download href="files/models.json">1. Models</a> · <a download href="files/project.json">2. Project (/1)</a></div>
-<div><h3>04-spec · First study</h3>
+<div><h3>First application proposal</h3>
+<p><a href="review/index.html">Open the first review</a></p>
 <p><a href="files/specification.txt">Read the App Specification</a><br>
 <a href="files/proposal.txt">Read the original proposal</a><br>
 <a href="files/application.json">View the original review in JSON</a><br>
 <a download href="files/application.json">Download application.json</a></p></div>
-<div><h3>05-next · Unexecuted proposal</h3>
+<div><h3>Follow-up proposal · Unexecuted</h3>
+<p><a href="next/index.html">Open both proposals</a></p>
 <p><a href="files/next-proposal.txt">Read the next proposal</a><br>
 <code>Review {{review}}…</code><br>
 <a download href="files/next.json">Download next.json</a></p></div>
 </div>
-<p class="note">Both application downloads are separate <b>multiverse.project/2</b> files. Keep each out of Projects. Open the proposals and specification as plain text in Chrome.</p>
+<p class="note">Use the review links to read the application projects without importing anything. <b>application.json</b> and <b>next.json</b> are separate app project records (<code>multiverse.project/2</code>). Keep them out of Projects. Only the models and model project above belong in that import.</p>
 </section>
 <section class="split">
 <div><p class="eyebrow">Evidence and limits</p><h2>Compare the runs</h2>
--- a/test.mjs
+++ b/test.mjs
@@ -8,7 +8,7 @@
 
 const root = mkdtempSync(join(tmpdir(),'guide-'))
 const cli = fileURLToPath(new URL('render.mjs',import.meta.url))
-const targets = ('world/index.html try-seed.html try-successor.html seed/index.html#projects successor/index.html#projects ' +
+const targets = ('review/index.html next/index.html world/index.html try-seed.html try-successor.html seed/index.html#projects successor/index.html#projects ' +
   'models.json project.json application.json next.json specification.txt proposal.txt next-proposal.txt comparison.json builds.json'
     .split(' ').map(name=>'files/'+name).join(' ')).split(' ').sort()
 let browser
@@ -47,6 +47,14 @@
     assert.deepEqual(requests,[url])
     const links = await page.locator('a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')))
     assert.deepEqual([...new Set(links)].sort(),targets)
+    assert.equal(links.length,18)
+    for (const [name,href] of [['Open the first review','review/index.html'],['Open both proposals','next/index.html']]) {
+      const link = page.getByRole('link',{name,exact:true})
+      assert.equal(await link.getAttribute('href'),href)
+      assert.equal(await link.getAttribute('download'),null)
+      assert.equal(await link.evaluate(a=>a.closest('.files > div').querySelector('a')===a),true)
+    }
+    assert.doesNotMatch(await page.locator('main').innerText(),/04-spec|05-next|should do nothing/i)
     assert.equal(await page.locator('a[download]').count(),4)
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
     const actions = await page.locator('.actions').boundingBox()
@@ -57,6 +65,7 @@
       assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('href')),href)
     }
     if (process.env.SHOTS) await page.screenshot({path:join(process.env.SHOTS,width+'.png'),fullPage:true})
+    assert.deepEqual(requests,[url])
     console.log(width,height,'actions bottom',actions.y+actions.height,'links',links.length)
     await browser.close()
   }
--- a/README.md
+++ b/README.md
@@ -12,8 +12,17 @@
 
 The two ABS_DIR arguments respectively identify the pair and next roots. Node reads seed/manifest.json and successor/manifest.json for 12 lowercase hex build labels. It checks the next packet/review.json format, 64-digit lowercase hex review ID, brief slug and single-line title and revision against the three opening lines of packet/proposal.txt. Only the build labels and first 12 review digits enter HTML. The page uses fixed links, inline CSS and SVG and no scripts or network. Existing destinations fail exclusive creation. Neither npm nor Playwright is needed to render.
 
-The packaging Writer must check the actual subjects, native hashes, distinct builds, browser evidence and destination contents separately. Copy readable source bytes to files/specification.txt, files/proposal.txt and files/next-proposal.txt. The original review opens inside files/application.json. The [test](test.mjs) lists all 14 relative targets. Confirm those files open in Chrome and both rehearsals return here. No live pair, next packet, actual result or packaged navigation was assessed. No Builder, commissioning, owner action, publication, deployment or commit.
+The packaging Writer must check the actual subjects, native hashes, distinct builds, browser evidence and destination contents separately. Copy readable source bytes to files/specification.txt, files/proposal.txt and files/next-proposal.txt. Keep the original review in files/application.json. The [test](test.mjs) lists all 16 relative targets. See the [repair record](CHANGE.md) for the exact changes and new checks. Confirm those files open in Chrome and both rehearsals return here. No live pair, next packet, actual result or packaged navigation was assessed. No Builder, commissioning, owner action, publication, deployment or commit.
 
+The two review links need offline pages supplied later by packaging. With S set to the study source root and the verified kit launchers, project hashes and fresh destination paths supplied by packaging, the intended commands are
+
+```sh
+node "$pair/seed/proxy.mjs" present --project "$S/04-spec/project.json" --expect-project "$first_sha" --out "$package/review"
+node "$pair/successor/proxy.mjs" present --project "$S/05-next/project.json" --expect-project "$next_sha" --out "$package/next"
+```
+
+Check that review/index.html shows the first review and next/index.html shows both proposals. These pages are separate from the model investigation imported into Projects. The guide renderer neither generates nor reads them.
+
 ## Basis and reading path
 
 The manager verified the [definition](../../../../../stdo_app_builder.json) on installed 3.3.6 manifest `1ba01845cc5aee5dbcf6440d32f5cbd1c960c700cb8bec1c5408a0f7d7833eba`. Direct stdo-work returned `starter_not_selected` for worker with prototype. Used installed bootstrap and owning sources directly under the [frame](../../../../../specification/REFERENCE_FRAME_BASIS.md) with no SDLC default or assumed index coverage. [STDO 4 checks](../../../../../specification/requirements/STDO_4.md#check-the-baseline) verified the snapshot, embedded selection and 12 retained inputs. Live pin checks reported no mismatch.
````

## Return

20:04:47 patch replay matched all three files byte for byte. At 20:04:57 the disposable Product copy passed the following checks after restoring parallel/ROUND.md omitted from the first copy. The first check of references had flagged two missing citations. Final result was zero breaches across 343 files, 240 notes and 22 unchecked destinations.

```sh
"$STDO" record-names --definition stdo_app_builder.json --write
"$STDO" check-references --definition stdo_app_builder.json
```

20:05 UTC returned to the operator for independent QA. Packaging still needs to generate and verify both review pages and check the real navigation. No human use, physical keyboard, proposal content or successor behaviour verified by the layout fixtures. No activation, future build dependency, dist write or commit.

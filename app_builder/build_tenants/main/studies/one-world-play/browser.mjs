import {writeEvidence} from './evidence-output.mjs'
// Offline headless fixtures only. No server, desktop, window control or network.
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {buildPage} from './build.mjs'
import {study} from './stage.mjs'
const pagePath=await buildPage(),started=new Date().toISOString(),checks=[],shots=[]
let browser
try{
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})})
 const context=await browser.newContext({viewport:{width:1440,height:1100},reducedMotion:'reduce'})
 const page=await context.newPage(),errors=[],network=[]
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())})
 await context.route(/^https?:/,route=>route.abort())
 await page.goto(pathToFileURL(pagePath).href);await page.getByRole('heading',{name:'The 17:00 close',exact:true}).waitFor();assert.equal(await page.locator('.pane,svg.timeline,.transport,.layout-menu').count(),0)
 assert.equal(await page.getByText('Risk calculated',{exact:true}).count(),0)
 assert.equal(await page.getByRole('combobox',{name:'Read as',exact:true}).count(),0)
 checks.push('file opening has visible permitted journey without a modal or private cause')
 await page.getByLabel('Your prediction before revealing the record').fill('Scripted prediction fixture, not a player response')
 await page.getByRole('button',{name:'Record prediction & investigate'}).click()
 assert.ok((await page.locator('svg.timeline').boundingBox()).y<600);await page.getByRole('button',{name:'Split view',exact:false}).click()
 const a=page.getByRole('region',{name:'Visit A',exact:true}),b=page.getByRole('region',{name:'Visit B',exact:true})
 await a.getByText('Visit settings',{exact:true}).click();await a.getByLabel('Time mode A').selectOption('pinned');await a.getByText('Visit settings',{exact:true}).click()
 await b.getByRole('button',{name:'Activate visit B'}).click();await page.getByRole('button',{name:'17:32',exact:true}).click()
 assert.match(await a.innerText(),/History through 17:00/);assert.match(await b.innerText(),/History through 17:32/);checks.push('split and time pin preserve A while B moves')
 await a.getByText('Visit settings',{exact:true}).click();await a.getByLabel('Subject mode A').selectOption('pinned');await a.getByText('Visit settings',{exact:true}).click()
 await b.getByRole('combobox',{name:'Read as',exact:true}).selectOption('record');await b.getByRole('combobox',{name:'Trial',exact:true}).selectOption('early')
 assert.match(await a.innerText(),/run-51\/hard@1/);assert.match(await b.innerText(),/run-56\/hard@1/);checks.push('subject pin preserves original trial')
 await b.getByRole('combobox',{name:'Trial',exact:true}).selectOption('baseline');await b.locator('[id$="-event-start"]').click()
 const producer=b.getByRole('button',{name:'Follow producer',exact:false});await producer.focus();await page.keyboard.press('Enter');await b.getByText('From',{exact:false}).first().waitFor()
 await b.getByRole('button',{name:/producer →/}).click();
 await page.setViewportSize({width:1280,height:800});
 for(const camera of ['top-down','isometric']){
  await b.getByRole('combobox',{name:'Camera',exact:true}).selectOption(camera)
  await page.waitForFunction(()=>[...document.querySelectorAll('.systems-scroll')].every(el=>el.scrollWidth<=el.clientWidth+1))
  assert.ok(await b.getByRole('list',{name:'Permitted relationships'}).isVisible())
  assert.match(await b.getByRole('list',{name:'Permitted relationships'}).innerText(),/producer/)
 }
 await page.setViewportSize({width:1440,height:1100});await page.keyboard.press('Alt+ArrowLeft');await page.keyboard.press('Alt+ArrowLeft')
 assert.equal(await producer.evaluate(el=>el===document.activeElement),true);checks.push('keyboard producer refinement and Back restore focus')
 await b.getByRole('combobox',{name:'Camera',exact:true}).selectOption('isometric');await b.getByRole('combobox',{name:'Perspective',exact:true}).selectOption('responsibility');
 const bounds=await page.locator('.panes .pane').evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return {left:r.left,width:r.width,right:r.right}}))
 assert.ok(bounds.every(r=>r.width>=500));assert.ok(bounds[0].right<=bounds[1].left);checks.push('laptop dual panes have distinct bounds')
 await b.getByRole('combobox',{name:'Camera',exact:true}).selectOption('text');assert.ok(await b.locator('.text-scene').isVisible());checks.push('text equivalent is available without motion')
 await b.getByText('Visit settings',{exact:true}).click();await b.getByRole('button',{name:'Detach to isolated projection'}).click();await b.getByText('Visit settings',{exact:true}).click()
 await b.locator('.text-scene').waitFor();assert.match(await b.innerText(),/Isolated projection/);checks.push('offline blob worker supplies the detached projection')
 await b.getByRole('combobox',{name:'Perspective',exact:true}).selectOption('timeline');await b.getByRole('combobox',{name:'Camera',exact:true}).selectOption('top-down');
 await b.getByText('Visit settings',{exact:true}).click();await b.getByRole('button',{name:'Request latest',exact:true}).click();await b.getByRole('button',{name:'Try failed refresh'}).click();await b.getByText('Visit settings',{exact:true}).click();assert.match(await b.innerText(),/freshness unknown/);checks.push('failed refresh keeps last confirmation visibly uncertain')
 await page.getByText('Arrangement',{exact:true}).click();await page.getByRole('button',{name:'Save arrangement',exact:true}).click();await page.getByRole('button',{name:'Reopen saved, paused'}).click();await page.getByText('Arrangement',{exact:true}).click()
 assert.equal(await page.locator('.pane svg,.pane .inspector,.pane .scene-heading,.pane pre').count(),0);await page.waitForTimeout(300);assert.equal(await page.locator('.pane svg,.pane .inspector,.pane .scene-heading,.pane pre').count(),0);await page.getByRole('button',{name:'Reopen local evidence'}).click();await a.getByRole('heading',{name:'The close is blocked',exact:true}).waitFor();checks.push('saved arrangement restores paused without evidence until explicit fresh open')
 await b.getByRole('combobox',{name:'Trial',exact:true}).selectOption('builder');await b.getByRole('heading',{name:'Follow the decision',exact:true}).waitFor();await b.locator('.relationship-controls button').first().click();await b.getByRole('button',{name:'Back',exact:false}).click();assert.match(await b.innerText(),/builder@2\/require/);checks.push('second exercise follows and returns on unchanged Builder catalogue')
 for(const width of [1024,390]){
  await page.setViewportSize({width,height:1000});const box=await a.boundingBox();assert.ok(box,'Visit A must be visible');assert.ok(box.width>width*.7);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'No document overflow')
 }
 checks.push('1024px and 390px layouts keep page bounds and stack panes')
 await a.getByRole('button',{name:'Activate visit A'}).click();await page.getByRole('button',{name:'17:08',exact:true}).focus();await page.keyboard.press('Shift+Tab');assert.equal(await page.getByRole('button',{name:'17:00',exact:true}).evaluate(el=>el===document.activeElement),true);const focus=await page.evaluate(()=>({width:getComputedStyle(document.activeElement).outlineWidth,style:getComputedStyle(document.activeElement).outlineStyle,motion:matchMedia('(prefers-reduced-motion: reduce)').matches}));assert.notEqual(focus.style,'none');assert.ok(parseFloat(focus.width)>=2);assert.equal(focus.motion,true)
 const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();assert.deepEqual(axe.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.length})),[])
 checks.push('visible focus, reduced motion and axe WCAG AA checks');assert.deepEqual(errors,[]);assert.deepEqual(network,[])
 await writeEvidence(join(study,'evidence/browser.json'),JSON.stringify({started,finished:new Date().toISOString(),status:'passed',checks,shots,errors,network},null,2)+'\n');console.log(checks.length,'browser checks passed')
}catch(error){
 const message=error.message.replaceAll(process.env.HOME??'\0','<home>').replace(/\/var\/folders\/[^\s]+/g,'<temporary-path>')
 await writeEvidence(join(study,'evidence/browser.json'),JSON.stringify({started,finished:new Date().toISOString(),status:browser?'failed':'launch-blocked',checks,error:message},null,2)+'\n');console.error(message);process.exitCode=1
}finally{await browser?.close()}

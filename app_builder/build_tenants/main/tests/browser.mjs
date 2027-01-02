// 261220-135643-6e41 • DESIGN.md • REQ-UX-001..004, REQ-MODEL-001..004.
// Exercise the built page in disposable, offline Chromium contexts. No server,
// installed workspace, saved user profile or Builder connection participates.
import {test, before, after} from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import {storageKey} from '../code/storage.ts'

const entry=new URL('../dist/index.html',import.meta.url).href
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>{await browser?.close()})

async function workspace(t,width=1440){
  const ctx=await browser.newContext({
    viewport:{width,height:width<600?812:950},offline:true,serviceWorkers:'block',reducedMotion:'reduce'
  })
  const unexpected=[]
  ctx.on('request',r=>{if(r.url()!==entry||r.method()!=='GET') unexpected.push(r.method()+' '+r.url())})
  ctx.on('weberror',e=>unexpected.push(e.error().message))
  ctx.on('page',page=>page.on('websocket',s=>unexpected.push(s.url())))
  await ctx.route(/^https?:/,route=>route.abort())
  await ctx.addInitScript(()=>document.addEventListener('securitypolicyviolation',event=>{
    if(event.violatedDirective.startsWith('connect-src')) throw Error('Connection attempted to '+event.blockedURI)
  }))
  t.after(async()=>{
    await ctx.close()
    assert.deepEqual(unexpected,[],'Unexpected communication or browser error')
  })
  const page=await ctx.newPage()
  page.setDefaultTimeout(3500)
  await page.goto(entry)
  await page.getByRole('heading',{level:1,name:'Price fixings'}).waitFor()
  return page
}

const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const records=p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),storageKey)
const focused=async(p,id)=>assert.equal(await p.evaluate(()=>document.activeElement.id),id)
const contains=async(locator,pattern)=>assert.match(await locator.innerText(),pattern)
const summary=p=>p.locator('.summary strong').allTextContents()
const noOverflow=async p=>assert.deepEqual(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open]')]
  .filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.tagName)),[])

// Reach the target with actual Tab presses. No programmatic focus or mouse
// fallback. A native modal must keep focus inside it on each intervening stop.
async function tabTo(p,target,reverse=false){
  await target.waitFor()
  for(let i=0;i<80;i++){
    if(await target.evaluate(el=>document.activeElement===el))return
    await p.keyboard.press(reverse?'Shift+Tab':'Tab')
    const escaped=await p.evaluate(()=>!!document.querySelector('dialog[open]') &&
      !document.querySelector('dialog[open]').contains(document.activeElement) && document.activeElement!==document.body)
    assert.equal(escaped,false,'Dialog lost keyboard focus')
  }
  assert.fail('Keyboard could not reach '+target)
}
async function activate(p,target,reverse=false){
  await tabTo(p,target,reverse)
  await p.keyboard.press('Enter')
}
async function accessibility(t,p,screen){
  await p.evaluate(()=>document.fonts.ready)
  const result=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
  const contrast=result.passes.find(x=>x.id==='color-contrast')
  assert.ok(contrast?.nodes.length,screen+' needs contrast observations')
  const pending=result.incomplete.map(x=>x.id+' ('+x.nodes.length+')')
  t.diagnostic(screen+' · contrast passed on '+contrast.nodes.length+' nodes. Inconclusive checks '+(pending.join(', ')||'none'))
  // Axe can be inconclusive under pseudo-elements and sticky dialog bars.
  // Check those text colours against the nearest opaque CSS background too.
  // This additional palette check cannot settle actual overlap or gradients.
  const nodes=result.incomplete.find(x=>x.id==='color-contrast')?.nodes??[]
  const ratios=await p.evaluate(selectors=>{
    function luminance(rgb){
      const [r,g,b]=rgb.match(/\d+/g).map(x=>Number(x)/255)
        .map(x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4)
      return 0.2126*r+0.7152*g+0.0722*b
    }
    return selectors.map(selector=>{
      const text=(document.querySelector('dialog[open]')??document).querySelector(selector)
      let bg=text
      while(bg&&!getComputedStyle(bg).backgroundColor.startsWith('rgb('))bg=bg.parentElement
      const fg=luminance(getComputedStyle(text).color)
      const back=luminance(getComputedStyle(bg).backgroundColor)
      return [selector,(Math.max(fg,back)+0.05)/(Math.min(fg,back)+0.05)]
    })
  },nodes.map(node=>node.target[0]))
  for(const [selector,ratio] of ratios)assert.ok(ratio>=4.5,selector+' text ratio '+ratio)
  assert.deepEqual(result.violations.map(x=>[x.id,x.nodes.map(n=>[n.target,n.failureSummary])]),[],screen)
  await noOverflow(p)
}

test('Keyboard walkthrough from evidence to a run and back through the same hierarchy',async t=>{
  const p=await workspace(t)
  await accessibility(t,p,'World Builder')
  await p.keyboard.press('Control+k')
  await focused(p,'search')
  await p.keyboard.type('Select eligible fixing')
  await p.keyboard.press('Enter')
  await focused(p,'heading')
  await activate(p,button(p,/^Evidence/))
  assert.ok(await p.evaluate(()=>parseFloat(getComputedStyle(document.activeElement).outlineWidth)>=2))
  await contains(p.locator('.fact').first(),/FX-01.*15:55[\s\S]*Selected at 16:00/)
  await contains(p.locator('.fact').last(),/FX-02.*16:05[\s\S]*After the cutoff/)
  await activate(p,button(p,'Trace the entities'))
  await contains(p.locator('main'),/FX-02.*corrects.*FX-01/s)
  await activate(p,button(p,'Open in App Builder'))
  await focused(p,'heading')
  assert.deepEqual(await summary(p),['$4,250.00','Tue, 10 Mar','Pending'])
  await activate(p,button(p,'Responsibility'))
  await activate(p,button(p,'Step'))
  await focused(p,'trace')
  assert.equal(await p.locator('.trace li').count(),1)
  assert.equal(await records(p),null)
  await activate(p,button(p,'Run & save'))
  await focused(p,'trace')
  assert.deepEqual(await summary(p),['$4,250.00','Tue, 10 Mar','Approved'])
  const snapshot=await records(p)
  assert.equal(snapshot.runs.length,1)
  await activate(p,p.locator('#step-1'))
  await focused(p,'heading')
  await contains(p.locator('main'),/WM-02 \/ A/)
  await activate(p,button(p,/Return to G7.*Responsibility/),true)
  await focused(p,'step-1')
  await activate(p,button(p,'Outcome'),true)
  await activate(p,p.locator('#flow-1-delivery'))
  await activate(p,button(p,/Return to G7.*Outcome/),true)
  await focused(p,'flow-1-delivery')
  await activate(p,button(p,'Review build'),true)
  await focused(p,'dialog-title')
  assert.ok(await button(p,'Submit to STDO Builder').isDisabled())
  await contains(p.getByRole('dialog'),/cannot commission/)
  await p.keyboard.press('Escape')
  await focused(p,'build')
  assert.deepEqual(await records(p),snapshot)
  await accessibility(t,p,'Saved G7')
})

test('Draft changes, removed evidence, trial arithmetic, comparison, discard and reload',async t=>{
  const p=await workspace(t)
  await activate(p,button(p,'New revision'))
  await focused(p,'dialog-title')
  const modal=p.getByRole('dialog')
  await accessibility(t,p,'Revision editor')
  await tabTo(p,p.locator('#edit-title'))
  await p.keyboard.press('ControlOrMeta+a')
  await p.keyboard.type('Local history')
  await tabTo(p,p.locator('#edit-evidence'))
  await p.keyboard.press('ControlOrMeta+a')
  await p.keyboard.press('Backspace')
  await tabTo(p,p.getByLabel('Attach supporting evidence'))
  await p.keyboard.type('Awaiting source')
  await activate(p,modal.getByRole('navigation').getByRole('button',{name:'Check changes'}),true)
  await contains(modal,/Model name .* Changed/)
  await contains(modal,/Evidence and source .* Removed/)
  await contains(modal,/No publication will be requested/)
  await tabTo(p,modal.getByRole('slider'))
  await p.keyboard.press('ArrowRight')
  await contains(modal,/\$3\.45 .* \$4,312\.50/)
  assert.equal(await records(p),null)
  await activate(p,button(p,'Save draft'))
  await focused(p,'drafts-button')
  const snapshot=await records(p)
  assert.deepEqual(snapshot.drafts[0].base,{key:'fixing',rev:'A'})
  assert.equal(snapshot.drafts[0].fields.evidence,'')
  assert.equal(snapshot.drafts[0].note,'Awaiting source')
  await p.reload()
  await button(p,'Compare').click()
  await contains(modal,/Draft D1/)
  await contains(modal,/Local history/)
  await button(p,'Open draft').click()
  await p.locator('#edit-title').fill('Transient change')
  await p.keyboard.press('Escape')
  await button(p,'Discard changes').click()
  await focused(p,'compare')
  assert.deepEqual(await records(p),snapshot)
  await p.locator('#create').click()
  await button(p,'Save draft').click()
  await focused(p,'edit-title')
  await contains(modal.getByRole('status'),/name and purpose/)
  assert.deepEqual(await records(p),snapshot)
})

test('Inspect, keep, migrate calendar B in a copy and restore run A',async t=>{
  const p=await workspace(t)
  await button(p,'App Builder').click()
  await button(p,'Run & save').click()
  const first=await records(p)
  await p.locator('#flow-1-calendar').click()
  await button(p,'Compare').click()
  const modal=p.getByRole('dialog')
  await contains(modal,/Tue, 10 Mar[\s\S]*Mon, 9 Mar/)
  await button(p,'Keep current pin').click()
  await focused(p,'compare')
  await button(p,'Compare').click()
  await button(p,'Try Rev B in a copy').click()
  assert.deepEqual(await summary(p),['$4,250.00','Mon, 9 Mar','Pending'])
  assert.deepEqual(await records(p),first)
  await button(p,'Run & save').click()
  const both=await records(p)
  assert.deepEqual(both.runs.map(r=>[r.id,r.plan.calendar]),[[2,'B'],[1,'A']])
  assert.deepEqual(both.runs[1],first.runs[0])
  await button(p,'Compare runs').click()
  await contains(modal,/First difference at step 3/)
  await p.keyboard.press('Escape')
  await p.reload()
  await button(p,'App Builder').click()
  await button(p,'Runs (2)').click()
  await button(p,/^Run 1 ·/).click()
  await focused(p,'trace')
  assert.deepEqual(await summary(p),['$4,250.00','Tue, 10 Mar','Approved'])
  await button(p,'16:10').click()
  assert.deepEqual(await summary(p),['$4,500.00','Tue, 10 Mar','Pending'])
  await p.getByLabel('Workers').selectOption('1')
  await contains(p.locator('.estimate'),/2100 ms/)
  await p.getByLabel('Workers').selectOption('4')
  await p.getByLabel(/Lose one worker/).check()
  await contains(p.locator('.estimate'),/102 ms/)
  assert.deepEqual(await records(p),both)
})

test('Narrow layout keeps search, model inspection and recovery operable',async t=>{
  const p=await workspace(t,375)
  await accessibility(t,p,'Mobile World Builder')
  await p.keyboard.press('Control+k')
  await focused(p,'search-mobile')
  await accessibility(t,p,'Mobile library')
  await p.keyboard.press('Escape')
  await focused(p,'mobile-menu')
  await p.keyboard.press('Enter')
  await p.keyboard.type('Obligations')
  await p.keyboard.press('Enter')
  await contains(p.locator('h1'),/Obligations/)
  await button(p,'App Builder').click()
  await p.getByLabel('Handover scenario').selectOption('lost')
  await button(p,'Run & save').click()
  assert.equal((await summary(p))[2],'Response lost')
  await button(p,'Check decision record').click()
  assert.equal((await summary(p))[2],'Recovered')
  const snapshot=await records(p)
  assert.deepEqual(snapshot.runs.map(r=>[r.id,r.observes]),[[2,1],[1,undefined]])
  await button(p,'Runs (2)').click()
  await button(p,/^Run 1 ·/).click()
  await button(p,'Check decision record').click()
  assert.deepEqual(await records(p),snapshot)
  await accessibility(t,p,'Mobile recovery')
})

test('A refused local write stays editable. Unknown completion needs a read, never a duplicate',async t=>{
  const p=await workspace(t)
  // Exercise the genuine browser storage boundary with deterministic exceptions.
  await p.evaluate(key=>{
    const {getItem,setItem}=Storage.prototype
    let writes=0,missRead=false
    Storage.prototype.setItem=function(k,v){
      if(k===key){
        writes++
        if(writes===1) throw new DOMException('Full','QuotaExceededError')
        if(writes===2) missRead=true
        if(writes>2) throw Error('Duplicate write')
      }
      return setItem.call(this,k,v)
    }
    Storage.prototype.getItem=function(k){
      if(k===key&&missRead){
        missRead=false
        throw new DOMException('Read failed','SecurityError')
      }
      return getItem.call(this,k)
    }
    window.writeCount=()=>writes
  },storageKey)
  await button(p,'New revision').click()
  await p.locator('#edit-title').fill('Retain me')
  await button(p,'Save draft').click()
  await contains(p.getByRole('status'),/save failed/i)
  assert.equal(await records(p),null)
  assert.equal(await p.locator('#edit-title').inputValue(),'Retain me')
  await button(p,'Save draft').click()
  await contains(p.getByRole('status'),/save-1 is unknown/)
  assert.ok(await button(p,'Save draft').isDisabled())
  await button(p,'Read library').click()
  await focused(p,'drafts-button')
  assert.equal(await p.evaluate(()=>window.writeCount()),2)
  const snapshot=await records(p)
  assert.equal(snapshot.serial,1)
  assert.equal(snapshot.drafts[0].fields.title,'Retain me')
  await p.reload()
  await button(p,/Local drafts/).click()
  await button(p,'Retain me').click()
  await contains(p.getByRole('dialog'),/Saved draft D1/)
  assert.deepEqual(await records(p),snapshot)
})

test('Another tab changes the library. Reopening forks an unsaved edit without overwriting it',async t=>{
  const p=await workspace(t)
  const other=await p.context().newPage()
  await other.goto(entry)
  await button(p,'New revision').click()
  await p.locator('#edit-title').fill('First window')
  await button(other,'New revision').click()
  await other.locator('#edit-title').fill('Second window')
  await button(other,'Save draft').click()
  await button(p,'Read library').waitFor()
  assert.ok(await button(p,'Save draft').isDisabled())
  await button(p,'Read library').click()
  assert.equal(await p.locator('#edit-title').inputValue(),'First window')
  await button(p,'Save draft').click()
  assert.deepEqual((await records(p)).drafts.map(d=>[d.id,d.fields.title]),[[2,'First window'],[1,'Second window']])
})

test('An incompatible library remains untouched and both write surfaces explain the refusal',async t=>{
  const p=await workspace(t)
  const future={format:'future-library',serial:91}
  await p.evaluate(([key,data])=>localStorage.setItem(key,JSON.stringify(data)),[storageKey,future])
  await p.reload()
  await contains(p.getByRole('status'),/incompatible/i)
  await button(p,'New revision').click()
  assert.ok(await button(p,'Save draft').isDisabled())
  await p.keyboard.press('Escape')
  await button(p,'App Builder').click()
  assert.ok(await button(p,'Run & save').isDisabled())
  await button(p,'Read library').click()
  await contains(p.getByRole('status'),/incompatible/i)
  assert.deepEqual(await records(p),future)
})

test('Denied access records an attempt without claiming a decision was read',async t=>{
  const p=await workspace(t)
  await button(p,'App Builder').click()
  await p.getByLabel('Handover scenario').selectOption('inaccessible')
  await button(p,'Run & save').click()
  await button(p,'Check decision record').click()
  const log=await p.locator('.trace').innerText()
  assert.equal((await summary(p))[2],'Unresolved')
  assert.match(log,/ACL-1.*APR-1.*Escalate/)
  assert.doesNotMatch(log,/the original decision was read once|record confirms|approval recovered/i)
  const snapshot=await records(p)
  assert.equal(snapshot.runs[0].observes,1)
  assert.equal(snapshot.runs[0].steps.at(-1).status,'unknown')
})

test('Current-only fixing cannot reconstruct the earlier decision. Follow the pin to evidence and back',async t=>{
  const p=await workspace(t)
  await button(p,'Revisions').click()
  await button(p,'Inspect').click()
  await contains(p.locator('.example'),/application still uses Rev A/)
  await button(p,/^Evidence/).click()
  await contains(p.locator('.details'),/WM-02 \/ B/)
  await contains(p.locator('.fact'),/FX-02.*16:05[\s\S]*Ineligible/)
  await button(p,'Consumers').click()
  await contains(p.locator('.details'),/working copy uses Rev A/)
  await button(p,'Try revision in a copy').click()
  assert.deepEqual(await summary(p),['Unknown','Tue, 10 Mar','Pending'])
  await button(p,'Run & save').click()
  assert.deepEqual(await summary(p),['Unknown','Tue, 10 Mar','Blocked'])
  await p.locator('#step-1').click()
  await contains(p.locator('.details'),/WM-02 \/ B/)
  await button(p,/Return to G7/).click()
  await focused(p,'step-1')
  await button(p,'16:10').click()
  assert.deepEqual(await summary(p),['$4,500.00','Tue, 10 Mar','Pending'])
  await contains(p.locator('.attribution'),/FX-02.*16:05/)
  await button(p,'Run & save').click()
  await button(p,'Compare runs').click()
  await contains(p.getByRole('dialog'),/First difference at step 2/)
  assert.deepEqual((await records(p)).runs.map(r=>[r.plan.fixing,r.plan.cutoff,r.steps[3].value]),
    [['B','16:10','$4,500.00'],['B','16:00','Unknown']])
})


test('Multiverse keeps model authoring and application assembly distinct at desktop and phone widths',async t=>{
  for(const width of [1280,390,320]){
    const p=await workspace(t,width)
    assert.equal(await p.title(),'World Builder · Multiverse')
    assert.equal(await p.locator('.brand').innerText(),'Multiverse')
    assert.ok(await p.locator('.brand').isVisible())
    const nav=p.getByRole('navigation',{name:'Workspace'})
    assert.deepEqual(await nav.getByRole('button').allInnerTexts(),['World Builder','App Builder'])
    assert.equal(await button(nav,'World Builder').getAttribute('aria-current'),'page')
    const editor=p.getByRole('link',{name:'Open world editor'})
    assert.equal(await editor.getAttribute('href'),'#world')
    assert.doesNotMatch(await p.innerText('body'),/World Model Manager/)
    await noOverflow(p)
    await button(p,'Preview information').click()
    await contains(p.getByRole('dialog'),/World Builder/)
    await contains(p.getByRole('dialog'),/STDO Builder/)
    await p.keyboard.press('Escape')
    await button(nav,'App Builder').press('Enter')
    assert.equal(await p.title(),'App Builder · Multiverse')
    assert.equal(await button(nav,'App Builder').getAttribute('aria-current'),'page')
    await noOverflow(p)
    await button(nav,'World Builder').press('Enter')
    await editor.press('Enter')
    await p.locator('#world-heading').waitFor()
    assert.equal(p.url(),entry+'#world')
    assert.equal(await p.title(),'World Builder · Multiverse')
    await p.locator('#world-apps').press('Enter')
    await p.locator('#world-app-home').waitFor()
    assert.equal(p.url(),entry+'#apps')
    assert.equal(await p.title(),'World drafts · App Builder · Multiverse')
    assert.equal(await p.getByRole('link',{name:'World editor',exact:true}).getAttribute('href'),'#world')
    assert.equal(await records(p),null)
    await p.close()
  }
})

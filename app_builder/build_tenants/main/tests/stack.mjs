// UX-W9 • REQ-UX-001, 003, 004. Exercise B without a server, external target or user data.
import {after,before,test} from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import {initial,update} from '../code/state.ts'
import {storageKey} from '../code/storage.ts'

const entry=new URL('../dist/index.html',import.meta.url).href
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>{await browser?.close()})

async function open(t,{hash='',colorScheme='light',deny=false}={}){
  const ctx=await browser.newContext({offline:true,serviceWorkers:'block',colorScheme,
    viewport:{width:1440,height:940},reducedMotion:'reduce'})
  const errors=[]
  ctx.on('weberror',e=>errors.push(e.error().message))
  ctx.on('request',req=>{if(req.url().split('#')[0]!==entry)errors.push(req.url())})
  if(deny)await ctx.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}}))
  t.after(async()=>{await ctx.close();assert.deepEqual(errors,[])})
  const page=await ctx.newPage()
  page.setDefaultTimeout(3000)
  await page.goto(entry+hash)
  await page.locator('#heading').waitFor()
  return page
}
const button=(p,name)=>p.getByRole('button',{name,exact:true})
const click=(p,name)=>button(p,name).click()
const focused=async(p,id)=>assert.equal(await p.evaluate(()=>document.activeElement.id),id)
const text=p=>p.locator('#heading').innerText()
const saved=p=>p.evaluate(key=>localStorage.getItem(key),storageKey)
const fit=async p=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No page overflow at '+p.viewportSize().width)
const tag=(p,i)=>p.locator('#scene-layer-'+i)
const select=async(p,i)=>tag(p,i).locator('.wm-tag-bg').click()

test('The typed stack path emits only focus, refuses invalid navigation and preserves an independent workspace',()=>{
  let s=initial(true)
  const messages=[]
  const send=m=>{
    const [next,cmds]=update(s,m)
    messages.push(...cmds)
    s=next
  }
  send({type:'stack'})
  send({type:'stackSelect',index:99})
  send({type:'stackAngle',angle:NaN})
  assert.equal(s.stack.selected,0)
  assert.equal(s.stack.angle,0)
  send({type:'stackAngle',angle:45})
  send({type:'stackSelect',index:1})
  send({type:'stackOpen',index:1,pin:{key:'review',rev:'A'}})
  send({type:'plan',patch:{cutoff:'16:10'}})
  send({type:'stackBack'})
  assert.equal(s.stack.angle,45)
  assert.equal(s.stack.selected,1)
  send({type:'stackExit'})
  assert.equal(s.stack,undefined)
  assert.deepEqual(s.pin,initial().pin)
  assert.equal(s.plan.cutoff,'16:10')
  assert.deepEqual(s.library,initial().library)
  assert.deepEqual(messages,['heading','heading','stack-layer-1','stack-open'].map(target=>({kind:'focus',target})))
})

test('#stack keyboard navigation preserves selection, angle, cutoff and origin while Escape unwinds one view',async t=>{
  const p=await open(t,{hash:'#stack',colorScheme:'dark'})
  assert.equal(await text(p),'World model stack')
  const press=key=>p.keyboard.press(key)
  await focused(p,'heading')
  for(let n=0;n<8&&await p.evaluate(()=>document.activeElement.id!=='scene-layer-0');n++)await press('Tab')
  await focused(p,'scene-layer-0')
  await press('ArrowRight')
  await press('ArrowUp')
  await focused(p,'scene-layer-3')
  await press('Enter')
  assert.equal(await text(p),'Price fixings')
  await focused(p,'heading')
  assert.equal(await p.locator('#section-Algorithm').getAttribute('aria-current'),'page')
  await p.locator('#section-Evidence').press('Enter')
  assert.match(await p.locator('.details').innerText(),/Selected at 16:00 UTC/)
  await button(p,'16:10').press('Space')
  assert.match(await p.locator('.details').innerText(),/Selected at 16:10 UTC/)
  await press('Escape')
  await focused(p,'scene-layer-3')
  assert.equal(await p.locator('.stack-camera output').innerText(),'15°')
  assert.equal(await tag(p,3).getAttribute('aria-pressed'),'true')
  assert.match(await p.locator('.stack-telemetry').innerText(),/\$4,500\.00/)
  await press('Escape')
  await focused(p,'stack-open')
  assert.equal(await text(p),'Price fixings')
  assert.equal(await p.locator('#section-Overview').getAttribute('aria-current'),'page')
  assert.equal(await button(p,'16:10').getAttribute('aria-pressed'),'true')
  assert.equal(await saved(p),null)
})

test('All eight 2D model cards expose a real procedure and evidence, returning to the same G7 run',async t=>{
  const p=await open(t)
  assert.equal(await text(p),'Price fixings')
  await click(p,'App Builder')
  await click(p,'Run & save')
  const run=await saved(p)
  assert.ok(run)
  await click(p,'3D stack')
  await click(p,'Rotate left')
  assert.equal(await p.locator('.stack-camera output').innerText(),'-15°')
  await click(p,'Reset view')
  assert.equal(await p.locator('.stack-camera output').innerText(),'0°')
  await click(p,'Rotate right')
  const seen=new Set()
  for(let i=0;i<4;i++){
    if(i)await select(p,i)
    await click(p,'Open in 2D')
    for(const card of await p.locator('.stack-models button').all()){
      const name=await card.locator('b').innerText()
      await card.click()
      seen.add(name)
      assert.equal(await text(p),name)
      await p.locator('#section-Algorithm').click()
      assert.match(await p.locator('.details').innerText(),/Procedure/)
      await p.locator('#section-Evidence').click()
      assert.match(await p.locator('.details').innerText(),/Catalogue/)
    }
    await click(p,'Back to 3D stack')
    await focused(p,'scene-layer-'+i)
    assert.equal(await tag(p,i).getAttribute('aria-pressed'),'true')
    assert.equal(await p.locator('.stack-camera output').innerText(),'15°')
  }
  assert.equal(seen.size,8)
  await click(p,'Exit stack')
  await focused(p,'stack-open')
  assert.equal(await saved(p),run)
  await p.locator('.trace').waitFor()
})

test('Alternative publication follows the inspected model without migrating G7 or dismissing an editor',async t=>{
  const p=await open(t)
  await click(p,'Revisions')
  await click(p,'Inspect')
  await p.locator('#section-Evidence').click()
  await click(p,'3D stack')
  await select(p,3)
  assert.match(await p.locator('.stack-telemetry').innerText(),/Rev B preview · G7 uses Rev A/)
  assert.match(await p.locator('.wm-stack-scene').textContent(),/WM-02 \/ B/)
  await p.locator('.stack-detail .stack-models button').filter({hasText:'Price fixings'}).click()
  assert.match(await p.locator('.meta').innerText(),/Revision B/)
  await click(p,'New revision')
  await p.keyboard.press('Escape')
  await focused(p,'derive')
  assert.equal(await text(p),'Price fixings')
  await click(p,'Exit stack')
  assert.match(await p.locator('.meta').innerText(),/Revision B/)
  assert.equal(await p.locator('#section-Evidence').getAttribute('aria-current'),'page')
  assert.equal(await saved(p),null)
})

test('Mobile desktop transitions, denied persistence and palette retention are independent from navigation',async t=>{
  const p=await open(t,{deny:true})
  await click(p,'Dark mode')
  await click(p,'3D stack')
  await select(p,3)
  for(const width of [320,390,620,768,860,861,1024,1220,1440]){
    await p.setViewportSize({width,height:820})
    await fit(p)
    await click(p,'Open in 2D')
    await fit(p)
    assert.equal(await button(p,'Dark mode').getAttribute('aria-pressed'),'true')
    await click(p,'Back to 3D stack')
  }
  await click(p,'Exit stack')
  assert.equal(await button(p,'Dark mode').getAttribute('aria-pressed'),'true')
})

test('Check automated accessibility rules in both palettes and views',async t=>{
  const p=await open(t,{hash:'#stack'})
  await select(p,3)
  for(const palette of ['light','dark']){
    if(palette==='dark')await click(p,'Dark mode')
    for(const view of ['3D','2D']){
      if(view==='2D')await click(p,'Open in 2D')
      await p.evaluate(()=>document.fonts.ready)
      const {violations,incomplete}=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
      t.diagnostic([palette,view,'inconclusive',...incomplete.map(r=>r.id+' '+r.nodes.length)].join(' '))
      assert.deepEqual(violations.map(r=>[r.id,r.nodes.map(n=>[n.target,n.failureSummary])]),[])
    }
    await click(p,'Back to 3D stack')
  }
})

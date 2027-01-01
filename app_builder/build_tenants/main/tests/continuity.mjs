import assert from 'node:assert/strict'
import {test} from 'node:test'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve,join} from 'node:path'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'

const main=pathToFileURL(resolve('dist/index.html')).href+'#projects'
const base=resolve('../../specification/proposals/formal-induction/project')
const fixture=resolve('../../.ai-workspace/work/T-051/results')
const button=(p,name)=>p.getByRole('button',{name,exact:true})
const press=(p,name)=>button(p,name).press('Enter')
const snapshot=p=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)))
async function load(p,path){
  const picked=p.waitForEvent('filechooser')
  await press(p,'Import JSON')
  await (await picked).setFiles(path)
}
test('Projects → cited Canvas → copy → Play → same receipt and private visit after restart',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'receipt-'))
  let c
  t.after(async()=>{await c?.close();await rm(dir,{recursive:true,force:true})})
  async function start(){
    c=await chromium.launchPersistentContext(dir,{offline:true,headless:true,reducedMotion:'reduce'})
    const p=c.pages()[0]
    p.setDefaultTimeout(4000)
    p.on('pageerror',e=>console.error(e.message))
    await p.goto(main)
    return p
  }
  let p=await start()
  await load(p,join(base,'models.json'))
  await p.getByText('Model revisions imported.',{exact:true}).waitFor()
  await load(p,join(fixture,'before.json'))
  const open='Open Why did I lose my place? · mv-phase-zero'
  await press(p,open)
  const saved=await snapshot(p)
  for(let i=0;i<2;i++){
    await press(p,'Inspect receipt on canvas')
    const d=p.getByRole('dialog',{name:'Receipt investigation'})
    await d.getByText('P.in · Inbox at 1311',{exact:true}).waitFor()
    assert.equal(await d.getByText('R@3',{exact:true}).count(),0)
    await d.getByText(/Private visit .*Checks a refusal/).waitFor()
    assert.doesNotMatch(await d.innerText(),/edge-\[/)
    await press(d,'Try a copy')
    await d.getByLabel('Closing rule').selectOption('wait')
    await press(d,'Play copy')
    await d.getByText(/Ready at 1352/).waitFor()
    await press(d,'Event list')
    await d.getByText('P.in · 1311',{exact:true}).waitFor()
    await press(d,'Original evidence')
    await d.getByText('P.in · Inbox at 1311',{exact:true}).waitFor()
    await press(d,'Return to finding')
    assert.deepEqual(await snapshot(p),saved)
    await p.locator('[data-place=evidence]:focus').waitFor()
    if(i===0){
      await c.close()
      p=await start()
      await press(p,open)
    }
  }
  await press(p,'Back')
  const inspector=p.getByRole('region',{name:'Inspector'})
  await inspector.getByText(/binding/).first().waitFor()
  await press(p,'Back')
  await press(p,'Inspect receipt on canvas')
  const d=p.getByRole('dialog',{name:'Receipt investigation'})
  await d.getByText(/Private visit · map/).waitFor()
  await press(d,'Try a copy')
  await d.getByLabel('Closing rule').selectOption('hard')
  await press(d,'Play copy')
  await d.getByText(/Blocked at 1320/).waitFor()
  await press(d,'Return to finding')
  await press(p,'Back')
  await inspector.getByText(/wrong/).first().waitFor()
  assert.deepEqual(await snapshot(p),saved)
  await c.close()
  p=await start()
  await p.addInitScript(()=>{
    const o=new MutationObserver(()=>{
      if(!document.head)return
      o.disconnect()
      const m=document.createElement('meta')
      m.name='mv-withhold-comparison';document.head.append(m)
    })
    o.observe(document,{childList:true,subtree:true})
  })
  await p.reload()
  await press(p,open)
  await p.getByText(/Receipt access withheld/).waitFor()
  assert.equal(await button(p,'Inspect receipt on canvas').count(),0)
  assert.deepEqual(await snapshot(p),saved)
})

test('a named view shared with a different browser carries no evidence grant or private route',async t=>{
  const browser=await chromium.launch()
  t.after(()=>browser.close())
  const p=await browser.newPage({offline:true})
  p.setDefaultTimeout(4000)
  await p.goto(main)
  await load(p,join(base,'models.json'))
  await p.getByText('Model revisions imported.',{exact:true}).waitFor()
  await load(p,join(fixture,'shared.json'))
  await press(p,'Open Why did I lose my place? · mv-phase-zero')
  await press(p,'Files')
  await press(p,'Visit Receipt finding')
  await p.getByText(/Receipt access withheld/).waitFor()
  assert.equal(await button(p,'Inspect receipt on canvas').count(),0)
  assert.doesNotMatch(JSON.stringify(await snapshot(p)),/private-t051-example/)
  await press(p,'Back')
  assert.equal(await p.getByText(/Receipt access withheld/).count(),0)
})

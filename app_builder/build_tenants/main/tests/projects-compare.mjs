// T-007 · a temporary branch, comparison and note in a disconnected browser.
import {after,before,test} from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import project from '../../../examples/project-recovery/project.json' with {type:'json'}
import models from '../../../examples/project-recovery/models.json' with {type:'json'}

let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>{await browser?.close()})
const entry=new URL('../dist/index.html',import.meta.url).href
const button=(where,name)=>where.getByRole('button',{name,exact:typeof name==='string'})
const press=(where,name)=>button(where,name).press('Enter')

async function start(t,width,colorScheme,missing=false){
  const c=await browser.newContext({offline:true,serviceWorkers:'block',viewport:{width,height:800},colorScheme})
  const p=await c.newPage()
  p.setDefaultTimeout(5000)
  const problems=[]
  p.on('request',r=>{if(r.url().split('#')[0]!==entry)problems.push(r.url())})
  p.on('pageerror',e=>problems.push(e.message))
  t.after(async()=>{await c.close();assert.deepEqual(problems,[])})
  await p.addInitScript(()=>{
    window.copies=[]
    window.writes=[]
    for(const op of ['setItem','removeItem','clear']){
      const apply=Storage.prototype[op]
      Storage.prototype[op]=function(...args){window.writes.push(op);return apply.apply(this,args)}
    }
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copies.push(text)}})
  })
  await p.goto(entry+'#projects')
  if(missing){
    async function upload(data){
      const picker=p.waitForEvent('filechooser')
      await press(p,'Import JSON')
      await (await picker).setFiles({name:'input.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
    }
    const transfer=models.find(model=>model.id==='transfer')
    await upload(transfer)
    await p.getByRole('heading',{name:transfer.title,exact:true}).waitFor()
    await upload(project)
    await press(p,'Open '+project.name+' · '+project.id)
    await p.evaluate(()=>{window.writes=[]})
  }else await press(p,'Start Project recovery')
  await press(p,'Play')
  const play=p.getByRole('dialog',{name:'Play and replay',exact:true})
  await play.waitFor()
  return {p,play}
}

test('A matching prefix stops at the shorter end until the next visit is made',async t=>{
  const {p,play}=await start(t,800,'light')
  const comparison=play.getByRole('region',{name:'Compare routes'})
  await press(play,/Step 5\b.*Project file only/i)
  await press(play,/then.*Open the project/i)
  assert.match(await comparison.innerText(),/Branch ends at step 6/)
  assert.doesNotMatch(await comparison.innerText(),/First difference|Missing evidence/)
  await press(play,/can reveal.*Missing evidence/i)
  assert.match(await comparison.innerText(),/All 7 steps match/)
  assert.deepEqual(await p.evaluate(()=>window.writes),[])
})

test('An unavailable destination blocks comparison and no bundled title or difference leaks into a note',async t=>{
  const {p,play}=await start(t,390,'light',true)
  await press(play,/Step 5\b.*Project file only/i)
  await press(play,/preserves.*The saved place/i)
  const comparison=await play.getByRole('region',{name:'Compare routes'}).innerText()
  assert.match(comparison,/Comparison blocked at step 6/)
  assert.match(comparison,/recovery · Rev 1 is unavailable/)
  assert.doesNotMatch(comparison,/First difference|Open the project/)
  await press(play,'Feedback')
  const note=await p.getByLabel('Feedback preview').inputValue()
  assert.match(note,/Replay · Branch · step 6/)
  assert.doesNotMatch(note,/First difference|Open the project/)
  assert.deepEqual(await p.evaluate(()=>window.writes),[])
})

for(const [width,theme] of [[1280,'light'],[320,'dark']]){
  test('First different visit and pinned feedback at '+width+'px',async t=>{
    const {p,play}=await start(t,width,theme)
    const comparison=play.getByRole('region',{name:'Compare routes'})
    await press(play,/Step 5\b.*Project file only/i)
    await press(play,/preserves.*The saved place/i)
    await comparison.getByText('First difference at step 6').waitFor()
    const first=await comparison.innerText()
    for(const value of ['Open the project','The saved place','recovery','open','transfer','place','Rev 1'])assert.ok(first.includes(value),value)
    assert.doesNotMatch(first,/Missing evidence|shortcut/i)
    await press(play,/proposal.*A shortcut for Back/i)
    assert.equal(await comparison.innerText(),first)
    assert.ok(await comparison.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().right<=innerWidth+1))
    const scan=await new AxeBuilder({page:p}).include('.pv-compare').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
    assert.deepEqual(scan.violations.map(x=>x.id),[])
    await press(play,'Feedback')
    const dialog=p.getByRole('dialog',{name:'Feedback',exact:true})
    const preview=dialog.getByLabel('Feedback preview')
    await dialog.getByLabel('Your note').fill('Why did the visit change?')
    const text=await preview.inputValue()
    const build=await p.locator('meta[name="multiverse-build"]').getAttribute('content')
    for(const value of ['Build '+build,'Replay · Branch · step 7','Item "shortcut"','First difference at step 6',
      'Original · Model "recovery" · revision "1" · Item "open"','Branch · Model "transfer" · revision "1" · Item "place"'])assert.ok(text.includes(value),value)
    assert.doesNotMatch(text,/Project recovery|Missing evidence|A shortcut for Back|Item "gap"/)
    assert.deepEqual(await p.evaluate(()=>window.copies),[])
    await p.keyboard.press('Control+s')
    await p.keyboard.press('Control+k')
    await press(dialog,'Copy feedback')
    await dialog.getByText(/Copied/).waitFor()
    await p.keyboard.press('Escape')
    await play.waitFor()
    assert.ok(await button(play,'Feedback').evaluate(el=>document.activeElement===el))
    await press(play,'Original')
    await press(play,'Feedback')
    assert.equal(await preview.inputValue(),text)
    await dialog.getByText(/earlier view/).waitFor()
    await p.keyboard.press('Escape')
    await press(play,'Close')
    await press(p,'Feedback')
    assert.equal(await preview.inputValue(),text)
    await press(dialog,'Clear draft')
    assert.doesNotMatch(await preview.inputValue(),/Replay|shortcut|Why did/)
    await p.keyboard.press('Escape')
    await press(p,'Play')
    await press(play,'Feedback')
    assert.match(await preview.inputValue(),/Replay · Original · step 1\b/)
    assert.doesNotMatch(await preview.inputValue(),/Branch|First difference|Why did/)
    assert.deepEqual(await p.evaluate(()=>[window.writes,window.copies]),[[],[text]])
  })
}

test('Opening a note pauses playback. Close restores focus without resuming or replacing the draft',async t=>{
  const {p,play}=await start(t,900,'dark')
  await press(play,'Play')
  await button(play,'Pause').waitFor()
  await press(play,'Feedback')
  const d=p.getByRole('dialog',{name:'Feedback',exact:true})
  await d.getByLabel('Your note').fill('Keep this step')
  const text=await d.getByLabel('Feedback preview').inputValue()
  assert.match(text,/Replay · Original · step \d+/)
  await press(d,'Close')
  await button(play,'Play').waitFor()
  const n=await play.getByRole('slider',{name:'Seek step'}).inputValue()
  assert.ok(text.includes('step '+n))
  assert.ok(await button(play,'Feedback').evaluate(el=>el===document.activeElement))
  await press(play,'Next step')
  await press(play,'Feedback')
  assert.equal(await d.getByLabel('Feedback preview').inputValue(),text)
  assert.deepEqual(await p.evaluate(()=>[window.writes,window.copies]),[[],[]])
})

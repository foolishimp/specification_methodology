// T-002, T-003 and T-004 share one browser with an existing v1 project.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {test} from 'node:test'
import {chromium} from 'playwright'

const entry=new URL('../dist/index.html',import.meta.url).href
const fixture=new URL('../../../examples/project-recovery/project.json',import.meta.url)

test('A starter keeps its feedback across a trail jump without supplying sources to the original project',async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
  const errors=[]
  t.after(async()=>{await browser.close();assert.deepEqual(errors,[])})
  const p=await browser.newPage({offline:true,serviceWorkers:'block',reducedMotion:'reduce'})
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(r.method()!=='GET'||r.url().split('#')[0]!==entry)errors.push(r.url())})
  const enter=name=>p.getByRole('button',{name,exact:typeof name==='string'}).press('Enter')
  const inspector=p.getByRole('region',{name:'Inspector'})
  const records=()=>p.evaluate(()=>Object.entries(localStorage))
  await p.goto(entry+'#projects')
  const build=await p.locator('meta[name="multiverse-build"]').getAttribute('content')
  assert.match(build,/^[0-9a-f]{12}$/)

  // Import only the earlier project, deliberately omitting both models.
  const buffer=await readFile(fixture)
  const original=JSON.parse(buffer)
  const picker=p.waitForEvent('filechooser')
  await enter('Import JSON')
  await (await picker).setFiles({name:'project.json',mimeType:'application/json',buffer})
  const open='Open '+original.name+' · '+original.id
  await p.getByRole('button',{name:open,exact:true}).waitFor()
  const stored=await records()
  assert.deepEqual(stored.map(([,data])=>JSON.parse(data)),[original])
  await p.evaluate(()=>{
    window.writes=[]
    for(const op of ['setItem','removeItem','clear']){
      const fn=Storage.prototype[op]
      Storage.prototype[op]=function(...args){window.writes.push(op);return fn.apply(this,args)}
    }
  })
  async function openUnresolved(){
    await enter(open)
    assert.match(await inspector.innerText(),/recovery · Rev 1 is unavailable/)
    await enter('Show trail')
    const trail=await p.getByRole('dialog',{name:'Your trail'}).innerText()
    assert.match(trail,/transfer · Rev 1 · choose/)
    assert.doesNotMatch(trail,/Missing evidence|Project file only/)
    await p.keyboard.press('Escape')
  }
  await openUnresolved()
  await enter('Projects')
  await enter('Start Project recovery')
  assert.match(await inspector.innerText(),/Missing evidence/)
  await enter('Feedback')
  const note='How can I bring back the evidence?'
  const preview=p.getByRole('textbox',{name:'Feedback preview'})
  await p.getByRole('textbox',{name:'Your note'}).fill(note)
  const draft=await preview.inputValue()
  for(const value of ['Build '+build,'Model "recovery" · revision "1"','Item "gap"',note]){
    assert.ok(draft.includes(value),value)
  }
  assert.ok(!draft.includes(original.id))
  await p.keyboard.press('Escape')
  await enter('Show trail')
  await enter(/Project file only.*2 steps back/)
  assert.match(await inspector.innerText(),/Project file only/)
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.place),original.trail.at(-2).focus)
  await enter('Feedback')
  assert.equal(await preview.inputValue(),draft)
  await p.keyboard.press('Escape')
  await enter('Projects')
  await enter('Discard changes')
  await openUnresolved()
  assert.deepEqual(await records(),stored)
  assert.deepEqual(await p.evaluate(()=>window.writes),[])
})

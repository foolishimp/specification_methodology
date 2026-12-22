// A saved v1 investigation remains the working project throughout an alternative replay.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'

const entry=new URL('../dist/index.html',import.meta.url).href
const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const enter=(p,name)=>button(p,name).press('Enter')
const records=p=>p.evaluate(()=>Object.entries(localStorage))
const inspector=p=>p.getByRole('region',{name:'Inspector'})
async function importSample(p,name){
  const buffer=await readFile(new URL('../../../examples/project-recovery/'+name+'.json',import.meta.url))
  const choice=p.waitForEvent('filechooser')
  await enter(p,'Import JSON')
  await (await choice).setFiles({name:name+'.json',mimeType:'application/json',buffer})
  return JSON.parse(buffer)
}

test('Play a branch over an imported project, close, retrace and reopen with its original focus',async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
  const page=await browser.newPage({offline:true,serviceWorkers:'block',reducedMotion:'reduce',viewport:{width:390,height:844}})
  const errors=[]
  page.on('request',r=>{if(r.url().split('#')[0]!==entry)errors.push(r.url())})
  page.on('pageerror',e=>errors.push(e.message))
  t.after(async()=>{await browser.close();assert.deepEqual(errors,[])})
  page.setDefaultTimeout(5000)
  await page.goto(entry+'#projects')
  const models=await importSample(page,'models')
  await page.getByRole('heading',{name:models[0].title,exact:true}).waitFor()
  const project=await importSample(page,'project')
  const open='Open '+project.name+' · '+project.id
  await enter(page,open)
  const before=await records(page)
  await page.evaluate(()=>{
    window.changes=[]
    for(const op of ['setItem','removeItem','clear']){
      const method=Storage.prototype[op]
      Storage.prototype[op]=function(...args){window.changes.push(op);return method.apply(this,args)}
    }
  })
  await enter(page,'Play')
  const modal=page.getByRole('dialog',{name:'Play and replay',exact:true})
  for(let i=0;i<4;i++)await enter(modal,'Next step')
  await enter(modal,/preserves.*The saved place/i)
  await modal.getByText('First difference at step 6').waitFor()
  await enter(modal,'Feedback')
  const feedback=page.getByRole('dialog',{name:'Feedback',exact:true})
  const note=feedback.getByLabel('Your note')
  await note.fill('Can I inspect this alternative?')
  const draft=await feedback.getByLabel('Feedback preview').inputValue()
  assert.match(draft,/Replay · Branch · step 6/)
  assert.match(draft,/Item "place"/)
  await page.keyboard.press('Escape')
  await enter(modal,'Original')
  await page.keyboard.press('Control+s')
  await enter(modal,'Close')
  assert.ok(await button(page,'Play').evaluate(el=>el===document.activeElement))
  assert.match(await inspector(page).innerText(),/Missing evidence/)
  assert.ok(await page.getByText('Saved',{exact:true}).isVisible())
  await enter(page,'Back')
  assert.match(await inspector(page).innerText(),/Open the project/)
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.place),project.trail.at(-1).focus)
  await enter(page,'Feedback')
  assert.equal(await feedback.getByLabel('Feedback preview').inputValue(),draft)
  await page.keyboard.press('Escape')
  await enter(page,'Projects')
  await enter(page,'Discard changes')
  await enter(page,open)
  assert.match(await inspector(page).innerText(),/Missing evidence/)
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.place),project.view.focus)
  assert.deepEqual(await page.evaluate(()=>window.changes),[])
  assert.deepEqual(await records(page),before)
})

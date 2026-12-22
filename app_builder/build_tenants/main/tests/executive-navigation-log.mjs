// T-023. What can the modeller actually paste after retracing a route?
import assert from 'node:assert/strict'
import {after,before,test} from 'node:test'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import project from '../../../examples/self-evolution/challenge-project.json' with {type:'json'}

let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>await browser?.close())
const button=(v,name)=>v.getByRole('button',{name,exact:typeof name==='string'})
const press=(v,name)=>button(v,name).press('Enter')
const dialog=(v,name)=>v.getByRole('dialog',{name,exact:true})
const focused=async control=>assert.ok(await control.evaluate(e=>document.activeElement===e))
const file=x=>({name:'private-review.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(x))})
const history=id=>project.applications.find(h=>h.reviews[0].brief.id===id)
const oil=history('delivery-review')
const review=(h,revision)=>h.reviews.find(r=>r.brief.revision===revision)
const b=review(oil,'B')
const a=review(oil,'A')
const challenge=review(history('self-evolution'),'5')
const packet=r=>file({review:r,previous:oil.reviews.find(x=>x.id===r.previous)??null})
const lines=text=>text.split('\n').filter(line=>/^#\d+ /.test(line))
function ordered(text,...parts){
  const rows=lines(text)
  const ids=rows.map(s=>Number(s.match(/^#(\d+)/)[1]))
  assert.ok(ids.every((n,i)=>i===0||n>ids[i-1]))
  let start=0
  for(const part of parts){
    const at=rows.findIndex((s,i)=>i>=start&&s.includes(part))
    assert.ok(at>=0,'Missing or out of order: '+part+' in '+rows.join('\n'))
    start=at+1
  }
}
async function session(t,embedded=false,width=1280){
  const url=new URL(embedded?'../dist/embed.html':'../dist/index.html#review',import.meta.url).href
  const p=await browser.newPage({offline:true,reducedMotion:'reduce',colorScheme:width<500?'dark':'light',
    viewport:{width,height:780}})
  p.setDefaultTimeout(5000)
  // Allow the local document only. Browser sandbox restrictions stay in place.
  await p.route('**/*',r=>r.request().url().split('#')[0]===url.split('#')[0]?r.continue():r.abort())
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(r.method()!=='GET'||r.url().split('#')[0]!==url.split('#')[0])errors.push(r.url())})
  await p.addInitScript(deny=>{
    window.copies=[]
    window.effects=[]
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{
      window.copies.push(text)
      if(deny)throw Error('Private clipboard refusal')
      if(window.holdCopy)await new Promise(resolve=>{window.resolveCopy=resolve})
    }}})
    for(const k of ['setItem','removeItem','clear'])Storage.prototype[k]=()=>window.effects.push(k)
    addEventListener('message',e=>{
      if(['ui/message','ui/update-model-context','tools/call'].includes(e.data?.method))window.effects.push(e.data.method)
    })
  },embedded)
  t.after(async()=>{
    try{
      assert.deepEqual(errors,[])
      for(const f of p.frames())assert.deepEqual(await f.evaluate(()=>window.effects),[])
    }finally{await p.close()}
  })
  await p.goto(url)
  const v=embedded?p.frameLocator('iframe'):p
  if(embedded){
    const pick=p.waitForEvent('filechooser')
    await press(p,'Open file')
    await (await pick).setFiles(file(project))
    await press(p,/Open How can Multiverse improve itself safely/)
  }else{
    await p.getByRole('heading',{name:'Build the next Multiverse'}).first().waitFor()
    await p.getByLabel('Review JSON').setInputFiles(packet(b))
  }
  await v.getByRole('heading',{name:embedded?challenge.brief.title:b.brief.title,exact:true}).first().waitFor()
  if(!embedded){
    await press(v,'Flow and sources')
    await press(v,/Review adjustments/)
  }
  const log=dialog(v,'Navigation log'),trace=dialog(v,'Trace evidence')
  const text=log.getByRole('textbox',{name:'Log text'})
  const copies=()=>text.evaluate(()=>window.copies)
  const read=async root=>{
    await press(root,'Navigation log')
    await log.waitFor()
    assert.ok(await log.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    assert.ok(await text.evaluate(el=>el.readOnly))
    const data=await text.inputValue()
    assert.ok(Buffer.byteLength(data)<=8192)
    return data
  }
  return {p,v,log,trace,text,read,copies}
}

test('Log keeps Back and a refused restore in order while private text stays out',async t=>{
  const {p,v,log,trace,read,copies}=await session(t)
  await press(v,'Give feedback')
  const note=dialog(v,'Give feedback')
  await note.getByLabel('Your feedback').fill('private-draft-pine')
  await p.keyboard.press('Escape')
  await press(v,'Trace')
  await button(trace.locator('.trace-list'),'Agree a credit').click()
  assert.equal(await trace.getAttribute('data-item'),'credit')
  await press(trace,'Back')
  assert.equal(await trace.getAttribute('data-item'),'adjust')
  await press(trace,'Save place')
  const field=trace.getByLabel('Saved place')
  const raw=JSON.parse(await field.inputValue())
  raw.private='private-paste-oak'
  await field.fill(JSON.stringify(raw))
  await press(trace,'Restore place')
  await trace.getByRole('alert').waitFor()
  const data=await read(trace)
  assert.ok(data.includes(b.id))
  assert.match(data,/Now · Trace/)
  assert.match(data,/Standalone/)
  ordered(data,'Open Trace','oil-accounts@1/credit','Back','Restore place · refused')
  assert.doesNotMatch(data,/private-draft-pine|private-paste-oak|multiverse\.trace|private-review\.json/)
  for(const content of [b.brief.request,b.brief.interpretation,b.brief.steps.at(-1).action])assert.ok(!data.includes(content))
  assert.deepEqual(await copies(),[])
  await press(log,'Copy log')
  await log.getByText(/Navigation log copied/).waitFor()
  assert.deepEqual(await copies(),[data])
  await p.keyboard.press('Escape')
  await focused(button(trace,'Navigation log'))
  assert.equal(await field.inputValue(),JSON.stringify(raw))
  await press(trace,'Close trace')
  const again=await read(v)
  assert.match(again,/Now · Review/)
  ordered(again,'Restore place · refused','Close Trace')
  await press(log,'Close log')
  await focused(button(v,'Navigation log'))
  await press(v,'Give feedback')
  assert.equal(await note.getByLabel('Your feedback').inputValue(),'private-draft-pine')
})

test('A blocked copy leaves the exact text selectable in the embedded review. Clearing preserves the visit',async t=>{
  const {p,v,log,trace,text,read,copies}=await session(t,true,320)
  async function download(){
    const next=p.waitForEvent('download')
    await press(p,'Download project')
    return JSON.parse(await readFile(await (await next).path(),'utf8'))
  }
  const initial=await download()
  await press(v,'Trace')
  await press(trace.locator('.trace-list'),'Ledger proposal')
  const report=await read(trace)
  assert.match(report,/Embedded/)
  assert.ok(report.includes(challenge.id))
  ordered(report,'Open Trace','oil-accounts@1/batch')
  assert.deepEqual(await copies(),[])
  await press(log,'Copy log')
  await log.getByText(/Copy blocked/).waitFor()
  assert.deepEqual(await copies(),[report])
  assert.equal(await text.evaluate(e=>e.value.slice(e.selectionStart,e.selectionEnd)),report)
  await press(log,'Clear log')
  const cleared=await text.inputValue()
  assert.equal(lines(cleared).length,0)
  assert.match(cleared,/Log cleared/)
  await press(log,'Close log')
  assert.equal(await trace.getAttribute('data-item'),'batch')
  await press(trace,'Close trace')
  assert.deepEqual(await download(),initial)
})

test('Changing between same-title revisions drops the old route',async t=>{
  const {p,v,log,read}=await session(t,false,390)
  await press(v,'Trace')
  const trace=dialog(v,'Trace evidence')
  await press(trace.locator('.trace-list'),'Agree a credit')
  await press(trace,'Close trace')
  const first=await read(v)
  ordered(first,'Open Trace','oil-accounts@1/credit','Close Trace')
  await press(log,'Close log')
  await p.getByLabel('Review JSON').setInputFiles(packet(a))
  await v.getByText(/Revision A$/).first().waitFor()
  const second=await read(v)
  assert.ok(second.includes(a.id)&&!second.includes(b.id))
  assert.doesNotMatch(second,/oil-accounts@1\/credit|Open Trace/)
})

test('Map and Play hand back to the review. A late clipboard reply cannot resurrect a cleared log',async t=>{
  const {p,v,log,text,read,copies}=await session(t)
  await press(v,'Open map')
  const map=dialog(v,'Proposal map')
  await press(map.getByRole('region',{name:'Inspector'}),/informed by.*Agree a credit/)
  const visit=await read(map)
  assert.match(visit,/Now · Map.*oil-accounts@1\/credit/)
  await press(log,'Close log')
  await focused(button(map,'Navigation log'))
  await press(map,'Back')
  await press(map,'Close')
  await press(v,'Play')
  const play=dialog(v,'Play and replay')
  await press(play,'Next step')
  await press(play,'Close')
  const report=await read(v)
  assert.match(report,/Open Play/i)
  assert.match(report,/Close Play/i)
  await p.evaluate(()=>{window.holdCopy=true})
  await press(log,'Copy log')
  assert.deepEqual(await copies(),[report])
  await press(log,'Clear log')
  await p.evaluate(()=>window.resolveCopy())
  await log.getByText('Earlier visits cleared.').waitFor()
  assert.equal(lines(await text.inputValue()).length,0)
  assert.deepEqual(await copies(),[report])
})

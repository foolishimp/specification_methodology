// T-022. Open genuine packets and the five-application project in disconnected pages.
import assert from 'node:assert/strict'
import {after,before,test} from 'node:test'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import r4 from '../../../examples/self-evolution/project.json' with {type:'json'}
import r5 from '../../../examples/self-evolution/challenge-project.json' with {type:'json'}

let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>await browser?.close())
const button=(root,name)=>root.getByRole('button',{name,exact:typeof name==='string'})
const press=(root,name)=>button(root,name).press('Enter')
const focused=async loc=>assert.ok(await loc.evaluate(e=>document.activeElement===e),'Focus did not return')
const fit=async d=>assert.ok(await d.evaluate(e=>e.scrollWidth<=e.clientWidth+1&&
  document.documentElement.scrollWidth<=innerWidth+1),'Unexpected horizontal scroll')
const option=(d,title)=>button(d.locator('.trace-list'),title)
const current=(d,title)=>d.locator('.trace-selected h2').filter({hasText:title}).waitFor()
const packet=(project,id,rev)=>{
  const {reviews}=project.applications.find(h=>h.reviews[0].brief.id===id)
  const review=reviews.find(r=>r.brief.revision===rev)
  return {review,previous:reviews.find(r=>r.id===review.previous)??null}
}
const upgrade=packet(r4,'parallel-upgrades','2')
const oil=packet(r4,'delivery-review','B')
const sibling=packet(r4,'delivery-review','A')
const challenge=packet(r5,'self-evolution','5')
const file=data=>({name:'record.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})

async function open(t,fixture,{embedded=false,width=1280,motion='reduce'}={}){
  const url=new URL(embedded?'../dist/embed.html':'../dist/index.html#review',import.meta.url).href
  const p=await browser.newPage({offline:true,viewport:{width,height:810},reducedMotion:motion,
    colorScheme:width<500?'dark':'light'})
  p.setDefaultTimeout(5000)
  const issues=[]
  p.on('request',r=>{if(r.method()!=='GET'||r.url().split('#')[0]!==url.split('#')[0])issues.push(r.url())})
  p.on('pageerror',e=>issues.push(e.message))
  await p.addInitScript(()=>{
    window.traceWrites=[]
    for(const key of ['setItem','removeItem','clear'])Storage.prototype[key]=()=>window.traceWrites.push(key)
    addEventListener('message',e=>{
      if(['ui/message','ui/update-model-context','tools/call'].includes(e.data?.method))window.traceWrites.push(e.data.method)
    })
  })
  t.after(async()=>{
    try{
      assert.deepEqual(issues,[])
      for(const f of p.frames())assert.deepEqual(await f.evaluate(()=>window.traceWrites),[])
    }finally{await p.close()}
  })
  await p.goto(url)
  const v=embedded?p.frameLocator('iframe'):p
  if(embedded){
    const pick=p.waitForEvent('filechooser')
    await press(p,'Open file')
    await (await pick).setFiles(file(r5))
    await press(p,/Open How can Multiverse improve itself safely/)
  }else{
    await p.getByRole('heading',{name:'Build the next Multiverse'}).first().waitFor()
    await p.getByLabel('Review JSON').setInputFiles(file(fixture))
  }
  await v.getByRole('heading',{name:fixture.review.brief.title,exact:true}).first().waitFor()
  const d=v.getByRole('dialog',{name:'Trace evidence'})
  const step=async id=>{
    const s=fixture.review.brief.steps.find(s=>s.id===id)
    await press(v,new RegExp(s.title))
    await v.getByRole('region',{name:'Step detail'}).getByRole('heading',{name:s.title,exact:true}).waitFor()
  }
  await press(v,'Flow and sources')
  return {p,v,d,step}
}

async function start(v,d,fixture,step){
  await press(v,'Trace')
  await d.waitFor()
  assert.equal(await d.getAttribute('data-review'),fixture.review.id)
  assert.equal(await d.getAttribute('data-step'),step)
  await current(d,fixture.review.brief.steps.find(s=>s.id===step).title)
}
async function at(d,title,model,item){
  await current(d,title)
  assert.deepEqual(await d.evaluate(e=>[e.dataset.model,e.dataset.revision,e.dataset.item]),[model,'1',item])
}
async function place(d){
  await press(d,'Save place')
  const text=await d.getByLabel('Saved place').inputValue()
  assert.equal(JSON.parse(text).format,'multiverse.trace/1')
  await press(d,'Save place')
  return text
}
async function close(v,d,launcher=button(v,'Trace')){
  await press(d,'Close trace')
  await d.waitFor({state:'hidden'})
  await focused(launcher)
}
async function draft(v,fixture,id){
  await press(v,'Give feedback')
  const note=v.getByRole('dialog',{name:'Give feedback'})
  await note.getByLabel('Your feedback').fill('Inspect this step again.')
  const text=await note.getByLabel('Note for the conversation').inputValue()
  for(const term of [fixture.review.id,'('+id+')'])assert.ok(text.includes(term))
}

for(const [fixture,from,to,title,model,item,width] of [
  [upgrade,'scope','replay','Replay messages','calculus','replay',1280],
  [oil,'observe','adjust','Agree a credit','oil-accounts','credit',320]
]){
  test('Both routes reach the same pinned source and keep the step for feedback · '+to,async t=>{
    const {v,d,step}=await open(t,fixture,{width})
    // Both downloaded examples already select the target. Prove Select actually changes it.
    await step(from)
    await step(to)
    await start(v,d,fixture,to)
    const target=option(d,title)
    for(const mode of ['Direct','Cinematic']){
      await press(d,mode)
      await fit(d)
      await target.press('Enter')
      await at(d,title,model,item)
      assert.equal(await d.getAttribute('data-moving'),'false')
      await fit(d)
      await press(d,'Back')
      await focused(target)
      assert.equal(await d.getAttribute('data-item'),to)
    }
    await close(v,d)
    const launch=button(v,'Trace '+title)
    if(!await launch.isVisible())await v.locator('.mv-detail summary').filter({hasText:title}).press('Enter')
    await launch.press('Enter')
    await at(d,title,model,item)
    await close(v,d,launch)
    await draft(v,fixture,to)
  })
}

test('Reaching the ledger twice preserves each origin and leaves the embedded project untouched',async t=>{
  const {p,v,d}=await open(t,challenge,{embedded:true,width:375})
  async function download(){
    const saving=p.waitForEvent('download')
    await press(p,'Download project')
    return JSON.parse(await readFile(await (await saving).path(),'utf8'))
  }
  const before=await download()
  await start(v,d,challenge,'challenge')
  await option(d,'One record, two origins').press('Enter')
  for(const path of ['Follow the layers','Go straight there']){
    const origin=option(d,path)
    await origin.press('Enter')
    await current(d,path)
    const ledger=option(d,'Ledger proposal')
    await ledger.press('Enter')
    await at(d,'Ledger proposal','oil-accounts','batch')
    await fit(d)
    await press(d,'Back')
    await current(d,path)
    await focused(ledger)
    await press(d,'Back')
    await focused(origin)
  }
  await p.keyboard.press('Escape')
  await focused(button(v,'Trace'))
  assert.deepEqual(await download(),before)
  await draft(v,challenge,'challenge')
})

test('Queued records keep their targets after focus moves. One step then Cancel leaves the rest unvisited',async t=>{
  const {v,d,step}=await open(t,oil)
  await step('adjust')
  await start(v,d,oil,'adjust')
  await option(d,'Agree a credit').click({modifiers:['Shift']})
  await press(d,'Sources')
  await press(d,'Add to queue · Ledger proposal')
  assert.equal(await d.getAttribute('data-queued'),'2')
  assert.equal(await d.getAttribute('data-item'),'adjust')
  if(!await button(d,'Next in queue').isVisible())await press(d,'Queue')
  const next=button(d,'Next in queue')
  await next.press('Enter')
  await at(d,'Agree a credit','oil-accounts','credit')
  assert.equal(await d.getAttribute('data-queued'),'1')
  if(!await button(d,'Cancel queue').isVisible())await press(d,'Queue')
  await press(d,'Cancel queue')
  assert.equal(await d.getAttribute('data-queued'),'0')
  await at(d,'Agree a credit','oil-accounts','credit')
  await press(d,'Back')
  assert.equal(await d.getAttribute('data-item'),'adjust')
})

test('A saved place replays kept items, allows a disposable branch and rejects the same step on a sibling',async t=>{
  const a=await open(t,oil)
  await a.step('adjust')
  await start(a.v,a.d,oil,'adjust')
  await press(a.d,'Keep · Agree a credit')
  await press(a.d,'Keep · Ledger proposal')
  await press(a.d,'Compare')
  assert.equal(await a.d.locator('.trace-kept').count(),2)
  await press(a.d,'Sources')
  await option(a.d,'Ledger proposal').press('Enter')
  const saved=await place(a.d)
  await close(a.v,a.d)
  const b=await open(t,oil,{width:390})
  await b.step('adjust')
  await start(b.v,b.d,oil,'adjust')
  const restore=async({d},text)=>{
    await press(d,'Save place')
    await d.getByLabel('Saved place').fill(text)
    await press(d,'Restore place')
  }
  await restore(b,saved)
  await at(b.d,'Ledger proposal','oil-accounts','batch')
  assert.equal(await b.d.getAttribute('data-kept'),'2')
  await press(b.d,'Replay')
  await press(b.d,'Previous action')
  assert.equal(await b.d.getAttribute('data-item'),'adjust')
  await press(b.d,'Try another route')
  if(!await option(b.d,'Agree a credit').isVisible())await press(b.d,'Sources')
  await option(b.d,'Agree a credit').press('Enter')
  await at(b.d,'Agree a credit','oil-accounts','credit')
  assert.equal(await b.d.getAttribute('data-branch'),'true')
  if(!await button(b.d,'Discard branch').isVisible())await press(b.d,'Replay')
  await press(b.d,'Discard branch')
  assert.equal(await b.d.getAttribute('data-branch'),'false')
  if(await b.d.getAttribute('data-item')!=='batch')await press(b.d,'Next action')
  await at(b.d,'Ledger proposal','oil-accounts','batch')
  const c=await open(t,sibling)
  await c.step('adjust')
  await start(c.v,c.d,sibling,'adjust')
  await restore(c,saved)
  await c.d.getByRole('alert').waitFor()
  assert.equal(await c.d.getAttribute('data-kept'),'0')
  assert.equal(await c.d.getAttribute('data-item'),'adjust')
})

test('Stopping cinematic motion prevents a delayed visit',async t=>{
  const {v,d,step}=await open(t,upgrade,{motion:'no-preference'})
  await step('replay')
  await start(v,d,upgrade,'replay')
  await press(d,'Cinematic')
  await option(d,'Replay messages').click()
  await press(d,'Stop movement')
  assert.equal(await d.getAttribute('data-moving'),'false')
  assert.equal(await d.getAttribute('data-item'),'replay')
  // These two items have the same item ID and different model IDs.
  assert.notEqual(await d.getAttribute('data-model'),'calculus')
  await option(d,'What replay proves').click()
  await at(d,'What replay proves','stdo-ux','proof')
  await press(d,'Back')
  assert.equal(await d.getAttribute('data-item'),'replay')
  assert.notEqual(await d.getAttribute('data-model'),'calculus')
})

test('Restore checks the original step and every event before showing a pending queue',async t=>{
  const {v,d,step}=await open(t,oil,{width:375})
  await step('adjust')
  await start(v,d,oil,'adjust')
  await press(d,'Add to queue · Ledger proposal')
  const raw=await place(d)
  await close(v,d)

  async function paste(text){
    if(!await d.getByLabel('Saved place').isVisible())await press(d,'Save place')
    await d.getByLabel('Saved place').fill(text)
    await press(d,'Restore place')
  }
  await step('observe')
  await start(v,d,oil,'observe')
  await paste(raw)
  await d.getByRole('alert').waitFor()
  assert.equal(await d.getAttribute('data-item'),'observe')
  assert.equal(await d.getAttribute('data-queued'),'0')
  await close(v,d)

  await step('adjust')
  await start(v,d,oil,'adjust')
  const changed=JSON.parse(raw)
  changed.events.push({type:'retry',title:'Unrecorded request'})
  await paste(JSON.stringify(changed))
  await d.getByRole('alert').waitFor()
  assert.equal(await d.getAttribute('data-queued'),'0')
  await paste(raw)
  assert.equal(await d.getAttribute('data-item'),'adjust')
  assert.equal(await d.getAttribute('data-queued'),'1')
  await press(d,'Queue')
  await press(d,'Next in queue')
  await at(d,'Ledger proposal','oil-accounts','batch')
  assert.equal(await d.getAttribute('data-queued'),'0')
})

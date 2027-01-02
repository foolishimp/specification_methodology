// T-014. Continue the work in a new, offline profile using only the downloaded file.
import {after,before,test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import {makeReview} from '../code/executive/review.ts'
import {verifyHistory} from '../code/executive/history.ts'
import original from '../../../examples/embedding/review.json' with {type:'json'}

const entry=new URL('../dist/embed.html',import.meta.url).href
const frame=p=>p.frameLocator('iframe')
const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const press=(p,name)=>button(p,name).press('Enter')
const title=(p,name)=>frame(p).getByRole('heading',{name,exact:true}).first().waitFor()
const panel=p=>p.getByRole('region',{name:'Host context'})
const steps=p=>frame(p).getByRole('region',{name:'Step detail'})
const revisions=p=>p.getByLabel('Revision history',{exact:true})
const note='Keep the exact words of the question.'
const replacement='Check the recorded ticket against the original words, then show the owner what still needs a decision.'
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>await browser?.close())

async function session(t,width=1344){
  const p=await browser.newPage({offline:true,reducedMotion:'reduce',colorScheme:width<500?'dark':'light',
    viewport:{width,height:820}})
  const errors=[]
  p.on('request',r=>{if(r.method()!=='GET'||r.url()!==entry)errors.push(r.url())})
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(6000)
  await p.addInitScript(()=>{
    window.writes=[]
    for(const name of ['setItem','removeItem','clear'])Storage.prototype[name]=()=>window.writes.push(name)
  })
  await p.goto(entry)
  await title(p,original.review.brief.title)
  t.after(async()=>{
    assert.deepEqual(await p.evaluate(()=>window.writes),[])
    await p.close()
    assert.deepEqual(errors,[])
  })
  return p
}

async function openPanel(p){
  if(!await panel(p).isVisible())await press(p,/Host context/)
}
async function fit(p){
  for(const f of p.frames())assert.ok(await f.evaluate(()=>!innerWidth||document.documentElement.scrollWidth<=innerWidth+1))
}
async function share(p,text){
  const v=frame(p)
  await press(v,'Give feedback')
  const d=v.getByRole('dialog',{name:'Give feedback'})
  await d.getByLabel('Your feedback').fill(text)
  await press(d,'Share with host')
  await d.getByText(/Shared with host/).waitFor()
  await p.keyboard.press('Escape')
  await openPanel(p)
  assert.ok((await panel(p).innerText()).includes(text))
}
async function revise(p,action,revision){
  await p.getByLabel('Proposed wording',{exact:true}).fill(action)
  await p.getByLabel('New revision',{exact:true}).fill(revision)
  await press(p,'Create revision')
  await frame(p).getByRole('button',{name:'Changes',exact:true,current:'page'}).waitFor()
}
async function download(p){
  const event=p.waitForEvent('download')
  await press(p,'Download history')
  const file=await event
  assert.equal(file.suggestedFilename(),'history.json')
  return verifyHistory(JSON.parse(await readFile(await file.path(),'utf8')))
}
async function upload(p,data){
  const event=p.waitForEvent('filechooser')
  await press(p,'Open file')
  await (await event).setFiles({name:'proposal.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
}

for(const width of [1344,320]){
  test('Share a correction, compare branches and reopen the selected history · '+width,async t=>{
    const p=await session(t,width)
    const step=original.review.brief.steps[3]
    await press(frame(p),'Flow and sources')
    await press(frame(p),new RegExp(step.title))
    await share(p,note)
    assert.equal(await p.getByLabel('Proposed wording',{exact:true}).inputValue(),'')
    assert.ok(await button(p,'Create revision').isDisabled())
    await fit(p)
    await revise(p,replacement,'2')
    const changes=await frame(p).locator('main').innerText()
    for(const text of [note,step.action,replacement])assert.ok(changes.includes(text))
    await frame(p).getByText(/No matching backlog/).waitFor()
    await fit(p)
    await openPanel(p)
    await press(p,'Back to revision 1')
    await frame(p).getByText(/Builder record · In backlog/).waitFor()
    await press(frame(p),'Overview')
    const general='Make the next decision clear.'
    await share(p,general)
    assert.match(await panel(p).innerText(),/Whole proposal/)
    await revise(p,'Return a proposal with an explicit decision for the owner.','3')
    await openPanel(p)
    await revisions(p).selectOption({index:1})
    await frame(p).getByText(/Revision 2/).first().waitFor()
    await press(frame(p),'Flow and sources')
    await press(frame(p),new RegExp(step.title))
    const h=await download(p)
    assert.equal(h.current,h.reviews[1].id)
    assert.equal(h.step,step.id)
    assert.equal(h.pending,null)
    assert.deepEqual(h.reviews.map(r=>r.previous),[null,original.review.id,original.review.id])
    assert.deepEqual(h.reviews.map(r=>r.brief.feedback),[undefined,note,general])
    assert.deepEqual(h.reviews[0],original.review)
    const fresh=await session(t,width)
    await upload(fresh,h)
    await steps(fresh).getByText(replacement,{exact:true}).waitFor()
    await frame(fresh).getByText(/No matching backlog/).waitFor()
    await fit(fresh)
    assert.deepEqual(await download(fresh),h)
    await openPanel(fresh)
    await revisions(fresh).selectOption({index:2})
    await frame(fresh).getByText(/Revision 3/).first().waitFor()
    await press(frame(fresh),'Changes')
    await frame(fresh).getByText(general,{exact:true}).first().waitFor()
    await openPanel(fresh)
    await press(fresh,'Back to revision 1')
    await frame(fresh).getByText(/Builder record · In backlog/).waitFor()
  })
}

test('A draft survives comparing and a refused import, including its source and exact wording',async t=>{
  const p=await session(t)
  await p.getByLabel('Review in host').selectOption({label:'Oil and power'})
  await title(p,'Oil and power')
  await share(p,'Inspect a second delivery.')
  await revise(p,'Compare two fictional deliveries.','2')
  await press(frame(p),'Overview')
  await share(p,note)
  await p.getByLabel('Proposed wording',{exact:true}).fill(replacement)
  await p.getByLabel('New revision',{exact:true}).fill('second-pass')
  await press(p,'Back to revision 1')
  await button(p,'Resume draft').waitFor()
  const h=await download(p)
  assert.equal(h.current,h.reviews[0].id)
  assert.deepEqual(h.pending,{expected:h.reviews[1].id,step:null,revision:'second-pass',feedback:note,action:replacement})
  const fresh=await session(t)
  await upload(fresh,h)
  await title(fresh,'Oil and power')
  await upload(fresh,{...h,current:'0'.repeat(64)})
  await fresh.getByRole('alert').waitFor()
  assert.deepEqual(await download(fresh),h)
  await press(fresh,'Resume draft')
  assert.equal(await fresh.getByLabel('Proposed wording',{exact:true}).inputValue(),replacement)
  assert.equal(await fresh.getByLabel('New revision',{exact:true}).inputValue(),'second-pass')
  await press(fresh,'Create revision')
  await frame(fresh).getByText(replacement,{exact:true}).first().waitFor()
  const saved=await download(fresh)
  assert.equal(saved.reviews[2].previous,h.pending.expected)
  assert.equal(saved.reviews[2].brief.feedback,note)
  assert.equal(saved.pending,null)
})

test('Start from another assistant’s file, retain the selected step and reject a broken review',async t=>{
  const p=await session(t)
  const b={id:'gardens',revision:'seed',title:'Seed library',request:'Which seeds are available?',
    interpretation:'Check the tray labels.',proposal:'Record the stock.',outcome:'A count.',
    questions:['Which packet is missing?'],checks:[],constraints:[],steps:['first','second'].map(id=>({
      id,title:'Check '+id,kind:'human',owner:'Gardener',action:'Inspect '+id,sources:[]}))}
  const packet={review:await makeReview(b,[]),previous:null}
  await upload(p,packet)
  await title(p,b.title)
  await press(frame(p),'Flow and sources')
  await press(frame(p),/Check second/)
  const h=await download(p)
  assert.equal(h.step,'second')
  assert.equal(h.pending,null)
  await upload(p,{...packet,review:{...packet.review,brief:{...b,proposal:'Altered'}}})
  await p.getByRole('alert').waitFor()
  assert.deepEqual(await download(p),h)
  await share(p,note)
  await revise(p,'Ask the gardener.','next')
  assert.equal((await download(p)).reviews[1].brief.steps[1].action,'Ask the gardener.')
})

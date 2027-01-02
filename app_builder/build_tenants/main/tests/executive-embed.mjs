// T-013. Use the packaged SDK host and the same isolated app returned by the MCP server.
import {after,before,test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import {makeReview} from '../code/executive/review.ts'
import packet from '../../../examples/embedding/review.json' with {type:'json'}
import receipt from '../../../examples/embedding/receipt.json' with {type:'json'}

const demo=new URL('../dist/embed.html',import.meta.url).href
const app=await readFile(new URL('../dist/review.html',import.meta.url),'utf8')
const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const press=(p,name)=>button(p,name).press('Enter')
const select=p=>p.getByLabel('Review in host')
const calls=p=>p.evaluate(()=>window.messages.filter(m=>m.method==='ui/update-model-context'))
const heading=(p,name)=>p.getByRole('heading',{name,exact:true}).first().waitFor()
const view=p=>p.frameLocator('iframe')
const {review}=packet
const step=review.brief.steps[3]
let browser
before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})})
after(async()=>await browser?.close())

async function open(t,width=1344,colorScheme='light'){
  // Playwright's serviceWorkers:'block' shim reads navigator.serviceWorker in
  // every frame, which throws in a scripts-only sandbox. Keep this context offline.
  const context=await browser.newContext({offline:true,reducedMotion:'reduce',
    colorScheme,viewport:{width,height:840}})
  const errors=[]
  context.on('weberror',e=>errors.push(e.error().message))
  context.on('request',r=>{if(r.method()!=='GET'||r.url()!==demo)errors.push(r.url())})
  await context.addInitScript(()=>{
    window.messages=[]
    window.writes=[]
    for(const op of ['setItem','removeItem','clear']){
      Storage.prototype[op]=()=>{window.writes.push(op);throw Error('Storage blocked')}
    }
    addEventListener('message',e=>{if(e.data?.jsonrpc==='2.0')window.messages.push(e.data)})
  })
  const p=await context.newPage()
  p.setDefaultTimeout(5500)
  t.after(async()=>{
    for(const frame of p.frames())assert.deepEqual(await frame.evaluate(()=>window.writes),[])
    await context.close()
    assert.deepEqual(errors,[])
  })
  await p.goto(demo)
  await heading(view(p),review.brief.title)
  return p
}

async function fits(p){
  for(const frame of p.frames())assert.ok(await frame.evaluate(()=>!innerWidth||document.documentElement.scrollWidth<=innerWidth+1))
}

for(const [width,theme] of [[1344,'light'],[320,'dark']]){
  test('A host receives only the correction explicitly shared for this review · '+width,async t=>{
    const p=await open(t,width,theme)
    const frame=p.locator('iframe')
    const v=view(p)
    assert.equal(await frame.getAttribute('sandbox'),'allow-scripts')
    assert.equal(await frame.evaluate(f=>f.srcdoc),app)
    assert.ok(!app.includes(review.id)&&!app.includes(review.brief.request)&&!app.includes('Oil and power'))
    assert.ok(await p.evaluate(()=>window.messages.some(m=>m.method==='ui/initialize')))
    assert.equal(await v.locator('html').getAttribute('data-theme'),theme)
    assert.equal(await v.getByRole('button',{name:'Download review'}).count(),0)
    await fits(p)
    const record=v.locator('details').filter({hasText:'Builder record'}).first()
    await record.locator('summary').press('Enter')
    for(const text of [review.id,receipt.ticket.path,receipt.ticket.sha256])
      assert.ok((await record.innerText()).includes(text))
    await fits(p)
    await record.locator('summary').press('Enter')
    await press(v,'Flow and sources')
    await press(v,new RegExp(step.title))
    const detail=v.getByRole('region',{name:'Step detail'})
    await detail.locator('summary').first().press('Enter')
    assert.ok((await detail.innerText()).includes(step.sources[0].model))
    await press(v,'Play')
    const player=v.getByRole('dialog',{name:'Play and replay'})
    await heading(player,review.brief.steps[0].title)
    await press(player,'Close')
    await press(v,'Give feedback')
    const d=v.getByRole('dialog',{name:'Give feedback'})
    const feedback='Could we see a record of the decision?'
    await d.getByLabel('Your feedback').fill(feedback)
    const note=await d.getByLabel('Note for the conversation').inputValue()
    assert.deepEqual(await calls(p),[])
    await fits(p)
    await press(d,'Share with host')
    await d.getByText(/Shared with host/).waitFor()
    const requests=await calls(p)
    assert.equal(requests.length,1)
    assert.equal(requests[0].params.content[0].text,note)
    assert.deepEqual(requests[0].params.structuredContent,
      {review:review.id,revision:review.brief.revision,step:step.id,feedback})
    await p.keyboard.press('Escape')
    if(width<700)await press(p,/Host context/)
    const panel=p.getByRole('region',{name:'Host context'})
    for(const text of [feedback,step.title,review.id])assert.ok((await panel.innerText()).includes(text))
    await fits(p)
    if(width<700)await press(p,'Close context')
    await select(p).selectOption({label:'Oil and power'})
    await heading(v,'Oil and power')
    await v.getByText(/No matching backlog/).waitFor()
    assert.ok(!(await v.locator('body').textContent()).includes(receipt.ticket.path))
    assert.ok(!(await p.locator('body').innerText()).includes(feedback))
    await fits(p)
    await select(p).selectOption({index:0})
    await heading(v,review.brief.title)
    assert.equal((await calls(p)).length,1)
    await p.reload()
    await heading(v,review.brief.title)
    assert.deepEqual(await calls(p),[])
  })
}

// Simulate further SDK notifications from this exact host frame, including stale evidence.
async function result(p,packet,intake){
  await p.evaluate(({packet,intake})=>document.querySelector('iframe').contentWindow.postMessage({
    jsonrpc:'2.0',method:'ui/notifications/tool-result',params:{content:[],
      structuredContent:{id:packet.review.id,packet,intake}}
  },'*'),{packet,intake})
}
test('A changed ticket, a revised packet and invalid data cannot inherit a prior observation',async t=>{
  const p=await open(t)
  const v=view(p)
  const intake={status:'observed',review:review.id,revision:review.brief.revision,ticket:receipt.ticket}
  await result(p,packet,{...intake,ticket:{...receipt.ticket,sha256:'0'.repeat(64)}})
  await v.getByText(/No matching backlog/).waitFor()
  const b={...review.brief,revision:'2',title:'Candidate two',feedback:'Compare the results.'}
  const next={review:await makeReview(b,review.models.slice(1),review),previous:review}
  await result(p,next,intake)
  await heading(v,b.title)
  await v.getByText(/No matching backlog/).waitFor()
  assert.ok(!(await v.locator('body').textContent()).includes(receipt.ticket.path))
  await press(v,'Changes')
  await v.getByText(b.feedback,{exact:true}).waitFor()
  await result(p,{...packet,review:{...review,brief:b}},intake)
  await v.getByRole('alert').waitFor()
  assert.equal(await button(v,'Give feedback').count(),0)
  await result(p,packet,intake)
  await heading(v,review.brief.title)
})

// Disposable, isolated browser profiles. The only conversation peer is a local MCP SDK client.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {tmpdir} from 'node:os'
import {resolve} from 'node:path'
import {createServer} from 'node:net'
import {once} from 'node:events'
import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js'
import {chromium,webkit} from 'playwright'

const cmd=process.env.MV_TEST_SIDECAR??resolve('code/executive/mcp/server.mjs')
const file=resolve('../../examples/self-evolution/challenge-project.json')
const original=await readFile(file)
const project=JSON.parse(original)
const sha=data=>createHash('sha256').update(data).digest('hex')
const button=(p,name)=>p.getByRole('button',{name,exact:true})
const press=(p,name)=>button(p,name).press('Enter')
const visit=(d,title)=>press(d.locator('.trace-list'),title)
const dialog=p=>p.getByRole('dialog',{name:'Trace evidence'})
const ready=(p,text)=>p.getByText(text,{exact:true}).waitFor()
const storage=p=>p.evaluate(()=>Object.entries(localStorage).filter(([key])=>key.startsWith('multiverse.private-trace/1:')))
const inspect=d=>d.evaluate(el=>({
  visit:{...el.dataset},focus:document.activeElement.dataset.focus,
  identityColour:getComputedStyle(el.querySelector('.trace-selected small')).color,
  panel:el.querySelector('.trace-tabs [aria-pressed=true]')?.textContent,
  trail:el.querySelector('.trace-trail').innerText,scroll:el.querySelector('.trace-reader').scrollTop
}))

async function setup(t){
  const root=await mkdtemp(resolve(tmpdir(),'multiverse-restart-'))
  const server=createServer().listen(0,'127.0.0.1')
  await once(server,'listening')
  const port=server.address().port
  await new Promise(ok=>server.close(ok))
  const origin='http://127.0.0.1:'+port
  const errors=[],contexts=new Set()
  let client
  async function restart(){
    await client?.close()
    client=new Client({name:'independent-test-client',version:'1'})
    await client.connect(new StdioClientTransport({command:process.execPath,
      args:[cmd,'--sidecar','--port',String(port)],env:{},stderr:'pipe'}))
  }
  t.after(async()=>{
    for(const c of contexts)await c.close()
    await client?.close()
    await rm(root,{recursive:true,force:true})
    assert.deepEqual(errors,[])
  })
  await restart()
  async function call(name,args={},refused=false){
    const r=await client.callTool({name:'multiverse_sidecar_'+name,arguments:args})
    assert.equal(!!r.isError,refused,r.content[0]?.text)
    return r.structuredContent
  }
  async function open(profile,pair=true){
    const engine=process.env.MV_SIDECAR_WEBKIT?webkit:chromium
    const context=await engine.launchPersistentContext(resolve(root,profile),{
      headless:true,reducedMotion:'reduce',viewport:{width:1280,height:820},
      executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
    contexts.add(context)
    context.on('close',()=>contexts.delete(context))
    const p=context.pages()[0]??await context.newPage()
    p.setDefaultTimeout(5000)
    p.on('pageerror',e=>errors.push(e.message))
    const wire=[]
    p.on('request',r=>{
      if(!r.url().startsWith(origin+'/'))errors.push('Non-local request')
      if(r.method()==='POST')wire.push(r.postDataJSON())
    })
    await p.goto(pair?(await call('open')).url:origin)
    await p.getByLabel('Project file').setInputFiles(file)
    await button(p,'Trace').waitFor()
    return {p,wire,d:dialog(p),close:()=>context.close()}
  }
  return {open,call,restart,origin}
}

for(const oil of [false,true])test('T-025 · two private profiles, fresh process and receipt expiry · '+(oil?'oil':'two origins'),async t=>{
  const {open,call,restart}=await setup(t)
  const profiles=['one','two'],places=[],receipts=[]
  for(const [i,profile] of profiles.entries()){
    const {p,d,close,wire}=await open(profile)
    if(oil)await p.getByLabel('Application').selectOption('delivery-review')
    await press(p,'Trace')
    if(!oil){
      await visit(d,'One record, two origins')
      await visit(d,i?'Go straight there':'Follow the layers')
    }
    await visit(d,oil&&!i?'Agree a credit':'Ledger proposal')
    await press(d,'Share selection')
    await ready(d,'Selection shared')
    const a=await call('selection')
    const receipt=i?await call('cite',{id:a.id,index:0}):undefined
    if(receipt)await button(d,'Follow').waitFor()
    receipts.push({id:a.id,receipt})
    if(!i)await press(d,'Keep')
    if(i)await press(d,'Path')
    const stage=d.locator('.trace-stage')
    await stage.press(i?'-':'+')
    await stage.press(i?'ArrowRight':'ArrowLeft')
    if(!i)await d.locator('.trace-reader').evaluate(r=>r.scrollTop=71)
    const before=await inspect(d)
    assert.equal(before.visit.zoom,i?'0.8':'1.2')
    assert.equal(before.focus,'canvas')
    assert.equal((await storage(p)).length,0)
    await press(d,'Save place')
    assert.ok(await button(d,'Remember here').evaluate(b=>getComputedStyle(b).backgroundColor!=='rgba(0, 0, 0, 0)'))
    await press(d,'Remember here')
    await ready(d,'Place saved in this browser profile.')
    const records=await storage(p)
    assert.equal(records.length,1)
    for(const secret of [a.id,receipt?.receipt,'Bearer ','"token"','"evidence":','"log":',file].filter(Boolean))
      assert.ok(!records[0][1].includes(secret))
    assert.deepEqual(wire.filter(m=>!['poll','ack'].includes(m.type)).map(m=>m.type),[undefined,'share'])
    places.push({before,records,point:a.point})
    await close()
    await restart()
  }
  const clean=await open('clean',false)
  await press(clean.p,'Trace')
  await press(clean.d,'Save place')
  await button(clean.d,'Remember here').waitFor()
  assert.deepEqual(await storage(clean.p),[])
  await press(clean.d,'Close trace')
  assert.equal(await button(clean.p,'Resume').count(),0)
  await clean.close()
  for(const i of [1,0]){
    const {p,d,wire,close}=await open(profiles[i])
    const {before,records,point}=places[i]
    if(i)await button(p,'Resume').click()
    else await press(p,'Resume')
    await d.waitFor()
    const restored=await inspect(d)
    assert.deepEqual(restored,before)
    assert.deepEqual(await storage(p),records)
    await press(d,'Navigation log')
    const journal=await p.getByLabel('Log text').inputValue()
    const entries=journal.split('\n').filter(line=>/^#\d+ /.test(line))
    assert.equal(entries.length,2)
    assert.match(entries[0],/^#1 .* Open review\b/)
    assert.match(entries[1],/^#2 .* Open Trace\b/)
    await press(p,'Close log')
    assert.equal(await button(d,'Follow').count(),0)
    assert.equal(await button(d,'Withdraw').count(),0)
    assert.deepEqual(wire.filter(m=>m.type&&m.type!=='poll'),[])
    await call('selection',{},true)
    const {id,receipt}=receipts[i]
    if(receipt)await call('show',receipt,true)
    else await call('cite',{id,index:0},true)
    await press(d,'Share selection')
    await ready(d,'Selection shared')
    const fresh=await call('selection')
    assert.notEqual(fresh.id,id)
    assert.equal(fresh.project,sha(original))
    assert.deepEqual(fresh.point,point)
    assert.doesNotMatch(JSON.stringify(fresh),/private-trace|"kept"|"scroll"|"zoom"/)
    await press(d,'Back')
    const back=await d.locator('.trace-selected h2').innerText()
    assert.equal(back,oil?'Review adjustments':i?'Go straight there':'Follow the layers')
    await press(d,'Close trace')
    assert.deepEqual(await readFile(file),original)
    if(process.env.MV_RECOVERY_PROOF){
      const proof={host:'MCP SDK over stdio',profile:profiles[i],project:fresh.project,place:sha(records[0][1]),
        before,restored,back,oldRequestRefused:true,disclosure:fresh.point,
        operations:wire.map(m=>m.type??'pair').filter(op=>op!=='poll')}
      await writeFile(resolve(process.env.MV_RECOVERY_PROOF,(oil?'oil':'ledger')+'-'+profiles[i]+'.json'),
        JSON.stringify(proof,null,2)+'\n',{flag:'wx'})
    }
    await close()
    await restart()
  }
})

test('T-025 · private removal, changed file, moved copy, denied writes and a stale tab',async t=>{
  const {open,origin}=await setup(t)
  const {p,d,close}=await open('owner',false)
  await press(p,'Trace')
  await visit(d,'One record, two origins')
  await press(d,'Save place')
  await press(d,'Remember here')
  await ready(d,'Place saved in this browser profile.')
  const good=await storage(p)
  await press(d,'Close trace')
  const stale=await p.context().newPage()
  stale.setDefaultTimeout(5000)
  await stale.goto(origin)
  const select=async data=>stale.getByLabel('Project file').setInputFiles({
    name:'moved.json',mimeType:'application/json',buffer:data})
  await select(Buffer.from(JSON.stringify({...project,id:'another-project'})))
  await press(stale,'Trace')
  await press(stale,'Save place')
  await button(stale,'Remember here').waitFor()
  await press(stale,'Close trace')
  assert.equal(await button(stale,'Resume').count(),0)
  await stale.reload()
  await select(Buffer.from(JSON.stringify({...project,name:'different copy'})))
  await stale.getByText(/different file/i).waitFor()
  assert.equal(await button(stale,'Resume').count(),0)
  assert.deepEqual(await storage(stale),good)
  await stale.reload()
  await select(await readFile(file))
  await press(stale,'Resume')
  const other=dialog(stale)
  await other.locator('.trace-stage').press('+')
  await press(other,'Save place')
  await stale.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('denied')}})
  await press(other,'Replace my place')
  await other.getByText(/save failed/i).waitFor()
  assert.deepEqual(await storage(stale),good)
  await press(p,'Forget place')
  await press(p,'Cancel')
  assert.deepEqual(await storage(p),good)
  await press(p,'Forget place')
  await press(p,'Confirm forget')
  await ready(p,'Place forgotten.')
  await press(other,'Replace my place')
  await other.getByText(/changed in another tab/i).waitFor()
  await press(other,'Sources')
  await other.locator('.trace-stage').press('ArrowRight')
  await press(other,'Close trace')
  assert.equal(await button(stale,'Resume').count(),0)
  await stale.close()
  assert.deepEqual(await storage(p),[])
  await close()
  const again=await open('owner',false)
  await press(again.p,'Trace')
  await press(again.d,'Save place')
  await button(again.d,'Remember here').waitFor()
  assert.deepEqual(await storage(again.p),[])
  await press(again.d,'Close trace')
  await again.p.evaluate(key=>localStorage.setItem(key,'{damaged'),good[0][0])
  await again.p.reload()
  await again.p.getByLabel('Project file').setInputFiles(file)
  await again.p.getByText(/Cannot verify this place/).waitFor()
  assert.equal(await button(again.p,'Resume').count(),0)
  assert.equal((await storage(again.p))[0][1],'{damaged')
  await press(again.p,'Forget place')
  await press(again.p,'Confirm forget')
  await press(again.p,'Trace')
  await press(again.d,'Save place')
  await press(again.d,'Remember here')
  await ready(again.d,'Place saved in this browser profile.')
  assert.equal((await storage(again.p)).length,1)
})

test('T-025 · resume an earlier revision over a different review and preserve its private draft',async t=>{
  const {open,call,restart}=await setup(t)
  const first=await open('reader',false)
  await first.p.getByLabel('Revision').selectOption({label:'Revision 4'})
  const revision=await first.p.getByLabel('Revision').inputValue()
  await press(first.p,'Trace')
  await first.d.locator('.trace-stage').press('+')
  const saved=await inspect(first.d)
  await press(first.d,'Save place')
  await press(first.d,'Remember here')
  await ready(first.d,'Place saved in this browser profile.')
  await press(first.d,'Close trace')
  await press(first.p,'Manage project')
  await press(first.p,'Close project')
  await press(first.p,'Forget')
  await press(first.p,'Forget shortcut')
  assert.equal((await storage(first.p)).length,1)
  await first.close()
  await restart()
  const {p,d,wire}=await open('reader')
  await p.getByLabel('Application').selectOption('delivery-review')
  const note='Keep this draft in the current review'
  await press(p,'Give feedback')
  await p.getByLabel('Your feedback').fill(note)
  await press(p,'Close')
  await press(p,'Resume')
  await d.waitFor()
  assert.equal(await d.getAttribute('data-review'),revision)
  assert.deepEqual(await inspect(d),saved)
  await call('selection',{},true)
  await press(d,'Close trace')
  assert.equal(await p.getByLabel('Application').inputValue(),'delivery-review')
  await press(p,'Give feedback')
  assert.equal(await p.getByLabel('Your feedback').inputValue(),note)
  assert.deepEqual(wire.filter(m=>m.type&&m.type!=='poll'),[])
  assert.ok(!JSON.stringify(await storage(p)).includes(note))
})

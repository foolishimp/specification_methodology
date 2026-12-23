// Real transport and browser. The SDK client stands in for the conversation host.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js'
import {chromium,webkit} from 'playwright'
import {exchange} from '../code/executive/sidecar/server.mjs'
import {point} from '../code/executive/sidecar/protocol.ts'
import {begin,choices,update} from '../code/executive/trace/trace.ts'
import {verifyWorkspace} from '../code/executive/project.ts'

const file=resolve('../../examples/self-evolution/challenge-project.json')
const sha=createHash('sha256').update(readFileSync(file)).digest('hex')
const cmd=process.env.MV_TEST_SIDECAR??resolve('code/executive/mcp/server.mjs')
const proof=process.env.MV_SIDECAR_PROOF
async function capture(p,name){
  if(proof)writeFileSync(resolve(proof,name+'.png'),await p.screenshot(),{flag:'wx'})
}
const button=(root,name)=>root.getByRole('button',{name,exact:true})
const press=(root,name)=>button(root,name).press('Enter')
const visit=(d,title)=>press(d.locator('.trace-list'),title)
const details=d=>d.locator('.trace-selected h2')
const read=async d=>d.evaluate(el=>{
  const a=document.activeElement
  return {state:{...el.dataset},focus:a.dataset.focus??a.getAttribute('aria-label')??a.tagName,
    trail:el.querySelector('.trace-trail').innerText,scroll:el.querySelector('.trace-reader').scrollTop,
    camera:el.querySelector('.trace-world').getBoundingClientRect().toJSON()}
})
async function host(t){
  const client=new Client({name:'stand-in',version:'1'})
  const wire=new StdioClientTransport({command:process.execPath,args:[cmd,'--sidecar','--expect-project',sha],env:{},stderr:'pipe'})
  t.after(()=>client.close())
  await client.connect(wire)
  assert.deepEqual((await client.listTools()).tools.map(t=>t.name).sort(),
    ['cite','open','selection','show'].map(n=>'multiverse_sidecar_'+n))
  return async(name,args={},refused=false)=>{
    const r=await client.callTool({name:'multiverse_sidecar_'+name,arguments:args})
    assert.equal(!!r.isError,refused,r.content[0]?.text)
    return r.structuredContent
  }
}
async function session(t,width=1280,start=true){
  const call=await host(t)
  const browser=await (process.env.MV_SIDECAR_WEBKIT?webkit.launch():
    chromium.launch({executablePath:process.env.CHROMIUM_PATH}))
  const p=await browser.newPage({viewport:{width,height:880},reducedMotion:'reduce'})
  p.setDefaultTimeout(5000)
  const issues=[]
  p.on('pageerror',e=>issues.push(e.message))
  p.on('request',r=>{if(!r.url().startsWith('file:')&&new URL(r.url()).hostname!=='127.0.0.1')issues.push(r.url())})
  await p.addInitScript(()=>{
    window.writes=[]
    document.addEventListener('click',event=>{
      if(event.target.closest('.sc-follow'))window.followFrom=document.activeElement
    },true)
    for(const k of ['clear','removeItem','setItem'])Storage.prototype[k]=()=>window.writes.push(k)
  })
  t.after(async()=>{
    const writes=await p.evaluate(()=>window.writes)
    await browser.close()
    assert.deepEqual({issues,writes},{issues:[],writes:[]})
  })
  const connect=async()=>{
    const {url}=await call('open')
    await p.goto(url)
    await button(p,'Open project').waitFor()
    assert.equal(new URL(p.url()).hash,'')
    await p.getByLabel('Project file').setInputFiles(file)
    await button(p,'Trace').waitFor()
    return url
  }
  const url=start?await connect():(await call('open')).url
  const d=p.getByRole('dialog',{name:'Trace evidence'})
  const selection=async()=>{
    await press(d,'Share selection')
    await d.getByText('Selection shared',{exact:true}).waitFor()
    return call('selection')
  }
  return {p,d,call,connect,selection,url}
}

test('T-024 · session lifetime, superseded messages and one-use permissions',async()=>{
  let time=0
  const broker=exchange(sha,()=>time)
  const project=await verifyWorkspace(JSON.parse(readFileSync(file,'utf8')))
  const h=project.applications.find(h=>h.reviews[0].brief.id==='delivery-review')
  const start=begin(h.reviews.find(r=>r.id===h.current),h.step)
  const credit=choices(start).find(c=>c.ref.item==='credit')
  const selected=point(update(start,{type:'visit',key:credit.key}))
  const first=broker.open()
  time=120_001
  assert.throws(()=>broker.pair({key:first,project:sha}))
  const key=broker.open()
  assert.throws(()=>broker.pair({key,project:'0'.repeat(64)}))
  const auth='Bearer '+broker.pair({key,project:sha}).token
  assert.throws(()=>broker.pair({key,project:sha}))
  const send=m=>broker.receive(auth,m)
  const id=crypto.randomUUID(),share={type:'share',seq:1,id,point:selected}
  assert.throws(()=>send({...share,point:{...selected,log:'private'}}))
  assert.throws(()=>broker.receive('Bearer '+key,share))
  send(share)
  assert.throws(()=>send({type:'follow',id}))
  const receipt=broker.cite({id,index:0})
  assert.throws(()=>broker.cite({id,index:0}))
  send({type:'withdraw',seq:2})
  assert.throws(()=>send(share))
  assert.throws(()=>broker.show(receipt))
  assert.throws(()=>broker.selection())
  send({...share,id:crypto.randomUUID(),seq:3})
  time+=30_001
  assert.throws(()=>broker.selection())
  assert.throws(()=>broker.pair({key,project:sha}))
  broker.pair({key:broker.open(),project:sha})
  assert.throws(()=>send({type:'poll'}))
  assert.throws(()=>broker.selection())
})

test('T-024 · a lost connection drops pending display, keeps local navigation and refuses a stale tool result',async t=>{
  const {d,p,call,selection}=await session(t,320)
  await press(p,'Trace')
  await visit(d,'One record, two origins')
  const a=await selection()
  await p.route('**/session',route=>route.abort())
  await d.getByText('Connection lost',{exact:true}).waitFor()
  await visit(d,'Go straight there')
  await visit(d,'Ledger proposal')
  assert.equal(await details(d).innerText(),'Ledger proposal')
  // No successful host result without a fresh acknowledgement by this tab.
  await call('cite',{id:a.id,index:0},true)
  await call('selection',{},true)
  assert.equal(await p.getByRole('dialog',{name:'Cited evidence'}).count(),0)
  assert.equal(await button(d,'Share selection').count(),0)
  await press(d,'Back')
  assert.equal(await details(d).innerText(),'Go straight there')
})

test('T-024 · a withdrawal in flight cancels a request awaiting the canvas',async t=>{
  const {p,d,call,selection}=await session(t)
  await press(p,'Trace')
  await visit(d,'One record, two origins')
  const a=await selection()
  let resume
  const hold=new Promise(ok=>{resume=ok})
  await p.route('**/session',async route=>{
    if(route.request().postDataJSON().type==='poll')await hold
    await route.continue()
  })
  const delayed=call('cite',{id:a.id,index:0},true)
  await press(d,'Withdraw')
  await d.getByText('Share withdrawn',{exact:true}).waitFor()
  resume()
  await delayed
  await call('selection',{},true)
  assert.equal(await button(d,'Follow').count(),0)
})

for(const oil of [false,true]){
  test('T-024 · pointer Follow and Back · '+(oil?'oil':'construction'),async t=>{
    const {d,p,call}=await session(t,oil?1280:375)
    if(oil)await p.getByLabel('Application').selectOption('delivery-review')
    await button(p,'Trace').click()
    const go=title=>button(d.locator('.trace-list'),title).click()
    if(oil)await go('Agree a credit')
    else{
      await go('One record, two origins')
      await go('Follow the layers')
      await go('Ledger proposal')
    }
    await button(d,'Share selection').click()
    await d.getByText('Selection shared',{exact:true}).waitFor()
    const a=await call('selection')
    await button(d,'Back').click()
    if(!oil){await button(d,'Back').click();await go('Go straight there')}
    await go('Ledger proposal')
    await button(d,'Zoom in').click()
    const before=await read(d)
    const focus=await p.evaluateHandle(()=>document.activeElement)
    await call('cite',{id:a.id,index:0})
    await button(d,'Follow').waitFor()
    assert.ok(await focus.evaluate(node=>node===document.activeElement))
    assert.deepEqual(await read(d),before)
    await button(d,'Follow').click()
    const dialog=p.getByRole('dialog',{name:'Cited evidence'})
    await dialog.waitFor()
    assert.ok((await dialog.innerText()).includes(a.point.title))
    await button(dialog,'Back').click()
    await dialog.waitFor({state:'hidden'})
    assert.ok(await p.evaluate(()=>!!window.followFrom&&document.activeElement===window.followFrom))
    const after=await read(d)
    assert.deepEqual(after,{...before,focus:after.focus})
  })
}
for(const oil of [false,true]){
  test('T-024 · delayed citation, one guided visit and exact keyboard Back · '+(oil?'oil':'construction'),async t=>{
    const {p,d,call,selection}=await session(t,oil?390:1280)
    const example=oil?'oil':'construction'
    await call('selection',{},true)
    if(oil)await p.getByLabel('Application').selectOption('delivery-review')
    await press(p,'Trace')
    if(oil)await visit(d,'Agree a credit')
    else{
      await visit(d,'One record, two origins')
      await visit(d,'Follow the layers')
      await visit(d,'Ledger proposal')
    }
    const a=await selection()
    await capture(p,example+'-1-shared')
    assert.equal(a.project,sha)
    assert.equal(a.point.via.title,oil?'Review adjustments':'Follow the layers')
    assert.equal(a.point.ref.item,oil?'credit':'batch')
    assert.deepEqual(Object.keys(a).sort(),['id','point','project'])
    assert.deepEqual(Object.keys(a.point).sort(),['app','basis','evidence','ref','review','revision','summary','title','via'])
    await press(d,'Back')
    if(!oil){await press(d,'Back');await visit(d,'Go straight there')}
    await visit(d,'Ledger proposal')
    assert.equal(await details(d).innerText(),'Ledger proposal')
    const camera=d.locator('.trace-stage')
    await camera.press('+')
    await camera.press('ArrowLeft')
    await d.locator('.trace-reader').evaluate(r=>r.scrollTop=82)
    const b=await read(d)
    const focus=await p.evaluateHandle(()=>document.activeElement)
    assert.ok(Number(b.state.zoom)>1&&Number(b.state.x)!==0)
    assert.deepEqual(await call('selection'),a)
    await call('cite',{id:a.id,index:77},true)
    const receipt=await call('cite',{id:a.id,index:0})
    await d.getByText('Evidence ready',{exact:true}).waitFor()
    const note=d.getByRole('region',{name:'Conversation connection'})
    assert.match(await note.innerText(),new RegExp(a.point.via.title))
    assert.ok((await note.innerText()).includes(a.point.title))
    assert.deepEqual(await read(d),b)
    assert.ok(await focus.evaluate(node=>node===document.activeElement))
    await capture(p,example+'-2-ready')
    await call('show',{...receipt,receipt:a.id},true)
    if(oil)await press(note,'Follow')
    else await call('show',receipt)
    const view=p.getByRole('dialog',{name:'Cited evidence'})
    await view.waitFor()
    assert.ok((await view.innerText()).includes(a.point.evidence[0].detail))
    assert.ok((await view.innerText()).includes(a.point.via.title))
    assert.ok(await view.evaluate(v=>v.scrollWidth<=v.clientWidth+1))
    await capture(p,example+'-3-follow')
    await call('show',receipt,true)
    await press(view,'Back')
    await view.waitFor({state:'hidden'})
    if(oil)assert.ok(await button(note,'Revisit').evaluate(e=>e===document.activeElement))
    else assert.ok(await focus.evaluate(node=>node===document.activeElement))
    const after=await read(d)
    assert.deepEqual(after,{...b,focus:oil?after.focus:b.focus})
    await capture(p,example+'-4-back')
    if(proof)writeFileSync(resolve(proof,example+'.json'),JSON.stringify({
      host:'MCP SDK stand-in',selection:a,before:b,after,
      action:oil?'Follow':'multiverse_sidecar_show',receipt
    },null,2)+'\n',{flag:'wx'})
    assert.ok(await d.evaluate(v=>v.scrollWidth<=v.clientWidth+1))
    await press(note,'Revisit')
    await view.waitFor()
    await view.press('Escape')
    await view.waitFor({state:'hidden'})
    assert.ok(await button(note,'Revisit').evaluate(e=>e===document.activeElement))
    assert.deepEqual(await read(d),{...after,focus:'BUTTON'})
    await call('show',receipt,true)
    await press(d,'Withdraw')
    await d.getByText('Share withdrawn',{exact:true}).waitFor()
    assert.equal(await button(note,'Revisit').count(),0)
    await press(d,'Back')
    assert.equal(await details(d).innerText(),oil?'Review adjustments':'Go straight there')
  })
}

test('T-024 · withdrawal, changed revision, stale consent, disconnect and fresh pairing',async t=>{
  const {p,d,call,connect,selection,url}=await session(t)
  await call('open',{},true)
  const origin=new URL(url).origin
  const stolen=await fetch(origin+'/pair',{method:'POST',headers:{Origin:'https://invalid.test',
    'Content-Type':'application/json'},body:JSON.stringify({key:new URL(url).hash.slice(1),project:sha})})
  assert.equal(stolen.status,403)
  await press(p,'Trace')
  await visit(d,'One record, two origins')
  const first=await selection()
  await press(d,'Withdraw')
  await d.getByText(/Share withdrawn/).first().waitFor()
  await call('cite',{id:first.id,index:0},true)
  const second=await selection()
  const r=await call('cite',{id:second.id,index:0})
  await press(d,'Close trace')
  await p.getByLabel('Revision').selectOption({label:'Revision 4'})
  await call('show',r,true)
  await call('selection',{},true)
  await p.getByLabel('Revision').selectOption({label:'Revision 5'})
  await press(p,'Trace')
  await visit(d,'One record, two origins')
  const third=await selection()
  await press(d,'Disconnect')
  await d.getByText(/Disconnected/).first().waitFor()
  await call('cite',{id:third.id,index:0},true)
  await p.goto('about:blank')
  await connect()
  await call('selection',{},true)
  await call('show',r,true)
  await press(p,'Trace')
  await d.waitFor()
  assert.equal(await details(d).innerText(),'Where should Back take me?')
  assert.equal(await p.getByRole('dialog',{name:'Cited evidence'}).count(),0)
})

const example='Explore Multiverse and oil'
const other=resolve('../../examples/self-evolution/project.json')
const choose=(p,path)=>p.getByLabel('Project file').setInputFiles(path)
const manage=p=>press(p,'Manage project')
const visibleStatus=(p,text)=>p.locator('.sc-status').filter({hasText:text}).waitFor()

test('T-024 · the standalone file opens the real example without a link or a network',async t=>{
  const {p}=await session(t,360,false)
  const {pathToFileURL}=await import('node:url')
  const requests=[]
  p.on('request',r=>{if(!r.url().startsWith('file:'))requests.push(r.url())})
  await p.goto(pathToFileURL(process.env.MV_TEST_SIDECAR?resolve(cmd,'../sidecar.html'):resolve('dist/sidecar.html')).href)
  await press(p,example)
  await visibleStatus(p,'Local')
  await press(p,'Trace')
  await visit(p,'One record, two origins')
  assert.equal(await button(p,'Share selection').count(),0)
  await press(p,'Close trace')
  await p.getByLabel('Application').selectOption('delivery-review')
  await press(p,'Trace')
  await visit(p,'Agree a credit')
  assert.equal(await details(p).innerText(),'Agree a credit')
  assert.deepEqual(requests,[])
})

test('T-024 · reject wrong project, retry the pin, cancel replacement, then switch and forget',async t=>{
  const {p,url,call}=await session(t,375,false)
  const messages=[]
  p.on('request',r=>{if(r.url().endsWith('/pair'))messages.push(r.postDataJSON())})
  await p.goto(url)
  await choose(p,other)
  await p.getByRole('alert').filter({hasText:'different project'}).waitFor()
  await press(p,example)
  await visibleStatus(p,'Conversation connected')
  await p.getByLabel('Revision').selectOption({label:'Revision 4'})
  await manage(p)
  await choose(p,file)
  await p.getByRole('alert').filter({hasText:'already open'}).waitFor()
  assert.equal(await button(p,'Switch project').count(),0)
  await choose(p,{name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{"unfinished"')})
  await p.getByRole('alert').filter({hasText:'project JSON'}).waitFor()
  await choose(p,other)
  await button(p,'Switch project').waitFor()
  assert.ok(await button(p,'Switch project').evaluate(el=>el===document.activeElement))
  await p.keyboard.press('Escape')
  assert.ok(await button(p,'Manage project').evaluate(el=>el===document.activeElement))
  assert.equal(await p.getByLabel('Revision').locator('option:checked').innerText(),'Revision 4')
  await call('open',{},true)
  await manage(p)
  await choose(p,other)
  await press(p,'Switch project')
  await visibleStatus(p,'Local')
  await manage(p)
  await press(p,'Close project')
  await press(p,'Reopen project.json')
  await visibleStatus(p,'Local')
  await manage(p)
  await press(p,'Close project')
  await press(p,'Forget')
  await press(p,'Cancel')
  await button(p,'Reopen project.json').waitFor()
  await press(p,'Forget')
  await press(p,'Forget shortcut')
  await p.getByText('Shortcut forgotten.',{exact:true}).waitFor()
  assert.equal(await button(p,'Reopen project.json').count(),0)
  assert.deepEqual(messages.map(m=>Object.keys(m).sort()),[['key','project'],['key','project']])
  assert.equal(messages[1].project,sha)
  assert.equal(await p.evaluate(()=>document.body.scrollWidth<=innerWidth+1),true)
})

test('T-024 · superseded invitation can open locally and reconnect in place without a new share',async t=>{
  const {p,d,url,call}=await session(t,1280,false)
  const fresh=await call('open')
  await p.goto(url)
  await press(p,example)
  await press(p,'Explore locally')
  await visibleStatus(p,'Local')
  await press(p,'Trace')
  await visit(d,'One record, two origins')
  const before=await read(d)
  await p.goto(fresh.url)
  await press(d,'Connect to conversation')
  await d.getByText('Nothing shared',{exact:true}).waitFor()
  assert.equal(new URL(p.url()).hash,'')
  assert.deepEqual((await read(d)).state,before.state)
  await call('selection',{},true)
})

test('T-024 · use the last verified folder, handle cancel, changed bytes and lost access',async t=>{
  const {p,url}=await session(t,900,false)
  await p.addInitScript(([project,other])=>{
    window.picks=[]
    const handle={name:'chosen.json',getFile:async()=>{
      if(window.pick==='moved')throw new DOMException('gone','NotFoundError')
      return new File([window.pick==='changed'?other:project],'chosen.json')
    }}
    window.showOpenFilePicker=async opts=>{
      window.picks.push([opts.id,opts.startIn===handle])
      if(window.pick==='cancel')throw new DOMException('closed','AbortError')
      if(window.pick==='blocked')throw new DOMException('denied','SecurityError')
      return [handle]
    }
  },[readFileSync(file,'utf8'),readFileSync(other,'utf8')])
  await p.goto(url)
  await press(p,'Open project')
  await visibleStatus(p,'Conversation connected')
  await manage(p)
  await p.evaluate(()=>window.pick='cancel')
  await press(p,'Open project')
  assert.deepEqual(await p.evaluate(()=>window.picks),[['multiverse-project',false],['multiverse-project',true]])
  assert.equal(await p.getByRole('alert').count(),0)
  await press(p,'Close project')
  for(const [state,reason] of [['changed','changed'],['moved','locate']]){
    await p.evaluate(value=>window.pick=value,state)
    await press(p,'Reopen chosen.json')
    await p.getByRole('alert').filter({hasText:reason}).waitFor()
    assert.equal(await button(p,'Trace').count(),0)
  }
  await p.evaluate(()=>window.pick='blocked')
  await press(p,'Open project')
  await p.getByRole('alert').filter({hasText:'standard'}).waitFor()
  const picking=p.waitForEvent('filechooser')
  await press(p,'Open project')
  await (await picking).setFiles(file)
  await visibleStatus(p,'Local')
})

// Run from app_builder with the checkout environment. Nothing is written to the
// original trial. Each altered expression lives in one separate Node process.
import assert from 'node:assert/strict'
import {fork,spawnSync} from 'node:child_process'
import {once} from 'node:events'
import {readFileSync} from 'node:fs'
import {registerHooks,createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'

const base=new URL('../../../build_tenants/main/studies/world-canvas/trial/',import.meta.url)
const file=name=>new URL(name,base)
const load=name=>import(file(name))
const self=fileURLToPath(import.meta.url)
const {chromium}=createRequire(file('spatial.test.mjs'))('playwright')
const retained=JSON.parse(readFileSync(file('evidence-v4.0.0-beta.4.json')))
function verify(){
  for(const [path,hash] of Object.entries(retained.inputs))
    assert.equal(createHash('sha256').update(readFileSync(file(path))).digest('hex'),hash,path)
}
function substitute(name,before,after){
  const target=file(name).href
  let changes=0
  registerHooks({load(url,context,next){
    const result=next(url,context)
    if(url!==target)return result
    const original=readFileSync(file(name),'utf8')
    assert.equal(original.split(before).length,2)
    changes++
    return {...result,source:original.replace(before,after)}
  }})
  return ()=>assert.equal(changes,1)
}
const latest={position:'latest',id:'checking',window:{x:-1,y:-1,w:3,h:3}}
async function http(url,query){
  const res=await fetch(url+'read?'+encodeURIComponent(JSON.stringify(query)),{signal:AbortSignal.timeout(5000)})
  const data=await res.text()
  return {status:res.status,bytes:Buffer.byteLength(data),answer:res.ok?JSON.parse(data).reply.answer:null}
}

// F1. Six unchanged commands. Record completion offsets from the start of
// the timer in the owner process. No test of wall-clock equality is implied.
async function clock(){
  const {owner}=await load('owner.mjs')
  const {serve}=await load('server.mjs')
  const {digest}=await load('grid.mjs')
  const project=owner(),server=await serve(project.source)
  process.send(server.url)
  await once(process,'message')
  const commits=[],start=performance.now()
  await new Promise((resolve,reject)=>{
    const timer=setInterval(async ()=>{
      try{
        await project.tick()
        commits.push(Math.round((performance.now()-start)*10)/10)
        if(commits.length===6){clearInterval(timer);resolve()}
      }catch(e){clearInterval(timer);reject(e)}
    },250)
  })
  const report=project.audit()
  assert.equal(report.commits.length,6)
  process.send({ms:commits,readsAtFinish:report.reads,history:digest(report.commits)})
  await once(process,'message')
  await server.close()
  process.disconnect()
}
async function poll(continuous){
  const task=fork(self,['clock'],{stdio:['ignore','ignore','inherit','ipc']})
  const signal=AbortSignal.timeout(20000)
  const exited=once(task,'exit')
  try{
    const [url]=await once(task,'message',{signal})
    let done=false
    const result=once(task,'message',{signal}).then(([report])=>{done=true;return report})
    task.send('start')
    if(continuous)while(!done)assert.equal((await http(url,latest)).status,200)
    const record=await result
    assert.equal(record.readsAtFinish>0,continuous)
    task.send('end')
    assert.equal((await exited)[0],0)
    return record
  }finally{if(task.exitCode===null)task.kill()}
}

// F2. Vary only the length of the command list. Keep the same grant, viewport,
// byte budget, read implementation, six-command prefix and placement count.
async function history(){
  const checked=substitute('owner.mjs','export function buildings(project)',
    "commands.push(...Array.from({length:54},(_,i)=>wind('east-u1',i%2?'5':'6')))\nexport function buildings(project)")
  const {owner}=await load('owner.mjs')
  checked()
  const {serve}=await load('server.mjs')
  const {bind}=await load('read.mjs')
  const project=owner(),session=bind(project.source),server=await serve(project.source,session)
  const samples=[]
  try{
    for(let n=1;n<=60;n++){
      await project.tick()
      const {status,bytes,answer}=await http(server.url,latest)
      if(status===200){
        assert.equal(answer.confirmed.through,n)
        assert.equal(answer.facts.length,n)
        samples.push({n,status,bytes,items:answer.view.items.length,facts:answer.facts.length})
      }else{
        assert.equal(status,400)
        assert.throws(()=>session.observe(latest),/Reply exceeds budget/)
        samples.push({n,status,reason:'Reply exceeds budget'})
      }
    }
    const report=project.audit()
    assert.equal(report.commits.length,60)
    assert.equal(report.evaluations,3)
    const early=await http(server.url,{...latest,position:6})
    assert.equal(early.answer.confirmed.through,6)
    const first=samples.findIndex(s=>s.status===400)
    assert.ok(first>6&&samples.slice(first).every(s=>s.status===400))
    return {evaluations:report.evaluations,originalSixStillReadable:early.status,
      firstRefusal:samples[first].n,observations:samples}
  }finally{await server.close()}
}

// F3. The smallest permitted rectangle cannot be subdivided further.
async function stacked(){
  const {staticSource}=await load('catalogue.mjs')
  const {serve}=await load('server.mjs')
  const positions=Array.from({length:17},(_,n)=>({x:0,y:0,id:'p'+n}))
  const service=await serve(staticSource(positions))
  const query={id:'stack',position:null,window:{x:0,y:0,w:1,h:1}}
  try{
    const {answer}=await http(service.url,query)
    assert.deepEqual(answer.view,{kind:'summary',crowded:true,items:[{...query.window,count:17}]})
    const known=await http(service.url,{...query,window:{...query.window,target:'p16'}})
    assert.deepEqual(known.answer.view.items,[positions[16]])
    const wide=await http(service.url,{...query,window:{...query.window,w:9}})
    assert.equal(wide.status,400)
    return {smallest:answer.view,byKnownId:known.status,nineAcross:wide.status}
  }finally{await service.close()}
}

async function graph(){
  const {prepare,execute}=await load('../viewport/builder.mjs')
  const run=execute(await prepare(),'original')
  assert.equal(run.pins.uri,retained.builder.uri)
  return run
}
// F4. Open Method sections through the pane before and after a catalogue
// change. The changed graph is synthetic. No installed Method file is edited.
async function restart(){
  const {catalogue,staticSource}=await load('catalogue.mjs')
  const {serve}=await load('server.mjs')
  const run=await graph(),before=catalogue(run)
  const changed={...run,sections:run.sections.slice(1),frames:run.frames.map(f=>({
    ...f,inputs:f.inputs.filter(x=>x.ref!==run.sections[0].id)}))}
  const browser=await chromium.launch()
  const id=before.find(p=>p.title===run.sections[3].title).id
  async function visit(places){
    const server=await serve(staticSource(places))
    const page=await browser.newPage()
    try{
      page.setDefaultTimeout(6000)
      await page.goto(server.url)
      await page.locator('[data-place]').first().waitFor()
      const arrived=page.waitForResponse(res=>res.url().startsWith(server.url+'read?')&&
        JSON.parse(decodeURIComponent(res.url().split('?')[1])).window.x===5)
      await page.getByRole('button',{name:'Method sections'}).first().click()
      const res=await arrived
      assert.equal(res.status(),200)
      const {view,question}=(await res.json()).reply.answer
      assert.deepEqual(question.window,{x:5,y:0,w:4,h:4})
      const row=view.items.find(p=>p.id===id)
      await page.locator('[data-place="'+id+'"]').first().waitFor()
      return {x:row.x,y:row.y}
    }finally{await page.close();await server.close()}
  }
  try{
    const positions={before:await visit(before),fresh:await visit(catalogue(changed)),
      saved:await visit(catalogue(changed,before))}
    assert.deepEqual(positions.before,positions.saved)
    assert.notDeepEqual(positions.before,positions.fresh)
    return {id,...positions}
  }finally{await browser.close()}
}
// F5. A deliberately wasteful implementation can enumerate the input
// separately from the proxy. Count each such access from outside the meter.
async function bypass(){
  globalThis.scans=[]
  const checked=substitute('grid.mjs','selected.flatMap(c=>c.slots.map(n=>table[n]))',
    '(globalThis.scans.push(0),placements.flatMap((p,n)=>{globalThis.scans[globalThis.scans.length-1]++;'+
    'return p.x>=x&&p.x<x+w&&p.y>=y&&p.y<y+h?[table[n]]:[]}).sort((a,b)=>a.y-b.y||a.x-b.x))')
  const {growth}=await load('spatial.test.mjs')
  const {results}=await load('verdict.mjs')
  checked()
  await growth(await graph())
  assert.deepEqual(globalThis.scans,[39,390,3900,100039])
  assert.ok(results[6]&&results[7])
  return {visits:globalThis.scans,trial:results}
}
function child(mode){
  const out=spawnSync(process.execPath,[self,mode],{timeout:90000,encoding:'utf8'})
  if(out.error)throw out.error
  assert.equal(out.status,0,out.stderr)
  return JSON.parse(out.stdout)
}
verify()
switch(process.argv[2]){
  case 'clock':await clock();break
  case 'history':console.log(JSON.stringify(await history()));break
  case 'scan':console.log(JSON.stringify(await bypass()));break
  default:{
    const report={inputs:Object.keys(retained.inputs).length,uri:retained.builder.uri,
      F2:child('history'),F3:await stacked(),F4:await restart(),F5:child('scan')}
    report.F1={zero:await poll(false),continuous:await poll(true)}
    assert.equal(report.F1.zero.history,report.F1.continuous.history)
    console.log(JSON.stringify(report,null,2))
  }
}
verify()

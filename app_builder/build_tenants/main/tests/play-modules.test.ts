import {test,type TestContext} from 'node:test'
import assert from 'node:assert/strict'
import {appendFileSync,copyFileSync,existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,symlinkSync,writeFileSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {current,legacy} from '../code/simulation/runner.ts'
import {builderPlan,sample} from '../code/simulation/builder.ts'
import {create,append} from '../code/simulation/history.ts'

const cli='code/simulation/modules/build.mjs'
function scratch(t:TestContext){
  const root=mkdtempSync(join(tmpdir(),'play-modules-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  return root
}
function run(cwd:string,...args:string[]){
  return execFileSync(process.execPath,args,{cwd,stdio:'pipe',encoding:'utf8',env:{}})
}
function copy(cwd:string,...names:string[]){
  for(const name of names){
    mkdirSync(dirname(resolve(cwd,name)),{recursive:true})
    copyFileSync(name,resolve(cwd,name))
  }
}
function isolated(t:TestContext){
  const root=scratch(t)
  const cwd=join(root,'build_tenants/main')
  mkdirSync(cwd,{recursive:true})
  symlinkSync(resolve('node_modules'),join(cwd,'node_modules'),'dir')
  return cwd
}
const read=(out:string,name:string)=>readFileSync(join(out,name),'utf8')
const digest=(data:string)=>createHash('sha256').update(data).digest('hex')

test('T-026 · check oil and handover in a checkout with no Builder queue, history or UI',t=>{
  const cwd=isolated(t)
  copy(cwd,'code/simulation/identity.mjs','code/projects/model.ts','../../examples/oil-power/models.json',
    'code/trade.ts','code/contracts.ts','code/simulation/schedule.ts',
    ...['delivery/check.mjs','delivery/case.ts','delivery/run.ts','delivery/pin.json',
      'handover/check.mjs','handover/model.ts','handover/player.ts','handover/pin.json'].map(p=>'code/simulation/'+p))
  const check=(entry:string,method:string)=>run(cwd,'--input-type=module','-e',
    'import { '+method+' } from "./code/simulation/'+entry+'/check.mjs"; '+method+'()')
  check('delivery','checkDelivery')
  check('handover','checkHandover')
  appendFileSync(join(cwd,'code/simulation/delivery/case.ts'),'\n// changed\n')
  assert.throws(()=>check('delivery','checkDelivery'),/exact rule revision/)
  check('handover','checkHandover')
})

test('T-026 · standalone modules reproduce the example, four pairings and the two installed runners',async t=>{
  const out=join(scratch(t),'all')
  run('.',cli,'--out',out)
  const original=read(out,'modules.json')
  const {modules}=JSON.parse(original)
  assert.deepEqual(Object.keys(modules),['compose','replay','queue-1','queue-2','view-1','view-2'])
  const result=JSON.parse(run(out,'check.mjs'))
  assert.equal(result.example,true)
  assert.equal(result.pairings.length,4)
  for(const item of result.pairings){
    assert.equal(item.difference,3)
    assert.equal(item.eligible,6)
  }
  assert.equal(result.rollback,true)
  const example=JSON.parse(read(out,'example.json'))
  const decision=run('.','code/simulation/example.mjs')
  assert.equal(example.source,digest(decision))
  assert.deepEqual(example.original,JSON.parse(decision).original.events)
  assert.deepEqual(example.branch,JSON.parse(decision).branch.run.events)
  const load=(name:string)=>import(pathToFileURL(join(out,name+'.mjs')).href)
  const replay=await load('replay')
  const plan=builderPlan(sample)
  for(const [i,installed] of [legacy,current].entries()){
    const runner=await load('queue-'+(i+1))
    assert.deepEqual(runner.implementation,installed.implementation)
    assert.equal(Boolean(runner.diagnose),i===1)
    let actual=create(plan,installed)
    for(const choice of ['step','step','accept','code','step','step','withhold'] as const){
      actual=append(actual,choice)
      assert.deepEqual(replay.restore(actual,plan,[runner]),actual)
    }
  }
  assert.throws(()=>run('.',cli,'--out',out))
  assert.equal(read(out,'modules.json'),original)
  appendFileSync(join(out,'queue-2.mjs'),'\nthrow Error("must not load")\n')
  assert.throws(()=>run(out,'check.mjs'),/Digest mismatch.*queue-2/)
  assert.equal(JSON.parse(run(out,'check.mjs','--example')).example,true)
})

test('T-026 · every capability builds alone from its declared sources and produces the same bytes',t=>{
  const root=scratch(t),out=join(root,'all')
  run('.',cli,'--out',out)
  const {modules}=JSON.parse(read(out,'modules.json'))
  const inputs:Record<string,string[]>={
    compose:['../projects/model.ts','builder.ts','contract.ts','parameters.ts'],
    replay:['contract.ts','replay.ts'],
    'queue-1':['contract.ts','pins.json','queue.ts','state.ts'],
    'queue-2':['contract.ts','diagnostics.ts','pins.json','queue.ts','state.ts'],
    'view-1':['projection.ts','state.ts'],
    'view-2':['projection.ts','state.ts']
  }
  for(const [name,paths] of Object.entries(inputs)){
    const cwd=isolated(t),one=join(root,name)
    const sources=paths.map(p=>join('code/simulation',p)).sort()
    assert.deepEqual(Object.keys(modules[name].sources),sources)
    for(const src of sources)assert.equal(modules[name].sources[src],digest(read('.',src)))
    copy(cwd,cli,'code/simulation/modules/README.md',...sources)
    if(name.startsWith('queue-'))copy(cwd,'code/simulation/identity.mjs')
    if(name==='replay')copy(cwd,'code/simulation/modules/check.mjs','code/simulation/modules/example.json')
    run(cwd,cli,'--only',name,'--out',one)
    assert.deepEqual(JSON.parse(read(one,'modules.json')).modules,{[name]:modules[name]})
    assert.equal(digest(read(one,name+'.mjs')),modules[name].digest)
    if(name==='replay')assert.equal(JSON.parse(run(one,'check.mjs','--example')).example,true)
    if(name==='queue-1'){
      appendFileSync(join(cwd,'code/simulation/queue.ts'),'\n// changed source\n')
      const wrong=join(root,'wrong')
      assert.throws(()=>run(cwd,cli,'--only',name,'--out',wrong),/Changed queue/)
      assert.equal(existsSync(wrong),false)
    }
  }
  assert.throws(()=>run('.',cli,'--only','unknown','--out',join(root,'unknown')))
  assert.equal(existsSync(join(root,'unknown')),false)
})

test('T-026 · a local capacity display revision can change and roll back without rebuilding consumers',t=>{
  const root=scratch(t),cwd=isolated(t)
  const out=join(root,'complete'),one=join(root,'one')
  run('.',cli,'--out',out)
  const check=()=>JSON.parse(run(out,'check.mjs'))
  const before=check()
  const manifest=JSON.parse(read(out,'modules.json'))
  const old=manifest.modules['view-2']
  const path='code/simulation/projection.ts'
  copy(cwd,cli,'code/simulation/modules/README.md',...Object.keys(old.sources))
  const source=read(cwd,path).replace('spare:view.limit-view.used','spare:Math.max(0,view.limit-view.used)')
  writeFileSync(join(cwd,path),source)
  run(cwd,cli,'--only','view-2','--out',one)
  const next=JSON.parse(read(one,'modules.json')).modules['view-2']
  assert.notEqual(next.digest,old.digest)
  const retained=read(out,'view-2.mjs')
  const select=(version:typeof old,code:string)=>{
    manifest.modules['view-2']=version
    writeFileSync(join(out,'modules.json'),JSON.stringify(manifest))
    writeFileSync(join(out,'view-2.mjs'),code)
    assert.deepEqual(check(),before)
  }
  select(next,read(one,'view-2.mjs'))
  select(old,retained)
})

test('T-026 · check a visibility prediction in isolation with no shipment case or runner',async t=>{
  const cwd=isolated(t)
  copy(cwd,cli,'code/simulation/visibility.ts','code/simulation/modules/VISIBILITY.md')
  const out=join(scratch(t),'isolated')
  run(cwd,cli,'--only','visibility-1','--out',out)
  const {modules}=JSON.parse(read(out,'modules.json'))
  assert.deepEqual(Object.keys(modules),['visibility-1'])
  const item=modules['visibility-1']
  assert.deepEqual(item.exports,['compareVisibility'])
  assert.deepEqual(Object.keys(item.sources),['code/simulation/visibility.ts'])
  assert.equal(item.digest,digest(read(out,'visibility-1.mjs')))
  const {compareVisibility}=await import(pathToFileURL(join(out,'visibility-1.mjs')).href)
  const q={format:'visibility/1',now:'09:05',rule:'immediate',reports:[]}
  assert.deepEqual(compareVisibility(q),{status:'missing',needs:'event'})
  const claim={kind:'event',source:'Test log',time:'09:00',known:'09:04'}
  const before=JSON.stringify(claim)
  const result=compareVisibility({...q,reports:[claim]})
  assert.deepEqual(result,{status:'different',established:'09:04',first:'09:00',expected:'09:00',observed:'09:04'})
  assert.equal(JSON.stringify(claim),before)
})

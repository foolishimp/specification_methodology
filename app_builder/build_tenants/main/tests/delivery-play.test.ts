import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {verifyWorkspace} from '../code/executive/project.ts'
import {binding,extract,source} from '../code/simulation/delivery/case.ts'
import {start,update,project,save,openRun,type Action} from '../code/simulation/delivery/run.ts'

const files=(name:string)=>JSON.parse(readFileSync(new URL('../../../examples/'+name+'.json',import.meta.url),'utf8'))
const act=(s:ReturnType<typeof start>,...actions:Action[])=>actions.reduce(update,s)
const seek=(at:number):Action=>({type:'seek',at})
const reviewer:Action={type:'role',name:'Reviewer'}
const operator:Action={type:'role',name:'Operator'}
const cut=update(start(),seek(2))
const branch=update(cut,{type:'fork'})

test('T-026 · bind exact oil flows to the distinct synthetic evidence and stop at drift',async()=>{
  const models=files('oil-power/models')
  assert.deepEqual(extract(models),source)
  const w=await verifyWorkspace(files('self-evolution/challenge-project'))
  const a=w.applications.find(a=>a.reviews[0].brief.id==='delivery-review')!
  for(const r of a.reviews)assert.ok(binding(r))
  assert.equal(binding(w.applications.find(h=>h!==a)!.reviews[0]),false)
  const r=structuredClone(a.reviews[0])
  r.brief.steps[0].sources=[]
  assert.equal(binding(r),false)
  const log=models.find(m=>m.id==='oil-log')
  log.items.find(i=>i.id==='entry').evidence[0].detail='18:00 · changed assumption'
  assert.throws(()=>extract(models))
  assert.throws(()=>extract(models.filter(m=>m.id!=='oil-deal')))
})

test('T-026 · the clock stops at 18:00 without leaking later observations or a hidden transfer',()=>{
  let s=update(start(),{type:'play'})
  const expired={type:'tick',generation:s.generation} as const
  s=update(s,expired)
  assert.equal(update(s,expired),s)
  s=update(s,{type:'tick',generation:s.generation})
  assert.equal(s.playing,false)
  assert.equal(project(s).now,'18:00')
  for(const role of [operator,reviewer]){
    const view=project(update(s,role))
    assert.doesNotMatch(JSON.stringify(view),/18:07|18:15/)
    assert.equal(view.events.length,role===operator?1:0)
    assert.equal(view.facts.transfer,role===operator?'17:55':undefined)
  }
  const recorded=project(update(s,seek(3)))
  assert.equal(recorded.events[0].known,'18:07')
  assert.equal(recorded.facts.transfer,'17:55')
  assert.equal(recorded.facts.acceptance,undefined)
  assert.deepEqual(project(act(s,seek(4),seek(2))),project(cut))
})

test('T-026 · use any term on the same record and withhold a missing verdict',()=>{
  const full=update(cut,seek(4))
  for(const [term,minutes] of [['transfer',-5],['recording',7],['acceptance',15],['unknown',null]] as const){
    assert.equal(project(update(full,{type:'term',term})).delta,minutes)
  }
  assert.equal(project(cut).delta,null)
  assert.equal(project(update(cut,{type:'term',term:'transfer'})).delta,null)
  assert.equal(project(act(cut,operator,{type:'term',term:'transfer'})).delta,-5)
})

test('T-026 · early entry leaves three minutes. Only a fresh, available, authorised reviewer can accept',()=>{
  assert.equal(project(branch).now,'17:57')
  assert.equal(project(branch).delta,-3)
  assert.equal(project(branch).comparison?.original.facts.transfer,undefined)
  assert.equal(project(update(branch,seek(4))).facts.acceptance,undefined)
  const yes={type:'accept'} as const,staff={type:'available'} as const,permission={type:'authorised'} as const
  for(const sequence of [[staff],[permission],[staff,permission,operator],[staff,permission,seek(0)]]){
    assert.equal(project(act(branch,...sequence,yes)).facts.acceptance,undefined)
  }
  const result=act(branch,staff,permission,seek(2),yes,{type:'term',term:'acceptance'})
  assert.equal(project(result).delta,0)
  assert.equal(project(result).facts.acceptance,'18:00')
  assert.equal(project(update(result,seek(1))).facts.acceptance,undefined)
  const original=act(result,{type:'track',name:'original'},seek(4))
  assert.equal(project(original).facts.acceptance,'18:15')
  assert.equal(project(update(original,{type:'discard'})).comparison,null)
  assert.equal(project(act(branch,seek(4),staff,permission,seek(2),yes)).facts.acceptance,undefined)
})

test('T-026 · imports restore a paused experiment, reject inconsistent history and never disclose future outcomes on rewind',()=>{
  const chosen=act(branch,{type:'available'},{type:'authorised'},{type:'accept'},{type:'play'})
  const file=save(chosen)
  const reopened=openRun(file)
  assert.equal(reopened.playing,false)
  assert.deepEqual(project(reopened),project(chosen))
  assert.doesNotMatch(JSON.stringify(project(update(reopened,seek(0)))),/17:57|18:07|18:15/)
  for(const mutate of [
    x=>x.branch.authorised=null,x=>x.branch.verified=true,x=>x.branch.accepted=0,
    x=>x.branch.available=4,x=>x.branch=null,x=>x.source.entry.time='17:59',
    x=>x.rules='fresh',x=>x.cursor=7,x=>x.role='System',x=>x.effect='post'
  ]){
    const data=JSON.parse(file)
    mutate(data)
    assert.throws(()=>openRun(JSON.stringify(data)),String(mutate))
  }
  assert.equal(save(chosen),file)
})

test('T-026 · standalone capabilities build without importing each other or the sidecar',async()=>{
  const {build}=await import('esbuild')
  const subsets=[
    ['../executive/embed/app.tsx',/retained\.json$|\/delivery\/|\/(Shipment|Terminal)\.tsx$/],
    ['ui/Shipment.tsx',/\/(builder|queue|state|player|history|Factory|Game)\.tsx?$/],
    ['ui/Game.tsx',/\/delivery\/|\/(Shipment|Terminal)\.tsx$/],
    ['ui/Board.tsx',/\/delivery\/|\/(builder|player|queue|state|history|Factory|Game|Shipment|Terminal)\.tsx?$/],
    ['delivery/run.ts',/\/ui\/|\/(queue|player|history)\.ts$/]
  ] as const
  for(const [file,excluded] of subsets){
    const {metafile}=await build({entryPoints:['code/simulation/'+file],bundle:true,write:false,metafile:true,
      jsx:'automatic',platform:'browser',packages:'external',logLevel:'silent'})
    for(const path of Object.keys(metafile.inputs)){
      assert.doesNotMatch(path,excluded,file+' depends on '+path)
      if(!file.startsWith('../'))assert.doesNotMatch(path,/\/executive\//)
    }
  }
})

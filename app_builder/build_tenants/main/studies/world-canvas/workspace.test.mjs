import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step,read} from './workspace.mjs'
import {harbour,nestedHarbour} from './examples.mjs'
import {encode,decode,worldOf,run,revise,modelFrom} from './candidate/machine.ts'

test('one historic application revision cannot name two different recorded definitions',()=>{
  const project=harbour(),source=project.apps[0]
  const altered=revise(source,'wind','power','value','15')
  const latest=revise(altered,'wind','power','value','20')
  const saved={...project,apps:[latest],runs:[run(source),run(altered)]}
  const file=JSON.parse(encode(saved))
  assert.equal(decode(encode(saved)).runs.length,2)
  file.runs[1].app.revision=source.revision
  assert.throws(()=>decode(JSON.stringify(file)),/definition disagree/)
})

test('the app and run stay fixed through all three perspectives and a spatial move',()=>{
  let s=fresh(harbour())
  assert.equal(s.project.runs.length,0)
  const send=m=>{s=step(s,m)}
  send({type:'run'})
  send({type:'seek',index:2})
  const {record,app,cursor}=read(s)
  for (const view of ['systems','timeline','world']) {
    send({type:'view',view})
    assert.equal(read(s).record,record)
    assert.deepEqual(read(s).cursor,cursor)
  }
  send({type:'move',id:app.units[0].id,x:-118423,y:88200})
  assert.equal(read(s).record,record)
  assert.equal(read(s).app.revision,app.revision)
  assert.equal(s.project.runs.length,1)
})

test('an application copy starts independently and a revision never inherits a result',()=>{
  let s=fresh(harbour())
  const send=m=>{s=step(s,m)}
  send({type:'run'})
  const original=read(s)
  send({type:'duplicate',id:'copy',name:'Second'})
  assert.ok(!read(s).record)
  send({type:'run'})
  send({type:'input',id:read(s).app.units[0].id,node:'power',key:'value',value:'12'})
  assert.ok(!read(s).record)
  send({type:'history',index:1})
  assert.ok(read(s).historic)
  assert.throws(()=>step(s,{type:'run'}))
  send({type:'activate',id:original.app.id})
  assert.equal(read(s).record,original.record)
  assert.equal(s.project.runs.length,2)
})

test('file round-trip restores both apps and their evidence paused, with no live authority',()=>{
  let s=step(fresh(harbour()),{type:'run'})
  s=step(s,{type:'saveModel',name:'New port',id:'saved'})
  const loaded=fresh(decode(encode(s.project)))
  assert.equal(loaded.project.runs.length,1)
  assert.deepEqual(loaded.project.runs[0].trace,s.project.runs[0].trace)
  assert.equal(loaded.project.library.at(-1).name,'New port')
  assert.equal(loaded.playing,false)
  assert.equal(loaded.project.apps.length,2)
  const corrupt=JSON.parse(encode(s.project))
  corrupt.runs[0].trace.steps[0].id='ghost'
  assert.throws(()=>decode(JSON.stringify(corrupt)))
})

test('saving a reusable assembly preserves the source layout, wire, component revisions and order',()=>{
  const source=harbour().apps[0]
  const s=step(fresh(harbour()),{type:'saveModel',name:'Terminal',id:'saved'})
  const loaded=decode(encode(s.project))
  const definition=loaded.library.at(-1)
  assert.deepEqual(definition.composition,source)
  assert.ok(!('world' in definition))
  assert.equal(loaded.runs.length,0)
  const newApp=step(fresh(loaded),{type:'new',name:'Outer',id:'outer'})
  const place=step(newApp,{type:'place',id:'east',model:definition,x:123,y:456})
  const original=read(step(fresh(harbour()),{type:'run'})).record
  const result=read(step(place,{type:'run'})).record
  const rename=result.graph.address.east
  assert.deepEqual(result.trace.steps,original.trace.steps.map(e=>({...e,id:rename[e.id],inputs:e.inputs.map(i=>rename[i])})))
  assert.deepEqual(result.graph.world.outputs,original.graph.world.outputs.map(i=>rename[i]))
  const nested=step(place,{type:'saveModel',name:'Quay',id:'quay'})
  const top=step(nested,{type:'new',name:'Fleet',id:'fleet'})
  const add=(s,id,x)=>step(s,{type:'place',model:top.project.library.at(-1),id,x,y:0})
  const twins=add(add(top,'first',0),'second',300)
  const together=step(twins,{type:'run'})
  const record=read(together).record
  assert.equal(record.trace.steps.length,36)
  for(const id of ['first','second']){
    const path=step=>record.graph.routes[step.id]
    const part=record.trace.steps.filter(e=>path(e)[0]===id)
    assert.deepEqual(part.map(e=>path(e).slice(2)),original.trace.steps.map(e=>original.graph.routes[e.id]))
    assert.deepEqual(part.map(e=>[e.kind,e.status,e.value]),original.trace.steps.map(e=>[e.kind,e.status,e.value]))
    const charge=part.find(e=>path(e).at(-1)==='charge')
    assert.deepEqual(record.graph.routes[charge.inputs[0]],[id,'east','wind','energy'])
  }
  const revised=step(together,{type:'input',id:'first',node:rename[original.graph.address.wind.power],key:'value',value:'15'})
  const run=step(revised,{type:'run'})
  const file=encode(run.project)
  const reopened=decode(file)
  assert.equal(encode(reopened),file)
  assert.deepEqual(reopened.runs.at(-2).trace,record.trace)
  const values=reopened.runs.at(-1).trace.steps.filter(e=>e.kind==='oil@1/pnl').map(e=>e.value)
  assert.deepEqual(values,['$15,891.00','$15,894.00'])
  assert.deepEqual(reopened.library.at(-2).composition,source)
})

test('a flat assembly stays flat and a nested run cannot borrow another component revision',()=>{
  const project=nestedHarbour()
  const source=project.library.at(-1)
  const {composition,...identity}=source
  const flat={...identity,world:worldOf(source)}
  const legacy=decode(encode({...project,library:[flat]}))
  assert.deepEqual(legacy.library,[flat])
  assert.ok(!('composition' in legacy.library[0]))
  assert.throws(()=>decode(encode({...project,library:[{...flat,composition}]})))
  const broken=structuredClone(composition)
  broken.wires[0].source='absent'
  assert.throws(()=>decode(encode({...project,library:[{...identity,composition:broken}]})),/exposed output/)
  const saved=JSON.parse(encode({...project,runs:[run(project.apps[0])]}))
  saved.apps[0].units[0].x+=300
  assert.equal(decode(JSON.stringify(saved)).runs.length,1)
  saved.runs[0].app.units[0].model.composition.units[0].model.revision++
  assert.throws(()=>decode(JSON.stringify(saved)),/definition disagree/)
})

test('model placements can be undone without undoing navigation or changing another app',()=>{
  let s=fresh(harbour())
  const send=m=>{s=step(s,m)}
  const before=encode(s.project)
  send({type:'place',model:s.project.library[0],id:'placed',x:1010,y:700})
  send({type:'view',view:'systems'})
  send({type:'undo'})
  assert.equal(encode(s.project),before)
  assert.equal(s.view,'systems')
  send({type:'redo'})
  assert.equal(read(s).app.units.at(-1).id,'placed')
})

test('runs remain in history across draft undo and repeated copy placement',()=>{
  const initial=step(fresh(harbour()),{type:'run'})
  const same=step(initial,{type:'undo'})
  assert.equal(same.project.runs.length,1)
  const edit=step(initial,{type:'input',id:'wind',node:'power',key:'value',value:'11'})
  assert.equal(read(step(edit,{type:'undo'})).record,initial.project.runs[0])
  const next=step(edit,{type:'run'})
  assert.equal(step(next,{type:'undo'}).project.runs.length,2)
  const copy=step(next,{type:'duplicate',id:'copy',name:'Second'})
  const again=step(step(copy,{type:'activate',id:'terminal'}),{type:'duplicate',id:'again',name:'Third'})
  const positions=again.project.apps.flatMap(a=>a.units.map(u=>u.x+','+u.y))
  assert.equal(new Set(positions).size,positions.length)
})

test('recursive canvas files preserve long routes, reject malformed inner definitions and keep execution limits',()=>{
  let model=harbour().library[0]
  const wrap=()=>({id:'layer',revision:1,name:'Layer',wires:[],units:[
    {id:'local',name:'Local',x:0,y:0,model,changes:[]}
  ]})
  const depth=2048
  for(let i=0;i<depth;i++)model={id:'shell',name:'Shell',skin:'assembly',revision:1,composition:wrap()}
  const app=wrap()
  const doc={apps:[app],library:[],runs:[],name:'Deep'}
  const project=decode(encode(doc))
  const result=run(project.apps[0])
  assert.equal(result.graph.routes[result.trace.steps[0].id].length,depth+2)
  assert.deepEqual(decode(encode({...project,runs:[result]})).runs[0].trace,result.trace)
  let leaf=app
  for(let i=0;i<depth;i++)leaf=leaf.units[0].model.composition
  leaf.units[0].model.unexpected=true
  assert.throws(()=>decode(encode(doc)))
  delete leaf.units[0].model.unexpected
  leaf.units=Array.from({length:65},(_,i)=>({...leaf.units[0],id:'unit'+i}))
  assert.throws(()=>decode(encode(doc)))
  const cycle=wrap()
  cycle.units[0].model={...model,composition:cycle}
  assert.throws(()=>modelFrom(cycle,'loop','Loop'),/Cyclic model composition/)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step,read,harbour} from './workspace.mjs'
import {encode,decode} from './candidate/machine.ts'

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

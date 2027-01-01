import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step,read} from '../studies/world-canvas/workspace.mjs'
import {harbour} from '../studies/world-canvas/examples.mjs'
import {scene,access} from '../code/observation/editor.mjs'

const camera={x:0,y:0,k:1},size={w:960,h:620}
test('pan, copy and run have separate costs and a held revision stays intact',async()=>{
  const s=fresh(harbour())
  const cut=scene(s)
  const held=cut.observe(camera,size)
  assert.equal(held.view.items.length,4)
  let next=step(s,{type:'run'})
  const original=read(next).event
  next=step(next,{type:'duplicate',id:'east',name:'East'})
  next=step(next,{type:'input',id:'east-u1',node:'power',key:'value',value:'15'})
  next=step(next,{type:'run'})
  assert.notDeepEqual(read(next).event,original)
  assert.deepEqual(next.project.runs[0].trace.steps.at(-1),original)
  assert.deepEqual(cut.observe(camera,size),held)
  assert.throws(()=>scene(next).observe(camera,size,{revision:held.revision}),/Stale/)
  const gate=access()
  const pane=gate.connect()
  const delivery=pane.deliver(cut,camera,size)
  gate.replace(false)
  gate.replace(true)
  await assert.rejects(delivery,/changed/)
  assert.throws(()=>pane.observe(cut,camera,size),/changed/)
  const actual=gate.connect()
  assert.deepEqual(actual.observe(cut,camera,size),held)
  gate.replace(false)
  assert.throws(()=>gate.connect().observe(cut,camera,size),/withheld/)
})
test('100039 positions cost four reads here, dense results offer ordered finite pages',()=>{
  const project=harbour()
  const model=project.apps[0].units[0]
  let raw=0
  const apps=Array.from({length:100035},(_,i)=>({id:'far'+i,name:'District',revision:1,wires:[],
    units:[{...model,id:'p'+i,x:4000,y:200}]}))
  const input=new Proxy([...project.apps,...apps],{get(a,k){
    if(typeof k==='string'&&/^\d+$/.test(k))raw++
    return a[k]
  }})
  const index=scene(fresh({...project,apps:input}))
  raw=0
  const here=index.observe(camera,size)
  assert.equal(here.work.rows,4)
  assert.ok(here.bytes<=12288)
  const far={...camera,x:4000}
  const dense=index.observe(far,size)
  assert.equal(dense.view.kind,'summary')
  assert.equal(dense.view.items[0].count,100035)
  assert.equal(dense.work.rows,0)
  const last=index.observe(far,size,{offset:100032,revision:dense.revision})
  assert.deepEqual(last.view.items.map(p=>p.id),['p100032','p100033','p100034'])
  assert.equal(last.work.rows,3)
  assert.equal(raw,0)
  console.log('Editor [local, dense, last page]',[here,dense,last].map(r=>[r.bytes,r.work,r.view.items.length]))
})

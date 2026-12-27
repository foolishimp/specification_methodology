import assert from 'node:assert/strict'
import test from 'node:test'
import {exampleWorld,evaluateWorld} from '../../code/world.ts'
import {blueprint,assemble,wire,unwire,revise,instantiate,run,duplicate,connections,modelFrom,empty,decode} from './candidate/machine.ts'
import {project,unproject,zoomAt,fit} from './candidate/camera.ts'

const power=blueprint('energy')
const oil=blueprint('oil')
const plant=blueprint('manufacturing')
const pair=()=>instantiate(instantiate(empty('a','Harbour'),power,'p',0,0),oil,'o',300,0)
const feed=(app,target='o')=>wire(app,{source:'p',output:'energy',target,node:'charge',port:0})
const value=(record,id,node)=>record.trace.steps.find(s=>s.id===record.graph.address[id][node])?.value

test('the naive expansion fails on duplicate IDs, two properly named instances run independently',()=>{
  const w=exampleWorld('energy')
  assert.equal(evaluateWorld({...w,nodes:[...w.nodes,...w.nodes]}).ok,false)
  const a=instantiate(instantiate(empty('a','Plant'),power,'p',0,0),power,'q',400,0)
  const first=run(a)
  assert.equal(first.trace.steps.length,6)
  assert.equal(value(first,'p','energy'),'15 kWh')
  const b=revise(a,'q','power','value','10')
  assert.equal(value(run(b),'q','energy'),'30 kWh')
  assert.equal(value(run(b),'p','energy'),'15 kWh')
  assert.equal(value(first,'q','energy'),'15 kWh')
  assert.equal(power.world.nodes[0].params.value,'5')
})

test('the declared link, not placement, changes oil P&L, and one source is evaluated once',()=>{
  const a=revise(instantiate(pair(),oil,'r',0,370),'p','power','value','10')
  assert.equal(value(run(a),'o','pnl'),'$15,897.00')
  const b=feed(feed(a),'r')
  const rec=run(b)
  assert.equal(value(rec,'o','pnl'),'$15,894.00')
  assert.equal(value(rec,'r','pnl'),'$15,894.00')
  assert.equal(rec.trace.steps.filter(s=>s.kind==='energy@1/energy').length,1)
  assert.equal(value(run(unwire(b,'r','charge',0)),'r','pnl'),'$15,897.00')
  assert.ok(connections(b,'o').some(port=>port.node==='charge'&&port.sources.some(s=>s.source==='p')))
})

test('substitution checks identity, declared results, ownership and port compatibility',()=>{
  const a=instantiate(pair(),plant,'m',400,300)
  const link={source:'p',output:'energy',target:'o',node:'charge',port:0}
  for(const patch of [{source:'bad'},{source:'m',output:'throughput'},{port:12},{node:'gone'},{output:'power'}]){
    assert.throws(()=>wire(a,{...link,...patch}))
  }
  assert.equal(a.wires.length,0)
  assert.throws(()=>instantiate(a,power,'p',0,0))
})

test('an app copy and a collapsed reusable model retain results without aliases',()=>{
  const a=feed(revise(pair(),'p','power','value','10'))
  const copy=duplicate(a,'b','Other',400,0)
  assert.notEqual(copy.id,a.id)
  assert.notEqual(copy.units[0].id,a.units[0].id)
  const revised=revise(copy,copy.units[0].id,'power','value','15')
  assert.equal(value(run(a),'o','pnl'),'$15,894.00')
  assert.equal(value(run(revised),copy.units[1].id,'pnl'),'$15,891.00')
  const saved=modelFrom(a,'exported','Harbour model')
  const again=instantiate(empty('c','Expansion'),saved,'x',0,0)
  assert.deepEqual(run(again).trace.steps.filter(s=>s.kind==='oil@1/pnl').map(s=>s.value),['$15,894.00'])
})

test('negative inputs retain the failure, and invalid saved bindings are refused',()=>{
  const a=feed(pair())
  assert.equal(run(revise(a,'p','power','value','bad')).trace.ok,false)
  assert.throws(()=>assemble({...a,wires:[...a.wires,...a.wires]}))
  assert.throws(()=>decode('{"format":"world/2"}'))
})

test('the camera has no scene edge and zoom preserves the point under the cursor',()=>{
  const c={x:1e6,y:-2e6,k:1.4}, size={w:950,h:630}, p={x:284,y:390}
  const before=unproject(p,c,size)
  const next=zoomAt(c,p,1.25,size)
  const after=project(before,next,size)
  assert.ok(Math.hypot(p.x-after.x,p.y-after.y)<1e-6)
  const all=fit([{x:-300,y:0},{x:500,y:400}],size)
  for (const point of [{x:-300,y:0},{x:500,y:400}]) {
    const q=project(point,all,size)
    assert.ok(q.x>0&&q.x<size.w&&q.y>0&&q.y<size.h)
  }
})

test('the expanded machine follows bound dependencies only, including the cross-model edge',async()=>{
  const {expand}=await import('./candidate/expand.ts')
  const a=feed(pair())
  const record=run(a)
  const items=expand(a)
  assert.deepEqual(new Set(items.map(n=>n.id)),new Set(record.trace.steps.map(s=>s.id)))
  const charge=items.find(n=>n.id===record.graph.address.o.charge)
  assert.deepEqual(charge.inputs,[record.graph.address.p.energy])
  for (const item of items) for (const id of item.inputs)
    assert.ok(items.find(n=>n.id===id).x < item.x)
})

test('an authored measure and a calculation can become reusable building blocks',async()=>{
  const {custom}=await import('./candidate/machine.ts')
  const supply=custom('s','Stock','Count on hand','measure','pieces')
  const combined=custom('d','Total','Combined stock','add','pieces')
  let a=instantiate(instantiate(empty('a','Stock room'),supply,'left',0,0),combined,'sum',300,0)
  a=revise(a,'left','first','value','8')
  a=wire(a,{source:'left',output:'first',target:'sum',node:'total',port:0})
  assert.equal(value(run(a),'sum','total'),'9 pieces')
  assert.throws(()=>wire(a,{source:'sum',output:'total',target:'sum',node:'total',port:1}))
  const b=instantiate(a,combined,'other',600,0)
  const c=wire(b,{source:'sum',output:'total',target:'other',node:'total',port:1})
  assert.throws(()=>wire(c,{source:'other',output:'total',target:'sum',node:'total',port:1}),/cycle/)
})

test('a slot carrying the wrong operation and an unreachable historical output stay rejected',()=>{
  const a=feed(pair())
  const doc=JSON.parse(JSON.stringify({format:'multiverse.canvas-study/1',name:'Local',apps:[a],library:[power,oil],runs:[]}))
  doc.apps[0].wires[0].output='obsolete'
  assert.throws(()=>decode(JSON.stringify(doc)))
  doc.apps[0]=a
  doc.runs.push({app:a,trace:{format:'trace/2',ok:true,issues:[],steps:[]}})
  assert.throws(()=>decode(JSON.stringify(doc)))
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {owner} from '../studies/world-canvas/trial/owner.mjs'
import {bind} from '../studies/world-canvas/trial/read.mjs'
import {serve} from '../studies/world-canvas/trial/server.mjs'
import {grid} from '../studies/world-canvas/trial/grid.mjs'

const q={id:'history',position:'latest',window:{x:-1,y:-1,w:3,h:3}}
test('Harbour keeps the four visible models and pages one saved cut through further writes',async t=>{
  const project=owner(Array.from({length:594},(_,i)=>({
    type:'input',id:'east-u1',node:'power',key:'value',value:String(5+i%2)
  })))
  const session=bind(project.source)
  const service=await serve(project.source,session)
  t.after(()=>service.close())
  const get=async query=>{
    const response=await fetch(service.url+'read?'+encodeURIComponent(JSON.stringify(query)))
    assert.equal(response.status,200)
    const body=await response.text()
    assert.ok(Buffer.byteLength(body)<=12288)
    return {bytes:Buffer.byteLength(body),...JSON.parse(body).reply.answer}
  }
  let original
  const samples=[]
  for(let n=1;n<=600;n++){
    await project.tick()
    if(![6,52,53,56,60,599,600].includes(n))continue
    const a=await get(q)
    assert.equal(a.confirmed.through,n)
    assert.equal(a.view.kind,'detail')
    assert.equal(a.view.items.length,4)
    assert.equal(a.facts.length,Math.min(n,8))
    assert.equal(a.facts.at(-1).order,n)
    assert.equal(a.page.complete,n<=8)
    samples.push([n,a.bytes,a.facts.length])
    if(n===599)original=a
  }
  let a=original
  const ids=[]
  for(;;){
    ids.unshift(...a.facts.map(e=>e.order))
    if(a.page.earlier===null)break
    a=await get({...q,position:599,before:a.page.earlier})
    assert.equal(a.confirmed.through,599)
    assert.equal(a.confirmed.complete,false)
  }
  assert.deepEqual(ids,Array.from({length:599},(_,i)=>i+1))
  assert.equal((await get({...q,position:6})).status.last.wind,'5 kW')
  for(const bad of [{before:1},{position:6,before:7},{position:5,before:-1}])
    assert.throws(()=>session.observe({...q,...bad}))
  session.replace(false)
  assert.throws(()=>session.observe({...q,position:599,before:591}))
  console.log('Harbour [command, HTTP bytes, facts]',JSON.stringify(samples))
})

test('observe both the publisher input and backing store, including a deliberate input scan',()=>{
  let sourceVisits=0
  const rows=new Proxy(Array.from({length:100039},(_,i)=>({id:String(i),x:i<13?0:50,y:0})),{
    get(a,k){if(typeof k==='string'&&/^\d+$/.test(k))sourceVisits++;return a[k]}
  })
  const index=grid(rows)
  const window={x:0,y:0,w:4,h:4}
  function check(query){
    sourceVisits=0
    const answer=query()
    assert.equal(answer.items.length,13)
    assert.equal(sourceVisits,0,'raw input scan')
    assert.deepEqual(index.work(),{rows:13,cells:16})
  }
  const read=()=>index.query(window,{items:16})
  check(read)
  assert.throws(()=>check(()=>{rows.filter(p=>p.x===0);return read()}),/raw input scan/)
  assert.equal(sourceVisits,100039)
  assert.throws(()=>index.query({...window,w:1000},{items:16}))
  assert.throws(()=>index.query({...window,revision:'wrong'},{items:16}))
  assert.throws(()=>index.query({...window,target:'15'},{items:16}))
  const cell={x:50,y:0,w:1,h:1,revision:index.revision}
  const page=index.query({...cell,offset:100016},{items:16})
  assert.equal(page.items.length,10)
  assert.equal(page.items[0].id,'100029')
  assert.equal(index.work().rows,10)
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {prepare, execute, checkProjection} from './builder.mjs'
import {reader, spatial, MAX_BYTES, LIMIT} from './reader.mjs'

const source = await prepare()
const original = execute(source,'original')
const copy = execute(source,'omission')
const observations = reader([original,copy])
const query = (values={}) => observations.read({run:'original',mode:'world',...values})

test('exact frames, one missing input, independent evaluation, no collateral change',()=>{
  assert.equal(original.frames.length,13)
  assert.equal(original.sections.length,26)
  assert.equal(original.frames.flatMap(f=>f.inputs).length,176)
  const i=original.frames.findIndex(f=>f.title==='write-code' && f.role==='work')
  assert.ok(i>=0)
  const baseline=original.frames[i].inputs
  assert.equal(baseline.length,18)
  const expected=structuredClone(original.frames)
  expected[i].inputs=baseline.filter(m=>m.section!=='Effect membrane')
  assert.deepEqual(copy.frames,expected)
  assert.equal(copy.frames[i].inputs.length,17)
  assert.deepEqual(copy.sections,original.sections)
  assert.notEqual(copy.digest,original.digest)
  assert.throws(()=>checkProjection(baseline,baseline.slice(1)))
  assert.throws(()=>checkProjection(baseline,baseline.toReversed()))
  assert.throws(()=>execute(source,'other'))
  const observed=query({mode:'links',page:'change'})
  assert.equal(observed.comparison.section,'Effect membrane')
  assert.equal(observed.rows.filter(r=>r.id===observed.comparison.ref).length,1)
  assert.equal(query({run:'omission',mode:'links',page:'change'}).rows.some(r=>r.id===observed.comparison.ref),false)
})

test('all 176 references are recoverable in both directions, with the original source coordinates',()=>{
  function all(mode,id,run='original'){
    let rows=[],page=0,reply
    do {
      reply=query({mode,id,run,page:page++})
      assert.ok(reply.rows.length<=5)
      assert.ok(Buffer.byteLength(JSON.stringify(reply))<=MAX_BYTES)
      rows.push(...reply.rows)
    }while(reply.more)
    return rows
  }
  const log=all('trace','f0')
  assert.deepEqual(log.map(f=>f.id),original.frames.map(f=>f.id))
  for(const frame of original.frames){
    const rows=all('links',frame.id)
    assert.deepEqual(rows.map(r=>[r.term,r.file,r.title]),frame.inputs.map(m=>[m.term,m.file,m.section]))
    for(const row of rows) {
      assert.ok(row.line>0 && row.sha.length===64)
      assert.ok(all('links',row.id).some(f=>f.id===frame.id&&f.term===row.term))
    }
  }
  const effect=original.sections.find(s=>s.title==='Effect membrane')
  assert.equal(all('links',effect.id).length-all('links',effect.id,'omission').length,1)
})

test('indexed spatial hits equal full inspection and overflow gets explicit summaries',()=>{
  const places=observations.places('original')
  const index=spatial(places)
  for(const x of [-1810,-1100,-285,0,840,1280,2140]) for(const y of [-800,0,620]){
    const win={x,y,w:930,h:680}
    const full=places.filter(p=>Math.abs(p.x-x)<=win.w/2+120 && Math.abs(p.y-y)<=win.h/2+110)
    const result=index.window(win)
    assert.deepEqual(result.items.map(p=>p.id).sort(),full.map(p=>p.id).sort())
  }
  const win={x:0,y:0,w:1120,h:740}
  const seen=JSON.stringify(index.window(win))
  assert.ok(index.window(win).items.length>0)
  const stress=(offset)=>Array.from({length:100000},(_,i)=>({...places[0],id:'stress'+i,x:offset+i%9,y:0}))
  const far=spatial([...places,...stress(50000)])
  assert.equal(JSON.stringify(far.window(win)),seen)
  const dense=spatial([...places,...stress(0)])
  const reply=dense.window(win)
  assert.equal(reply.kind,'summary')
  assert.equal(reply.items.reduce((n,p)=>n+p.count,0),100000+places.length)
  assert.ok(reply.items.length<=LIMIT)
  console.log('Synthetic spatial control',JSON.parse(seen).items.length,'visible,',Buffer.byteLength(seen),'bytes before and after 100,000 distant placements')
  for(const i of [index,far,dense])i.close()
})

test('bounded views leave both completed runs alone and malformed requests fail closed',()=>{
  const before=JSON.stringify([original,copy])
  const a=query({id:'f0',mode:'links'}), b=query({run:'omission',id:'f1',mode:'links'})
  assert.notEqual(a.stamp,b.stamp)
  assert.deepEqual(query({id:'f0',mode:'links'}),a)
  for(const values of [{mode:'run'},{run:'bad'},{page:-1},{w:1e9},{id:'f99'},{sql:'SELECT 1'}])
    assert.throws(()=>query(values))
  assert.equal(JSON.stringify([original,copy]),before)
  assert.equal(source.calls,26)
})

test('a known missing observation is refused, never redirected to a different heading',()=>{
  assert.throws(()=>execute({...source,sections:source.sections.slice(1),project:f=>f.method},'original'),/Unknown projected heading/)
  assert.throws(()=>reader([original,{...copy,frames:original.frames}]),/Expected one missing reference/)
  assert.throws(()=>reader([{...original,frames:original.frames,sections:[...original.sections,{id:'s99',file:'unknown'}]}]),/Missing display group/)
})

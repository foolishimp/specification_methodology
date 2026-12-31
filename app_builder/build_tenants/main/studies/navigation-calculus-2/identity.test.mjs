import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogue,sha} from './catalogue.mjs'
import {importedGraph} from './prior.mjs'
import {registry} from './identity.mjs'
import {initial,transition,subject,save,restore} from './navigation.mjs'
import {provenance} from './observation.mjs'
import {Model,key,pin,content,stamp} from '../../code/projects/model.ts'
import {readFileSync} from 'node:fs'

const d=catalogue(), nodes=Object.values(d.nodes)
const read=source=>JSON.parse(readFileSync(new URL('../../../../'+source,import.meta.url)))
const peers=n=>n.links.filter(l=>l.kind==='identity')
const act=(s,type,props)=>transition(d,s,{type,...props})
const reopen=s=>restore(d,save(d,s))
test('Stage 2 placements and 935 edges survive, all 76 records and 151 appearances agree with Product content',()=>{
  assert.equal(sha(JSON.stringify(importedGraph(d).map(n=>[n.id,n.children,n.links.filter(l=>l.kind!=='identity')]))),
    '54eca9aa3e0d8af48e93b7661c8624f6d083ac3d3c0ccacd6f27eee88f60679f')
  assert.equal(d.pins.length,61)
  assert.equal(new Set(d.pins.map(key)).size,61)
  assert.equal(d.pins.filter(g=>g.records.length>1).length,14)
  assert.equal(new Set(d.pins.flatMap(g=>g.records)).size,76)
  const values=new Map()
  let count=0
  for(const n of nodes.filter(n=>n.model)){
    const source=read(n.source)
    for(const a of n.appearances){
      count++
      const review=a.review&&source.applications.flatMap(x=>x.reviews).find(r=>r.id===a.review)
      const models=review?review.models:source.models??source
      const model=Model.parse(models.find(m=>m.id===n.model&&m.revision===n.revision))
      const k=key(pin(model))
      if(values.has(k))assert.equal(values.get(k),content(model))
      values.set(k,content(model))
      if(review)assert.equal(a.project,review.project.id)
      if(Array.isArray(source)||review){
        assert.ok(a.member)
        const members=review?review.project.members:nodes.find(x=>x.pins&&x.children.some(c=>c.ref===n.id)).pins
        assert.ok(members.some(p=>key(p)===k))
      }else assert.equal(a.member,false)
    }
  }
  assert.equal(count,151)
  assert.equal(values.size,61)
})
test('every same-pin record and item has exactly its counterparts, with independent Keep, resume and Back',()=>{
  let count=0
  for(const g of d.pins)for(const id of g.records){
    const record=d.nodes[id]
    assert.equal(key(g),key({model:record.model,revision:record.revision}))
    for(const n of [record,...record.children.map(p=>d.nodes[p.ref])]){
      const suffix=n.original?'/'+n.original.item:''
      assert.deepEqual(peers(n).map(l=>l.to).sort(),g.records.filter(x=>x!==id).map(x=>x+suffix).sort())
      for(const l of peers(n)){
        const start=act(initial(d),'find',{id:n.id})
        const positioned=n.original?act(start,'move',{x:214,y:100}):start
        const origin=act(act(positioned,'pivot',{view:'list'}),'keep')
        const dest=act(origin,'follow',{id:l.id})
        assert.equal(subject(d,dest.visit).id,l.to)
        assert.deepEqual(act(reopen(dest),'back'),origin)
        const both=reopen(act(dest,'keep'))
        assert.equal(both.kept.length,2)
        assert.deepEqual(act(both,'find',{kept:0}).visit,origin.visit)
        assert.deepEqual(act(both,'find',{kept:1}).visit,dest.visit)
        count++
      }
    }
  }
  assert.equal(count,180)
})
test('Product comparison ignores object keys and presentation order, refuses same-pin drift, even within history',()=>{
  const model=read('examples/oil-app/models.json').find(m=>m.id==='oil-accounts')
  const reversed=x=>Array.isArray(x)?x.map(reversed):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).reverse().map(([k,v])=>[k,reversed(v)])):x
  const copy=reversed(model)
  copy.items.reverse()
  copy.links.reverse()
  const project={id:'p',name:'Twin',members:[{...pin(model),stamp:stamp(model)}]}
  const reg=registry()
  reg.add('a',[model],project,'a.json')
  reg.add('b',[copy],project,'b.json')
  reg.add('b',[model],project,'b.json','another review')
  assert.equal(reg.records.size,2)
  for(const scope of ['b','c'])for(const mutate of [
    m=>m.owner+='!',m=>m.items[0].basis='unknown',m=>m.items[1].summary+='!',
    m=>m.links[0].label+='!',m=>m.items[0].evidence.push({title:'new',source:'local',detail:'drift'})
  ]){
    const changed=structuredClone(model)
    mutate(changed)
    assert.throws(()=>reg.add(scope,[changed],project,scope+'.json','later'),/Conflicting content/)
  }
  const next={...model,revision:'2'}
  reg.add('c',[next],{...project,members:[pin(next)]},'c.json')
  assert.equal(reg.records.size,3)
  assert.throws(()=>registry().add('a',[],project,'a.json'),/Missing member/)
  assert.throws(()=>registry().add('a',[model],{...project,members:[{...pin(model),stamp:'wrong'}]},'a.json'),/stamp drift/)
  assert.throws(()=>reg.connect({},()=>{}),/Missing record/)
  assert.throws(()=>act(initial(d),'find',{id:'history/oil-accounts@2/batch'}),/Unavailable/)
})
test('incomplete standing travels with the supplied record alone',()=>{
  for(const id of ['inputs','samples','bins','monte','store','seal','lost']){
    assert.equal(provenance({...d.nodes[id],id:'renamed'}).gap,'Incomplete')
    assert.equal(provenance({id,basis:d.nodes[id].basis}).gap,undefined)
  }
})
test('evidence order matters and a missing corresponding item cannot borrow a namesake',()=>{
  const model=read('examples/oil-app/models.json').find(m=>m.id==='oil-accounts')
  model.items[0].evidence=['first','second'].map(title=>({title,source:'local',detail:'test'}))
  const reg=registry(), p={id:'test',name:'Test',members:[pin(model)]}
  reg.add('here',[model],p,'a')
  const other=structuredClone(model)
  other.items[0].evidence.reverse()
  assert.throws(()=>reg.add('there',[other],p,'b'),/Conflicting content/)
  const record={model:model.id,revision:model.revision}
  assert.throws(()=>reg.connect({'here/oil-accounts@1':record},()=>{}),/Missing item/)
  assert.equal(peers(d.nodes['history/proposal/delivery-review@B']).length,0)
  assert.throws(()=>act(act(initial(d),'find',{id:'history/calculus@1'}),'follow',
    {id:'build-chain/calculus@2#0'}),/not available/)
})

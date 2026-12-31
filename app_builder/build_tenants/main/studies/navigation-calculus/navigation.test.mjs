import test from 'node:test'
import assert from 'node:assert/strict'
import { catalogue } from './catalogue.mjs'
import { initial,transition,observe,projection,addresses,subject,save,restore,readings,receiptAtClose,posKey } from './navigation.mjs'

const d=catalogue(), ns=Object.values(d.nodes)
const act=(state,type,params={})=>transition(d,state,{type,...params})
const at=id=>act(initial(),'find',{id})
const follow=(s,to)=>act(s,'follow',{id:subject(d,s.visit).links.find(l=>l.to===to).id})
const reopened=s=>restore(d,save(d,s))

test('catalogue is repeatable and covers all starters, both applications and the selected examples',()=>{
  assert.equal(catalogue().revision,d.revision)
  assert.equal(d.projects.length,8)
  assert.equal(d.reviews.length,12)
  assert.equal(new Set(d.reviews.map(r=>r.app)).size,5)
  assert.equal(ns.filter(n=>n.original).length,423)
  assert.equal(ns.filter(n=>n.model).length,76)
  assert.equal(ns.filter(n=>n.evidence.some(e=>e.title==='Unresolved source')).length,0)
  for(const k of ['g7','g7-close','lot','fx','futures','liquidity','arrival','measures','chain','decisions','handover','monte','cloud','platform','tickets','history','flows','mirror'])assert.ok(d.nodes[k])
  for(const [id,count] of [['flows',7],['chain',9],['decisions',7],['liquidity',4],['g7-close',5],['handover',6]])assert.equal(d.nodes[id].children.length,count)
  for(const node of ns)assert.ok(d.sources[node.source],node.id)
})
test('every subject is reachable and every named relationship returns to its precise origin',()=>{
  assert.equal(addresses(d).size,ns.length)
  let count=0
  for(const n of ns){
    const state=at(n.id)
    assert.equal(subject(d,state.visit).id,n.id)
    for(const l of n.links){
      const step=act(state,'follow',{id:l.id})
      assert.equal(subject(d,step.visit).id,l.to)
      if(l.pin)assert.deepEqual(d.nodes[l.to].original,l.pin)
      assert.deepEqual(act(step,'back'),state)
      count++
    }
    for(const c of n.children){
      const picked=act(state,'select',{pick:c.id})
      if(d.nodes[c.ref].children.length)assert.deepEqual(act(act(picked,'enter'),'back'),picked)
    }
  }
  assert.equal(count,931)
})
test('actual world-canvas traces follow the binding, not a spare input',()=>{
  const cost=d.nodes['machine/terminal/port/charge']
  assert.deepEqual(d.runs.map(r=>r.order.length),[18,11])
  assert.equal(d.runs[0].order[3],'port:16')
  assert.equal(cost.result,'$6.00')
  const supplier=follow(at(cost.id),'machine/terminal/wind/energy')
  assert.equal(subject(d,supplier.visit).result,'30 kWh')
  assert.equal(d.nodes['machine/terminal/port/energy'].result,undefined)
  assert.equal(d.nodes['machine/industrial/tank/amount'].result,'$4,250.00')
  assert.equal(d.nodes['machine/industrial/works/throughput'].result,'60 pieces/h')
  assert.equal(d.nodes['machine/industrial/tank/delivery'].links[0].label,'confirms')
})
test('two applications, one exact ledger target, including a fresh re-open',()=>{
  const ledger='history/oil-accounts@1/batch'
  const starts=['history/proposal/self-evolution@4/compare','history/proposal/delivery-review@B/adjust']
  const arrivals=starts.map(id=>reopened(follow(at(id),ledger)))
  assert.deepEqual(arrivals.map(s=>subject(d,s.visit).id),[ledger,ledger])
  assert.notEqual(arrivals[0].visit.via.edge,arrivals[1].visit.via.edge)
  assert.deepEqual(arrivals.map(s=>subject(d,act(s,'back').visit).id),starts)
  assert.equal(act(arrivals[0],'up').visit.surface,'history/models')
})
test('a subject-only key loses one placement. Private moves persist independently of the source and the child surface',()=>{
  const baseline=JSON.stringify(d)
  let s=at('regional')
  const places=d.nodes.regional.children.filter(c=>c.ref==='r7')
  assert.equal(new Set(places.map(p=>p.ref)).size,1)
  assert.equal(new Set(places.map(p=>p.id)).size,2)
  for(const [i,p] of places.entries()){
    s=act(act(s,'select',{pick:p.id}),'move',{x:i*91,y:1})
    const away=follow(s,'terminal')
    assert.equal(act(reopened(away),'back').visit.pick,p.id)
  }
  assert.deepEqual(Object.values(reopened(s).positions).map(p=>p.x),[0,91])
  s=act(s,'find',{id:'terminal'})
  s=act(act(s,'select',{pick:'gate'}),'move',{x:5,y:9})
  s=act(s,'enter')
  s=act(act(s,'select',{pick:'m1'}),'move',{x:75,y:71})
  s=act(act(s,'find',{id:'audit'}),'enter',{pick:'gate'})
  assert.deepEqual(s.positions[posKey(s.visit.surface,'m1')],{x:75,y:71})
  assert.equal(s.positions[posKey('audit','gate')],undefined)
  assert.equal(act(s,'up').visit.surface,'audit')
  assert.equal(JSON.stringify(d),baseline)
})
test('cross time, path, role, incomplete evidence and branch. No future receipt or paid amount',()=>{
  const original=initial(), target='r7'
  for(const start of ['port','source']) for(const time of [300,420]) for(const role of ['Receiver','Supplier','Reviewer']){
    const before=act(act(at(start),'seek',{time,role}),'overlay',{value:'Evidence'})
    const s=follow(before,target)
    const expected=role==='Supplier'||time===420
    assert.equal(observe(d,s.visit).value,expected?30:null)
    assert.equal(observe(d,s.visit).receipt,role!=='Supplier'&&time===420?360:null)
    assert.equal(projection(d,s.visit,d.nodes.r7),expected?'30 kWh':'Value unknown')
    assert.deepEqual(act(reopened(s),'back'),before)
  }
  assert.equal(receiptAtClose(300),true)
  assert.equal(receiptAtClose(301),false)
  const unknown=observe(d,act(at('terminal'),'seek',{complete:false}).visit)
  assert.equal(unknown.held,true)
  assert.match(unknown.reason,/unresolved/)
  const s=at('terminal'), fast=act(s,'branch',{scenario:'fast'}), queue=act(fast,'branch',{scenario:'queue'})
  assert.deepEqual([s,fast,queue].map(x=>observe(d,x.visit).amount),[null,6,null])
  assert.equal(observe(d,fast.visit).regional.kWh,30)
  assert.equal(projection(d,{...fast.visit,overlay:'Evidence'},d.nodes.r9),'Value unknown')
  assert.equal(observe(d,{...fast.visit,time:420}).regional.kWh,60)
  assert.deepEqual(act(act(queue,'back'),'back'),s)
  assert.deepEqual(original,initial())
})
test('two appearances plus independent equal reading, excluded namesake and later revision',()=>{
  const p=d.nodes.regional.children
  assert.equal(readings(d,p,false).kWh,null)
  assert.equal(readings(d,p.slice(0,2),true).kWh,30)
  assert.deepEqual(readings(d,p,true),{distinct:2,kWh:60,references:4})
  assert.equal(p.reduce((a,c)=>a+(d.nodes[c.ref].reading.eligible?d.nodes[c.ref].reading.kWh:0),0),90)
  assert.equal(new Set(p.map(c=>d.nodes[c.ref].reading.kWh)).size,1)
  const s=follow(at('port'),'r7'), revision2=follow(s,'corrected')
  assert.equal(subject(d,revision2.visit).revision,'2')
  assert.equal(subject(d,act(revision2,'back').visit).revision,'1')
  assert.equal(readings(d,p,true).kWh,60)
})
test('inspection records the current visit, including map settings. Cycles never recursively render',()=>{
  const origin=act(act(act(at('r7'),'pan',{x:81,y:23}),'zoom',{z:1.7}),'overlay',{value:'Cost'})
  const mirror=act(origin,'inspect')
  assert.equal(mirror.visit.mirror.id,'r7')
  assert.equal(mirror.visit.mirror.z,1.7)
  assert.equal(mirror.visit.mirror.overlay,'Cost')
  assert.equal(act(mirror,'pivot',{view:'list'}).visit.pick,'snapshot')
  assert.deepEqual(act(reopened(mirror),'back'),origin)
  let s=mirror
  for(const to of ['host','transition','lens','renderer','snapshot'])s=follow(s,to)
  assert.equal(s.visit.pick,'snapshot')
  assert.equal(s.visit.mirror.id,'r7')
  assert.equal(s.back.length,mirror.back.length+5)
  for(let i=0;i<150;i++)s=act(s,'inspect')
  assert.equal(reopened(s).back.length,128)
})
test('unknown link, wrong revision, invalid mode or deleted placement cannot silently retarget',()=>{
  const origin=at('r7')
  assert.throws(()=>act(origin,'follow',{id:'not-an-edge'}))
  assert.throws(()=>act(at('mv'),'branch',{scenario:'fast'}))
  for(const mutate of [x=>x.revision='different',x=>x.visit.pick='r8',x=>x.visit.path[0].pick='missing',
    x=>x.visit.scenario='old',x=>x.visit.permission=true,x=>x.visit.z=0]){
    const raw=JSON.parse(save(d,origin))
    mutate(raw)
    assert.throws(()=>restore(d,JSON.stringify(raw)))
  }
  assert.deepEqual(origin,at('r7'))
})

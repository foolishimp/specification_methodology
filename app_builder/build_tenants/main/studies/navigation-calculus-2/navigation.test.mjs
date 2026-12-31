import test from 'node:test'
import assert from 'node:assert/strict'
import { catalogue } from './catalogue.mjs'
import { initial,transition,projection,addresses,subject,save,restore,posKey } from './navigation.mjs'

import {harbour,observe as evaluate,readings,receiptAtClose} from './harbour.mjs'
const settings=v=>v.cases[harbour.key]??Object.fromEntries(harbour.controls.map(c=>[c.key,c.initial]))
const withCase=(v,patch)=>({...v,cases:{...v.cases,[harbour.key]:{...settings(v),...patch}}})
const observe=(data,v)=>evaluate(data,settings(v))
const d=catalogue(), ns=Object.values(d.nodes)
const act=(state,type,params={})=>transition(d,state,{type,...params})
const at=id=>act(initial(d),'find',{id})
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
  assert.equal(count,931+4+180+17)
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
  const original=initial(d), target='r7'
  for(const start of ['port','source']) for(const time of [300,420]) for(const role of ['Receiver','Supplier','Reviewer']){
    const before=act(act(at(start),'seek',{time,role}),'overlay',{value:'Evidence'})
    const s=follow(before,target)
    const expected=role==='Supplier'||time===420
    assert.equal(observe(d,s.visit).value,expected?30:null)
    assert.equal(observe(d,s.visit).receipt,role!=='Supplier'&&time===420?360:null)
    assert.equal(projection(d,s.visit,d.nodes.r7).value,expected?'30 kWh':'Value unknown')
    assert.deepEqual(act(reopened(s),'back'),before)
  }
  assert.equal(receiptAtClose(300),true)
  assert.equal(receiptAtClose(301),false)
  const unknown=observe(d,act(at('terminal'),'seek',{complete:false}).visit)
  assert.equal(unknown.held,null)
  assert.equal(unknown.decision.kind,'missing')
  assert.match(unknown.reason,/unresolved/)
  const s=at('terminal'), fast=act(s,'branch',{scenario:'fast'}), queue=act(fast,'branch',{scenario:'queue'})
  assert.deepEqual([s,fast,queue].map(x=>observe(d,x.visit).amount),[null,6,null])
  assert.equal(observe(d,fast.visit).regional.kWh,30)
  assert.equal(projection(d,{...fast.visit,overlay:'Evidence'},d.nodes.r9).value,'Value unknown')
  assert.equal(observe(d,withCase(fast.visit,{time:420})).regional.kWh,60)
  assert.deepEqual(act(act(queue,'back'),'back'),s)
  assert.deepEqual(original,initial(d))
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
    x=>x.visit.cases[harbour.key]={scenario:'old'},x=>x.visit.permission=true,x=>x.visit.z=0]){
    const raw=JSON.parse(save(d,origin))
    mutate(raw)
    assert.throws(()=>restore(d,JSON.stringify(raw)))
  }
  assert.deepEqual(origin,at('r7'))
})

test('F1: evidence, cost and risk travel with the Harbour answer through overview, resume and return',()=>{
  const original=at('terminal')
  for(const [scenario,kind,expected] of [
    ['original','simulated',['Held at close','No eligible charge','Settlement held']],
    ['fast','simulated',['Eligible · $6.00','$6.00 eligible','Approval open']],
    ['queue','simulated',['Held at close','No eligible charge','Settlement held']]
  ]){
    const start=act(original,'branch',{scenario})
    const overview=act(start,'find',{id:'atlas'})
    assert.equal(overview.visit.pick,null)
    for(const [i,value] of ['Evidence','Cost','Risk'].entries()){
      const s=act(overview,'overlay',{value})
      for(const current of [s,reopened(s),act(reopened(act(s,'inspect')),'back')]){
        const a=projection(d,current.visit,d.nodes.harbour)
        assert.equal(a.kind,kind)
        assert.equal(a.value,expected[i])
        assert.match(a.standing,scenario==='original'?/Simulated · synthetic timing/:/Hypothetical/)
        assert.equal(a.scenario,scenario)
      }
    }
  }
  const fast=act(original,'branch',{scenario:'fast'})
  assert.deepEqual(act(reopened(fast),'back'),original)
  const v=withCase({...fast.visit,overlay:'Evidence'},{complete:false})
  assert.equal(projection(d,v,d.nodes.regional).value,'30 kWh')
  assert.match(projection(d,v,d.nodes.regional).standing,/Hypothetical · Faster · Incomplete inbox · Partial total/)
  assert.match(projection(d,withCase(v,{time:420}),d.nodes.regional).standing,/Incomplete/)
  assert.equal(projection(d,withCase(v,{time:420}),d.nodes.regional).value,'60 kWh')
  assert.match(projection(d,withCase(v,{scenario:'original'}),d.nodes.r7).gap,/Missing/)
  assert.equal(projection(d,withCase({...v,overlay:'Cost'},{role:'Supplier'}),d.nodes.harbour).value,'Charge unknown')
  assert.doesNotMatch(observe(d,withCase(v,{time:420,scenario:'queue'})).reason,/Original hold/)
})
test('standing follows the contributing source, including formal results, reports, assumptions and gaps',()=>{
  const v=withCase({...initial(d).visit,overlay:'Evidence'},{scenario:'fast'})
  for(const [id,kind,standing] of [
    ['machine/terminal/port/charge','formal',/calculated/],['run0','observed',/retained run/],
    ['build-chain/stdo-ux@2/effects','observed',/source report/],['corrected','missing',/revision/],
    ['samples','missing',/Incomplete/],['oil-power/oil-log@1/review','missing',/Unknown/]
  ]){
    const p=projection(d,v,d.nodes[id])
    assert.equal(p.kind,kind)
    assert.match(p.standing,standing)
    assert.doesNotMatch(p.standing,/Faster|live/i)
  }
  for(const n of ns)for(const overlay of ['Structure','Owner','Evidence','Cost','Risk']){
    const result=projection(d,{...v,overlay},n)
    assert.ok(result.standing&&result.value&&result.source,n.id+' '+overlay)
    if(n.basis==='assumed')assert.equal(n.provenance.kind,'assumed')
    if(n.machine!==harbour.key)assert.deepEqual(result,projection(d,withCase({...v,overlay},{scenario:'original'}),n))
  }
})
test('F2: capture binds full origin, incoming edge, cutoff and standpoint even through the self cycle',()=>{
  let s=follow(at('port'),'r7')
  s=act(act(s,'branch',{scenario:'fast'}),'seek',{role:'Supplier',time:420,complete:false})
  s=act(act(s,'pivot',{view:'list'}),'overlay',{value:'Cost'})
  s.visit={...s.visit,x:14,y:-24,z:1.24,focus:'inspect',scroll:72,listScroll:55}
  const mirror=act(s,'inspect'), m=mirror.visit.mirror
  for(const k of Object.keys(s.visit).filter(k=>k!=='mirror'))assert.deepEqual(m[k],s.visit[k],k)
  assert.equal(m.context.cutoff,300)
  assert.equal(m.via.edge,'port#0')
  assert.equal(m.source,d.nodes.r7.source)
  assert.match(m.context.source,/simulated/)
  assert.notDeepEqual(m,act(at('r7'),'inspect').visit.mirror)
  let cycle=mirror
  for(const to of ['host','transition','lens','renderer','snapshot'])cycle=follow(cycle,to)
  const nested=reopened(act(cycle,'inspect'))
  assert.equal(nested.visit.mirror.id,'snapshot')
  assert.equal(nested.visit.mirror.via.edge,'renderer#0')
  assert.equal(nested.visit.mirror.prior[0].via.edge,'port#0')
  assert.equal(settings(nested.visit.mirror.prior[0]).complete,false)
  assert.deepEqual(act(nested,'back'),cycle)
  for(const change of [x=>x.path[0].pick='audit',x=>x.context.cutoff++,x=>settings(x).scenario='queue',x=>x.via.origin.surface='audit']){
    const bad=JSON.parse(save(d,nested))
    change(bad.visit.mirror.prior[0])
    assert.throws(()=>restore(d,JSON.stringify(bad)))
  }
})
test('F5: retain aliases independently, recover their times and return to the caller with history intact',()=>{
  let a=act(at('regional'),'select',{pick:'audit-copy'})
  a=act(act(a,'branch',{scenario:'fast'}),'seek',{time:420,complete:false,role:'Reviewer'})
  a=act(act(a,'zoom',{z:1.24}),'overlay',{value:'Evidence'})
  a.visit={...a.visit,scroll:41,focus:'site:audit-copy'}
  const kept=act(a,'keep')
  let b=act(kept,'select',{pick:'terminal-copy'})
  b=act(act(b,'seek',{time:300,role:'Receiver',complete:true}),'branch',{scenario:'queue'})
  const both=act(b,'keep')
  assert.deepEqual(both.kept,[a.visit,b.visit])
  const away=reopened(act(both,'find',{id:'atlas'}))
  for(const [kept,origin] of [a,b].entries()){
    const returned=reopened(act(away,'find',{kept}))
    assert.deepEqual(returned.visit,origin.visit)
    assert.deepEqual(act(returned,'back'),away)
    assert.deepEqual(act(returned,'keep').kept,[both.kept[1-kept]])
  }
  assert.throws(()=>act(away,'find',{kept:2}))
  const raw=JSON.parse(save(d,away))
  raw.kept[0].pick='r7'
  assert.throws(()=>restore(d,JSON.stringify(raw)))
})
test('F5: two entrances to one interior and two incoming edges stay distinct',()=>{
  let s=initial(d)
  for(const id of ['terminal','audit']){
    s=act(s,'find',{id})
    const before=act(s,'select',{pick:d.nodes[id].children[0].id})
    s=act(before,'enter',{pick:'gate'})
    assert.deepEqual(act(s,'back'),before)
    s=act(act(s,'select',{pick:'m1'}),'keep')
  }
  for(const id of ['port','source'])s=act(follow(act(s,'find',{id}),'r7'),'keep')
  assert.equal(s.kept.length,4)
  assert.deepEqual(s.kept.slice(0,2).map(v=>v.path.at(-1).surface),['terminal','audit'])
  assert.deepEqual(s.kept.slice(2).map(v=>v.via.from),['port','source'])
  for(const [kept,v] of s.kept.entries())assert.deepEqual(act(reopened(s),'find',{kept}).visit,v)
})

test('F-1: no synthetic answer is observed, no unrelated subject inherits settlement, and gaps have their own kind',()=>{
  const targets=ns.filter(n=>n.machine===harbour.key)
  assert.equal(targets.length,18)
  let checked=0
  for(const scenario of ['original','fast','queue'])for(const role of ['Receiver','Reviewer','Supplier'])
    for(const time of [300,301,360,420])for(const complete of [true,false])
      for(const overlay of ['Evidence','Cost','Risk'])for(const n of targets){
        const v=withCase({...initial(d).visit,overlay},{scenario,role,time,complete})
        const a=projection(d,v,n)
        assert.notEqual(a.kind,'observed')
        assert.doesNotMatch(a.standing+' '+a.source,/observed|recorded|retained/i)
        if(!['harbour','terminal','cost'].includes(n.id))
          assert.doesNotMatch(a.value,/held|eligible|approval|settlement/i,n.id)
        if(/unknown|unassessed|^no (cost mapping|case evidence|confirmed total)/i.test(a.value))
          assert.equal(a.kind,'missing',n.id)
        if(a.scenario)assert.match(a.standing,scenario==='original'?/Simulated · synthetic/:/Hypothetical/)
        checked++
      }
  assert.equal(checked,3888)
  const v={...initial(d).visit,overlay:'Evidence'}
  assert.equal(projection(d,v,d.nodes.m2).value,'Excluded')
  assert.equal(projection(d,v,d.nodes.r7).kind,'missing')
  for(const id of ['run0','run1','run2']){
    assert.equal(projection(d,v,d.nodes[id]).origin,'retained-run')
    const gap=projection(d,{...v,overlay:'Risk'},d.nodes[id])
    assert.equal(gap.kind,'missing')
    assert.doesNotMatch(gap.standing,/observed/i)
  }
  const incomplete=withCase(v,{complete:false})
  for(const overlay of ['Cost','Risk','Evidence']){
    const gap=projection(d,{...incomplete,overlay},d.nodes.terminal)
    assert.equal(gap.kind,'missing')
    assert.match(gap.standing,/Incomplete inbox/)
  }
})
test('F-1: R9 uses its own receipt even when R7 has yet to arrive',()=>{
  const v=withCase({...initial(d).visit,overlay:'Evidence'},{time:360})
  const r9=projection(d,v,d.nodes.r9)
  assert.equal(r9.value,'30 kWh')
  assert.match(r9.standing,/Simulated · fixed R9/)
  for(const scenario of ['fast','queue'])assert.deepEqual(projection(d,withCase(v,{scenario}),d.nodes.r9),r9)
  assert.equal(projection(d,withCase(v,{role:'Supplier'}),d.nodes.r9).kind,'missing')
  const earlier=structuredClone(d)
  earlier.nodes.r9.reading.receipt=301
  const before=withCase(v,{time:301})
  assert.equal(observe(earlier,before).receipt,null)
  assert.equal(projection(earlier,before,earlier.nodes.r9).value,'30 kWh')
  const total=projection(earlier,before,earlier.nodes.regional)
  assert.equal(total.value,'30 kWh')
  assert.match(total.standing,/Partial total/)
})

// Reviewer probe 1 (Stage 2). No candidate file is changed. A resolve hook builds a
// second in-memory module graph (?third) whose registry adds one foreign domain.
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
const S='../studies/navigation-calculus-2/'
const out=[], note=(k,v)=>{out.push(k+': '+v);console.log(k+':',v)}
const soft=(name,fn)=>{try{fn();note(name,'holds')}catch(e){note(name,'FAILS · '+String(e.message).split('\n')[0])}}

// ---- baseline graph: the candidate exactly as frozen
const cat0=await import(S+'catalogue.mjs')
const nav0=await import(S+'navigation.mjs')
const rt0=await import(S+'runtime.mjs')
const {harbour}=await import(S+'harbour.mjs')
const {settlement}=await import(S+'settlement.mjs')
const d0=cat0.catalogue()
const frozen=JSON.stringify(d0)
const act0=(s,type,p={})=>nav0.transition(d0,s,{type,...p})
const at0=id=>act0(nav0.initial(d0),'find',{id})

// A. Full cross product: each machine's answers depend only on its own settings.
const combos=m=>m.controls.reduce((acc,c)=>acc.flatMap(v=>(c.toggle?[true,false]:c.options.map(o=>o[0])).map(x=>({...v,[c.key]:x}))),[{}])
const H=combos(harbour), G=combos(settlement)
const visit=cases=>({...nav0.initial(d0).visit,cases})
const sig=(m,cases)=>JSON.stringify(m.subjects.map(id=>[...nav0.questions.map(o=>nav0.projection(d0,{...visit(cases),overlay:o},d0.nodes[id])),
  rt0.machineView(d0,visit(cases),d0.nodes[id]).panel]))
const hRef=new Map(H.map(h=>[JSON.stringify(h),sig(harbour,{[harbour.key]:h})]))
const gRef=new Map(G.map(g=>[JSON.stringify(g),sig(settlement,{[settlement.key]:g})]))
let pairs=0
for(const h of H)for(const g of G){
  if(pairs%7===0){ // every 7th pair fully, all pairs counted below cheaply
    const cases={[harbour.key]:h,[settlement.key]:g}
    assert.equal(sig(harbour,cases),hRef.get(JSON.stringify(h)))
    assert.equal(sig(settlement,cases),gRef.get(JSON.stringify(g)))
  }
  pairs++
}
note('A cross-machine isolation',H.length+' Harbour × '+G.length+' G7 settings, '+Math.ceil(pairs/7)+' pairs fully compared over all bound subjects, overlays and panels')

// B. No answer of either machine is "observed"; every non-original alternative that
// differs from its original at the same perspective is marked hypothetical.
let unmarked=0,observed=0,checked=0
for(const [m,all,base] of [[harbour,H,'original'],[settlement,G,'original']])for(const s of all){
  const o={...s,scenario:base}
  for(const id of m.subjects)for(const ov of ['Evidence','Cost','Risk']){
    const a=nav0.projection(d0,{...visit({[m.key]:s}),overlay:ov},d0.nodes[id])
    const b=nav0.projection(d0,{...visit({[m.key]:o}),overlay:ov},d0.nodes[id])
    checked++
    if(a.kind==='observed')observed++
    if(s.scenario!==base&&a.value!==b.value&&!/Hypothetical/.test(a.standing))unmarked++
  }
}
note('B standing',checked+' answers · observed='+observed+' · unmarked differing alternative='+unmarked)

// C. G7 oracle written from TRADE.md only (independent of calculate()).
const pubs=[[955,340],[965,360]]
let oracle=0
for(const g of G){
  const r=nav0.projection(d0,{...visit({[settlement.key]:g}),overlay:'Evidence'},d0.nodes.payable)
  const cut=g.scenario==='later'?970:960
  let visible=pubs.filter(([t])=>t<=g.asOf)
  if(g.scenario==='absent')visible=visible.filter(([t])=>t!==955)
  if(g.scenario==='latest')visible=[] // history lost: nothing may be selected
  if(g.scenario==='unit')visible=[]   // unit mismatch: nothing matches
  const sel=visible.filter(([t])=>t<=cut).at(-1)
  const due=g.scenario==='gap'?null:g.scenario==='migrate'?'Monday 9 March 2026':'Tuesday 10 March 2026'
  const want=sel&&due&&g.asOf>=cut?'USD '+(1250*sel[1]/100).toLocaleString('en-US',{minimumFractionDigits:2})+' · due '+due:null
  if(want===null){assert.equal(r.kind,'missing',JSON.stringify(g));assert.ok(r.gap)}
  else assert.equal(r.value,want,JSON.stringify(g))
  // No future publication: text of the whole machine view before 16:05 never carries the correction.
  if(g.asOf<965)for(const id of settlement.subjects)
    assert.doesNotMatch(JSON.stringify(rt0.machineView(d0,visit({[settlement.key]:g}),d0.nodes[id])),/3\.60|4,500|Correction/)
  oracle++
}
note('C G7 oracle from TRADE',oracle+' settings agree on payable value, blocking and due day; no correction before 16:05 in any machine view')

// D. Branch keeps the origin; reads and resume leave the dataset untouched.
let s=act0(at0('payable'),'seek',{asOf:965})
const origin=s
s=act0(s,'branch',{scenario:'later'}); s=act0(s,'seek',{asOf:970}); s=act0(s,'branch',{scenario:'migrate'})
s=nav0.restore(d0,nav0.save(d0,s))
assert.deepEqual(act0(act0(s,'back'),'back'),origin)
assert.equal(JSON.stringify(d0),frozen)
note('D branch origin','two nested G7 alternatives with an intervening seek return to the exact 16:05 original after save/restore; dataset bytes unchanged')

// E. Unsupported operations at unbound or documentary subjects refuse and change nothing.
const unbound=Object.values(d0.nodes).filter(n=>!n.machine)
let refused=0
for(const n of unbound.filter((_,i)=>i%9===0)){
  const here=at0(n.id), was=JSON.stringify(here)
  for(const a of [['seek',{asOf:965}],['seek',{time:360}],['branch',{scenario:'later'}],['branch',{scenario:'fast'}],['seek',{}]]){
    assert.throws(()=>act0(here,...a),/Unsupported machine action/);refused++
  }
  assert.equal(JSON.stringify(here),was)
}
note('E unsupported',refused+' case actions refused on '+Math.ceil(unbound.length/9)+' sampled unbound subjects; bound='+(Object.values(d0.nodes).length-unbound.length))

// ---- extension graph: same candidate sources, registry replaced in memory only
const free=['fx','measures','lot'].filter(id=>d0.nodes[id]&&!d0.nodes[id].machine&&d0.nodes[id].revision==='1')
note('F binding targets',free.join(', ')+' (existing unbound subjects, revision 1)')
globalThis.__thirdSubjects=free
const mine=new URL('./third.mjs',import.meta.url).href
registerHooks({resolve(spec,ctx,next){
  const r=next(spec,ctx)
  const tagged=spec.includes('?third')||ctx.parentURL?.includes('?third')
  if(!tagged||!r.url.includes('/studies/navigation-calculus-2/'))return r
  const bare=r.url.split('?')[0]
  return {...r,url:bare.endsWith('/domains.mjs')?mine:bare+'?third'}
}})
const cat=await import(S+'catalogue.mjs?third')
const nav=await import(S+'navigation.mjs?third')
const rt=await import(S+'runtime.mjs?third')
const d=cat.catalogue()
const T='throughput@1'
const act=(st,type,p={})=>nav.transition(d,st,{type,...p})
const at=id=>act(nav.initial(d),'find',{id})
const ask=(st,id,overlay='Evidence')=>nav.projection(d,{...st.visit,overlay},d.nodes[id])

soft('F1 catalogue accepts a third module with no navigation, runtime or renderer edit',()=>{
  assert.deepEqual(d.machines,['handover@1','settlement@1',T])
  for(const id of free)assert.equal(d.nodes[id].machine,T)
  // every other subject, placement and link is byte-identical to the frozen catalogue
  for(const [id,n] of Object.entries(d0.nodes)){const {machine,...a}=d.nodes[id],{machine:_,...b}=n;assert.deepEqual(a,b)}
})
soft('F2 same primitives over the third domain: seek, branch, back, keep, inspect, save, restore',()=>{
  let st=act(at('terminal'),'branch',{scenario:'fast'})
  st=act(act(st,'find',{id:'payable'}),'branch',{scenario:'later'})
  st=act(st,'find',{id:free[0]})
  const before=st
  st=act(st,'seek',{time:4}); assert.equal(st.back.length,before.back.length)
  assert.equal(ask(st,free[0]).value,'160 units')
  const origin=st
  st=act(st,'branch',{scenario:'slow'})
  assert.equal(ask(st,free[0]).value,'100 units'); assert.match(ask(st,free[0]).standing,/Hypothetical · slow/)
  // collisions on "scenario" and "time" stay per machine
  assert.equal(st.visit.cases['handover@1'].scenario,'fast'); assert.equal(st.visit.cases['settlement@1'].scenario,'later')
  assert.equal(ask(st,'terminal').value,'Eligible · $6.00'); assert.match(ask(st,'payable').value,/4,500\.00/)
  st=act(st,'keep'); const kept=st
  st=act(act(st,'inspect'),'inspect')
  const back=nav.restore(d,nav.save(d,st))
  assert.equal(back.visit.mirror.prior[0].context.summary,'Line · slow · 4 h')
  assert.deepEqual(act(act(back,'back'),'back'),kept)
  assert.deepEqual(act(act(act(back,'back'),'back'),'back').visit,origin.visit)
  const away=act(act(kept,'find',{id:'terminal'}),'find',{kept:0})
  assert.deepEqual(away.visit,kept.visit)
})
soft('F3 foreign values with a shared control key refuse in every direction',()=>{
  for(const [id,type,p] of [[free[0],'branch',{scenario:'fast'}],[free[0],'branch',{scenario:'later'}],[free[0],'seek',{time:300}],
    ['terminal','branch',{scenario:'slow'}],['terminal','seek',{time:4}],['payable','branch',{scenario:'short'}],[free[0],'seek',{asOf:965}]])
    assert.throws(()=>act(at(id),type,p))
  const raw=JSON.parse(nav.save(d,act(at(free[0]),'branch',{scenario:'slow'})))
  raw.visit.cases[T].scenario='fast'
  assert.throws(()=>nav.restore(d,JSON.stringify(raw)))
})
soft('F4 existing machines read the same with the third domain installed',()=>{
  for(const h of H.filter((_,i)=>i%5===0))for(const id of harbour.subjects)for(const o of nav.questions)
    assert.deepEqual(nav.projection(d,{...nav.initial(d).visit,cases:{[harbour.key]:h},overlay:o},d.nodes[id]),
      nav0.projection(d0,{...visit({[harbour.key]:h}),overlay:o},d0.nodes[id]))
  for(const g of G)for(const id of settlement.subjects)for(const o of nav.questions)
    assert.deepEqual(nav.projection(d,{...nav.initial(d).visit,cases:{[settlement.key]:g},overlay:o},d.nodes[id]),
      nav0.projection(d0,{...visit({[settlement.key]:g}),overlay:o},d0.nodes[id]))
})
// G. Seam limits, recorded as observations
const st=at(free[0])
note('G1 Cost on a subject with no price',JSON.stringify([ask(st,free[0],'Cost').kind,ask(st,free[0],'Cost').value]))
note('G1 Risk on a subject with no risk',JSON.stringify([ask(st,free[0],'Risk').kind,ask(st,free[0],'Risk').value]))
let own; try{own=ask(act(st,'overlay',{value:'Throughput'}),free[0],'Throughput').value}catch(e){own='REFUSED · '+e.message}
note('G2 domain-declared question "Throughput" (answer supplied by module)',own)
note('G2 fixed question list',JSON.stringify(nav.questions))
// H. One domain down or faulty
globalThis.__thirdMode='down'
note('H1 third unavailable → own answer',JSON.stringify([ask(st,free[0]).kind,ask(st,free[0]).value]))
soft('H1 third unavailable → traversal, Harbour and G7 unaffected; its case actions refuse',()=>{
  assert.equal(ask(st,'terminal').kind,'simulated'); assert.match(ask(st,'payable').value,/4,250\.00/)
  assert.throws(()=>act(st,'seek',{time:4}),/Unsupported machine action/)
  assert.equal(nav.subject(d,act(st,'find',{id:'payable'}).visit).id,'payable')
})
let placed; try{nav.restore(d,nav.save(d,act(st,'find',{id:'payable'})));placed='restores'}catch(e){placed='REFUSED · '+e.message}
note('H2 third unavailable → saved place with only default third settings',placed)
globalThis.__thirdMode=undefined
const moved=act(st,'seek',{time:4}); const bytes=nav.save(d,act(moved,'find',{id:'payable'}))
globalThis.__thirdMode='down'
try{nav.restore(d,bytes);placed='restores'}catch(e){placed='REFUSED · '+e.message}
note('H3 third unavailable → saved G7 place that also carries a third-domain setting',placed)
globalThis.__thirdMode='throw'
let fault; try{fault=ask(st,free[0]).value}catch(e){fault='THROWS · '+e.message}
note('H4 third read() throws → projection',fault)
try{fault=ask(st,'payable').value}catch(e){fault='THROWS · '+e.message}
note('H4 third read() throws → G7 payable still',fault)
try{fault=JSON.stringify(rt.inspectionContext(d,st.visit,d.nodes.payable)?.summary)}catch(e){fault='THROWS · '+e.message}
note('H4 third read() throws → G7 context still',fault)
console.log('\nprobe1 complete ·',out.length,'records')

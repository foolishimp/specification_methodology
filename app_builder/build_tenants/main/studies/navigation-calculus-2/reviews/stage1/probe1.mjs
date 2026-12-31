// Reviewer probe 1 (read-only on the candidate): standing, future knowledge, round trip, tamper.
import assert from 'node:assert/strict'
import { catalogue } from '../studies/navigation-calculus-2/catalogue.mjs'
import * as nav from '../studies/navigation-calculus-2/navigation.mjs'
const { initial,transition,observe,projection,subject,save,restore,questions,roles,times,scenarios,getPlace } = nav
const d=catalogue(), ns=Object.values(d.nodes)
const base=initial().visit
const out=(k,v)=>console.log(k,typeof v==='string'?v:JSON.stringify(v))

// A. What standing do Original-branch answers on synthetic Harbour subjects carry?
const meterNodes=ns.filter(n=>n.clock==='meter')
out('A meter nodes',meterNodes.map(n=>n.id+':'+n.basis).join(' '))
const seen=new Map()
for(const n of meterNodes)for(const overlay of ['Evidence','Cost','Risk'])for(const scenario of Object.keys(scenarios))
  for(const role of roles)for(const time of times)for(const complete of [true,false]){
    const r=projection(d,{...base,overlay,scenario,role,time,complete},n)
    const k=[scenario,r.kind,r.label,n.basis].join(' | ')
    if(!seen.has(k))seen.set(k,{count:0,example:n.id+'/'+overlay+' => '+r.standing+' :: '+r.value})
    seen.get(k).count++
  }
for(const [k,v] of seen)out('A',k+' | n='+v.count+' | '+v.example)
out('A basis-word in observed standings',[...seen.keys()].filter(k=>k.includes('| observed |')).map(k=>/synthetic|simulated/i.test(k.split(' | ')[2])))

// B. Branch dependence without a hypothetical mark; hypothetical mark on equal answers.
let unmarked=[],marked=0,over=[]
for(const n of ns)for(const overlay of questions)for(const role of roles)for(const time of times)for(const complete of [true,false]){
  const o=projection(d,{...base,overlay,scenario:'original',role,time,complete},n)
  for(const scenario of ['fast','queue']){
    const h=projection(d,{...base,overlay,scenario,role,time,complete},n)
    if(h.value!==o.value&&!/Hypothetical/.test(h.standing))unmarked.push([n.id,overlay,scenario,h.standing,h.value])
    if(/Hypothetical/.test(h.standing))marked++
    if(/Hypothetical · (Faster|Queued)/.test(h.standing)&&!['Evidence','Cost','Risk'].includes(overlay))over.push(n.id)
  }
}
out('B unmarked branch-dependent answers',unmarked.length); out('B marked',marked); out('B marked outside E/C/R',over.length)
// which subjects get the case decision as their Evidence answer
const dec=meterNodes.filter(n=>projection(d,{...base,overlay:'Evidence'},n).value==='Held at close').map(n=>n.id)
out('B meter subjects answering Evidence with the case decision',dec.join(' '))
out('B m2 Evidence',projection(d,{...base,overlay:'Evidence'},d.nodes.m2))
out('B r9 original 12:06',projection(d,{...base,overlay:'Evidence',time:360},d.nodes.r9).standing)
out('B r9 values per branch at 12:06',Object.keys(scenarios).map(s=>projection(d,{...base,overlay:'Evidence',time:360,scenario:s},d.nodes.r9).standing+'='+projection(d,{...base,overlay:'Evidence',time:360,scenario:s},d.nodes.r9).value))

// C. Future knowledge before receipt for non-suppliers.
let leaks=[]
for(const n of meterNodes)for(const overlay of questions)for(const scenario of Object.keys(scenarios))for(const role of ['Receiver','Reviewer'])for(const time of times)for(const complete of [true,false]){
  const v={...base,overlay,scenario,role,time,complete}, m=observe(d,v), arrival=m.service+m.wait
  if(time>=arrival)continue
  const r=projection(d,v,n)
  const text=[r.value,r.standing,m.reason,m.answer].join(' ')
  if(/30 kWh|60 kWh|\$6|12:06|Late/.test(text)||m.value!==null||m.receipt!==null||m.amount!==null)leaks.push([n.id,overlay,scenario,role,time,text])
}
out('C future-knowledge leaks',leaks.length,leaks.slice(0,3))

// D. Missing values and their kind.
const miss=new Map()
for(const n of ns)for(const overlay of questions)for(const scenario of Object.keys(scenarios))for(const role of roles)for(const time of times){
  const r=projection(d,{...base,overlay,scenario,role,time},n)
  if(/unknown|No |Unassessed|Missing/i.test(r.value+' '+r.gap)){const k=r.kind+' | '+r.standing+' | '+r.value;miss.set(k,(miss.get(k)||0)+1)}
}
for(const [k,c] of miss)out('D',k+' | n='+c)

// E. Random walks: save/reopen is exact; back chain equals without reopen; no catalogue mutation.
const frozen=JSON.stringify(d)
let seed=12345; const rnd=n=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed%n}
const pickOf=a=>a[rnd(a.length)]
let walks=0,steps=0,refused=0
for(let w=0;w<400;w++){
  let s=initial()
  for(let i=0;i<40;i++){
    const v=s.visit,n=subject(d,v),kids=d.nodes[v.surface].children
    const acts=[{type:'pan',x:rnd(200)-100,y:rnd(200)-100},{type:'zoom',z:.5+rnd(20)/10},{type:'overlay',value:pickOf(questions)},
      {type:'pivot',view:pickOf(['map','list'])},{type:'back'},{type:'up'},{type:'inspect'},{type:'keep'},
      {type:'find',id:pickOf(ns).id},{type:'find',id:pickOf(['terminal','regional','r7','port','source','audit','harbour','mirror'])}]
    if(kids.length){const k=pickOf(kids);acts.push({type:'select',pick:k.id},{type:'enter',pick:k.id})}
    if(n.links.length)acts.push({type:'follow',id:pickOf(n.links).id},{type:'follow',id:pickOf(n.links).id})
    if(n.clock==='meter')acts.push({type:'seek',time:pickOf(times),role:pickOf(roles),complete:!!rnd(2)},{type:'branch',scenario:pickOf(Object.keys(scenarios))},{type:'branch',scenario:pickOf(Object.keys(scenarios))})
    if(s.kept.length)acts.push({type:'find',kept:rnd(s.kept.length)})
    if(getPlace(d,v))acts.push({type:'move',x:rnd(50),y:rnd(50)})
    const a=pickOf(acts)
    try{s=transition(d,s,a);steps++}catch{refused++}
  }
  const r=restore(d,save(d,s))
  assert.deepEqual(r,s)
  // unwind both and compare every earlier visit and its answers
  let x=s,y=r
  while(x.back.length){
    x=transition(d,x,{type:'back'});y=transition(d,y,{type:'back'})
    assert.deepEqual(y.visit,x.visit)
    const nx=subject(d,x.visit)
    assert.deepEqual(projection(d,y.visit,nx),projection(d,x.visit,nx))
  }
  walks++
}
assert.equal(JSON.stringify(d),frozen)
out('E walks/steps/refused',[walks,steps,refused])

// F. Representation invariance: the answer depends on subject and case, not on view, camera, path or arrival.
let variant=0
for(const n of ns)for(const overlay of questions){
  const a=projection(d,{...base,overlay,scenario:'fast',time:360},n)
  const b=projection(d,{...base,overlay,scenario:'fast',time:360,view:'list',x:9,y:-4,z:2,focus:'x',scroll:5,listScroll:7,surface:'mirror',pick:'snapshot',path:[],via:null},n)
  try{assert.deepEqual(a,b)}catch{variant++}
}
out('F representation-variant answers',variant)

// G. Altered place files.
const tryRestore=(label,mutate,from)=>{
  const raw=JSON.parse(save(d,from)); mutate(raw)
  try{restore(d,JSON.stringify(raw));out('G accepted',label)}catch(e){out('G refused',label+' :: '+e.message)}
}
const act=(s,type,p={})=>transition(d,s,{type,...p})
let g=act(initial(),'find',{id:'port'})
g=act(g,'follow',{id:d.nodes.port.links.find(l=>l.to==='r7').id})
g=act(act(g,'branch',{scenario:'fast'}),'overlay',{value:'Cost'})
const insp=act(g,'inspect')
tryRestore('current visit scenario fast→original (valid value)',r=>{r.visit.scenario='original'},g)
tryRestore('incoming edge replaced by another edge of the same source that leads elsewhere',r=>{const l=d.nodes.port.links.find(l=>l.to!=='r7');r.visit.via.edge=l.id;r.visit.via.label=l.label},g)
tryRestore('incoming label changed without edge',r=>{delete r.visit.via.edge;r.visit.via.label='Observed · live feed'},g)
tryRestore('snapshot context label rewritten to Observed',r=>{r.visit.mirror.context.label='Observed · recorded fixture';r.visit.mirror.context.kind='observed'},insp)
tryRestore('snapshot scenario and context both rewritten consistently to original',r=>{const m=r.visit.mirror;m.scenario='original';m.context={...m.context,kind:'observed',origin:'recorded-fixture',label:'Observed · recorded fixture',source:'R7 fixture record',scenario:'original'}},insp)
tryRestore('snapshot revision changed',r=>{r.visit.mirror.revision='9'},insp)
tryRestore('dataset revision changed',r=>{r.revision='0'.repeat(64)},insp)
tryRestore('format changed to seed',r=>{r.format='private/navigation'},insp)
tryRestore('mirror surface without snapshot',r=>{r.visit.mirror=null},insp)
tryRestore('extra top-level authority field',r=>{r.grant='run'},insp)
tryRestore('back entry with unknown overlay',r=>{r.back[0].overlay='Live'},insp)
tryRestore('positions null',r=>{r.positions=null},insp)
tryRestore('kept: non-visit',r=>{r.kept=[{}]},insp)
// what a consistently rewritten snapshot would show
{const raw=JSON.parse(save(d,insp));const m=raw.visit.mirror;out('G snapshot answer as captured',projection(d,m,d.nodes[m.id]).standing+' :: '+projection(d,m,d.nodes[m.id]).value)}

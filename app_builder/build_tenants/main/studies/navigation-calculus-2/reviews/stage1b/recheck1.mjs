// Reviewer recheck 1 (read-only on the candidate): F-1 standing, gaps, unrelated subjects, R9.
import assert from 'node:assert/strict'
import { catalogue } from '../studies/navigation-calculus-2/catalogue.mjs'
import { initial,transition,observe,projection,subject,save,restore,questions,roles,times,scenarios,getPlace } from '../studies/navigation-calculus-2/navigation.mjs'
const d=catalogue(), ns=Object.values(d.nodes), base=initial().visit
const out=(k,v)=>console.log(k,typeof v==='string'?v:JSON.stringify(v))
const meter=ns.filter(n=>n.clock==='meter'), sc=Object.keys(scenarios)
const cases=function*(){for(const scenario of sc)for(const role of roles)for(const time of times)for(const complete of [true,false])yield {scenario,role,time,complete}}

// A. Standing table for Harbour subjects.
const table=new Map()
for(const n of meter)for(const overlay of ['Evidence','Cost','Risk'])for(const c of cases()){
  const r=projection(d,{...base,overlay,...c},n)
  const k=[c.scenario,r.kind,r.label].join(' | ')
  if(!table.has(k))table.set(k,{n:0,ids:new Set(),ex:n.id+'/'+overlay+' => '+r.standing+' :: '+r.value})
  const t=table.get(k);t.n++;t.ids.add(n.id)
}
for(const [k,t] of table)out('A',k+' | n='+t.n+' | '+[...t.ids].join(',')+' | '+t.ex)
let observedOnSynthetic=0
for(const n of ns.filter(n=>['Synthetic','Example','Scenario','Timing fixture','Hypothetical'].includes(n.basis)))
  for(const overlay of questions)for(const c of cases()){
    const r=projection(d,{...base,overlay,...c},n)
    if(r.kind==='observed'||/observed|recorded|retained/i.test(r.standing))observedOnSynthetic++
  }
out('A observed/recorded/retained wording on any synthetic-basis subject',observedOnSynthetic)

// B. Retained evidence vs authored original timing.
for(const id of ['harbour-replay','run0','run1','run2'])for(const overlay of ['Evidence','Cost','Risk']){
  const r=projection(d,{...base,overlay},d.nodes[id]); out('B',id+'/'+overlay+' => ['+r.kind+'] '+r.standing+' :: '+r.value)
}
const orig=projection(d,{...base,overlay:'Evidence'},d.nodes.terminal), run=projection(d,{...base,overlay:'Evidence'},d.nodes.run0)
out('B original vs retained distinct',{label:orig.label!==run.label,kind:orig.kind!==run.kind,origin:orig.origin!==run.origin})
out('B run answers vary with Harbour case',sc.some(s=>JSON.stringify(projection(d,{...base,overlay:'Evidence',scenario:s,time:420},d.nodes.run0))!==JSON.stringify(run)))

// C. Absence: every absent value is kind missing; no kind-missing answer carries a positive value.
const absent=/unknown|unassessed|^no |missing/i, bad=new Map(), good=new Map()
for(const n of ns)for(const overlay of questions)for(const c of cases()){
  const r=projection(d,{...base,overlay,...c},n)
  const k='['+r.kind+'] '+r.standing+' :: '+r.value
  if(absent.test(r.value)!==(r.kind==='missing'))bad.set(k,(bad.get(k)||0)+1)
  else if(r.kind==='missing')good.set(r.standing+' :: '+r.value,(good.get(r.standing+' :: '+r.value)||0)+1)
}
out('C mismatched absence/kind',[...bad])
for(const [k,c] of good)out('C missing',k+' | n='+c)

// D. Unrelated subjects: which Harbour subjects carry settlement words, and what the others answer.
const words=/held|eligible|approval|settlement|\$/i, carriers=new Set()
for(const n of meter)for(const overlay of questions)for(const c of cases())if(words.test(projection(d,{...base,overlay,...c},n).value))carriers.add(n.id)
out('D subjects carrying the terminal decision',[...carriers])
for(const id of ['m2','r8','supply','substation','service','capacity','price-code','cost-model','audit','source','m1','port','r7'])
  out('D',id+' Evidence@12:07 => '+projection(d,{...base,overlay:'Evidence',time:420},d.nodes[id]).standing+' :: '+projection(d,{...base,overlay:'Evidence',time:420},d.nodes[id]).value)

// E. R9 independence: identical on all branches in every state; total no longer coupled to R7.
let r9var=0
for(const overlay of questions)for(const role of roles)for(const time of times)for(const complete of [true,false]){
  const a=sc.map(scenario=>JSON.stringify(projection(d,{...base,overlay,scenario,role,time,complete},d.nodes.r9)))
  if(new Set(a).size!==1)r9var++
}
out('E r9 states that differ by branch',r9var)
out('E r9 summary',d.nodes.r9.summary)
const alt=structuredClone(d); alt.nodes.r9.reading.receipt=301
for(const scenario of sc){const v={...base,overlay:'Evidence',scenario,time:301};const t=projection(alt,v,alt.nodes.regional)
  out('E r9@12:05:01 clone',scenario+' r7 receipt='+observe(alt,v).receipt+' total=> '+t.standing+' :: '+t.value)}
for(const scenario of sc)for(const time of times){const t=projection(d,{...base,overlay:'Evidence',scenario,time},d.nodes.regional);out('E total',scenario+'@'+time+' => ['+t.kind+'] '+t.standing+' :: '+t.value)}

// F. Regression guards on the changed projection.
let unmarked=0,leaks=0,variant=0
for(const n of ns)for(const overlay of questions)for(const role of roles)for(const time of times)for(const complete of [true,false]){
  const o=projection(d,{...base,overlay,scenario:'original',role,time,complete},n)
  for(const scenario of ['fast','queue']){
    const h=projection(d,{...base,overlay,scenario,role,time,complete},n)
    if((h.value!==o.value||h.kind!==o.kind)&&!/Hypothetical/.test(h.standing))unmarked++
  }
}
for(const n of meter)for(const overlay of questions)for(const c of cases()){
  if(c.role==='Supplier')continue
  const v={...base,overlay,...c},m=observe(d,v)
  if(c.time>=m.service+m.wait)continue
  const r=projection(d,v,n)
  if(n.id!=='r9'&&n.id!=='regional'&&/30 kWh|\$6|12:06|Late/.test([r.value,r.standing,m.reason,m.answer].join(' '))||m.value!==null||m.receipt!==null||m.amount!==null)leaks++
}
for(const n of ns)for(const overlay of questions){
  const a=projection(d,{...base,overlay,scenario:'fast',time:360},n)
  const b=projection(d,{...base,overlay,scenario:'fast',time:360,view:'list',x:9,y:-4,z:2,focus:'x',scroll:5,listScroll:7,surface:'mirror',pick:'snapshot'},n)
  if(JSON.stringify(a)!==JSON.stringify(b))variant++
}
out('F unmarked branch-dependent / future leaks / representation-variant',[unmarked,leaks,variant])
// incomplete inbox before receipt: no decision asserted on any branch
for(const scenario of sc){const v={...base,overlay:'Evidence',scenario,complete:false};const r=projection(d,v,d.nodes.terminal)
  out('F incomplete@12:05',scenario+' => ['+r.kind+'] '+r.standing+' :: '+r.value+' | '+observe(d,v).reason)}
// save/reopen with captures still exact
let seed=777; const rnd=n=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed%n}, pk=a=>a[rnd(a.length)]
for(let w=0;w<150;w++){
  let s=initial()
  for(let i=0;i<40;i++){
    const v=s.visit,n=subject(d,v),kids=d.nodes[v.surface].children
    const acts=[{type:'overlay',value:pk(questions)},{type:'pivot',view:pk(['map','list'])},{type:'back'},{type:'inspect'},{type:'keep'},
      {type:'find',id:pk(['terminal','regional','r7','r9','m2','run0','harbour','atlas','mirror'])}]
    if(kids.length)acts.push({type:'select',pick:pk(kids).id})
    if(n.links.length)acts.push({type:'follow',id:pk(n.links).id})
    if(n.clock==='meter')acts.push({type:'seek',time:pk(times),role:pk(roles),complete:!!rnd(2)},{type:'branch',scenario:pk(sc)})
    if(s.kept.length)acts.push({type:'find',kept:rnd(s.kept.length)})
    try{s=transition(d,s,pk(acts))}catch{}
  }
  assert.deepEqual(restore(d,save(d,s)),s)
}
out('F 150 walks save/reopen exact','ok')

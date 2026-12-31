// Stage 5 probe A (Node only). Unfamiliar subject through the documented
// `domains` seam, in memory. VARIED: one extra trusted module is appended to the
// exported `domains` array before runtime.mjs is evaluated. Nothing on disk changes.
// RETAINED: the unmodified catalogue, reducer (navigation.mjs) and runtime.mjs.
// This result is separate from running the supplied offline page (see s5c.mjs).
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {domains} from '../studies/navigation-calculus-2/domains.mjs'
import {coldchain,KEY,IDS,SRC,seen,flags} from './s5case.mjs'

const baseKeys=domains.map(m=>m.key)
domains.push(coldchain)
const {catalogue}=await import('../studies/navigation-calculus-2/catalogue.mjs')
const nav=await import('../studies/navigation-calculus-2/navigation.mjs')
const rt=await import('../studies/navigation-calculus-2/runtime.mjs')
const {investigate}=await import('../studies/navigation-calculus-2/recovery.mjs')

const results=[]
function check(name,fn){
  try{const note=fn();results.push(['PASS',name,note??''])}
  catch(e){results.push(['FAIL',name,String(e.message).split('\n').slice(0,6).join(' | ')])}
}
const clone=x=>JSON.parse(JSON.stringify(x))
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const pinned=JSON.parse(readFileSync(new URL('../dist/multiverse-lab/navigation-calculus-2/dataset.json',import.meta.url),'utf8'))
const d=catalogue()
const dj=clone(d)

check('A1 variation is exactly one machine, six subjects, one atlas placement',()=>{
  assert.deepEqual(baseKeys,['handover@1','settlement@1','project-recovery@1'])
  assert.deepEqual(d.machines,[...baseKeys,KEY])
  const extra=Object.keys(dj.nodes).filter(id=>!Object.hasOwn(pinned.nodes,id))
  assert.deepEqual(extra.sort(),[...IDS].sort())
  let changed=[]
  for(const id of Object.keys(pinned.nodes))if(!same(pinned.nodes[id],dj.nodes[id]))changed.push(id)
  assert.deepEqual(changed,['atlas'])
  const {children,...rest}=dj.nodes.atlas, {children:before,...old}=pinned.nodes.atlas
  assert.ok(same(rest,old)&&same(children.slice(0,-1),before)&&children.at(-1).id==='clinic')
  const {[KEY]:mine,...others}=dj.inputs
  assert.ok(same(others,pinned.inputs)&&mine.readings.length===12)
  const {[SRC]:probe,...sources}=dj.sources
  assert.ok(same(sources,pinned.sources)&&/^[0-9a-f]{64}$/.test(probe))
  for(const k of ['pins','projects','reviews','runs','suggestions','inspection','root','start','format'])assert.ok(same(dj[k],pinned[k]),k)
  assert.notEqual(d.revision,pinned.revision)
  return Object.keys(pinned.nodes).length+' original subjects byte-equal as JSON; dataset revision '+pinned.revision.slice(0,8)+' → '+d.revision.slice(0,8)
})

const at=(cases,overlay='Evidence',view='map')=>({...nav.home(d),cases:{[KEY]:{asOf:510,lens:'formal',complete:true,alt:'original',...cases}},overlay,view})
const ask=(id,cases,overlay,view)=>nav.projection(d,at(cases,overlay,view),d.nodes[id])

// Hand-written oracle. Not produced by the fixture's own function.
const oracle=[
  [{asOf:510},'missing','Undetermined · hold','Formal · cold-chain procedure C1 · Incomplete log'],
  [{asOf:535},'formal','Quarantine · pharmacist decides','Formal · cold-chain procedure C1'],
  [{asOf:550},'formal','Quarantine · pharmacist decides','Formal · cold-chain procedure C1'],
  [{asOf:535,complete:false},'formal','Quarantine · pharmacist decides','Formal · cold-chain procedure C1'],
  [{asOf:510,alt:'alarm'},'missing','Undetermined · hold','Hypothetical · Door alarm · Incomplete log'],
  [{asOf:535,alt:'alarm'},'simulated','Release permitted · note 15 min','Hypothetical · Door alarm'],
  [{asOf:535,alt:'alarm',complete:false},'missing','Undetermined · hold','Hypothetical · Door alarm · Incomplete log'],
  [{asOf:510,alt:'rule30'},'simulated','Quarantine · pharmacist decides','Hypothetical · 30-min rule'],
  [{asOf:550,alt:'nolog'},'missing','Decision unknown','Hypothetical · No log · Log unavailable'],
  [{asOf:535,lens:'observed'},'missing','No register entry yet','Observed · session register · Missing'],
  [{asOf:550,lens:'observed'},'observed','4 doses given 09:05 · no release recorded','Observed · session register'],
  [{asOf:550,lens:'observed',alt:'alarm'},'missing','Not carried into this copy','Hypothetical · Door alarm · Original record only']
]
check('A2 twelve hand-derived decisions read back with value, kind and standing',()=>{
  for(const [cases,kind,value,standing] of oracle){
    const a=ask('cc-batch',cases)
    assert.deepEqual([a.kind,a.value,a.standing],[kind,value,standing],JSON.stringify(cases))
  }
  const r=ask('cc-batch',{asOf:550},'Risk'), c=ask('cc-batch',{asOf:550},'Cost')
  assert.deepEqual([r.kind,r.value,r.standing],['interpreted','Doses given against quarantine','Compared · procedure vs register'])
  assert.equal(c.value,'£380.00 at stake · 40 doses')
  assert.equal(ask('cc-calc',{asOf:535}).value,'60 min above 8.0 °C')
  assert.equal(ask('cc-calc',{asOf:510}).standing,'Derived · logger readings · Incomplete log')
  assert.equal(ask('cc-log',{asOf:510},'Cost').value,'No cost mapping')
})

const combos=[]
for(const alt of ['original','alarm','rule30','nolog'])for(const asOf of [510,535,550])
  for(const complete of [true,false])for(const lens of ['formal','observed'])combos.push({alt,asOf,complete,lens})
check('A2 all 48 settings × 6 subjects × 5 questions × 2 renderers keep the three standings apart',()=>{
  let n=0
  const fixed=Object.fromEntries(IDS.map(id=>[id,['Structure','Owner'].map(q=>JSON.stringify(ask(id,{},q)))]))
  for(const c of combos)for(const id of IDS){
    for(const q of ['Evidence','Cost','Risk']){
      const a=ask(id,c,q), b=ask(id,c,q,'list')
      assert.ok(same(a,b),'renderer changed an answer')
      n++
      if(a.standing==='Missing')continue                     // no mapping for this question
      const hypo=a.standing.includes('Hypothetical')
      assert.equal(hypo,c.alt!=='original',id+' '+q+' '+JSON.stringify(c)+' → '+a.standing)
      if(c.alt!=='original')assert.ok(['simulated','missing'].includes(a.kind),a.kind)
      if(a.kind==='observed')assert.ok(c.alt==='original'&&c.asOf>=545,'observed outside the record')
    }
    for(const [i,q] of ['Structure','Owner'].entries()){
      const a=ask(id,c,q)
      assert.equal(JSON.stringify(a),fixed[id][i])
      assert.equal(a.standing,'Formal · catalogue')
    }
  }
  return n+' case-dependent reads; Structure and Owner never vary with the case'
})

// Integrated journey: decision → alternative → evidence → computation →
// reader implementation in another world → inspect → another machine → return.
let s=nav.initial(d)
const go=a=>{s=nav.transition(d,s,a);return s}
const here=()=>nav.subject(d,s.visit)
const read=()=>nav.projection(d,s.visit,here())
const five=()=>nav.questions.map(q=>JSON.stringify(nav.projection(d,{...s.visit,overlay:q},here())))
let decision,decisionFive,decisionView,trial,trialFive,calcVisit,pushes
check('A3 journey out: seek edits in place, branch pushes, the case travels with the visit',()=>{
  go({type:'find',id:'cc-batch'});go({type:'overlay',value:'Evidence'})
  assert.deepEqual([s.visit.surface,s.visit.pick,read().value],['clinic','cc-batch','Undetermined · hold'])
  const depth=s.back.length
  go({type:'seek',asOf:535})
  assert.equal(s.back.length,depth)
  assert.equal(read().value,'Quarantine · pharmacist decides')
  go({type:'keep'})
  decision=clone(s.visit);decisionFive=five();decisionView=JSON.stringify(rt.machineView(d,s.visit,here()))
  assert.throws(()=>nav.transition(d,s,{type:'seek',alt:'alarm'}),/Unsupported machine action/)
  assert.throws(()=>nav.transition(d,s,{type:'branch',asOf:550}),/Unsupported machine action/)
  assert.throws(()=>nav.transition(d,s,{type:'branch',alt:'cheaper'}),/Invalid machine settings/)
  go({type:'branch',alt:'alarm'})
  assert.equal(s.back.length,depth+1)
  assert.deepEqual([read().kind,read().value,read().standing],['simulated','Release permitted · note 15 min','Hypothetical · Door alarm'])
  trial=clone(s.visit);trialFive=five()
  go({type:'follow',id:'cc-batch#0'})
  assert.deepEqual([here().id,read().value,read().standing],['cc-log','12 readings through 08:45','Hypothetical · Door alarm'])
  go({type:'back'})
  assert.deepEqual(clone(s.visit),trial)
  go({type:'follow',id:'cc-batch#3'})
  const view=rt.machineView(d,s.visit,here())
  assert.deepEqual([here().id,view.arrival,read().value],['cc-calc','cc-batch#3','15 min above 8.0 °C'])
  assert.ok(view.panel.details[0][1].includes('export function excursion')||view.panel.details[0][1].includes('function excursion'))
  assert.ok(view.panel.details[0][1].includes(d.sources[SRC]))
  calcVisit=clone(s.visit)
  go({type:'follow',id:'cc-calc#1'})
  assert.deepEqual([s.visit.surface,here().id],['mirror','lens'])
  assert.deepEqual([s.visit.mirror.id,s.visit.mirror.via.edge],['cc-calc','cc-batch#3'])
  assert.match(s.visit.mirror.context.summary,/Hypothetical · Door alarm · as of 08:55/)
  assert.doesNotMatch(read().standing,/Hypothetical/)
  go({type:'inspect'});go({type:'pivot',view:'list'});go({type:'overlay',value:'Risk'})
  assert.deepEqual([s.visit.mirror.id,s.visit.mirror.prior.length,s.visit.mirror.prior[0].id],['lens',1,'cc-calc'])
  const back=nav.restore(d,nav.save(d,s))
  assert.deepEqual(clone(back),clone({visit:s.visit,back:s.back,positions:s.positions,kept:s.kept}))
  go({type:'find',id:'payable'});go({type:'branch',scenario:'later'})
  const g7=nav.projection(d,{...s.visit,overlay:'Evidence'},here())
  assert.match(g7.standing,/Hypothetical · 16:10 copy/);assert.match(g7.value,/4,500\.00/)
  assert.equal(s.visit.cases[KEY].alt,'alarm')
  pushes=s.back.length
})
check('A3 journey back: the trial, then the original decision, with every answer identical',()=>{
  let n=0
  while(here().id!=='cc-batch'){go({type:'back'});n++;assert.ok(n<20)}
  assert.deepEqual(clone(s.visit),trial)
  assert.deepEqual(five(),trialFive)
  go({type:'back'})
  assert.deepEqual(clone(s.visit),decision)
  assert.deepEqual(five(),decisionFive)
  assert.equal(JSON.stringify(rt.machineView(d,s.visit,here())),decisionView)
  assert.equal(s.visit.cases['settlement@1'],undefined)
  go({type:'find',id:'terminal'});go({type:'find',kept:0})
  assert.deepEqual(clone(s.visit),decision)
  go({type:'back'});go({type:'back'})
  return n+' Back steps from the G7 copy to the clinic trial; the kept visit reopens the same decision'
})

check('A4 other machines never receive or change the clinic case, and are unchanged by its presence',()=>{
  assert.ok(seen.length>500)
  assert.ok(seen.every(x=>x.keys==='alt,asOf,complete,lens'))
  let n=0
  for(const node of Object.values(pinned.nodes))if(node.machine)for(const q of ['Evidence','Cost','Risk']){
    const a=nav.projection(pinned,{...nav.home(pinned),overlay:q},node)
    const b=nav.projection(d,{...at({alt:'nolog',asOf:550,lens:'observed'}),overlay:q},d.nodes[node.id])
    assert.ok(same(a,b),node.id+' '+q);n++
  }
  const base=ask('cc-batch',{asOf:535})
  const mixed=nav.projection(d,{...at({asOf:535}),cases:{[KEY]:{asOf:535,lens:'formal',complete:true,alt:'original'},
    'settlement@1':{asOf:970,scenario:'later'},'handover@1':{role:'Supplier',time:420,complete:false,scenario:'queue'}}},d.nodes['cc-batch'])
  assert.ok(same(base,mixed))
  return n+' answers of the three delivered machines identical with and without the fourth'
})

check('A5 guarded connection: missing evidence refuses the hop and leaves the visit alone',()=>{
  let t=nav.transition(d,nav.initial(d),{type:'find',id:'cc-batch'})
  t=nav.transition(d,t,{type:'branch',alt:'nolog'})
  const before=JSON.stringify(t)
  assert.throws(()=>nav.transition(d,t,{type:'follow',id:'cc-batch#3'}),/Machine refused this connection/)
  assert.equal(JSON.stringify(t),before)
  assert.equal(nav.transition(d,t,{type:'follow',id:'cc-batch#0'}).visit.pick,'cc-log')
})

// ---- Boundaries: what does not transfer ----
check('B1 five fixed questions: a sixth answer exists in the machine and has no route',()=>{
  const view=rt.machineView(d,at({asOf:535}),d.nodes['cc-batch'])
  assert.equal(view.answers.Authority.value,'Duty pharmacist only')
  assert.throws(()=>nav.transition(d,nav.initial(d),{type:'overlay',value:'Authority'}),/Unknown question/)
  const bytes=nav.save(d,{...nav.initial(d),visit:{...nav.home(d),overlay:'Authority'}})
  assert.throws(()=>nav.restore(d,bytes),/Invalid camera or overlay/)
  assert.deepEqual(nav.questions,['Structure','Evidence','Cost','Risk','Owner'])
})
check('B2 Owner is catalogue text only: who acted in the record cannot appear under Owner',()=>{
  const a=ask('cc-batch',{asOf:550,lens:'observed'},'Owner'), b=ask('cc-batch',{alt:'rule30'},'Owner')
  assert.deepEqual([a.value,a.standing],['Duty pharmacist','Formal · catalogue'])
  assert.ok(same(a,b))
})
check('B3 standing is the module author\'s convention: a mislabelled trial is displayed and saved unchallenged',()=>{
  flags.sloppy=true
  try{
    const a=ask('cc-batch',{asOf:535,alt:'alarm'})
    assert.deepEqual([a.kind,a.standing,a.value],['observed','Observed · session register','Release permitted · note 15 min'])
    let t=nav.transition(d,nav.initial(d),{type:'find',id:'cc-batch'})
    t=nav.transition(d,t,{type:'seek',asOf:535});t=nav.transition(d,t,{type:'branch',alt:'alarm'})
    t=nav.transition(d,t,{type:'inspect'})
    nav.restore(d,nav.save(d,t))
  }finally{flags.sloppy=false}
  assert.equal(ask('cc-batch',{asOf:535,alt:'alarm'}).standing,'Hypothetical · Door alarm')
})
check('B4 a private place is bound to one dataset revision: adding a case orphans every saved place',()=>{
  const old=nav.save(pinned,nav.transition(pinned,nav.initial(pinned),{type:'find',id:'payable'}))
  assert.throws(()=>nav.restore(d,old),/Saved place needs its original dataset/)
  assert.throws(()=>nav.restore(pinned,nav.save(d,s)),/Saved place needs its original dataset/)
  assert.equal(nav.restore(pinned,old).visit.pick,'payable')
})
check('B5 Back is bounded at 128 visits with no marker; Keep still recovers the decision',()=>{
  let t=nav.transition(d,nav.initial(d),{type:'find',id:'cc-batch'})
  t=nav.transition(d,t,{type:'seek',asOf:535});t=nav.transition(d,t,{type:'keep'})
  const origin=JSON.stringify(t.visit)
  for(let i=0;i<70;i++){t=nav.transition(d,t,{type:'follow',id:'cc-batch#0'});t=nav.transition(d,t,{type:'find',id:'cc-batch'})}
  assert.equal(t.back.length,128)
  for(let i=0;i<128;i++)t=nav.transition(d,t,{type:'back'})
  assert.equal(t.back.length,0)
  assert.notEqual(JSON.stringify(t.visit),origin)
  assert.equal(nav.transition(d,t,{type:'back'}),t)
  t=nav.transition(d,t,{type:'find',kept:0})
  assert.equal(JSON.stringify(t.visit),origin)
  return 'after 140 pushes the oldest 12 visits, including the decision, are gone from Back'
})
check('B6 the Stage 4 adapter is bound to its fixture: another project is refused before any replay',()=>{
  const project={format:'multiverse.project/1',id:'clinic',name:'Clinic',members:[],kept:[],trail:[],
    view:{query:'',layer:'map',x:0,y:0,zoom:1,scrollY:0,focus:'location',active:null,selection:null}}
  assert.throws(()=>investigate({project,models:[]},{library:'original',action:'target'}),/Unexpected recovery origin/)
})
check('B7 the read receives the arrival (fourth argument), contrary to README line 31',()=>{
  assert.ok(seen.every(x=>x.args===4))
  assert.ok(seen.some(x=>x.via==='cc-batch#3'))
  const readme=readFileSync(new URL('../studies/navigation-calculus-2/README.md',import.meta.url),'utf8')
  assert.ok(readme.includes('The machine sees its own settings without view, camera or arrival.'))
  assert.ok(!/guarded/.test(readme.split('## Machine contract for replay')[1].split('## Follow a shared revision')[0]))
})

for(const [status,name,note] of results)console.log(status,'·',name,note?'\n      '+note:'')
const failed=results.filter(r=>r[0]==='FAIL').length
console.log('\ns5a',results.length-failed,'passed',failed,'failed · fixture reads',seen.length,'· dataset',d.revision)
process.exitCode=failed?1:0

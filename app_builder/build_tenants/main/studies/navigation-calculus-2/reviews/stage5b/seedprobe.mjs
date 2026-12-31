// Reviewer probe (stage5b). Unfamiliar subject: a community seed library deciding
// whether bean lot K-17 may be lent. In-memory registration only; shared code unchanged.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {domains} from '../studies/navigation-calculus-2/domains.mjs'
import {answer,missing} from '../studies/navigation-calculus-2/observation.mjs'

const src='build_tenants/main/reviewer/seedprobe.mjs'
const KEY='seedlot@1', REV='K17-a'
const plans={original:'Original',retest:'Retest 200',strict:'Strict 90%'}
let badRevision=false
const seedlot={
  key:KEY,revision:REV,
  subjects:['seed','seed/tray','seed/rate','seed/lend'],
  controls:[
    {key:'day',label:'Log read through day',initial:7,options:[[3,'Day 3'],[5,'Day 5'],[7,'Day 7']]},
    {key:'sealed',label:'Day 7 page present',initial:true,toggle:true},
    {key:'plan',label:'Lot plan',initial:'original',branch:true,options:Object.entries(plans)}
  ],
  inputs(){return {lot:'K-17',tested:50,sprouted:{3:12,5:37,7:43},threshold:80,retest:{tested:200,sprouted:150}}},
  prepare(nodes){
    const make=(parent,id,title,summary,props={})=>{
      if(Object.hasOwn(nodes,id))throw Error('probe clash '+id)
      nodes[id]={id,title,summary,kind:'Surface',basis:'Study',owner:'Seed library volunteers',revision:'1',source:src,
        children:[],links:[],evidence:[],...props}
      nodes[parent].children.push({id,ref:id})
    }
    const link=(from,to,label,kind='relation',guarded=false)=>{
      const links=nodes[from].links
      links.push({id:from+'#'+links.length,to,label,kind,...(guarded?{guarded:true}:{})})
    }
    const m={revision:REV,basis:'Implemented'}
    make('mv','seed','Seed library · lot K-17','May the Tarbais bean lot be lent this season?',{...m,kind:'Investigation'})
    make('seed','seed/rule','Lending rule','Lend only lots with at least 80% germination.',{kind:'Rule',basis:'Definition',
      evidence:[{title:'Library handbook',source:'handbook §4 (fictional)',detail:'Germination ≥ 80% of seeds tested.'}]})
    make('seed','seed/tray','Tray count','Sprouted seeds counted from the tray log.',{...m,revision:badRevision?'2':REV,kind:'Observation'})
    make('seed','seed/moisture','Storage moisture','Never recorded for this lot.',{kind:'Measure',basis:'unknown',owner:undefined,
      evidence:[{title:'Storage sheet',source:'sheet K (fictional)',detail:'No moisture column.'}]})
    make('seed','seed/shelf','Shelf life','Assumed three years for beans.',{kind:'Measure',basis:'assumed'})
    make('seed','seed/rumour','Neighbour says','Said to sprout well.',{kind:'Claim',basis:'Hearsay'})
    make('seed','seed/rate','Germination rate','Sprouted ÷ tested.',{...m,kind:'Computation'})
    make('seed','seed/lend','Lending decision','Lend, hold or blocked.',{...m,kind:'Decision'})
    link('seed/rate','seed/tray','Input 1','input')
    link('seed/rate','seed/rule','Checked against')
    link('seed/lend','seed/rate','Trace the rate','relation',true)
    link('seed/lend','seed/tray','Open final count','relation',true)
    link('seed/lend','seed/moisture','Missing input')
    link('seed/lend','payable','Compare a cutoff rule')
  },
  available(d){const i=d.inputs?.[this.key];return i?.lot==='K-17'&&Number.isInteger(i.tested)&&i.tested>0},
  read(d,v,n,via){
    const i=d.inputs[KEY], trial=v.plan!=='original', retest=v.plan==='retest'
    const hyp={kind:'simulated',origin:'simulation',label:'Hypothetical · '+plans[v.plan],plan:v.plan}
    const obs=retest?hyp:{kind:'observed',origin:'source-report',label:'Reported · tray log K-17'}
    const der=trial?hyp:{kind:'derived',origin:'tray-log',label:'Derived · tray log K-17'}
    const tested=retest?i.retest.tested:i.tested
    const pageGap=v.day===7&&!v.sealed?'Day 7 page missing':null
    const count=pageGap?null:retest?(v.day===7?i.retest.sprouted:null):i.sprouted[v.day]
    const countGap=pageGap??(count===null?'Retest not finished':null)
    const rateGap=countGap??(v.day<7?'Count not final':null)
    const threshold=v.plan==='strict'?90:i.threshold
    const pct=count===null?null:Math.round(count*1000/tested)/10
    const tray=count===null?missing('Count unknown',src,obs,countGap):answer(count+' of '+tested+' sprouted · day '+v.day,obs,src)
    const rate=count===null?missing('Rate unknown',src,der,countGap):answer(pct.toFixed(1)+'%'+(rateGap?' provisional':''),der,src,rateGap??undefined)
    const lend=rateGap?missing('Decision blocked',src,der,rateGap):answer(pct>=threshold?'Lend':'Hold',der,src)
    const primary=({'seed/tray':tray,'seed/rate':rate})[n.id]??lend
    const answers={Evidence:primary}
    if(n.id==='seed'||n.id==='seed/lend')answers.Risk=rateGap?missing('Unassessed',src,der,rateGap):answer(pct>=threshold?'Low':'Viability risk',der,src)
    const edge=via?.edge&&d.nodes[via.from]?.links.find(l=>l.guarded&&l.id===via.edge&&l.to===n.id)
    const ok=edge&&(n.id!=='seed/tray'||(v.day===7&&v.sealed))
    const summary='Lot K-17 · '+der.label+' · day '+v.day+(v.sealed?'':' · page missing')
    return {arrival:ok?edge.id:undefined,answers,
      context:{...der,source:src,summary,rows:[['Plan',plans[v.plan]],['Day',String(v.day)],['Threshold',threshold+'%']]},
      panel:{id:'seedlot',title:'Lot K-17',primary,related:[['Tray',tray],['Rate',rate]],
        notes:[trial?'Copy only. Original rule 80% and the 50-seed log stay as recorded.':'Tray log as reported.'],
        trace:count===null?'No count · '+countGap:'sprouted '+count+' ÷ tested '+tested+' = '+pct.toFixed(1)+'% · threshold '+threshold+'% → '+lend.value,
        foot:'Fictional lot · no lending occurs.'}}
  }
}
domains.push(seedlot)   // temporary, in-memory; before the runtime builds its registry
const study='../studies/navigation-calculus-2/'
const {catalogue}=await import(study+'catalogue.mjs')
const {transition,initial,projection,pathOf,subject,save,restore,keptIndex}=await import(study+'navigation.mjs')
const {machineView}=await import(study+'runtime.mjs')

const out=[]; let failed=0
const t=(name,fn)=>{try{const note=fn();out.push('PASS '+name+(note?' · '+note:''))}catch(e){failed++;out.push('FAIL '+name+' · '+String(e.message).split('\n').slice(0,4).join(' | '))}}
const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.freeze(o);for(const x of Object.values(o))freeze(x)}return o}

const d=freeze(catalogue())
const pinned=JSON.parse(readFileSync(new URL('../dist/multiverse-lab/navigation-calculus-2/dataset.json',import.meta.url),'utf8'))
const mine=id=>id==='seed'||id.startsWith('seed/')
const go=(s,a)=>transition(d,s,a)
const at=(s,id)=>go(s,{type:'find',id})
const ev=(s,overlay='Evidence',n=subject(d,s.visit))=>projection(d,{...s.visit,overlay},n)
const lk=(s,label)=>subject(d,s.visit).links.find(l=>l.label===label).id
const throws=(fn,re)=>assert.throws(fn,re)

t('T1 isolation: every pinned subject unchanged except one added placement on mv',()=>{
  const ids=Object.keys(d.nodes).filter(id=>!mine(id))
  assert.deepEqual(ids.sort(),Object.keys(pinned.nodes).sort())
  const changed=ids.filter(id=>JSON.stringify(d.nodes[id])!==JSON.stringify(pinned.nodes[id]))
  assert.deepEqual(changed,['mv'])
  const mv={...d.nodes.mv,children:d.nodes.mv.children.filter(p=>p.id!=='seed')}
  assert.equal(JSON.stringify(mv),JSON.stringify(pinned.nodes.mv))
  assert.notEqual(d.revision,pinned.revision)
  for(const k of Object.keys(pinned.inputs))assert.equal(JSON.stringify(d.inputs[k]),JSON.stringify(pinned.inputs[k]))
  return 'added '+Object.keys(d.nodes).filter(mine).length+' subjects · pinned '+pinned.revision.slice(0,8)+' → probe '+d.revision.slice(0,8)
})
t('T2 every new subject is addressable; bindings as declared',()=>{
  for(const id of Object.keys(d.nodes).filter(mine))pathOf(d,id)
  assert.deepEqual(Object.keys(d.nodes).filter(id=>d.nodes[id].machine===KEY).sort(),[...seedlot.subjects].sort())
  assert.ok(d.machines.includes(KEY)&&d.sources[src])
})
let s0=initial(d)
t('T3 static kinds: formal, assumed, unknown and unrecognised basis stay distinct',()=>{
  const k=id=>{const r=ev(at(s0,id));return r.kind+'|'+r.standing+'|'+r.value}
  assert.match(k('seed/rule'),/^formal\|Formal · definition\|1 source/)
  assert.match(k('seed/moisture'),/^missing\|Unknown · source/)
  assert.match(k('seed/shelf'),/^missing\|/)          // assumed node without evidence: absence is a gap
  assert.equal(d.nodes['seed/shelf'].provenance.kind,'assumed')
  assert.equal(d.nodes['seed/rumour'].provenance.kind,'missing')   // unrecognised basis is not promoted
  assert.equal(ev(at(s0,'seed/moisture'),'Owner').kind,'missing')
  assert.equal(ev(at(s0,'seed/rule'),'Structure').value,'Rule')
  return [k('seed/rule'),k('seed/moisture'),k('seed/shelf'),k('seed/rumour')].join(' ; ')
})
const rate0=at(s0,'seed/rate')
t('T4 original computation traced: 43 ÷ 50 = 86.0% ≥ 80% → Lend, derived not observed',()=>{
  const r=ev(rate0), view=machineView(d,rate0.visit,d.nodes['seed/rate'])
  assert.equal(r.value,(43/50*100).toFixed(1)+'%'); assert.equal(r.kind,'derived'); assert.equal(r.gap,'')
  assert.equal(view.panel.trace,'sprouted 43 ÷ tested 50 = 86.0% · threshold 80% → Lend')
  const tray=go(rate0,{type:'follow',id:lk(rate0,'Input 1')})
  assert.equal(ev(tray).kind,'observed'); assert.equal(ev(tray).value,'43 of 50 sprouted · day 7')
  assert.deepEqual([tray.visit.via.from,tray.visit.via.label,tray.visit.via.edge],['seed/rate','Input 1','seed/rate#0'])
  assert.deepEqual(go(tray,{type:'back'}),rate0)
  const rule=go(rate0,{type:'follow',id:lk(rate0,'Checked against')})
  assert.equal(ev(rule).kind,'formal')
  assert.deepEqual(go(rule,{type:'back'}),rate0)
  assert.equal(ev(rate0,'Cost').value,'No cost mapping'); assert.equal(ev(rate0,'Cost').kind,'missing')
})
t('T5 seek edits the visit, keeps kind, qualifies with a gap; invalid seeks refused',()=>{
  const s=go(rate0,{type:'seek',day:5})
  assert.equal(s.back.length,rate0.back.length)
  const r=ev(s); assert.deepEqual([r.value,r.kind,r.gap],['74.0% provisional','derived','Count not final'])
  assert.match(r.standing,/Derived · tray log K-17 · Count not final/)
  const lend=ev(at(s,'seed/lend')); assert.deepEqual([lend.value,lend.kind,lend.gap],['Decision blocked','missing','Count not final'])
  throws(()=>go(rate0,{type:'seek',day:4}),/Invalid machine settings/)
  throws(()=>go(rate0,{type:'seek',day:'5'}),/Invalid machine settings/)
  throws(()=>go(rate0,{type:'branch',day:5}),/Unsupported machine action/)
  throws(()=>go(rate0,{type:'seek',plan:'retest'}),/Unsupported machine action/)
  throws(()=>go(rate0,{type:'seek',sealed:'no'}),/Invalid machine settings/)
  throws(()=>go(at(s0,'seed/rule'),{type:'seek',day:5}),/Unsupported machine action/)
  assert.equal(go(rate0,{type:'seek',day:7}),rate0)
})
t('T6 toggle exposes a gap without inventing a value or losing the origin label',()=>{
  const s=at(go(rate0,{type:'seek',sealed:false}),'seed/tray'), r=ev(s)
  assert.deepEqual([r.value,r.kind,r.gap],['Count unknown','missing','Day 7 page missing'])
  assert.match(r.standing,/Reported · tray log K-17 · Day 7 page missing/)
})
const retest=go(rate0,{type:'branch',plan:'retest'})
t('T7 branch is an isolated, labelled hypothetical; Back restores the original exactly',()=>{
  assert.equal(retest.back.length,rate0.back.length+1)
  const r=ev(retest); assert.deepEqual([r.value,r.kind,r.standing],[(150/200*100).toFixed(1)+'%','simulated','Hypothetical · Retest 200'])
  const view=machineView(d,retest.visit,d.nodes['seed/rate'])
  assert.equal(view.panel.trace,'sprouted 150 ÷ tested 200 = 75.0% · threshold 80% → Hold')
  for(const id of seedlot.subjects){const x=ev(at(retest,id));assert.ok(['simulated','missing'].includes(x.kind)&&/Hypothetical/.test(x.standing),id+' '+x.standing)}
  assert.equal(ev(at(retest,'seed/rule')).kind,'formal')      // the formal rule is not relabelled by a trial
  const strict=go(rate0,{type:'branch',plan:'strict'})
  assert.deepEqual([ev(at(strict,'seed/lend')).value,ev(at(strict,'seed/lend')).kind],['Hold','simulated'])
  assert.deepEqual(go(retest,{type:'back'}),rate0)
  assert.equal(ev(go(retest,{type:'back'})).value,'86.0%')
})
t('T8 a trial stays identifiable away from its inspector and does not leak into another machine',()=>{
  const surface=at(retest,'seed')
  assert.equal(surface.visit.pick,null); assert.match(ev(surface).standing,/Hypothetical · Retest 200/)
  const up=go(surface,{type:'up'})
  assert.deepEqual([up.visit.surface,up.visit.pick],['mv','seed'])
  assert.match(ev(up).standing,/Hypothetical · Retest 200/); assert.match(ev(up,'Risk').value,/Viability risk/)
  const lend=at(retest,'seed/lend')
  const g7=go(lend,{type:'follow',id:lk(lend,'Compare a cutoff rule')})
  assert.equal(subject(d,g7.visit).id,'payable')
  assert.equal(JSON.stringify(ev(g7)),JSON.stringify(ev(at(s0,'payable'))))
  assert.equal(g7.visit.cases[KEY].plan,'retest')
  const there=go(g7,{type:'branch',scenario:'later'})
  assert.match(ev(there).standing,/Hypothetical · 16:10 copy/)
  const home=go(go(there,{type:'back'}),{type:'back'})
  assert.deepEqual(home,lend); assert.equal(ev(home).value,'Hold')
  assert.equal(JSON.stringify(ev(at(there,'seed/rate'))),JSON.stringify(ev(retest)))
})
const lend0=at(s0,'seed/lend')
t('T9 guarded follow: accepted only when the destination acknowledges; refusal leaves the visit untouched',()=>{
  const ok=go(lend0,{type:'follow',id:lk(lend0,'Open final count')})
  assert.equal(subject(d,ok.visit).id,'seed/tray'); assert.equal(ok.visit.via.edge,'seed/lend#1')
  assert.deepEqual(go(ok,{type:'back'}),lend0)
  const early=go(lend0,{type:'seek',day:5})
  throws(()=>go(early,{type:'follow',id:lk(early,'Open final count')}),/Machine refused this connection/)
  const traced=go(early,{type:'follow',id:lk(early,'Trace the rate')})
  assert.equal(subject(d,traced.visit).id,'seed/rate'); assert.equal(ev(traced).value,'74.0% provisional')
  assert.deepEqual(go(traced,{type:'back'}),early)
  throws(()=>go(lend0,{type:'follow',id:'seed/rate#0'}),/Relationship is not available here/)
  // Ordinary arrival at the same node carries no guarded acknowledgement.
  assert.equal(machineView(d,at(s0,'seed/tray').visit,d.nodes['seed/tray']).arrival,undefined)
})
t('T10 keep, inspect, save and restore carry the hypothetical with its meaning; tampering is refused',()=>{
  let s=go(at(retest,'seed/lend'),{type:'overlay',value:'Risk'})
  s=go(s,{type:'keep'}); assert.equal(keptIndex(s),0)
  const kept=s.visit
  s=go(at(s,'terminal'),{type:'pivot',view:'list'})
  s=go(s,{type:'find',kept:0}); assert.deepEqual(s.visit,kept)
  const seen=go(s,{type:'inspect'}), m=seen.visit.mirror
  assert.deepEqual([m.id,m.revision,m.context.kind,m.overlay],['seed/lend',REV,'simulated','Risk'])
  assert.match(m.context.summary,/Hypothetical · Retest 200/)
  const bytes=save(d,seen)
  assert.deepEqual(restore(d,bytes),JSON.parse(JSON.stringify({visit:seen.visit,back:seen.back,positions:seen.positions,kept:seen.kept})))
  const back=go(restore(d,bytes),{type:'back'}); assert.deepEqual(back.visit,JSON.parse(JSON.stringify(kept)))
  assert.equal(ev(back,'Evidence').value,'Hold'); assert.equal(ev(back,'Evidence').kind,'simulated')
  const edit=f=>{const raw=JSON.parse(bytes);f(raw);return JSON.stringify(raw)}
  throws(()=>restore(d,edit(r=>{r.visit.mirror.context.label='Reported · tray log K-17';r.visit.mirror.context.kind='observed'})),/Invalid inspection binding/)
  throws(()=>restore(d,edit(r=>{r.visit.mirror.cases[KEY].plan='original'})),/Invalid inspection binding/)
  throws(()=>restore(d,edit(r=>{r.kept[0].cases[KEY].plan='bogus'})),/Invalid machine settings/)
  throws(()=>restore(d,edit(r=>{r.kept[0].cases[KEY].day=6})),/Invalid machine settings/)
  throws(()=>restore(d,edit(r=>{r.visit.mirror.revision='1'})),/Invalid inspection binding/)
  throws(()=>restore(d,edit(r=>{r.revision=pinned.revision})),/original dataset/)
  throws(()=>restore(pinned,bytes),/original dataset/)
})
t('T11 binding boundary: unlisted machine, failed availability or a copied node give a visible gap, never a value',()=>{
  const v=rate0.visit, n=d.nodes['seed/rate']
  const off={...d,machines:d.machines.filter(k=>k!==KEY)}
  assert.deepEqual([projection(off,{...v,overlay:'Evidence'},n).value,projection(off,{...v,overlay:'Evidence'},n).kind],['Machine unavailable','missing'])
  const bad={...d,inputs:{...d.inputs,[KEY]:{...d.inputs[KEY],lot:'K-18'}}}
  assert.equal(projection(bad,{...v,overlay:'Evidence'},n).value,'Machine unavailable')
  assert.equal(machineView(d,v,{...n}),null)
  throws(()=>transition(off,rate0,{type:'seek',day:5}),/Unsupported machine action/)
  assert.equal(projection(off,{...v,overlay:'Structure'},n).value,'Computation')
})
t('T12 reads are pure and the frozen dataset survived every transition',()=>{
  const a=JSON.stringify(machineView(d,retest.visit,d.nodes['seed/lend'])), b=JSON.stringify(machineView(d,retest.visit,d.nodes['seed/lend']))
  assert.equal(a,b); assert.ok(Object.isFrozen(d.nodes['seed/rate'])&&Object.isFrozen(d.inputs[KEY].sprouted))
  assert.equal(JSON.stringify(d.inputs[KEY]),JSON.stringify(seedlot.inputs()))
})
t('T13 catalogue refuses a subject whose revision differs from its machine',()=>{
  badRevision=true
  try{throws(()=>catalogue(),/Invalid machine binding seed\/tray/)}finally{badRevision=false}
})
console.log(out.join('\n'))
console.log(failed?failed+' FAILED':'All '+out.length+' probe checks passed')
process.exitCode=failed?1:0

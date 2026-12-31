// Stage 5 probe B (Node only). The actual Multiverse machinery
// (build_tenants/main/code/projects/model.ts and state.ts, unmodified) on the same
// unfamiliar clinic organisation written as three Product models. Nothing is
// registered with the lab here. The lab's generic inner-project helper
// (recovery.mjs inspectTrace) is exercised on a reviewer-authored trace model.
// Revision note: the first run of this probe failed P2 on a probe mistake (a Follow
// was requested from a session with no selection). That stray line was removed.
import assert from 'node:assert/strict'
import {Model,pin,ref,key,stamp} from '../code/projects/model.ts'
import {Project,createProject,update,connections,connectionPlace,recovery,gaps,search} from '../code/projects/state.ts'
import {inspectTrace} from '../studies/navigation-calculus-2/recovery.mjs'

const results=[]
function check(name,fn){
  try{const note=fn();results.push(['PASS',name,note??''])}
  catch(e){results.push(['FAIL',name,String(e.message).split('\n').slice(0,6).join(' | ')])}
}
const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.freeze(o);Object.values(o).forEach(freeze)}return o}
const src='build_tenants/main/reviewer/s5b.mjs'
const ev=(title,detail)=>({title,source:src,detail})
const P={model:'cold-chain-procedure',revision:'C1'}, L={model:'fridge-log',revision:'1'}, R={model:'session-register',revision:'1'}
const procedure={format:'multiverse.model/1',id:P.model,revision:P.revision,title:'Cold-chain procedure',owner:'Clinical governance',
  summary:'What must hold before a vaccine batch is given.',
  items:[
    {id:'release',title:'Release batch V-17',kind:'Decision',summary:'Give the batch only after a recorded release.',basis:'derived',evidence:[],requires:['excursion','rule','decision']},
    {id:'rule',title:'Quarantine threshold',kind:'Policy',summary:'Sixty minutes above 8.0 °C requires quarantine.',basis:'interpreted',evidence:[ev('Procedure section 4','Quarantine at 60 cumulative minutes above 8.0 °C.')]},
    {id:'authority',title:'Who may release',kind:'Decision right',summary:'Only the duty pharmacist may release or discard.',basis:'interpreted',evidence:[ev('Procedure section 6','The session nurse may quarantine only.')]}
  ],
  links:[
    {from:'release',to:ref(L,'minutes'),kind:'input',label:'Excursion minutes',input:'excursion'},
    {from:'release',to:ref(P,'rule'),kind:'input',label:'Threshold',input:'rule'},
    {from:'release',to:ref(R,'release-entry'),kind:'input',label:'Recorded release',input:'decision'},
    {from:'release',to:ref(P,'authority'),kind:'relation',label:'Decided by'},
    {from:'release',to:ref(R,'given'),kind:'relation',label:'Compare with what happened'}
  ]}
const log={format:'multiverse.model/1',id:L.model,revision:L.revision,title:'Fridge logger',owner:'Fridge logger',summary:'Twelve readings, 06:00 to 08:45.',
  items:[
    {id:'readings',title:'Logger readings',kind:'Log',summary:'Four readings above 8.0 °C from 06:30 to 07:15.',basis:'observed',evidence:[ev('Download 08:50','8.6, 9.2, 9.0 and 8.3 °C.')]},
    {id:'minutes',title:'Excursion minutes',kind:'Calculation',summary:'Sixty minutes above 8.0 °C.',basis:'derived',evidence:[],requires:['readings']}
  ],
  links:[{from:'minutes',to:ref(L,'readings'),kind:'input',label:'Counts readings',input:'readings'}]}
const register={format:'multiverse.model/1',id:R.model,revision:R.revision,title:'Session register',owner:'Session nurse',summary:'The 09:00 session.',
  items:[{id:'given',title:'Doses given',kind:'Record',summary:'Four doses of V-17 given at 09:05.',basis:'observed',evidence:[ev('Register line 3','09:05 · V-17 · 4 doses.')]}],links:[]}
const register2={...register,revision:'2',items:[...register.items,
  {id:'release-entry',title:'Release entry',kind:'Record',summary:'A hypothetical pharmacist release at 08:58.',basis:'assumed',evidence:[ev('Hypothetical line','Not in the original register.')]}]}
const library=freeze([procedure,log,register].map(m=>Model.parse(m)))
const target=ref(P,'release')

function open(catalog,pins){
  let project=createProject('clinic-review','Clinic cold chain')
  const log=[]
  const send=message=>{const r=update(project,catalog,message);log.push([message,r.error??null]);if(!r.error)project=r.project;return r}
  for(const p of pins)send({type:'add',pin:p})
  return {send,log,get project(){return project}}
}
const followInput=(session,catalog,role)=>{
  const edge=connections(session.project,catalog,session.project.view.selection).find(c=>c.direction==='out'&&c.link.input===role)
  return session.send({type:'follow',link:edge.link,fromFocus:connectionPlace(edge.ref,edge.direction,edge.link)})
}

let base,saved
check('P1 formal against observed: the Product reports the one unrecorded release, and nothing else',()=>{
  base=open(library,[P,L,R])
  assert.equal(base.project.members.length,3)
  assert.equal(base.send({type:'select',ref:target}).error,undefined)
  const issues=gaps(base.project,library,target)
  assert.deepEqual(issues,['Missing item release-entry in session-register · Rev 1. Check the mapping with the model owner.'])
  const out=connections(base.project,library,target).filter(c=>c.direction==='out')
  assert.deepEqual(out.map(c=>[c.link.label,c.problem===null]),[['Excursion minutes',true],['Threshold',true],['Recorded release',false],['Decided by',true],['Compare with what happened',true]])
  assert.deepEqual(gaps(base.project,library,ref(L,'minutes')),[])
  assert.equal(search(base.project,library,'release').some(x=>x.item.id==='release'),true)
  return issues[0]
})
check('P2 trace the decision into its computation across models, keep it, and return to the same view',()=>{
  const origin=JSON.stringify(base.project.view)
  assert.equal(followInput(base,library,'excursion').error,undefined)
  assert.equal(key(base.project.view.selection),key(ref(L,'minutes')))
  assert.equal(followInput(base,library,'readings').error,undefined)
  assert.equal(base.project.view.selection.item,'readings')
  base.send({type:'keep',ref:ref(L,'readings')})
  base.send({type:'back'});base.send({type:'back'})
  const returned=base.project.view
  assert.equal(key(returned.selection),key(target))
  assert.match(returned.focus,/^edge-.*excursion/)
  assert.equal(JSON.stringify({...returned,focus:JSON.parse(origin).focus}),origin)
  assert.deepEqual(base.project.kept,[ref(L,'readings')])
  saved=freeze(Project.parse(JSON.parse(JSON.stringify(base.project))))
  assert.deepEqual(gaps(saved,library,target).length,1)
})
check('P3 a refused Follow changes nothing; Back after a refusal pops the last accepted visit',()=>{
  const s=open(library,[P,L,R]);s.send({type:'select',ref:target})
  const before=s.project, r=followInput(s,library,'decision')
  assert.match(r.error,/Missing item release-entry/)
  assert.equal(r.project,before)
  s.send({type:'back'})
  assert.equal(s.project.view.selection,null)
})
check('P4 three isolated library alternatives: import, conflict, newer-only. The saved project is untouched',()=>{
  const snapshot=JSON.stringify(saved)
  const variants={
    missing:library.filter(m=>m.id!==L.model),
    changed:library.map(m=>m.id===L.model?Model.parse({...m,summary:m.summary+' (edited copy)'}):m),
    newer:library.map(m=>m.id===L.model?Model.parse({...m,revision:'2'}):m)
  }
  const seen={}
  for(const [name,catalog] of Object.entries(variants)){
    const status=recovery(saved,catalog,ref(L,'minutes'))
    const edge=connections(saved,catalog,target).find(c=>c.link.input==='excursion')
    const r=update(saved,catalog,{type:'follow',link:edge.link})
    assert.ok(r.error&&r.project===saved,name)
    assert.ok(gaps(saved,catalog,target).length===2,name)
    seen[name]=status
  }
  assert.deepEqual(seen,{missing:'import',changed:'conflict',newer:'import'})
  assert.equal(JSON.stringify(saved),snapshot)
  assert.equal(recovery(saved,library,ref(L,'minutes')),null)
  return JSON.stringify(seen)
})
check('P5 a hypothetical record lives in a new revision and a separate project; the original keeps its gap',()=>{
  const catalog=[...library,Model.parse(register2)]
  const trial=open(catalog,[P,L,{model:R.model,revision:'2'}]);trial.send({type:'select',ref:target})
  const still=gaps(trial.project,catalog,target)
  // The procedure pins register revision 1. A newer register is never substituted.
  assert.deepEqual(still,['session-register · Rev 1 is outside this project. Add the exact revision.'])
  assert.deepEqual(gaps(saved,catalog,target),['Missing item release-entry in session-register · Rev 1. Check the mapping with the model owner.'])
  const procedure2=Model.parse({...procedure,revision:'C2',links:procedure.links.map(l=>l.to.model===R.model?{...l,to:{...l.to,revision:'2'}}:
    l.to.model===P.model?{...l,to:{...l.to,revision:'C2'}}:l)})
  const both=[...catalog,procedure2]
  const copy=open(both,[{model:P.model,revision:'C2'},L,{model:R.model,revision:'2'}])
  const t2=ref({model:P.model,revision:'C2'},'release');copy.send({type:'select',ref:t2})
  assert.deepEqual(gaps(copy.project,both,t2),[])
  // Limit of the Product vocabulary: the invented entry can only say "assumed".
  assert.equal(register2.items.at(-1).basis,'assumed')
  assert.throws(()=>Model.parse({...register2,items:[{...register2.items[1],basis:'simulated'}]}))
  assert.throws(()=>Model.parse({...procedure,items:[{...procedure.items[1],basis:'formal'}]}))
  return 'closing the gap needed a new procedure revision as well as the new register revision'
})
check('P6 replaying the recorded messages reproduces the same project and the same refusals',()=>{
  const again=open(library,[])
  for(const [message] of base.log)again.send(message)
  assert.equal(JSON.stringify(again.project),JSON.stringify(base.project))
  assert.deepEqual(again.log.map(x=>x[1]),base.log.map(x=>x[1]))
  return base.log.length+' messages'
})
check('P7 the lab\'s inner-project helper accepts a reviewer-authored trace model unchanged',()=>{
  const id='local/clinic-trace', revision='probe/1'
  const trace=Model.parse({format:'multiverse.model/1',id,revision,title:'Clinic trace',owner:'Reviewer probe',summary:'Three steps.',
    items:['decision','calc','readings'].map(x=>({id:x,title:x,kind:'Step',summary:'Step '+x,basis:'assumed',evidence:[ev('Probe','step '+x)]})),
    links:[{from:'decision',to:ref({model:id,revision},'calc'),kind:'relation',label:'Trace'},{from:'calc',to:ref({model:id,revision},'readings'),kind:'relation',label:'Reads'}]})
  const inner=inspectTrace(trace,'calc','decision')
  assert.deepEqual([inner.view.selection.item,inner.trail.at(-1).selection.item,inner.members[0].stamp],['calc','decision',stamp(trace)])
  assert.throws(()=>inspectTrace(trace,'readings','decision'),/Unavailable trace connection/)
  assert.equal(inspectTrace(trace,'readings').view.selection.item,'readings')
})

for(const [status,name,note] of results)console.log(status,'·',name,note?'\n      '+note:'')
const failed=results.filter(r=>r[0]==='FAIL').length
console.log('\ns5b',results.length-failed,'passed',failed,'failed')
process.exitCode=failed?1:0

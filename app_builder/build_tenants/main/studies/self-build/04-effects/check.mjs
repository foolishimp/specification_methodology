import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {examples} from '../../../code/projects/examples.ts'
import {save,load} from '../../../code/projects/storage.ts'
import {investigation} from '../../../code/executive/sidecar/investigation.ts'
import {execute} from '../03-calculus/calculus.ts'
import {bind,comparisons} from '../03-calculus/recipes.ts'
import {returning,viewport} from './return.ts'
import {catalogue,sha} from '../../navigation-calculus-5/catalogue.mjs'
import {connectionPlace,connections,Project,update} from '../../../code/projects/state.ts'
import {Model,pin} from '../../../code/projects/model.ts'
import {dirty} from '../../../code/projects/host.ts'
import React from 'react'
import {transformSync} from 'esbuild'
import {plan,replay,recover} from './replay.ts'
import {interrupt,protect,offer} from './powers.ts'
import {execFileSync} from 'node:child_process'

const json=path=>JSON.parse(readFileSync(path))
const digest=x=>sha(JSON.stringify(x))
const base='../01-observation/results/'
function memory({name,value},interrupt=false){
  let writes=0
  return {length:1,key:i=>i===0?name:null,get writes(){return writes},
    getItem(k){
      assert.equal(k,name)
      if(interrupt&&writes)throw Error('readback lost')
      return value
    },
    setItem(k,v){assert.equal(k,name);writes++;value=v},
    restart:()=>memory({name,value})}
}
function reopen(entry,models){
  const shelf=load(models,memory(entry))
  assert.deepEqual(shelf.issues,[])
  assert.equal(shelf.projects.length,1)
  return {receiver:'projects',project:shelf.projects[0],models:shelf.catalog}
}
const storage=width=>json(base+width+'-storage.json').origins[0].localStorage[0]
const input=reopen(storage(1344),examples)
const back={op:'back'},write={op:'save'}
const id='c506b165-9f4c-49bc-a486-27fa6188dc5f'
const consent={id,project:input.project,point:investigation(input.project,input.models),index:0}
const share={op:'share',id},withdraw={op:'withdraw'}
function request(seed,sequence,extra={}){
  const {recipe,grant}=bind(seed,sequence)
  return {recipe,grant:{...grant,...extra}}
}
const permission={rights:['view','private']}
const saving=request(input,[back,write],permission)
const revoked=request(input,[share,withdraw],{consent,revokedAt:1})
function run({recipe,grant},tape=[]){return execute(input,recipe,grant,tape)}

function before(){
  const compare=run(request(input,comparisons.recovery))
  assert.equal(compare.end,'unsupported receiver')
  assert.equal(compare.steps[0].tick,0)
  const stopped=run(revoked)
  assert.equal(stopped.end,'revoked')
  assert.deepEqual(stopped.effects.map(e=>e.type),['share'])
  const command=run(saving).effects[1]
  const disk=memory(storage(1344))
  const outcome={id:command.id,commandSha256:digest(command),...save(command.project,command.previous,disk)}
  assert.equal(outcome.status,'completed')
  const dropped=run(request(input,[back]),[outcome])
  assert.deepEqual(dropped,run(request(input,[back])))
  const second=run(saving,[outcome])
  assert.equal(second.end,'complete')
  assert.deepEqual(second.final.projects.host.confirmed,command.project)
  return {compare:compare.end,revoked:stopped.effects.map(e=>e.type),
    dropped:dropped.end,otherInvocation:second.end,writes:disk.writes}
}
const report={before:before()}
const details={}

// Same extraction as 03-calculus. Capture the actual enabled button message.
const [button]=readFileSync('../../../code/projects/Projects.tsx','utf8')
  .match(/<button [^>]*aria-label="Back"[\s\S]*?<\/button>/g)
const {code}=transformSync('export function control(project,send,React,ArrowLeft){return ('+button+')}',
  {loader:'tsx',format:'esm'})
const {control}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
const click=p=>{
  const messages=[]
  const props=control(p,m=>messages.push(m),React,'span').props
  if(!props.disabled)props.onClick()
  return messages
}

function attempt(seed,seq=[back],extra={}){
  const {recipe,grant}=request(seed,seq,extra)
  return returning(seed,recipe,grant)
}
function render({command,trace},departed,trail){
  assert.equal(trace.end,'complete')
  // Seed the viewport from the source visit, independent of the adapter output.
  const observe=(v,depth)=>({depth,visit:digest(v),focus:v.focus||null,x:v.x,y:v.y,zoom:v.zoom??v.z})
  const screen=viewport(observe(departed,trail.length),observe(trail.at(-1),trail.length-1))
  assert.throws(()=>screen.apply({...command,to:{...command.to,x:999}}),/wrong target/)
  assert.deepEqual(screen.current(),command.from)
  assert.notDeepEqual(screen.current(),command.to)
  screen.apply(command)
  assert.deepEqual(screen.current(),command.to)
  assert.throws(()=>screen.apply(command),/stale frame/)
  assert.throws(()=>screen.apply({kind:'save'}))
  return screen.current()
}
function projects(seed){
  const {project:p,models}=seed
  const result=attempt(seed)
  const {trace}=result
  const host=trace.final.projects.host
  const previous=p.trail.at(-1)
  assert.equal(dirty(trace.initial.projects.host),false)
  const clicked=click(p)
  assert.deepEqual(trace.steps[0].messages,clicked)
  assert.deepEqual(clicked,[{type:'navigate',msg:{type:'back'}}])
  assert.deepEqual(host.project,{...p,view:previous,trail:p.trail.slice(0,-1)})
  assert.deepEqual(trace.effects,[{kind:'focus',place:previous.focus,scrollY:previous.scrollY}])
  assert.equal(dirty(host),true)
  assert.deepEqual(host.confirmed,p)
  assert.equal(host.pending,null)
  assert.match(update(host.project,models,{type:'forward'}).error,/Invalid project action/)
  const empty={...p,trail:[]}
  assert.deepEqual(click(empty),[])
  const held=attempt({...seed,project:empty})
  assert.equal(held.trace.end,'empty trail')
  assert.equal(held.command,null)
  assert.deepEqual(held.trace.effects,[])
  for(const broken of [models.slice(1),[{...models[0],title:'Changed'},...models.slice(1)]]){
    assert.throws(()=>attempt({...seed,models:broken}),/stale member/)
  }
  const view=render(result,p.view,p.trail)
  assert.equal(view.visit,digest(previous))
  assert.deepEqual([view.x,view.y,view.zoom],[previous.x,previous.y,previous.zoom])
  return {view,host,trace}
}
const browser=json(base+'observations.json')
assert.equal(browser.build,'ed2828d2afb4')
report.recorded=[1344,390].map(width=>{
  const seed=reopen(storage(width),examples)
  const {host,trace,view}=projects(seed)
  details[width]=trace
  const find=phase=>browser.runs.find(r=>r.width===width&&r.phase===phase)
  const tab=find('Tab'),v=tab.visits[0],prior=find('prepare').prior
  assert.deepEqual(tab.reopened.project,seed.project)
  assert.equal(tab.reopened.focus,'evidence')
  assert.deepEqual(v.atButton,{trail:9,selection:seed.project.view.selection,place:'Back'})
  assert.equal(seed.project.trail.length,9)
  assert.deepEqual(v.stops,['Projects','Feedback','Files','Save','Dark mode','Back'])
  assert.equal(v.count,6)
  assert.equal(v.activation,'Enter')
  assert.equal(v.trail,8)
  assert.equal(host.project.trail.length,v.trail)
  assert.deepEqual(host.project.view,v.view)
  assert.deepEqual(v.focusEvent,{place:host.place,commands:trace.effects})
  assert.equal(view.focus,v.focus)
  assert.equal(v.focus,prior.focus)
  assert.ok(v.focusBox.top>prior.focusBox.top)
  assert.deepEqual([tab.writes,tab.mutations],[[],[]])
  assert.equal(find('prepare').writes.length,3)
  return {width,build:browser.build,tabs:v.count,activation:v.activation,trail:[9,v.trail],
    command:trace.effects[0],view:view.visit,dirty:dirty(host),writes:tab.writes.length}
})

const models=Model.array().parse(json('../02-model/models.json'))
const start=Project.parse(json('../02-model/project.json'))
const edge=connections(start,models,start.view.selection).find(c=>c.link.label==='trace the button')
const camera={x:67,y:-29,zoom:1.6,scrollY:37}
const moved=update(start,models,{type:'view',patch:camera}).project
const fromFocus=connectionPlace(edge.ref,edge.direction,edge.link)
const followed=update(moved,models,{type:'follow',link:edge.link,fromFocus}).project
assert.deepEqual(followed.view.selection,{model:'apps',revision:'study-1',item:'return'})
const own=reopen({name:'multiverse.v1.project.'+followed.id,value:JSON.stringify(followed)},models)
const restored=projects(own)
assert.deepEqual(restored.host.project.view,{...moved.view,focus:fromFocus})
details.self=restored.trace
report.self={camera,command:restored.trace.effects[0],view:restored.view.visit}

// Include the later observation as another native member without editing the old model.
const current=Model.parse(json('../03-evidence/current.json'))
const catalog=[...models,current]
const added=update(start,catalog,{type:'add',pin:pin(current)}).project
const forward={...pin(current),item:'forward'}
const selected=update(added,catalog,{type:'select',ref:forward}).project
const route=connections(selected,catalog,forward).find(c=>c.link.label==='Button operation')
const origin=connectionPlace(route.ref,route.direction,route.link)
const next=update(selected,catalog,{type:'follow',link:route.link,fromFocus:origin}).project
assert.deepEqual(next.view.selection,followed.view.selection)
const newer={receiver:'projects',project:next,models:catalog}
assert.deepEqual(projects(newer).host.project.view.selection,forward)
assert.throws(()=>attempt({...newer,models}),/stale member/)
assert.throws(()=>attempt({...newer,models:[...models,{...current,summary:'substituted'}]}),/stale member/)
report.self.current=forward

const data=catalogue()
assert.equal(data.revision,'10627c7985ca1faf22d71c54e2569987241ef2d41d9da43ef466d78091f72ee7')
const lab={receiver:'lab',data}
function branch(sequence,seed=lab,seek=[]){
  const [inspect,change,read]=sequence
  return attempt(seed,[inspect,...seek,{op:'pan',x:67,y:-29},{op:'zoom',z:1.6},
    read,change,read,{op:'pan',x:0,y:0},{op:'zoom',z:1},back])
}
function compare(seq,seed=lab,seek){
  const result=branch(seq,seed,seek)
  const {recipe,grant}=result.trace
  const prefix=execute(seed,{...recipe,sequence:recipe.sequence.slice(0,-1)},grant)
  const {visit,back:trail}=prefix.final.lab.nav
  const frame=render(result,visit,trail)
  const {steps,final,effects}=result.trace
  const reads=steps.filter(s=>s.atom.op==='read')
  const [origin,trial]=reads.slice(-2)
  assert.notDeepEqual(origin.view.observation.controls,trial.view.observation.controls)
  assert.deepEqual(final,origin.state)
  assert.deepEqual(effects,[])
  assert.equal(frame.visit,digest(origin.view.observation.visit))
  assert.deepEqual([frame.x,frame.y,frame.zoom],[67,-29,1.6])
  assert.equal(frame.focus,null)
  details[seek?'reviewer':origin.view.observation.id]=result
  return {from:origin.view.observation.answer.value,trial:trial.view.observation.answer.value,frame}
}
report.machines=Object.fromEntries(Object.entries(comparisons).map(([k,v])=>[k,compare(v)]))
report.reviewer=compare(comparisons.handover,lab,[{op:'seek',changes:{role:'Reviewer',time:301}}])
assert.notEqual(report.reviewer.frame.visit,report.machines.handover.frame.visit)
assert.deepEqual(Object.values(report.machines).map(m=>[m.from,m.trial]),[
  ['Trail 7 → 8 · transfer@1/place','Trail 7 → 7 · recovery@1/match'],
  ['Held at close','Eligible · $6.00'],
  ['USD 4,250.00 · due Tuesday 10 March 2026','USD 4,500.00 · due Tuesday 10 March 2026']
])
const removed=structuredClone(data)
delete removed.revision
removed.machines=removed.machines.filter(k=>k!=='settlement@1')
removed.revision=digest(removed)
const reduced={receiver:'lab',data:removed}
function stopped(result,why){
  assert.equal(result.trace.end,why)
  assert.equal(result.command,null)
  assert.deepEqual(result.trace.effects,[])
}
stopped(branch(comparisons.settlement,reduced),'Unsupported machine action')
assert.deepEqual(compare(comparisons.handover,reduced),report.machines.handover)
stopped(branch(comparisons.settlement,lab,[{op:'seek',changes:{time:301}}]),'Unsupported machine action')
stopped(attempt(input,[back],{revokedAt:0}),'revoked')
assert.throws(()=>attempt(input,[write,back]),/outside return probe/)

const copy=x=>JSON.parse(JSON.stringify(x))
function journal(interrupt){
  const request={run:interrupt?'lost':'saved',...saving}
  const disk=memory(storage(1344),interrupt)
  const {key,command}=plan(input,request)
  assert.equal(key.action,1)
  assert.equal(command.project.trail.length,8)
  const receipt=save(command.project,command.previous,disk)
  assert.equal(receipt.status,interrupt?'completion_unknown':'completed')
  const record={id:key.id,commandSha256:key.commandSha256,...receipt,
    run:request.run,action:1,basis:key.basis,producer:'projects/storage.save',standing:'observed in memory'}
  const witnesses=[digest(record)]
  const replayed=(tape,expected=request)=>replay(input,expected,copy(tape),witnesses)
  const result=replayed([record])
  const verify=stored=>assert.equal(digest(stored),digest(replayed([stored.record])))
  verify(copy(result))
  const swapped=copy(result)
  swapped.trace.effects.reverse()
  assert.throws(()=>verify(swapped),assert.AssertionError)
  details[request.run]={result}
  const {trace}=result
  assert.deepEqual(trace.effects.map(e=>e.kind),interrupt?['focus','save']:['focus','save','load'])
  for(const edit of [{run:'other'},{action:0},{id:2},{basis:'0'.repeat(64)},
    {commandSha256:'1'.repeat(64)},{producer:'prediction'},{standing:'simulated'},
    {status:'not_effected'},{message:'stale'},{extra:true}]){
    assert.throws(()=>replayed([{...record,...edit}]))
  }
  assert.throws(()=>replayed([record],{...request,run:'another'}),/wrong action/)
  const crossed={...request,grant:{...request.grant,issuer:'other owner'}}
  assert.throws(()=>replayed([record],crossed),/wrong action/)
  const revokedSave={...request,grant:{...request.grant,revokedAt:1}}
  assert.throws(()=>replayed([record],revokedSave),/outcome count/)
  assert.equal(replay(input,revokedSave,[],[]).trace.end,'revoked')
  assert.throws(()=>replayed([record,record]),/outcome count/)
  assert.throws(()=>replayed([]),/outcome count/)
  const backOnly={...request,recipe:{...request.recipe,sequence:[back]}}
  assert.throws(()=>replayed([record],backOnly),/outcome count/)
  assert.equal(replay(input,backOnly,[],[]).trace.end,'complete')
  const host=trace.final.projects.host
  const {projects,issues}=load(input.models,disk.restart())
  assert.deepEqual(issues,[])
  assert.deepEqual(projects,[command.project])
  if(interrupt){
    assert.equal(trace.end,'completion_unknown')
    assert.deepEqual(host.uncertain,command)
    assert.deepEqual(host.confirmed,input.project)
    const readback={...result.refresh,tick:2,project:projects[0]}
    const reconcile=(data,tick=2)=>recover(input,request,[record],witnesses,tick,copy(data),digest(readback))
    assert.throws(()=>reconcile({...readback,run:'other'}),/wrong readback/)
    assert.throws(()=>reconcile({...readback,project:input.project}),/wrong readback/)
    assert.throws(()=>reconcile(readback,3),/wrong readback/)
    assert.throws(()=>reconcile(readback,48),/refresh held/)
    const different={...readback,project:input.project}
    assert.throws(()=>recover(input,request,[record],witnesses,2,different,digest(different)),/unresolved write/)
    const checked=reconcile(readback)
    details[request.run].recovery={readback,checked}
    assert.equal(checked.uncertain,null)
    assert.equal(dirty(checked),false)
    assert.deepEqual(checked.confirmed,command.project)
    assert.deepEqual(checked.commands,[])
  }else{
    assert.equal(trace.end,'complete')
    assert.equal(dirty(host),false)
    assert.deepEqual(host.confirmed,command.project)
  }
  assert.equal(disk.writes,1)
  return {record,effects:trace.effects.map(e=>e.kind),writes:disk.writes,retry:result.retry,
    confirmed:interrupt?'fresh readback':'receipt',trace:digest(trace)}
}
report.storage=[journal(false),journal(true)]


function protection(){
  const original={...revoked,run:'share-A',clock:'fixture ticks',deadline:4}
  // Separate operator fixture, specified before the share. No consent or private rights.
  const appointment={run:'share-A',share:id,only:'withdraw',clock:'fixture ticks',
    grant:{actor:'custodian',issuer:'fixture trustee',receiver:'projects',session:'offline-1',
      cut:digest(input),rights:['view'],from:2,until:7}}
  const saved=interrupt(input,original)
  const checkpoint=digest(saved)
  const changedVisit=run(request(input,[back,share],{consent}))
  assert.equal(changedVisit.end,'stale consent')
  assert.deepEqual(changedVisit.effects.map(e=>e.kind),['focus'])
  const originalShow=run(request(input,[share,{op:'show',id,index:0}],{consent,revokedAt:1}))
  assert.equal(originalShow.end,'revoked')
  assert.deepEqual(originalShow.effects.map(e=>e.type),['share'])
  assert.equal(saved.trigger,1)
  assert.equal(saved.projects.session.active.id,id)
  const restart=(ledger,anchor,now,authority)=>JSON.parse(execFileSync(process.execPath,['restart.mjs'],{
    input:JSON.stringify([ledger,anchor,original.clock,now,authority,'custodian']),timeout:5000}))
  const held=restart(saved,checkpoint,2,null)
  const heldAnchor=digest(held.ledger)
  assert.equal(held.effect,null)
  assert.equal(held.ledger.issued,false)
  assert.equal(held.ledger.projects.session.active.id,id)
  for(const replacement of [
    {...appointment,run:'other'},{...appointment,only:'show'},{...appointment,share:'other'},
    {...appointment,grant:original.grant},
    ...[{revokedAt:2},{until:2},{issuer:'reader'},{cut:'0'.repeat(64)},{session:'other'},
      {actor:'reader'},{rights:['view','private']}].map(change=>({...appointment,grant:{...appointment.grant,...change}}))
  ]){
    assert.deepEqual(protect(copy(saved),checkpoint,original.clock,2,replacement,'custodian'),held)
  }
  assert.equal(protect(saved,checkpoint,original.clock,2,appointment,'reader').effect,null)
  assert.throws(()=>protect({...saved,deadline:9},checkpoint,original.clock,2,appointment,'custodian'),/checkpoint/)
  assert.throws(()=>protect(saved,checkpoint,'UTC',2,appointment,'custodian'),/clock/)
  assert.throws(()=>protect(held.ledger,digest(held.ledger),original.clock,1,appointment,'custodian'),/clock/)
  const done=restart(held.ledger,heldAnchor,3,appointment)
  assert.equal(done.overdue,false)
  assert.deepEqual(done.effect,{type:'withdraw',seq:2})
  assert.equal(done.ledger.projects.session.active,undefined)
  assert.equal(done.ledger.trigger,1)
  assert.equal(done.ledger.deadline,4)
  assert.equal(done.ledger.evidence,saved.evidence)
  assert.throws(()=>protect(done.ledger,digest(done.ledger),original.clock,4,appointment,'custodian'),/already issued/)
  const missed=restart(held.ledger,heldAnchor,5,null)
  assert.equal(missed.overdue,true)
  assert.equal(missed.effect,null)
  const late=restart(missed.ledger,digest(missed.ledger),6,appointment)
  details.duty={original,appointment,saved,held,done,missed,late}
  assert.equal(late.overdue,true)
  assert.deepEqual(late.effect,done.effect)
  assert.equal(late.evidence.deadline,4)
  assert.equal(digest(saved),checkpoint)
  return {trigger:saved.trigger,original:saved.evidence,withoutMandate:held.effect,
    effect:done.effect,evidence:done.evidence,lateAt:late.evidence.now,overdue:late.overdue}
}
function choices(){
  const find={op:'find',id:'regional',revision:'1'},choose={op:'choose',ref:'r7'}
  const {recipe,grant}=request(lab,[find,choose])
  const fixed=execute(lab,{...recipe,sequence:[find,{...choose,pick:'audit-copy'}]},grant)
  const actor='visiting modeller'
  const {hits,prompt,answer}=offer(lab,recipe,grant,actor)
  assert.deepEqual(hits,['terminal-copy','audit-copy'])
  const pick='terminal-copy'
  const response={actor,prompt,pick}
  const personal=answer(response)
  const cancelled=answer({...response,pick:null})
  assert.equal(fixed.final.lab.nav.visit.pick,'audit-copy')
  assert.equal(personal.final.lab.nav.visit.pick,pick)
  assert.equal(personal.grant.actor,'reader')
  assert.deepEqual(answer({...response,pick:'audit-copy'}),fixed)
  assert.equal(cancelled.end,'cancelled')
  assert.deepEqual(cancelled.final,cancelled.steps[0].state)
  assert.deepEqual(cancelled.steps[1].messages,[])
  assert.deepEqual(cancelled.effects,[])
  for(const bad of [{actor:'reader'},{prompt:'stale'},{pick:'other'},{grant}]){
    assert.throws(()=>answer({...response,...bad}))
  }
  assert.throws(()=>offer(lab,recipe,{...grant,revokedAt:1},actor),/no choice/)
  details.choice={fixed,personal,cancelled}
  return {fixed:fixed.final.lab.nav.visit.pick,simulated:response,dispatch:grant.actor,cancel:cancelled.end}
}
report.protection=protection()
report.choices=choices()
const output=JSON.stringify(report,null,2)+'\n'
if(process.argv[2]==='--report')process.stdout.write(output)
else{
  assert.equal(output,readFileSync('trace.json','utf8'))
  if(process.argv[2]==='--trace'){
    assert.ok(Object.hasOwn(details,process.argv[3]),Object.keys(details).join(', '))
    console.log(JSON.stringify(details[process.argv[3]],null,2))
  }else console.log('Matched Projects, self-model, three machines, replay, withdrawal and choice')
}

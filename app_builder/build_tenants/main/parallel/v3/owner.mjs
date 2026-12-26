// Test oracle only. New adapters must derive the exchanges from public inputs.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Model} from '../../code/projects/model.ts'
import {cutoffMinute} from '../../code/simulation/time.ts'

export function freeze(value){
  if(value && typeof value==='object'){
    for(const child of Object.values(value))freeze(child)
    Object.freeze(value)
  }
  return value
}
export const fixture=freeze(JSON.parse(readFileSync(new URL('../g7-v3.json',import.meta.url))))
const unique = xs=>xs.length===new Set(xs).size
const integer = n=>Number.isSafeInteger(n)&&n>=0
const types=['part','realisation','producer','consumer','owner','rule','input']
const revision = id=>typeof id==='string' && /^[\w.-]+@\d+$/.test(id)

export function traverse(publications,from,path,target){
  const edges=publications.flatMap(p=>p.links)
  const paths=path.reduce((routes,type)=>routes.flatMap(route=>edges
    .filter(l=>l.type===type && l.from===route.at(-1)).map(l=>[...route,l.to])),[[from]])
    .filter(route=>!target || route.at(-1)===target)
  assert.equal(paths.length,1,paths.length?'ambiguous path':'missing path')
  return paths[0]
}

// Closed publication vocabulary. A descriptive edge never satisfies an input role.
function inspect(publications){
  assert.ok(unique(publications.map(p=>p.id)),'ambiguous publication')
  assert.ok(unique(publications.flatMap(p=>p.definitions)),'definition identity')
  for(const p of publications){
    assert.deepEqual(Object.keys(p).sort(),['definitions','id','links','owner',...('policies' in p?['policies']:[]),'unit'])
    assert.ok(revision(p.id) && p.owner && p.definitions.every(revision),'publication pin')
    for(const [id,policy] of Object.entries(p.policies??{})){
      const {mode,required}=policy
      assert.deepEqual(policy,{mode,required})
      assert.ok(p.definitions.includes(id) && ['seal','wait'].includes(mode),'unpublished policy')
      assert.ok(Array.isArray(required) && required.length && unique(required),'required inputs')
    }
    const slots=new Set()
    for(const edge of p.links){
      const {from,type,to,role}=edge
      assert.ok(types.includes(type) && p.definitions.includes(from) && p.definitions.includes(to),'typed edge')
      if(type==='input'){
        assert.ok(role && !slots.has(from+'/'+role),'ambiguous binding')
        slots.add(from+'/'+role)
        assert.deepEqual(edge,{from,type,to,role})
      }else assert.deepEqual(edge,{from,type,to})
    }
  }
  return {publications}
}

const workStages=['start','calculated','recorded','desk']
const kinds=(supplied,derived)=>({
  ...Object.fromEntries(workStages.map(id=>[id,id])),
  [supplied+'.in']:'receipt',[derived+'.in']:'receipt',
  ['admit-'+supplied]:'admission',['admit-'+derived]:'admission',
  seal:'seal',close:'decision',ready:'decision',consume:'consume',packet:'packet',correct:'correction'
})

// Resolve the two-slot inbox experiment from its publications. A channel binds
// an event to an owning node, never to a display, predicted time or outcome.
export function compile({publications,application,inputs}){
  assert.ok(publications.length,'empty publication')
  if(application===null && inputs===null && publications[0].format==='multiverse.model/1'){
    return {publications:Model.array().parse(publications)}
  }
  const graph=inspect(publications)
  if(application===null && inputs===null)return graph
  const {unit,bindings,references,calendar,clocks,mappings,rules,flow,actors,standpoints:roles}=application
  const {providers,decision,supplied,derived,inbox,argumentOrder}=flow
  const {pins,start,compute,record,deliver,through,run,branch,subject,restore,queue}=inputs
  const edges=publications.flatMap(p=>p.links)
  const target=(from,type,to)=>traverse(publications,from,[type],to)[1]
  const slots=from=>Object.fromEntries(edges.filter(e=>e.type==='input'&&e.from===from).map(e=>[e.role,e.to]))
  const publisher=id=>publications.find(p=>p.definitions.includes(id))
  assert.deepEqual(publications.map(p=>p.id).sort(),[...providers].sort(),'publication revision')
  assert.ok(unit==='minute' && publications.every(p=>p.unit===unit),'incompatible unit')
  assert.ok(queue.unit==='ms' && revision(queue.clock) && revision(queue.source),'queue clock')
  assert.ok(revision(calendar.id) && unique(roles) && roles.includes(inbox) && roles.includes('record'),'scope')
  const cutoff=cutoffMinute(calendar.day,calendar.zone,calendar.deadline)
  assert.ok([start,compute,record,through,restore].every(integer) && (deliver===null||integer(deliver)),'duration')
  assert.ok(through>=cutoff && start+compute+record+(deliver??0)<=through,'trial horizon')
  assert.ok(run && branch && subject===flow.subject,'trial identity')
  const needs=slots(decision)
  assert.deepEqual(Object.keys(needs).sort(),[supplied,derived].sort(),'required roles')
  assert.deepEqual(Object.keys(bindings).sort(),Object.values(needs).sort(),'input binding')
  const rule=rules[application.rule]
  assert.ok(revision(rule),'unknown policy')
  const policy=publisher(decision).policies[target(decision,'rule',rule)]
  assert.ok(policy?.required.every(k=>Object.hasOwn(needs,k)),'unknown obligation')
  const result=bindings[needs[derived]]
  const operation=target(result,'producer')
  const provider=publisher(operation).id
  const args=slots(operation)
  assert.deepEqual([...argumentOrder].sort(),Object.keys(args).sort(),'operation slots')
  const ordered=[...argumentOrder.map(k=>args[k]),bindings[needs[supplied]]].map(id=>pins.find(p=>p.id===id))
  assert.ok(ordered.length===pins.length && unique(pins.map(p=>p.id)) &&
    ordered.every(p=>p && revision(p.id) && integer(p.at) && p.at<=through && p.actor && p.source),'input pins')
  assert.ok(ordered.slice(0,-1).every(p=>p.at<=start),'input unavailable at start')
  const calls=application.calls.map(({id,definition})=>{
    assert.ok(id && definition===operation,'operation revision')
    return {id,definition,args}
  })
  assert.ok(calls.length && unique(calls.map(c=>c.id)) && unique(references.map(r=>r.id)),'duplicate identity')
  for(const {id,path,call} of references){
    assert.ok(id && calls.some(c=>c.id===call) && path.length===2,'unbound reference')
    const [parent,child]=path
    if(parent===publisher(decision).id){
      assert.equal(slots(target(decision,'part',child))[derived],needs[derived],'wrong parent path')
    }else{
      assert.deepEqual(path,[target(operation,'owner'),provider],'unresolved provider path')
    }
  }
  assert.ok(calls.every(c=>references.some(r=>r.call===c.id)),'unreferenced call')
  const sources={provider,supplied:ordered.at(-1).source,rule,calendar:calendar.id}
  const channels={}
  for(const [id,kind] of Object.entries(kinds(supplied,derived))){
    const ch=application.channels[id]
    const {node,clock,visible}=ch
    const owner=target(node,'owner')
    const source=sources[ch.source]??ch.source
    assert.ok(ch.kind===kind && actors[owner] && revision(source),'unresolved channel')
    assert.ok(unique(visible) && visible.every(role=>roles.includes(role)),'unknown audience')
    channels[id]={kind,node,owner,actor:actors[owner],clock,source,visible}
  }
  const links=edges.filter(e=>(e.from===result && e.type==='producer') ||
    (e.from===operation && e.type==='part'))
  const protocol={type:'inbox/1',operation,links,args,argumentOrder,supplied,derived,needs,bindings,
    scope:inbox,policy:{id:rule,...policy},channels,roles,clocks,calendar,pins:ordered}
  checkBindings(protocol,{clocks,calendar,roles,rule,mappings})
  return {trial:run+'/'+rule,branch,subject,calendar,cutoff,clocks,mappings,unit,rule,roles,protocol:structuredClone(protocol),
    stack:application.stack,weights:application.weights,bindings,needs,calls,references,pins:ordered,
    start,compute,record,deliver,through,queue:{...queue,restore},costMinutes:calls.length*compute}
}

function checkBindings(protocol,{clocks,calendar,roles,rule,mappings}){
  assert.equal(protocol.type,'inbox/1')
  assert.deepEqual(protocol.roles,roles,'unrecognised audience')
  assert.deepEqual(protocol.calendar,calendar,'calendar revision')
  assert.deepEqual(protocol.clocks,clocks,'missing clock mapping')
  assert.equal(protocol.policy.id,rule,'unpublished rule')
  assert.ok(['seal','wait'].includes(protocol.policy.mode),'unsupported mode')
  for(const channel of Object.values(protocol.channels)){
    assert.equal(clocks[channel.clock],'utc-minute','no clock conversion')
  }
  if(mappings){
    for(const role of [protocol.supplied,protocol.derived]){
      assert.equal(mappings[role],protocol.channels[role+'.in'].clock,'unmapped receipt')
    }
  }
}

export function simulate({plan:p,commands}){
  const {trial,branch,subject,rule,calendar,clocks,through,cutoff,start,compute,record,deliver,protocol}=p
  const {operation,args,argumentOrder,needs,bindings,supplied,derived,scope,policy,channels}=protocol
  checkBindings(protocol,p)
  assert.ok(p.mappings && commands[0].type==='run' && commands[0].actor && commands[0].source)
  assert.ok(commands.length===1 || commands.length===2 && commands[1].type==='correct')
  assert.equal(p.calls.length,1,'one operation per inbox experiment')
  assert.equal(p.calls[0].definition,operation,'wrong operation')
  assert.deepEqual(p.calls[0].args,args)
  assert.deepEqual(p.pins,protocol.pins,'substituted trial inputs')
  assert.deepEqual(p.bindings,bindings,'substituted input bindings')
  assert.deepEqual(p.needs,needs,'required roles')
  assert.equal(cutoffMinute(calendar.day,calendar.zone,calendar.deadline),cutoff,'wrong cutoff')
  const pending=[]
  const add=(id,at,causes,detail={})=>{
    const {kind,actor,source,clock,visible}=channels[id]
    pending.push({id,kind,branch,subject,actor,source,clock,at,effective:at,causes,visible,...detail})
  }
  const work={call:p.calls[0].id,effective:start}
  const recorded=start+compute+record
  const input=p.pins.find(i=>i.id===bindings[needs[supplied]])
  add('start',start,[...argumentOrder.map(k=>args[k]),'run'],work)
  add('calculated',start+compute,['start'],work)
  add('recorded',recorded,['calculated'],work)
  add('desk',recorded,['recorded'],work)
  add(supplied+'.in',input.at,[input.id],{role:supplied})
  if(deliver!==null)add(derived+'.in',recorded+deliver,['desk'],{role:derived,effective:start})
  const hard=policy.mode==='seal'
  const receipts=pending.filter(e=>e.kind==='receipt').sort((a,b)=>a.at-b.at)
  const admitted=receipts.filter(r=>!hard || r.at<=cutoff)
  for(const r of admitted)add('admit-'+r.role,r.at,[r.id,rule],{role:r.role})
  if(hard)add('seal',cutoff,['run',calendar.id,...admitted.map(r=>r.id)],{scope})
  function decide(id,at){
    const received=admitted.filter(e=>e.at<=at)
    const ready=policy.required.every(k=>received.some(e=>e.role===k))
    const inputs={}
    for(const role of Object.keys(needs)){
      const available=received.some(e=>e.role===role)
      const required=policy.required.includes(role)
      inputs[role]={required,available,admitted:available,consumed:required&&ready}
    }
    const causes=[rule,...received.flatMap(e=>[e.id,'admit-'+e.role]),hard?'seal':'run']
    if(ready){
      add('consume',at,[...causes],{roles:policy.required})
      causes.push('consume')
    }
    add(id,at,causes,{rule,inputs,state:ready?'ready':hard?'blocked':'waiting'})
    if(ready)add('packet',at,[id,'consume'])
    return ready
  }
  if(!decide('close',cutoff) && !hard){
    const arrivals=policy.required.map(k=>admitted.find(e=>e.role===k))
    if(arrivals.every(Boolean))decide('ready',Math.max(...arrivals.map(e=>e.at)))
  }
  if(commands.length===2){
    const {target,source,at}=commands[1]
    assert.ok(target==='desk' && source===channels.correct.source && integer(at) && at>recorded && at<=through)
    add('correct',at,[target,'amend'],{target,effective:start})
  }
  const events=pending.sort((a,b)=>a.at-b.at).map((e,i)=>({...e,order:i+1}))
  const inputs=[...p.pins,{id:'run',at:0,...commands[0]},{id:rule,at:0},{id:calendar.id,at:0}]
  if(commands[1])inputs.push({id:'amend',...commands[1]})
  return validate({trial,branch,subject,rule,calendar,clocks,through,inputs,events,protocol:structuredClone(protocol),complete:true,
    roles:p.roles,costMinutes:p.costMinutes,commands,queue:p.queue})
}

// Validate an imported prefix using only observations, without access to the
// schedule or the trial table. A seal attests exactly its ordered inbox prefix.
const common=['id','kind','branch','subject','actor','source','clock','at','effective','causes','visible','order']
const detail={
  receipt:['role'],admission:['role'],seal:['scope'],consume:['roles'],
  decision:['rule','state','inputs'],correction:['target']
}

function mechanism(e,h,earlier,cutoff,received){
  const {channels,policy,needs,bindings,scope,supplied,derived,args,argumentOrder}=h.protocol
  const channel=channels[e.id]
  assert.ok(channel,'unknown event')
  for(const key of ['kind','actor','source','clock','visible']){
    assert.deepEqual(e[key],channel[key],'undeclared event '+key)
  }
  const fields=workStages.includes(e.id)?['call']:detail[e.kind]??[]
  assert.deepEqual(Object.keys(e).sort(),[...common,...fields].sort(),'undeclared event fields')
  const hard=policy.mode==='seal'
  const causes={
    start:[...argumentOrder.map(k=>args[k]),'run'],calculated:['start'],recorded:['calculated'],
    desk:['recorded'],[derived+'.in']:['desk'],[supplied+'.in']:[bindings[needs[supplied]]],correct:['desk','amend']
  }
  if(causes[e.id])assert.deepEqual(e.causes,causes[e.id],'incorrect cause for '+e.id)
  if(e.kind==='correction')assert.equal(e.target,'desk')
  if(e.kind==='receipt'){
    assert.equal(e.id,e.role+'.in')
    if(earlier.has('close'))assert.ok(e.at>cutoff,'receipt after equal-time decision')
    if(earlier.has('seal'))assert.ok(e.at>cutoff,'receipt after equal-time seal')
    received.push(e)
  }
  if(e.kind==='admission'){
    assert.equal(e.id,'admit-'+e.role)
    assert.deepEqual(e.causes,[e.role+'.in',h.rule],'incorrect admission cause')
    assert.equal(e.at,earlier.get(e.role+'.in'),'admission not at receipt')
    assert.ok(!hard || e.at<=cutoff && !earlier.has('seal'),'admission after close')
  }
  if(e.id==='seal'){
    assert.ok(hard && e.at===cutoff && e.scope===scope,'wrong seal')
    assert.deepEqual(e.causes,['run',h.calendar.id,...received.map(r=>r.id)],'wrong inbox prefix')
  }
  if(e.id==='close')assert.equal(e.at,cutoff,'wrong close time')
  if(e.id==='ready')assert.ok(!hard && earlier.has('close') && e.at>cutoff,'cannot reopen this decision')
  if(e.id==='packet'){
    const decision=earlier.has('ready')?'ready':'close'
    assert.deepEqual(e.causes,[decision,'consume'],'packet without a ready decision and consumption')
    assert.equal(earlier.get('consume'),e.at,'packet without consumption')
    assert.equal(earlier.get(decision),e.at,'packet without decision')
  }
  if(e.kind==='decision'||e.id==='consume'){
    const ready=policy.required.every(k=>earlier.has('admit-'+k))
    const evidence=[h.rule,...received.flatMap(r=>[r.id,'admit-'+r.role]),hard?'seal':'run']
    if(e.id==='consume'){
      assert.ok(ready && (!hard||e.at===cutoff),'missing or late operand')
      assert.equal(e.at,Math.max(cutoff,...policy.required.map(k=>earlier.get('admit-'+k))),'wrong consumption time')
      assert.deepEqual(e.roles,policy.required)
      assert.deepEqual(e.causes,evidence,'consumption evidence')
    }else{
      if(e.id==='ready'||ready)assert.equal(e.at,earlier.get('consume'),'missing consumption')
      assert.equal(e.rule,h.rule,'rule drift')
      assert.equal(e.state,ready?'ready':hard?'blocked':'waiting')
      assert.deepEqual(e.causes,ready?[...evidence,'consume']:evidence,'decision evidence')
      assert.deepEqual(Object.keys(e.inputs).sort(),Object.keys(needs).sort())
      for(const key of Object.keys(needs)){
        const required=policy.required.includes(key)
        assert.deepEqual(e.inputs[key],{required,available:earlier.has(key+'.in'),admitted:earlier.has('admit-'+key),
          consumed:required&&ready},'wrong input use')
      }
    }
  }
}

export function validate(h){
  const governed=h.protocol?.type==='inbox/1'
  if(governed)checkBindings(h.protocol,h)
  else{
    assert.deepEqual(h.protocol,{type:'observed/1'},'unknown history protocol')
    assert.ok(!h.commands,'command history requires a declared mechanism')
  }
  const cutoff=governed?cutoffMinute(h.calendar.day,h.calendar.zone,h.calendar.deadline):null
  const earlier=new Map(h.inputs.map(i=>[i.id,i.at]))
  assert.equal(earlier.size,h.inputs.length,'ambiguous input')
  const received=[]
  let previous=-1
  for(const [i,e] of h.events.entries()){
    assert.ok(!earlier.has(e.id) && e.order===i+1 && e.branch===h.branch && e.subject===h.subject,'identity or order')
    assert.ok(integer(e.at) && e.at>=previous && e.at<=h.through && integer(e.effective) && e.effective<=e.at,'impossible time')
    assert.ok(h.clocks[e.clock] && e.actor && e.source,'clock or source')
    if(governed)mechanism(e,h,earlier,cutoff,received)
    assert.ok(e.causes.length && unique(e.causes) && e.causes.every(c=>earlier.has(c)&&earlier.get(c)<=e.at),'unresolved cause')
    earlier.set(e.id,e.at)
    previous=e.at
  }
  return h
}

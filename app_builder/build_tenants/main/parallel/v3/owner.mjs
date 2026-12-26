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
  assert.ok(unique(publications.flatMap(p=>p.definitions)),'definition identity')
  for(const p of publications){
    assert.deepEqual(Object.keys(p).sort(),['definitions','id','links','owner','unit'])
    assert.ok(revision(p.id) && p.owner && p.definitions.every(revision),'publication pin')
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

export function compile({publications,application,inputs}){
  assert.ok(publications.length,'empty publication')
  if(application===null && inputs===null && publications[0].format==='multiverse.model/1'){
    return {publications:Model.array().parse(publications)}
  }
  const graph=inspect(publications)
  if(application===null && inputs===null)return graph
  const {unit,bindings,references,calendar,clocks,mappings,rules,rule}=application
  const {pins,start,compute,record,deliver,through,run,branch,subject,restore}=inputs
  assert.ok(unit==='minute' && publications.every(p=>p.unit===unit),'incompatible unit')
  assert.deepEqual(clocks,fixture.application.clocks,'unmapped clock')
  assert.deepEqual(mappings,{P:'inbox',R:'inbox'},'unmapped receipt')
  assert.deepEqual(bindings,fixture.application.bindings,'substituted revision')
  assert.deepEqual(rules,fixture.application.rules)
  assert.ok(Object.hasOwn(rules,rule),'unknown policy')
  const cutoff=cutoffMinute(calendar.day,calendar.zone,calendar.deadline)
  assert.deepEqual(calendar,fixture.application.calendar,'calendar revision')
  assert.ok([start,compute,record,through,restore].every(integer) && (deliver===null||integer(deliver)),'duration')
  assert.ok(through>=cutoff && start+compute+record+(deliver??0)<=through,'trial horizon')
  const edges=publications.flatMap(p=>p.links)
  const roles=from=>Object.fromEntries(edges.filter(l=>l.type==='input' && l.from===from).map(l=>[l.role,l.to]))
  const needs=roles('D@1')
  assert.deepEqual(needs,{P:'pnl-slot@1',R:'risk-slot@1'},'required roles')
  traverse(publications,'D@1',['rule'],rules[rule])
  const [,risk]=traverse(publications,bindings[needs.R],['producer'])
  const calls=application.calls.map(({id,definition})=>{
    assert.equal(definition,risk,'valuation revision')
    const args=roles(definition)
    assert.deepEqual(args,{trade:'trade@2',mark:'mark@3'},'work arguments')
    for(const value of Object.values(args)){
      const pin=pins.find(p=>p.id===value)
      assert.ok(pin && integer(pin.at) && pin.at<=start,'input unavailable at start')
    }
    return {id,definition,args}
  })
  assert.ok(unique(pins.map(p=>p.id)) && unique(calls.map(c=>c.id)) && calls.length,'duplicate identity')
  const ordered=fixture.inputs.pins.map(({id})=>pins.find(p=>p.id===id))
  assert.equal(pins.length,ordered.length)
  assert.deepEqual(ordered,fixture.inputs.pins,'unresolved input revision')
  assert.ok(unique(references.map(r=>r.id)) && references.every(r=>calls.some(c=>c.id===r.call)),'unbound reference')
  assert.ok(calls.every(c=>references.some(r=>r.call===c.id)),'unreferenced call')
  assert.deepEqual(inputs.queue,fixture.inputs.queue,'queue clock')
  assert.deepEqual(application.standpoints,fixture.application.standpoints,'permitted roles')
  assert.ok(run && branch && subject===fixture.inputs.subject,'trial identity')
  return {trial:run+'/'+rules[rule],branch,subject,calendar,cutoff,clocks,mappings,unit,rule:rules[rule],
    roles:application.standpoints,
    stack:application.stack,weights:application.weights,bindings,needs,calls,references,pins:ordered,
    start,compute,record,deliver,through,queue:{...inputs.queue,restore},costMinutes:calls.length*compute}
}

const sources={
  start:['valuation','Desk','risk@3'], calculated:['valuation','Desk','risk@3'],
  recorded:['ledger','Ledger','risk@3'],desk:['ledger','Desk','risk@3'],
  'P.in':['inbox','Controller','pnl@3'],'R.in':['inbox','Controller','risk@3'],
  seal:['calendar','Controller','NY@1'],correct:['ledger','Desk','risk@4']
}
const control=['admit-P','admit-R','close','ready','consume','packet']
const channel = (id,rule)=>sources[id] ?? (control.includes(id)?['inbox','Controller',rule]:null)

// The scheduler fixes ties before assigning order. The decision reads the inbox,
// never the forecast. A separate wait trial selects the other published rule.
export function simulate({plan:p,commands}){
  assert.deepEqual(commands[0],fixture.commands[0])
  assert.ok(commands.length===1 || commands.length===2 && commands[1].type==='correct')
  assert.equal(p.calls.length,1,'G7 schedules a single valuation')
  const {trial,branch,subject,rule,calendar,clocks,through,cutoff,start,compute,record,deliver}=p
  assert.deepEqual(p.mappings,{P:'inbox',R:'inbox'})
  assert.deepEqual(p.calls[0].args,{trade:'trade@2',mark:'mark@3'})
  assert.ok(['hard@1','wait@1'].includes(rule),'unpublished rule')
  assert.equal(cutoffMinute(calendar.day,calendar.zone,calendar.deadline),cutoff,'wrong cutoff')
  assert.deepEqual(clocks,fixture.application.clocks)
  const pending=[]
  const add=(id,at,causes,visible,detail={})=>{
    const [clock,actor,source]=channel(id,rule)
    pending.push({id,kind:id,branch,subject,actor,source,clock,at,effective:at,causes,visible,...detail})
  }
  const work={call:p.calls[0].id,effective:start}
  const riskAt=start+compute+record
  const pnlAt=p.pins.find(i=>i.id===p.bindings[p.needs.P]).at
  add('start',start,[...Object.values(p.calls[0].args),'run'],[],work)
  add('calculated',start+compute,['start'],[],work)
  add('recorded',riskAt,['calculated'],[],work)
  add('desk',riskAt,['recorded'],['desk'],work)
  add('P.in',pnlAt,[p.bindings[p.needs.P]],['controller','observer'],{kind:'receipt',role:'P'})
  if(deliver!==null)add('R.in',riskAt+deliver,['desk'],['controller'],{kind:'receipt',role:'R',effective:start})
  const receipts=pending.filter(e=>e.kind==='receipt').sort((a,b)=>a.at-b.at)
  const hard=rule==='hard@1'
  const admitted=receipts.filter(r=>!hard||r.at<=cutoff)
  for(const r of admitted)add('admit-'+r.role,r.at,[r.id,rule],['controller'],{kind:'admission',role:r.role})
  if(hard)add('seal',cutoff,['run',calendar.id,...admitted.map(r=>r.id)],['controller'],{scope:'controller'})
  function decide(id,at){
    const received=admitted.filter(e=>e.at<=at)
    const inputs={}
    const ready=Object.keys(p.needs).every(k=>received.some(e=>e.role===k))
    for(const role of Object.keys(p.needs)){
      const available=received.some(e=>e.role===role)
      inputs[role]={required:true,available,admitted:available,consumed:ready}
    }
    const causes=[rule,...received.flatMap(e=>[e.id,'admit-'+e.role]),...(hard?['seal']:['run'])]
    if(ready){
      add('consume',at,[...causes],['controller'],{roles:Object.keys(p.needs)})
      causes.push('consume')
    }
    add(id,at,causes,['controller'],{kind:'decision',rule,inputs,state:ready?'ready':hard?'blocked':'waiting'})
    if(ready)add('packet',at,[id,'consume'],['controller'])
    return ready
  }
  if(!decide('close',cutoff) && !hard && admitted.length===Object.keys(p.needs).length){
    decide('ready',admitted.at(-1).at)
  }
  if(commands.length===2){
    const {target,source,at}=commands[1]
    assert.ok(deliver!==null && target==='desk' && source==='risk@4' && integer(at) && at>riskAt && at<=through)
    add('correct',at,[target,'amend'],['desk'],{kind:'correction',target,effective:start})
  }
  const events=pending.sort((a,b)=>a.at-b.at).map((e,i)=>({...e,order:i+1}))
  const inputs=[...p.pins,{id:'run',at:0,...commands[0]},{id:rule,at:0},{id:calendar.id,at:0}]
  if(commands[1])inputs.push({id:'amend',...commands[1]})
  const history={trial,branch,subject,rule,calendar,clocks,through,inputs,events,complete:true,
    roles:p.roles,costMinutes:p.costMinutes,commands,queue:p.queue}
  validate(history)
  return history
}

// A pointer to an arbitrary earlier event is insufficient. Check the mechanism
// independently of the duration inputs. A seal attests exactly its inbox prefix.
function mechanism(e,h,earlier){
  const required={
    start:['trade@2','mark@3','run'],calculated:['start'],recorded:['calculated'],
    desk:['recorded'],'R.in':['desk'],'P.in':['P@3'],correct:['desk','amend'],
    'admit-P':['P.in',h.rule],'admit-R':['R.in',h.rule]
  }
  if(required[e.id])assert.deepEqual(e.causes,required[e.id],'incorrect cause for '+e.id)
  const received=[...earlier.keys()].filter(id=>id==='P.in'||id==='R.in')
  if(e.id==='seal'){
    assert.equal(h.rule,'hard@1')
    assert.equal(e.at,cutoffMinute(h.calendar.day,h.calendar.zone,h.calendar.deadline),'wrong seal time')
    assert.deepEqual(e.causes,['run',h.calendar.id,...received],'wrong inbox prefix')
  }
  if(e.id==='R.in' && earlier.has('seal'))assert.ok(e.at>earlier.get('seal'),'receipt after equal-time seal')
  if(e.id==='close'||e.id==='ready'||e.id==='consume'){
    const ready=received.length===2
    const hard=h.rule==='hard@1'
    const evidence=[h.rule,...received.flatMap(id=>[id,'admit-'+id[0]]),hard?'seal':'run']
    if(e.id==='consume'){
      assert.ok(ready,'missing operand')
      assert.deepEqual(e.causes,evidence,'consumption evidence')
    }else{
      assert.equal(e.rule,h.rule,'rule drift')
      assert.equal(e.state,ready?'ready':hard?'blocked':'waiting')
      assert.deepEqual(e.causes,ready?[...evidence,'consume']:evidence,'decision evidence')
      for(const key of ['P','R']){
        const available=received.includes(key+'.in')
        assert.deepEqual(e.inputs[key],{required:true,available,admitted:earlier.has('admit-'+key),
          consumed:earlier.has('consume')},'wrong input use')
      }
    }
  }
}

// Structural checks also apply to prefixes and imported logs. Never replay work
// to fill gaps. Per-trial semantic comparisons happen separately in the checker.
export function validate(h){
  if(h.rule){
    assert.deepEqual(h.clocks,fixture.application.clocks,'missing clock mapping')
    assert.ok(Object.values(fixture.application.rules).includes(h.rule),'unknown policy')
  }
  const earlier=new Map(h.inputs.map(i=>[i.id,i.at]))
  assert.equal(earlier.size,h.inputs.length,'ambiguous input')
  let previous=-1
  for(const [i,e] of h.events.entries()){
    assert.ok(!earlier.has(e.id) && e.order===i+1 && e.branch===h.branch && e.subject===h.subject,'identity or order')
    assert.ok(integer(e.at) && e.at>=previous && e.at<=h.through && integer(e.effective) && e.effective<=e.at,'impossible time')
    assert.ok(h.clocks[e.clock] && e.actor && e.source,'clock or source')
    if(h.rule){
      assert.deepEqual([e.clock,e.actor,e.source],channel(e.id,h.rule),'source revision')
      assert.equal(h.clocks[e.clock],'utc-minute','clock mapping')
      mechanism(e,h,earlier)
    }
    assert.ok(e.causes.length && unique(e.causes) && e.causes.every(c=>earlier.has(c)&&earlier.get(c)<=e.at),'unresolved cause')
    earlier.set(e.id,e.at)
    previous=e.at
  }
  return h
}

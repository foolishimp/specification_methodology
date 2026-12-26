import assert from 'node:assert/strict'
import {validate} from './owner.mjs'

// Answer identity excludes transport request IDs. Sort keys, never reorder arrays.
export const canonical = value=>JSON.stringify(value,(_key,v)=>
  v && typeof v==='object' && !Array.isArray(v)
    ? Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])) : v)

function scope({subject,trial,branch,role}){
  return {subject,trial,branch,role}
}

export function ask(history,role,at,options={}){
  const question={...scope({...history,role}),known:at,effective:at,position:at,...options}
  const grant={id:'grant-1',caller:'local',active:true,...scope(question)}
  return {history,question,request:{id:'read-1',caller:grant.caller,grant:grant.id},grant}
}

function authorise({question,request,grant}){
  assert.ok(grant.active===true && request.id && grant.id && request.grant===grant.id &&
    request.caller && request.caller===grant.caller,'inactive or stale grant')
  assert.deepEqual(scope(question),scope(grant),'wrong grant scope')
}

function permitted(e,role,known,visible){
  if(role==='record')return e
  const received=e.known?.[role] ?? e.at
  if(received>known || !e.visible.includes(role))return null
  // No order number, hidden cause, other role, internal call or arrival forecast.
  const {id,kind,at,effective,source,actor,clock}=e
  const fact={id,kind,at,effective,source,actor,clock,known:received,
    causes:e.causes.filter(c=>visible.has(c))}
  for(const key of ['role','state','inputs','rule','roles','target']){
    if(Object.hasOwn(e,key))fact[key]=e[key]
  }
  return fact
}

export function read(input){
  authorise(input)
  const {history:h,question:q,request}=input
  assert.deepEqual(scope({...h,role:q.role}),scope(q),'wrong history')
  assert.ok(h.roles.includes(q.role),'unknown standpoint')
  const {known,effective,position,role}=q
  if(h.publications){
    assert.ok(position===null && known===null && effective===null,'static question requires no clock')
    return {request,answer:{question:q,confirmed:null,publications:h.publications}}
  }
  validate(h)
  const through=position==='latest'?h.through:position
  assert.ok([known,effective,through].every(n=>Number.isSafeInteger(n)&&n>=0) &&
    through<=h.through && known<=through,'unconfirmed position')
  const facts=[],visible=new Set()
  const prefix=h.events.filter(e=>e.at<=through)
  for(const event of prefix){
    if(event.at>known || event.effective>effective)continue
    const fact=permitted(event,role,known,visible)
    if(!fact)continue
    facts.push(fact)
    visible.add(fact.id)
  }
  const confirmed={through,complete:h.complete}
  const answer={question:q,confirmed,facts}
  if(h.calendar)answer.calendar=h.calendar
  if(role==='record'){
    const used=new Set(facts.flatMap(e=>e.causes))
    answer.inputs=h.inputs.filter(i=>used.has(i.id))
  }
  return {request,answer}
}

// Compare the entire pending request and recheck current authority before exposing
// any field to local state. No speculative label or count on failure.
export function accept(pending,reply){
  authorise(pending)
  assert.deepEqual(reply.request,pending.request,'crossed response')
  assert.deepEqual(reply.answer.question,pending.question,'wrong question')
  const {position,known}=pending.question
  if(position!==null){
    const through=reply.answer.confirmed.through
    assert.ok(position==='latest'?Number.isSafeInteger(through)&&through>=known:through===position,
      'wrong confirmed position')
  }
  return {answer:reply.answer,freshness:'confirmed'}
}

export function refresh(last,fault){
  assert.ok(['failed','lost'].includes(fault))
  return {...last,freshness:'unknown'}
}

export function diagnose(answer){
  const {facts,question,confirmed}=answer
  const find=id=>facts.find(e=>e.id===id)
  const decision=facts.filter(e=>e.kind==='decision').at(-1)
  const ids=['start','calculated','recorded','desk','R.in']
  const chain=ids.map(find)
  const supported=chain.every((e,i)=>e && (!i || e.causes.includes(ids[i-1])))
  const durations=supported?[chain[1].at-chain[0].at,chain[2].at-chain[1].at,chain[4].at-chain[3].at]:null
  const sealed=decision?.causes.includes('seal') && find('seal')
  const certain=decision && (decision.state!=='blocked'||sealed) && confirmed.complete
  return {question,confirmed,state:certain?decision.state:'unresolved',
    evidence:decision?.causes??[],durations,mechanism:supported?ids:[]}
}

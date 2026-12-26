import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {validate} from './owner.mjs'

// Answer identity excludes transport request IDs. Sort keys, never reorder arrays.
export const canonical = value=>JSON.stringify(value,(_key,v)=>
  v && typeof v==='object' && !Array.isArray(v)
    ? Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])) : v)

function scope({subject,trial,branch,role}){
  return {subject,trial,branch,role}
}

export function ask(history,role,at,options={},requestId=randomUUID()){
  const question={...scope({...history,role}),known:at,effective:at,position:at,...options}
  const grant={id:'grant-1',caller:'local',active:true,...scope(question)}
  return {history,question,request:{id:requestId,caller:grant.caller,grant:grant.id},grant}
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
    const {subject}=q
    const model=h.publications.find(p=>subject.startsWith(p.id+'@'+p.revision+'/'))
    const found=model?.items.some(i=>subject===model.id+'@'+model.revision+'/'+i.id)
    const result=found?{publications:h.publications}:{publications:[],gap:{subject,owner:model?.owner??'project'}}
    return structuredClone({request,answer:{question:q,confirmed:null,...result}})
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
  if(h.protocol.type==='inbox/1'){
    // Join after filtering. No hidden channel, relationship or count crosses the boundary.
    answer.relations=facts.map(({id})=>{
      const {node,owner,actor}=h.protocol.channels[id]
      return {event:id,from:node,type:'owner',to:owner,actor}
    })
    if(role==='record' && visible.has('start')){
      answer.relations.push(...h.protocol.links.map(link=>({event:'start',...link})))
      answer.path=['start','calculated','recorded','desk',h.protocol.derived+'.in']
    }
  }
  if(role==='record'){
    const used=new Set(facts.flatMap(e=>e.causes))
    answer.inputs=h.inputs.filter(i=>used.has(i.id))
  }
  return structuredClone({request,answer})
}

// Compare the entire pending request and recheck current authority before exposing
// any field to local state. No speculative label or count on failure.
export function accept(pending,reply,last){
  authorise(pending)
  assert.deepEqual(reply.request,pending.request,'crossed response')
  assert.deepEqual(reply.answer.question,pending.question,'wrong question')
  const {position,known,effective,role,branch,subject}=pending.question
  if(position!==null){
    const through=reply.answer.confirmed.through
    assert.ok(position==='latest'?Number.isSafeInteger(through)&&through>=known:through===position,
      'wrong confirmed position')
    if(position==='latest'){
      // The local owner has the source prefix. A remote reader has only its
      // own last confirmation, and never needs a global event counter.
      if(pending.history)assert.equal(through,pending.history.through,'superseded owner position')
      const previous=last?.answer
      if(previous?.confirmed && canonical(scope(previous.question))===canonical(scope(pending.question))){
        assert.ok(through>=previous.confirmed.through,'latest moved backwards')
      }
    }
    for(const fact of reply.answer.facts){
      assert.ok(Number.isSafeInteger(fact.at) && fact.at>=0 && fact.at<=known &&
        Number.isSafeInteger(fact.effective) && fact.effective>=0 && fact.effective<=effective,
        'fact outside requested time')
      if(role==='record'){
        assert.ok(fact.subject===subject && fact.branch===branch,'fact outside requested branch')
      }else{
        assert.ok(Number.isSafeInteger(fact.known) && fact.known>=fact.at && fact.known<=known,
          'fact outside role knowledge')
      }
    }
  }else{
    assert.ok(reply.answer.confirmed===null && !('facts' in reply.answer),'unexpected static history')
  }
  return {answer:structuredClone(reply.answer),freshness:'confirmed'}
}

export function refresh(last,fault){
  assert.ok(['failed','lost'].includes(fault))
  return {...last,freshness:'unknown'}
}

export function diagnose(answer){
  const {facts,question,confirmed}=answer
  const find=id=>facts.find(e=>e.id===id)
  const decision=facts.filter(e=>e.kind==='decision').at(-1)
  // Follow only the permitted earlier evidence. A dangling citation does
  // not establish the outcome, even if a decision row survived the import.
  const supportedIds=new Set(answer.inputs?.map(i=>i.id)??[])
  for(const fact of facts){
    if(fact.causes.every(id=>supportedIds.has(id)))supportedIds.add(fact.id)
  }
  const chain=[]
  for(const id of answer.path??[]){
    const fact=find(id)
    if(!fact || !supportedIds.has(id) || (chain.length && !fact.causes.includes(chain.at(-1).id)))break
    chain.push(fact)
  }
  const durations=chain.length===5?[chain[1].at-chain[0].at,chain[2].at-chain[1].at,chain[4].at-chain[3].at]:null
  const sealed=decision?.causes.includes('seal') && find('seal')
  const certain=decision && supportedIds.has(decision.id) && (decision.state!=='blocked'||sealed) && confirmed.complete
  return {question,confirmed,state:certain?decision.state:'unresolved',
    evidence:decision?.causes.filter(id=>supportedIds.has(id))??[],durations,mechanism:chain.map(e=>e.id)}
}

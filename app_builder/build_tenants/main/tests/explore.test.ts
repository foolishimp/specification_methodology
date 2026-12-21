// The orientation map is a projection of the G7 sample. It must never emit a library or Builder command.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { baseline, empty } from '../code/contracts.ts'
import { detailRelations, entities, entityIds, matches, neighbors, relations, type EntityId, type ExploreMsg } from '../code/explore.ts'
import { initial, update, type State, type Msg } from '../code/state.ts'
import { evaluate } from '../code/trade.ts'

function session(origin:State=initial()){
  let state=origin
  const send=(msg:Msg,target?:string)=>{
    const [next,commands]=update(state,msg)
    assert.deepEqual(commands,target?[{kind:'focus',target}]:[],msg.type)
    state=next
    return state
  }
  send({type:'explore'},'heading')
  return {send,snapshot:()=>state.explore!}
}

test('Names and evidence keys locate one canonical entity, including reverse traversal',()=>{
  const nodes=entities(baseline)
  assert.deepEqual(Object.keys(nodes).sort(),[...entityIds].sort())
  for(const [query,id] of [[' G7 ','delivery'],['buyer b','buyer'],['Henry Hub','hub'],['FX-02','fixing'],['fx 01','fixing']]){
    assert.deepEqual(matches(query),[id])
  }
  assert.deepEqual(matches('no such model'),[])
  for(const id of entityIds){
    const e=nodes[id]
    assert.equal(e.id,id)
    assert.ok(e.operation&&e.law&&e.owner&&e.rev&&e.model&&e.evidence.length)
    assert.ok(neighbors(id).length)
  }
  for(const {from,to,verb,reverse} of [...relations,...detailRelations]){
    assert.ok(verb&&reverse&&from!==to)
    assert.ok(neighbors(from).some(n=>n.id===to&&n.verb===verb))
    assert.ok(neighbors(to).some(n=>n.id===from&&n.verb===reverse))
  }
  assert.equal(relations.length,8)
  assert.notEqual(nodes.amount.evidence.at(-1)!.id,nodes.delivery.evidence[0].id)
  assert.deepEqual(matches('G7-PAY'),['amount'])
  assert.deepEqual(neighbors('buyer').find(n=>n.verb==='owes'),{id:'amount',verb:'owes'})
  assert.deepEqual(neighbors('hub').find(n=>n.verb==='has fixing'),{id:'fixing',verb:'has fixing'})
  for(const id of ['buyer','delivery','calendar','fixing'] as const){
    assert.ok(neighbors(id).some(n=>n.id==='amount'))
  }
})

test('History records visits, not duplicate nodes. Pinned context and assumptions survive view changes',()=>{
  const {send,snapshot}=session()
  const visit=(id?:EntityId)=>send({type:'exploreSelect',id},id?'explore-detail':'heading')
  send({type:'exploreQuery',value:'G7'})
  visit('delivery')
  assert.equal(snapshot().query,'')
  send({type:'explorePin',id:'delivery'})
  visit('calendar')
  send({type:'exploreView',view:'calendar'})
  send({type:'explorePlan',patch:{calendar:'B'}})
  visit('amount')
  send({type:'explorePin',id:'amount'})
  assert.deepEqual(snapshot().past,[undefined,'delivery','calendar'])
  send({type:'exploreBack'},'explore-detail')
  assert.equal(snapshot().selected,'calendar')
  send({type:'exploreForward'},'explore-detail')
  assert.equal(snapshot().selected,'amount')
  send({type:'exploreView',view:'graph'})
  send({type:'exploreBack'},'explore-detail')
  visit('delivery')
  visit('fixing')
  visit('amount')
  send({type:'exploreForward'})
  assert.equal(snapshot().selected,'amount')
  assert.deepEqual(snapshot().pins,['delivery','amount'])
  assert.equal(snapshot().plan.calendar,'B')
  send({type:'explorePin',id:'amount',focus:'explore-detail'},'explore-detail')
  visit()
  assert.equal(snapshot().selected,undefined)
  assert.deepEqual(snapshot().pins,['delivery'])
  send({type:'exploreBack'},'explore-detail')
  assert.equal(snapshot().selected,'amount')
})

test('The cutoff selects only eligible evidence. Missing Monday blocks review while preserving price and amount',()=>{
  const {send,snapshot}=session()
  for(const cutoff of ['16:00','16:10'] as const)for(const calendar of ['A','B'] as const)for(const monday of ['covered','unknown'] as const){
    send({type:'explorePlan',patch:{cutoff,calendar,monday}})
    const e=entities(snapshot().plan)
    const early=cutoff==='16:00'
    assert.equal(e.amount.value,early?'$4,250.00':'$4,500.00')
    assert.match(e.fixing.summary,early?/FX-01/:/FX-02/)
    const correction=e.fixing.evidence.find(f=>f.id==='FX-02')!
    assert.match(correction.label,early?/After the cutoff/:/Selected at 16:10/)
    assert.match(e.amount.evidence.at(-1)!.body,early?/FX-01/:/FX-02/)
    assert.equal(e.calendar.rev,calendar)
    assert.equal(e.calendar.value,monday==='unknown'?'Unknown':calendar==='A'?'Tue, 10 Mar':'Mon, 9 Mar')
    assert.equal(e.review.value,monday==='unknown'?'Blocked':'Required')
    if(monday==='unknown')assert.match(e.calendar.evidence[0].body,/unclassified/)
    assert.doesNotMatch(e.review.summary,/approved/i)
  }
})

test('An open scenario, query, and existing library are restored exactly. No write or approval can escape Explore',()=>{
  const plan={...baseline,calendar:'B' as const,cutoff:'16:10' as const}
  const run={id:1,plan,steps:evaluate(plan).steps}
  const origin:State={...initial(true),page:'builder',plan,library:{...empty(),serial:1,runs:[run]},
    storage:'ok',runId:1,cursor:run.steps.length,query:'price',notice:'Saved locally'}
  const preserved=structuredClone(origin)
  const {send,snapshot}=session(origin)
  assert.deepEqual(snapshot().plan,baseline)
  assert.notEqual(snapshot().plan,baseline)
  send({type:'exploreSearch'},'explore-search')
  send({type:'explorePlan',patch:{monday:'unknown'}})
  send({type:'exploreSelect',id:'buyer'},'explore-detail')
  send({type:'explorePin',id:'buyer'})
  send({type:'run'})
  send({type:'start'})
  send({type:'open',modal:'build',trigger:'build'})
  send({type:'confirmTicket'})
  send({type:'plan',patch:{workers:1}})
  send({type:'stack'})
  assert.deepEqual(send({type:'exploreExit'},'explore-open'),preserved)
  assert.deepEqual(origin,preserved)
  send({type:'explore'},'heading')
  assert.deepEqual(snapshot().plan,baseline)
  assert.deepEqual(snapshot().pins,[])
})

test('Invalid inputs do nothing. An external library change still invalidates writes on return',()=>{
  const {send,snapshot}=session({...initial(),storage:'ok'})
  const first=snapshot()
  for(const msg of [
    {type:'exploreSelect',id:'unknown'},{type:'explorePin',id:'unknown'},{type:'exploreView',view:'unknown'},
    {type:'explorePlan',patch:{workers:1}},{type:'explorePlan',patch:{monday:undefined}},
    {type:'explorePlan',patch:{cutoff:'17:00'}},{type:'explorePlan',patch:{calendar:'Z'}}
  ]){
    send(msg as ExploreMsg)
    assert.deepEqual(snapshot(),first)
  }
  send({type:'changed'})
  assert.equal(send({type:'exploreExit'},'explore-open').storage,'changed')
})

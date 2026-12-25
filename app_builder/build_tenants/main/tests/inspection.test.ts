import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {verifyWorkspace} from '../code/executive/project.ts'
import {sample,builderPlan} from '../code/simulation/builder.ts'
import {current,legacy} from '../code/simulation/runner.ts'
import {append,create} from '../code/simulation/history.ts'
import {readEvidence,Evidence} from '../code/simulation/inspection/evidence.ts'
import {selection} from '../code/simulation/inspection/selection.ts'
import retained from '../code/simulation/inspection/retained.json' with {type:'json'}

const plan=builderPlan(sample)

test('T-026 · the retained path distinguishes an observation, a configured limit, a rule and the installed Method',()=>{
  const {review,items}=Evidence.parse(retained)
  assert.equal(review,plan.review)
  assert.equal(items.queue.basis,'observed')
  assert.match(items.queue.evidence[0].source,/3\.3\.3-dev\.w52b/)
  assert.equal(items.capacity.basis,'assumed')
  assert.equal(items.limit.ref.item,'REQ-PARAM-001')
  assert.equal(items.answer.ref.item,'REQ-FLOW-006')
  assert.equal(items.parallel.kind,'Deferred · REQ-FLOW-009')
  assert.match(items.authority.evidence[0].source,/stdo:\/\/releases\/v3\.3\.5\//)
  for(const mutate of [
    x=>x.review='a'.repeat(64),x=>x.items.limit.ref.item='capacity',x=>x.items.capacity.basis='observed',
    x=>x.items.answer.ref.revision='3',x=>x.items.answer.evidence=[],x=>x.items.queue.effect=true,
    x=>x.items.queue=x.items.capacity,x=>delete x.items.standing
  ]){
    const candidate=structuredClone(retained)
    mutate(candidate)
    assert.throws(()=>Evidence.parse(candidate),String(mutate))
  }
})

if(process.env.MV_INDUCTION)test('T-026 · rebuild the exact inspection from a verified review and reject ambiguous or unbound paths',async()=>{
  const w=await verifyWorkspace(JSON.parse(readFileSync(process.env.MV_INDUCTION!,'utf8')))
  const review=w.applications.flatMap(h=>h.reviews).find(r=>r.id===plan.review)!
  assert.deepEqual(readEvidence(review),retained)
  for(const mutate of [
    (r,m)=>m.links=m.links.filter(l=>l.input!=='test-limit'),
    (r,m)=>m.links.push(m.links.find(l=>l.input==='test-limit')),
    (r,m)=>m.links=m.links.filter(l=>l.to.item!=='REQ-PARAM-001'),
    (r,m)=>m.links=m.links.filter(l=>l.to.item!=='REQ-FLOW-009'),
    r=>r.brief.steps.find(s=>s.id==='show').sources=[],
    r=>r.brief.steps.find(s=>s.id==='accept').sources=[],
    r=>r.models.push(r.models.find(m=>m.id==='stdo-method')),
    r=>r.id='f'.repeat(64)
  ]){
    const changed=structuredClone(review)
    mutate(changed,changed.models.find(m=>m.id==='builder-observations'))
    assert.throws(()=>readEvidence(changed),String(mutate))
  }
})

test('T-026 · compare selection from scratch, even when the player has answered already',()=>{
  for(const runner of [legacy,current]){
    let run=create(plan,runner)
    for(const choice of ['step','step','accept','step','step','step'] as const)run=append(run,choice)
    const before=JSON.stringify(run)
    for(const value of [1,2] as const){
      const result=selection(run,value)
      assert.equal(result.known,true)
      assert.equal(result.trial.implementation.id,run.implementation.id)
      assert.equal(result.trial.events.length,1)
      assert.equal(result.trial.events[0].kind,value===1?'checked':'eligible')
      assert.equal(result.eligible,value===2)
      assert.equal(result.trial.plan.capacity.value,value)
      assert.equal(result.trial.plan.capacity.unit,'concurrent slots')
    }
    assert.deepEqual(selection(run,null),{known:false,missing:'builder-observations@1/first-build'})
    for(const value of [0,3,-1,'1',undefined,NaN])assert.throws(()=>selection(run,value))
    assert.throws(()=>selection({...run,implementation:{...runner.implementation,digest:'a'.repeat(64)}},2))
    assert.equal(JSON.stringify(run),before)
  }
})

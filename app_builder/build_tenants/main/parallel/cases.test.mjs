import {test} from 'node:test'
import assert from 'node:assert/strict'
import {examples,reference,verify,steps} from './cases.mjs'

test('G7 changes the causal queue, the view and the admission rule independently',()=>{
  const [first,second]=examples()
  assert.equal(first.diagnosis.wait[3],204)
  assert.equal(first.scene.lateBy,54)
  assert.equal(second.scene.lateBy,0)
  assert.equal(first.trace.batches[3].cause.includes('batch:3'),true)
  assert.deepEqual(first.trace.observations,second.trace.observations)
  assert.deepEqual(first.diagnosis.close.missing,['G7.R3'])
  assert.equal(first.diagnosis.close.state,'excluded')
  assert.equal(second.diagnosis.close.state,'ready')
  assert.equal(second.diagnosis.close.at,1352)
  assert.equal(second.scene.receipt,'2026-03-06T17:32')
  assert.equal(second.scene.reader,'2026-03-07T09:32')
  assert.equal(first.reopened.recipientBatch,2)
  assert.equal(second.reopened.recipientBatch,4)
  assert.equal(first.reopened.sharing,false)
  assert.ok(!JSON.stringify(first.reopened).includes('camera'))
  for(const f of [...first.trace.batches,...first.trace.observations]){
    assert.ok(f.actor&&f.source&&f.cause.length)
    assert.ok(f.occurred<=f.recorded&&f.recorded<=f.visible.controller)
  }
})
test('each constant adapter fails when joined, even with format refusal',async()=>{
  const [first]=examples()
  for(const [name,,output] of steps){
    const fake=input=>{
      if(input.format!==first.format)throw Error('unsupported')
      return structuredClone({format:first.format,[output]:first[output]})
    }
    await assert.rejects(verify({...reference,[name]:fake}),/variant/)
  }
})
test('additional provenance survives the join and an input mutation fails',async()=>{
  const withSource={...reference,models:input=>{
    const out=reference.models(input)
    out.plan.evidence='extra@1'
    return out
  },simulation:input=>{
    assert.equal(input.plan.evidence,'extra@1')
    return reference.simulation(input)
  }}
  await verify(withSource)
  await assert.rejects(verify({...reference,models:input=>{
    const out=reference.models(input)
    input.scenario.arrivals.pop()
    return out
  }}),/mutated/)
})

test('policy alone changes eligibility without scheduling another computation',()=>{
  const [original]=examples()
  const next=structuredClone(original)
  next.scenario.rule={...next.scenario.rule,id:'wait-for-receipts@1',policy:'wait'}
  next.plan=reference.models(next).plan
  assert.deepEqual(reference.simulation(next).trace,original.trace)
  assert.equal(reference.analysis(next).diagnosis.close.at,1352)
  const known=new Set(original.trace.inputs.map(x=>x.id))
  for(const fact of original.trace.batches){
    assert.ok(fact.cause.every(id=>known.has(id)))
    known.add(fact.id)
  }
  const [,,early,unmapped]=examples()
  assert.equal(early.scene.receipt,undefined)
  assert.equal(early.scene.reader,undefined)
  assert.equal(unmapped.diagnosis.close.state,'unresolved')
  assert.equal(unmapped.scene.receipt,undefined)
  assert.equal(unmapped.scene.reader,undefined)
  for(const edit of [{unit:'seconds'},{stack:'unknown'}]){
    assert.throws(()=>reference.models({...original,scenario:{...original.scenario,...edit}}))
  }
})

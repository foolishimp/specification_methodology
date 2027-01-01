import assert from 'node:assert/strict'
import {test} from 'node:test'
import {World,evaluateWorld,exampleWorld} from '../code/world.ts'
import {starters} from '../code/projects/starters/catalogue.ts'
import {findItem,stamp} from '../code/projects/model.ts'

const example=()=>exampleWorld('living-cycle')
function run(change?:(w:World)=>void){
  const w=example()
  change?.(w)
  const trace=evaluateWorld(w)
  const step=(id:string)=>trace.steps.find(s=>s.id===id)!
  return {trace,step}
}
const item=(w:World,id:string)=>w.nodes.find(n=>n.id===id)!

test('The creature definition and the run have distinct, closed, revision-bound references',()=>{
  const starter=starters.find(s=>s.key==='living-app')!
  assert.ok(starter.data && starter.scenario)
  assert.equal(starter.scenario.sample,'living-cycle')
  for(const {models,project} of [starter.data,starter.scenario.data]){
    for(const m of models){
      assert.equal(project.members.find(p=>p.model===m.id)?.stamp,stamp(m))
      for(const link of m.links)assert.ok(findItem(models,link.to))
    }
  }
  assert.equal(starter.data.project.view.selection?.item,'creature')
  assert.ok(example().nodes.every(n=>n.basis==='assumed' && !Object.hasOwn(n.params,'intent')))
})

test('One individual restores reserve, serves the pending obligation and has no further intent',()=>{
  const {trace,step}=run()
  assert.deepEqual(trace.issues,[])
  assert.deepEqual([1,2,3].map(i=>step('intent'+i).value),['Restore reserve','Fulfil obligation','No active intent'])
  assert.deepEqual([1,2,3].map(i=>step('after'+i).value),[
    'Take supply · Ember · 1 · reserve 6 · due 1 · done 0',
    'Serve one obligation · Ember · 2 · reserve 4 · due 0 · done 1',
    'Rest · Ember · 3 · reserve 3 · due 0 · done 1'])
  assert.deepEqual(step('sense2').inputs,['after1','environment'])
  assert.deepEqual(step('sense3').inputs,['after2','environment'])
})

test('Only the ordering of values changes. The same reading now produces service first',()=>{
  const {step}=run(w=>{item(w,'values').params.workPriority='3'})
  assert.equal(step('sense1').value,run().step('sense1').value)
  assert.equal(step('intent1').value,'Fulfil obligation')
  assert.equal(step('after1').value,'Serve one obligation · Ember · 1 · reserve 1 · due 0 · done 1')
  assert.equal(step('intent2').value,'Restore reserve')
})

test('A missing means leaves the need outstanding. Unknown evidence withholds the calculation',()=>{
  const dry=run(w=>{item(w,'environment').params.supply='0'})
  assert.equal(dry.step('intent1').value,'Restore reserve')
  assert.match(dry.step('after1').detail,/Wait for supply/)
  assert.equal(dry.step('after3').value,'Wait for supply · Ember · 3 · reserve 0 · due 1 · done 0')
  const unknown=run(w=>{item(w,'environment').basis='unknown'})
  assert.equal(unknown.step('environment').status,'unknown')
  assert.equal(unknown.step('intent1').status,'blocked')
  assert.equal(unknown.step('after3').status,'blocked')
})

test('Work cannot spend the last unit. Repeated arrivals carry over and one tick serves at most one',()=>{
  const {step}=run(w=>{
    item(w,'values').params.workPriority='3'
    item(w,'origin').params.reserve='2'
    item(w,'environment').params.arrivals='2'
  })
  assert.equal(step('intent1').value,'Restore reserve')
  assert.equal(step('after1').value,'Take supply · Ember · 1 · reserve 5 · due 3 · done 0')
  assert.equal(step('after2').value,'Serve one obligation · Ember · 2 · reserve 3 · due 4 · done 1')
})

test('Malformed quantities and a feedback edge to the same tick cannot fabricate a state',()=>{
  for(const amount of ['','-1','1.5','1e2','100']){
    const {step}=run(w=>{item(w,'environment').params.drain=amount})
    assert.equal(step('environment').status,'blocked')
  }
  assert.equal(run(w=>{item(w,'sense1').inputs[0]='after1'}).trace.ok,false)
})

test('Every row of the Lean decision tables agrees with the two needs and the constraint on work',async()=>{
  const {choose,means}=await import('../code/world-models/creature-policy.ts')
  const bits=[false,true]
  for(const low of bits)for(const due of bits)for(const spare of bits)for(const workFirst of bits){
    const goal=choose(low,due,spare,workFirst)
    if(!due)assert.equal(goal,low?'restore':'none')
    else if(!spare)assert.equal(goal,'restore')
    else assert.equal(goal,low&&!workFirst?'restore':'fulfil')
    for(const offered of bits)assert.equal(means(goal,offered),
      goal==='fulfil'?'serve':goal==='none'?'rest':offered?'take':'wait')
  }
})

test('Ties protect reserve. Two readings in the same class give the same intent but different effects',()=>{
  const a=run(w=>{item(w,'values').params.workPriority='2'})
  const b=run(w=>{
    item(w,'origin').params.individual='Ash'
    item(w,'environment').params.supply='2'
  })
  assert.equal(a.step('intent1').value,'Restore reserve')
  assert.equal(a.step('intent1').value,b.step('intent1').value)
  assert.match(b.step('after1').value,/Ash · 1 · reserve 4/)
  assert.notEqual(a.step('after1').value,b.step('after1').value)
  assert.notEqual(a.step('intent3').value,b.step('intent3').value)
})

test('Supply equal to upkeep sustains the reserve while leaving the same work outstanding',()=>{
  const fixed=run(w=>{item(w,'environment').params.supply='1'})
  for(const i of [1,2,3]){
    assert.equal(fixed.step('intent'+i).value,'Restore reserve')
    assert.equal(fixed.step('after'+i).value,'Take supply · Ember · '+i+' · reserve 3 · due 1 · done 0')
  }
  const other=run(w=>{
    item(w,'environment').params.supply='1'
    item(w,'values').params.workPriority='3'
  })
  assert.equal(other.step('sense1').value,fixed.step('sense1').value)
  assert.match(other.step('after1').value,/reserve 1 · due 0 · done 1/)
})

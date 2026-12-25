import {test} from 'node:test'
import assert from 'node:assert/strict'
import type {Event,Plan,Runner} from '../code/simulation/contract.ts'
import {append,create,restore} from '../code/simulation/history.ts'

// Example supplied with the contract. No project, player or scheduler is required.
const plan:Plan={
  format:'queue/1',review:'0'.repeat(64),clock:'tick',bound:6,
  active:'A',waiting:'B',checker:'Reviewer',authority:'Owner',
  capacity:{value:1,unit:'concurrent slots'},
  sources:{check:'check',decide:'answer',standing:'requirements',finish:'complete',select:'slot'}
}
const first:Event={tick:1,cause:0,actor:'Reviewer',kind:'checked',subject:'A',choice:'step',source:'check'}
const example:Runner={implementation:{id:'example',digest:'1'.repeat(64)},next:()=>first}

test('T-026 · reject an out-of-order, future, unrelated or extra event before advancing history',()=>{
  const original=create(plan,example)
  for(const change of [{tick:2},{cause:1},{cause:15},{choice:'withhold'},{dispatch:true}]){
    const runner={...example,next:()=>({...first,...change})}
    assert.throws(()=>append(original,'step',[runner]),JSON.stringify(change))
    // Keep the recorded request fixed even when the runner substitutes its choice.
    const saved={...original,events:[{...first,...change,choice:'step'}]}
    assert.throws(()=>restore(saved,plan,[runner]),JSON.stringify(change))
    assert.equal(original.events.length,0)
  }
  assert.equal(append(original,'step',[example]).events.length,1)
})

test('T-026 · missing, ambiguous, substituted or exhausted runner cannot emit an event',()=>{
  let calls=0
  const probe={...example,next:()=>{calls++;return first}}
  const empty=create({...plan,bound:1},probe)
  for(const installed of [[],[probe,probe],[{...probe,implementation:{id:'example',digest:'0'.repeat(64)}}]]){
    assert.throws(()=>append(empty,'step',installed),/implementation/)
    assert.throws(()=>restore(empty,empty.plan,installed),/implementation/)
  }
  assert.throws(()=>create(plan,{...probe,implementation:{...probe.implementation,digest:'bad'}}))
  assert.equal(calls,0)
  const done=append(empty,'step',[probe])
  assert.throws(()=>append(done,'step',[probe]),/limit/i)
  assert.equal(calls,1)
  assert.deepEqual(restore(done,done.plan,[probe]),done)
  assert.equal(calls,2)
})

test('T-026 · replay builds with its data contract and no installed runner, UI or host',async()=>{
  const {build}=await import('esbuild')
  const {metafile}=await build({entryPoints:['code/simulation/replay.ts'],bundle:true,write:false,
    metafile:true,platform:'browser',packages:'external',logLevel:'silent'})
  assert.deepEqual(Object.keys(metafile.inputs).sort(),['code/simulation/contract.ts','code/simulation/replay.ts'])
  const replay=await import('../code/simulation/replay.ts')
  const empty=replay.create(plan,example)
  const changed=replay.append(empty,'step',[example])
  assert.ok(Object.isFrozen(changed.events[0]))
  assert.deepEqual(changed.events,[first])
  assert.equal(replay.difference(empty,changed),1)
  assert.deepEqual(replay.fork(changed,0),empty)
  assert.deepEqual(replay.restore(JSON.parse(JSON.stringify(changed)),plan,[example]),changed)
})

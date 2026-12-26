// A proposed interchange example. No session implementation runs unless explicitly selected.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {application, bind, theory} from '../code/simulation/stacks/model.ts'

import {checkStacks} from '../code/simulation/stacks/check.mjs'
import {examples,steps} from './cases.mjs'
import {examples as exchanges,headless,operations,verify} from './v3/check.mjs'
import {transfers} from './v3/transfer.mjs'
import {runReal} from './v3/isolate.mjs'

const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'))
const fixture = read('g7.json')
const lanes = read('lanes.json')
const {format, scenario, plan, trace, diagnosis, visit, command, nextVisit, scene, reopened} = fixture
assert.equal(format, 'multiverse.g7-flow/1')
assert.equal(scenario.application, application.id)
assert.equal(scenario.stack, theory[0].revision)
assert.equal(scenario.unit, 'ms')
const times = Object.fromEntries([3,4].map(workers => {
  const {resources} = bind({...theory[0], workers})
  return [workers, resources.elapsed]
}))
assert.deepEqual(plan, {...scenario, serviceByWorkers:times, batchSize:application.count})
assert.equal(plan.deadline, 1000)
assert.deepEqual(plan.arrivals, [0,1000,2000,3000,4000])
assert.deepEqual(plan.workers, [[0,4],[1000,3],[3000,4]])
assert.equal(trace.length, plan.arrivals.length)
for (const [i,arrival] of plan.arrivals.entries()) {
  const start = Math.max(arrival, trace[i-1]?.finish ?? 0)
  const workers = plan.workers.findLast(([at]) => at <= start)[1]
  assert.deepEqual(trace[i], {id:i+1, arrival, start, finish:start+times[workers], workers})
}
assert.deepEqual(diagnosis, {
  wait:trace.map(e => e.start-e.arrival),
  lateBy:trace.map(e => Math.max(0, e.finish-e.arrival-plan.deadline)),
  serviceMisses:trace.filter(e => e.finish-e.start>plan.deadline).map(e => e.id),
  late:trace.filter(e => e.finish-e.arrival>plan.deadline).map(e => e.id)
})
assert.deepEqual(visit, {at:trace[3].finish,batch:4,layer:'capacity',projection:'isometric'})
assert.deepEqual(command, {type:'projection',value:'top-down'})
assert.deepEqual(nextVisit, {...visit,projection:command.value})
assert.deepEqual(scene, {batch:4,projection:nextVisit.projection,workers:trace[3].workers,
  wait:diagnosis.wait[3],lateBy:diagnosis.lateBy[3]})
assert.deepEqual(reopened, {...nextVisit,playing:false,sharing:false})

// Version 1 stays frozen as a regression. The four version 2 exchanges also stay frozen.
assert.deepEqual(Object.keys(lanes).sort(),steps.map(([name])=>name).sort())
const [target,...extra]=process.argv.slice(2)
assert.ok(!extra.length&&(!target||['together','--examples','headless'].includes(target)||Object.hasOwn(lanes,target)),
  'Unknown session')
checkStacks()
const [hard,wait,early,unmapped]=examples()
assert.equal(hard.scene.wait,204)
assert.equal(hard.scene.lateBy,54)
assert.equal(hard.diagnosis.close.state,'excluded')
assert.equal(wait.diagnosis.close.state,'ready')
assert.equal(wait.diagnosis.close.at,1352)
assert.deepEqual(wait.trace.observations,hard.trace.observations)
assert.equal(early.diagnosis.close.state,'waiting')
assert.equal(early.scene.receipt,undefined)
assert.equal(unmapped.diagnosis.close.state,'unresolved')
assert.equal(unmapped.scene.receipt,undefined)
if(target==='--examples'){
  const transfer=transfers().map(query=>{
    const input={format:'multiverse.g7-flow/3',...query}
    return {input,output:operations.platform(input)}
  })
  console.log(JSON.stringify({trials:exchanges(),transfer},null,2))
}else if(target){
  const names=target==='headless'?headless:target==='together'?Object.keys(operations):[target]
  await runReal(names,lanes)
}else{
  console.log('G7 v1 · batch 4 waits 204 ms and finishes 54 ms late.')
  console.log('G7 v2 · four regression cases passed.')
  const count=await verify(operations)
  console.log('G7 v3 · '+count+' reference exchanges. No session implementation ran.')
}

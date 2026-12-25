// A proposed interchange example. No session implementation runs unless explicitly selected.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {application, bind, theory} from '../code/simulation/stacks/model.ts'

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

// Test one public adapter with recorded inputs, or chain the actual outputs in a joint copy.
const steps = [
  ['models', ['scenario'], 'plan'],
  ['simulation', ['plan'], 'trace'],
  ['analysis', ['plan','trace'], 'diagnosis'],
  ['interaction', ['visit','command'], 'nextVisit'],
  ['visualisation', ['trace','diagnosis','nextVisit'], 'scene'],
  ['platform', ['plan','trace','nextVisit'], 'reopened']
]
assert.deepEqual(Object.keys(lanes).sort(), steps.map(([name]) => name).sort())
const [target, ...extra] = process.argv.slice(2)
assert.ok(!extra.length && (!target || target==='together' || Object.hasOwn(lanes,target)), 'Unknown session')
console.log('G7 example checked against the existing theoretical stack. Batch 4 waits 204 ms and finishes 54 ms late.')
const values = structuredClone(fixture)
for (const [name, fields, output] of steps) {
  if (target!==name && target!=='together') continue
  const {operation} = lanes[name]
  const adapter = await import('../code/simulation/continuous/'+name+'/index.ts')
  const invoke = adapter[operation]
  assert.equal(typeof invoke, 'function', operation)
  const input = {format, ...Object.fromEntries(fields.map(key => [key,values[key]]))}
  const before = structuredClone(input)
  const actual = await invoke(input)
  assert.deepEqual(input,before,operation+' changed its inputs')
  assert.deepEqual(actual,{format,[output]:fixture[output]},operation)
  await assert.rejects(async () => invoke({...structuredClone(before),format:'unknown'}), undefined,
    operation+' accepted an unsupported format')
  values[output] = actual[output]
  console.log(name+' passed the example and refused an unknown format')
}

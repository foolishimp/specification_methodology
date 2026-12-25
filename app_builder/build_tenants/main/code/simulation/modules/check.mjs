// Run inside a trusted local export. The manifest checks integrity, not authorship.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'

const read=name=>readFileSync(new URL(name,import.meta.url))
const digest=data=>createHash('sha256').update(data).digest('hex')
const {format,modules}=JSON.parse(read('modules.json'))
const bytes=read('example.json')
const sample=JSON.parse(bytes)
assert.equal(format,'multiverse.play-modules/1')
assert.equal(sample.format,'queue-example/1')
const {plan,original,branch,at}=sample

// Only fixed local module names selected by this program can be imported.
async function load(name){
  const path='./'+name+'.mjs'
  if(digest(read(path))!==modules[name]?.digest)throw Error('Digest mismatch for '+name)
  return import(path)
}
const replay=await load('replay')
function exercise(runner){
  function advance(run,e){
    const next=replay.append(run,e.choice,[runner])
    assert.deepEqual(next.events.at(-1),e)
    return next
  }
  const held=original.reduce(advance,replay.create(plan,runner))
  const copy=branch.slice(at).reduce(advance,replay.fork(held,at))
  assert.deepEqual(held.events,original)
  assert.deepEqual(copy.events,branch)
  const difference=replay.difference(held,copy)
  assert.equal(difference,3)
  for(const run of [held,copy]){
    const input=JSON.parse(JSON.stringify(run))
    assert.deepEqual(replay.restore(input,plan,[runner]),run)
    assert.throws(()=>replay.restore(input,plan,[]),/implementation/)
  }
  return {held,copy,difference}
}

// This double answers only the example. It makes no eligibility decisions.
exercise({
  implementation:{id:'recorded-example',digest:digest(bytes)},
  next(run,choice){
    const event=(choice==='withhold'?original:branch)[run.events.length]
    assert.equal(event.choice,choice)
    return event
  }
})
const report={example:true}
if(process.argv[2]!=='--example'){
  const {setupPlan}=await load('compose')
  assert.deepEqual(setupPlan({slots:1,bound:plan.bound}),plan)
  const runners=[await load('queue-1'),await load('queue-2')]
  const views=[await load('view-1'),await load('view-2')]
  const runs=runners.map(exercise)
  const observations=[]
  report.pairings=[]
  for(const [i,{held,copy,difference}] of runs.entries()){
    const runner=runners[i]
    assert.deepEqual(runner.implementation,modules['queue-'+(i+1)].implementation)
    assert.equal(!!runner.diagnose,i===1)
    assert.throws(()=>replay.restore(copy,plan,[runners[1-i]]),/implementation/)
    for(const [j,{view}] of views.entries()){
      const {spare,...facts}=view(copy)
      assert.equal(spare,j===1?1:undefined)
      assert.equal(view(held).eligible,false)
      assert.equal(facts.eligible,true)
      assert.equal(facts.tick,6)
      observations.push(facts)
      report.pairings.push({runner:runner.implementation.id,view:j+1,difference,eligible:facts.tick})
    }
  }
  for(const facts of observations)assert.deepEqual(facts,observations[0])
  // Roll back each dimension while retaining the other. Reopen on the exact runner.
  for(const [i,j] of [[1,0],[0,1],[0,0]]){
    const copy=runs[i].copy
    const restored=replay.restore(JSON.parse(JSON.stringify(copy)),plan,[runners[i]])
    assert.deepEqual(views[j].view(restored),views[j].view(copy))
  }
  report.rollback=true
}
console.log(JSON.stringify(report))

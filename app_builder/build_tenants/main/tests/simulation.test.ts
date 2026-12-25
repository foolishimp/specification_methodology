import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {verifyWorkspace} from '../code/executive/project.ts'
import {builderPlan, extract, sample} from '../code/simulation/builder.ts'
import {create, append, fork, restore, difference, type Run} from '../code/simulation/history.ts'
import {legacy, current, inspect, type Choice} from '../code/simulation/runner.ts'
import {project, withCapacity, visibleAt} from '../code/simulation/projection.ts'

const plan=builderPlan(sample)
const play=(run:Run,...moves:Choice[])=>moves.reduce((r,m)=>append(r,m),run)
const waiting=play(create(plan),'step','step')
const original=append(waiting,'withhold')
const copy=fork(original,2)
const accepted=append(copy,'accept')
const finish=(r:Run)=>play(r,'step','step','step')
const roundTrip=(r:Run)=>restore(JSON.parse(JSON.stringify(r)),plan)

test('T-026 · bind by review identity, source revision, role and explicit capacity input',()=>{
  for(const mutate of [
    s=>s.review='0'.repeat(64),s=>s.bindings.select.source.revision='2',
    s=>s.bindings.accept.kind='program',s=>s.capacity.unit='starts/hour',
    s=>delete s.capacity.value,s=>s.capacity.value=null,s=>s.capacity.value=0,
    s=>s.capacity.item='other',s=>s.bindings.select.source.item='different'
  ]){
    const changed=structuredClone(sample)
    mutate(changed)
    assert.throws(()=>builderPlan(changed))
  }
  assert.equal(plan.capacity.value,1)
  assert.equal(plan.authority,'Product owner')
})

if(process.env.MV_INDUCTION) test('T-026 · extract the same fixture from the verified induction and refuse a missing slot link',async()=>{
  const w=await verifyWorkspace(JSON.parse(readFileSync(process.env.MV_INDUCTION!,'utf8')))
  const a=w.applications.find(h=>h.current===plan.review)!
  const review=a.reviews.find(r=>r.id===a.current)!
  assert.deepEqual(extract(review),sample)
  const m=review.models.find(m=>m.id==='builder-observations')!
  m.links=m.links.filter(link=>link.input!=='test-limit')
  assert.throws(()=>extract(review),/capacity/i)
})

test('T-026 · no implicit answer. Reopen in a new value, fork and compare from the first different event',()=>{
  const saved=JSON.stringify(original)
  const reopened=roundTrip(original)
  assert.equal(inspect(reopened).status,'held')
  assert.throws(()=>append(reopened,'step'))
  assert.throws(()=>append(create(plan),'accept'))
  assert.throws(()=>append(waiting,'step'))
  const result=finish(append(fork(reopened,2),'accept'))
  assert.deepEqual(result.events.map(e=>e.kind),['checked','requested','accepted','completed','released','eligible'])
  assert.deepEqual(result.events.map(e=>e.cause),[0,1,2,3,4,5])
  assert.equal(difference(original,result),3)
  assert.equal(difference(result,roundTrip(result)),null)
  assert.equal(inspect(result,4).used,1)
  assert.equal(inspect(result,5).used,0)
  assert.equal(inspect(result,5).eligible,false)
  assert.equal(inspect(result).eligible,true)
  assert.throws(()=>append(result,'step'))
  assert.throws(()=>fork(result,99))
  assert.equal(JSON.stringify(original),saved)
  assert.deepEqual(fork(result,2).events,waiting.events)
})

test('T-026 · changing a requirement and changing code affect different answers',()=>{
  const requirement=append(accepted,'requirements'),code=append(accepted,'code')
  assert.equal(inspect(requirement).standing,false)
  assert.throws(()=>append(requirement,'step'))
  assert.throws(()=>append(requirement,'accept'))
  assert.equal(inspect(code).standing,true)
  for(const restart of [append(requirement,'confirm'),code]){
    const rechecked=play(restart,'step','step')
    assert.equal(inspect(rechecked).status,'decision')
    assert.equal(inspect(rechecked).eligible,false)
    assert.throws(()=>append(rechecked,'step'))
    assert.deepEqual(roundTrip(rechecked),rechecked)
  }
})

test('T-026 · a different queue uses the same rule. Capacity, time and exhausted bound are explicit',()=>{
  const other={...plan,active:'K',waiting:'Q'}
  const early=append(create({...other,capacity:{...plan.capacity,value:2}}),'step')
  assert.equal(early.events[0].subject,'Q')
  assert.equal(inspect(early).eligible,true)
  const limited=play(create({...other,bound:2}),'step','step')
  assert.equal(inspect(limited).status,'limit')
  assert.throws(()=>append(limited,'accept'),/limit/i)
  assert.throws(()=>create({...plan,waiting:'A'}))
  assert.throws(()=>create({...plan,capacity:{...plan.capacity,unit:'starts/hour'}}))
  assert.throws(()=>restore(original,{...plan,waiting:'C'}))
})

test('T-026 · reject edits to history, plan or implementation, keeping unrelated runs readable',()=>{
  for(const change of [
    r=>r.events[2].kind='accepted',r=>r.events[1].actor='someone',
    r=>r.events[0].tick=6,r=>r.events[1].cause=2,r=>r.events.push(r.events[0]),
    r=>r.plan.capacity.unit='starts/hour',r=>r.plan.bound=1,r=>r.plan.review='bad',
    r=>r.implementation.digest='0'.repeat(64),r=>r.implementation.id='queue@999',
    r=>r.events[0].dispatch='live',r=>r.format='run/99'
  ]){
    const damaged=structuredClone(original)
    change(damaged)
    assert.throws(()=>roundTrip(damaged),String(change))
  }
  assert.deepEqual(roundTrip(original),original)
})

test('T-026 · all four runner/view combinations, retirement and independent rollback',()=>{
  const results=[]
  for(const runner of [legacy,current]){
    const r=finish(play(create(plan,runner),'step','step','accept'))
    assert.deepEqual(roundTrip(r),r)
    assert.throws(()=>restore(r,plan,[runner===current?legacy:current]),/implementation/)
    assert.equal(Boolean(runner.diagnose?.(r)),runner===current)
    for(const view of [project,withCapacity]){
      const facts=view(r)
      assert.equal('spare' in facts,view===withCapacity)
      results.push({events:r.events,status:facts.status,eligible:facts.eligible,lines:facts.lines})
    }
  }
  for(const row of results)assert.deepEqual(row,results[0])
  assert.deepEqual(roundTrip(original),original)
})

test('T-026 · projections reveal only the selected prefix and permitted observations',()=>{
  assert.deepEqual(project(finish(accepted),2),project(waiting))
  assert.throws(()=>project(waiting,3))
  const oil=[
    {at:'17:55',recorded:'18:07',known:{operator:'17:55',reviewer:'18:07'},value:'transfer'},
    {at:'18:15',recorded:'18:15',known:{reviewer:'18:15'},value:'acceptance'}
  ]
  assert.deepEqual(visibleAt(oil,'reviewer','18:00'),[])
  assert.deepEqual(visibleAt(oil,'operator','18:00'),['transfer'])
  assert.deepEqual(visibleAt(oil,'reviewer','18:07'),['transfer'])
  assert.deepEqual(visibleAt(oil,'stranger','19:00'),[])
})

import {start,update,save,openRun,selected} from '../code/simulation/player.ts'
import {checkPins} from '../code/simulation/check-pins.mjs'

test('T-026 · the source pin check covers the runner separately from presentation',()=>{
  checkPins()
})

test('T-026 · pause, seek, fork and restore across a JSON boundary. Ignore old timers and refuse an invented parent',()=>{
  let s=start(plan)
  const send=m=>{s=update(s,m)}
  send({type:'play'})
  const expired={type:'tick',generation:s.generation}
  send(expired)
  send({type:'pause'})
  send(expired)
  assert.equal(s.cursor,1)
  send({type:'step'})
  send({type:'choose',choice:'withhold'})
  const held=JSON.stringify(s.original)
  send({type:'seek',at:2})
  send({type:'fork'})
  send({type:'choose',choice:'accept'})
  send({type:'play'})
  s=openRun(save(s),plan)
  assert.equal(s.playing,false)
  assert.equal(selected(s).events.length,3)
  send({type:'step'})
  send({type:'step'})
  send({type:'step'})
  assert.equal(inspect(selected(s)).eligible,true)
  const raw=JSON.parse(save(s))
  raw.branch.at=3
  assert.throws(()=>openRun(JSON.stringify(raw),plan))
  assert.throws(()=>openRun('{"format":"other"}',plan))
  send({type:'track',name:'original'})
  assert.equal(JSON.stringify(selected(s)),held)
  send({type:'discard'})
  assert.equal(s.branch,null)
  assert.equal(JSON.stringify(selected(s)),held)
})

test('T-026 · branches cannot mutate their shared prefix, even through a retained reference',()=>{
  const trial=fork(original,2)
  for(const part of [trial,trial.events,trial.events[0],trial.plan.capacity,trial.plan.sources,trial.implementation])
    assert.ok(Object.isFrozen(part))
  assert.throws(()=>{trial.events[0].subject='replacement'},TypeError)
  assert.equal(original.events[0].subject,'A')
})

test('T-026 · reject a changed source with an old label even when the event fields are unchanged',async()=>{
  const {identities}=await import('../code/simulation/check-pins.mjs')
  const substituted=identities.map(item=>({...item}))
  substituted[0].digest=substituted[1].digest
  assert.throws(()=>checkPins(substituted),/Changed queue/)
  checkPins()
})

test('T-026 · branch choice, evidence and following slot never cross a rewind',()=>{
  let s=start(plan)
  for(const type of ['step','step'])s=update(s,{type})
  s=update(s,{type:'choose',choice:'withhold'})
  s=update(s,{type:'fork',at:2})
  s=update(s,{type:'choose',choice:'accept'})
  for(let i=0;i<3;i++)s=update(s,{type:'step'})
  s=update(s,{type:'seek',at:2})
  const restored=openRun(save(s),plan)
  assert.deepEqual(project(selected(restored),restored.cursor),project(waiting))
  assert.equal(restored.playing,false)
  assert.equal(update(restored,{type:'choose',choice:'withhold'}).cursor,2)
})

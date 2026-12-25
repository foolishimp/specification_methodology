import test from 'node:test'
import assert from 'node:assert/strict'
import {sample,builderPlan} from '../code/simulation/builder.ts'
import {current,legacy} from '../code/simulation/runner.ts'
import {difference} from '../code/simulation/history.ts'
import {openRun,save,start,update,type Action} from '../code/simulation/player.ts'
import {change,copyRun,diagnostic} from '../code/simulation/upgrade.ts'

const plan=builderPlan(sample),unit=plan.capacity.unit
const v1=legacy.implementation,v2=current.implementation
const step:Action={type:'step'}
const actions:Action[]=[step,step,{type:'choose',choice:'withhold'},{type:'fork',at:2},
  {type:'choose',choice:'accept'},step,step,step,{type:'seek',at:3},{type:'play'}]
const trial=actions.reduce(update,start(plan)),file=save(trial)

test('T-026 · upgrade and roll back a rewound fork in separate, independently restartable files',()=>{
  assert.ok(trial.playing)
  const previous=copyRun(file,plan,v1,unit)
  assert.equal(previous.playing,false)
  assert.equal(previous.cursor,3)
  assert.equal(previous.track,'branch')
  assert.equal(previous.branch?.at,2)
  assert.deepEqual(previous.original.implementation,v1)
  assert.deepEqual(previous.branch?.run.implementation,v1)
  assert.equal(difference(previous.original,trial.original),null)
  assert.equal(difference(previous.branch!.run,trial.branch!.run),null)
  assert.equal(difference(previous.original,previous.branch!.run),3)
  assert.equal(diagnostic(previous),undefined)
  const oldFile=save(previous)
  assert.equal(save(openRun(oldFile,plan)),oldFile)
  const upgraded=copyRun(oldFile,plan,v2,unit)
  assert.equal(save(upgraded),file)
  assert.deepEqual(diagnostic(upgraded),{remaining:plan.bound-3})
  assert.equal(update(upgraded,step).cursor,4)
  assert.equal(update(upgraded,{type:'discard'}).branch,null)
  assert.equal(save(previous),oldFile)
  assert.equal(save(trial),file)
})

test('T-026 · only a verified source can be copied, even when the target is available',()=>{
  for(const mutate of [
    x=>x.original.implementation.digest='1'.repeat(64),x=>x.original.implementation.id='queue@0',
    x=>x.branch.run.implementation=v1,x=>x.branch.run.events[3].cause=0,
    x=>x.branch.at=3,x=>x.original.events[2].choice='accept',x=>x.cursor=9,
    x=>x.original.plan.capacity.unit='starts/hour'
  ]){
    const value=JSON.parse(file)
    mutate(value)
    assert.throws(()=>copyRun(JSON.stringify(value),plan,v1,unit),String(mutate))
  }
  for(const target of [v2,{...v1,digest:v2.digest},{...v1,id:'queue@3'}])
    assert.throws(()=>copyRun(file,plan,target,unit),/revision/)
  assert.equal(save(openRun(file,plan)),file)
})

test('T-026 · rate substitution reports the affected path and leaves independent cases alone',()=>{
  assert.deepEqual(change(v1,unit).target,v2)
  assert.deepEqual(change(v2,unit).target,v1)
  assert.throws(()=>change({...v1,digest:v2.digest},unit),/revision/)
  const affected=change(v2,'starts/hour')
  assert.match(affected.refusal!,/clock|window/)
  assert.deepEqual(affected.paths,[
    ['Builder binding','queue/1','Queue runner','Run history','Saved trial'],
    ['Builder binding','queue/1','Capacity display']
  ])
  assert.throws(()=>copyRun(file,plan,v1,'starts/hour'),/clock|window/)
  assert.throws(()=>copyRun(file,plan,v1,''),/unit/)
  const empty=save(start(plan))
  assert.equal(save(copyRun(save(copyRun(empty,plan,v1,unit)),plan,v2,unit)),empty)
})

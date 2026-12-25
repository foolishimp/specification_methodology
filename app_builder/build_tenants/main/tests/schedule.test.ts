import {test} from 'node:test'
import assert from 'node:assert/strict'
import {schedule} from '../code/simulation/schedule.ts'

const lock={kind:'resource',key:'case'}
const signal=(key:string)=>({kind:'reply',key})
const waiting=(id:string,wait:unknown,holds:string[]=[])=>({id,state:'waiting',wait,holds})
const ready=(id:string)=>({id,state:'ready'})
const run=(...tasks:unknown[])=>schedule({resources:['case'],tasks})
const holder=waiting('compute',signal('review'),['case'])
const reviewer=waiting('review',lock)

test('T-026 · a cycle requires a closed chain. A feeder and independent FIFO work remain distinct',()=>{
  const report=run(waiting('dispatch',signal('compute')),holder,reviewer,ready('A'),ready('B'))
  assert.deepEqual(report.edges,[
    {from:'dispatch',to:'compute',kind:'reply',key:'compute'},
    {from:'compute',to:'review',kind:'reply',key:'review'},
    {from:'review',to:'compute',kind:'resource',key:'case'}
  ])
  assert.deepEqual(report.cycles,[report.edges.slice(1)])
  assert.equal(report.next,'A')
  assert.deepEqual(report.ready,['A','B'])
  assert.equal(run(ready('A'),{id:'B',state:'running'}).next,'B')
  const released=run({...holder,holds:[]},reviewer)
  assert.deepEqual(released.cycles,[])
  assert.deepEqual(released.ready,['review'])
  assert.equal(released.next,'review')
})

test('T-026 · no elapsed wait, interruption or unknown permission can manufacture a decision or cycle',()=>{
  for(const elapsed of [0,2,3,4]){
    const result=run(holder,waiting('review',{kind:'person',key:'answer',elapsed,limit:3}))
    assert.equal(result.next,null)
    assert.deepEqual(result.cycles,[])
    assert.deepEqual(result.timeouts,elapsed>=3?['review']:[])
    assert.equal(result.edges.length,1)
  }
  assert.equal(run({id:'sender',state:'interrupted'},{id:'receiver',state:'completed'}).next,null)
})

test('T-026 · refuse unsupported resource, completion, owner and alternative dependency claims',()=>{
  for(const tasks of [
    [],[holder],[holder,{id:'review',state:'completed'}],[holder,{...reviewer,holds:['case']}],
    [{...holder,holds:['unknown']},reviewer],[waiting('A',{...lock,key:'absent'})],
    [{id:'A',state:'completed',holds:['case']}],[ready('A'),ready('A')],
    [{id:'A',state:'running'},{id:'B',state:'running'}],[{...reviewer,or:signal('timer')}],
    [{...ready('answer'),wait:lock}],[{id:'A',state:'waiting'}],
    [waiting('A',{kind:'person',key:'answer',elapsed:-1,limit:3})],
    Array.from({length:33},(_,n)=>ready('T'+n))
  ])assert.throws(()=>run(...tasks))
})

test('T-026 · cross-check all 625 four-task reply graphs by reachability, including disjoint cycles',()=>{
  const ids=['A','B','C','D']
  for(let scenario=0;scenario<625;scenario++){
    const targets=ids.map((_,index)=>Math.floor(scenario/5**index)%5)
    const tasks=ids.map((id,i)=>targets[i]===4?ready(id):waiting(id,signal(ids[targets[i]])))
    const result=run(...tasks)
    const cyclic=ids.filter((_,i)=>{
      let at=targets[i]
      for(let n=0;n<4&&at!==4;n++,at=targets[at])if(at===i)return true
      return false
    })
    assert.deepEqual(result.cycles.flat().map(e=>e.from).sort(),cyclic)
    for(const loop of result.cycles)
      loop.forEach((e,i)=>assert.equal(e.to,loop[(i+1)%loop.length].from))
  }
})

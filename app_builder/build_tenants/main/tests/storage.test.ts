// DESIGN.md, REQ-UX-001/002/004. This boundary owns verification of local
// snapshots. Use an isolated store with supplied outcomes and an exact I/O log.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {observe,read,storageKey,type Store} from '../code/storage.ts'
import {baseline,empty,type Library,type Plan} from '../code/contracts.ts'
import {evaluate} from '../code/trade.ts'

const plan:Plan={...baseline,review:'lost'}
const observed:Plan={...plan,response:'observed'}
const first={id:1,plan,steps:evaluate(plan).steps}
const second={id:2,observes:1,plan:observed,steps:evaluate(observed).steps}
const next:Library={...empty(),serial:2,runs:[second,first]}
const before:Library={...empty(),serial:1,runs:[first]}
const cmd={kind:'save',request:{action:'run',id:'run-2',before,next}} as const
function store(initial:string|null,failure?:'get'|'set'|'confirm'){
  let value=initial
  const log:string[][]=[]
  const io:Store={
    getItem(key){
      log.push(['get',key])
      if(failure==='get'||(failure==='confirm'&&log.length===3))throw Error('Read failed')
      return value
    },
    setItem(key,text){
      log.push(['set',key,text])
      if(failure==='set')throw Error('No space')
      value=text
    }
  }
  return {io,log,stored:()=>value}
}
const get=['get',storageKey],set=['set',storageKey,JSON.stringify(next)]

test('Only genuinely absent storage is treated as empty',()=>{
  assert.deepEqual(observe({kind:'read'},store(null).io),{type:'loaded',data:empty()})
  for(const value of ['','null','{bad JSON',JSON.stringify({...empty(),format:'unknown'})]){
    const s=store(value)
    assert.equal(read(s.io),undefined)
    assert.deepEqual(s.log,[get])
  }
  assert.equal(read(store(null,'get').io),undefined)
})

test('Rejects altered traces, unsupported inputs, duplicate identities and invalid recovery links',()=>{
  assert.deepEqual(read(store(JSON.stringify(next)).io),next)
  const tampered=structuredClone(next)
  tampered.runs[1].steps[3].value='$0.00'
  const other:Plan={...observed,cutoff:'16:10'}
  for(const record of [
    tampered,{...next,serial:1},{...next,runs:[first,first]},
    {...next,runs:[{...first,plan:{...plan,workers:0}}]},
    {...next,runs:[second]},{...next,runs:[{...second,observes:2},first]},
    {...next,runs:[{...second,plan:other,steps:evaluate(other).steps},first]},
    {...next,serial:3,runs:[{...second,id:3},second,first]}
  ])assert.equal(read(store(JSON.stringify(record)).io),undefined)
})

test('Conflict, write refusal, unknown completion and verified success have distinct observations',()=>{
  const stale=store(JSON.stringify({...empty(),serial:3}))
  assert.deepEqual(observe(cmd,stale.io),{type:'result',id:'run-2',outcome:'not_effected',conflict:true,
    reason:'Local records changed or cannot be verified. Reopen the library before saving.'})
  assert.deepEqual(stale.log,[get])
  const full=store(JSON.stringify(before),'set')
  assert.deepEqual(observe(cmd,full.io),{type:'result',id:'run-2',outcome:'not_effected',reason:'Local save failed. Check browser storage space.'})
  assert.deepEqual(full.log,[get,set])
  assert.equal(full.stored(),JSON.stringify(before))
  for(const failure of ['confirm',undefined] as const){
    const s=store(JSON.stringify(before),failure)
    assert.deepEqual(observe(cmd,s.io),{type:'result',id:'run-2',outcome:failure?'completion_unknown':'completed'})
    assert.deepEqual(s.log,[get,set,get])
    assert.deepEqual(observe({kind:'read'},s.io),{type:'loaded',data:next})
    assert.deepEqual(s.log,[get,set,get,get])
  }
})

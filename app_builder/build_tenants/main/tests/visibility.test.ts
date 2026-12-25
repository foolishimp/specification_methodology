import {test} from 'node:test'
import assert from 'node:assert/strict'
import {compareVisibility} from '../code/simulation/visibility.ts'
import {project,save,start,update,type Role} from '../code/simulation/delivery/run.ts'
import {prediction} from '../code/simulation/delivery/prediction.ts'

const event={kind:'event',time:'17:55',known:'18:07',source:'Jetty log'}
const entry={kind:'record',time:'18:07',known:'18:07',source:'Receipt'}
const trial={format:'visibility/1',now:'18:07',rule:'immediate',reports:[event,entry]}
const testReports=(...reports:unknown[])=>compareVisibility({...trial,reports})

test('T-026 · compare start of visibility separately from the time the comparison first becomes possible',()=>{
  assert.deepEqual(testReports(),{status:'missing',needs:'event'})
  const answer=compareVisibility(trial)
  assert.deepEqual(answer,{status:'different',first:'17:55',established:'18:07',expected:'17:55',observed:'18:07'})
  const direct={...event,known:'17:55'}
  assert.deepEqual(testReports(direct),{status:'same',established:'17:55',expected:'17:55',observed:'17:55'})
  const recorded={...trial,rule:'recording'}
  assert.deepEqual(compareVisibility({...recorded,reports:[direct]}),{status:'missing',needs:'record'})
  assert.deepEqual(compareVisibility({...recorded,reports:[direct,entry]}),
    {status:'different',first:'17:55',established:'18:07',expected:'18:07',observed:'17:55'})
  assert.deepEqual(compareVisibility(recorded),{status:'same',expected:'18:07',observed:'18:07',established:'18:07'})
  assert.deepEqual(testReports(event,entry,{...event,source:'Corroboration'}),answer)
})

test('T-026 · keep incompatible accounts, never settle a conflict by input order',()=>{
  for(const [reports,reason] of [
    [[event,{...event,source:'Second log',time:'17:56'}],'event'],
    [[event,{...event,source:'Other witness',known:'18:00'}],'visibility'],
    [[event,entry,{...entry,time:'18:04'}],'record'],
    [[event,{...entry,time:'17:50'}],'order'],
    [[{...event,known:'17:54'}],'order']
  ] as const){
    for(const list of [reports,[...reports].reverse()]){
      const out=testReports(...list)
      assert.deepEqual(out,{status:'conflict',reason,reports:list})
      assert.equal('first' in out,false)
    }
  }
})

test('T-026 · the comparison refuses out-of-scope reports without returning their contents',()=>{
  for(const input of [
    {...trial,format:'visibility/2'},{...trial,now:'18:00'},{...trial,now:'25:00'},
    {...trial,rule:'automatic'},{...trial,effect:'unexpected'},
    ...[{...event,source:''},{...event,time:'18:15'},{...event,known:'not a time'},
        {...event,kind:'decision'},{...event,private:'never return this'}].map(item=>({...trial,reports:[item]})),
    {...trial,reports:Array(65).fill(entry)}
  ])assert.throws(()=>compareVisibility(input),{message:'Invalid or unavailable visibility evidence.'})
})

test('T-026 · changing prediction, role and time cannot reveal a later entry or alter a shipment',()=>{
  function inspect(role:Role,branch:boolean,at:number){
    let s=update(start(),{type:'role',name:role})
    if(branch)s=update(s,{type:'fork'})
    s=update(s,{type:'seek',at})
    const before=save(s)
    const view=project(s)
    const a=prediction(view,'immediate'),b=prediction(view,'recording')
    assert.equal(save(s),before)
    return [a,b] as const
  }
  for(const branch of [false,true]){
    const at=branch?1:3
    for(let tick=0;tick<=4;tick++){
      const [early,record]=inspect('Reviewer',branch,tick)
      const [observed,late]=inspect('Operator',branch,tick)
      assert.equal(observed.status,'same')
      if(tick<at){
        assert.deepEqual(early,{status:'missing',needs:'event'})
        assert.deepEqual(record,early)
        assert.deepEqual(late,{status:'missing',needs:'record'})
      }else{
        assert.equal(record.status,'same')
        for(const result of [early,late]){
          assert.equal(result.status,'different')
          if(result.status==='different'){
            assert.equal(result.first,'17:55')
            assert.equal(result.established,branch?'17:57':'18:07')
          }
        }
      }
      if(branch)assert.doesNotMatch(JSON.stringify([early,record,observed,late]),/18:07|18:15/)
    }
  }
})

test('T-026 · receipt order leaves the earliest usable support for the prediction unchanged',()=>{
  const observer={...event,known:'17:55'}
  const record={...entry,time:'17:58',known:'18:04'}
  const earlier={...record,known:'18:01',source:'Duplicate receipt'}
  const q={...trial,rule:'recording'}
  for(const reports of [[observer,earlier,record],[observer,record,earlier],[record,earlier,observer]]){
    const original=structuredClone(reports)
    assert.deepEqual(compareVisibility({...q,reports}),
      {status:'different',first:'17:55',expected:'17:58',observed:'17:55',established:'18:01'})
    assert.deepEqual(reports,original)
  }
  // A contradictory entry can block the recording assumption even if one log is missing.
  assert.deepEqual(testReports(entry),{status:'missing',needs:'event'})
  assert.equal(testReports(record,entry).status,'conflict')
})

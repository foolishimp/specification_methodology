// Local G7 test target. Supplied replies exercise reducer decisions only.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {baseline,empty} from '../code/contracts.ts'
import {Request,requestBody,type Receipt} from '../code/handoff.ts'
import {initial,update,type State} from '../code/state.ts'
import {initialTrace} from '../code/trade.ts'

const run={id:1,plan:baseline,steps:initialTrace}
const target='G7 test'
const available:Receipt={state:'available',message:'Empty',target}
const ready:Receipt={state:'ready',message:'Ready',target,token:'review-1',body:requestBody(run),runId:1}
const submitted:Receipt={state:'submitted',message:'Created',target,ticket:'test-001',body:ready.body,runId:1}
const reply=(id:number,receipt:Receipt)=>({type:'ticketReceipt' as const,id,receipt})
const open={type:'open',modal:'build',trigger:'build'} as const
const confirm={type:'confirmTicket'} as const

function setup(sandbox=true):State{
  const [loaded]=update(initial(sandbox),{type:'loaded',data:{...empty(),serial:1,runs:[run]}})
  return update(loaded,{type:'restore',id:1})[0]
}
function reviewed(){
  const [s,first]=update(setup(),open)
  assert.deepEqual(first,[{kind:'focus',target:'dialog-title'},{kind:'handoff',id:1,request:{action:'inspect'}}])
  const [checking,prepare]=update(s,reply(1,available))
  assert.deepEqual(prepare,[{kind:'handoff',id:2,request:{action:'prepare',run}}])
  const [prepared,commands]=update(checking,reply(2,ready))
  assert.deepEqual(commands,[])
  return prepared
}

test('Sandbox requires the original G7 trace, a saved identity and no recovery link',()=>{
  for(const candidate of [{...run,id:0},{...run,observes:5},{...run,plan:{...baseline,workers:3}},
    {...run,steps:initialTrace.slice(1)}]){
    assert.equal(Request.safeParse({action:'prepare',run:candidate}).success,false)
  }
  assert.equal(Request.safeParse({action:'submit',run,token:''}).success,false)
  assert.equal(Request.safeParse({action:'inspect',run}).success,false)
  assert.ok(Request.safeParse({action:'submit',run,token:ready.token}).success)
  assert.deepEqual(update(setup(false),open)[1],[{kind:'focus',target:'dialog-title'}])
})

test('Cancel, changed selection and stale replies cannot create a test ticket',()=>{
  const prepared=reviewed()
  const [cancelled,commands]=update(prepared,{type:'close'})
  assert.deepEqual(commands,[{kind:'focus',target:'build'}])
  assert.deepEqual(update(cancelled,confirm),[cancelled,[]])
  const [reopened]=update(cancelled,open)
  assert.deepEqual(update(reopened,reply(2,ready)),[reopened,[]])
  const [changed]=update(prepared,{type:'plan',patch:{calendar:'B'}})
  assert.deepEqual(update(changed,confirm),[changed,[]])
  const [stale]=update(prepared,{type:'changed'})
  assert.deepEqual(update(stale,confirm),[stale,[]])
})

test('One deliberate submission, unknown response, readback and restart issue no duplicate',()=>{
  const [waiting,commands]=update(reviewed(),confirm)
  assert.deepEqual(commands,[{kind:'handoff',id:3,request:{action:'submit',run,token:ready.token}}])
  assert.deepEqual(update(waiting,confirm),[waiting,[]])
  const [lost]=update(waiting,reply(3,{state:'unknown',message:'Reply lost'}))
  assert.deepEqual(update(lost,confirm),[lost,[]])
  const [inspecting,read]=update(lost,{type:'inspectTicket'})
  assert.deepEqual(read,[{kind:'handoff',id:4,request:{action:'inspect'}}])
  const [confirmed,done]=update(inspecting,reply(4,submitted))
  assert.deepEqual(confirmed.handoff?.receipt,submitted)
  assert.deepEqual(done,[])
  const [fresh]=update(initial(true),open)
  const [recovered,recovery]=update(fresh,reply(1,submitted))
  assert.deepEqual(recovered.handoff?.receipt,submitted)
  assert.deepEqual(recovery,[])
  assert.deepEqual(update(recovered,confirm),[recovered,[]])
})

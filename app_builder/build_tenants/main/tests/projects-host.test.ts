// T-001 · The host reducer decides writes, recovery, focus and local file effects.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {dirty, initial, transition, type Host, type Message} from '../code/projects/host.ts'
import {pin} from '../code/projects/model.ts'
import {createProject} from '../code/projects/state.ts'
import {examples} from '../code/projects/examples.ts'

const shelf={projects:[],catalog:examples,issues:[]}
const first=createProject('one','Study')
const write={kind:'save',id:1,project:first,previous:null} as const
const start:Message[]=[
  {type:'loaded',shelf},{type:'name',name:'Study'},{type:'create'},{type:'created',id:'one'},{type:'save'}
]
function replay(messages:Message[],state:Host=initial){
  const commands=[...state.commands]
  for(const m of messages){
    state=transition(state,m)
    commands.push(...state.commands)
  }
  return {state,commands}
}
const focus={kind:'focus',place:'location'}
const opened=[{kind:'load'},focus,{kind:'identity'},{...focus,scrollY:0},write]

test('Unknown saves await authoritative observation. A later receipt belongs to its own command',()=>{
  const lost:Message[]=[...start,
    {type:'receipt',command:write,receipt:{status:'completion_unknown',message:'Interrupted'}},
    {type:'save'},{type:'pick'},{type:'refresh'}]
  const pending=replay(lost)
  assert.deepEqual(pending.commands,[...opened,{kind:'load'}])
  assert.ok(dirty(pending.state))
  assert.deepEqual(pending.state.uncertain,write)
  const success=replay([...lost,{type:'loaded',shelf:{...shelf,projects:[first]}}])
  assert.deepEqual(success.commands,pending.commands)
  assert.equal(success.state.uncertain,null)
  assert.equal(dirty(success.state),false)
  const retried=replay([...lost,{type:'loaded',shelf},{type:'save'},
    {type:'receipt',command:write,receipt:{status:'completed',message:'Late'}}])
  assert.deepEqual(retried.commands,[...pending.commands,{...write,id:2}])
  assert.equal(retried.state.pending?.id,2)
  assert.equal(retried.state.confirmed,null)
})

test('Refusal keeps the current edit and focus, while navigating does not write',()=>{
  const denied:Message={type:'receipt',command:write,receipt:{status:'not_effected',message:'Competing edit'}}
  const blocked=replay([...start,denied])
  assert.deepEqual(blocked.commands,opened)
  assert.equal(blocked.state.notice?.text,'Competing edit')
  assert.equal(blocked.state.confirmed,null)
  const target=pin(examples[0])
  const route:Message[]=[...start,denied,{type:'add',pins:[target]},{type:'navigate',origin:'launch',msg:{type:'open',pin:target}},
    {type:'navigate',msg:{type:'back'}}]
  const result=replay(route)
  assert.deepEqual(result.commands,[...opened,focus,{...focus,scrollY:0},{kind:'focus',place:'launch',scrollY:0}])
  assert.deepEqual(result.state.project?.view,{...first.view,focus:'launch'})
  assert.deepEqual(result,replay(route))
})

test('Closing Files cancels an unfinished read. Late file contents cannot reach another project',()=>{
  const file=new File(['[]'],'sample.json')
  const copy=createProject('other','Other')
  const result=replay([{type:'loaded',shelf},{type:'resume',project:first},{type:'dialog',dialog:'files'},
    {type:'file',file},{type:'close'},{type:'shelf'},{type:'resume',project:copy},
    {type:'read',id:1,text:'[]'}])
  assert.deepEqual(result.commands.map(x=>x.kind),['load','focus','focus','modal','read','focus','load','focus','focus'])
  assert.equal(result.state.project,copy)
  assert.equal(result.state.pending,null)
})

test('A changed or missing revision is excluded from the model export',()=>{
  const edited=replay([{type:'loaded',shelf},{type:'resume',project:first},{type:'add',pins:[pin(examples[0])]}])
  for(const catalog of [[],[{...examples[0],owner:'New owner'}]]){
    const seen=transition(edited.state,{type:'loaded',shelf:{...shelf,catalog}})
    const next=transition(seen,{type:'export',models:true})
    assert.deepEqual(next.commands,[])
    assert.ok(next.notice?.error)
  }
})

import assert from 'node:assert/strict'
import {test} from 'node:test'
import {randomUUID} from 'node:crypto'
import {subjects,walk} from '../tests/sidecar-study.mjs'
import {exchange} from '../code/executive/sidecar/server.mjs'
import {examples,reference} from './cases.mjs'

test('an offer alone leaves the recipient in place, a local Follow moves once',async()=>{
  const [subject]=await subjects()
  const {steps}=await walk(subject,'follow')
  const follow=steps.findIndex(s=>s.message.type==='follow')
  assert.ok(follow>0)
  assert.equal(steps[follow-1].state.active.phase,'ready')
  assert.ok(steps.slice(0,follow).every(s=>s.state.active?.phase!=='viewing'))
  assert.equal(steps.filter(s=>s.state.active?.phase==='viewing').length,1)
  assert.equal(steps.at(-1).state.active,undefined)
})

test('the in-memory MCP exchange drops the previous authority on reconnect',async()=>{
  const [{point}]=await subjects()
  const api=exchange(),project='1'.repeat(64)
  const connect=()=>'Bearer '+api.pair({key:api.open(),project}).token
  const first=connect(),id=randomUUID()
  api.receive(first,{type:'share',seq:1,id,point})
  const citation=api.cite({id,index:0})
  api.receive(first,{type:'disconnect'})
  const next=connect()
  assert.throws(()=>api.receive(first,{type:'poll'}))
  assert.throws(()=>api.selection())
  assert.throws(()=>api.show(citation))
  assert.deepEqual(api.receive(next,{type:'poll'}),{})
})

test('saved history, plan and local cursor must match, peer camera stays private',()=>{
  const [input]=examples()
  const {reopened}=reference.platform(input)
  input.session.recipient.camera=[999,222]
  assert.deepEqual(reference.platform(input).reopened,reopened)
  assert.equal(reopened.sharing,false)
  assert.deepEqual(reopened.authority,[])
  for(const key of ['trace','plan','visit']){
    const bad=structuredClone(input)
    bad.saved[key]={}
    assert.throws(()=>reference.platform(bad),/differs/)
  }
})

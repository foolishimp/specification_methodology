import test from 'node:test'
import assert from 'node:assert/strict'
import {inputs,openProject,resolve,roles,compareEvidence} from './project.mjs'
import {makeOwner,lines} from './reader.mjs'

const source=inputs()
const original=structuredClone(source)
const selection=JSON.parse(source.shared).views[0].selection
const setup=(files=source,reader='first')=>{
  const owner=makeOwner(files)
  owner.grant(reader,true)
  const client=owner.connect(reader)
  const address=client.move(client.initial,'inspect')
  return {client,address,owner}
}

test('One portable selection, two distinct incoming links, exact Back and guest overview',async()=>{
  const p=openProject(source),origins=[]
  const retained=JSON.parse(source.visits)
  for(const role of roles){
    const {client,address}=setup(source,role)
    const initial=p.start(role),old=p.back(initial)
    const answer=await client.read(address)
    assert.deepEqual(answer.value.producers,[])
    assert.equal(answer.value.event,'P.in')
    assert.equal(answer.value.eventTime,1311)
    assert.equal(answer.value.position,1352)
    assert.deepEqual(client.share(),JSON.parse(source.shared))
    assert.deepEqual(answer.place,(await client.read(client.initial)).place)
    const arrived=client.move(address,'back')
    const previous=client.move(arrived,'back')
    const next=await client.read(previous)
    const before=retained.trail[role==='first'?5:7]
    if(role!=='guest'){
      assert.deepEqual(old.view,before)
      assert.equal(next.place.focus,before.focus)
      assert.deepEqual(next.place.selection,before.selection)
      assert.deepEqual([next.place.layer,next.place.x,next.place.y,next.place.zoom],['map',0,0,1])
      assert.deepEqual([answer.place.layer,answer.place.x,answer.place.y,answer.place.zoom],['list',0,0,1.5])
    }
    assert.equal(next.place.focus,old.view.focus)
    assert.equal(next.place.depth,old.trail.length)
    assert.deepEqual(next.place.selection,old.view.selection)
    assert.equal(answer.place.incoming,old.view.focus)
    origins.push(old.view.selection?.item??null)
    assert.deepEqual(client.move(previous,'revisit'),client.initial)
    assert.equal(client.move(previous,'back'),null)
  }
  assert.deepEqual(origins,['wrong','binding',null])
  assert.deepEqual(source,original)
})

test('No invented occurrence from a portable view, alternative source or changed revision',async()=>{
  assert.equal(resolve({shared:source.shared},selection).status,'unresolved')
  assert.equal(resolve(source,{...selection,item:'wrong'}).status,'unresolved')
  const cases=[]
  for(const field of ['relation','receipt','readings','models','cases','shared']){
    cases.push([{...source,[field]:null},'unresolved'])
    if(['readings','cases'].includes(field)){
      const rows=JSON.parse(source[field])
      rows.push({unrelated:true})
      assert.equal(resolve({...source,[field]:JSON.stringify(rows)},selection).status,'supported')
      const duplicate=structuredClone(rows[0])
      if(field==='cases')duplicate.expected=['R@3']
      else duplicate.rows.push({event:'P.in',kind:'producer',producer:'R@3'})
      cases.push([{...source,[field]:JSON.stringify([...rows,duplicate])},'conflict'])
      rows[0].changed=true
      cases.push([{...source,[field]:JSON.stringify(rows)},'conflict'])
    }else cases.push([{...source,[field]:source[field]+' '},'conflict'])
  }
  for(const [field,key,value] of [['relation','publisher','other'],['receipt','owner','other'],
      ['relation','event','start'],['receipt','reading','observed'],['receipt','revision','corrected-v2']]){
    const altered={...JSON.parse(source[field]),[key]:value}
    cases.push([{...source,[field]:JSON.stringify(altered,null,2)+'\n'},'conflict'])
  }
  const altered=JSON.parse(source.receipt)
  altered.question.trial='run-51/hard@2'
  cases.push([{...source,receipt:JSON.stringify(altered,null,2)+'\n'},'conflict'])
  for(const [changed,reason] of cases){
    const {address,client}=setup(changed)
    const answer=await client.read(address)
    assert.equal(answer.status,reason)
    assert.equal('value'in answer,false)
    assert.doesNotMatch(lines(answer).join(' '),/run-51|P\.in|R@3|1352/)
    assert.deepEqual(client.move(address,'back'),client.initial)
  }
})

test('The relationship check still rejects substitutions after the byte guard',()=>{
  assert.equal(compareEvidence(source,selection).status,'supported')
  for(const [field,modify] of [['relation',v=>v.publisher='other'],
    ['receipt',v=>v.question.trial='run-51/hard@2'],['relation',v=>v.event='start'],
    ['receipt',v=>v.reading='measurement'],['receipt',v=>v.confirmed.complete=false],
    ['receipt',v=>v.rows[0].producers=['R@3']],['receipt',v=>v.rows.push(v.rows[0])],
    ['relation',v=>v.question.known++],['relation',v=>v.owner='desk']]){
    const data=JSON.parse(source[field])
    modify(data)
    const replacement={...source,[field]:JSON.stringify(data)}
    assert.equal(resolve(replacement,selection).status,'conflict')
    assert.equal(compareEvidence(replacement,selection).status,'unresolved')
  }
  for(const change of [
    (link,proof)=>link.reading=proof.reading='observed',
    (link,proof)=>proof.revision='g7-replay.2',
    (link,proof)=>link.question.known=proof.question.known=1353]){
    const link=JSON.parse(source.relation),proof=JSON.parse(source.receipt)
    change(link,proof)
    assert.equal(compareEvidence({...source,relation:JSON.stringify(link),receipt:JSON.stringify(proof)},
      selection).status,'unresolved')
  }
})

test('Missing origin retains the exact private address and stays distinct from a guest overview',async()=>{
  const models=JSON.parse(source.models).filter(m=>m.id!=='mv.inspection')
  const owner=makeOwner(source,{...source,models:JSON.stringify(models)})
  for(const [name,item] of [['second','binding'],['first','wrong'],['guest',null]]){
    const c=owner.connect(name)
    const result=await c.read(c.move(c.initial,'back'))
    assert.equal(result.place.selection?.item??null,item)
    if(name==='second'){
      assert.equal(result.status,'unresolved-origin')
      assert.equal(result.place.depth,7)
      assert.match(lines(result).join(' '),/unavailable · binding.*mv.inspection.*mv.return.2.*import/)
    }else{
      assert.equal(result.status,'local')
      if(name==='guest')assert.match(lines(result)[0],/overview/)
    }
  }
})

test('Revocation while pending, ABA regrant, a newer visit and cancellation all discard the reply',async()=>{
  for(const action of ['revoke','replace','visit','cancel']){
    const {client,address,owner}=setup()
    const second=owner.connect('second')
    owner.grant('second',true)
    const gate=Promise.withResolvers()
    const pending=client.read(address,()=>gate.promise)
    if(action==='visit')client.move(address,'back')
    if(action==='cancel')client.cancel()
    if(action==='replace'||action==='revoke')owner.grant('first',false)
    if(action==='replace')owner.grant('first',true)
    gate.resolve()
    assert.deepEqual(await pending,{status:'obsolete'})
    assert.equal((await second.read(second.move(second.initial,'inspect'))).status,'supported')
    assert.equal((await second.read(address)).status,'invalid')
    assert.equal((await client.read(address)).status,action==='revoke'?'withheld':'supported')
  }
})

test('Restoration takes no rights, unrelated portable fields or hidden evidence from disk',async()=>{
  const {address}=setup()
  const owner=makeOwner(source)
  const client=owner.connect('first')
  const denied=await client.read({...address,granted:true,role:'controller',record:'R@3'})
  assert.equal(denied.status,'withheld')
  assert.doesNotMatch(JSON.stringify(denied),/R@3|controller|G7|P\.in|run-51|1352/)
  assert.equal((await client.read({...address,identity:'stale'})).status,'invalid')
  assert.throws(()=>owner.connect('first/other'))
  assert.throws(()=>openProject({...source,visits:source.visits+' '}))
  assert.deepEqual(inputs(),original)
})

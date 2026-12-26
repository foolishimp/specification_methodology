import test from 'node:test'
import assert from 'node:assert/strict'
import {Worker} from 'node:worker_threads'
import {createStudy} from './model.mjs'
import {createProcessHost} from '../../code/simulation/continuous/platform/host.mjs'
import {projectView,projectionToken,acceptProjection} from './projection.mjs'
test('separate process reads match local answers and late replies cannot move a detached visit',async()=>{
 const s=createStudy();s.act({type:'detach',pane:'a'});const op=s.begin('a'),local=s.read(op.input)
 const host=await createProcessHost({history:op.input.history,grant:op.input.grant})
 try{
  const original=await host.owner.snapshot();await host.owner.fault(op.input.request.id,{delayMs:80,duplicate:true})
  let deliveries=0;const off=host.reader.onReply(()=>deliveries++)
  const pending=host.reader.read({format:op.input.format,question:op.input.question,request:op.input.request})
  s.seek('a',1328);const before=JSON.stringify(s.layout),remote=await pending;off()
  assert.deepEqual(remote,local);assert.equal(deliveries,2);assert.equal(s.receive('a',op,remote),false);assert.equal(JSON.stringify(s.layout),before)
  assert.deepEqual(await host.owner.snapshot(),original);assert.ok(s.invariant());assert.deepEqual(s.commandLog,[])
 }finally{await host.close()}
})
test('process grant replacement rejects delayed disclosure and allows a fresh local read',async()=>{
 const s=createStudy(),op=s.begin('a');const host=await createProcessHost({history:op.input.history,grant:op.input.grant})
 try{
  await host.owner.fault(op.input.request.id,{delayMs:100})
  const pending=host.reader.read({format:op.input.format,question:op.input.question,request:op.input.request});const rejection=assert.rejects(pending)
  await host.owner.grant({...op.input.grant,active:false});s.revoke();await rejection;assert.equal(s.scene(),null);s.reopen();assert.ok(s.scene());assert.ok(s.invariant())
 }finally{await host.close()}
})
test('isolated projection thread receives only an authorised answer and rejects late generation',async()=>{
 const s=createStudy();s.act({type:'detach',pane:'a'});const p=s.pane(),input=s.projectionInput('a'),token=projectionToken(p)
 assert.equal('history' in input,false);assert.equal('plan' in input,false);assert.equal(input.answer.facts.some(f=>f.kind==='calculated'),false)
 const worker=new Worker(new URL('./projection-thread.mjs',import.meta.url))
 try{
  const pending=new Promise((resolve,reject)=>{worker.once('message',resolve);worker.once('error',reject)})
  worker.postMessage({token,input,place:p.place,delay:80});s.seek('a',1352);const before=JSON.stringify(s.layout);const result=await pending
  assert.deepEqual(result.result,projectView(input,p.place));assert.equal(acceptProjection(s.pane(),result.token,result.result),false);assert.equal(JSON.stringify(s.layout),before)
 }finally{await worker.terminate()}
})
test('paused dual layout rejects a real late worker result before and after fresh regrant',async()=>{
 const s=createStudy();s.predict('fixture');s.act({type:'split',pane:'a',id:'b'});s.act({type:'detach',pane:'b'});s.setRole('b','record')
 const p=s.pane('b'),session=s.layout.session,token=projectionToken(p,'confirmed',session),worker=new Worker(new URL('./projection-thread.mjs',import.meta.url))
 try{
  const pending=new Promise((resolve,reject)=>{worker.once('message',resolve);worker.once('error',reject)})
  worker.postMessage({token,input:s.projectionInput('b'),place:p.place,delay:100});s.restore(s.save())
  assert.equal(s.access,false);assert.ok(s.layout.panes.every(p=>p.answer===null));const output=await pending
  assert.equal(acceptProjection(s.pane('b'),output.token,output.result,'confirmed',s.layout.session),false)
  s.reopen();assert.notEqual(s.layout.session,session);assert.equal(acceptProjection(s.pane('b'),output.token,output.result,'confirmed',s.layout.session),false)
  assert.ok(s.invariant())
 }finally{await worker.terminate()}
})

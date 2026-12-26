import test from 'node:test'
import assert from 'node:assert/strict'
import {read} from '../code/simulation/continuous/platform/index.ts'

function sample(role='reader',time=12){
 const history={subject:'sample@1/item',trial:'one',branch:'main',through:20,complete:true,
  protocol:{type:'observed/1'},roles:['record','reader'],clocks:{local:'minute'},
  inputs:[{id:'seed',at:0,source:'supplied@1'}],events:[
   {id:'private',kind:'work',subject:'sample@1/item',branch:'main',order:1,at:5,effective:5,actor:'Worker',source:'source@1',clock:'local',causes:['seed'],visible:[]},
   {id:'receipt',kind:'receipt',subject:'sample@1/item',branch:'main',order:2,at:7,effective:5,actor:'Reader',source:'source@1',clock:'local',causes:['private'],visible:['reader'],known:{reader:12}}]}
 const question={subject:history.subject,trial:history.trial,branch:history.branch,role,position:time,known:time,effective:time}
 return {format:'multiverse.g7-flow/3',history,question,request:{id:'request-1',caller:'local',grant:'grant-1'},grant:{id:'grant-1',caller:'local',active:true,subject:history.subject,trial:history.trial,branch:history.branch,role}}
}
test('knowledge time, privacy and no input mutation',()=>{
 const input=sample();const before=JSON.stringify(input)
 assert.deepEqual(read(sample('reader',11)).reply.answer.facts,[])
 const a=read(input).reply.answer
 assert.deepEqual(a.facts,[{id:'receipt',kind:'receipt',at:7,effective:5,actor:'Reader',source:'source@1',clock:'local',known:12,causes:[]}])
 assert.equal(JSON.stringify(input),before)
 assert.equal(read(sample('record')).reply.answer.facts.length,2)
})
test('refuse bad authority and broken causal prefixes',()=>{
 for(const mutate of [x=>x.grant.active=false,x=>x.request.grant='old',x=>x.question.trial='other',x=>x.question.known=21,x=>x.history.events[1].causes=['missing'],x=>x.history.events[1].order=1,x=>x.history.events[1].id='private']){
  const x=sample();mutate(x);assert.throws(()=>read(x))
 }
})

const pause=(ms:number)=>new Promise(resolve=>setTimeout(resolve,ms))
test('reader fails closed before applying any field; quiet lease expiry and recovery',async()=>{
 const {createReader}=await import('../code/simulation/continuous/platform/reader.ts')
 const x=sample(), r=createReader({leaseMs:20});r.setGrant(x.grant)
 r.begin(x.question,x.request,0);assert.equal(r.accept(read(x),1),true)
 assert.equal(r.view(1).freshness,'pinned')
 const live={...x.question,position:'latest'};const req={...x.request,id:'latest-1'}
 r.begin(live,req,2);assert.equal(r.accept(read({...x,question:live,request:req}),3),true)
 assert.equal(r.view(4).freshness,'confirmed');assert.equal(r.view(24).freshness,'unknown')
 const last=r.view(24).answer
 r.begin(live,{...req,id:'failed'},25);r.fail({...req,id:'failed'})
 assert.equal(r.view(26).freshness,'unknown');assert.deepEqual(r.view(26).answer,last)
 assert.equal(r.accept(read({...x,question:live,request:req}),27),false)
 const request={...req,id:'recover'};r.begin(live,request,28)
 assert.equal(r.accept(read({...x,question:live,request}),29),true)
 const duplicate=r.view(30);assert.equal(r.accept(read({...x,question:live,request}),31),false)
 assert.deepEqual(r.view(31),duplicate)
 r.setGrant({...x.grant,id:'renewed'});assert.equal(r.view(32).answer,null)
 assert.equal(r.accept(read({...x,question:live,request}),33),false)
 const restored=createReader({saved:r.save(),leaseMs:20})
 assert.equal(restored.view(34).paused,true);assert.equal(restored.view(34).answer,null)
 assert.throws(()=>restored.begin(live,{...request,id:'restart'},35))
})
test('reader rejects crossed time/trial/branch/grant and malformed payloads atomically',async()=>{
 const {createReader}=await import('../code/simulation/continuous/platform/reader.ts')
 const x=sample();const r=createReader();r.setGrant(x.grant);r.begin(x.question,x.request,0)
 for(const mutate of [
  v=>v.reply.request.id='old',v=>v.reply.request.grant='old',
  v=>v.reply.answer.question.trial='other',v=>v.reply.answer.question.branch='other',
  v=>v.reply.answer.question.known=20,v=>v.reply.answer.confirmed.through=20,
  v=>v.reply.answer.facts[0].at=19,v=>v.reply.answer.facts[0].known=19,
  v=>v.reply.answer.facts[0].globalCount=100,v=>v.reply.answer.facts[0].causes=['private'],
  v=>v.reply.answer.channelMetadata={private:'secret'}]){
  const v=read(x);mutate(v);assert.equal(r.accept(v,1),false);assert.equal(r.view(1).answer,null)
 }
 assert.equal(r.accept(read(x),2),true)
})
for(const isolated of [false,true])test(`actual ${isolated?'process':'local'} reads under delay, failure, loss and authority changes`,async()=>{
 const {createReader}=await import('../code/simulation/continuous/platform/reader.ts')
 const {createLocalHost,createProcessHost}=await import('../code/simulation/continuous/platform/host.mjs')
 const x=sample(); const host=isolated?await createProcessHost({history:x.history,grant:x.grant}):createLocalHost({history:x.history,grant:x.grant})
 try{
  const r=createReader({leaseMs:15});r.setGrant(x.grant)
  const ask=async(id:string,fault={},question={...x.question,position:'latest'})=>{
   const request={...x.request,id};await host.owner.fault(id,fault);r.begin(question,request,performance.now())
   return {request,output:host.reader.read({format:x.format,question,request})}
  }
  const original=JSON.stringify(x.history)
  const first=await ask('first');const firstReply=await first.output
  assert.deepEqual(firstReply,read({...x,question:{...x.question,position:'latest'},request:first.request}))
  assert.equal(r.accept(firstReply,performance.now()),true)
  let notices=0;host.reader.onNotice(()=>{notices++;r.uncertain()})
  await host.owner.notice({drop:true});await pause(22)
  assert.equal(notices,0);assert.equal(r.view(performance.now()).freshness,'unknown')
  const before=r.view(performance.now()).answer
  console.log(JSON.stringify({host:isolated?'process':'local',phase:'notice-lost',view:r.view(performance.now())}))
  const failed=await ask('failed',{fail:true});await assert.rejects(failed.output);r.fail(failed.request)
  assert.deepEqual(r.view(performance.now()).answer,before)
  console.log(JSON.stringify({host:isolated?'process':'local',phase:'refresh-failed',view:r.view(performance.now())}))
  const delayed=await ask('delayed',{delayMs:60})
  const next=await ask('next',{}, {...x.question,position:11,known:11,effective:11})
  assert.equal(r.accept(await next.output,performance.now()),true)
  assert.equal(r.accept(await delayed.output,performance.now()),false)
  assert.deepEqual(r.view(performance.now()).answer.facts,[])
  const deliveredAfterRevoke:any[]=[]
  const stopCapture=host.reader.onReply(value=>deliveredAfterRevoke.push(value))
  const crossed=await ask('crossed',{delayMs:60})
  const renewed={...x.grant,id:'grant-2'};r.setGrant(renewed);await host.owner.grant(renewed)
  await assert.rejects(crossed.output);assert.equal(r.view(performance.now()).answer,null)
  assert.deepEqual(deliveredAfterRevoke,[]);stopCapture()
  console.log(JSON.stringify({host:isolated?'process':'local',phase:'grant-replaced',delivered:deliveredAfterRevoke,view:r.view(performance.now())}))
  const revoke=await host.reader.read({format:x.format,question:x.question,request:x.request}).then(()=>false,()=>true)
  assert.equal(revoke,true)
  await host.owner.grant(x.grant);r.setGrant(x.grant)
  let delivered=0,applied=0
  const off=host.reader.onReply(reply=>{if(reply.reply.request.id==='recovered'){delivered++;if(r.accept(reply,performance.now()))applied++}})
  const recovered=await ask('recovered',{duplicate:true})
  const output=await recovered.output;assert.equal(delivered,2);assert.equal(applied,1);off()
  console.log(JSON.stringify({host:isolated?'process':'local',phase:'recovered',delivered,applied,view:r.view(performance.now())}))
  assert.equal(r.accept(output,performance.now()),false)
  assert.deepEqual(await host.owner.snapshot(),x.history);assert.equal(JSON.stringify(x.history),original)
  await assert.rejects(host.reader.read({type:'run'}))
 }finally{await host.close()}
})

test('static catalogues, missing exact revision, future effective coordinate and partial history',()=>{
 const x=sample();const q={...x.question,trial:null,branch:null,position:null,known:null,effective:null,role:'record',subject:'independent@9/item'}
 const publications=[{id:'independent@9',owner:'Publisher',unit:'unit',definitions:['item'],links:[]}]
 const input={format:x.format,history:{subject:q.subject,trial:null,branch:null,roles:['record'],publications},question:q,request:x.request,grant:{...x.grant,...q,id:x.grant.id}}
 delete input.grant.position;delete input.grant.known;delete input.grant.effective
 assert.deepEqual(read(input).reply.answer,{question:q,confirmed:null,publications})
 for(const [subject,owner] of [['independent@9/absent','Publisher'],['independent@8/item','project']]){
  const missing=structuredClone(input);missing.history.subject=subject;missing.question.subject=subject;missing.grant.subject=subject
  assert.deepEqual(read(missing).reply.answer.gap,{subject,owner})
 }
 const future=sample();future.question.effective=200
 assert.equal(read(future).reply.answer.facts.length,1)
 const partial=sample();partial.history.complete=false
 assert.equal(read(partial).reply.answer.confirmed.complete,false)
})
test('latest cannot regress after failure or pinning, and owner data is cloned',async()=>{
 const {createReader}=await import('../code/simulation/continuous/platform/reader.ts')
 const x=sample(),r=createReader();r.setGrant(x.grant)
 const q={...x.question,position:'latest'}
 r.begin(q,x.request,0);const answer=read({...x,question:q});assert.equal(r.accept(answer,1),true)
 answer.reply.answer.facts[0].source='tampered';assert.equal(r.view(2).answer.facts[0].source,'source@1')
 const older=sample();older.history.through=13
 const req={...x.request,id:'older'};r.begin(q,req,3);r.fail(req)
 const req2={...req,id:'retry'};r.begin(q,req2,4)
 assert.equal(r.accept(read({...older,question:q,request:req2}),5),false)
 const pin={...x.question,position:11,known:11,effective:11};const req3={...req,id:'pin'}
 r.begin(pin,req3,6);assert.equal(r.accept(read({...x,question:pin,request:req3}),7),true)
 const req4={...req,id:'after-pin'};r.begin(q,req4,8)
 assert.equal(r.accept(read({...older,question:q,request:req4}),9),false)
})
for(const isolated of [false,true])test(`${isolated?'process':'local'} crosses trial and branch while a reply is delayed`,async()=>{
 const {createReader}=await import('../code/simulation/continuous/platform/reader.ts')
 const {createLocalHost,createProcessHost}=await import('../code/simulation/continuous/platform/host.mjs')
 for(const field of ['trial','branch']){
  const x=sample(),host=isolated?await createProcessHost({history:x.history,grant:x.grant}):createLocalHost({history:x.history,grant:x.grant})
  try{
   const r=createReader();r.setGrant(x.grant);r.begin(x.question,x.request,performance.now())
   await host.owner.fault(x.request.id,{delayMs:60})
   const delayed=host.reader.read({format:x.format,question:x.question,request:x.request})
   const changed=structuredClone(x);changed.history[field]='different';changed.question[field]='different';changed.grant[field]='different'
   if(field==='branch')changed.history.events.forEach(e=>e.branch='different')
   changed.grant.id='new-grant';changed.request.grant='new-grant';changed.request.id='new-request'
   r.setGrant(changed.grant);await host.owner.history(changed.history);await host.owner.grant(changed.grant)
   r.begin(changed.question,changed.request,performance.now())
   const output=await host.reader.read({format:x.format,question:changed.question,request:changed.request})
   assert.equal(r.accept(output,performance.now()),true)
   await assert.rejects(delayed)
   assert.equal(r.view(performance.now()).answer.question[field],'different')
   console.log(JSON.stringify({host:isolated?'process':'local',phase:'crossed-'+field,view:r.view(performance.now())}))
  }finally{await host.close()}
 }
})

test('observed imports reject undeclared protocol downgrade fields',()=>{
 const x=sample();x.history.protocol.channels={private:'metadata'}
 assert.throws(()=>read(x))
})
test('reader refuses nested payload fields that are not public data types',async()=>{
 const {createReader}=await import('../code/simulation/continuous/platform/reader.ts')
 const x=sample(),r=createReader();r.setGrant(x.grant);r.begin(x.question,x.request,0)
 for(const field of ['role','roles','rule','state']){
  const output=read(x);output.reply.answer.facts[0][field]={privateLabel:'never display'}
  assert.equal(r.accept(output,1),false)
 }
})

test('record questions may filter a cause by effective time without fabricating its fact',async()=>{
 const {createReader}=await import('../code/simulation/continuous/platform/reader.ts')
 const x=sample('record');x.history.events[0].effective=20
 const output=read(x);assert.deepEqual(output.reply.answer.facts.map(f=>f.id),['receipt'])
 assert.deepEqual(output.reply.answer.facts[0].causes,['private'])
 const r=createReader();r.setGrant(x.grant);r.begin(x.question,x.request,0)
 assert.equal(r.accept(output,1),true)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {pipeline,consume,publication,explain,denyDomainEffect,GuardError} from './consumer.mjs'
import {input,run,query,format,models,simulation,platform,analysis,clone} from '../one-world/runtime.mjs'
import {diagnose as substitute} from '../one-world/substitute.mjs'
import {transfers} from '../one-world/fixtures.mjs'
const real={compile:models.compile,simulate:simulation.simulate,read:platform.read,diagnose:analysis.diagnose}
const emit=x=>console.log(JSON.stringify(x))

test('F1/F2: real adapter substitutions, same pipeline, exact rejection and immutable caller input',()=>{
 const source=input(),before=JSON.stringify(source)
 const baseline=pipeline(source,real,{at:1320})
 assert.deepEqual(pipeline(source,real,{at:1320}).value,baseline.value)
 const cases=[
  ['compile','compile:cost',function doubleCount(x){const r=models.compile(x);r.plan.costMinutes+=x.inputs.compute;return r}],
  ['simulate','simulate:causality',function lostCause(x){const r=simulation.simulate(x);r.history.events.find(e=>e.id==='R.in').causes=[];return r}],
  ['read','read:future-fact',function futureReply(x){const r=platform.read(x);r.reply.answer.facts.push(clone(x.history.events.find(e=>e.id==='R.in')));return r}],
  ['read','read:owner-provenance',function forgedSource(x){const r=platform.read(x);r.reply.answer.facts[0].source='invented@1/source';return r}],
  ['diagnose','diagnose:identity',function changedIdentity(x){const r=analysis.diagnose(x);r.diagnosis.question.trial='different-trial';return r}],
  ['diagnose','diagnose:unpermitted-id',function inventedReceipt(x){const r=analysis.diagnose(x);r.diagnosis.evidence.push('R.in');return r}],
  ['diagnose','diagnose:input-mutated',function mutateOwnedInput(x){x.answer.facts.push({id:'reader-created'});return {format,diagnosis:{}}}],
  ['diagnose','effect:domain-event-forbidden',function appendAttempt(x){assert.ok(x.answer);denyDomainEffect({id:'reader-created'});return analysis.diagnose(x)}],
 ]
 for(const [stage,code,adapter] of cases){
  const bindings={...real,[stage]:adapter};assert.equal(Object.keys(real).filter(k=>bindings[k]!==real[k]).length,1)
  let failure
  try{pipeline(source,bindings,{at:1320})}catch(e){failure=e}
  assert.ok(failure instanceof GuardError);assert.equal(failure.code,code)
  assert.equal(failure.audit.at(-1).adapter,adapter.name)
  assert.equal(JSON.stringify(source),before)
  assert.ok(failure.audit.filter(a=>a.stage!==stage).every(a=>a.inputUnchanged&&a.outputDigest))
  if(stage==='diagnose'){
   assert.equal(failure.audit.at(-1).inputDigest,failure.authorisedInputDigest)
   assert.equal(failure.authorisedInputDigest,baseline.audit.find(a=>a.stage==='diagnose').inputDigest)
   assert.equal(failure.ownerUnchanged,true)
  }
  emit({finding:'F1/F2',stage,code,detail:failure.detail,audit:failure.audit,ownerUnchanged:failure.ownerUnchanged,callerUnchanged:true})
  assert.deepEqual(pipeline(source,real,{at:1320}).value,baseline.value)
 }
 assert.ok(baseline.audit.every(a=>a.inputUnchanged));emit({baseline:baseline.audit,repeatable:true})
})

test('F3: independent analysis implementation replaces one adapter for same full and partial calls',()=>{
 let calls=0
 for(const row of [0,1,4,5])for(const rule of ['hard','wait'])for(const at of [1311,1320,1328,1352]){
  const source=input(row,rule)
  assert.deepEqual(pipeline(source,{...real,diagnose:substitute},{at}).value,pipeline(source,real,{at}).value);calls++
 }
 const h=simulation.restorePrefix(run().history,1328),q=query(h,'record',1328)
 assert.deepEqual(consume(h,q,real).value,consume(h,q,{...real,diagnose:substitute}).value);calls++
 emit({finding:'F3',independentReplacement:'forward support table diagnosis',unchangedConsumerCalls:calls,partialConfirmation:false})
})

test('F4: actual static and observed transfers, same public reader and diagnosis, renamed case',async()=>{
 const rows=await transfers(),out=[]
 for(const row of rows){
  const before=JSON.stringify(row.history),r=row.history.publications
   ?publication({format,publications:row.history.publications,application:null,inputs:null},row.history.subject,real)
   :consume(row.history,query(row.history,row.role,row.at),real)
  assert.equal(JSON.stringify(row.history),before)
  assert.equal(r.value.diagnosis.state,'unresolved')
  assert.deepEqual(r.value.diagnosis.evidence,[]);assert.deepEqual(r.value.diagnosis.mechanism,[])
  assert.equal(r.value.diagnosis.durations,null)
  assert.ok(!(r.value.answer.facts??[]).some(f=>['P.in','R.in','seal','consume'].includes(f.id)))
  out.push({name:row.name,question:r.value.answer.question,confirmation:r.value.answer.confirmed,facts:r.value.answer.facts?.map(f=>({id:f.id,kind:f.kind,at:f.at,known:f.known,source:f.source})),diagnosis:r.value.diagnosis,stages:r.audit.map(a=>({stage:a.stage,adapter:a.adapter,input:a.inputDigest})),protocol:row.history.protocol?.type??'static'})
 }
 const oil=n=>out.find(r=>r.name===n)
 assert.equal(oil('oil-18:00-Reviewer').facts.length,0)
 assert.equal(oil('oil-18:00-Operator').facts.find(f=>f.kind==='transfer').at,1075)
 assert.equal(oil('oil-18:07-Reviewer').facts.find(f=>f.kind==='transfer').known,1087)
 assert.deepEqual(oil('oil-18:15-Reviewer').facts.map(f=>[f.id,f.at]),[['finish',1075],['entry',1087],['accepted',1095]])
 for(const n of ['builder-queue-0','builder-queue-1']){
  const r=out.find(r=>r.name===n);assert.deepEqual(r.facts.map(f=>f.kind),['checked','requested',n.endsWith('0')?'withheld':'accepted']);assert.equal(r.protocol,'observed/1');assert.equal(r.facts.length,3);assert.deepEqual(r.facts.map(f=>f.at),[1,2,3]);assert.equal(r.diagnosis.durations,null)
 }
 const selected=rows.find(r=>r.name==='builder-queue-0'),h=clone(selected.history)
 h.subject='independent-system@8/work';h.trial='renamed-observation';h.branch='renamed'
 for(const f of h.events){f.subject=h.subject;f.branch=h.branch;f.source='independent-source@8/'+f.id}
 const renamed=consume(h,query(h,'record',3),real)
 assert.deepEqual(renamed.value.answer.facts.map(f=>[f.kind,f.at]),out.find(r=>r.name===selected.name).facts.map(f=>[f.kind,f.at]))
 assert.equal(renamed.value.diagnosis.state,'unresolved');assert.equal(renamed.value.diagnosis.durations,null)
 emit({finding:'F4',transfers:out,renamed:renamed.value,limits:'Static compile is invoked and audited before the same read/diagnose consumer; observed histories validate/import, do not run inbox simulation. No invented decision or time conversion.'})
})

test('F5: explanation joins the exact input; moved receipt, withheld and missing evidence stay explicit',()=>{
 const h=run().history,q=query(h,'record',1360),base=platform.read(q).reply.answer
 const samples=[['complete',base],['withheld',platform.read(query(run(4).history,'record',1360)).reply.answer]]
 const moved=clone(base);moved.facts.find(f=>f.id==='R.in').at=1327;samples.push(['moved-receipt fault probe',moved])
 const missing=clone(base);missing.facts=missing.facts.filter(f=>f.id!=='calculated');samples.push(['missing-evidence fault probe',missing])
 for(const [label,answer] of samples){
  const before=JSON.stringify(answer),r=explain(answer,real.diagnose)
  assert.deepEqual(Object.keys(r.diagnosis).sort(),['confirmed','durations','evidence','mechanism','question','state'].sort())
  assert.equal(r.inputDigest,r.diagnosisInputDigest);assert.equal(r.inputDigest,r.reportInputDigest);assert.equal(JSON.stringify(answer),before)
  assert.equal(r.recordedDecision.recordedState,'blocked')
  if(label!=='complete'){assert.equal(r.diagnosis.durations,null);assert.ok(r.gap);assert.ok(r.reason)}
  if(label.startsWith('moved')){assert.equal(r.diagnosis.state,'blocked');assert.deepEqual(r.supportedPrefix,['start','calculated','recorded','desk']);assert.equal(r.reason,'conflicting-observations');assert.equal(r.owner,'Controller')}
  if(label==='withheld'){assert.equal(r.reason,'missing');assert.equal(r.owner,null)}
  emit({finding:'F5',label,record:r,limit:label.includes('probe')?'Altered answer robustness probe; not an owner-authorised replacement history':'Authorised answer'})
 }
})

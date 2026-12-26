import test from 'node:test'
import assert from 'node:assert/strict'
import {format,data,models,simulation,platform,analysis,clients,hosts,run,query,clone} from './runtime.mjs'
import {cases} from './fixtures.mjs'
import {record} from './evidence.mjs'
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const smallView=r=>r.view(performance.now())

test('real child process: lost final notice, failed refresh, duplicate recovery and confirmed withheld wait',async()=>{
 const traces=[]
 for(const row of [0,4]){
  const {history}=run(row,'wait'),prefix=simulation.restorePrefix(history,1320)
  const first=query(prefix,'controller',1320,{position:'latest'}),r=clients.createReader({leaseMs:25})
  const host=await hosts.createProcessHost({history:prefix,grant:first.grant})
  let notices=0;host.reader.onNotice(()=>{notices++;r.uncertain()})
  const snapshots=[]
  const capture=phase=>snapshots.push({phase,actualView:smallView(r)})
  try{
   r.setGrant(first.grant);r.begin(first.question,first.request,performance.now())
   assert.equal(r.accept(await host.reader.read({format,question:first.question,request:first.request}),performance.now()),true)
   capture('before-last-owner-update');assert.equal(snapshots.at(-1).actualView.freshness,'confirmed')
   await host.owner.history(history);await host.owner.notice({drop:true})
   capture('after-final-notice-lost-within-lease')
   await pause(35);capture('quiet-lease-expired-no-future-event')
   assert.equal(notices,0);assert.equal(snapshots.at(-1).actualView.freshness,'unknown')
   assert.equal(snapshots.at(-1).actualView.answer.confirmed.through,1320)
   const last=clone(snapshots.at(-1).actualView.answer)
   const latest=query(history,'controller',1352,{position:'latest'})
   await host.owner.fault(latest.request.id,{delayMs:50,fail:true})
   r.begin(latest.question,latest.request,performance.now())
   const pending=host.reader.read({format,question:latest.question,request:latest.request}).then(value=>({value}),error=>({error:error.message}))
   capture('refresh-pending');assert.equal(snapshots.at(-1).actualView.freshness,'unknown')
   assert.ok((await pending).error);r.fail(latest.request);capture('refresh-failed')
   assert.deepEqual(snapshots.at(-1).actualView.answer,last)
   const recovery=query(history,'controller',1352,{position:'latest'})
   await host.owner.fault(recovery.request.id,{duplicate:true})
   let delivered=0,applied=0
   const off=host.reader.onReply(output=>{delivered++;if(r.accept(output,performance.now()))applied++})
   r.begin(recovery.question,recovery.request,performance.now());capture('recovery-pending-no-command')
   await host.reader.read({format,question:recovery.question,request:recovery.request});off()
   capture('recovered');assert.equal(delivered,2);assert.equal(applied,1)
   const view=snapshots.at(-1).actualView;assert.equal(view.freshness,'confirmed');assert.equal(view.answer.confirmed.through,1360)
   const diagnosis=analysis.diagnose({format,answer:view.answer}).diagnosis
   assert.equal(diagnosis.state,row===4?'waiting':'ready')
   assert.deepEqual(await host.owner.snapshot(),history)
   await assert.rejects(host.reader.read({type:'run'}));assert.deepEqual(await host.owner.snapshot(),history)
   traces.push({case:row===4?'withheld':'delivered',notices,delivered,applied,diagnosis,snapshots,commandsUnchanged:true})
  }finally{await host.close()}
 }
 record('process-interruptions',traces)
})

test('real child processes reject crossed times, trials, branches and changed grants before disclosure',async()=>{
 const traces=[]
 for(const crossing of ['time','trial','branch','grant']){
  const {history}=run(0,'wait'),old=query(history,'controller',1352),r=clients.createReader()
  const host=await hosts.createProcessHost({history,grant:old.grant}),snapshots=[],delivered=[]
  host.reader.onReply(output=>delivered.push(clone(output)))
  const capture=phase=>snapshots.push({phase,actualView:smallView(r)})
  try{
   r.setGrant(old.grant)
   const initial=query(history,'controller',1320);r.begin(initial.question,initial.request,performance.now())
   assert.equal(r.accept(await host.reader.read({format,question:initial.question,request:initial.request}),performance.now()),true);capture('before')
   delivered.length=0
   await host.owner.fault(old.request.id,{delayMs:100})
   r.begin(old.question,old.request,performance.now())
   const pending=host.reader.read({format,question:old.question,request:old.request}).then(value=>({value}),error=>({error:error.message}))
   capture('old-request-pending')
   let nextHistory=clone(history),next
   if(crossing==='time')next=query(history,'controller',1320)
   else{
    if(crossing==='trial')nextHistory.trial+='-other'
    if(crossing==='branch'){nextHistory.branch='other';nextHistory.events.forEach(e=>e.branch='other')}
    next=query(nextHistory,'controller',1320);next.grant.id+='-renewed';next.request.grant=next.grant.id
    r.setGrant(next.grant);capture('grant-cleared-before-reply')
    assert.equal(snapshots.at(-1).actualView.answer,null)
    await host.owner.history(nextHistory);await host.owner.grant(next.grant)
   }
   r.begin(next.question,next.request,performance.now());capture('new-request-pending')
   const fresh=await host.reader.read({format,question:next.question,request:next.request})
   assert.equal(r.accept(fresh,performance.now()),true);capture('new-answer')
   const late=await pending
   if(crossing==='time'){assert.ok(late.value);assert.equal(r.accept(late.value,performance.now()),false)}
   else{assert.ok(late.error);assert.equal(delivered.filter(x=>x.reply.request.id===old.request.id).length,0)}
   capture('old-request-settled');assert.deepEqual(snapshots.at(-1).actualView.answer,fresh.reply.answer)
   // Old reply bytes are refused even if the caller tries to replay them locally.
   assert.equal(r.accept(platform.read(old),performance.now()),false)
   const restored=clients.createReader({saved:r.save()});assert.equal(restored.view(0).answer,null);assert.equal(restored.view(0).paused,true)
   assert.deepEqual(await host.owner.snapshot(),nextHistory)
   traces.push({crossing,snapshots,deliveredRequestIds:delivered.map(x=>x.reply.request.id),lateResult:late.error??'refused by current pending request',restart:restored.view(0)})
  }finally{await host.close()}
 }
 record('process-crossings',traces)
})

test('zero, one and multiple real process readers preserve every case history',async()=>{
 const results=[]
 for(const {name,source} of cases()){
  const {plan}=models.compile(source),{history}=simulation.simulate({format,plan,commands:data.commands}),before=JSON.stringify(history)
  for(const count of [1,3]){
   const answers=await Promise.all(Array.from({length:count},async()=>{
    const q=query(history,'controller',1352),host=await hosts.createProcessHost({history,grant:q.grant})
    try{
     assert.deepEqual(Object.keys(host.reader).sort(),['onNotice','onReply','read'])
     const output=await host.reader.read({format,question:q.question,request:q.request})
     assert.deepEqual(output,platform.read(q));assert.deepEqual(await host.owner.snapshot(),history)
     return output.reply.answer
    }finally{await host.close()}
   }))
   for(const a of answers)assert.deepEqual(a,answers[0]);assert.equal(JSON.stringify(history),before)
   results.push({name,readers:count,question:answers[0].question,confirmed:answers[0].confirmed,events:history.events.length,costMinutes:history.costMinutes,queue:history.queue,unchanged:true})
  }
 }
 record('process-reader-counts',{zero:'Original serialized command/event history compared before and after each group',results})
})

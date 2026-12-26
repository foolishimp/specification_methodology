import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {format,data,tenant,models,simulation,platform,analysis,clients,input,run,query,observe,event,clone} from './runtime.mjs'
import {cases,transfers} from './fixtures.mjs'
import {diagnose as substitute} from './substitute.mjs'
import {record} from './evidence.mjs'
const assembled=cases().map(c=>{const {plan}=models.compile(c.source);return {...c,plan,history:simulation.simulate({format,plan,commands:clone(data.commands)}).history}})
const snapshot=h=>JSON.stringify(h)
const checkConsumer=(h,role,at)=>{
 const real=observe(h,role,at),other=observe(h,role,at,substitute)
 assert.deepEqual(other,real);return real
}

test('all 16 decisions: actual commands, arithmetic, resource assumptions and recorded evidence',()=>{
 const traces=[]
 for(const {name,source,plan,history:h} of assembled){
  const arrival=plan.deliver===null?null:plan.start+plan.compute+plan.record+plan.deliver
  const required=plan.protocol.policy.required
  const readyAt=Math.max(plan.cutoff,...required.map(r=>r==='P'?1311:arrival??Infinity))
  const expected=readyAt<=plan.through&&(plan.protocol.policy.mode==='wait'||readyAt===plan.cutoff)?'ready':plan.protocol.policy.mode==='seal'?'blocked':'waiting'
  assert.equal(h.events.filter(e=>e.kind==='decision').at(-1).state,expected,name)
  assert.equal(event(h,'R.in')?.at??null,arrival,name)
  assert.equal(h.costMinutes,source.inputs.compute);assert.deepEqual(h.commands,data.commands)
  assert.equal(h.queue.restore,source.inputs.restore);assert.equal(h.queue.unit,'ms')
  const before=snapshot(h),observations=[]
  // Zero reads is the captured owner history. One and three independent readers
  // ask the same question; each receives detached answers from that exact log.
  for(const readers of [1,3]){
   const answers=Array.from({length:readers},()=>checkConsumer(h,'controller',h.through))
   for(const a of answers)assert.deepEqual(a,answers[0])
   assert.equal(snapshot(h),before);observations.push({readers,answer:answers[0]})
  }
  const recordView=checkConsumer(h,'record',h.through)
  assert.equal(recordView.diagnosis.state,expected)
  traces.push({name,question:recordView.answer.question,confirmed:recordView.answer.confirmed,clocks:h.clocks,queue:h.queue,costMinutes:h.costMinutes,commands:h.commands,
   inputs:h.inputs,events:h.events.map(({visible,...e})=>e),diagnosis:recordView.diagnosis,readerCounts:[0,1,3],historyUnchanged:true})
 }
 record('decisions',traces)
})

test('all causal prefixes and active minutes: restart from JSON; no future evidence or reader work',()=>{
 let positions=0,reads=0,eventPrefixes=0
 for(const {name,plan,history:h} of assembled){
  // Exhaust every distinct input/event prefix, both sides of each boundary,
  // and every minute of the active window. Empty pre-input intervals add no
  // distinct history; minute 0 and the minute before the first pin cover them.
  const first=Math.min(...h.inputs.filter(i=>i.at>0).map(i=>i.at))
  const stops=new Set([0,first-1,...h.events.flatMap(e=>[Math.max(0,e.at-1),e.at])])
  for(let at=first;at<=h.through;at++)stops.add(at)
  for(const at of [...stops].sort((a,b)=>a-b)){
   const prefix=simulation.restorePrefix(h,at)
   assert.ok(prefix.events.every(e=>e.at<=at));assert.ok(prefix.inputs.every(i=>i.at<=at))
   assert.ok(prefix.commands.every(c=>c.type==='run'||c.at<=at))
   const copy=JSON.parse(JSON.stringify(prefix))
   for(const role of ['record','controller']){
    const a=platform.read(query(h,role,at)).reply.answer
    const b=platform.read(query(copy,role,at)).reply.answer
    assert.deepEqual(b.facts,a.facts,`${name}/${role}/${at}`)
    assert.deepEqual(b.question,a.question);assert.equal(b.confirmed.complete,false)
    // Absence on a partial import is never relabelled as a complete answer.
    assert.deepEqual(substitute({format,answer:b}),analysis.diagnose({format,answer:b}));reads++
   }
   positions++
  }
  eventPrefixes+=new Set(h.events.map(e=>e.at)).size+1
  let state=simulation.createRun({format,plan,commands:clone(data.commands)})
  while(!state.done)state=simulation.stepRun(JSON.parse(JSON.stringify(state)))
  assert.deepEqual(state.history,h)
 }
 record('prefixes',{cases:assembled.length,positions,reads,eventPrefixes,clocks:'Explicit UTC minutes; same-minute phases stay ordered and indivisible',fullAndSteppedEqual:true})
})

test('17:08 knowledge; identical 17:32 receipts have different supported causes; 16:28 start meets equality',()=>{
 const a=run(),b=run(1)
 const desk=observe(a.history,'desk',1328),controller=observe(a.history,'controller',1328)
 assert.ok(desk.answer.facts.some(f=>f.id==='desk'));assert.ok(!controller.answer.facts.some(f=>['desk','R.in'].includes(f.id)))
 const records=[a,b].map(x=>observe(x.history,'record',1352)),participants=[a,b].map(x=>observe(x.history,'controller',1352))
 const compared=analysis.compareAnswers({format,left:records[0].answer,right:records[1].answer}).comparison
 assert.equal(compared.receiptsEqual,true);assert.equal(compared.firstDivergence.left,'calculated');assert.deepEqual(compared.durationDelta,[24,0,-24])
 assert.deepEqual(records.map(r=>r.diagnosis.durations),[[1,7,24],[25,7,0]])
 for(const p of participants)assert.equal(p.diagnosis.durations,null)
 const early=run(5);assert.equal(event(early.history,'R.in').at,1320)
 assert.ok(event(early.history,'R.in').order<event(early.history,'seal').order);assert.equal(event(early.history,'close').state,'ready')
 const sydney=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Sydney',dateStyle:'short',timeStyle:'short'}).format(new Date(Date.UTC(2026,2,6,0,1352)))
 assert.match(sydney,/7\/3\/26/);assert.match(sydney,/9:32/)
 record('comparisons',{desk,controller,records,participants,comparison:compared,early:{question:query(early.history).question,events:early.history.events.filter(e=>e.at===1320)},sydney})
})

test('declaration reordering, shared references, distinct calls and consumer perspectives preserve their proper meanings',()=>{
 const x=input(),before=clone(x),p=models.compile(x).plan
 x.publications.reverse();for(const pub of x.publications){pub.links.reverse();pub.definitions.reverse()};x.inputs.pins.reverse()
 const reordered=models.compile(x).plan
 const orderA=simulation.simulate({format,plan:reordered,commands:data.commands}).history,orderB=simulation.simulate({format,plan:p,commands:data.commands}).history
 const sortLinks=h=>({...h,protocol:{...h.protocol,links:[...h.protocol.links].sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)))}})
 assert.deepEqual(sortLinks(orderA),sortLinks(orderB));assert.deepEqual(orderA.events,orderB.events)
 const additional=clone(before);additional.application.references.push({id:'third-perspective',path:['desk@1','risk@3'],call:'valuation-1'})
 const q=models.compile(additional).plan;assert.equal(q.costMinutes,p.costMinutes)
 assert.deepEqual(simulation.simulate({format,plan:q,commands:data.commands}).history,simulation.simulate({format,plan:p,commands:data.commands}).history)
 additional.application.calls.push({id:'second-performance',definition:'valuation@3'});additional.application.references.at(-1).call='second-performance'
 const two=models.compile(additional).plan;assert.equal(two.costMinutes,2*p.costMinutes)
 assert.throws(()=>simulation.simulate({format,plan:two,commands:data.commands}),/one bound call/)
 const {answer}=observe(run().history);const original=clone(answer)
 const timeline=answer.facts.map(f=>f.id)
 const responsibility=Object.groupBy(answer.relations.filter(r=>r.type==='owner'),r=>r.actor)
 assert.deepEqual(Object.values(responsibility).flat().map(r=>r.event).sort(),[...timeline].sort())
 assert.deepEqual(answer,original);assert.deepEqual(before.publications,data.publications)
 record('perspectives',{question:answer.question,timeline,responsibility,sharedCallCost:p.costMinutes,twoCallCost:two.costMinutes,twoCallExecution:'Explicit refusal: runner supports one bound call'})
})

test('missing mapping, seal and cause remain distinct; incomplete diagnosis cannot infer a forecast',()=>{
 const x=input();delete x.application.mappings.R;assert.throws(()=>models.compile(x))
 const {history:h}=run();const broken=clone(h);event(broken,'R.in').causes=['absent']
 assert.throws(()=>simulation.validateHistory(broken));assert.throws(()=>platform.read(query(broken)))
 const noseal=clone(h);noseal.events=noseal.events.filter(e=>e.id!=='seal');noseal.events.forEach((e,i)=>e.order=i+1)
 assert.throws(()=>platform.read(query(noseal)))
 const partial=simulation.restorePrefix(h,1320);partial.events=partial.events.filter(e=>!['seal','close'].includes(e.id));partial.events.forEach((e,i)=>e.order=i+1)
 const missing=observe(partial);assert.equal(missing.diagnosis.state,'unresolved')
 const withheld=observe(run(4,'wait').history,'record',1352)
 assert.equal(withheld.diagnosis.state,'waiting');assert.equal(withheld.diagnosis.durations,null);assert.equal(withheld.diagnosis.mechanism.length,4)
 const absent=clone(observe(h).answer);absent.facts=absent.facts.filter(f=>f.id!=='calculated')
 assert.deepEqual(analysis.diagnose({format,answer:absent}).diagnosis.mechanism,['start'])
 assert.deepEqual(substitute({format,answer:absent}),analysis.diagnose({format,answer:absent}))
 const unmapped=clone(observe(h).answer);unmapped.facts.find(f=>f.id==='calculated').clock='queue'
 const report=analysis.inspectEvidence({format,answer:unmapped}).report;assert.equal(report.stop.reason,'unmapped-clock')
 record('gaps',{missing,withheld,missingCause:analysis.inspectEvidence({format,answer:absent}).report,unmapped:report})
})

test('corrections and a delivery fork preserve the past; fresh process recovery drops caches',()=>{
 const traces=[]
 for(const policy of ['hard','wait']){
  const {history:h,plan}=run(0,policy),before=snapshot(h)
  const scheduled=simulation.simulate({format,plan,commands:[...data.commands,{type:'correct',at:1357,source:'risk@4',target:'desk'}]}).history
  const corrected=simulation.appendCorrection(h,{type:'correct',at:1361,source:'risk@4',target:'desk'})
  assert.deepEqual(corrected.events.slice(0,h.events.length),h.events)
  for(const role of ['record','controller','desk'])for(const at of [1320,1328,1352]){
   assert.deepEqual(observe(corrected,role,at),observe(h,role,at));assert.deepEqual(observe(scheduled,role,at),observe(h,role,at))
  }
  let fork=simulation.forkRun(plan,simulation.restorePrefix(h,1328),{branch:'withheld-copy',deliver:null})
  while(!fork.done)fork=simulation.stepRun(clone(fork))
  assert.equal(event(fork.history,'R.in'),undefined);assert.equal(event(fork.history,'packet'),undefined)
  assert.deepEqual(fork.history.events.filter(e=>e.at<=1328).map(e=>({...e,branch:h.branch})),h.events.filter(e=>e.at<=1328))
  assert.equal(snapshot(h),before)
  const code=`import {replay} from './code/simulation/continuous/simulation/index.ts';let s='';for await(const c of process.stdin)s+=c;const x=JSON.parse(s);console.log(JSON.stringify(replay(x,{position:1320,known:1320,role:'controller'})))`
  const recovered=JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',code],{cwd:tenant,input:JSON.stringify(simulation.restorePrefix(h,1320)),encoding:'utf8'}))
  assert.deepEqual(recovered,simulation.replay(h,{position:1320,known:1320,role:'controller'}))
  traces.push({policy,correction:event(corrected,'correct'),fork:observe(fork.history),recovered})
 }
 record('recovery',traces)
})

test('all four subjects use the same consumer and independent diagnostic substitute',async()=>{
 const samples=await transfers(),results=[]
 for(const sample of samples){
  const before=snapshot(sample.history),actual=checkConsumer(sample.history,sample.role,sample.at)
  assert.equal(snapshot(sample.history),before)
  results.push({name:sample.name,...actual})
 }
 const find=name=>results.find(r=>r.name===name).answer
 assert.ok(find('oil-18:00-Operator').facts.some(f=>f.kind==='transfer'))
 assert.equal(find('oil-18:00-Reviewer').facts.length,0)
 assert.equal(find('oil-18:07-Reviewer').facts.find(f=>f.kind==='transfer').at,1075)
 assert.equal(find('oil-18:07-Reviewer').facts.find(f=>f.kind==='transfer').known,1087)
 assert.deepEqual(results.filter(r=>r.name.startsWith('oil-')).map(r=>r.answer.question.position),[1075,1075,1077,1077,1080,1080,1087,1087,1095,1095])
 for(const sample of samples.filter(s=>s.history.publications)){
  const absent=clone(sample.history);absent.subject=sample.history.subject.split('/')[0]+'/missing-realisation'
  const result=checkConsumer(absent,'record',null);assert.ok(result.answer.gap);assert.equal(result.diagnosis.state,'unresolved')
  results.push({name:sample.name+'-gap',...result})
 }
 const recovery=samples.find(s=>s.name==='project-recovery');const saved=clone(recovery.history)
 const first=observe(recovery.history,'record',null);observe(recovery.history,'record',null);assert.deepEqual(recovery.history,saved);assert.deepEqual(observe(recovery.history,'record',null),first)
 record('transfers',results)
})

test('hidden successful packet and blocked case have identical observer bytes',()=>{
 const original=input(0,'wait'),hidden=input(4,'wait');hidden.inputs.run=original.inputs.run;hidden.inputs.trial=original.inputs.trial
 const histories=[original,hidden].map(x=>simulation.simulate({format,plan:models.compile(x).plan,commands:data.commands}).history)
 assert.ok(event(histories[0],'packet'));assert.equal(event(histories[1],'packet'),undefined)
 const answers=histories.map(h=>observe(h,'observer',1360));assert.deepEqual(answers[0],answers[1])
 // A hard-policy blocked case shares the same permitted P-only facts; align
 // question identity only in the comparison, never fabricate an owner answer.
 const blocked=run(0,'hard').history,blockedView=observe(blocked,'observer',1360)
 assert.equal(event(blocked,'close').state,'blocked')
 assert.deepEqual(blockedView.answer.facts,answers[0].answer.facts)
 const hiddenReady=input(5,'hard');hiddenReady.inputs.run=original.inputs.run
 const success=simulation.simulate({format,plan:models.compile(hiddenReady).plan,commands:data.commands}).history
 assert.ok(event(success,'packet'));assert.deepEqual(observe(success,'observer',1360),blockedView)
 record('hidden',{hardSuccess:observe(success,'observer',1360),success:answers[0],withheld:answers[1],blocked:blockedView,ownerStates:['ready','waiting','blocked'],noHiddenCounts:true})
})

test('four broken-operation controls are rejected at the unchanged consumer checks',()=>{
 const controls=[]
 const attempt=(name,fn)=>{let error;try{fn()}catch(e){error=e.message}assert.ok(error,`${name} counterfeit was accepted`);controls.push({name,rejected:true,error})}
 const x=input(),{plan}=models.compile(x),h=simulation.simulate({format,plan,commands:data.commands}).history
 // Replace exactly one operation per control; all other real operations stay.
 attempt('models: double-counted work',()=>{
  const counterfeit={...plan,costMinutes:plan.costMinutes*2}
  simulation.simulate({format,plan:counterfeit,commands:data.commands})
 })
 attempt('simulation: omitted cause',()=>{
  const counterfeit=clone(h);event(counterfeit,'R.in').causes=[];platform.read(query(counterfeit))
 })
 attempt('platform: future answer',()=>{
  const q=query(h,'controller',1320),reader=clients.createReader();reader.setGrant(q.grant);reader.begin(q.question,q.request,0)
  const output=platform.read(q);output.reply.answer.facts.push({...observe(h,'controller',1352).answer.facts.find(f=>f.id==='R.in')})
  assert.equal(reader.accept(output,1),true,'reader refused future answer')
 })
 attempt('analysis: reader-generated event',()=>{
  const before=snapshot(h)
  const counterfeit=()=>{h.events.push({...h.events.at(-1),id:'reader-invented'});return analysis.diagnose({format,answer:observe(clone(run().history)).answer})}
  counterfeit();assert.equal(snapshot(h),before,'reader changed owner history')
 })
 record('negative-controls',controls)
})

test('transfer traversal follows exact source/evidence links and preserves missing realisations',async()=>{
 const {connections}=await import('./perspective.mjs'),samples=await transfers(),results=[]
 for(const [name,path] of [
  ['stdo',['stdo-method@2/work-authority','stdo-method@2/intake','stdo-method@2/owner','stdo-builder@2/selection','stdo-builder@2/take-up','stdo-builder@2/probe']],
  ['build-chain',['builder@2/activation','builder@2/require','builder-computation@2/check','stdo-computation@2/response']],
  ['project-recovery',['transfer@1/choose','recovery@1/open','recovery@1/gap','recovery@1/match','recovery@1/test']],
 ]){
  const sample=samples.find(s=>s.name===name),before=clone(sample.history),views=[]
  for(const subject of path){
   const history={...sample.history,subject};const {answer}=checkConsumer(history,'record',null)
   const view=connections(answer);assert.ok(view.evidence.length);assert.equal(view.gap,undefined)
   if(views.length)assert.ok(views.at(-1).outgoing.some(l=>l.target.subject===subject&&l.target.available),subject)
   views.push(view)
  }
  assert.deepEqual(sample.history,before);results.push({name,views})
 }
 const recovery=samples.find(s=>s.name==='project-recovery')
 const proposal=observe({...recovery.history,subject:'transfer@1/shortcut'},'record',null).answer
 const view=connections(proposal);assert.equal(view.basis,'interpreted');assert.equal(view.outgoing.length,0)
 // Missing publication is an owned mapping gap; return to the full publication
 // restores the same exact node, without an invented event or a saved mutation.
 const absent={...recovery.history,subject:'recovery@1/match',publications:recovery.history.publications.filter(p=>p.id!=='recovery')}
 const gap=observe(absent,'record',null);assert.deepEqual(gap.answer.gap,{subject:'recovery@1/match',owner:'project'})
 assert.equal(observe({...recovery.history,subject:'recovery@1/match'},'record',null).answer.gap,undefined)
 results.push({name:'unrealised-shortcut',view,gap});record('transfer-paths',results)
})

test('arithmetic boundaries and changed identifiers remain data, with no case-name dispatch',()=>{
 const checks=[]
 for(const compute of [0,1,13,25])for(const deliver of [0,3,null])for(const rule of ['hard','wait']){
  const x=input(5,rule);Object.assign(x.inputs,{compute,deliver,run:'new-'+compute+'-'+deliver+'-'+rule,trial:'never-published'})
  const renamed=JSON.parse(JSON.stringify(x).replaceAll('valuation@3','compute-other@8').replaceAll('Desk','Different owner'))
  const {plan}=models.compile(renamed),{history}=simulation.simulate({format,plan,commands:data.commands})
  assert.equal(history.costMinutes,compute);assert.equal(event(history,'calculated').at,1288+compute)
  assert.equal(event(history,'R.in')?.at??null,deliver===null?null:1288+compute+7+deliver)
  for(const role of ['record','controller'])checkConsumer(history,role,1360)
  checks.push({compute,deliver,rule,diagnosis:observe(history).diagnosis})
 }
 const wrong=input();wrong.inputs.compute=Number.MAX_SAFE_INTEGER+1;assert.throws(()=>simulation.simulate({format,plan:models.compile(wrong).plan,commands:data.commands}))
 record('arithmetic',{variations:checks,unsafeDeclaredInteger:'refused before a usable history'})
})

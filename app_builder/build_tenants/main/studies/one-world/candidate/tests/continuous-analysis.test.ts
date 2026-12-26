import {test} from 'node:test'
import assert from 'node:assert/strict'
import {diagnose, inspectEvidence, compareAnswers} from '../code/simulation/continuous/analysis/index.ts'

const format = 'multiverse.g7-flow/3'
// Independent small synthetic records, not imported from the oracle or a peer.
function record(compute=1, delivery:number|null=24, start=1320):any {
  const question={subject:'example@5',trial:`run-${compute}-${delivery}-${start}`,branch:'original',
    role:'record',position:1400,known:1400,effective:1400}
  const facts:any[]=[]
  function add(id:string,kind:string,at:number,causes:string[],extra:any={}) {
    facts.push({id,kind,at,effective:start,clock:kind==='start'||kind==='calculated'?'valuation':
      kind==='recorded'||kind==='desk'?'ledger':kind==='seal'?'calendar':'inbox',
      actor:'Owner',source:'provider@5',subject:question.subject,branch:question.branch,causes,...extra})
  }
  const received=delivery===null?null:start+compute+7+delivery
  add('p','receipt',1311,['supplied'],{role:'P'})
  add('ap','admission',1311,['p','rule'],{role:'P'})
  add('s','start',start,['trade','mark','command'])
  add('c','calculated',start+compute,['s'])
  add('r','recorded',start+compute+7,['c'])
  add('d','desk',start+compute+7,['r'])
  if(received!==null)add('in','receipt',received,['d'],{role:'R'})
  const ready=received!==null&&received<=1320
  if(ready)add('ar','admission',received!,['in','rule'],{role:'R'})
  add('boundary','seal',1320,['command','calendar','p',...(ready?['in']:[])],{scope:'controller'})
  const causes=['rule','p','ap',...(ready?['in','ar']:[]),'boundary']
  if(ready)add('use','consume',1320,causes,{roles:['P','R']})
  add('decision','decision',1320,[...causes,...(ready?['use']:[])],{rule:'rule',state:ready?'ready':'blocked',
    inputs:{P:{required:true,available:true,admitted:true,consumed:ready},
      R:{required:true,available:ready,admitted:ready,consumed:ready}}})
  facts.sort((a,b)=>a.at-b.at).forEach((e,i)=>e.order=i+1)
  return {question,confirmed:{through:1400,complete:true},facts,
    calendar:{id:'calendar',day:'2026-03-06',zone:'America/New_York',deadline:'2026-03-06T17:00-05:00',readerZone:'Australia/Sydney'},
    inputs:['trade','mark','command','supplied','rule','calendar'].map(id=>({id,at:0})),path:['s','c','r','d','in']}
}
const request=(answer:any)=>({format,answer})
function participant(answer:any):any {
  const result=structuredClone(answer);result.question.role='controller'
  const kinds=['receipt','admission','seal','consume','decision']
  result.facts=result.facts.filter((f:any)=>kinds.includes(f.kind))
  const ids=new Set(result.facts.map((f:any)=>f.id))
  result.facts.forEach((f:any)=>{f.causes=f.causes.filter((id:string)=>ids.has(id));delete f.order;delete f.subject;delete f.branch})
  delete result.inputs;delete result.path
  return result
}

test('same arrival supports different mechanisms only for record inspection',()=>{
  const a=record(),b=record(25,0)
  assert.deepEqual(diagnose(request(a)).diagnosis.durations,[1,7,24])
  assert.deepEqual(diagnose(request(b)).diagnosis.durations,[25,7,0])
  const c=compareAnswers({format,left:a,right:b}).comparison
  assert.equal(c.receiptsEqual,true)
  assert.deepEqual(c.durationDelta,[24,0,-24])
  assert.equal(c.firstDivergence.left,'c')
  assert.equal(c.firstDivergence.right,'c')
  assert.equal(c.firstDivergence.index,1)
  const pa=participant(a),pb=participant(b)
  assert.equal(diagnose(request(pa)).diagnosis.durations,null)
  assert.equal(compareAnswers({format,left:pa,right:pb}).comparison.durationDelta,null)
  assert.equal(compareAnswers({format,left:pa,right:pb}).comparison.mechanismRelation,'unresolved')
})
test('requirement, availability, admission and use remain distinct',()=>{
  const r=inspectEvidence(request(record())).report
  assert.equal(r.state,'blocked');assert.equal(r.decision.inputs.P.admitted,true)
  assert.equal(r.decision.inputs.P.consumed,false);assert.equal(r.decision.inputs.R.required,true)
  assert.equal(r.obligations[0].status,'admitted-unused')
  assert.equal(r.obligations[1].status,'confirmed-outstanding')
})
test('delivery alone misses seal; earlier start meets it; recovery does not affect path',()=>{
  const a=record(),fast=record(1,0),early=record(1,24,1288)
  assert.equal(diagnose(request(fast)).diagnosis.state,'blocked')
  assert.equal(diagnose(request(early)).diagnosis.state,'ready')
  const restored=structuredClone(a);restored.question.trial='worker-recovered'
  assert.equal(compareAnswers({format,left:a,right:restored}).comparison.mechanismRelation,'equal')
  assert.deepEqual(compareAnswers({format,left:a,right:restored}).comparison.durationDelta,[0,0,0])
})
test('partial delivery evidence retains decision but stops mechanism, despite forecast',()=>{
  const a=record();a.facts=a.facts.filter((f:any)=>f.id!=='in')
  a.forecast={delivery:24,arrival:1352}
  const r=inspectEvidence(request(a)).report
  assert.equal(r.state,'blocked');assert.deepEqual(r.mechanism,['s','c','r','d'])
  assert.equal(r.durations,null);assert.equal(r.stop.reason,'missing')
  assert.equal(compareAnswers({format,left:record(),right:a}).comparison.mechanismRelation,'unresolved')
  assert.equal(compareAnswers({format,left:record(),right:a}).comparison.durationDelta,null)
})
test('a missing middle link cannot be bridged by later records',()=>{
  const a=record();a.facts=a.facts.filter((f:any)=>f.id!=='r')
  const r=inspectEvidence(request(a)).report
  assert.deepEqual(r.mechanism,['s','c']);assert.equal(r.state,'blocked')
  assert.equal(r.stop.event,'r')
})
test('withheld mechanism, missing evidence, unmapped clock and conflict differ',()=>{
  assert.equal(inspectEvidence(request(participant(record()))).report.stop.reason,'withheld')
  const noClock=record();delete noClock.facts.find((f:any)=>f.id==='r').clock
  assert.equal(inspectEvidence(request(noClock)).report.stop.reason,'unmapped-clock')
  const conflict=record();conflict.facts.push({...conflict.facts.find((f:any)=>f.id==='c'),at:1345})
  assert.equal(inspectEvidence(request(conflict)).report.stop.reason,'conflicting-observations')
  assert.equal(inspectEvidence(request(conflict)).report.durations,null)
})
test('incomplete boundary or missing seal cannot prove exclusion',()=>{
  const a=record();a.confirmed.complete=false
  assert.equal(diagnose(request(a)).diagnosis.state,'unresolved')
  const b=record();b.facts=b.facts.filter((f:any)=>f.kind!=='seal')
  assert.equal(diagnose(request(b)).diagnosis.state,'unresolved')
})
test('decision missing an accessible cause cannot be declared ready',()=>{
  const a=record(1,24,1288);a.facts=a.facts.filter((f:any)=>f.id!=='ar')
  assert.equal(diagnose(request(a)).diagnosis.state,'unresolved')
})
test('decision citations stop at the first unsupported cause',()=>{
  const a=record();a.facts=a.facts.filter((f:any)=>f.id!=='p')
  assert.deepEqual(diagnose(request(a)).diagnosis.evidence,['rule'])
})
test('declaration order and arbitrary IDs do not change conclusions; no mutation',()=>{
  const a=record(),before=JSON.stringify(a),b=structuredClone(a);b.inputs.reverse()
  assert.deepEqual(diagnose(request(a)),diagnose(request(b)))
  compareAnswers({format,left:a,right:b});assert.equal(JSON.stringify(a),before)
  const rename=(id:string)=>'renamed/'+id
  b.inputs.forEach((x:any)=>x.id=rename(x.id));b.path=b.path.map(rename)
  b.facts.forEach((x:any)=>{x.id=rename(x.id);x.causes=x.causes.map(rename)})
  assert.deepEqual(diagnose(request(b)).diagnosis.durations,[1,7,24])
})
test('invalid bindings and incompatible pair reject',()=>{
  assert.throws(()=>diagnose({format:'old',answer:record()}))
  const a=record();a.facts[0].subject='crossed'
  assert.throws(()=>diagnose(request(a)))
  const b=record();b.question.subject='another'
  assert.throws(()=>compareAnswers({format,left:record(),right:b}))
})
test('comparison preserves input revisions and cannot certify partial receipt equality',()=>{
  const a=record(),b=record();b.inputs.find((p:any)=>p.id==='mark').source='prices@9'
  assert.equal(compareAnswers({format,left:a,right:b}).comparison.inputsEqual,false)
  const c=record();c.confirmed.complete=false
  const result=compareAnswers({format,left:c,right:c}).comparison
  assert.equal(result.receiptsEqual,null)
  assert.equal(result.unresolved,true)
})
test('a participant receives the same diagnosis despite invisible timings and forecasts',()=>{
  const a=participant(record()),b=participant(record(25,0))
  b.question=structuredClone(a.question)
  b.forecast={compute:25,record:7,deliver:0};a.forecast={compute:1,record:7,deliver:24}
  assert.deepEqual(diagnose(request(a)),diagnose(request(b)))
})
test('missing event order and obligation declaration remain evidence gaps',()=>{
  const a=record();delete a.facts.find((f:any)=>f.id==='c').order
  assert.equal(inspectEvidence(request(a)).report.stop.reason,'missing-order')
  const b=record(1,24,1288);delete b.facts.find((f:any)=>f.kind==='decision').inputs
  assert.equal(diagnose(request(b)).diagnosis.state,'unresolved')
})
test('partial mechanism preserves a supported early divergence without full duration attribution',()=>{
  const b=record(25,0);b.facts=b.facts.filter((f:any)=>f.id!=='in')
  const c=compareAnswers({format,left:record(),right:b}).comparison
  assert.equal(c.firstDivergence.index,1);assert.equal(c.mechanismRelation,'different')
  assert.equal(c.durationDelta,null);assert.equal(c.unresolved,true)
})

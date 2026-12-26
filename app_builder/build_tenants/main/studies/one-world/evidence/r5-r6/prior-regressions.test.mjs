import test from 'node:test'
import assert from 'node:assert/strict'
import {input,run,format,data,models,simulation,platform,query,clone} from './runtime.mjs'

test('T035-R1: real reads accept every restored prefix, including before future pins',()=>{
 const {history}=run()
 for(const at of [0,1274,1275,1279,1280,1310,1311,1320]){
  const prefix=simulation.restorePrefix(history,at)
  const a=platform.read(query(prefix,'record',at)).reply.answer
  assert.ok(a.facts.every(f=>f.at<=at));assert.equal(a.confirmed.complete,false)
 }
})
test('T035-R2: optional admitted receipts remain in exact ordered decision evidence',()=>{
 for(const [start,deliver] of [[1280,24],[1288,24],[1289,24],[1320,24],[1280,22],[1280,23]]){
  const x=input();Object.assign(x.inputs,{start,deliver});const id='only-P@9'
  x.publications[1].definitions.push(id);x.publications[1].links.push({from:'D@1',type:'rule',to:id})
  x.publications[1].policies[id]={mode:'seal',required:['P']};x.application.rules.extra=id;x.application.rule='extra'
  const {plan}=models.compile(x),{history}=simulation.simulate({format,plan,commands:clone(data.commands)})
  const arrival=start+1+7+deliver,due=arrival<=1320
  const pairs=!due?['P.in','admit-P']:arrival<1311?['R.in','admit-R','P.in','admit-P']:['P.in','admit-P','R.in','admit-R']
  const basis=[id,...pairs,'seal'],label=`start=${start}, arrival=${arrival}`
  const consume=history.events.find(f=>f.id==='consume'),close=history.events.find(f=>f.id==='close')
  assert.deepEqual(consume.causes,basis,label);assert.deepEqual(close.causes,[...basis,'consume'],label)
  assert.deepEqual(consume.roles,['P']);assert.equal(close.state,'ready')
  assert.deepEqual(close.inputs.R,{required:false,available:due,admitted:due,consumed:false})
  for(const at of [1320,history.through]){
   const a=platform.read(query(history,'record',at)).reply.answer
   assert.deepEqual(a.facts.find(f=>f.id==='consume').causes,basis)
   assert.deepEqual(a.facts.find(f=>f.id==='close').causes,[...basis,'consume'])
  }
  if(due){
   const omitted=clone(history)
   for(const f of omitted.events.filter(f=>['consume','close'].includes(f.id)))f.causes=f.causes.filter(id=>!['R.in','admit-R'].includes(id))
   assert.throws(()=>platform.read(query(omitted)),/binding/)
  }
 }
})

test('T035-R3: observed cross-clock causes need an explicit common coordinate',()=>{
 const h={subject:'different@1/item',trial:'observed',branch:'original',through:10,complete:true,protocol:{type:'observed/1'},roles:['record'],clocks:{one:'local-minute',two:'tick'},inputs:[{id:'input',at:0,source:'supplied'}],events:[
  {id:'a',kind:'work',subject:'different@1/item',branch:'original',order:1,at:1,effective:1,clock:'one',source:'source@1',actor:'A',causes:['input'],visible:[]},
  {id:'b',kind:'receipt',subject:'different@1/item',branch:'original',order:2,at:2,effective:2,clock:'two',source:'source@1',actor:'B',causes:['a'],visible:[]}]}
 assert.throws(()=>simulation.validateHistory(h),/mapping/)
 assert.throws(()=>platform.read(query(h)),/binding/)
 const mapped=clone(h);mapped.clocks={one:'utc-minute',two:'utc-minute'}
 assert.equal(platform.read(query(mapped)).reply.answer.facts.length,2)
})


test('T035-R4: tied receipts precede admissions across policies, cutoff and restored runs',()=>{
 for(const policy of ['hard','wait','P-only'])for(const tie of [1311,1320,1321]){
  const x=input(0,policy==='wait'?'wait':'hard');Object.assign(x.inputs,{start:1280,deliver:tie-1288})
  x.inputs.pins.find(p=>p.id==='P@3').at=tie
  if(policy==='P-only')x.publications[1].policies['hard@1'].required=['P']
  const {plan}=models.compile(x),command={format,plan,commands:clone(data.commands)}
  const {history}=simulation.simulate(command),before=JSON.stringify(history)
  const admitted=policy==='wait'||tie<=1320
  const atTie=history.events.filter(e=>e.at===tie)
  const ordered=atTie.filter(e=>['receipt','admission'].includes(e.kind)).map(e=>e.id)
  assert.deepEqual(ordered,['P.in','R.in',...(admitted?['admit-P','admit-R']:[])],policy+'/'+tie)
  if(admitted){
   const admissionOrder=Math.max(...atTie.filter(e=>e.kind==='admission').map(e=>e.order))
   for(const e of atTie.filter(e=>['seal','consume','decision'].includes(e.kind)))assert.ok(e.order>admissionOrder)
  }
  const outcome=history.events.filter(e=>e.kind==='decision').at(-1)
  assert.equal(outcome.state,policy==='wait'||tie<=1320?'ready':'blocked')
  if(policy==='P-only'&&tie<=1320){
   assert.deepEqual(outcome.inputs.R,{required:false,available:true,admitted:true,consumed:false})
   assert.deepEqual(history.events.find(e=>e.id==='consume').roles,['P'])
  }
  for(const position of [...new Set([tie-1,tie,1320,history.through])]){
   const prefix=simulation.restorePrefix(history,position)
   assert.deepEqual(simulation.replay(prefix,{position,known:position,role:'record'}),simulation.replay(history,{position,known:position,role:'record'}))
   assert.deepEqual(platform.read(query(prefix,'record',position)).reply.answer.facts,platform.read(query(history,'record',position)).reply.answer.facts)
  }
  // Resume actual owner RunState snapshots, which retain the declared future
  // inputs. A read-only restorePrefix is not a replacement RunState.
  let state=simulation.createRun(command)
  while(!state.done){
   const retained=clone(state.history.events),saved=JSON.stringify(state)
   state=simulation.stepRun(JSON.parse(saved))
   assert.deepEqual(state.history.events.slice(0,retained.length),retained)
  }
  assert.deepEqual(state.history,history,policy+'/'+tie)
  assert.equal(JSON.stringify(history),before)
 }
})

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

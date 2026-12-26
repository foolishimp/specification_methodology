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
test('T035-R2: optional received operand does not enter required evidence pairs',()=>{
 const x=input(5);const id='only-P@9'
 x.publications[1].definitions.push(id);x.publications[1].links.push({from:'D@1',type:'rule',to:id})
 x.publications[1].policies[id]={mode:'seal',required:['P']};x.application.rules.extra=id;x.application.rule='extra'
 const {plan}=models.compile(x),{history}=simulation.simulate({format,plan,commands:clone(data.commands)})
 const a=platform.read(query(history)).reply.answer
 assert.equal(a.facts.find(f=>f.kind==='decision').state,'ready')
 assert.equal(a.facts.find(f=>f.kind==='decision').inputs.R.consumed,false)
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

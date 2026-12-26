// Optional comparator. Never imported by the proof or any candidate adapter.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {stage} from './stage.mjs'
import {isolated} from '../../parallel/v3/isolate.mjs'
import {verify,operations} from '../../parallel/v3/check.mjs'
const lanes=JSON.parse(await readFile(new URL('../../parallel/lanes.json',import.meta.url)))
const source=JSON.parse(await readFile(new URL('../../parallel/g7-v3.json',import.meta.url)))
const seed=4242,challenge={...source.trials[0],trial:'probe',run:'run-'+seed+'-probe',compute:2+seed%11,deliver:1+seed%15}
const staged=await stage()
try{
 const extras=[]
 const count=await isolated(['models','simulation','platform','analysis'],lanes,async adapters=>{
  const count=await verify(adapters,challenge)
  const {printedExamples}=await import('../../parallel/v3/check.mjs')
  const template=printedExamples().supplemental.find(x=>x.application.rule==='partial')
  assert.ok(template,'Public supplemental P-only input missing')
  for(const [start,deliver] of [[1280,24],[1288,24],[1289,24],[1320,24],[1280,22],[1280,23]]){
   const input=structuredClone(Object.fromEntries(['format','publications','application','inputs'].map(k=>[k,template[k]])))
   Object.assign(input.inputs,{start,deliver})
   const actualPlan=await adapters.models(input),expectedPlan=operations.models(input)
   assert.deepEqual(actualPlan,expectedPlan)
   const command={format:source.format,plan:actualPlan.plan,commands:source.commands}
   const actual=await adapters.simulation(command),expected=operations.simulation(command)
   let historyEqual=true
   try{assert.deepEqual(actual,expected)}catch{
    historyEqual=false
    // Preserve a newly observed same-minute event-order discrepancy. Never
    // relabel this comparison as exact equality or modify either producer.
    const normalize=x=>({...x,history:{...x.history,events:x.history.events.map(({order,...e})=>e).sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id))}})
    assert.deepEqual(normalize(actual),normalize(expected),'Unexpected divergence beyond same-minute ordering')
    assert.equal(start+8+deliver,1311,'Unexpected non-tie divergence')
    for(const id of ['consume','close'])assert.deepEqual(actual.history.events.find(e=>e.id===id),expected.history.events.find(e=>e.id===id))
   }
   const h=actual.history,question={subject:h.subject,trial:h.trial,branch:h.branch,role:'record',position:h.through,known:h.through,effective:h.through}
   const grant={id:'extra-grant',caller:'comparator',active:true,subject:h.subject,trial:h.trial,branch:h.branch,role:'record'}
   const readInput={format:source.format,history:h,question,grant,request:{id:'extra-'+start+'-'+deliver,caller:grant.caller,grant:grant.id}}
   const answer=await adapters.platform(readInput),reference=operations.platform(readInput)
   assert.deepEqual(answer,reference)
   assert.deepEqual(await adapters.analysis({format:source.format,answer:answer.reply.answer}),operations.analysis({format:source.format,answer:reference.reply.answer}))
   extras.push({start,deliver,arrival:start+8+deliver,consume:h.events.find(e=>e.id==='consume'),close:h.events.find(e=>e.id==='close'),oracleAndCandidateEqual:historyEqual,limit:historyEqual?null:'Same-minute receipt/admission interleaving differs from oracle; exact history equality withheld',actualTieOrder:h.events.filter(e=>e.at===1311).map(e=>e.id),oracleTieOrder:expected.history.events.filter(e=>e.at===1311).map(e=>e.id)})
  }
  return count
 },staged.tenant)
 console.log(JSON.stringify({extraOptionalReceiptCases:extras},null,2))
 console.log(JSON.stringify({seed,trialRulePairs:count,result:'requested R2 inputs pass; additional tie history mismatch retained',subject:'repaired staged candidate',role:'comparator only'}))
}finally{await staged.close()}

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
   assert.deepEqual(actual,expected,'Exact raw history at '+start+'/'+deliver)
   const h=actual.history,question={subject:h.subject,trial:h.trial,branch:h.branch,role:'record',position:h.through,known:h.through,effective:h.through}
   const grant={id:'extra-grant',caller:'comparator',active:true,subject:h.subject,trial:h.trial,branch:h.branch,role:'record'}
   const readInput={format:source.format,history:h,question,grant,request:{id:'extra-'+start+'-'+deliver,caller:grant.caller,grant:grant.id}}
   const answer=await adapters.platform(readInput),reference=operations.platform(readInput)
   assert.deepEqual(answer,reference)
   assert.deepEqual(await adapters.analysis({format:source.format,answer:answer.reply.answer}),operations.analysis({format:source.format,answer:reference.reply.answer}))
   extras.push({start,deliver,arrival:start+8+deliver,consume:h.events.find(e=>e.id==='consume'),close:h.events.find(e=>e.id==='close'),oracleAndCandidateEqual:true,actualTieOrder:h.events.filter(e=>e.at===1311).map(e=>e.id),oracleTieOrder:expected.history.events.filter(e=>e.at===1311).map(e=>e.id)})
  }
  const baseInput={format:source.format,publications:source.publications,application:{...source.application,rule:'hard'},inputs:{...source.inputs,...source.trials[0]}}
  const {plan}=await adapters.models(baseInput)
  const {history}=await adapters.simulation({format:source.format,plan,commands:source.commands})
  const windows=[]
  for(const role of ['record','controller','desk','observer'])for(const [position,known,effective] of [[1280,1280,1328],[1311,1311,1311],[1319,1319,1360],[1320,1320,1320],[1328,1328,1320],[1360,1311,1360],[1360,1360,1319]]){
   const question={subject:history.subject,trial:history.trial,branch:history.branch,role,position,known,effective}
   const grant={id:'window-grant',caller:'comparator',active:true,subject:history.subject,trial:history.trial,branch:history.branch,role}
   const value={format:source.format,history,question,grant,request:{id:'window-'+windows.length,caller:grant.caller,grant:grant.id}}
   const actual=await adapters.platform(value),expected=operations.platform(value)
   assert.deepEqual(actual,expected,'Exact permitted window '+JSON.stringify(question))
   const diagnosis=await adapters.analysis({format:source.format,answer:actual.reply.answer})
   assert.deepEqual(diagnosis,operations.analysis({format:source.format,answer:expected.reply.answer}))
   windows.push({question,path:actual.reply.answer.path??null,facts:actual.reply.answer.facts.map(f=>f.id),mechanism:diagnosis.diagnosis.mechanism,exact:true})
  }
  console.log(JSON.stringify({knowledgeWindows:windows},null,2))
  return count
 },staged.tenant)
 console.log(JSON.stringify({extraOptionalReceiptCases:extras},null,2))
 console.log(JSON.stringify({seed,trialRulePairs:count,result:'pass: all six extra raw histories match exactly',subject:'repaired staged candidate',role:'comparator only'}))
}finally{await staged.close()}

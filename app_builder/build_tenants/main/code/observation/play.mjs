// Bundled against the verified Project Play assembly by build.mjs.
import {compile} from './code/simulation/continuous/models/index.ts'
import {simulate} from './code/simulation/continuous/simulation/index.ts'
import {read} from './code/simulation/continuous/platform/index.ts'
import g7 from './parallel/g7-v3.json'

export const {link,receipt,members}=__CITATION__

// A fresh invocation belongs only to the copy. An archived projection has
// no recoverable invocation ID. The copy cannot select a different producer.
export function play(rule){
  if(!['wait','hard'].includes(rule))throw Error('Unsupported closing rule')
  const {format,publications}=g7
  const baseline=g7.trials.find(t=>t.trial==='baseline')
  const invocation=crypto.randomUUID()
  const branch='copy-'+invocation
  const inputs={...g7.inputs,...baseline,branch}
  const {plan}=compile({format,publications,application:{...g7.application,rule},inputs})
  const {history}=simulate({format,plan,commands:g7.commands})
  const {subject,trial}=history
  if(subject!==link.question.subject||history.branch!==branch)throw Error('Unresolved subject')
  const question={...link.question,subject,trial,branch}
  const request={caller:'local',id:invocation,grant:invocation}
  const grant={caller:'local',id:invocation,subject,trial,branch,role:'record',active:true}
  const {reply:{answer}}=read({format,history,question,request,grant})
  const selected=answer.facts.filter(e=>e.id===link.event)
  const original=receipt.rows.find(e=>e.id===link.event)
  if(selected.length!==1||['source','kind','clock','at','effective'].some(k=>original[k]!==selected[0][k]))
    throw Error('Unresolved copy of this receipt')
  return {invocation,branch,trial,events:answer.facts.map(({id,at,state})=>({id,at,state}))}
}

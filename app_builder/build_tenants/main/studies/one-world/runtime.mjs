import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
export const tenant=process.env.MV_PROOF_TENANT?pathToFileURL(process.env.MV_PROOF_TENANT+'/'):new URL('../../',import.meta.url)
export const format='multiverse.g7-flow/3'
export const models=await import(new URL('code/simulation/continuous/models/index.ts',tenant))
export const simulation=await import(new URL('code/simulation/continuous/simulation/index.ts',tenant))
export const platform=await import(new URL('code/simulation/continuous/platform/index.ts',tenant))
export const analysis=await import(new URL('code/simulation/continuous/analysis/index.ts',tenant))
export const clients=await import(new URL('code/simulation/continuous/platform/reader.ts',tenant))
export const hosts=await import(new URL('code/simulation/continuous/platform/host.mjs',tenant))
export const data=JSON.parse(readFileSync(new URL('parallel/g7-v3.json',tenant),'utf8'))
export const clone=structuredClone
export function input(row=0,rule='hard') {return clone({format,publications:data.publications,application:{...data.application,rule},inputs:{...data.inputs,...(typeof row==='number'?data.trials[row]:row)}})}
export function run(row=0,rule='hard') {const source=input(row,rule),{plan}=models.compile(source);return {source,plan,history:simulation.simulate({format,plan,commands:clone(data.commands)}).history}}
let sequence=0
export function query(history,role='record',at=history.through,overrides={}) {
 const question={subject:history.subject,trial:history.trial,branch:history.branch,role,position:at,known:at,effective:at,...overrides}
 const grant={id:'grant-'+role,caller:'proof',active:true,...Object.fromEntries(['subject','trial','branch','role'].map(k=>[k,question[k]]))}
 return {format,history,question,grant,request:{id:'read-'+(++sequence),caller:grant.caller,grant:grant.id}}
}
export function observe(history,role='record',at=history.through,diagnose=analysis.diagnose) {
 const q=query(history,role,at),{reply}=platform.read(q)
 return {answer:reply.answer,diagnosis:diagnose({format,answer:reply.answer}).diagnosis}
}
export const event=(h,id)=>h.events.find(e=>e.id===id)

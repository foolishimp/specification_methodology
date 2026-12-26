import {createHash} from 'node:crypto'
import {format,data,simulation,platform,analysis,clients,query,clone} from '../one-world/runtime.mjs'
export const hash=x=>createHash('sha256').update(platform.canonical(x)).digest('hex')
export class GuardError extends Error{constructor(code,detail=''){super(code);this.code=code;this.detail=detail}}
const requireValue=(ok,code,detail='')=>{if(!ok)throw new GuardError(code,detail)}
export function denyDomainEffect(event){throw new GuardError('effect:domain-event-forbidden','No domain append capability is granted to a reader: '+event.id)}
function session(){
 const audit=[];let owner=null,ownerDigest=null,authorisedInputDigest=null
 function invoke(stage,adapter,headed){
  const supplied=clone(headed),before=hash(supplied),entry={stage,adapter:adapter.name,inputDigest:before}
  audit.push(entry);if(stage==='diagnose')authorisedInputDigest=before
  let result,error;try{result=adapter(supplied)}catch(e){error=e}
  entry.inputUnchanged=hash(supplied)===before
  requireValue(entry.inputUnchanged,stage+':input-mutated','Adapter altered its detached owned input')
  if(error)throw error
  entry.outputDigest=hash(result);return result
 }
 function protect(h){owner=h;ownerDigest=hash(h)}
 function close(error){
  const unchanged=owner?hash(owner)===ownerDigest:null
  if(error){error.audit=clone(audit);error.ownerUnchanged=unchanged;error.authorisedInputDigest=authorisedInputDigest;throw error}
  requireValue(unchanged===true,'owner:history-mutated');return audit
 }
 return {invoke,protect,close}
}
function readAndDiagnose(h,q,adapters,s){
 s.protect(h)
 const output=s.invoke('read',adapters.read,{format,history:h,question:q.question,request:q.request,grant:q.grant})
 const bound=q.question.position==='latest'?h.through:q.question.position
 for(const f of output.reply?.answer?.facts??[])requireValue(f.at<=bound&&f.effective<=q.question.effective,'read:future-fact','Reply fact '+f.id+' exceeds the permitted occurrence or effective bound')
 try{clients.validateReply(output,{question:q.question,request:q.request},q.grant)}catch(e){throw new GuardError('read:reply-invalid',e.message)}
 const a=output.reply.answer,record=q.question.role==='record',at=q.question.position==='latest'?h.through:q.question.position
 requireValue(hash(a.question)===hash(q.question),'read:identity')
 if(h.publications){requireValue(hash(a.publications)===hash(h.publications),'read:publication-provenance')}
 else{
  requireValue(hash(a.confirmed)===hash({through:at,complete:h.complete}),'read:confirmation')
  const known=e=>record?e.at:e.known?.[q.question.role]??e.at
  const selected=h.events.filter(e=>e.at<=at&&e.effective<=q.question.effective&&known(e)<=q.question.known&&(record||e.visible.includes(q.question.role)))
  const ids=new Set(selected.map(e=>e.id))
  const expected=selected.map(e=>{
   if(record)return clone(e)
   const f=Object.fromEntries(['id','kind','at','effective','source','actor','clock'].map(k=>[k,e[k]]))
   f.known=known(e);f.causes=e.causes.filter(id=>ids.has(id))
   for(const k of ['role','roles','state','inputs','rule','target'])if(e[k]!==undefined&&(k!=='target'||ids.has(e[k])))f[k]=clone(e[k])
   return f
  })
  requireValue(hash(a.facts)===hash(expected),'read:owner-provenance','Permitted facts must equal the owner-record projection')
  if(record){const cited=new Set(selected.flatMap(e=>e.causes));requireValue(hash(a.inputs)===hash(h.inputs.filter(i=>cited.has(i.id))),'read:input-provenance')}
 }
 const headed={format,answer:a},out=s.invoke('diagnose',adapters.diagnose,headed),d=out.diagnosis
 requireValue(out.format===format&&hash(Object.keys(d).sort())===hash(['question','confirmed','state','evidence','durations','mechanism'].sort()),'diagnose:schema')
 requireValue(hash(d.question)===hash(a.question)&&hash(d.confirmed)===hash(a.confirmed),'diagnose:identity')
 const allowed=new Set([...(a.facts??[]),...(a.inputs??[])].map(f=>f.id))
 requireValue([...d.evidence,...d.mechanism].every(id=>allowed.has(id)),'diagnose:unpermitted-id','Diagnostic citation absent from the exact authorised answer')
 const report=analysis.inspectEvidence(clone(headed)).report
 for(const k of ['state','evidence','durations','mechanism'])requireValue(hash(d[k])===hash(report[k]),'diagnose:unsupported-'+k,'Disagrees with frozen evidence inspector on the identical input')
 return {answer:a,diagnosis:d}
}
export function consume(history,q,adapters){
 const s=session(),h=clone(history)
 try{if(!h.publications)simulation.validateHistory(h);const value=readAndDiagnose(h,q,adapters,s);return {value,audit:s.close()}}catch(e){s.close(e)}
}
export function publication(source,subject,adapters){
 const s=session()
 try{
  const {plan}=s.invoke('compile',adapters.compile,source)
  requireValue(hash(plan.publications)===hash(source.publications),'compile:publication-provenance')
  const h={subject,trial:null,branch:null,roles:['record'],publications:plan.publications}
  const value=readAndDiagnose(h,query(h,'record',null),adapters,s)
  return {value,audit:s.close()}
 }catch(e){s.close(e)}
}
export function pipeline(source,adapters,{at=1360,role='record'}={}){
 const s=session()
 try{
  const {plan}=s.invoke('compile',adapters.compile,source)
  const unique=new Set(source.application.calls.map(c=>c.id))
  requireValue(plan.costMinutes===unique.size*source.inputs.compute,'compile:cost','Declared unique performances determine bounded G7 compute cost')
  const commands=clone(data.commands),{history}=s.invoke('simulate',adapters.simulate,{format,plan,commands})
  try{simulation.validateHistory(history)}catch(e){throw new GuardError('simulate:causality',e.message)}
  requireValue(hash(history.commands)===hash(commands),'simulate:commands')
  requireValue(history.costMinutes===plan.costMinutes&&hash(history.queue)===hash(plan.queue),'simulate:resources')
  const q=query(history,role,at),value=readAndDiagnose(history,q,adapters,s)
  return {value,audit:s.close()}
 }catch(e){s.close(e)}
}
export function explain(answer,diagnose){
 const headed={format,answer:clone(answer)},inputDigest=hash(headed)
 const diagnosisInput=clone(headed),diagnosis=diagnose(diagnosisInput).diagnosis
 requireValue(hash(diagnosisInput)===inputDigest,'explanation:diagnosis-input-mutated')
 const reportInput=clone(headed),{report}=analysis.inspectEvidence(reportInput)
 requireValue(hash(reportInput)===inputDigest,'explanation:input-mutated')
 requireValue(hash(diagnosis.question)===hash(report.question)&&hash(diagnosis.confirmed)===hash(report.confirmed),'explanation:identity')
 const fact=answer.facts?.find(f=>f.id===report.stop?.event)
 return {question:clone(answer.question),inputDigest,diagnosisInputDigest:hash(diagnosisInput),reportInputDigest:hash(reportInput),diagnosis,recordedDecision:report.decision,supportedPrefix:report.mechanism,gap:report.stop?.event??null,reason:report.stop?.reason??null,owner:fact?.actor??null,ownerBasis:fact?'Actor of the permitted gap fact; not an inferred grant':null,issues:report.issues,limit:'Explanation support and recorded decision are separate. Missing owner stays unknown.'}
}

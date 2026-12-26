// Test inputs only. No expected answers or kit implementation enters the consumer.
import {readFileSync} from 'node:fs'
import {tenant,input,clone,format,models,simulation,query} from './runtime.mjs'
const load=folder=>JSON.parse(readFileSync(new URL('../../examples/'+folder+'/models.json',tenant),'utf8'))
export function cases(){
 const all=[]
 for(let row=0;row<6;row++)for(const policy of ['hard','wait'])all.push({name:`row-${row}/${policy}`,source:input(row,policy)})
 for(const [name,start,deliver,policy] of [['start-before-late',1319,24,'hard'],['within',1280,24,'hard'],['reverse',1280,22,'wait']]){
  const source=input(0,policy);Object.assign(source.inputs,{trial:name,run:'sample-'+name,start,deliver});all.push({name,source})
 }
 const source=input();const id='P-only@1';source.application.rule='partial';source.application.rules.partial=id
 source.publications[1].definitions.push(id);source.publications[1].links.push({from:'D@1',type:'rule',to:id});source.publications[1].policies[id]={mode:'seal',required:['P']}
 Object.assign(source.inputs,{trial:'alternate',run:'sample-alternate'});all.push({name:'alternate',source})
 return all
}
export async function transfers(){
 const entries=[]
 for(const [folder,subject] of [['stdo','stdo-method@2/work-authority'],['build-chain','builder@2/require'],['project-recovery','transfer@1/choose']]){
  const publications=load(folder),before=JSON.stringify(publications)
  const {plan}=models.compile({format,publications,application:null,inputs:null})
  if(JSON.stringify(publications)!==before)throw Error('Compile changed provider')
  entries.push({name:folder,history:{subject,trial:null,branch:null,roles:['record'],publications:plan.publications},role:'record',at:null})
 }
 const {builderPlan,sample}=await import(new URL('code/simulation/builder.ts',tenant))
 const owner=await import(new URL('code/simulation/history.ts',tenant))
 const plan=builderPlan(sample),original=['step','step','withhold'].reduce((r,c)=>owner.append(r,c),owner.create(plan))
 const branch=owner.append(owner.fork(original,2),'accept')
 for(const [i,r] of [original,branch].entries()){
  const id={subject:'stdo-builder@2/take-up',branch:i?'alternative':'original'}
  const replay=owner.restore(clone(r),plan)
  const history={...id,protocol:{type:'observed/1'},trial:plan.review,through:3,clocks:{queue:'tick'},roles:['record'],inputs:[{id:'tick-0',at:0,source:plan.review}],complete:true,
   events:replay.events.map(e=>({...id,id:'tick-'+e.tick,order:e.tick,kind:e.kind,actor:e.actor,source:e.source,clock:'queue',at:e.tick,effective:e.tick,causes:['tick-'+e.cause],visible:[]}))}
  simulation.validateHistory(history);entries.push({name:'builder-queue-'+i,history,role:'record',at:3})
 }
 const {extract}=await import(new URL('code/simulation/delivery/case.ts',tenant))
 const {finish,early,cutoff,entry,accepted}=extract(load('oil-power'))
 const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(3)),roles=['Reviewer','Operator']
 const id={subject:'oil-terminal@1/finish',branch:'original'}
 const history={...id,protocol:{type:'observed/1'},trial:'Shipment-42',roles,through:minute(accepted.time),complete:true,clocks:{terminal:'local-minute'},inputs:[{id:'manifest',at:0,source:finish.evidence}],
  events:[finish,entry,accepted].map((p,i)=>({...id,id:p.item,kind:['transfer','recording','acceptance'][i],order:i+1,actor:['Operator','Ledger','Reviewer'][i],source:p.model+'@'+p.revision+'/'+p.item,clock:'terminal',at:minute(p.time),effective:minute(p.time),causes:[['manifest',finish.item,entry.item][i]],visible:roles,known:{Operator:minute(p.time),Reviewer:Math.max(minute(p.time),minute(entry.time))}}))}
 simulation.validateHistory(history)
 for(const stop of [finish,early,cutoff,entry,accepted])for(const role of roles)entries.push({name:'oil-'+stop.time+'-'+role,history,role,at:minute(stop.time)})
 return entries
}

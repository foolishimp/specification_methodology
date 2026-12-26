// Bind existing Product examples on the fixture side of the same read boundary.
import {readFileSync} from 'node:fs'
import {builderPlan,sample} from '../../code/simulation/builder.ts'
import {create,append,fork,restore} from '../../code/simulation/history.ts'
import {extract} from '../../code/simulation/delivery/case.ts'
import {ask} from './reader.mjs'
import {freeze} from './owner.mjs'

export const load=(folder,file='models')=>JSON.parse(readFileSync(
  new URL('../../../../examples/'+folder+'/'+file+'.json',import.meta.url)))

function inspection(folder,subject){
  return ask({subject,trial:null,branch:null,roles:['record'],publications:load(folder)},'record',null)
}

function queue(){
  const plan=builderPlan(sample)
  const original=['step','step','withhold'].reduce((run,c)=>append(run,c),create(plan))
  const branch=append(fork(original,2),'accept')
  return [original,branch].map((run,i)=>{
    const identity={subject:'stdo-builder@2/take-up',branch:i?'alternative':'original'}
    const replay=restore(structuredClone(run),plan)
    const events=replay.events.map(e=>({...identity,id:'tick-'+e.tick,order:e.tick,kind:e.kind,actor:e.actor,
      source:e.source,clock:'queue',at:e.tick,effective:e.tick,causes:['tick-'+e.cause],visible:[]}))
    return ask({...identity,protocol:{type:'observed/1'},trial:plan.review,through:3,clocks:{queue:'tick'},roles:['record'],
      inputs:[{id:'tick-0',at:0,source:plan.review}],complete:true,events},'record',3)
  })
}

export const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(3))
function shipment(){
  const {finish,early,cutoff,entry,accepted}=extract(load('oil-power'))
  const identity={subject:'oil-terminal@1/finish',branch:'original'}
  const stops=[finish,early,cutoff,entry,accepted].map(s=>minute(s.time))
  const roles=['Reviewer','Operator']
  const events=[finish,entry,accepted].map((p,i)=>{
    const at=minute(p.time)
    return {...identity,id:p.item,kind:['transfer','recording','acceptance'][i],order:i+1,
      actor:['Operator','Ledger','Reviewer'][i],source:p.model+'@'+p.revision+'/'+p.item,
      clock:'terminal',at,effective:at,causes:[['manifest',finish.item,entry.item][i]],visible:roles,
      known:{Operator:at,Reviewer:Math.max(at,minute(entry.time))}}
  })
  const history={...identity,protocol:{type:'observed/1'},trial:'Shipment-42',roles,events,through:stops.at(-1),complete:true,
    inputs:[{id:'manifest',at:0,source:finish.evidence}],clocks:{terminal:'local-minute'}}
  return stops.flatMap(at=>roles.map(role=>ask(history,role,at)))
}

let queries
export function transfers(){
  return queries??=freeze([
    inspection('stdo','stdo-method@2/work-authority'),
    inspection('build-chain','builder@2/require'),
    inspection('project-recovery','transfer@1/choose'),
    ...queue(),...shipment()
  ].map((q,i)=>({...q,request:{...q.request,id:'transfer-'+i}})))
}

import type {Event,Run} from './contract.ts'
import {inspect} from './state.ts'

function describe({subject,kind}:Event){
  switch(kind){
    case 'checked':return subject+' passed the simulated checks.'
    case 'requested':return subject+' needs the owner’s answer.'
    case 'withheld':return 'No answer given. '+subject+' keeps its slot.'
    case 'accepted':return 'The owner accepted '+subject+' in the simulation.'
    case 'completed':return subject+' finished. Its slot is still held.'
    case 'released':return subject+' released its slot.'
    case 'eligible':return subject+' is eligible. No work started.'
    case 'code-edited':return 'Code changed. The requirements answer stands. Check the new result.'
    case 'requirements-edited':return 'Requirements changed. The earlier answer no longer applies.'
    case 'confirmed':return 'The owner agreed to the revised requirements. Check the new result.'
  }
}
export function project(run:Run,tick=run.events.length){
  const {plan:p}=run
  const state=inspect(run,tick)
  const lines=run.events.slice(0,tick).map(event=>({...event,text:describe(event)}))
  return {...state,lines,active:p.active,waiting:p.waiting,limit:p.capacity.value,
    reason:state.eligible?'The scheduler found room.':state.used<p.capacity.value?
      'A slot is free. The scheduler must still select '+p.waiting+'.':
      p.active+' holds the only slot. '+p.waiting+' must wait.'}
}
export function withCapacity(run:Run,tick=run.events.length){
  const view=project(run,tick)
  return {...view,spare:view.limit-view.used}
}

// Only return the fact, never a later recording or another role's visibility.
type Observation={at:string,recorded:string,known:Record<string,string|undefined>,value:string}
const validTime=(s:string)=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s)
export function visibleAt(records:Observation[],role:string,asOf:string){
  return records.flatMap(r=>{
    const known=Object.hasOwn(r.known,role)&&r.known[role]
    return known&&[asOf,r.at,known].every(validTime)&&r.at<=asOf&&known<=asOf?[r.value]:[]
  })
}

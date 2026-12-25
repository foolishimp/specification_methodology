// Finite, deterministic queue. There is no handler for external effects.
import type {Choice,Event,Run} from './contract.ts'
import {inspect} from './state.ts'

export function next(run:Run,choice:Choice):Event{
  const {plan:p}=run,{status,choices,tick,used}=inspect(run)
  if(!choices.includes(choice))throw Error('Cannot '+choice+' at '+status)
  function event(kind:Event['kind'],actor:string,source:string,subject=p.active):Event{
    return {tick:tick+1,cause:tick,kind,actor,choice,subject,source}
  }
  switch(choice){
    case 'requirements':return event('requirements-edited','Modeller',p.sources.standing)
    case 'code':return event('code-edited','Modeller',p.sources.standing)
    case 'confirm':return event('confirmed',p.authority,p.sources.standing)
    case 'withhold':return event('withheld',p.authority,p.sources.decide)
    case 'accept':return event('accepted',p.authority,p.sources.decide)
    case 'step':
      if(used<p.capacity.value)return event('eligible','Scheduler',p.sources.select,p.waiting)
      if(status==='working')return event('checked',p.checker,p.sources.check)
      if(status==='checked')return event('requested','Scheduler',p.sources.decide)
      if(status==='accepted')return event('completed','Scheduler',p.sources.finish)
      if(status==='completed')return event('released','Scheduler',p.sources.select)
      throw Error('No enabled transition')
  }
}

// Public event fold. Views and transition rules consume the same state contract.
import type {Choice,Event,Run} from './contract.ts'

type Phase='working'|'checked'|'decision'|'held'|'accepted'|'completed'|'released'|'eligible'|'requirements'
const phases:Record<Event['kind'],Phase>={
  checked:'checked',requested:'decision',withheld:'held',accepted:'accepted',completed:'completed',
  released:'released',eligible:'eligible','code-edited':'working','requirements-edited':'requirements',confirmed:'working'
}

export function inspect({plan,events}:Run,tick=events.length){
  if(!Number.isInteger(tick)||tick<0||tick>events.length)throw Error('Unknown event')
  const last=events[tick-1]
  const phase:Phase=last?phases[last.kind]:'working'
  const eligible=phase==='eligible'
  const used=events.slice(0,tick).some(e=>e.kind==='released')?0:1
  const status=tick===plan.bound&&!eligible?'limit' as const:phase
  const choices:Choice[]=[]
  switch(status){
    case 'working':case 'checked':case 'completed':case 'released':choices.push('step');break
    case 'decision':choices.push('accept','withhold');break
    case 'accepted':choices.push('step','requirements','code');break
    case 'requirements':choices.push('confirm');break
  }
  return {tick,status,used,eligible,standing:phase!=='requirements',choices}
}

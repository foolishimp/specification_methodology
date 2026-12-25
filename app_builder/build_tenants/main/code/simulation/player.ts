import {z} from 'zod'
import type {Choice,Plan,Run} from './contract.ts'
import {append,create,difference,fork,restore} from './history.ts'
import {inspect} from './state.ts'

type Track='original'|'branch'
type Player={
  original:Run,branch:{at:number,run:Run}|null,track:Track,cursor:number,playing:boolean,generation:number
}
export type Action=
  |{type:'play'|'pause'|'step'|'discard'}
  |{type:'tick',generation:number}
  |{type:'fork',at?:number}
  |{type:'seek',at:number}
  |{type:'track',name:Track}
  |{type:'choose',choice:Choice}

export function start(plan:Plan):Player{
  return {original:create(plan),branch:null,track:'original',cursor:0,playing:false,generation:0}
}
export const selected=(s:Player)=>s.track==='branch'&&s.branch?s.branch.run:s.original
export const canStep=(s:Player)=>s.cursor<selected(s).events.length||
  inspect(selected(s)).choices.includes('step')

export function update(s:Player,m:Action):Player{
  if(m.type==='tick'&&(!s.playing||s.generation!==m.generation))return s
  const stopped={...s,playing:false,generation:s.generation+1}
  const run=selected(s)
  switch(m.type){
    case 'pause':return stopped
    case 'play':return {...stopped,playing:canStep(s)}
    case 'seek':
      return Number.isInteger(m.at)&&m.at>=0&&m.at<=run.events.length?{...stopped,cursor:m.at}:stopped
    case 'fork':{
      const at=m.at??s.cursor
      if(s.branch||at>s.cursor)return stopped
      return {...stopped,track:'branch',branch:{at,run:fork(s.original,at)},cursor:at}
    }
    case 'discard':return {...stopped,track:'original',branch:null,cursor:s.original.events.length}
    case 'track':
      if(!s.branch)return stopped
      return {...stopped,track:m.name,cursor:(m.name==='original'?s.original:s.branch.run).events.length}
    case 'tick':case 'step':case 'choose':{
      const choice=m.type==='choose'?m.choice:'step'
      if(s.cursor<run.events.length){
        if(choice!=='step')return stopped
        const next={...stopped,cursor:s.cursor+1}
        return {...next,playing:m.type==='tick'&&canStep(next)}
      }
      if(s.track==='original'&&choice!=='withhold'&&choice!=='step')return stopped
      if(!inspect(run).choices.includes(choice))return stopped
      const changed=append(run,choice)
      const next={...stopped,cursor:changed.events.length}
      if(next.track==='branch'&&next.branch)next.branch={...next.branch,run:changed}
      else next.original=changed
      return {...next,playing:m.type==='tick'&&canStep(next)}
    }
  }
}

const position=z.int().min(0).max(64)
const Saved=z.strictObject({
  format:z.literal('play/1'),original:z.unknown(),branch:z.strictObject({at:position,run:z.unknown()}).nullable(),
  track:z.enum(['original','branch']),cursor:position
})
export function save({original,branch,track,cursor}:Player){
  return JSON.stringify({format:'play/1',original,branch,track,cursor})
}
export function openRun(json:string,plan:Plan):Player{
  if(json.length>128000)throw Error('Run too large')
  const data=Saved.parse(JSON.parse(json))
  const original=restore(data.original,plan)
  if(original.events.some(e=>e.choice!=='step'&&e.choice!=='withhold'))throw Error('Invalid original')
  const branch=data.branch&&{at:data.branch.at,run:restore(data.branch.run,plan)}
  if(branch){
    const {at,run}=branch
    if(original.implementation.id!==run.implementation.id||difference(fork(original,at),fork(run,at))!==null)
      throw Error('Branch does not match its parent')
  }else if(data.track==='branch')throw Error('Missing branch')
  const s={...data,original,branch,playing:false,generation:0}
  inspect(selected(s),s.cursor)
  return s
}

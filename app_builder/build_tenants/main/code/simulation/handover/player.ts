import {z} from 'zod'
import {example,Event,execute,normal,Plan,type Choice} from './model.ts'
import pin from './pin.json' with {type:'json'}

const position=z.int().min(0).max(7)
const history=Event.array().max(7)
const Saved=z.strictObject({
  format:z.literal('handover/1'),rules:z.literal(pin.digest),example:z.unknown(),
  original:history,branch:z.strictObject({at:position,plan:Plan,events:history}).nullable(),
  track:z.enum(['original','branch']),cursor:position
})
type Session=Pick<z.infer<typeof Saved>,'original'|'branch'|'track'|'cursor'>&{playing:boolean,generation:number}
export type Action={type:'pause'|'play'|'step'|'discard'}|{type:'tick',generation:number}|
  {type:'seek',at:number}|{type:'track',name:Session['track']}|{type:'fork',plan:Plan}|{type:'act',choice:Choice}
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b)
const commands=(events:Session['original'])=>events.map(e=>e.choice)

export function start():Session{
  return {original:[],branch:null,track:'original',cursor:0,playing:false,generation:0}
}
function selected(s:Session){
  return s.branch&&s.track==='branch'?s.branch:{plan:normal,events:s.original}
}
export function view(s:Session){
  const {plan,events}=selected(s)
  const shown=execute(plan,commands(events.slice(0,s.cursor)))
  const end=events.length
  return {...shown,plan,end,replay:s.cursor<end,canStep:s.cursor<end||shown.choices.includes('step')}
}

export function compare(s:Session){
  if(!s.branch||s.cursor!==selected(s).events.length)return null
  const original=execute(normal,commands(s.original))
  const branch=execute(s.branch.plan,commands(s.branch.events))
  const a=original.events,b=branch.events
  const difference=a.slice(0,b.length).findIndex((event,i)=>!same(event,b[i]))
  return {original,branch,first:difference<0?null:difference+1,at:s.branch.at}
}

// Carry only common events known to precede the changed input. Even a
// delivery-only experiment requires its own explicit simulated decision.
function prefix(original:Session['original'],plan:Plan){
  const limit=plan.workers!==normal.workers?1:plan.retain!==normal.retain||plan.available!==normal.available?2:4
  return Math.min(limit,original.length)
}
export function update(s:Session,m:Action):Session{
  if(m.type==='tick'&&(!s.playing||m.generation!==s.generation))return s
  const paused={...s,playing:false,generation:s.generation+1}
  const {plan,events}=selected(s)
  switch(m.type){
    case 'pause':return paused
    case 'play':return {...paused,playing:view(s).canStep}
    case 'seek':return position.safeParse(m.at).success&&m.at<=events.length?{...paused,cursor:m.at}:paused
    case 'fork':{
      if(s.branch)return paused
      const next=Plan.parse(m.plan)
      const at=Math.min(s.cursor,prefix(s.original,next))
      return {...paused,track:'branch',cursor:at,branch:{at,plan:next,events:s.original.slice(0,at)}}
    }
    case 'track':return s.branch?{...paused,track:m.name,cursor:(m.name==='original'?s.original:s.branch.events).length}:paused
    case 'discard':return {...paused,branch:null,track:'original',cursor:s.original.length}
    case 'step':case 'tick':case 'act':{
      const choice=m.type==='act'?m.choice:'step'
      const next={...paused,cursor:s.cursor+1}
      if(s.cursor<events.length){
        if(choice!=='step')return paused
      }else{
        if(!view(s).choices.includes(choice))return paused
        const trial=execute(plan,[...commands(events),choice])
        if(next.track==='branch'&&next.branch)next.branch={...next.branch,events:trial.events}
        else next.original=trial.events
      }
      return {...next,playing:m.type==='tick'&&view(next).canStep}
    }
  }
}

export function save({original,branch,track,cursor}:Session){
  return JSON.stringify({format:'handover/1',rules:pin.digest,example,original,branch,track,cursor})
}
export function openRun(file:string):Session{
  if(file.length>128000)throw Error('Handover exceeds size limit')
  const data=Saved.parse(JSON.parse(file))
  if(!same(data.example,example))throw Error('Different G7 case')
  const {original,branch,track,cursor}=data
  if(!same(original,execute(normal,commands(original)).events))throw Error('Different original')
  if(branch){
    const {at,plan,events}=branch
    if(at>prefix(original,plan)||!same(original.slice(0,at),events.slice(0,at))||
       !same(events,execute(plan,commands(events)).events))throw Error('Invalid handover branch')
  }else if(track==='branch')throw Error('Missing handover branch')
  const result={...start(),original,branch,track,cursor}
  if(cursor>selected(result).events.length)throw Error('Missing handover event')
  return result
}

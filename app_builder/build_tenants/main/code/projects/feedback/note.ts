import type {Host} from '../host.ts'
import type {Pin,Ref} from '../model.ts'
import {recovery} from '../state.ts'

type Destination=Pin|Ref|null
export type ReplayNote={
  track:'original'|'branch',step:number,
  difference:{step:number,original:Destination,branch:Destination}|null
}
function identify(p:Destination){
  if(!p)return 'Project overview'
  return 'Model '+JSON.stringify(p.model)+' · revision '+JSON.stringify(p.revision)
    +('item' in p?' · Item '+JSON.stringify(p.item):'')
}

// Capture only the visible location. Never copy the host, search terms or model content.
export function context({project,shelf,place}:Host,build:string|null,replay?:ReplayNote){
  const id=build&&/^[0-9a-f]{12}$/.test(build)?build:'unknown'
  const lines=['Multiverse PoC · Build '+id+' · Feedback 1']
  if(!project)return [...lines,'Projects shelf'].join('\n')
  lines.push('Project '+JSON.stringify(project.id))
  if(replay)lines.push('Replay · '+(replay.track==='original'?'Original':'Branch')+' · step '+replay.step)
  if(!project.members.length)return [...lines,'Choose models'].join('\n')
  const {active,selection,query,layer}=project.view
  const pin=selection??active
  const action=query.trim()?'Search results':selection?(place==='evidence'?'Evidence':'Item')
    :active?'Model overview':'Project overview'
  lines.push((layer==='map'?'Map':'List')+' · '+action)
  if(pin){
    lines.push(identify(active))
    if(selection)lines.push('Item '+JSON.stringify(selection.item))
    if(recovery(project,shelf.catalog,pin))lines.push('Unavailable in this project')
  }
  const diff=replay?.difference
  if(diff)lines.push('First difference at step '+diff.step,'Original · '+identify(diff.original),'Branch · '+identify(diff.branch))
  return lines.join('\n')
}

export type Draft={context:string,note:string}
export function preview(draft:Draft){
  return draft.context+(draft.note?'\n\n'+draft.note:'')
}
export type Msg={type:'open',here:string,resume?:Draft|null}|{type:'edit',note:string}|{type:'clear'|'close'|'copy'|'select'}
  |{type:'receipt',id:number,ok:boolean}
type Cmd={kind:'open'|'focus'|'restore'|'select'}|{kind:'copy',id:number,text:string}
type State={
  here:string|null,draft:Draft|null,serial:number,cmd:Cmd|null,
  outcome:'idle'|'pending'|'manual'|'copied'|'selected'
}
export const empty:State={here:null,draft:null,serial:0,cmd:null,outcome:'idle'}

export function update(s:State,msg:Msg):State{
  const next={...s,cmd:null}
  if(msg.type==='open'){
    const saved=msg.resume===undefined?s.draft:msg.resume
    const draft=saved?.note?saved:{context:msg.here,note:''}
    return {...next,draft,here:msg.here,outcome:'idle',cmd:{kind:'open'}}
  }
  if(!s.here||!s.draft)return next
  switch(msg.type){
    case 'edit':return {...next,draft:{...s.draft,note:msg.note},outcome:'idle'}
    case 'clear':return {...next,draft:{context:s.here,note:''},outcome:'idle',cmd:{kind:'focus'}}
    case 'close':return {...next,here:null,outcome:'idle',cmd:{kind:'restore'}}
    case 'select':return {...next,outcome:'selected',cmd:{kind:'select'}}
    case 'copy':{
      if(!s.draft.note.trim()||s.outcome==='pending')return next
      const id=s.serial+1
      return {...next,serial:id,outcome:'pending',cmd:{kind:'copy',id,text:preview(s.draft)}}
    }
    case 'receipt':
      if(s.outcome!=='pending'||s.serial!==msg.id)return next
      return msg.ok?{...next,outcome:'copied'}:{...next,outcome:'manual',cmd:{kind:'select'}}
  }
}

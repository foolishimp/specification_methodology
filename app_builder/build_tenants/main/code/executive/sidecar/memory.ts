// One personal inspection per verified application project. No session or transport fields.
import {z} from 'zod'
import {Display,openPlace,savePlace,type Visit} from '../trace/trace.ts'
import type {Verified} from './launcher.ts'

export type Project=Pick<Verified,'workspace'|'sha'>
const Record=z.strictObject({
  format:z.literal('multiverse.private-trace/1'),project:z.string(),sha:z.string(),
  review:z.string(),step:z.string().nullable(),display:Display,place:z.string()
})

export function decode({workspace,sha}:Project,raw:string):Visit{
  const data=Record.parse(JSON.parse(raw))
  if(data.project!==workspace.id||data.sha!==sha)throw Error('different file')
  const review=workspace.applications.flatMap(h=>h.reviews).find(r=>r.id===data.review)
  if(!review)throw Error('missing review')
  return {trace:openPlace(review,data.step,data.place),display:data.display}
}

export function encode(project:Project,{trace,display}:Visit){
  const raw=JSON.stringify({format:'multiverse.private-trace/1',project:project.workspace.id,sha:project.sha,
    review:trace.id,step:trace.step,place:savePlace(trace),display})
  decode(project,raw)
  return raw
}

export type Command={type:'check'}|{type:'resume'|'forget',expected:string}
  |{type:'remember',expected:string|null,value:string}
export type Result={status:'ok'|'failed'|'changed',raw:string|null}|{status:'unknown'}
export type Memory={
  raw?:string|null,saved?:Visit,problem?:string,cmd?:Command,
  confirming?:boolean,notice?:string,remembered?:boolean,open?:Visit
}
export type Message={type:'check'|'resume'|'forget'|'confirm'|'cancel'|'close'}
  |{type:'remember',visit:Visit}|{type:'observed',cmd:Command,result:Result}
export const initial:Memory={cmd:{type:'check'}}

function observed(project:Project,raw:string|null):Memory{
  if(raw===null)return {raw}
  try{return {raw,saved:decode(project,raw)}}
  catch(e){
    return {raw,problem:e instanceof Error&&e.message==='different file'?
      'This place belongs to a different file with the same project ID. Open the original file to resume.':
      'Cannot verify this place. Keep exploring from the project start or forget the damaged place.'}
  }
}

export function reduce(project:Project,s:Memory,m:Message):Memory{
  if(m.type==='close')return {...s,open:undefined}
  if(m.type==='observed'){
    if(m.cmd!==s.cmd)return s
    const {result,cmd}=m
    if(result.status==='unknown')return {open:s.open,notice:cmd.type==='check'?
      'Cannot read private places. Check browser permissions or copy a place manually in Trace.':
      'Result unconfirmed. Check the saved place before trying again.'}
    const next={...observed(project,result.raw),open:s.open}
    if(result.status==='changed')return {...next,notice:'Place changed in another tab. Check the current place before continuing.'}
    if(result.status==='failed')return {...next,notice:cmd.type==='forget'?
      'Removal failed. Your place is still saved.':'Save failed. Check storage permissions and free space.'}
    if(cmd.type==='resume')return {...next,open:next.saved}
    if(cmd.type==='forget')return {...next,notice:'Place forgotten.'}
    if(cmd.type==='remember')return {...next,remembered:true}
    return next
  }
  if(s.cmd)return s
  switch(m.type){
    case 'check':return {...s,confirming:false,cmd:{type:'check'}}
    case 'resume':return s.saved&&s.raw&&!s.open?{...s,cmd:{type:'resume',expected:s.raw}}:s
    case 'forget':return s.raw!=null?{...s,confirming:true,remembered:false,notice:undefined}:s
    case 'cancel':return {...s,confirming:false}
    case 'confirm':return s.confirming&&s.raw!=null?{...s,confirming:false,cmd:{type:'forget',expected:s.raw}}:s
    case 'remember':
      if(s.raw===undefined||s.problem||s.confirming)return s
      try{return {...s,cmd:{type:'remember',expected:s.raw,value:encode(project,m.visit)}}}
      catch{return {...s,remembered:false,notice:'Cannot verify this visit. Your previous place is unchanged.'}}
  }
}

// Perform under one exclusive lock for the local key. A write exception alone
// cannot establish the outcome. Read the same owner before reporting it.
export type Store=Pick<Storage,'getItem'|'setItem'|'removeItem'>
export function access(store:Store,key:string,cmd:Command):Result{
  try{
    const before=store.getItem(key)
    if(cmd.type==='check')return {status:'ok',raw:before}
    if(before!==cmd.expected)return {status:'changed',raw:before}
    if(cmd.type==='resume')return {status:'ok',raw:before}
    const value=cmd.type==='remember'?cmd.value:null
    try{
      if(value===null)store.removeItem(key)
      else store.setItem(key,value)
    }catch{/* Verify even when the browser reports an error. */}
    const raw=store.getItem(key)
    if(raw===value)return {status:'ok',raw}
    return raw===before?{status:'failed',raw}:{status:'unknown'}
  }catch{return {status:'unknown'}}
}

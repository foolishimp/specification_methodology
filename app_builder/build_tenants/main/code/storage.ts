import { Library, empty, same } from './contracts.ts'
import type { Cmd, Msg, Recovery } from './state.ts'
import { sameTrace } from './trade.ts'

export const storageKey='stdo.world-model-preview.G7.1'
export type Store=Pick<Storage,'getItem'|'setItem'>
function inspect(store:Store):{data:Library|undefined;recovery?:Recovery}{
  try{
    const raw=store.getItem(storageKey)
    if(raw===null)return {data:empty()}
    const data=Library.parse(JSON.parse(raw))
    const excluded=new Set(data.runs.filter(r=>!sameTrace(r)).map(r=>r.id))
    if(!excluded.size)return {data}
    // A linked decision and its source must remain together.
    for(const run of data.runs){
      if(run.observes&&(excluded.has(run.id)||excluded.has(run.observes))){
        excluded.add(run.id)
        excluded.add(run.observes)
      }
    }
    // Parents have smaller IDs. Quarantine dependent forks, including nested copies.
    for(const run of [...data.runs].sort((a,b)=>a.id-b.id)){
      if(run.fork&&excluded.has(run.fork.from))excluded.add(run.id)
    }
    const runs=data.runs.filter(r=>!excluded.has(r.id))
    return {data:{...data,runs},recovery:{raw,ids:[...excluded]}}
  }catch{return {data:undefined}}
}

// Handoff and ordinary writes require a fully verified snapshot.
export function read(store:Store):Library|undefined {
  const snapshot=inspect(store)
  return snapshot.recovery?undefined:snapshot.data
}

export function observe(cmd:Extract<Cmd,{kind:'save'|'read'}>,store:Store):Msg{
  const before=inspect(store)
  if(cmd.kind==='read')return {type:'loaded',...before}
  const {request}=cmd, id=request.id
  const conflict:Msg={type:'result',id,outcome:'not_effected',conflict:true,reason:'Local records changed or cannot be verified. Reopen the library before saving.'}
  if(!same(before.data,request.before)||before.recovery?.raw!==request.archive)return conflict
  if(request.action==='restore'){
    const raw=before.recovery?.raw
    if(!raw)return conflict
    const key=storageKey+'.archive.'+request.next.serial
    try{
      const backup=store.getItem(key)
      if(backup===null)store.setItem(key,raw)
      if(store.getItem(key)!==raw||store.getItem(storageKey)!==raw)return conflict
    }catch{
      return {type:'result',id,outcome:'not_effected',reason:'Could not verify the archive. Check browser storage space. The active library is unchanged.'}
    }
  }
  try{store.setItem(storageKey,JSON.stringify(request.next))}catch{
    return {type:'result',id,outcome:'not_effected',reason:'Local save failed. Check browser storage space.'}
  }
  return {type:'result',id,outcome:same(read(store),request.next)?'completed':'completion_unknown'}
}

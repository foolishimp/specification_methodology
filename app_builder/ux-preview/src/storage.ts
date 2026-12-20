import { Library, empty, same } from './contracts.ts'
import type { Cmd, Msg } from './state.ts'
import { sameTrace } from './trade.ts'

export const storageKey='stdo.world-model-preview.G7.1'
export type Store=Pick<Storage,'getItem'|'setItem'>
export function read(store:Store):Library|undefined {
  try{
    const raw=store.getItem(storageKey)
    if(raw===null)return empty()
    const data=Library.parse(JSON.parse(raw))
    return data.runs.every(sameTrace)?data:undefined
  }catch{return undefined}
}

export function observe(cmd:Extract<Cmd,{kind:'save'|'read'}>,store:Store):Msg{
  const before=read(store)
  if(cmd.kind==='read')return {type:'loaded',data:before}
  const {request}=cmd, id=request.id
  if(!same(before,request.before))return {type:'result',id,outcome:'not_effected',conflict:true,reason:'Local records changed or cannot be verified. Reopen the library before saving.'}
  try{store.setItem(storageKey,JSON.stringify(request.next))}catch{
    return {type:'result',id,outcome:'not_effected',reason:'Local save failed. Check browser storage space.'}
  }
  return {type:'result',id,outcome:same(read(store),request.next)?'completed':'completion_unknown'}
}

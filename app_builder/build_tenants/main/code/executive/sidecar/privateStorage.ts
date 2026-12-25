// The profile boundary and lock discipline are identical for all private keys.
import {useCallback,useEffect,useState} from 'react'
import {access,type Command,type Result,type Store} from './memory.ts'
import {surface} from './interchange.ts'

export const persistent=surface==='browser'&&location.protocol==='http:'&&location.hostname==='127.0.0.1'&&
  !!document.querySelector('meta[name="mv-profile"][content="dedicated"]')
const local=new Map<string,string>()
const temporary:Store={getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)}
export const owner=persistent?'this browser profile':'this page until you close or reload it'

type Observed={type:'observed',cmd:Command,result:Result}
export function useStoredCommand(key:string,cmd:Command|undefined,send:(m:Observed)=>void){
  useEffect(()=>{
    if(!cmd)return
    let live=true
    const observe=(result:Result)=>{
      if(live)send({type:'observed',cmd,result})
    }
    if(!persistent)observe(access(temporary,key,cmd))
    else if(!navigator.locks)observe({status:'unknown'})
    else void navigator.locks.request(key,{ifAvailable:true},lock=>{
      if(live)observe(lock?access(window.localStorage,key,cmd):{status:'unknown'})
    }).catch(()=>observe({status:'unknown'}))
    return ()=>{live=false}
  },[key,cmd,send])
}

type Request={cmd:Command,message?:string,done?:(raw:string|null)=>void}
type State={raw?:string|null,notice?:string,pending?:Request}
const initial:State={pending:{cmd:{type:'check'}}}

export function useLocalRecord(key:string){
  const [{raw,pending,notice},set]=useState(initial)
  const observe=useCallback(({cmd,result}:Observed)=>{
    if(!pending||pending.cmd!==cmd)return
    if(result.status==='unknown'){
      set({notice:cmd.type==='check'?'Storage unavailable. Check browser permissions.':
        'Result unconfirmed. Check storage before trying again.'})
      return
    }
    set({raw:result.raw,notice:result.status==='changed'?'Changed in another tab. Check the current value.':
      result.status==='failed'?'Change failed. The previous value is intact.':pending.message})
    if(result.status==='ok')pending.done?.(result.raw)
  },[pending])
  useStoredCommand(key,pending?.cmd,observe)
  function request(cmd:Command,message?:string,done?:Request['done']){
    set(s=>s.pending?s:{raw:s.raw,pending:{cmd,message,done}})
  }
  return {raw,busy:!!pending,notice:pending?'Checking…':notice,request}
}

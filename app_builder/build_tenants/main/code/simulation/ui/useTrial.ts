import {useState} from 'react'

type Clock={cursor:number,generation:number,playing:boolean}

// Only the action that advanced this prefix can request a new movement.
// Camera and overlay changes do not dispatch. Restoring invalidates old ticks.
export function useTrial<S extends Clock,A extends {type:string}>(start:()=>S,update:(s:S,a:A)=>S,forward:(a:A)=>boolean){
  const [{s,motion},set]=useState<{s:S,motion:number|null}>(()=>({s:start(),motion:null}))
  function send(action:A){
    set(frame=>{
      const next=update(frame.s,action)
      if(next===frame.s)return frame
      const stepped=(action.type==='step'||action.type==='tick')&&next.cursor===frame.s.cursor+1
      return {s:next,motion:stepped||forward(action)?next.generation:null}
    })
  }
  function replace(next:S){
    set(frame=>({s:{...next,playing:false,generation:frame.s.generation+1},motion:null}))
  }
  return {s,motion,send,replace}
}

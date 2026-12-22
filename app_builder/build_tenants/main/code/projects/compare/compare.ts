import {key,type Model} from '../model.ts'
import {describer,type Replay} from '../play/route.ts'
import type {Project,View} from '../state.ts'

const destination=(view:View)=>view.selection??view.active
function identity(view:View){
  const target=destination(view)
  return target?key(target):null
}

export function compare(original:Project,branch:Project,catalog:readonly Model[]){
  const visit=(p:Project,i:number)=>i===p.trail.length?p.view:p.trail[i]
  const describeOriginal=describer(original,catalog),describeBranch=describer(branch,catalog)
  const end=Math.min(original.trail.length,branch.trail.length)
  // Match visits in order, including repeats. A missing source blocks the comparison.
  for(let index=0;index<=end;index++){
    const a=visit(original,index),b=visit(branch,index)
    const left=describeOriginal(a),right=describeBranch(b)
    if(left.problem||right.problem)return {kind:'unavailable',index,left,right} as const
    if(identity(a)!==identity(b)){
      return {kind:'different',index,left,right,original:destination(a),branch:destination(b)} as const
    }
  }
  const index=end+1
  return original.trail.length===branch.trail.length?{kind:'same',index} as const
    :{kind:'end',index,shorter:original.trail.length===end?'Original':'Branch'} as const
}

export type Comparison=ReturnType<typeof compare>
export function observation(track:Replay['track'],index:number,result:Comparison|null){
  const difference=result?.kind==='different'
    ?{step:result.index+1,original:result.original,branch:result.branch}:null
  return {track,step:index+1,difference}
}

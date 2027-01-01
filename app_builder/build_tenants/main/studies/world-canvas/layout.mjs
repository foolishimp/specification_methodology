// The tree belongs to the observer. The Lean projection supplies permitted
// destinations and limits. The host must check current access before copying.
import projection from '../../design/editor/controls.json' with {type:'json'}

export const {slots,divider}=projection.rules
export const clamp=value=>Math.min(divider.max,Math.max(divider.min,Math.round(value)))
export const leaves=t=>typeof t==='string'?[t]:[...leaves(t.a),...leaves(t.b)]
export const nextPane=t=>projection.rules.next[leaves(t).sort().join('')]
export function replace(t,id,replacement){
  if(typeof t==='string')return t===id?replacement:t
  const a=replace(t.a,id,replacement),b=replace(t.b,id,replacement)
  return a&&b?{...t,a,b}:a||b
}
export function resize(t,path,ratio){
  if(typeof t==='string')return t
  if(!path)return {...t,ratio:clamp(ratio)}
  const side=path[0]
  return {...t,[side]:resize(t[side],path.slice(1),ratio)}
}

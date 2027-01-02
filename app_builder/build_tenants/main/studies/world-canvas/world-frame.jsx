import {useLayoutEffect,useRef} from 'react'
import {ArrowUp,ChevronRight,Maximize2} from 'lucide-react'
import {build} from '../../code/observation/editor.mjs'
import {resolveCanvas} from './visits.mjs'
import {targetKey} from './tuning.mjs'
import {layout} from './operations.jsx'

export const frameKey=canvas=>canvas?JSON.stringify([canvas.app,canvas.revision,...canvas.path]):'root'
export const parentAt=(canvas,length)=>length?{...canvas,path:canvas.path.slice(0,length)}:undefined

// Rebase just the drawing. Keep the outer application's resolved wires,
// operation identities and trace so two uses of a model remain distinct.
export function worldFrame(root,canvas,centres){
  const scope=canvas&&resolveCanvas(root,canvas)
  if(canvas&&!scope)return {source:root,missing:true}
  let source=root
  if(scope){
    const {owner,unit,key}=scope
    const content=unit.model.composition
    const graph=layout(owner)
    source=build([{id:owner.id,revision:owner.revision,name:unit.name,
      units:content?.units??[],wires:graph.wires.get(key)??[],origin:owner,prefix:key}])
    if(!content)return {source,scope,nodes:graph.units.get(key)??[]}
  }
  if(Object.keys(centres).length)source=source.positioned((app,unit)=>{
    const p=centres[targetKey(app,unit.id)]
    return p?{...unit,...p}:unit
  })
  return {source,scope}
}

export function OpenWorld({name,open,at}){
  return <button className={'open-world'+(at?' on-site':'')} aria-label={'Open '+name+' as canvas'}
    style={at?{left:at.x+85,top:at.y-105}:undefined}
    title={'Open '+name+' as canvas'} onClick={open}><Maximize2/></button>
}

export function WorldTrail({scope,go}){
  const end=useRef(null)
  useLayoutEffect(()=>{const el=end.current;el.scrollLeft=el.scrollWidth},[scope.key])
  const {chain}=scope
  return <div className="world-trail" role="group" aria-label="Canvas path">
    <button aria-label="Parent canvas" title="Parent canvas · Escape" onClick={()=>go(chain.length-1)}><ArrowUp/></button>
    <div ref={end}>
      <button onClick={()=>go(0)} aria-label="Main canvas">Main canvas</button>
      {chain.map((u,i)=><span key={i}><ChevronRight/>{i===chain.length-1?
        <strong aria-current="location" title={u.name}>{u.name}</strong>:
        <button title={u.name} onClick={()=>go(i+1)}>{u.name}</button>}</span>)}
    </div>
  </div>
}

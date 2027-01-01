// Used only by the isolated F08 candidate. All geometry dies with Workspace.
import {useLayoutEffect,useRef,useState} from 'react'
import type {Dispatch} from '../projects/host.ts'
import type {Project} from '../projects/state.ts'

type Capture={target:string,name:string,x:number,y:number,width:number,height:number,viewport:string}
type Result={name:string,focused:boolean,dx?:number,dy?:number}
const viewport=()=>[innerWidth,innerHeight,devicePixelRatio].join('/')
function target(place:string){
  const candidates=Array.from(document.querySelectorAll<HTMLElement>('.pv-work [data-place]'))
    .filter(e=>e.dataset.place===place)
  return candidates.length===1?candidates[0]:null
}

export function useReturnPlace(project:Project,dispatch:Dispatch){
  const saved=useRef(new WeakMap<object,Capture>())
  const action=useRef<{depth:number,origin?:Capture,back?:object}>()
  const [reading,set]=useState<Result>()
  const [visible,toggle]=useState(false)
  const send:Dispatch=message=>{
    if(message.type==='navigate'){
      const depth=project.trail.length
      if(message.msg.type==='back')action.current={depth,back:project.trail.at(-1)}
      else if(message.origin&&['follow','select','open'].includes(message.msg.type)){
        const link=target(message.origin)
        if(link){
          const {x,y,width,height}=link.getBoundingClientRect()
          action.current={depth,origin:{target:message.origin,name:link.innerText,x,y,width,height,viewport:viewport()}}
        }
      }
    }
    dispatch(message)
  }
  useLayoutEffect(()=>{
    const pending=action.current
    action.current=undefined
    toggle(false);set(undefined)
    if(!pending)return
    const {origin,depth,back}=pending
    const here=project.trail.length
    if(origin&&here===depth+1&&project.trail[depth].focus===origin.target)
      saved.current.set(project.trail[depth],origin)
    if(!back||here!==depth-1||project.view!==back)return
    const place=project.view.focus
    const earlier=saved.current.get(back)
    const frame=requestAnimationFrame(()=>{
      const link=target(place)
      const result={name:link?.innerText||'Previous target unavailable',focused:!!link&&link===document.activeElement}
      const rect=link?.getBoundingClientRect()
      if(!rect||!earlier||earlier.target!==place||earlier.viewport!==viewport()||
         earlier.width!==rect.width||earlier.height!==rect.height||earlier.name!==result.name){
        set(result)
      }else set({...result,dx:Math.round(rect.x-earlier.x),dy:Math.round(rect.y-earlier.y)})
    })
    return ()=>cancelAnimationFrame(frame)
  },[project])
  const report=reading&&<div className="return-reading">
    {visible&&<section role="status"><strong>{reading.name}</strong>
      <p>{reading.focused?'Link focused':'Link did not receive focus'}</p>
      <p>{reading.dy===undefined?'Earlier position unknown':
        'Movement · '+reading.dx+' px across · '+reading.dy+' px down'}</p>
    </section>}
    <button className="btn" aria-expanded={visible} onClick={()=>toggle(!visible)}>What came back?</button>
  </div>
  return {send,report}
}

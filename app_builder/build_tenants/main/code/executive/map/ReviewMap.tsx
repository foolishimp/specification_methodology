// A verified review supplies both the canvas and every publication it can resolve.
import {useLayoutEffect,useReducer,useRef,useState} from 'react'
import {ArrowLeft,Layers3,List,Map as MapIcon,PanelRight,X} from 'lucide-react'
import {Inspector,ItemList} from '../../projects/Inspector.tsx'
import {ProjectMap} from '../../projects/Map.tsx'
import type {Active,Message} from '../../projects/host.ts'
import {update,type Msg} from '../../projects/state.ts'
import type {Review} from '../review.ts'
import {LogButton,type NavigationLog} from '../trace/NavigationLog.tsx'
import type {ReviewAction} from '../trace/journal.ts'

type Props={review:Review,step:number}
type State=Active & {focus?:{place:string,scrollY?:number},visit?:ReviewAction}

function initial({review,step}:Props):State{
  const source=review.project
  // The review trail contains the ordered steps. Back belongs to this visit only.
  const view=source.trail[step]??{...source.view,selection:null}
  return {project:{...source,trail:[],view},views:[],confirmedViews:[],confirmed:source,shelf:{catalog:review.models,issues:[],projects:[]},
    name:'',chosen:[],place:'location',dialog:null,notice:null,commands:[],pending:null,uncertain:null,
    sequence:0,reading:false,size:{width:800,height:560}}
}

function navigate(s:State,msg:Msg,origin?:string):State{
  if(msg.type==='add'||msg.type==='keep'||msg.type==='unkeep')return s
  const movement=msg.type==='select'||msg.type==='follow'||msg.type==='open'||msg.type==='overview'
  const {project,error}=update(s.project,s.shelf.catalog,movement?{...msg,fromFocus:origin}:msg)
  const action=msg.type==='view'?msg.patch.layer:msg.type==='retrace'?'back':msg.type
  const requested=msg.type==='select'?msg.ref:msg.type==='follow'?msg.link.to:msg.type==='open'?msg.pin:null
  const target=error?requested:project.view.selection??project.view.active
  const visit:ReviewAction|undefined=action?{type:'map',action,target,refused:!!error}:undefined
  if(error)return {...s,visit,notice:{text:error,error:true}}
  if(msg.type==='view')return {...s,visit,project}
  const {focus,scrollY}=project.view
  return {...s,visit,project,notice:null,drag:undefined,focus:{place:focus,scrollY}}
}

function change(s:State,m:Message):State{
  switch(m.type){
    case 'navigate':return navigate(s,m.msg,m.origin)
    case 'focus':return {...s,focus:{place:m.place}}
    case 'size':return {...s,size:{width:m.width,height:m.height}}
    case 'track':return {...s,drag:m}
    case 'release':return s.drag?.pointer===m.pointer?{...s,drag:undefined}:s
    case 'drag':{
      if(s.drag?.pointer!==m.pointer)return s
      const {x,y}=s.project.view
      return navigate({...s,drag:m},{type:'view',patch:{x:x+m.x-s.drag.x,y:y+m.y-s.drag.y}})
    }
    default:return s
  }
}

function Visit({review,step,close,log}:Props & {close:()=>void,log:NavigationLog}){
  const [s,send]=useReducer(change,{review,step},initial)
  const dialog=useRef<HTMLDialogElement>(null)
  const {focus,project}=s
  const map=project.view.layer==='map'
  useLayoutEffect(()=>{if(s.visit)log.review(s.visit)},[s.visit])
  useLayoutEffect(()=>{
    const el=dialog.current!
    el.showModal()
    return ()=>el.close()
  },[])
  useLayoutEffect(()=>{
    const el=dialog.current?.querySelector('#project-map')
    if(!el)return
    const observer=new ResizeObserver(([{contentRect:{width,height}}])=>send({type:'size',width,height}))
    observer.observe(el)
    return ()=>observer.disconnect()
  },[map])
  useLayoutEffect(()=>{
    if(!focus)return
    const el=dialog.current!
    const list=el.querySelector('#project-list')
    if(list&&focus.scrollY!==undefined)list.scrollTop=focus.scrollY
    const places=Array.from(el.querySelectorAll<HTMLElement>('[data-place]'))
    const target=places.find(t=>t.dataset.place===focus.place)??places.find(t=>t.dataset.place==='location')
    target?.focus({preventScroll:true})
    target?.scrollIntoView({block:focus.place==='evidence'?'start':'nearest',inline:'nearest'})
  },[focus])
  const dispatch=(m:Message)=>{
    if(m.type==='track')dialog.current?.querySelector('#project-map')?.setPointerCapture(m.pointer)
    send(m)
  }
  function show(layer:'list'|'map'){
    send({type:'navigate',msg:{type:'view',patch:{layer}}})
    dialog.current?.querySelector('.pv-work')?.scrollTo(0,0)
  }
  function dismiss(){
    // Release native modal focus before restoring the launcher on pointer dismissal.
    dialog.current?.close()
    close()
  }
  return <dialog ref={dialog} className="mv-map" aria-label="Proposal map"
    onCancel={e=>{e.preventDefault();dismiss()}}>
    <header>
      <div>
        <small>Read only · Revision {review.brief.revision}</small>
        <h2>{review.brief.steps[step]?.title??review.brief.title}</h2>
      </div>
      <LogButton log={log}/>
      <button className="icon" aria-label="Close" onClick={dismiss}><X/></button>
    </header>
    <div className="mv-map-tools">
      <button disabled={!project.trail.length} onClick={()=>send({type:'navigate',msg:{type:'back'}})}>
        <ArrowLeft/>Back
      </button>
      <button data-place="models" disabled={!project.view.active} onClick={()=>send({type:'navigate',
        msg:{type:'overview'},origin:'models'})}><Layers3/>Models</button>
      <div>
        <button aria-pressed={map} onClick={()=>show('map')}><MapIcon/>Map</button>
        <button aria-pressed={!map} onClick={()=>show('list')}><List/>List</button>
      </div>
      <button onClick={()=>send({type:'focus',place:'location'})}><PanelRight/>Details</button>
    </div>
    {s.notice&&<p role="alert">{s.notice.text}</p>}
    <div className="pv-work">
      {map?<ProjectMap s={s} send={dispatch}/>:<ItemList s={s} send={dispatch}/>}
      <Inspector s={s} send={dispatch} readOnly/>
    </div>
  </dialog>
}

export function ReviewMap({review,step,log}:Props & {log:NavigationLog}){
  const button=useRef<HTMLButtonElement>(null)
  const [open,setOpen]=useState(false)
  return <>
    <button ref={button} className="mv-open-map" aria-label="Open map" aria-haspopup="dialog"
      onClick={()=>{log.review('open map');setOpen(true)}}><MapIcon/>Map</button>
    {open&&<Visit key={review.id} review={review} step={step} log={log} close={()=>{
      log.review('close map')
      setOpen(false)
      button.current?.focus()
    }}/>}
  </>
}

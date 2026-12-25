import {useEffect,useRef,useState,type ComponentType,type ReactNode} from 'react'
import {Box,Grid2X2,ChevronLeft,ChevronsLeft,Download,FolderOpen,Layers3,Pause,Play,StepForward,ZoomIn,ZoomOut,X} from 'lucide-react'
import type {Camera} from './Board.tsx'

type Motion={type:'pause'|'play'|'step'}|{type:'tick',generation:number}|{type:'seek',at:number}
type Dispatch=(action:Motion)=>void
export type Scenario='queue'|'shipment'|'handover'|'stacks'
export type PageProps={initialCamera?:Camera,files?:boolean,close?:()=>void,active?:boolean,
  switchTo?:(name:Scenario)=>void,menu?:ComponentType<{pause:()=>void}>}

export function usePlayback(playing:boolean,generation:number,send:Dispatch){
  const dispatch=useRef(send)
  useEffect(()=>{dispatch.current=send})
  useEffect(()=>{
    if(!playing)return
    const pause=()=>{if(document.hidden)dispatch.current({type:'pause'})}
    document.addEventListener('visibilitychange',pause)
    const timer=window.setTimeout(()=>dispatch.current({type:'tick',generation}),1100)
    return ()=>{window.clearTimeout(timer);document.removeEventListener('visibilitychange',pause)}
  },[playing,generation])
}

type ToolbarProps={camera:Camera,setCamera:(c:Camera)=>void,zoom:boolean,magnify:(zoom:boolean)=>void,children:ReactNode}
export function Toolbar({camera,setCamera,zoom,magnify,children}:ToolbarProps){
  return <div className="sy-overlays">{children}
    <div className="sy-cameras" role="group" aria-label="Camera">
      <button aria-pressed={camera==='isometric'} onClick={()=>setCamera('isometric')}><Box/>Isometric</button>
      <button aria-pressed={camera==='top-down'} onClick={()=>setCamera('top-down')}><Grid2X2/>Top down</button>
    </div>
    <button className="sy-zoom" title={zoom?'Show all stations':'Zoom to selection'} aria-label={zoom?'Zoom out':'Zoom in'}
      onClick={()=>magnify(!zoom)}>{zoom?<ZoomOut/>:<ZoomIn/>}</button>
  </div>
}
type TransportProps={tick:number,end:number,playing:boolean,canStep:boolean,send:Dispatch,label:string}
export function Transport({tick,end,playing,canStep,send,label}:TransportProps){
  return <div className="sy-controls">
    <button aria-label="Rewind" title="Rewind to the start" disabled={!tick} onClick={()=>send({type:'seek',at:0})}><ChevronsLeft/></button>
    <button aria-label="Previous step" disabled={!tick} onClick={()=>send({type:'seek',at:tick-1})}><ChevronLeft/></button>
    <button className="sy-primary" disabled={!playing&&!canStep} onClick={()=>send({type:playing?'pause':'play'})}>
      {playing?<Pause/>:<Play/>}{playing?'Pause':'Run'}</button>
    <button disabled={!canStep} onClick={()=>send({type:'step'})}><StepForward/>Step</button>
    <input aria-label="Event position" aria-valuetext={label} type="range" min="0" max={end} value={tick} disabled={!end}
      onChange={e=>send({type:'seek',at:e.target.valueAsNumber})}/>
    <b>{label}</b>
  </div>
}

type ShellProps=PageProps&{scenario:Scenario,copyName?:string,copyLabel?:string,pause:()=>void,serialize:()=>string,restore:(json:string)=>void,children:ReactNode}
export function Shell({scenario,copyName,copyLabel,files,close,pause,serialize,restore,switchTo,menu:Menu,children}:ShellProps){
  const [error,warn]=useState(''),[loading,busy]=useState(false)
  const input=useRef<HTMLInputElement>(null)
  async function load(file:File){
    busy(true)
    try{
      if(file.size>128000)throw Error('Too large')
      restore(await file.text())
      warn('')
    }catch{warn('Cannot verify this run with the current rules. Your open run is unchanged.')}
    finally{busy(false)}
  }
  function download(){
    pause()
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([serialize()],{type:'application/json'}))
    link.download=copyName??{queue:'multiverse-run.json',shipment:'shipment-42.json',handover:'handover.json',stacks:'g7-stacks.json'}[scenario]
    link.click()
    window.setTimeout(()=>URL.revokeObjectURL(link.href),2000)
  }
  return <div className="sy" aria-busy={loading}>
    <div className="sy-head">
      <div className="sy-mark"><Layers3/> Multiverse <i>/</i> Play
        {switchTo&&<select aria-label="Scenario" disabled={loading} value={scenario} onChange={e=>{
          pause();switchTo(e.target.value as Scenario)
        }}>
          <option value="queue">STDO Builder</option><option value="shipment">Oil delivery</option>
          <option value="handover">G7 handover</option>
          <option value="stacks">G7 stacks</option>
        </select>}
      </div>
      <div className="sy-tools">
        <span>{copyName?(copyLabel??'Runner copy'):files?'Simulation only':'Local trial · Closing clears this run'}</span>
        {files&&<>
          {Menu&&<Menu pause={pause}/>}
          <button disabled={loading} onClick={download}><Download/>Save run</button>
          <button disabled={loading||!!copyName} onClick={()=>{pause();input.current?.click()}}><FolderOpen/>Open run</button>
          <input hidden disabled={!!copyName} type="file" ref={input} accept=".json" onChange={e=>{
            const file=e.target.files?.[0];e.target.value=''
            if(file)void load(file)
          }}/>
        </>}
        {close&&<button onClick={close} aria-label={switchTo?'Return to projects':scenario==='stacks'?'Return to application':'Return to review'}><X/></button>}
      </div>
    </div>
    <fieldset className="sy-body" disabled={loading}>
      {error&&<p role="alert">{error}</p>}
      {children}
    </fieldset>
  </div>
}

import {useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Orbit,ChevronLeft,ChevronRight,ChevronUp,ChevronDown,Focus,Pin,Columns2,Sun,Moon} from 'lucide-react'
import {Site} from '../art.jsx'

const root=document.getElementById('root')
const harbour=root.dataset.project==='harbour'
const home=harbour?{x:-1,y:-1,w:3,h:3}:{x:0,y:0,w:4,h:4}
const phases=['Ready','Run terminal','Set wind to 15 kW','Run terminal','Copy terminal','Set copy to 5 kW','Run copy']
const shifts={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
const symbols=[ChevronLeft,ChevronRight,ChevronUp,ChevronDown]

function Pane({name,initial,seen,remember}) {
  const [position,pin]=useState(initial),[frame,setFrame]=useState(home)
  const [before,earlier]=useState()
  const [current,set]=useState(null),[attempt,retry]=useState(0)
  const [selected,pick]=useState(null)
  const serial=useRef(0)
  const key=JSON.stringify([frame,position,before,attempt])
  const snapshot=current?.key===key?current:null
  const {view,status,confirmed}=snapshot?.answer??{}
  const through=confirmed?.through
  const chosen=view?.items.find(p=>p.id===selected)
  useEffect(()=>{
    const controller=new AbortController()
    let timer
    const refresh=async()=>{
      const id=name+'-'+(++serial.current)
      const input={id,position,before,window:frame}
      try{
        const res=await fetch('read?'+encodeURIComponent(JSON.stringify(input)),{
          signal:controller.signal,redirect:'error'})
        if(!res.ok)throw Error()
        const text=await res.text()
        const {request,answer}=JSON.parse(text).reply
        if(controller.signal.aborted)return
        if(request.id!==id || answer.question.position!==position || answer.question.before!==before ||
          JSON.stringify(answer.question.window)!==JSON.stringify(frame))throw Error()
        if(harbour)remember(old=>Math.max(old,answer.confirmed.through))
        set({key,answer,bytes:new TextEncoder().encode(text).length})
        if(position==='latest'&&!answer.confirmed.complete)timer=setTimeout(refresh,160)
      }catch{if(!controller.signal.aborted)set({key,error:true})}
    }
    refresh()
    return ()=>{controller.abort();clearTimeout(timer)}
  },[key])
  const shift=([dx,dy])=>setFrame(f=>({...f,x:f.x+dx,y:f.y+dy}))
  const keyboard=e=>{
    if(shifts[e.key]){e.preventDefault();shift(shifts[e.key])}
    if(e.key==='Home')setFrame(home)
  }
  return <section aria-label={'Window '+name}>
    <div className="tools">
      <strong className="letter">{name}</strong>
      <b>{harbour?position==='latest'?confirmed?.complete?'Complete':'Following':'Pinned':'Static catalogue'}</b>
      {harbour && through>=4 && <button onClick={()=>setFrame(frame.x===1?home:{...home,x:1})}>
        {frame.x===1?'Show terminal':'Show copy'}</button>}
      {harbour&&<button className="push" disabled={through==null} aria-pressed={position!=='latest'}
        onClick={()=>{earlier();pin(position==='latest'?through:'latest')}}><Pin/>{position==='latest'?'Pin here':'Follow'}</button>}
      {!harbour&&<button className="push" onClick={()=>setFrame({...home,x:5})}>Method sections</button>}
    </div>
    {harbour&&<div className="stats">
      <div><small>Command {through??'–'} / {status?.total??'–'}</small><b>{phases[through]??(status?'Updated':'Connecting')}</b></div>
      <div><small>Last run</small><b>{status?.last?(status.last.app==='east'?'Copy':'Terminal')+' · '+status.last.wind:'–'}</b></div>
      <div><small>Last power cost</small><b>{status?.last?.charge??'–'}</b></div>
      <div><small>Last P&amp;L</small><b>{status?.last?.pnl??'–'}</b></div>
    </div>}
    <div className="world" role="group" aria-label="Window map, arrow keys to pan" tabIndex={0}
      onKeyDown={keyboard} aria-busy={!snapshot}
      style={{gridTemplateColumns:'repeat('+frame.w+',1fr)',gridTemplateRows:'repeat('+frame.h+',1fr)'}}>
      {view?.items.map(p=>p.id?<button key={p.id} data-place={p.id} aria-pressed={p.id===selected}
        onClick={()=>pick(p.id)} style={{gridColumn:p.x-frame.x+1,gridRow:p.y-frame.y+1}}>
        <Site skin={p.skin}/><span>{p.title.replaceAll('-',' ')}<small>{p.label}</small></span>
      </button>:<b key={p.x+','+p.y} style={{gridColumn:p.x-frame.x+1,gridRow:p.y-frame.y+1}}>{p.count} sites</b>)}
      {snapshot?.error?<button className="message" onClick={()=>retry(attempt+1)}>Unavailable · Retry</button>:
        view?.items.length===0?<button className="message" onClick={()=>setFrame(home)}>Empty area · Return home</button>:null}
    </div>
    <div className="tools">
      {harbour?<label>Position <select value={position} onChange={e=>{earlier();pin(e.target.value==='latest'?'latest':Number(e.target.value))}}>
        <option value="latest">Follow latest</option>
        {typeof position==='number'&&position>=phases.length&&<option value={position}>Command {position}</option>}
        {phases.map((title,i)=><option key={i} value={i} disabled={i>seen}>{i} · {title}</option>)}
      </select></label>:<span>Window {frame.x}, {frame.y}</span>}
      <div className="pan push">
        {Object.keys(shifts).map((k,i)=>{const Icon=symbols[i]
          return <button key={k} aria-label={'Pan '+k.slice(5).toLowerCase()} onClick={()=>shift(shifts[k])}><Icon/></button>})}
        <button aria-label="Home" onClick={()=>setFrame(home)}><Focus/></button>
      </div>
    </div>
    {harbour&&snapshot?.answer?.page&&<details className="events">
      <summary>Recorded commands · {snapshot.answer.page.start+Number(snapshot.answer.facts.length>0)} to {snapshot.answer.page.end} of {through}</summary>
      <ol start={snapshot.answer.page.start+1}>{snapshot.answer.facts.map(e=><li key={e.id}>{e.kind} · {e.target}</li>)}</ol>
      {snapshot.answer.page.earlier!==null&&<button onClick={()=>{pin(through);earlier(snapshot.answer.page.earlier)}}>Earlier commands</button>}
      {before!==undefined&&<button onClick={()=>earlier()}>Back to command {through}</button>}
    </details>}
    <footer><span>{chosen?chosen.title+' · '+chosen.group+(chosen.appRevision?' · revision '+chosen.appRevision:''):view?.kind==='summary'?'Local summary':'Select a site to inspect'}</span>
      <span>{snapshot?.bytes?(status?status.evaluations+(status.evaluations===1?' run · ':' runs · '):'')+
        view.items.length+(view.items.length===1?' record · ':' records · ')+snapshot.bytes+' B':'—'}</span></footer>
  </section>
}
function Windows(){
  const [split,toggle]=useState(harbour),[dark,theme]=useState(false)
  // Both panes use the same local record grant. Share menu availability only.
  const [seen,remember]=useState(0)
  return <div data-theme={dark?'dark':'light'}>
    <header><Orbit size={34}/><div><small>Multiverse / Local trial</small><h1>{harbour?'Harbour Works':'STDO & Builder'}</h1></div>
      <button className="push" aria-pressed={split} onClick={()=>toggle(!split)}><Columns2/>{split?'Close split':'Split'}</button>
      <button aria-label={dark?'Light mode':'Dark mode'} onClick={()=>theme(!dark)}>{dark?<Sun/>:<Moon/>}</button>
    </header>
    <p>{harbour?'Compare the terminal at 10 kW and 15 kW with its 5 kW copy. Pick a position below each map. Show copy moves the camera east.':
      'Inspect the declared reading lists. Each window asks for its own area. Use Home to return to Builder.'}</p>
    <div className={split?'panels pair':'panels'}><Pane name="A" initial={harbour?'latest':null} {...{seen,remember}}/>
      {split&&<Pane name="B" initial={harbour?1:null} {...{seen,remember}}/>}</div>
  </div>
}
createRoot(root).render(<Windows/>)

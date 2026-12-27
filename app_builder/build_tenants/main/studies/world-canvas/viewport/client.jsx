import {useState,useEffect,useRef,useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Orbit,Layers,Network,ListOrdered,ArrowLeft,ArrowRight,Search,Columns2,Sun,Moon,
  Minus,Plus,Scan,LocateFixed,ChevronRight,GitCompareArrows,Building2,BookOpen,X} from 'lucide-react'
import {Site} from '../art.jsx'
import {zoomAt} from '../candidate/camera.ts'

const modes=[['world','World',Layers],['links','Systems',Network],['trace','Trace',ListOrdered],['find','Find',Search]]
const start={mode:'world',page:0,cam:null,text:''}
const name=p=>p.role?p.title.replaceAll('-',' ').replace(/^./,s=>s.toUpperCase())+' · '+p.role:p.title
const metric=p=>p.count+(p.role?' sections':' references')
const locale=n=>n.toLocaleString('en-US')
const bounds=(p,plan)=>({x:p.x,y:p.y,k:plan?.k??1})
function useWindow(query,retry){
  const key=JSON.stringify(query), token=retry+key
  const [reply,set]=useState({})
  useEffect(()=>{
    const ctl=new AbortController()
    const timer=setTimeout(async()=>{
      try{
        const r=await fetch('read?'+encodeURIComponent(key),{signal:ctl.signal,redirect:'error'})
        if(!r.ok)throw Error()
        const body=await r.text()
        const result=JSON.parse(body)
        if(result.run!==query.run||result.mode!==query.mode||query.id&&result.focus.id!==query.id)throw Error()
        if(!ctl.signal.aborted)set({key:token,result,bytes:new TextEncoder().encode(body).length})
      }catch{if(!ctl.signal.aborted)set({key:token,error:true})}
    },30)
    return ()=>{clearTimeout(timer);ctl.abort()}
  },[token])
  return reply.key===token?reply:{}
}

function World({data,cam,move,go,size,plan}){
  const drag=useRef(null)
  const clamp=c=>({...c,x:Math.max(-1e7,Math.min(1e7,c.x)),y:Math.max(-1e7,Math.min(1e7,c.y)),k:Math.max(.62,Math.min(1.7,c.k))})
  const zoom=(factor,p={x:size.w/2,y:size.h/2})=>{
    if(!cam)return factor>1&&move({x:0,y:0,k:.8})
    if(cam.k*factor<.56)return move(null)
    move(clamp(zoomAt(cam,p,factor,size)))
  }
  function keyboard(e){
    if(e.key==='Home')move(null)
    else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?.8:1.25)
    else if(cam&&e.key.startsWith('Arrow')){
      const dx=(e.key==='ArrowRight')-(e.key==='ArrowLeft'),dy=(e.key==='ArrowDown')-(e.key==='ArrowUp')
      move(clamp({...cam,x:cam.x+dx*160/cam.k,y:cam.y+dy*160/cam.k}))
    }else return
    e.preventDefault()
  }
  const open=p=>go({mode:'world',cam:bounds(p,{k:.84})})
  const summary=data?.kind==='summary'
  return <div className="field" role="region" aria-label="World map" tabIndex="0" onKeyDown={keyboard}
    onPointerDown={e=>{
      if(!cam||e.target.closest('button'))return
      drag.current={x:e.clientX,y:e.clientY,cam}
      e.currentTarget.setPointerCapture(e.pointerId)
    }}
    onPointerMove={e=>{
      const d=drag.current
      if(d)move(clamp({...d.cam,x:d.cam.x-(e.clientX-d.x)/d.cam.k,y:d.cam.y-(e.clientY-d.y)/d.cam.k}))
    }}
    onLostPointerCapture={()=>{drag.current=null}}
    onWheel={e=>{
      const box=e.currentTarget.getBoundingClientRect()
      const hit=e.target.closest('[data-zone]')
      if(!cam&&hit&&e.deltaY<0)return open(data.items.find(p=>p.group===hit.dataset.zone))
      zoom(e.deltaY>0?.82:1.22,{x:e.clientX-box.left,y:e.clientY-box.top})
    }}
    style={{backgroundPosition:cam?(-cam.x*cam.k)+'px '+(-cam.y*cam.k)+'px':undefined}}>
    {summary?<div className="zones">
      <svg className="routes" viewBox="0 0 600 400" preserveAspectRatio="none" aria-hidden="true">
        {data.items.map((p,i)=>p.group!=='builder'&&p.uses>0&&<path key={p.group}
          d={'M300 90 L'+(100+i%3*200)+' '+(90+200*Math.floor(i/3))}/>)}
      </svg>
      {data.items.map(p=><button key={p.group} className="zone" data-zone={p.group} onClick={()=>open(p)}>
        <Site skin={p.group==='builder'?'manufacturing':'assembly'} plan={plan}/>
        <span className="sign"><strong>{p.label}</strong>
          <small>{p.count} {p.group==='builder'?'frames':p.count===1?'section':'sections'} · {p.uses} {p.uses===1?'ref':'refs'}</small></span>
      </button>)}
    </div>:cam&&data?.items.map(p=><button key={p.id} aria-pressed={data.focus.id===p.id} data-node={p.id}
      className="plot" onClick={()=>go({mode:'links',id:p.id})}
      style={{left:size.w/2+(p.x-cam.x)*cam.k,top:size.h/2+(p.y-cam.y)*cam.k,
        transform:'translate(-50%,-50%) scale('+cam.k+')'}}>
      <Site skin={p.role?'manufacturing':'assembly'} plan={plan}/>
      <span className="sign"><strong>{name(p)}</strong><small>{p.zone} · {metric(p)}</small></span>
    </button>)}
    {data?.items.length===0&&<button className="emptyMap" onClick={()=>move(null)}>Empty area · Show all</button>}
    {data?.crowded&&<span className="notice">Dense area · Showing project totals</span>}
    <div className="mapTools">
      <button aria-label="Zoom out" disabled={!cam} onClick={()=>zoom(.8)}><Minus/></button>
      <button aria-label="Show all" onClick={()=>move(null)}><Scan/></button>
      <button aria-label="Zoom in" onClick={()=>zoom(1.25)}><Plus/></button>
    </div>
  </div>
}

function Rows({data,go,page,change,visit}){
  const {mode,rows,focus}=data
  return <div className="rows">
    {mode==='links'&&<div className="origin">
      <small>{focus.role?'STDO Builder · '+focus.role:'STDO '+__METHOD_VERSION__+' · '+focus.zone}</small>
      <h2>{name(focus)}</h2>
      {focus.role?<p>Requests {metric(focus)} in its reading list.</p>:
        <p>{focus.file} · lines {focus.line}–{focus.end}<br/>{focus.count} references in Builder</p>}
      {focus.sha&&<details><summary>Section fingerprint</summary><code>{focus.sha}</code></details>}
      {data.comparison&&<span className="delta">{data.run==='original'?'Includes ':'Copy omits '}{data.comparison.section}</span>}
    </div>}
    <strong className="sub">{mode==='trace'?'Projection order · recorded locally':mode==='find'?'Matching frames and sections':
      focus.role?'Requested sections':'Requested by these frames'}</strong>
    {rows.map(p=><button key={p.id+(p.term??'')} className={'peer'+(data.comparison?.ref===p.id?' highlight':'')} data-peer={p.id} onClick={()=>go({mode:'links',id:p.id})}>
      {mode==='trace'?<span className="seq">{p.order}</span>:p.role?<Building2/>:<BookOpen/>}
      <span><strong>{name(p)}</strong><small>{p.role?metric(p):p.file+' · line '+p.line}{p.term?' · '+p.term:''}</small></span>
      <ChevronRight/>
    </button>)}
    {!rows.length&&<p>No matches. Try a heading or frame name.</p>}
    <div className="pages"><button disabled={!page} onClick={()=>change({...visit,page:page-1})}>Previous</button>
      <small>Page {page+1}</small><button disabled={!data.more} onClick={()=>change({...visit,page:page+1})}>Next</button></div>
  </div>
}

function Pane({run,visit,update,history,back,label}){
  const area=useRef(null)
  const [size,resize]=useState({w:800,h:600})
  const [retry,setRetry]=useState(0)
  useLayoutEffect(()=>{
    const watch=new ResizeObserver(([e])=>resize({w:Math.round(e.contentRect.width),h:Math.round(e.contentRect.height)}))
    watch.observe(area.current)
    return ()=>watch.disconnect()
  },[])
  const {mode,id,page,text,cam,plan}=visit
  const window=mode==='world'&&cam?{x:cam.x,y:cam.y,w:size.w/cam.k,h:size.h/cam.k}:{}
  const {result:data,bytes,error}=useWindow({run,mode,id,page,text,...window},retry)
  function go(patch){update({...visit,page:0,...patch},true)}
  function change(next){update(next,false)}
  const focus=data?.focus
  return <section className="pane" aria-label={label}>
    <div className="paneTop">
      <div className="titleRow"><b>{label}</b>
        <small>{data&&data.totals.frames+' frames · '+data.totals.sections+' sections · '+data.totals.uses+' references'}</small></div>
      <div className="tabs">
        <button aria-label="Back" title="Return to previous visit" disabled={!history.length} onClick={back}><ArrowLeft/></button>
        {modes.map(([key,label,Icon])=><button key={key} aria-pressed={mode===key} onClick={()=>mode!==key&&go({mode:key})}><Icon/>{label}</button>)}
        {mode==='world'&&<button className="projection" onClick={()=>change({...visit,plan:!plan})}>{plan?'Isometric':'Top down'}</button>}
      </div>
      {mode==='find'&&<input type="search" autoFocus value={text} placeholder="Try Effect membrane or Write code"
        aria-label="Find a section or frame" maxLength={80} onChange={e=>change({...visit,text:e.target.value,page:0})}/>}
    </div>
    <div className="viewport" ref={area} aria-busy={!data&&!error}>
      {error?<div className="failed">Local reader unavailable. <button onClick={()=>setRetry(r=>r+1)}>Retry</button></div>:
       mode==='world'?<World {...{data,cam,size,go,plan}} move={c=>change({...visit,cam:c})}/>:
        data&&<Rows {...{data,go,change,visit}} page={data.page}/>}
    </div>
    <div className="inspector">
      <div><small>Selection</small><b>{focus?name(focus):'—'}</b></div>
      {mode!=='links'&&<button disabled={!focus} onClick={()=>go({mode:'links'})}>Inspect <ArrowRight/></button>}
      <button aria-label="Locate selection" title="Locate on map" disabled={!focus}
        onClick={()=>go({mode:'world',cam:bounds(focus)})}><LocateFixed/></button>
    </div>
    <div className="readout" role="status">
      {data?<><span>{data.kind==='summary'?data.items.length+' groups':(data.items??data.rows).length+' items'} · {locale(bytes)} bytes</span>
        <span title={data.stamp}>Run {data.stamp.slice(0,8)}</span></>:error?'Disconnected':'Reading…'}
    </div>
  </section>
}

const initial=()=>({visit:start,history:[]})
export function App(){
  const [a,setA]=useState(initial),[b,setB]=useState(null)
  const [dark,theme]=useState(true)
  useLayoutEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light'},[dark])
  const pane=(run,state,set)=><Pane key={set===setA?'A':'B'} {...state} run={run}
    label={run==='omission'?'Copy · one omission':b?.run==='original'?(set===setA?'Original · A':'Original · B'):'Original'}
    update={(visit,push)=>set(s=>({...s,visit,history:push?[...s.history.slice(-31),s.visit]:s.history}))}
    back={()=>set(s=>({...s,visit:s.history.at(-1),history:s.history.slice(0,-1)}))}/>
  function compare(){
    const visit={...start,mode:'links',page:'change'}
    setA(s=>({visit,history:[...s.history.slice(-31),s.visit]}))
    setB({visit,history:[],run:'omission'})
  }
  return <>
    <div className="mast">
      <div className="mark"><Orbit/><div><h1>Multiverse</h1><small>STDO {__METHOD_VERSION__} + Builder W52B</small></div></div>
      <div className="actions">
        {b?<button onClick={()=>setB(null)}><X/>Close split</button>:<>
          <button onClick={()=>setB({...a,run:'original'})}><Columns2/>Split</button>
          <button className="primary" onClick={compare}><GitCompareArrows/>Compare omission</button></>}
        <button aria-label={dark?'Light mode':'Dark mode'} onClick={()=>theme(v=>!v)}>{dark?<Sun/>:<Moon/>}</button>
      </div>
    </div>
    <p className="guide">{b?.run==='omission'?'The copy drops Effect membrane from code writing. Compare both reading lists, then check evaluation.':
      'Open a building to explore which Method sections Builder requests. Use Systems to follow a reference.'}
      <small>Local projection · no Builder sessions</small></p>
    <div className={'panes'+(b?' split':'')}>
      {pane('original',a,setA)}
      {b&&pane(b.run,b,setB)}
    </div>
  </>
}

createRoot(document.getElementById('root')).render(<App/>)

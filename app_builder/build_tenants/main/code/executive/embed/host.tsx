// A reference host for two captured tool results. No API or assistant account.
import {AppBridge,PostMessageTransport} from '@modelcontextprotocol/ext-apps/app-bridge'
import {useLayoutEffect,useReducer,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowDownRight,ChevronDown,CornerDownRight,Inbox,Layers3,MessageSquareText,Moon,PanelRight,Sun,X} from 'lucide-react'
import {handback} from '../ui/handback.ts'
import type {Packet} from '../review.ts'

type Result=Parameters<AppBridge['sendToolResult']>[0]&{structuredContent:{packet:Packet}}
type Theme='light'|'dark'
type Note={label:string,text:string}
type State={phase:'connecting'|'connected'|'error',open:boolean,note?:Note}
type Message={type:'connected'|'error'|'open'|'close'}|{type:'received',note:Note}
function update(s:State,m:Message):State{
  switch(m.type){
    case 'connected':case 'error':return {...s,phase:m.type}
    case 'open':case 'close':return {...s,open:m.type==='open'}
    case 'received':return {...s,note:m.note}
  }
}

const bytes=Uint8Array.from(atob(document.getElementById('mv-demo')!.textContent!),c=>c.charCodeAt(0))
const {resource,results}:{resource:string,results:Result[]}=JSON.parse(new TextDecoder().decode(bytes))

function Session({result,theme}:{result:Result,theme:Theme}){
  const [s,send]=useReducer(update,{phase:'connecting',open:false})
  const frame=useRef<HTMLIFrameElement>(null)
  const bridge=useRef<AppBridge>()
  const toggle=useRef<HTMLButtonElement>(null)
  const {review}=result.structuredContent.packet
  useLayoutEffect(()=>{
    const el=frame.current!,target=el.contentWindow!
    const host=new AppBridge(null,{name:'Local Multiverse host',version:'1.0.0'},
      {updateModelContext:{text:{}}},{hostContext:{theme,displayMode:'inline'}})
    bridge.current=host
    let live=true
    const fail=()=>live&&send({type:'error'})
    host.oninitialized=()=>{
      host.sendToolInput({arguments:{}}).then(()=>host.sendToolResult(result))
        .then(()=>live&&send({type:'connected'}),fail)
    }
    host.onupdatemodelcontext=async({content,structuredContent:data})=>{
      if(!live||!data||data.review!==review.id||data.revision!==review.brief.revision||
        typeof data.feedback!=='string'||!data.feedback.trim())throw Error('Different review or missing feedback')
      const index=review.brief.steps.findIndex(step=>step.id===data.step)
      if(index<0&&data.step!==null)throw Error('Unknown step')
      const {scope,note}=handback(review,index,data.feedback)
      if(content?.length!==1||content[0].type!=='text'||content[0].text!==note)throw Error('Different note')
      send({type:'received',note:{label:scope,text:data.feedback}})
      return {}
    }
    // Connect to this window only, before its App can initiate the handshake.
    host.connect(new PostMessageTransport(target,target)).then(()=>{if(live)el.srcdoc=resource},fail)
    return ()=>{live=false;bridge.current=undefined;void host.close()}
  },[result,review])
  useLayoutEffect(()=>{bridge.current?.setHostContext({theme,displayMode:'inline'})},[theme])
  const close=()=>{send({type:'close'});toggle.current?.focus()}

  return <div className={'mh-workspace'+(s.open?' mh-open':'')}>
    <div className="mh-frame">
      <div className="mh-bar">
        <Layers3/><strong>Multiverse</strong><span>Review</span>
        <small className={'mh-'+s.phase} role="status">
          {s.phase==='connecting'?'Connecting…':s.phase==='connected'?'Connected':'Connection failed'}
        </small>
      </div>
      <iframe ref={frame} sandbox="allow-scripts" title="Multiverse review"/>
    </div>
    <button className="mh-toggle" aria-expanded={s.open} aria-controls="host-context" ref={toggle}
      onClick={()=>s.open?close():send({type:'open'})}>
      <PanelRight/>Host context <span role="status">{s.note?'Note received':'Empty'}</span>
    </button>
    <section id="host-context" className="mh-context" aria-label="Host context">
      <div className="mh-label">
        <h2><Inbox/>Host context</h2>
        <button className="icon" aria-label="Close context" onClick={close}><X/></button>
      </div>
      {s.note?<div className="mh-received" role="status">
        <h3><CornerDownRight/>Note received</h3>
        <p>{s.note.text}</p>
        <strong>{s.note.label}</strong>
        <small>Revision {review.brief.revision} · {review.brief.id}</small>
        <small>Review · {review.id}</small>
      </div>:<div className="mh-empty">
        <div className="mh-art" aria-hidden="true"><MessageSquareText/><ArrowDownRight/><Inbox/></div>
        <h3>Bring a step back here</h3>
        <p>Choose a step in <strong>Flow and sources</strong>. Select <strong>Give feedback</strong>, write a correction, then <strong>Share with host</strong>.</p>
      </div>}
      <div className="mh-source">
        <h3>Local demonstration</h3>
        <p>These tool results were recorded at build time. Shared feedback stays in this page until you switch reviews or reload.</p>
        <p>No message goes to an assistant or to Builder.</p>
      </div>
    </section>
  </div>
}

function Host(){
  const [index,choose]=useState(0)
  const [theme,paint]=useState<Theme>(()=>matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')
  useLayoutEffect(()=>{document.documentElement.dataset.theme=theme},[theme])
  return <>
    <header className="mh-head">
      <span className="mh-icon"><PanelRight/></span>
      <h1>Assistant workspace</h1><span className="mh-tag">Local demo</span>
      <label>Review in host
        <select value={index} onChange={e=>choose(Number(e.currentTarget.value))}>
          {results.map(({structuredContent:{packet}},i)=>
            <option key={packet.review.id} value={i}>{packet.review.brief.title}</option>)}
        </select><ChevronDown aria-hidden="true"/>
      </label>
      <button className="icon" aria-label="Dark mode" aria-pressed={theme==='dark'}
        onClick={()=>paint(theme==='dark'?'light':'dark')}>{theme==='dark'?<Sun/>:<Moon/>}</button>
    </header>
    <main><Session result={results[index]} key={index} theme={theme}/></main>
  </>
}
createRoot(document.getElementById('root')!).render(<Host/>)

// The reference host keeps its open histories in this tab until explicit download.
import {AppBridge,PostMessageTransport} from '@modelcontextprotocol/ext-apps/app-bridge'
import {useLayoutEffect,useReducer,useRef,useState,type RefObject} from 'react'
import {createRoot} from 'react-dom/client'
import {ChevronDown,Download,FolderOpen,Layers3,Moon,PanelRight,Sun} from 'lucide-react'
import {cursorKey,cursorRequest,handback,type Correction} from '../ui/handback.ts'
import type {Packet} from '../review.ts'
import {HistoryPanel} from './HistoryPanel.tsx'
import {accepts,openBook,packet,update,type State} from './workspace.ts'
import {run} from './transfer.ts'

type Result=Parameters<AppBridge['sendToolResult']>[0]&{structuredContent:{packet:Packet}}
type Theme='light'|'dark'
const bytes=Uint8Array.from(atob(document.getElementById('mv-demo')!.textContent!),c=>c.charCodeAt(0))
const {resource,results}:{resource:string,results:Result[]}=JSON.parse(new TextDecoder().decode(bytes))

// Only the selected review crosses into the frame. Look up any receipt by full digest.
// A new selection gets a new transport. Theme and draft changes keep the existing one.
function Pane({s,theme,frame,receive}:{s:State,theme:Theme,frame:RefObject<HTMLIFrameElement>,receive:(c:Correction)=>void}){
  const bridge=useRef<AppBridge>()
  const accept=useRef(receive)
  const [phase,setPhase]=useState<'connecting'|'connected'|'error'>('connecting')
  useLayoutEffect(()=>{accept.current=receive})
  useLayoutEffect(()=>{
    const el=frame.current!,target=el.contentWindow!
    const book=s.books[s.index],p=packet(book),{review}=p
    const original=results.find(r=>r.structuredContent.packet.review.id===review.id)
    const output=original??{content:[{type:'text' as const,text:review.brief.title}],
      structuredContent:{id:review.id,packet:p,intake:{status:'unavailable',review:review.id,revision:review.brief.revision}}}
    const host=new AppBridge(null,{name:'Local Multiverse host',version:'1.0.0'},
      book.history?{updateModelContext:{text:{}},experimental:{[cursorRequest]:{}}}:{},{hostContext:{theme,displayMode:'inline'}})
    bridge.current=host
    let live=true
    const fail=()=>live&&setPhase('error')
    host.oninitialized=()=>{
      const cursor={step:book.history?.step??null,compare:s.view==='compare'}
      host.sendToolInput({arguments:{}}).then(()=>host.sendToolResult({...output,_meta:{[cursorKey]:cursor}}))
        .then(()=>live&&setPhase('connected'),fail)
    }
    if(book.history)host.onupdatemodelcontext=async({content,structuredContent:data})=>{
      if(!live||!data||data.review!==review.id||data.revision!==review.brief.revision||
        typeof data.feedback!=='string'||!data.feedback.trim()||data.feedback.includes('\0'))throw Error('Different review or missing feedback')
      const index=review.brief.steps.findIndex(step=>step.id===data.step)
      if(index<0&&data.step!==null)throw Error('Unknown step')
      const {context,note}=handback(review,index,data.feedback)
      if(content?.length!==1||content[0].type!=='text'||content[0].text!==note)throw Error('Different note')
      accept.current(context)
      return {}
    }
    host.connect(new PostMessageTransport(target,target)).then(()=>{if(live)el.srcdoc=resource},fail)
    return ()=>{live=false;bridge.current=undefined;void host.close()}
  },[frame])
  useLayoutEffect(()=>{bridge.current?.setHostContext({theme,displayMode:'inline'})},[theme])
  return <div className="mh-frame">
    <div className="mh-bar">
      <Layers3/><strong>Multiverse</strong><span>{s.index<results.length?'Local example':'Opened file'}</span>
      <small className={'mh-'+phase} role="status">
        {phase==='connecting'?'Connecting…':phase==='connected'?'Connected':'Connection failed'}
      </small>
    </div>
    <iframe ref={frame} sandbox="allow-scripts" title="Multiverse review"/>
  </div>
}

function Host({initial}:{initial:State}){
  const [s,send]=useReducer(update,initial)
  const [theme,paint]=useState<Theme>(()=>matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')
  const frame=useRef<HTMLIFrameElement>(null),file=useRef<HTMLInputElement>(null),toggle=useRef<HTMLButtonElement>(null)
  const {command}=s,book=s.books[s.index],h=book.history
  const id=s.index+'-'+packet(book).review.id
  useLayoutEffect(()=>{document.documentElement.dataset.theme=theme},[theme])
  useLayoutEffect(()=>{if(command)void run(command,frame.current?.contentWindow??null,send)},[command])
  function receive(note:Correction){
    if(!accepts(s,note)){
      send({type:'notice',reason:s.command?'Wait for the file or revision check to finish.':
        'A draft is pending. Resume or discard it in Host context before sharing a different note.'})
      throw Error('Cannot replace this draft.')
    }
    send({type:'received',note})
  }
  const close=()=>{send({type:'panel',open:false});toggle.current?.focus()}
  return <>
    <header className="mh-head">
      <span className="mh-icon"><PanelRight/></span>
      <h1>Assistant workspace</h1>
      <label>Review in host
        <select value={s.index} disabled={!!command} onChange={e=>send({type:'book',index:Number(e.currentTarget.value)})}>
          {s.books.map((b,i)=><option key={i} value={i}>
            {i>=results.length?'File '+(i-results.length+1)+' · ':''}{packet(b).review.brief.title}
          </option>)}
        </select><ChevronDown aria-hidden="true"/>
      </label>
      <input type="file" accept=".json,application/json" ref={file} hidden aria-label="Review or history JSON"
        onChange={e=>{
          const selected=e.currentTarget.files?.[0]
          e.currentTarget.value=''
          if(selected)send({type:'read',file:selected})
        }}/>
      <button className="btn" disabled={!!command} onClick={()=>file.current?.click()}
        title="Open history.json or review.json"><FolderOpen/>Open file</button>
      <button className="btn primary" disabled={!!command||!h} onClick={()=>send({type:'download'})}>
        <Download/>Download history
      </button>
      <button className="icon" aria-label="Dark mode" aria-pressed={theme==='dark'}
        onClick={()=>paint(theme==='dark'?'light':'dark')}>{theme==='dark'?<Sun/>:<Moon/>}</button>
    </header>
    {(s.error||s.status)&&<p className="mh-message" role={s.error?'alert':'status'}>{s.error||s.status}</p>}
    <main><div className={'mh-workspace'+(s.panel?' mh-open':'')}>
      <Pane key={id} frame={frame} s={s} theme={theme} receive={receive}/>
      <button className="mh-toggle" aria-expanded={s.panel} aria-controls="host-context" ref={toggle}
        onClick={()=>s.panel?close():send({type:'panel',open:true})}>
        <PanelRight/>Host context <span role="status">{h?.pending?'Draft ready':'Revision '+packet(book).review.brief.revision}</span>
      </button>
      <HistoryPanel s={s} send={send} close={close} key={"panel-"+id}/>
    </div></main>
  </>
}
const root=createRoot(document.getElementById('root')!)
Promise.all(results.map(r=>openBook(r.structuredContent.packet))).then(
  books=>root.render(<Host initial={{books,index:0,panel:false,view:'resume'}}/>),
  ()=>root.render(<p role="alert">The local examples could not be verified.</p>))

import {Lab} from '../../simulation/ui/Lab.tsx'
import {Launcher as PlayLauncher} from '../../simulation/ui/Launcher.tsx'
import {createContext,useContext,useLayoutEffect,useRef,useState,useSyncExternalStore} from 'react'
import {Projects} from '../../projects/Projects.tsx'
import type {Panel} from '../../projects/host.ts'
import type {Boundary} from '../../projects/runtime.tsx'
import {fingerprint,investigation} from './investigation.ts'
import {ArrowLeft,ArrowRight,BookOpen,FileCheck2,FolderOpen,Link2,Orbit,Share2,Unplug} from 'lucide-react'
import {currentPacket,selectReview} from '../history.ts'
import {activeHistory} from '../project.ts'
import type {Verified} from './launcher.ts'
import {ProjectViews,ViewButton} from './ProjectViews.tsx'
import {usePrivatePlace} from './PrivatePlace.tsx'
import {LocalSimulation} from '../../simulation/ui/LocalSimulation.tsx'
import {ReviewView} from '../ui/ReviewView.tsx'
import {identity} from '../trace/Records.tsx'
import type {TraceAccessory} from '../trace/TraceDialog.tsx'
import type {Session} from './connection.ts'
import {runtime} from './runtime.ts'
import {ProjectChoice,ManageProject} from './ProjectChoice.tsx'
import {limits,point,type Point} from './protocol.ts'

const channel=createContext<Session|null>(null)
const useDesk=()=>useSyncExternalStore(runtime.subscribe,runtime.snapshot)

function Connect({sha}:{sha?:string}){
  const desk=useDesk()
  if(!desk.key)return null
  return <button className="sc-share" disabled={!!desk.job} onClick={()=>runtime.send(sha?{type:'bind',sha}:{type:'connect'})}>
    <Link2/>{desk.job?'Checking project…':'Connect to conversation'}</button>
}

function useSession(){
  const session=useContext(channel)!
  const state=useSyncExternalStore(session.subscribe,session.snapshot)
  return {session,...state}
}

function EvidenceVisit({selection:p,index,back}:{selection:Point,index:number,back:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  const source=p.evidence[index]
  useLayoutEffect(()=>{
    const el=dialog.current!
    const before=document.activeElement
    el.showModal()
    return ()=>{
      el.close()
      if(before instanceof HTMLElement&&before.isConnected)before.focus({preventScroll:true})
    }
  },[])
  return <dialog className="sc-visit" ref={dialog} aria-label="Cited evidence"
    onCancel={e=>{e.preventDefault();e.stopPropagation();back()}}>
    <header><button onClick={back}><ArrowLeft/>Back</button><span><BookOpen/> Cited evidence</span></header>
    <div className="sc-story">
      <small>{'workspace' in p?'World Builder · '+p.ref.model:p.app} · Revision {'workspace' in p?p.ref.revision:p.revision}</small>
      {p.via&&<div className="sc-edge">
        <strong>{p.via.title}</strong><span>{p.via.label}<ArrowRight/></span>
      </div>}
      <h2><Orbit/>{p.title}</h2>
      <small>{identity(p.ref)} · {p.basis}</small>
      <p>{p.summary}</p>
      <article>
        <h3><FileCheck2/> {source.title}</h3>
        <p>{source.detail}</p>
        <small>{source.source}</small>
      </article>
    </div>
  </dialog>
}

function Disconnect(){
  const {session,connected}=useSession()
  return connected?<button className="sc-end" aria-label="Disconnect" title="Disconnect conversation"
    onClick={session.disconnect}><Unplug/><span>Disconnect</span></button>:null
}

const ShareBar:TraceAccessory=({trace,locked})=><div className="sc-rail">
  <ViewButton trace={trace} locked={locked}/>
  <Controls selected={point(trace)} locked={locked}/>
</div>

function Controls({selected,locked,sha}:{selected:Point|null,locked:boolean,sha?:string}){

  const {session,active:a,connected,notice,seq}=useSession()
  const desk=useDesk()
  const tooLarge=selected&&new TextEncoder().encode(JSON.stringify({
    type:'share',point:selected,id:'0'.repeat(36),seq:seq+1
  })).length>limits.messageBytes
  const available=!!selected&&!tooLarge
  const label=!connected&&desk.key?'Ready to connect':a?.phase==='waiting'?a.confirmed?'Selection shared':'Sharing…':
    a?.phase==='ready'?'Evidence ready':a?'Evidence viewed':notice
  function share(){
    if(selected&&available)session.send({type:'share',id:crypto.randomUUID(),point:selected})
  }
  const route=a?.point.via?.title
  return <section className="sc-strip" aria-label="Conversation connection">
    <div className="sc-label" role="status" aria-atomic="true">
      <strong><Link2/>{label}</strong>
      {a?<span>{a.point.title}{route&&<> · via <b>{route}</b></>}
        {a.index!==undefined&&<> · {a.point.evidence[a.index].source}</>}</span>:
        <span>{!connected?desk.error??(desk.key?'Connect with this project fingerprint. Only shared records reach the conversation.':'Ask for a fresh link to connect.'):available?
          'Share this item, its evidence, revision and incoming link with the assistant.':tooLarge?'This record exceeds the share limit. Select a smaller record.':'Select a record with evidence to share.'}</span>}
    </div>
    {!connected&&desk.key&&<div className="sc-actions"><Connect sha={sha}/></div>}
    {connected&&<div className="sc-actions">
      {a?.index!==undefined&&<button className="sc-follow" disabled={locked}
        onClick={()=>session.send({type:a.phase==='returned'?'revisit':'follow'})}>
        <ArrowRight/>{a.phase==='returned'?'Revisit':'Follow'}</button>}
      {a?<button onClick={session.withdraw}>Withdraw</button>:
        <button disabled={locked||!available} className="sc-share" onClick={share}><Share2/>Share selection</button>}
      <Disconnect/>
    </div>}
    {a?.phase==='viewing'&&!locked&&<EvidenceVisit selection={a.point} index={a.index!}
      back={()=>session.send({type:'back'})}/>}
  </section>
}

function Canvas({project}:{project:Verified}){
  const w=project.workspace
  const {session,connected,notice}=useSession()
  const desk=useDesk()
  const {bar,personal,bookmarks,plain}=usePrivatePlace(project,ShareBar,session.withdraw)
  const [history,select]=useState(()=>activeHistory(w)!)
  const packet=currentPacket(history)
  function change(next:typeof history){
    session.withdraw()
    select(next)
  }
  return <div data-trace-background={plain?'plain':'terrain'}>
    <header className="sc-project">
      <div><Orbit/><strong>{w.name}</strong></div>
      <button className="sc-end" aria-label="Manage project" disabled={!!desk.job}
        onClick={()=>runtime.send({type:'manage'})}><FolderOpen/>Project</button>
      {bookmarks}
      <select aria-label="Application" value={packet.review.brief.id}
        onChange={e=>change(w.applications.find(h=>h.reviews[0].brief.id===e.target.value)!)}>
        {w.applications.map(h=>{
          const {id,title}=currentPacket(h).review.brief
          return <option key={id} value={id}>{title}</option>
        })}
      </select>
      <select aria-label="Revision" value={history.current} onChange={e=>{
        const original=w.applications.find(h=>h.reviews[0].brief.id===packet.review.brief.id)!
        change(e.target.value===original.current?original:selectReview(history,e.target.value))
      }}>
        {history.reviews.map(r=><option key={r.id} value={r.id}>Revision {r.brief.revision}</option>)}
      </select>
      {connected?<Disconnect/>:<Connect/>}
    </header>
    <div className="sc-status" role="status"><Link2/>
      {connected?'Conversation connected · '+notice+' · Select Trace to share a record.':
        notice+' · '+(desk.key?'Connect to share a selection.':'Select Trace to explore. Ask for a fresh link to connect.')}
    </div>
    {desk.error&&!desk.managing&&<div className="sc-status" role="alert">{desk.error}</div>}
    {desk.managing&&<ManageProject desk={desk} connected={connected}/>}
    <ProjectViews project={project}>
      {bar}
      <ReviewView simulation={<LocalSimulation review={packet.review}/>} packet={packet} sidecar={{step:history.step,accessory:ShareBar,close:session.withdraw,personal}}/>
    </ProjectViews>
  </div>
}

function ProjectConnection({s}:Panel){
  const {project,shelf:{catalog}}=s
  const desk=useDesk()
  const [sha,setSha]=useState<string|null>()
  const membership=JSON.stringify([project.id,project.members])
  useLayoutEffect(()=>{
    let live=true
    setSha(undefined)
    void fingerprint(project,catalog).then(value=>{if(live)setSha(value)},()=>{if(live)setSha(null)})
    return ()=>{live=false}
  },[membership,catalog])
  useLayoutEffect(()=>{
    // A late application-file read may never displace a newly opened model.
    if(runtime.snapshot().job||runtime.snapshot().candidate)runtime.send({type:'reset'})
    return ()=>runtime.send({type:'reset'})
  },[membership])
  useLayoutEffect(()=>{
    if(sha===null&&runtime.session().snapshot().connected)
      runtime.send({type:'reset',reason:'Model unavailable. Restore it before reconnecting.'})
  },[sha])
  if(!project.members.length)return null
  if(!sha)return <div className="sc-status" role="status">{sha===null?
    'Restore the exact model revisions before connecting.':'Checking project…'}</div>
  return <channel.Provider value={runtime.session()}>
    <Controls selected={investigation(project,catalog)} locked={!!s.dialog||!!desk.job} sha={sha}/>
  </channel.Provider>
}

function Launcher(){
  const desk=useDesk()
  return <section className="sc-launch" aria-label="Application projects">
    <div><h2><Link2/>{desk.key?'Pair with a conversation':'Application projects'}</h2>
      <p>{desk.key?'Choose a model project and connect on its canvas, or open an application project here to pair. Only shared selections and their evidence reach the assistant.':
        'Open an application project to review its revisions and trace the evidence. Ask for a private link to pair.'}</p>
    </div>
    <div className="sc-choices">
      <ProjectChoice desk={desk}/>
      <PlayLauncher label="Play examples" className="sc-alternative" disabled={!!desk.job}
        render={close=><Lab close={close}/>}/>
    </div>
  </section>
}

export function PairedProjects(boundary:Boundary){
  const desk=useDesk()
  useLayoutEffect(()=>()=>runtime.send({type:'reset'}),[])
  if(desk.current)return <div className="sc-review"><channel.Provider value={runtime.session()}>
    <Canvas key={desk.current.sha} project={desk.current}/>
  </channel.Provider></div>
  return <Projects {...boundary} launcher={<Launcher/>} connection={ProjectConnection}/>
}

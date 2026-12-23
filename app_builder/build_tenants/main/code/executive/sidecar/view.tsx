import {createContext,useContext,useLayoutEffect,useRef,useState,useSyncExternalStore} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowLeft,ArrowRight,BookOpen,FileCheck2,FolderOpen,Link2,Orbit,Share2,Unplug} from 'lucide-react'
import {currentPacket,selectReview} from '../history.ts'
import {activeHistory,type Workspace} from '../project.ts'
import {ReviewView} from '../ui/ReviewView.tsx'
import {identity} from '../trace/Records.tsx'
import type {TraceAccessory} from '../trace/TraceDialog.tsx'
import {findItem} from '../../projects/model.ts'
import type {Session} from './connection.ts'
import {runtime} from './runtime.ts'
import {ProjectChoice,ManageProject} from './ProjectChoice.tsx'
import {point,type Point} from './protocol.ts'

const channel=createContext<Session|null>(null)
const useDesk=()=>useSyncExternalStore(runtime.subscribe,runtime.snapshot)

function Connect(){
  const desk=useDesk()
  if(!desk.key)return null
  return <button className="sc-share" disabled={!!desk.job} onClick={()=>runtime.send({type:'connect'})}>
    <Link2/>{desk.job?'Checking project…':'Connect to Max'}</button>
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
    <header><button onClick={back}><ArrowLeft/>Back</button><span><BookOpen/> Evidence from Max</span></header>
    <div className="sc-story">
      <small>{p.app} · Revision {p.revision}</small>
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
  return connected?<button className="sc-end" aria-label="Disconnect" title="Disconnect Max"
    onClick={session.disconnect}><Unplug/><span>Disconnect</span></button>:null
}

const ShareBar:TraceAccessory=({trace,locked})=>{
  const {session,active:a,connected,notice}=useSession()
  const desk=useDesk()
  const ref=trace.project.view.selection
  const item=ref&&findItem(trace.review.models,ref)
  const available=!!item?.evidence.length
  const label=a?.phase==='waiting'?a.confirmed?'Shared with Max':'Sharing…':
    a?.phase==='ready'?'Evidence ready':a?'Evidence viewed':notice
  function share(){
    const selected=point(trace)
    if(selected)session.send({type:'share',id:crypto.randomUUID(),point:selected})
  }
  const route=a?.point.via?.title
  return <section className="sc-strip" aria-label="Max connection">
    <div className="sc-label" role="status" aria-atomic="true">
      <strong><Link2/>{label}</strong>
      {a?<span>{a.point.title}{route&&<> · via <b>{route}</b></>}
        {a.index!==undefined&&<> · {a.point.evidence[a.index].source}</>}</span>:
        <span>{!connected?desk.error??(desk.key?'Check this project to reconnect.':'Ask Max for a fresh link to connect.'):available?
          'Share this item, its evidence, revision and incoming link with Max.':'Select a record with evidence to share.'}</span>}
    </div>
    {!connected&&desk.key&&<div className="sc-actions"><Connect/></div>}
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

function Canvas({workspace:w}:{workspace:Workspace}){
  const {session,connected,notice}=useSession()
  const desk=useDesk()
  const [history,select]=useState(()=>activeHistory(w)!)
  const packet=currentPacket(history)
  function change(next:typeof history){
    session.withdraw()
    select(next)
  }
  return <>
    <header className="sc-project">
      <div><Orbit/><strong>{w.name}</strong></div>
      <button className="sc-end" aria-label="Manage project" disabled={!!desk.job}
        onClick={()=>runtime.send({type:'manage'})}><FolderOpen/>Project</button>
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
      {connected?'Max connected · '+notice+' · Select Trace to share a record.':
        notice+' · '+(desk.key?'Connect to share a selection.':'Select Trace to explore. Ask Max for a fresh link to connect.')}
    </div>
    {desk.error&&!desk.managing&&<div className="sc-status" role="alert">{desk.error}</div>}
    {desk.managing&&<ManageProject desk={desk} connected={connected}/>}
    <ReviewView packet={packet} sidecar={{step:history.step,accessory:ShareBar,close:session.withdraw}}/>
  </>
}

function App(){
  const desk=useDesk()
  if(desk.current)return <channel.Provider value={runtime.session()}>
    <Canvas key={desk.current.sha} workspace={desk.current.workspace}/>
  </channel.Provider>
  return <main className="sc-start"><section>
    <div className="sc-brand"><Orbit/> Multiverse</div>
    <h1>{desk.key?'Explore alongside Max':'Explore a project'}</h1>
    {desk.key?<p>Choose a project to connect. Max checks its fingerprint and can read only the records you share in Trace.</p>:
      <p>Open a saved project or explore the example. Choose Trace to follow the evidence. Ask Max for a fresh link to connect.</p>}
    <ProjectChoice desk={desk}/>
  </section></main>
}

createRoot(document.getElementById('root')!).render(<App/>)

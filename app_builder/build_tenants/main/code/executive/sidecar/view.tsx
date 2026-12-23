import {createContext,useContext,useLayoutEffect,useRef,useState,useSyncExternalStore} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowLeft,ArrowRight,BookOpen,FileCheck2,FolderOpen,Link2,Orbit,Share2,Unplug} from 'lucide-react'
import {currentPacket,selectReview} from '../history.ts'
import {activeHistory,type Workspace} from '../project.ts'
import {ReviewView} from '../ui/ReviewView.tsx'
import {identity} from '../trace/Records.tsx'
import type {TraceAccessory} from '../trace/TraceDialog.tsx'
import {findItem} from '../../projects/model.ts'
import {connect,type Session} from './connection.ts'
import {digest,point,type Point} from './protocol.ts'

const channel=createContext<Session|null>(null)
const key=location.hash.slice(1)
history.replaceState(null,'',location.pathname)
// A second private link in the same tab is a fragment-only navigation.
// Re-enter through file verification, with no retained grant or command.
window.addEventListener('hashchange',()=>{
  if(digest.safeParse(location.hash.slice(1)).success)location.reload()
})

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
    onCancel={e=>{e.preventDefault();back()}}>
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
        <span>{!connected?'Ask Max for a fresh link to reconnect.':available?
          'Share this item, its evidence, revision and incoming link with Max.':'Select a record with evidence to share.'}</span>}
    </div>
    {connected&&<div className="sc-actions">
      {a?.index!==undefined&&<button className="sc-follow" disabled={locked}
        aria-disabled={a.phase==='returned'} onClick={()=>session.send({type:'follow'})}>
        <ArrowRight/>Follow</button>}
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
  const [history,select]=useState(()=>activeHistory(w)!)
  const packet=currentPacket(history)
  function change(next:typeof history){
    session.withdraw()
    select(next)
  }
  return <>
    <header className="sc-project">
      <div><Orbit/><strong>{w.name}</strong></div>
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
      <Disconnect/>
    </header>
    <div className="sc-status" role="status"><Link2/>
      {connected?'Max connected · '+notice+' · Select Trace to share a record.':
        notice+' · Keep exploring locally. Ask Max for a fresh link to share again.'}
    </div>
    <ReviewView packet={packet} sidecar={{step:history.step,accessory:ShareBar,close:session.withdraw}}/>
  </>
}

function App(){
  const [pair,show]=useState<Awaited<ReturnType<typeof connect>>>()
  const [busy,loading]=useState(false)
  const [error,fail]=useState('')
  const valid=digest.safeParse(key).success
  async function open(file:File){
    loading(true)
    fail('')
    try{show(await connect(file,key))}
    catch{fail('Could not pair. Check the saved project and revision, or ask Max for a new link.')}
    finally{loading(false)}
  }
  if(pair)return <channel.Provider value={pair.session}><Canvas workspace={pair.workspace}/></channel.Provider>
  return <main className="sc-start"><section>
    <div><Orbit/> Multiverse</div>
    <h1>Explore alongside Max</h1>
    <p>Open a saved project to pair this tab. Max can read only the records you choose to share in Trace.</p>
    <p>The project stays here. Pairing checks its fingerprint. Your drafts, visits and log stay private.</p>
    {valid?<label className="sc-open"><FolderOpen/>{busy?'Checking project…':'Open project'}
      <input type="file" accept=".json,application/json" aria-label="Open project" disabled={busy}
        onChange={e=>{
          const file=e.target.files?.[0]
          e.target.value=''
          if(file)void open(file)
        }}/>
    </label>:<p role="alert">Ask Max for a new sidecar link. Each link works once.</p>}
    {error&&<p role="alert">{error}</p>}
  </section></main>
}

createRoot(document.getElementById('root')!).render(<App/>)

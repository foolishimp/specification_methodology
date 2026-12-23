import {useLayoutEffect,useRef} from 'react'
import {ArrowRight,FolderOpen,History,Orbit,Unplug} from 'lucide-react'
import {supportsFolders} from './files.ts'
import {filename,type Desk} from './launcher.ts'
import {runtime} from './runtime.ts'

const {send}=runtime
export function ProjectChoice({desk:s}:{desk:Desk}){
  const input=useRef<HTMLInputElement>(null)
  const native=supportsFolders&&!s.basic
  const busy=!!s.job
  const choosing=s.job?.kind==='pick'
  const candidate=s.candidate
  const next=useRef<HTMLButtonElement>(null)
  const browse=useRef<HTMLButtonElement>(null)
  const previous=useRef(s.job)
  useLayoutEffect(()=>{
    if(previous.current&&!s.job)(next.current??browse.current)?.focus()
    previous.current=s.job
  },[s.job])
  return <>
    {s.error&&<p role="alert">{s.error}</p>}
    {candidate&&<div className="sc-picked">
      <strong>{candidate.workspace.name}</strong>
      <span>{candidate.source.kind==='example'?'Built-in example':filename(candidate.source)}
        {' · '}{candidate.workspace.applications.length} {candidate.workspace.applications.length===1?'application':'applications'}</span>
      <button ref={next} className="sc-open" onClick={()=>send({type:'accept'})}>
        {s.current?'Switch project':'Explore locally'}<ArrowRight/></button>
    </div>}
    {s.forgotten&&<p role="status">Shortcut forgotten.</p>}
    {!s.current&&s.recent&&<div className="sc-last">
      {s.forgetting?<><span>Forget the shortcut to {filename(s.recent.source)}? Your file, private place and browser history stay intact.</span>
        <button onClick={()=>send({type:'cancel'})}>Cancel</button>
        <button className="sc-link" onClick={()=>send({type:'forget'})}>Forget shortcut</button></>:<>
      <button disabled={busy} onClick={()=>send({type:'reopen'})}>
        <History/><span>Reopen {filename(s.recent.source)}</span></button>
      <button className="sc-link" disabled={busy} onClick={()=>send({type:'requestForget'})}>Forget</button></>}
    </div>}
    <input ref={input} hidden type="file" accept=".json,application/json" aria-label="Project file"
      disabled={busy} onChange={e=>{
        const file=e.target.files?.[0]
        e.target.value=''
        if(file)send({type:'open',source:{kind:'file',file}})
      }}/>
    <button ref={browse} className={candidate?'sc-alternative':'sc-open'} disabled={busy}
      onClick={()=>native?send({type:'browse'}):input.current?.click()}>
      <FolderOpen/>Open project</button>
    {s.current?.source.kind!=='example'&&<button className="sc-alternative" disabled={busy}
      onClick={()=>send({type:'open',source:{kind:'example'}})}>
      <Orbit/>Explore Multiverse and oil</button>}
    {busy&&!choosing&&<p role="status">{s.job?.kind==='pair'?'Connecting…':'Checking project…'}</p>}
    <p className="sc-help">The last file shortcut lasts only in this tab.
      {native?' Your browser can remember the folder for this address.':' Your browser chooses the starting folder.'}</p>
  </>
}

export function ManageProject({desk:s,connected}:{desk:Desk,connected:boolean}){
  const ref=useRef<HTMLDialogElement>(null)
  const cancel=()=>send({type:'cancel'})
  useLayoutEffect(()=>{
    const el=ref.current!
    const previous=document.activeElement
    el.showModal()
    return ()=>{
      el.close()
      if(previous instanceof HTMLElement&&previous.isConnected)previous.focus({preventScroll:true})
    }
  },[])
  return <dialog aria-labelledby="sc-manage" className="sc-manage" ref={ref}
    onCancel={e=>{e.preventDefault();cancel()}}>
    <h2 id="sc-manage">Manage project</h2>
    <p><strong>{s.current!.workspace.name}</strong><br/>
      {s.current!.source.kind==='example'?'Built-in example':filename(s.current!.source)}</p>
    <p>Switching or closing clears this view, unsaved feedback and the log{connected?' and ends the connection':''}. The saved file stays unchanged.</p>
    <ProjectChoice desk={s}/>
    <footer>
      <button disabled={!!s.job} onClick={cancel}>Cancel</button>
      <button disabled={!!s.job} onClick={()=>send({type:'close'})}><Unplug/>Close project</button>
    </footer>
  </dialog>
}

import {createContext,useContext,useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import {ArrowLeft,Download,FolderOpen,Layers,MapPin,X} from 'lucide-react'
import {describe,Evidence,identity,relation} from '../trace/Records.tsx'
import {sceneLinks,TraceScene} from '../trace/TraceScene.tsx'
import type {Trace} from '../trace/trace.ts'
import type {Verified} from './launcher.ts'
import {NameAction} from './NameAction.tsx'
import {maxViewBytes,previewTrace,readTraceView,visitTraceView,type TraceView} from './traceViews.ts'

type Shelf={project:Verified,files:TraceView[],change:(files:TraceView[])=>void}
const context=createContext<Shelf|null>(null)

// Canvas owns one shelf per verified file, across Trace, Resume and review changes.
export function ProjectViews({project,children}:{project:Verified,children:ReactNode}){
  const [files,change]=useState<TraceView[]>([])
  return <context.Provider value={{project,files,change}}>{children}</context.Provider>
}

export function ViewButton({trace,locked}:{trace:Trace,locked:boolean}){
  const [open,set]=useState(false)
  const button=useRef<HTMLButtonElement>(null)
  return <>
    <button className="sc-view-button" ref={button} aria-label="Project views" title="Project views"
      disabled={locked} aria-haspopup="dialog" onClick={()=>set(true)}><Layers/>Views</button>
    {open&&<Views trace={trace} button={button} close={()=>set(false)}/>}
  </>
}

function Target({trace,file}:{trace:Trace,file:TraceView}){
  const {selection,name,layer,zoom,x,y}=file.view
  const here=describe(trace.review,selection)
  return <article className="sc-target">
    <strong><MapPin/>{name}</strong>
    <h3>{here.title}</h3><small>{identity(selection)}</small>
    <p>{layer} · {Math.round(zoom*100)}% · Pan ({x}, {y})</p>
  </article>
}

const noop=()=>{}
function Visit({file,t}:{file:TraceView,t:Trace}){
  const {name,selection,x,y,zoom}=file.view
  const here=describe(t.review,selection)
  const links=sceneLinks(t)
  return <section className="sc-visit-view" aria-label={'Visiting '+name} data-x={x} data-y={y}>
    <div className="sc-still" ref={el=>{if(el)el.inert=true}}>
      <TraceScene t={t} links={links} flight={null} arriving={false} locked
        move={noop} activate={noop} inspect={noop} show={noop}/>
    </div>
    <article tabIndex={0}>
      <div className="trace-kicker"><here.Icon/>{here.level} · {here.item?.basis}</div>
      <h2>{here.title}</h2><small>{identity(selection)}</small>
      <p><strong>{Math.round(zoom*100)}%</strong> · Pan ({x}, {y}) · {file.view.layer}</p>
      <p>{here.summary}</p>
      <h3>Evidence in your review</h3>
      {here.item&&<Evidence item={here.item}/>}
      {links.length>0&&<details><summary>Connections · {links.length}</summary>
        {links.map(c=><p key={c.key}>{c.title}<small>{relation(c)} · {identity(c.ref)}</small></p>)}
      </details>}
    </article>
  </section>
}

type Pending={action:'add'|'update'|'retire'|'import',file:TraceView}
function Views({trace,button,close}:{trace:Trace,button:React.RefObject<HTMLButtonElement>,close:()=>void}){
  const {project,files,change}=useContext(context)!
  const {review,id}=trace
  const current=files.filter(f=>f.review===id)
  const dialog=useRef<HTMLDialogElement>(null)
  const heading=useRef<HTMLHeadingElement>(null)
  const [name,edit]=useState('')
  const [pending,show]=useState<Pending>()
  const [open,visit]=useState<{file:TraceView,t:Trace}>()
  const [notice,say]=useState('')
  const [error,warn]=useState('')
  const [busy,read]=useState(false)
  useLayoutEffect(()=>{
    const el=dialog.current!
    el.showModal()
    return ()=>{el.close();button.current?.focus({preventScroll:true})}
  },[button])
  useLayoutEffect(()=>{
    heading.current?.focus({preventScroll:true})
    if(dialog.current)dialog.current.scrollTop=0
  },[pending,open])
  function attempt(fn:()=>void){
    warn('');say('')
    try{fn()}catch(e){warn(e instanceof Error?e.message:'This view is unavailable.')}
  }
  function preview(previous?:TraceView){
    attempt(()=>{
      const file=previewTrace(project,trace,previous?.view.name??name)
      if(!previous&&current.some(f=>f.view.name===file.view.name))
        throw Error('That name is in use. Choose another name or use Update view.')
      show({action:previous?'update':'add',file})
    })
  }
  function confirm({file,action}:Pending){
    attempt(()=>{
      const others=files.filter(f=>f.review!==id||f.view.name!==file.view.name)
      if(action==='retire'){
        change(others)
        say('Retired from the open project. Downloaded copies remain.')
      }else{
        visitTraceView(project,review,file)
        change([...others,file])
        say('Confirmed in the open project. Download this view to keep it.')
        edit('')
      }
      show(undefined)
    })
  }
  function download(file:TraceView){
    attempt(()=>{
      visitTraceView(project,review,file)
      const a=document.createElement('a')
      a.href=URL.createObjectURL(new Blob([JSON.stringify(file)],{type:'application/json'}))
      a.download='trace-view.json'
      try{a.click()}finally{setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
      say('Download requested. Check your files for trace-view.json.')
    })
  }
  async function load(file:File){
    warn('');say('');read(true)
    try{
      if(file.size>maxViewBytes)throw Error('Choose a Trace view file up to 64 KiB.')
      const raw=await file.text()
      show({action:'import',file:readTraceView(project,review,raw)})
    }catch(e){warn(e instanceof Error?e.message:'Unable to read this view.')}
    finally{read(false)}
  }
  function inspect(file:TraceView){
    attempt(()=>visit({file,t:visitTraceView(project,review,file)}))
  }
  const action=pending?.action
  return <dialog ref={dialog} aria-label="Project views" className="sc-views" data-visit={!!open}
    onCancel={e=>{e.preventDefault();e.stopPropagation();close()}}>
    <header>
      {open&&<button onClick={close}><ArrowLeft/>Back</button>}
      <h2 ref={heading} tabIndex={-1}>{open?open.file.view.name:action==='import'?'Received view':
        action==='retire'?'Retire this view?':pending?'Share view':'Project views'}</h2>
      {!open&&<button aria-label="Close views" onClick={close}><X/></button>}
    </header>
    {open?<Visit {...open}/>:<div className="sc-view-content">
      <small>{project.workspace.name} · {review.brief.title} · Rev {review.brief.revision}</small>
      {error&&<p role="alert">{error}</p>}
      {notice&&<p role="status">{notice}</p>}
      {pending?<>
        <Target trace={trace} file={pending.file}/>
        {action==='retire'?<p>Remove this name from the open project. Earlier downloads stay with their readers.</p>:<>
          <p>File recipients can read the name, identifiers and camera. Visiting requires the same project and review. No route, records or conversation travel with this file.</p>
          <dl>
            <dt>Project</dt><dd>{pending.file.project}</dd>
            <dt>File SHA-256</dt><dd>{pending.file.sha}</dd>
            <dt>Application</dt><dd>{pending.file.application}</dd>
            <dt>Review</dt><dd>{pending.file.review}</dd>
          </dl>
          <p>{action==='import'?'Visit temporarily. Back returns to your own Trace.':
            action==='update'?'Replace the perspective under this name in the open copy.':
            'Confirm in this open copy. Download separately to pass it on.'}</p>
        </>}
        <div className="trace-row">
          <button onClick={()=>{show(undefined);warn('')}}>Cancel</button>
          {action==='import'?<button className="trace-primary" onClick={()=>inspect(pending.file)}>Visit</button>:
            <button className="trace-primary" onClick={()=>confirm(pending)}>Confirm {action==='add'?'view':action==='retire'?'retirement':'update'}</button>}
        </div>
      </>:<>
        <p>Keep a named view for this review. Only a downloaded file survives closing the project or reloading. Nothing goes to the assistant.</p>
        <fieldset disabled={busy}>
          {trace.project.view.selection?
            <NameAction label="View name" name={name} edit={edit} action="Preview view" run={()=>preview()}/>:
            <p>Select a record in Trace to share a view.</p>}
          <label className="sc-read-view"><FolderOpen/>{busy?'Checking…':'Open view file'}
            <input aria-label="Trace view file" type="file" accept=".json,application/json"
              onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void load(f)}}/>
          </label>
          {current.map(file=><div key={file.view.name} className="sc-view-entry">
            <Target trace={trace} file={file}/>
            <div className="trace-row">
              <button onClick={()=>inspect(file)}>Visit</button>
              <button onClick={()=>download(file)}><Download/>Download view</button>
              <button disabled={!trace.project.view.selection} onClick={()=>preview(file)}>Update view</button>
              <button onClick={()=>attempt(()=>show({file,action:'retire'}))}>Retire view</button>
            </div>
          </div>)}
        </fieldset>
      </>}
    </div>}
  </dialog>
}

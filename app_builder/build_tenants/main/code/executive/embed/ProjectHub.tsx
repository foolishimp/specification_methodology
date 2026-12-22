import {useLayoutEffect,useMemo,useRef,useState} from 'react'
import {ArrowRight,ArrowUpRight,Boxes,Check,ChevronRight,Database,FilePlus2,Folder,FolderPlus,GitBranch,Layers3,
  LockKeyhole,MessageSquareText,Pencil,Plus,Share2,Upload,X} from 'lucide-react'
import {key,pin,ref,stamp} from '../../projects/model.ts'
import {createProject,gaps} from '../../projects/state.ts'
import {currentPacket,type History} from '../history.ts'
import {sources,type Source,type Workspace} from '../project.ts'
import {appLabel,workspace,type Send,type State} from './workspace.ts'

type Controls={s:State,send:Send}
type Sheet='new'|'rename'|'application'
const count=(n:number,title:string)=>n+' '+title+(n===1?'':'s')
const appCount=(source:Source)=>new Set(source.consumers.map(c=>c.app)).size
const code=(source:Source)=>source.model.id+' · Rev '+source.model.revision

export function PickFile({s,send,add}:{add?:'models'|'application'}&Controls){
  const input=useRef<HTMLInputElement>(null)
  return <>
    <input type="file" accept=".json,application/json" ref={input} hidden aria-label={add?add+' JSON':'Review or history JSON'}
      onChange={e=>{
        const file=e.currentTarget.files?.[0]
        e.currentTarget.value=''
        if(file)send({type:'read',file,add})
      }}/>
    <button className="btn" disabled={!!s.command} onClick={()=>input.current?.click()}
      title={add==='models'?'Add model JSON or an array of models':add?'Add history.json or review.json':'Open project.json, history.json or review.json'}>
      {add?<Upload/>:<Folder/>}{add==='models'?'Add models':add?'Choose file':'Open file'}
    </button>
  </>
}

function Edit({s,send,kind,close}:{kind:Sheet,close:()=>void}&Controls){
  const w=workspace(s),dialog=useRef<HTMLDialogElement>(null)
  const [name,setName]=useState(kind==='rename'?w!.name:'')
  const action=kind==='new'?'Create project':kind==='rename'?'Rename project':'Add application'
  useLayoutEffect(()=>{
    const d=dialog.current!
    d.showModal()
    if(kind!=='application')d.querySelector('input')?.select()
    return ()=>d.close()
  },[])
  return <dialog ref={dialog} className="mp-dialog" aria-labelledby="mp-title"
    onCancel={e=>{e.preventDefault();close()}}>
    <div className="mp-row"><h2 id="mp-title">{action}</h2>
      <button className="icon" aria-label="Close" onClick={close}><X/></button>
    </div>
    {kind==='application'?<>
      <p>Choose a file containing one complete history or review.</p>
      <PickFile s={s} send={send} add="application"/>
      <h3>From this workspace</h3>
      <p>Each copy includes its current revisions and any note shared with this host.</p>
      {s.books.map(({history:h},i)=>{
        if(!h)return null
        const {brief:b}=currentPacket(h).review
        const added=w!.applications.some(a=>a.reviews[0].brief.id===b.id)
        return <button key={i} className="mp-choice" aria-label={'Add '+b.title+' · '+b.id+' · Rev '+b.revision}
          disabled={added||!!s.command} onClick={()=>send({type:'add',history:h})}>
          <span>{b.title}<small>{b.id} · Rev {b.revision}{added?' · Already in project':h.pending?' · Includes draft':''}</small></span>
          {added?<Check/>:<Plus/>}
        </button>
      })}
    </>:<form onSubmit={e=>{
      e.preventDefault()
      if(!name.trim())return
      send(kind==='new'?{type:'new',id:crypto.randomUUID(),name}:{type:'rename',name})
      close()
    }}>
      <p>{kind==='new'?'Start empty. Choose your applications and models afterwards.':'The project ID and its contents stay the same.'}</p>
      <label>Project name<input value={name} onChange={e=>setName(e.currentTarget.value)} maxLength={80} autoComplete="off"/></label>
      <button className="btn primary" disabled={!name.trim()}><Check/>{action}</button>
    </form>}
  </dialog>
}

function Gallery({s,send,example,edit}:{example:Workspace,edit:()=>void}&Controls){
  return <>
    <div className="mp-heading">
      <div><h2 tabIndex={-1}>Projects</h2><p>Keep applications, their revisions and the models behind them in one file.</p></div>
      <button className="btn primary" onClick={edit}><FolderPlus/>New project</button>
    </div>
    <div className="mp-demo">
      <div><small><Boxes/>Example project</small><h3>{example.name}</h3>
        <p>{count(example.applications.length,'application')} · {count(sources(example).length,'world model')}</p>
      </div>
      <button className="btn" onClick={()=>send({type:'example',project:example})}>Try example project<ArrowRight/></button>
    </div>
    <h3>Open in this tab</h3>
    {!s.projects.length&&<p>Choose Open file to resume a project you downloaded earlier.</p>}
    {s.projects.map((w,i)=><button key={i} className="mp-choice" onClick={()=>send({type:'project',index:i})}>
      <Folder/><span>{w.name}<small>Copy {i+1} · {w.id} · {count(w.applications.length,'application')}</small></span><ArrowRight/>
    </button>)}
  </>
}

function AppCard({h,w,send}:{h:History,w:Workspace,send:Send}){
  const {brief:b,models}=currentPacket(h).review
  const step=b.steps.find(s=>s.id===h.step)
  return <button className="mp-app" aria-label={'Open '+b.title+' · '+b.id+' · Rev '+b.revision}
    onClick={()=>send({type:'app',id:b.id})}>
    <span className="mp-visual">
      <span className="mp-route" aria-hidden="true">{b.steps.slice(0,6).map(s=>
        <i key={s.id} className={'mp-'+s.kind+' '+(s===step?'mp-active':'')}/>)}</span>
      <span>Rev {b.revision}</span>
    </span>
    <strong>{appLabel(w,b)}</strong>
    <span>{b.outcome}</span>
    <span className="mp-count"><GitBranch/>{count(h.reviews.length,'revision')}<Layers3/>{count(models.length-1,'model')}</span>
    <span className="mp-open">{h.pending?<><MessageSquareText/>Draft ready</>:w.active===b.id?'Resume':'Open'}
      {step&&<span> · {step.title}</span>}<ArrowRight/>
    </span>
  </button>
}

function Uses({source,w,item,send}:{source:Source,w:Workspace,item?:string,send:Send}){
  const uses=source.consumers.flatMap(c=>{
    const h=w.applications.find(h=>h.reviews[0].brief.id===c.app)!
    const {brief:b}=h.reviews.find(r=>r.id===c.id)!
    const steps=item?b.steps.filter(s=>s.sources.some(r=>r.model===source.model.id&&
      r.revision===source.model.revision&&r.item===item)):[null]
    return steps.map(step=><button className="mp-use" key={c.id+step?.id}
      onClick={()=>send({type:'app',id:c.app,review:c.id,step:step?.id})}>
      {appLabel(w,b)} · Rev {b.revision}{step?' · '+step.title:''}<ArrowUpRight/>
    </button>)
  })
  return uses.length?<div className="mp-uses"><b>{item?'Cited by':'Used by'}</b>{uses}</div>:null
}

function Publication({source,w,send,list}:{source:Source,w:Workspace,send:Send,list:Source[]}){
  const [expanded,toggle]=useState(false)
  const {model:m}=source
  const catalog=list.map(s=>s.model)
  const project={...createProject(w.id,w.name),members:catalog.map(m=>({...pin(m),stamp:stamp(m)}))}
  return <details className="mp-source" onToggle={e=>toggle(e.currentTarget.open)}>
    <summary><span className="mp-glyph"><Database/></span>
      <span>{m.title}<small>{code(source)}</small></span>
      <span className="mp-side">{source.explicit&&<small>Added separately</small>}{count(appCount(source),'application')} · {count(m.items.length,'item')}</span>
      <ChevronRight/>
    </summary>
    {expanded&&<div className="mp-source-body">
      <p>{m.summary}</p><small>Owner · {m.owner}</small>
      <Uses source={source} w={w} send={send}/>
      <h3>Items and evidence</h3>
      {!m.items.length&&<p>This revision contains no items.</p>}
      {m.items.map(item=>{
        const issues=gaps(project,catalog,ref(pin(m),item.id))
        return <details className="mp-item" key={item.id}>
          <summary><span>{item.title}</span><small>{item.basis}</small><ChevronRight/></summary>
          <div><small>{item.kind} · {item.id}</small>
            {(!issues.length||item.basis!=='derived')&&<p>{item.summary}</p>}
            {!!issues.length&&<p><strong>Unresolved.</strong> {issues.join(' ')}</p>}
            <Uses source={source} w={w} send={send} item={item.id}/>
            {!item.evidence.length&&<p>No direct evidence attached.</p>}
            {item.evidence.map((e,i)=><div className="mp-evidence" key={i}>
              <strong>{e.title}</strong><p>{e.detail}</p><small>{e.source}</small>
            </div>)}
          </div>
        </details>
      })}
    </div>}
  </details>
}

function Contents({s,w,send,edit}:{w:Workspace,edit:(m:Sheet)=>void}&Controls){
  const list=useMemo(()=>sources(w).sort((a,b)=>appCount(b)-appCount(a)),[w])
  const shared=list.filter(x=>appCount(x)>1)
  const apps=s.hub==='applications'
  const [filter,setFilter]=useState('')
  const visible=list.filter(x=>[x.model.title,code(x),x.model.owner,...x.model.items.map(i=>i.title)]
    .join(' ').toLowerCase().includes(filter.toLowerCase().trim()))
  return <>
    <div className="mp-breadcrumb"><button onClick={()=>send({type:'tab',tab:'projects'})}><Folder/>All projects</button>
      <ChevronRight/><span>{w.id}</span>
    </div>
    <div className="mp-heading">
      <div><div className="mp-name"><h2 tabIndex={-1}>{w.name}</h2><button className="icon" aria-label="Rename project" onClick={()=>edit('rename')}><Pencil/></button></div>
        <p>{count(w.applications.reduce((n,h)=>n+h.reviews.length,0),'revision')} across {count(w.applications.length,'application')} · {count(shared.length,'shared model')}</p>
      </div>
      {apps?<button className="btn primary" onClick={()=>edit('application')}><Plus/>Add application</button>:
        <PickFile s={s} send={send} add="models"/>}
    </div>
    <div className="mp-tabs">
      <button aria-pressed={apps} onClick={()=>send({type:'tab',tab:'applications'})}><Boxes/>Applications <b>{w.applications.length}</b></button>
      <button aria-pressed={!apps} onClick={()=>send({type:'tab',tab:'models'})}><Layers3/>World models <b>{list.length}</b></button>
    </div>
    {apps?<>
      <div className="mp-cards">{w.applications.map(h=><AppCard key={h.current} h={h} w={w} send={send}/>)}</div>
      {!w.applications.length&&<div className="mp-empty"><FilePlus2/><h3>No applications yet</h3>
        <p>Add an application from a review or history file, or start with a world model.</p>
        <PickFile s={s} send={send} add="models"/>
      </div>}
      {!!shared.length&&<button className="mp-shared" onClick={()=>send({type:'tab',tab:'models'})}>
        <span className="mp-glyph"><Share2/></span><span>Explore shared evidence<small>{shared.slice(0,3).map(x=>x.model.title).join(' · ')}
          {shared.length>3?' + '+(shared.length-3)+' more':''}</small></span><ArrowRight/>
      </button>}
    </>:<>
      <div className="mp-filter">
        <label>Find a world model<input type="search" placeholder="Search names, IDs and items" value={filter} onChange={e=>setFilter(e.target.value)}/></label>
        <p>Open a model, then an item to follow its citations to specific steps.</p>
      </div>
      {visible.map(source=><Publication key={key(pin(source.model))} source={source} w={w} list={list} send={send}/>)}
      {!visible.length&&<p>{list.length?'No matching models.':'Add a model file or choose an application with sources.'}</p>}
    </>}
  </>
}

export function ProjectHub({s,send,example}:{example:Workspace}&Controls){
  const w=workspace(s),main=useRef<HTMLElement>(null)
  const [sheet,edit]=useState<Sheet>()
  const page=s.hub==='projects'?'gallery':s.active
  useLayoutEffect(()=>{main.current?.querySelector('h2')?.focus()},[page])
  useLayoutEffect(()=>{if(s.command)edit(undefined)},[s.command])
  return <main ref={main} className="mp-hub">
    <div className="mp-content" key={page}>
      <fieldset disabled={!!s.command}>
        {s.hub==='projects'?<Gallery s={s} send={send} example={example} edit={()=>edit('new')}/>:
          <Contents s={s} w={w!} send={send} edit={edit}/>}
      </fieldset>
      <p className="mp-privacy"><LockKeyhole/>Local to this tab. Download a project to keep every application, source and shared draft. Share it only with authorised readers.</p>
    </div>
    {sheet&&<Edit s={s} send={send} kind={sheet} close={()=>edit(undefined)}/>}
  </main>
}

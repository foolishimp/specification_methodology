import {useMemo,type ComponentType,type ReactNode} from 'react'
import {ArrowLeft, ArrowRight, Check, ChevronRight, Download, FileJson, FolderOpen, History, Import,
  Layers3, List, Map as MapIcon, MessagesSquare, Pin as PinIcon, Plus, RefreshCw, Save, Search,
  TriangleAlert, X} from 'lucide-react'
import {Brand} from '../library.tsx'
import {ThemeToggle} from '../theme.tsx'
import {available, dirty, importing, type Dispatch, type Host, type Panel} from './host.ts'
import {temporary,lifetime} from '../workspace-store.ts'
import {useProjects, type Boundary} from './runtime.tsx'
import {findItem, findModel, key, pin, type Model} from './model.ts'
import {problem, search, type Project, type View} from './state.ts'
import {Inspector, Results, ItemList} from './Inspector.tsx'
import {ProjectMap, Preview, tone} from './Map.tsx'
import {Starters} from './starters/Starters.tsx'
import {forProject,scenarioFor} from './starters/catalogue.ts'
import {Trail} from './trail/Trail.tsx'
import {Feedback} from './feedback/Feedback.tsx'
import {ScenarioRun} from './play/ScenarioRun.tsx'
import {SharedViews} from './SharedViews.tsx'
import {Play} from './play/Play.tsx'

type Props={s:Host,send:Dispatch}
const count=(n:number,word:string)=>n+' '+word+(n===1?'':'s')

function place(project:Project,catalog:Model[],view:View){
  const target=view.selection??view.active
  if(!target)return 'Project overview'
  if(problem(project,catalog,target))return ('item' in target?target.item+' · ':'')+target.model+' · Rev '+target.revision
  return view.selection?findItem(catalog,view.selection)!.title:findModel(catalog,target)!.title
}

function ImportButton({s,send}:Props){
  return <button className="btn" onClick={()=>send({type:'pick'})} disabled={!!s.uncertain||importing(s)}><Import/>Import JSON</button>
}
function Status({s,send}:Props){
  const {notice,uncertain,shelf}=s
  const issue=!!(shelf.issues.length||uncertain||notice?.error)
  return <>
    {issue&&<div className="pv-warning" role="alert"><TriangleAlert/>
      <div>{notice?.error&&<p>{notice.text}</p>}
        {uncertain&&<p>Completion is uncertain. Check stored records before another write.</p>}
        {shelf.issues.map((item,i)=><p key={i}>{item}</p>)}
      </div>
      <button className="btn" onClick={()=>send({type:'refresh'})}><RefreshCw/>Refresh</button>
      {!uncertain&&notice?.error&&<button className="icon" aria-label="Dismiss" onClick={()=>send({type:'clear'})}><X/></button>}
    </div>}
    <div role="status" className={s.dialog||!s.project||s.reading?'pv-report':'pv-sr'}>{(!issue||s.reading)&&notice?.text}</div>
  </>
}
function Header({s,send}:Props){
  const {project}=s
  return <header className="pv-top">
    <Brand/>
    {project?<><button className="pv-home" onClick={()=>send({type:'shelf'})}><FolderOpen/>Projects</button>
      <ChevronRight className="pv-separator"/>
      <h1 title={project.name}>{project.name}</h1>
    </>:<><button className="pv-home" onClick={()=>send({type:'exit'})}><ArrowLeft/>World Builder</button>
      <a className="mv-review-link" href="#review"><MessagesSquare/>Review</a></>}
    <div className="pv-tools">
      <Feedback s={s}/>
      {project&&<>
        <span className={dirty(s)?'pv-dirty':'pv-saved'} role="status">{dirty(s)?<>Unsaved changes</>:<><Check/>Saved</>}</span>
        <button className="btn" aria-label="Files" title="Import or export JSON" onClick={()=>send({type:'dialog',dialog:'files'})}><FileJson/><span>Files</span></button>
        <button className="btn primary" title="Save this private working copy here" disabled={!!s.uncertain||s.reading} onClick={()=>send({type:'save'})}><Save/>Save</button>
      </>}
    </div>
    <ThemeToggle/>
  </header>
}

function PreviewCard({model,chosen,send}:{model:Model,chosen?:boolean,send:Dispatch}){
  const info=<>
    <Preview model={model}/>
    <div className="pv-info">
      <div><h3>{model.title}</h3><span className="pv-rev">Rev {model.revision}</span></div>
      <p>{model.summary}</p>
      <small>{model.owner} · {model.id}</small>
      <div className="pv-counts"><Layers3/>{count(model.items.length,'item')} · {count(model.links.length,'link')}</div>
    </div>
  </>
  const className='pv-catalogue-card '+tone(pin(model))
  return chosen===undefined?<article className={className}>{info}</article>
    :<label className={className}>
      <input type="checkbox" aria-label={model.title+' · '+model.id+' · Rev '+model.revision}
        checked={chosen} onChange={()=>send({type:'choose',pin:pin(model)})}/>
      {info}
    </label>
}

function Shelf({s,send,launcher}:Props & {launcher?:ReactNode}){
  // Only the local preview serves both pages. A standalone file, packaged
  // review or handoff sandbox must not rely on a neighbouring application.
  const assistant=!launcher&&document.querySelector('meta[name="mv-assistant"]')&&location.origin.startsWith('http://127.0.0.1:')&&['/','/index.html'].includes(location.pathname)
    &&!document.querySelector('meta[name="stdo-handoff"]')&&!document.getElementById('mv-review')?.textContent
  return <main className="pv-shelf">
    <div className="pv-welcome">
      <div><h1 tabIndex={-1} data-place="location">Projects</h1>
        <p>Explore a question or bring your own models together.
          {!launcher&&document.querySelector('meta[name="mv-canvas"]')&&
            <a className="pv-assistant" href={location.protocol==='file:'?'./multiverse-lab/world-canvas/index.html':'./canvas.html'}>Open canvas<ArrowRight/></a>}
          {assistant&&<> <a className="pv-assistant" href="./embed.html#project">Assistant workspace<ArrowRight/></a></>}</p></div>
      <ImportButton s={s} send={send}/>
    </div>
    <form className="pv-create" onSubmit={e=>{e.preventDefault();send({type:'create'})}}>
      <label htmlFor="project-name">Project name</label>
      <div><input id="project-name" maxLength={80} value={s.name} placeholder="Name your project" autoComplete="off"
        onChange={e=>send({type:'name',name:e.target.value})}/>
        <button className="btn primary" disabled={!s.name.trim()||importing(s)}><Plus/>Create project</button></div>
      <small>Start empty, then choose the model revisions to explore.</small>
    </form>
    {!!s.shelf.projects.length&&<section aria-labelledby="pv-saved">
      <h2 id="pv-saved">{temporary?'Saved in this panel':'Saved projects'}</h2>
      <div className="pv-saved-list">{s.shelf.projects.map(project=>
        <button key={project.id} disabled={importing(s)} aria-label={'Open '+project.name+' · '+project.id} onClick={()=>send({type:'resume',project})}>
          <span className="pv-sign"><FolderOpen/></span>
          <span><strong>{project.name}</strong>
            <small>{count(project.members.length,'model')} · {place(project,forProject(s.shelf,project).catalog,project.view)}</small>
            {s.shelf.projects.some(p=>p.name===project.name&&p.id!==project.id)&&<small>{project.id}</small>}
          </span>
          <ArrowRight/>
        </button>)}</div>
    </section>}
    {launcher}
    <Starters send={send} disabled={!!s.uncertain||importing(s)}/>
    <section aria-labelledby="pv-worlds">
      <h2 id="pv-worlds">Available world models</h2>
      <p>Explore these read-only revisions in a project or import your own JSON.</p>
      <div className="pv-catalogue">{s.shelf.catalog.map(m=><PreviewCard key={key(pin(m))} model={m} send={send}/>)}</div>
    </section>
  </main>
}

function Choose({s,send}:Panel){
  const models=available(s)
  return <>
    <p>Each model stays with its owner. Your project keeps a reference to this exact revision.</p>
    {!models.length?<p>All available revisions are in this project. Import a model to add another.</p>:
      <div className="pv-catalogue">{models.map(m=>
        <PreviewCard key={key(pin(m))} model={m} send={send} chosen={s.chosen.some(p=>key(p)===key(pin(m)))}/>)}</div>}
    <div className="pv-choose">
      {!!models.length&&<button className="text" onClick={()=>send({type:'chooseAll'})}>
        {models.length===s.chosen.length?'Clear selection':'Select all'}</button>}
      <ImportButton s={s} send={send}/>
      {!!models.length&&<button className="btn primary" disabled={!s.chosen.length}
        onClick={()=>send({type:'add',pins:s.chosen})}><Plus/>Add {s.chosen.length?count(s.chosen.length,'model'):'models'}</button>}
    </div>
  </>
}

function Overlay({s,send}:Panel){
  if(!s.dialog)return null
  const title={files:'Project files',models:'Add models',trail:'Your trail',leave:'Leave this project?'}[s.dialog]
  const close=()=>send({type:'close'})
  return <dialog className={'pv-dialog pv-'+s.dialog} aria-labelledby="pv-dialog-title" onCancel={e=>{e.preventDefault();close()}}>
    <div className="dialog-head"><h2 id="pv-dialog-title">{title}</h2><button className="icon" aria-label="Close" onClick={close}><X/></button></div>
    <div className="dialog-body">
      <Status s={s} send={send}/>
      {s.dialog==='models'&&<Choose s={s} send={send}/>}
      {s.dialog==='trail'&&<Trail s={s} send={send}/>}
      {s.dialog==='leave'&&<>
        <p>You have unsaved changes in <b>{s.project.name}</b>. Stay and save to keep this view.</p>
        <div className="dialog-actions">
          <button className="btn" onClick={()=>send({type:'discard'})}>Discard changes</button>
          <button className="btn primary" onClick={close}>Stay in project</button>
        </div>
      </>}
      {s.dialog==='files'&&<>
        <h3>{s.project.name}</h3>
        <small>{s.project.id}</small>
        <SharedViews s={s} send={send}/>
        <h3>Local library</h3>
        <p>Import models or inspect a matching project file. Use the Projects shelf for a different project.</p>
        <div className="actions"><ImportButton s={s} send={send}/>
          <button className="btn" onClick={()=>send({type:'refresh'})}><RefreshCw/>Refresh library</button></div>
        <h3>My private copy</h3>
        <p>Save keeps your place in {lifetime}. A private export includes your search, trail, camera, focus and kept items in the original format. It omits named views.</p>
        <button className="btn" onClick={()=>send({type:'privateCopy'})}><Download/>Export private copy</button>
      </>}
    </div>
  </dialog>
}

function Toolbar({s,send}:Panel){
  const {project,shelf}=s
  const scenario=useMemo(()=>scenarioFor(project,shelf),[project.id,project.members,shelf])
  const v=project.view
  const setQuery=(query:string)=>send({type:'navigate',msg:{type:'view',patch:{query}}})
  const clear=()=>{setQuery('');send({type:'focus',place:'search'})}
  return <>
    <div className="pv-bar">
      <div className="pv-route">
        <button className="btn" aria-label="Back" disabled={!project.trail.length} onClick={()=>send({type:'navigate',msg:{type:'back'}})}>
          <ArrowLeft/><span>Back</span>
        </button>
        <button className="pv-plain" data-place="overview" onClick={()=>send({type:'navigate',msg:{type:'overview'}})}>Overview</button>
        {v.active&&<><ChevronRight/>
          <button className="pv-plain" data-place="active" onClick={()=>send({type:'navigate',msg:{type:'open',pin:v.active!}})}>
            {problem(project,shelf.catalog,v.active)?v.active.model:findModel(shelf.catalog,v.active)?.title}
          </button></>}
        <button className="pv-plain" aria-label="Show trail" title="Show trail" onClick={()=>send({type:'dialog',dialog:'trail'})}>
          <History/>Trail · {project.trail.length}
        </button>
        <Play s={s} send={send}/>
        {scenario?.data&&<Play scenario={{trial:scenario.sample&&<ScenarioRun sample={scenario.sample}/>}} send={send} s={{...s,project:scenario.data.project,
          confirmed:null,shelf:{projects:[],issues:[],catalog:scenario.data.models}}}/>}
      </div>
      <div className="pv-search">
        <Search/>
        <input type="search" data-place="search" aria-label="Search project" placeholder="Search project"
          value={v.query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{
            if(e.key==='Escape'){e.preventDefault();clear()}
            if(e.key==='Enter'&&v.query.trim()){
              e.preventDefault()
              const items=search(project,shelf.catalog,v.query)
              if(items.length===1)send({type:'navigate',msg:{type:'select',ref:items[0].ref},origin:'search'})
              else if(items.length)send({type:'focus',place:'result-'+key(items[0].ref)})
            }
          }}/>
        {v.query?<button aria-label="Clear search" onClick={clear}><X/></button>:<kbd>⌘ K</kbd>}
      </div>
      <div className="pv-layer">
        <button aria-label="Map" data-place="map" aria-pressed={v.layer==='map'} onClick={()=>send({type:'navigate',msg:{type:'view',patch:{layer:'map'}}})}><MapIcon/>Map</button>
        <button aria-label="List" data-place="list" aria-pressed={v.layer==='list'} onClick={()=>send({type:'navigate',msg:{type:'view',patch:{layer:'list'}}})}><List/>List</button>
      </div>
      <button className="btn" aria-label="Add models" title="Add models" onClick={()=>send({type:'dialog',dialog:'models'})}><Plus/><span>Add models</span></button>
    </div>
    {scenario?.error&&<div className="pv-warning" role="status"><TriangleAlert/>{scenario.error}</div>}
    {!!project.kept.length&&<div className="pv-kept"><PinIcon/><b>Kept</b>
      {project.kept.map(item=>{
        const missing=problem(project,shelf.catalog,item)
        const title=!missing?findItem(shelf.catalog,item)!.title:item.item
        const detail=title+' · '+item.model+' · Rev '+item.revision+' · '+item.item
        return <div key={key(item)}>
          <button data-place={'kept-'+key(item)} aria-label={detail} title={missing??detail} disabled={!!missing}
            onClick={()=>send({type:'navigate',msg:{type:'select',ref:item}})}>{title}{missing&&' · unavailable'}</button>
          <button data-place={'remove-'+key(item)} aria-label={'Remove '+title+' from view'} onClick={()=>send({type:'navigate',msg:{type:'unkeep',ref:item}})}><X/></button>
        </div>
      })}
    </div>}
  </>
}

function Workspace({s,send}:Panel){
  const {project}=s
  if(!project.members.length)return <main className="pv-shelf pv-empty">
    <h2 tabIndex={-1} data-place="location">Choose your first models</h2>
    <Choose s={s} send={send}/>
  </main>
  const {query,layer}=project.view
  return <>
    <Toolbar s={s} send={send}/>
    <main className="pv-work">
      {query.trim()?<Results s={s} send={send}/>:layer==='list'?<ItemList s={s} send={send}/>:<ProjectMap s={s} send={send}/>}
      <Inspector s={s} send={send}/>
    </main>
  </>
}

type Accessory={launcher?:ReactNode,connection?:ComponentType<Panel>}
export function Projects({launcher,connection:Connection,...boundary}:Boundary & Accessory){
  const {s,send}=useProjects(boundary)
  const active=s.project&&{...s,project:s.project}
  return <div className={'pv'+(active?.project.members.length?' pv-open':'')} onFocusCapture={e=>{
    if(e.target.closest('dialog.pv-feedback-dialog,dialog.pv-play-dialog'))return
    const place=e.target.dataset.place
    if(place&&place!==s.place)send({type:'focused',place})
  }}>
    <Header s={s} send={send}/>
    {temporary&&<div className="sc-lifetime">Session only · Use Files to export this project and its models before closing the panel.</div>}
    <input type="file" id="project-file" hidden accept="application/json,.json"
      onChange={e=>{const file=e.target.files?.[0];if(file)send({type:'file',file})}}/>
    {!s.dialog&&<Status s={s} send={send}/>}
    {active&&Connection&&<Connection s={active} send={send}/>}
    {active?<><Workspace s={active} send={send}/><Overlay s={active} send={send}/></>:<Shelf s={s} send={send} launcher={launcher}/>}
  </div>
}

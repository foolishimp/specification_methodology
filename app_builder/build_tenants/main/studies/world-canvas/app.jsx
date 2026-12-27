import {useState,useRef,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowRight,Box,ChartGantt,ChevronLeft,ChevronRight,Download,FileUp,Layers,Map,Network,
  PanelRight,Pause,Play,Plus,Redo2,Save,SkipForward,Undo2,X} from 'lucide-react'
import {ThemeToggle} from '../../code/theme.tsx'
import {blank,harbour,fresh,read,step,uid} from './workspace.mjs'
import {decode,encode} from './candidate/machine.ts'
import {Board,Timeline} from './board.jsx'
import {Site} from './art.jsx'
import {Inspector} from './inspector.jsx'

const prefix='multiverse.local.canvas.1.'
const views=[['world','World',Map],['systems','Systems',Network],['timeline','Timeline',ChartGantt]]
function saved() {
  try {
    return Object.keys(localStorage).filter(k=>k.startsWith(prefix)).flatMap(key=>{
      try {return [{key,name:JSON.parse(localStorage.getItem(key)).name}]}catch{return []}
    })
  } catch{return []}
}
function Projects({open,resume,load,back}) {
  const files=useRef(null)
  return <main className="projects">
    <div className="chooser">
      <div className="kicker"><Layers/>Multiverse · World Builder</div>
      <h1>Choose a project</h1>
      <p>Build a world from models, then run its applications.</p>
      {back&&<button className="return" onClick={back}>Return to the open canvas<ArrowRight/></button>}
      <div className="starter-grid">
        <button aria-label="New world" onClick={()=>open(blank())}>
          <span className="sample blank"><Plus/></span><strong>New world</strong><span>Start with an empty canvas</span></button>
        <button aria-label="Harbour Works" onClick={()=>open(harbour())}>
          <span className="sample"><Site skin="energy"/><Site skin="oil"/></span><strong>Harbour Works</strong>
          <span>Explore two apps and four models</span></button>
      </div>
      {saved().map(({key,name})=><button key={key} className="return" onClick={()=>resume(key)}>Resume {name}<ArrowRight/></button>)}
      <input ref={files} hidden type="file" accept=".json,application/json" onChange={e=>{load(e.target.files[0]);e.target.value=''}}/>
      <div className="open-files">
        <button onClick={()=>files.current.click()}><FileUp/>Open canvas file</button>
        <a href={location.protocol==='file:'?'../project-play/index.html':'/play'}>G7 trade and build chain<ArrowRight/></a>
      </div>
    </div>
  </main>
}

function Naming({kind,s,close,send,after}) {
  const ref=useRef()
  const {app,unit}=read(s)
  const specs={
    custom:['Create a model','My measure','Add model'],
    duplicate:['Duplicate app',app.name+' copy','Create copy'],
    model:['Save as model',app.name+' model','Save model'],
    rename:['Rename instance',unit?.name,'Rename'],
    new:['New app','Application '+(s.project.apps.length+1),'Create app'],
    project:['Name project',s.project.name,'Rename'],
    app:['Name application',app.name,'Rename']
  }
  const [heading,initial,submit]=specs[kind]
  useEffect(()=>{ref.current.showModal();ref.current.querySelector('input').select()},[])
  return <dialog ref={ref} onCancel={close} aria-label={heading}>
    <form onSubmit={e=>{
      e.preventDefault()
      const name=e.currentTarget.elements.title.value.trim()
      if(!name)return
      const type=({model:'saveModel',project:'name',app:'rename'})[kind]??kind
      const form=e.currentTarget.elements
      send({type,name,id:kind==='rename'?unit.id:kind==='app'?undefined:uid(),
        purpose:form.purpose?.value,unit:form.unit?.value,operation:form.operation?.value})
      close()
      if(kind==='duplicate'||kind==='new')after()
    }}>
      <h2>{heading}</h2>
      {kind==='model'&&<p>Keep this assembly and its current inputs as one reusable model. Runs stay with the application.</p>}
      {kind==='duplicate'&&<p>Place a separate copy with fresh instance identities and an empty run history.</p>}
      <label>Name<input name="title" required maxLength="100" defaultValue={initial}/></label>
      {kind==='custom'&&<>
        <label>Purpose<input required name="purpose" placeholder="What should this model tell you?" maxLength="600"/></label>
        <label>Operation<select name="operation">
          <option value="measure">Measure a quantity</option>
          <option value="add">Add two measures</option>
          <option value="subtract">Subtract two measures</option>
          <option value="ratio">Ratio of two measures</option>
        </select></label>
        <label>Input unit<input required name="unit" maxLength="40" placeholder="e.g. pieces"/></label>
        <p>This is a local draft. Place a copy, then set its input values in the inspector.</p>
      </>}
      <div className="actions"><button type="button" onClick={close}>Cancel</button>
        <button className="primary">{submit}</button></div>
    </form>
  </dialog>
}
function Playback({s,send}) {
  const {record,cursor,event}=read(s)
  if(!record)return null
  const count=record.trace.steps.length,i=cursor.index,seek=index=>send({type:'seek',index})
  return <div className="playback">
    <button onClick={()=>send({type:'play'})} aria-label={s.playing?'Pause':'Play trace'}>{s.playing?<Pause/>:<Play/>}</button>
    <button onClick={()=>seek(i-1)} aria-label="Previous step" disabled={i===0}><ChevronLeft/></button>
    <span>{i+1} / {count}</span>
    <button onClick={()=>seek(i+1)} aria-label="Next step" disabled={i+1>=count}><ChevronRight/></button>
    <input type="range" aria-label="Step" min="0" max={count-1} value={i} onChange={e=>seek(+e.target.value)}/>
    <button onClick={()=>seek(count-1)} aria-label="Last step"><SkipForward/></button>
    <strong>{event?.name} · {event?.value}</strong>
  </div>
}
function App() {
  const [s,update]=useState(()=>location.hash==='#harbour'?fresh(harbour()):null)
  const [home,showHome]=useState(!s),[key,setKey]=useState(()=>prefix+uid())
  const [brush,pick]=useState(null),[dialog,ask]=useState(null)
  const [panel,toggle]=useState(()=>window.innerWidth>=900)
  const [notice,tell]=useState(''),[loaded,mark]=useState(0)
  const tools=useRef(null)
  const x=s&&read(s)
  function open(project,fileKey=prefix+uid(),stored=false) {
    update(fresh(project));setKey(fileKey);mark(stored?project.runs.length:0)
    showHome(false);pick(null);tell('')
  }
  function send(m) {
    try {
      update(step(s,m))
      if(!['place','plan','move'].includes(m.type))pick(null)
      if(['saveModel','custom'].includes(m.type)){
        tell('Model added to the build tray')
        requestAnimationFrame(()=>{const el=document.querySelector('.palette');if(el)el.scrollLeft=el.scrollWidth})
      }
    }catch(error){tell(error.message)}
  }
  const fit=()=>requestAnimationFrame(()=>tools.current?.frame())
  useEffect(()=>{
    if(!notice)return
    const timer=setTimeout(()=>tell(''),5000)
    return ()=>clearTimeout(timer)
  },[notice])
  useEffect(()=>{
    if(!s?.playing||home)return
    const timer=setTimeout(()=>send({type:'tick'}),780)
    return ()=>clearTimeout(timer)
  },[s,home])
  useEffect(()=>{
    const handle=e=>{if(e.key==='Escape')pick(null)}
    window.addEventListener('keydown',handle)
    return ()=>window.removeEventListener('keydown',handle)
  },[])
  function save() {
    try {localStorage.setItem(key,encode(s.project));tell('Saved on this device')}
    catch{tell('Local save is unavailable. Download a canvas file instead.')}
  }
  function download(){
    const href=URL.createObjectURL(new Blob([encode(s.project)],{type:'application/json'}))
    const link=document.createElement('a')
    link.href=href;link.download=s.project.name+'.canvas.json';link.click()
    setTimeout(()=>URL.revokeObjectURL(href),2000)
  }
  function restore(raw,k) {
    try {open(decode(raw),k,true)}catch{tell('Cannot open this canvas. Check its format, model revisions and connections.')}
  }
  function place(p) {
    if (!brush)return
    send({type:'place',model:brush,id:uid(),x:Math.round(p.x),y:Math.round(p.y)})
    pick(null)
  }
  function locate(app,id) {
    const a=s.project.apps.find(a=>a.id===app)
    send({type:'activate',id:app,unit:id})
    const target=a?.units.find(u=>u.id===(id??s.selected[app]))
    if(target)tools.current?.focus(target)
  }
  return <>
    {home&&<Projects open={open} resume={k=>restore(localStorage.getItem(k),k)}
      back={s?()=>showHome(false):null} load={async f=>{if(f)restore(await f.text())}}/>}
    {s&&!home&&<div className={'studio '+(panel?'inspecting':'')}>
      <header>
        <button className="brand" aria-label="Projects" title="Projects" onClick={()=>{
          update({...s,playing:false});pick(null);showHome(true)
        }}><Layers/><b>Multiverse</b></button>
        <button className="project-title" title="Rename project" onClick={()=>ask('project')}>{s.project.name}</button>
        <nav aria-label="Perspective">
          {views.map(([view,label,Icon])=><button key={view} aria-label={label} aria-pressed={s.view===view}
            onClick={()=>send({type:'view',view})}><Icon/>{label}</button>)}
        </nav>
        <div className="global">
          <button aria-label="Save project" title="Save on this device" onClick={save}><Save/></button>
          <button aria-label="Download project" title="Download canvas file" onClick={download}><Download/></button>
          <ThemeToggle/>
          <button aria-label="Inspector" aria-pressed={panel} onClick={()=>toggle(!panel)} title="Inspector"><PanelRight/></button>
        </div>
      </header>
      <main className="workspace">
        <div className="strip">
          <button title="Name application" disabled={x.historic} onClick={()=>ask('app')}><Box/>{x.app.name}</button>
          <small>{x.historic?'Past revision':x.record?'Recorded run':'Draft'} · R{x.app.revision}</small>
          <div className="tools"><button aria-label="Undo" title="Undo" disabled={!s.past.length} onClick={()=>send({type:'undo'})}><Undo2/></button>
            <button aria-label="Redo" title="Redo" disabled={!s.future.length} onClick={()=>send({type:'redo'})}><Redo2/></button>
          </div>
          <button className="primary" disabled={x.historic||!x.app.units.length} onClick={()=>send({type:'run'})}><Play/>Run app</button>
        </div>
        <Board {...{s,send,brush,place,tools}} cancel={()=>pick(null)}/>
        {s.view==='timeline'&&<Timeline {...{s,send}}/>}
        <Playback {...{s,send}}/>
        {s.view!=='timeline'&&<div className="dock">
          <div className="tool-head"><strong>Build</strong><small>Pick &amp; place</small></div>
          <div className="palette">{s.project.library.map(m=>
            <button key={m.id} aria-label={'Place '+m.name} title={'Place '+m.name}
              aria-pressed={brush?.id===m.id} disabled={x.historic} onClick={()=>{
                if(s.view==='systems'&&s.expanded)send({type:'view',view:'world'})
                pick(brush?.id===m.id?null:m)
                tools.current?.board()
              }}>
              <Site skin={m.skin}/><span>{m.name}</span>
            </button>)}</div>
          <button className="add-model" disabled={x.historic} onClick={()=>ask('custom')} aria-label="New model"><Plus/>New model</button>
        </div>}
      </main>
      {panel&&<Inspector {...{s,send,locate}} dialog={ask} stored={x.cursor?.run<loaded}/>}
      {dialog&&<Naming kind={dialog} s={s} close={()=>ask(null)} send={send} after={fit}/>}
    </div>}
    {notice&&<div role="status" className="toast">{notice}<button aria-label="Dismiss" onClick={()=>tell('')}><X/></button></div>}
  </>
}
createRoot(document.getElementById('app')).render(<App/>)

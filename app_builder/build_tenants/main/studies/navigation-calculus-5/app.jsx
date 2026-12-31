import {Desk,HudSettings,useWorkspace,workspaceActions} from './HUD.jsx'
import {openPin} from './workspace.mjs'
import {PanelsTopLeft,Pin} from 'lucide-react'
import {DrawingTools} from './renderers.jsx'
import {presentation} from './presentation.mjs'
import {Areas,Views} from './panels.jsx'
import {defaults,modes,changeMode,loadViews,recall} from './detail.mjs'
import {scrollPreference} from './input.mjs'
import {pathKey,atlas} from './geometry.mjs'
import './offline.mjs'
import React,{useMemo,useState,useRef,useLayoutEffect,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Workflow,Blocks,ArrowLeft,ArrowRight,ArrowUp,BookOpen,Bookmark,BookmarkCheck,ChevronRight,Clock3,
  Database,Download,FileUp,Focus,GitBranch,Home,Layers3,Link2,List,Map as MapIcon,
  RotateCcw,Save,ScanSearch,Search,Trash2,X} from 'lucide-react'
import d from 'study:catalogue'
import {readerVisit} from './observation.mjs'
import {cameraStep,keptIndex,initial,transition,subject,getPlace,projection,questions,save,restore} from './navigation.mjs'
import {machineView,inspectionContext} from './runtime.mjs'
import {MapView,ListView,styleFor,Reading} from './Map.jsx'

const all=Object.values(d.nodes)
const totalLinks=all.reduce((v,n)=>v+n.links.length,0)
const key='multiverse.navigation.study5.canvas.private'
function download(name,contents) {
  const url=URL.createObjectURL(new Blob([contents],{type:'application/json'}))
  const a=document.createElement('a')
  a.href=url;a.download=name;a.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
}
const activeKey=()=>document.activeElement?.dataset.focus||''
function Dialog({title,close,children}) {
  const el=useRef(null)
  useLayoutEffect(()=>{
    const dialog=el.current
    dialog.showModal()
    dialog.querySelector('input[type=search]')?.focus()
    return ()=>dialog.close()
  },[])
  return <dialog ref={el} aria-label={title} onCancel={close} onClick={e=>{if(e.target===el.currentTarget)close()}}>
    <article><div className="dialogTitle"><h2>{title}</h2><button onClick={close} aria-label="Close"><X/></button></div>{children}</article>
  </dialog>
}
function Finder({send,close,state,bookmarks}) {
  const [query,change]=useState('')
  const words=query.toLowerCase().trim().split(/\s+/)
  const kept=state.kept.map(v=>subject(d,v))
  const options=bookmarks?kept:query.trim()?all.filter(n=>{
    const hay=[n.title,n.id,n.kind,n.owner,n.summary,d.nodes[n.record]?.collection].join(' ').toLowerCase()
    return words.every(word=>hay.includes(word))
  }).sort((a,b)=>Number(b.title.toLowerCase().includes(query.toLowerCase()))-Number(a.title.toLowerCase().includes(query.toLowerCase()))):
    (d.suggestions??[]).map(id=>d.nodes[id]).filter(Boolean)
  const go=(id,index)=>{close();send(bookmarks?{type:'find',kept:index}:{type:'find',id})}
  return <Dialog title={bookmarks?'Kept subjects':'Find a subject'} close={close}>
    {!bookmarks&&<div className="input"><Search/><input type="search" placeholder="Search names, questions or exact IDs" aria-label="Search subjects" value={query}
      onChange={e=>change(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&options.length===1)go(options[0].id)}}/></div>}
    <p className="tiny">{bookmarks?'Private to your saved place':query.trim()?options.length+' matches · check the source and revision':'Suggested investigations'}</p>
    {!options.length&&<p>{bookmarks?'Use the bookmark in the inspector to keep a subject.':'No match. Try a shorter name or another ID.'}</p>}
    <div className="results">{options.map((n,i)=><button key={i} data-subject={n.id} onClick={()=>go(n.id,i)}>
      <span className="pin" style={{'--tone':styleFor(d,n).colour}}/><span>{n.title}<small>{n.id} · {n.record&&d.nodes[n.record].collection+' · '}{n.kind} · {n.provenance?.label??"Unknown basis"}</small>
        {bookmarks&&<KeptPlace v={state.kept[i]}/>}</span><ArrowRight/></button>)}</div>
  </Dialog>
}
const route=v=>[...v.path.map(step=>step.surface+' / '+step.pick),v.surface+' / '+(v.pick??'whole surface')].join(' → ')
const arrival=v=>v.via?v.via.from+' · '+v.via.label+(v.via.edge?' · '+v.via.edge:''):'Direct'
function KeptPlace({v}) {
  const n=subject(d,v), p=getPlace(d,v)
  return <>
    <small>{p?.title||n.title} · {route(v)}</small>
    <small>{arrival(v)}{v.via&&' from '+route(v.via.origin)}</small>
    <small>{v.view} · {v.overlay} · {v.x}, {v.y} · {Math.round(v.z*100)}% of region fit</small>
    <small>{inspectionContext(d,v,n)?.summary}</small>
    {v.overlay!=='Structure'&&<Reading result={projection(d,v,n)}/>}
    {v.mirror&&<small>Captured {route(v.mirror)} · {v.mirror.context?.summary}</small>}
  </>
}
function MachinePanel({view,send,children}) {
  if(!view)return <p>Machine unavailable. No case controls.</p>
  const {controls,values,panel}=view
  function control(c){
    const update=value=>send({type:c.branch?'branch':'seek',[c.key]:value})
    const value=values[c.key]
    if(c.toggle)return <label key={c.key} className="check"><input type="checkbox" checked={value}
      onChange={e=>update(e.target.checked)}/> {c.label}</label>
    if(c.buttons)return <React.Fragment key={c.key}>
      <div className="eyebrow"><GitBranch/>{c.label}</div>
      <div className="segments">{c.options.map(([key,label])=><button key={key} data-focus={'case:'+key}
        aria-pressed={value===key} onClick={()=>update(key)}>{label}</button>)}</div>
    </React.Fragment>
    return <label key={c.key} className="machineField">{c.label}
      <select aria-label={c.label} value={value} data-focus={'option:'+c.key}
        onChange={e=>update(c.options[e.target.selectedIndex][0])}>
        {c.options.map(([key,label])=><option key={key} value={key}>{label}</option>)}
      </select></label>
  }
  return <section className="machinePanel" data-testid={panel.id}>
    <div className="eyebrow"><Clock3/> {panel.title}</div>
    <div className="selectors">{controls.filter(c=>!c.toggle&&!c.buttons).map(control)}</div>
    <div className="reading"><Reading result={panel.primary}/></div>
    {children}
    {panel.trace&&<pre className="steps">{panel.trace}</pre>}
    {panel.related.map(([label,result])=><div className="related" key={label}><small>{label}</small><Reading result={result}/></div>)}
    {panel.notes.map((note,i)=><p key={i}>{note}</p>)}
    {controls.filter(c=>c.toggle||c.buttons).map(control)}
    <small>{panel.foot}</small>
    {panel.details?.map(([title,text])=><details key={title}><summary>{title}</summary><pre>{text}</pre></details>)}
  </section>
}
function Origin({m}) {
  const item=d.nodes[m.id], c=m.context
  const rows=[
    ['Subject',m.id+' · rev '+m.revision],['Surface',d.nodes[m.surface].title],['Placement',m.pick||'Whole surface'],
    ['Route',route(m)],['Via',arrival(m)],['From',m.via?route(m.via.origin):'Direct'],
    ['Renderer',m.view==='map'?'Spatial map':'Ordered text'],['Question',m.overlay],
    ['Camera',m.x+', '+m.y+' · '+Math.round(m.z*100)+'% of region fit'],['Depth',m.depth],
    ['Focus',m.focus||'None'],['Scroll','Panel '+m.scroll+' · List '+m.listScroll],
    ['Source',m.source],...(item.record?[['Record',d.nodes[item.record].collection+' · '+item.record]]:[]),...(c?.rows??[])
  ]
  return <>
    <h2>{item.title}</h2>
    <Reading result={projection(d,m,item)}/>
    {c&&<p>{c.summary}</p>}
    <dl>{rows.map(([k,v])=><React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>)}</dl>
  </>
}
function VisitMirror({m,send}) {
  return <section className="reflection">
    <div className="eyebrow" data-kind={readerVisit.kind}><Focus/> {readerVisit.label}</div>
    <Origin m={m}/>
    {m.prior.map((frame,i)=><details key={i}><summary>Prior visit · {frame.id} · {frame.context?.summary}</summary>
      <Origin m={frame}/></details>)}
    {m.truncated&&<small>Showing the eight latest captures.</small>}
    <button className="line" onClick={()=>send({type:'back'})}><ArrowLeft/>Back one visit</button>
  </section>
}
function RecordContext({n,send}) {
  const record=d.nodes[n.record], peers=n.links.filter(l=>l.kind==='identity')
  return <section className="identity" data-record={record.id}>
    <div className="eyebrow"><Blocks/> {peers.length?'Shared revision':'Single record'}</div>
    <strong>{record.collection}</strong>
    <code>{n.id}</code>
    <details><summary>Source appearances · {record.appearances.length}</summary>
      {record.appearances.map((a,i)=><p key={i}>{a.member?'Member of ':'Stored in '}{a.name}{a.review&&' · proposal revision '+a.proposalRevision}
        <code>{a.project}</code>{a.review&&<code>Review {a.review}</code>}</p>)}
      <code>{n.source}</code>
    </details>
    {peers.length>0&&<>
      <p>Same model content across {peers.length+1} records. Each keeps its own context. No authority or replacement follows.</p>
      {peers.map(l=><button key={l.id} className="relation" data-focus={'link:'+l.id} data-peer={l.to}
        onClick={()=>send({type:'follow',id:l.id})}>
        <span><small>{n.original?'Same item':'Same revision'} · {d.nodes[d.nodes[l.to].record].collection}</small>
          <code>{l.to}</code></span><ArrowRight/></button>)}
    </>}
  </section>
}
function Details({state,send,panel,heading,pin}) {
  const v=state.visit,n=subject(d,v),surface=d.nodes[v.surface],p=getPlace(d,v)
  const relations=n.links.filter(l=>l.kind!=='identity'&&!l.guarded)
  const routes=n.links.filter(l=>l.guarded)
  const {colour}=styleFor(d,n), kept=keptIndex(state)>=0
  return <aside ref={panel} style={{'--tone':colour}} aria-label="Inspector">
    <div className="kicker"><span className="eyebrow"><span className="pin"/>{n.kind} · {n.basis}</span>
      <button className="pinAction" aria-label="Pin observation" title="Freeze this reading in your HUD" onClick={()=>pin(v,p?.title||n.title)}><Pin/>Pin</button>
      <button data-focus="keep" aria-label={kept?'Remove from kept':'Keep subject'} className={kept?'lit':''} title="Keep subject" onClick={()=>send({type:'keep'})}>{kept?<BookmarkCheck/>:<Bookmark/>}</button></div>
    <h1 ref={heading} tabIndex={-1}>{n.title}</h1>
    <small className="origin">{n.provenance?.label??"Unknown basis"}{n.provenance?.gap&&' · '+n.provenance?.gap}</small>
    {n.shortcut&&<button className="line shortcut" data-focus="shortcut" onClick={()=>send({type:'find',id:n.shortcut.to})}>
      <Workflow/>{n.shortcut.label}<ArrowRight/></button>}
    <p className="intro">{n.summary}</p>
    {v.overlay!=='Structure'&&<div className="answer"><Layers3/>{v.overlay} <Reading result={projection(d,v,n)}/></div>}
    {p&&n.children.length>0&&<button className="enter" data-focus="enter" onClick={()=>send({type:'enter'})}>Enter {n.title}<ArrowRight/></button>}
    {d.inspection&&n.inspectHere&&<button className="line inspect" data-focus="inspect-here" onClick={()=>send({type:'inspect'})}><ScanSearch/>Inspect this canvas</button>}
    {n.machine&&<MachinePanel key={n.id} view={machineView(d,v,n)} send={send}>
      {routes.length>0&&<div className="machineRoutes">{routes.map(l=><button key={l.id} data-focus={'link:'+l.id}
        title={d.nodes[l.to].title} onClick={()=>send({type:'follow',id:l.id})}>{l.label}<ArrowRight/></button>)}</div>}
    </MachinePanel>}
    {v.mirror&&(n.id===d.inspection?.surface||v.pick===d.inspection?.pick)&&<VisitMirror m={v.mirror} send={send}/>}
    {n.record&&<RecordContext key={n.id} n={n} send={send}/>}
    {relations.length>0&&<section><div className="eyebrow"><Link2/> Follow a relationship <span className="count">{relations.length}</span></div>
      {relations.map(l=><button className="relation" key={l.id} data-focus={'link:'+l.id} onClick={()=>send({type:'follow',id:l.id})}>
        <span><small>{l.label}{l.kind!=='relation'?' · '+l.kind:''}</small><b>{d.nodes[l.to].title}</b></span><ArrowRight/></button>)}</section>}
    {n.children.length>0&&!p&&<section><div className="eyebrow"><Layers3/> On this surface <span className="count">{n.children.length}</span></div>
      {n.children.map(c=><button className="row" aria-label={(d.nodes[c.ref].children.length?'Open ':'Inspect ')+(c.title||d.nodes[c.ref].title)} key={c.id} data-focus={'row:'+c.id} onClick={()=>send(d.nodes[c.ref].children.length?{type:'enter',pick:c.id}:{type:'select',pick:c.id})}><span>{c.title||d.nodes[c.ref].title}</span><ChevronRight/></button>)}</section>}
    {n.evidence.length>0&&<section><div className="eyebrow"><BookOpen/> Evidence</div>
      {n.evidence.map((e,i)=><details key={i} open={n.evidence.length===1}><summary>{e.title} · {n.provenance?.label??"Unknown basis"}</summary><p>{e.detail}</p><code>{e.source}</code></details>)}</section>}
    <section className="source"><div className="eyebrow"><Database/> Source & identity</div>
      <p>{n.owner} · source revision {n.revision}</p><code>{n.id}</code><code>{n.source}</code>
      {n.review&&<code>Review {n.review}</code>}
      {v.via&&<p>Arrived from {d.nodes[v.via.from].title} · {v.via.label}</p>}
      {p&&<p>{surface.title} · {p.title||p.id}</p>}
      <details><summary>Source fingerprint</summary><code>SHA-256 {d.sources?.[n.source]??'Unavailable'}</code></details>
    </section>
  </aside>
}

export function App({start=()=>initial(d),dialog=null}) {
  const [appearance,setAppearance]=useState(()=>presentation())
  function present(change){
    setAppearance(presentation({...appearance,...change}))
    if(change.drawing&&change.drawing!==appearance.drawing)workspace.record('Drawing · '+change.drawing)
    if(change.drawing&&live.current.visit.view==='list')send({type:'pivot',view:'map'})
  }
  const [preference,changePreference]=useState(()=>scrollPreference())
  const selections=useRef(new Map())
  const [state,setState]=useState(start), live=useRef(state)
  const world=useMemo(()=>atlas(d,state.positions),[state.positions])
  // Only named jumps attach presentation to their exact in-memory Back entry.
  const presentations=useRef(new WeakMap())
  const workspace=useWorkspace(d,world)
  const [prefs,setPrefs]=useState(()=>({...defaults,mini:workspace.current.mini,scope:workspace.current.scope}))
  const [editing,edit]=useState(null)
  const hud=workspaceActions(workspace,prefs,setPrefs,id=>{edit(id);show('hud')},report)
  const [library,setLibrary]=useState(()=>loadViews(d,world))
  const [mode,setMode]=useState(false), [modal,show]=useState(dialog), [notice,tell]=useState('')
  const panel=useRef(),heading=useRef(),listRef=useRef(),restoreFocus=useRef(null),timer=useRef()
  const v=state.visit, n=subject(d,v), surface=d.nodes[v.surface]
  const close=()=>show(null)
  function report(s) {workspace.record(s);tell(s);clearTimeout(timer.current);timer.current=setTimeout(()=>tell(''),4300)}
  function captured() {
    const s=live.current
    return {...s,visit:{...s.visit,scroll:panel.current?.scrollTop||0,
      listScroll:listRef.current?.scrollTop||0,focus:activeKey()||s.visit.focus}}
  }
  function replace(next,focus) {
    const previous=live.current.visit
    if(previous.path!==next.visit.path)
      selections.current.set(pathKey(previous.path),previous.pick)
    if(previous.surface!==next.visit.surface||previous.pick!==next.visit.pick||previous.path!==next.visit.path&&pathKey(previous.path)!==pathKey(next.visit.path))
      workspace.record('Visited · '+(getPlace(d,next.visit)?.title||subject(d,next.visit).title))
    live.current=next
    if(focus)restoreFocus.current=focus
    setState(next)
  }
  function send(action) {
    try {
      const before=captured()
      if(action.kept!==undefined)before.visit.focus='kept'
      if(action.type==='pan'&&action.path){
        const next=cameraStep(d,before,action,action.gesture,selections.current)
        replace(next,next.visit.surface===before.visit.surface?null:'pan')
        return
      }
      const next=transition(d,before,action)
      if(action.type==='branch'||action.type==='seek'){
        const item=subject(d,next.visit)
        workspace.record(item.title+' · '+inspectionContext(d,next.visit,item).summary)
      }
      const travelled=next.back!==before.back
      if(travelled)setMode(false)
      if(action.type==='back'&&travelled&&presentations.current.has(next.visit))
        setPrefs(presentations.current.get(next.visit))
      replace(next,travelled?(action.type==='back'||action.kept!==undefined?'return':'entry'):
        action.type==='select'?'select':action.type==='pivot'?'pivot':null)
      if(action.type==='keep')report(keptIndex(next)>=0?'Exact visit kept':'Removed from kept subjects')
    } catch(err){report(err.message)}
  }
  useLayoutEffect(()=>{
    const kind=restoreFocus.current
    if(!kind)return
    restoreFocus.current=null
    if(kind==='return'||kind==='entry'){
      const focus=kind==='return'&&v.focus&&Array.from(document.querySelectorAll('[data-focus]')).find(e=>e.dataset.focus===v.focus)
      ;(focus||heading.current)?.focus({preventScroll:true})
      if(kind==='return'&&v.focus.startsWith('site:')&&v.view==='map'){
        // The destination control can be culled until its flight finishes.
        const sky=document.querySelector('.sky')
        if(sky)sky.dataset.restore=v.focus
      }
    }
    if(panel.current)panel.current.scrollTop=v.scroll
    if(listRef.current)listRef.current.scrollTop=v.listScroll
  },[state])
  useEffect(()=>{
    function keydown(e) {
      if(modal)return
      if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();show('search');return}
      if(e.target.closest('input,select,textarea'))return
      if((e.altKey&&e.key==='ArrowLeft')||e.key==='Backspace'){e.preventDefault();send({type:'back'})}
      if(e.key==='Escape'){if(mode)setMode(false);else send({type:'select',pick:null})}
    }
    window.addEventListener('keydown',keydown)
    return ()=>window.removeEventListener('keydown',keydown)
  })
  function openView(item){
    try{
      const {next,prefs:targetPrefs}=recall(d,world,captured(),item)
      presentations.current.set(next.back.at(-1),prefs)
      setPrefs(targetPrefs)
      setMode(false)
      close()
      replace(next,'entry')
    }catch{report('This view is unavailable on this map')}
  }
  function jump(pin){
    try{
      const next=openPin(d,world,captured(),pin)
      setMode(false)
      replace(next,'entry')
      report('At pinned place · using current trial')
    }catch{report('Pinned place unavailable')}
  }
  function saveHere(){
    try{
      const bytes=save(d,captured())
      localStorage.setItem(key,bytes)
      if(localStorage.getItem(key)!==bytes)throw Error()
      report('Place and private layout saved on this device')
    }catch{report('Local storage unavailable. Export your place instead.')}
  }
  function resume(bytes){
    try{replace(restore(d,bytes),'return');close();setMode(false);report('Place restored · local view')}
    catch(e){report('Could not open place. '+e.message)}
  }
  const cmd=(type,attrs={})=>()=>send({type,...attrs})
  const find=()=>show('search')
  const desk=plot=><Desk h={hud} d={d} state={state} send={send} jump={jump} find={find} plot={plot}/>
  const guide={
    Automatic:'Scroll or pinch into a place · drag across regions · 0 to fit',
    Minimal:'Only this region opens. Neighbours stay compact. Enter a place to see its contents.',
    Maximum:'All regions open · fine lines join regions · brighter lines stay inside · zoom for names',
    Hold:'Open regions stay fixed as you travel. Choose Automatic to follow zoom again.',
    Custom:'Areas sets detail for each route. Choose Focus there to isolate one branch.'
  }
  const target=surface.rollup&&surface.children.some(p=>p.ref===surface.rollup)&&d.nodes[surface.rollup]
  const context=inspectionContext(d,v,target||(n.machine?n:surface))
  const overview=target&&context&&['Cost','Risk','Evidence'].includes(v.overlay)&&projection(d,v,target)
  const counts=all.length+' subjects · '+totalLinks+' links'
  return <>
    <header>
      <button className="brand" title="All worlds" aria-label="Return to overview" data-focus="brand" onClick={cmd('find',{id:d.root})}>
        <span className="logo"><Layers3/></span>Multiverse</button>
      <DrawingTools style={appearance} change={present} list={v.view==='list'}/>
      <button aria-label="Find a subject" className="search" onClick={find} data-focus="search"><Search/><span>Find a subject</span><kbd>⌘ K</kbd></button>
      <div className="actions">
        <button className="hudToggle" aria-label="Personal HUD" title="Personal HUD · instruments and layouts" onClick={()=>hud.open(null)}><PanelsTopLeft/>HUD</button>
        {d.inspection&&<button aria-label="Inspect this canvas" title="Inspect this canvas" data-focus="inspect" onClick={cmd('inspect')}><ScanSearch/><span>Inspect</span></button>}
        <button aria-label="Kept subjects" data-focus="kept" title="Kept subjects" onClick={()=>show('kept')}><Bookmark/>{state.kept.length||null}</button>
        <button aria-label="Save place" title="Save place" data-focus="save" onClick={saveHere}><Save/><span>Save place</span></button>
        <button aria-label="Places and dataset" title="Resume, import or export" data-focus="library" onClick={()=>show('data')}><Database/></button>
      </div>
    </header>
    <main>
      <div className="work">
        <nav aria-label="Location">
          <button aria-label="Back" title="Back · ⌥←" disabled={!state.back.length} onClick={cmd('back')}><ArrowLeft/></button>
          <button aria-label="Drill up" title="Enclosing surface" data-focus="up" disabled={!v.path.length} onClick={cmd('up')}><ArrowUp/></button>
          <span className="sep"/>
          <div className="trail">
            {v.path.map((entry,i)=><React.Fragment key={i}>
              <button data-focus={'crumb'+i} title={d.nodes[entry.surface].title} onClick={cmd('up',{depth:i})}>{i===0?<Home/>:<span>{d.nodes[entry.surface].title}</span>}</button>
              <ChevronRight/>
            </React.Fragment>)}
            <button className="here" title={surface.title} onClick={cmd('select',{pick:null})}><span>{surface.title}</span></button>
          </div>
          <div className="viewActions">
            <button onClick={()=>show('areas')} aria-label="Areas" title="Choose detail by region">Areas{Object.keys(prefs.rules).length>0&&<small>{Object.keys(prefs.rules).length}</small>}</button>
            <button onClick={()=>show('views')} aria-label="My views">My views</button>
          </div>
        </nav>
        <div className="board" data-renderer={v.view==='map'?appearance.drawing:'List'} data-motion={appearance.motion}>
          <div className="stars"/>
          <div className="toolbar">
            <div className="tools views">
              <button aria-pressed={v.view==='map'} onClick={cmd('pivot',{view:'map'})}><MapIcon/>Map</button>
              <button aria-pressed={v.view==='list'} onClick={cmd('pivot',{view:'list'})}><List/>List</button>
            </div>
            {v.view==='map'&&<label className="tools density"><span>Detail</span>
              <select aria-label="Detail" disabled={mode} value={prefs.mode} onChange={e=>setPrefs(changeMode(world,v,prefs,e.target.value))}>
                {modes.map(m=><option key={m}>{m}</option>)}
              </select>
            </label>}
            <label className="tools overlay"><Layers3/><select value={v.overlay} aria-label="Overlay" onChange={e=>send({type:'overlay',value:e.target.value})}>
              {questions.map(x=><option key={x}>{x}</option>)}</select></label>
          </div>
          {v.view==='map'?<MapView desk={desk} drawing={appearance.drawing} instant={appearance.motion==='Instant'} prefs={prefs} setPrefs={next=>next.mini!==prefs.mini||next.scope!==prefs.scope?hud.mini(next):setPrefs(next)} preference={preference} setPreference={value=>changePreference(scrollPreference(value))} d={d} state={state} send={send} mode={mode} setMode={setMode}/>:<><ListView d={d} state={state} send={send} listRef={listRef}/>{desk(null)}</>}
        </div>
        {!context&&<div className="mapGuide">{v.view==='map'?(mode?'Arrange · drag a place or use arrow keys':guide[prefs.mode]):'Choose a subject or open its interior'}</div>}
        {context&&<div className="contextBar" data-kind={overview?.kind??context.kind}>
          <span>{context.summary}</span>
          {overview&&<b>{v.overlay} · {overview.value}</b>}
        </div>}
        <footer><span className="status"/><b>Local study</b><span>{counts}</span><button onClick={()=>show('data')}>Dataset {d.revision.slice(0,8)}</button></footer>
      </div>
      <div className="inspectorRail">
        <div className="hTray" ref={hud.phone}/>
        <Details state={state} send={send} panel={panel} heading={heading} pin={hud.pin}/>
      </div>
    </main>
    {['search','kept'].includes(modal)&&<Finder send={send} close={close} bookmarks={modal==='kept'} state={state}/>}
    {modal==='hud'&&<Dialog title="Personal HUD" close={close}>
      <HudSettings h={hud} focus={editing} close={close} map={()=>{setMode(false);if(v.view==='list')send({type:'pivot',view:'map'})}}/>
    </Dialog>}
    {modal==='areas'&&<Dialog title="Detail by area" close={close}>
      <Areas world={world} v={v} prefs={prefs} setPrefs={setPrefs} close={close}/>
    </Dialog>}
    {modal==='views'&&<Dialog title="My views" close={close}>
      <Views world={world} d={d} v={v} prefs={prefs} library={library} setLibrary={setLibrary} open={openView}/>
    </Dialog>}
    {modal==='data'&&<Dialog title="Places and dataset" close={close}>
      <p>Your place contains your private trail, arrangements, camera and kept subjects. Save replaces the local copy for this page. Use a file to move between browsers.</p>
      <div className="choices">
        <button onClick={()=>{try{const b=localStorage.getItem(key);if(b)resume(b);else report('No saved place on this device')}catch{report('Use an exported place instead')}}}><RotateCcw/>Resume saved place</button>
        <button onClick={()=>download('my-place.json',save(d,captured()))}><Download/>Export private place</button>
        <label><FileUp/>Open place file<input type="file" accept=".json" onChange={async e=>{
          const file=e.target.files[0]
          if(file)try{resume(await file.text())}catch{report('File could not be read')}
        }}/></label>
        <button onClick={()=>{try{localStorage.removeItem(key);report('Local copy removed. Open view preserved.')}catch{report('Local copy could not be removed')}}}><Trash2/>Forget local copy</button>
      </div>
      <h3>Navigation dataset</h3>
      <p>{counts}. {all.filter(n=>n.model).length} imported model records across {d.pins.length} pins. {d.pins.filter(g=>g.records.length>1).length} pins occur in multiple records. Source snapshots and synthetic examples. Observed source reports retain their authors’ claims. Local visits and execution results are distinct from source reports. Generated runtime models are outside the imported counts. No real-world events are verified. No connected systems, private history or operational permissions.</p>
      <button className="line" onClick={()=>download('multiverse-navigation.json',JSON.stringify(d,null,2))}><Download/>Export dataset</button>
      <code>SHA-256 {d.revision}</code>
      {notice&&<p role="status">{notice}</p>}
    </Dialog>}
    <div role="status" className={notice?'toast':'visuallyHidden'}>{notice||n.title+' · '+v.overlay+' · '+surface.title}</div>
  </>
}
if(typeof document!=='undefined')createRoot(document.getElementById('app')).render(<App/>)

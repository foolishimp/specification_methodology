import React,{useState,useRef,useLayoutEffect,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowLeft,ArrowRight,ArrowUp,BookOpen,Bookmark,BookmarkCheck,ChevronRight,Clock3,
  Database,Download,FileUp,Focus,GitBranch,Home,Layers3,Link2,List,Map as MapIcon,
  RotateCcw,Save,ScanSearch,Search,Trash2,X} from 'lucide-react'
import d from 'study:catalogue'
import {initial,transition,subject,getPlace,projection,questions,observe,roles,times,clock,scenarios,save,restore} from './navigation.mjs'
import {MapView,ListView,styleFor} from './Map.jsx'

const all=Object.values(d.nodes)
const totalLinks=all.reduce((v,n)=>v+n.links.length,0)
const key='multiverse.navigation.study.private'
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
  const kept=state.kept.map(id=>d.nodes[id])
  const options=bookmarks?kept:query.trim()?all.filter(n=>{
    const hay=[n.title,n.id,n.kind,n.owner,n.summary].join(' ').toLowerCase()
    return words.every(word=>hay.includes(word))
  }).sort((a,b)=>Number(b.title.toLowerCase().includes(query.toLowerCase()))-Number(a.title.toLowerCase().includes(query.toLowerCase()))):
    ['mirror','history/app/self-evolution','history/proposal/self-evolution@4/compare','history/proposal/delivery-review@B/adjust',
     'terminal','audit','regional','machines','machine/terminal/port/charge','g7-close','project/oil-power','project/build-chain','monte','fx',...d.projects.map(x=>x.project)].filter((v,i,a)=>a.indexOf(v)===i).map(id=>d.nodes[id])
  const go=id=>{close();send({type:'find',id})}
  return <Dialog title={bookmarks?'Kept subjects':'Find a subject'} close={close}>
    {!bookmarks&&<div className="input"><Search/><input type="search" placeholder="Search names, questions or exact IDs" aria-label="Search subjects" value={query}
      onChange={e=>change(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&options.length===1)go(options[0].id)}}/></div>}
    <p className="tiny">{bookmarks?'Private to your saved place':query.trim()?options.length+' matches · check the source and revision':'Suggested investigations'}</p>
    {!options.length&&<p>{bookmarks?'Use the bookmark in the inspector to keep a subject.':'No match. Try a shorter name or another ID.'}</p>}
    <div className="results">{options.map(n=><button key={n.id} onClick={()=>go(n.id)}>
      <span className="pin" style={{'--tone':styleFor(d,n).colour}}/><span>{n.title}<small>{n.id} · {n.kind}</small></span><ArrowRight/></button>)}</div>
  </Dialog>
}
function Meter({v,n,send}) {
  const m=observe(d,v), regional=n.id==='regional'||v.surface==='regional'
  const what=n.id==='r8'?'R8 · excluded':regional&&n.id==='regional'?
    (m.regional.kWh===null?'No confirmed total':m.regional.kWh+' kWh · '+m.regional.distinct+(m.regional.distinct===1?' reading':' readings')):m.answer
  return <section className="meter" data-testid="meter">
    <div className="eyebrow"><Clock3/> 6 Mar 2026 · UTC</div>
    <div className="selectors">
      <select aria-label="Standpoint" value={v.role} onChange={e=>send({type:'seek',role:e.target.value})}>{roles.map(x=><option key={x}>{x}</option>)}</select>
      <select aria-label="Knowledge time" value={v.time} onChange={e=>send({type:'seek',time:+e.target.value})}>{times.map(x=><option value={x} key={x}>{clock(x)}</option>)}</select>
    </div>
    <strong className="reading">{what}</strong>
    <small>Decision at 12:05:00 · viewed at {clock(v.time)}</small>
    <p>{m.reason}</p>
    {m.value!==null&&<p>R7 · 10 kW × 3 h = <b>{m.value} kWh</b>. Eligible rate $0.20/kWh.</p>}
    {regional&&<p>Four appearances. R7 occurs twice, R8 is excluded, R9 is independent. Count each eligible ID once after its own receipt.</p>}
    <label className="check"><input type="checkbox" checked={v.complete} onChange={e=>send({type:'seek',complete:e.target.checked})}/> Complete receiver inbox</label>
    <div className="eyebrow"><GitBranch/> Compare handovers</div>
    <div className="segments">{Object.entries(scenarios).map(([k,x])=><button key={k} data-focus={'case:'+k} aria-pressed={k===v.scenario} onClick={()=>send({type:'branch',scenario:k})}>{x}</button>)}</div>
    <small>{m.original?'Synthetic baseline':'Hypothetical · original held'} · {m.service/60} min service{m.wait?' + 4 min wait':''}</small>
  </section>
}
function VisitMirror({m,send}) {
  const item=d.nodes[m.id]
  return <section className="reflection">
    <div className="eyebrow"><Focus/> Captured on entry</div>
    <h2>{item.title}</h2>
    <dl>{[['Surface',d.nodes[m.surface].title],['Placement',m.pick||'Whole surface'],['Via',m.via],
      ['Renderer',m.view==='map'?'Spatial map':'Ordered text'],['Question',m.overlay],['Camera',m.x+', '+m.y+' · '+Math.round(m.z*100)+'%'],
      ['Depth',m.depth]].map(([k,v])=><React.Fragment key={k}><dt>{k}</dt><dd>{v}</dd></React.Fragment>)}</dl>
    <button className="line" onClick={()=>send({type:'back'})}><ArrowLeft/>Back one visit</button>
  </section>
}
function Details({state,send,panel,heading}) {
  const v=state.visit,n=subject(d,v),surface=d.nodes[v.surface],p=getPlace(d,v)
  const {colour}=styleFor(d,n), kept=state.kept.includes(n.id)
  return <aside ref={panel} style={{'--tone':colour}} aria-label="Inspector">
    <div className="kicker"><span className="eyebrow"><span className="pin"/>{n.kind} · {n.basis}</span>
      <button aria-label={kept?'Remove from kept':'Keep subject'} className={kept?'lit':''} title="Keep subject" onClick={()=>send({type:'keep'})}>{kept?<BookmarkCheck/>:<Bookmark/>}</button></div>
    <h1 ref={heading} tabIndex={-1}>{n.title}</h1>
    <p className="intro">{n.summary}</p>
    {v.overlay!=='Structure'&&<div className="answer"><Layers3/>{v.overlay} · {projection(d,v,n)}</div>}
    {p&&n.children.length>0&&<button className="enter" data-focus="enter" onClick={()=>send({type:'enter'})}>Enter {n.title}<ArrowRight/></button>}
    {n.id==='mv'&&<button className="line inspect" data-focus="inspect-here" onClick={()=>send({type:'inspect'})}><ScanSearch/>Inspect this canvas</button>}
    {n.clock==='meter'&&<Meter v={v} n={n} send={send}/>}
    {v.mirror&&['mirror','snapshot'].includes(n.id)&&<VisitMirror m={v.mirror} send={send}/>}
    {n.links.length>0&&<section><div className="eyebrow"><Link2/> Follow a relationship <span className="count">{n.links.length}</span></div>
      {n.links.map(l=><button className="relation" key={l.id} data-focus={'link:'+l.id} onClick={()=>send({type:'follow',id:l.id})}>
        <span><small>{l.label}{l.kind!=='relation'?' · '+l.kind:''}</small><b>{d.nodes[l.to].title}</b></span><ArrowRight/></button>)}</section>}
    {n.children.length>0&&!p&&<section><div className="eyebrow"><Layers3/> On this surface <span className="count">{n.children.length}</span></div>
      {n.children.map(c=><button className="row" aria-label={(d.nodes[c.ref].children.length?'Open ':'Inspect ')+(c.title||d.nodes[c.ref].title)} key={c.id} data-focus={'row:'+c.id} onClick={()=>send(d.nodes[c.ref].children.length?{type:'enter',pick:c.id}:{type:'select',pick:c.id})}><span>{c.title||d.nodes[c.ref].title}</span><ChevronRight/></button>)}</section>}
    {n.evidence.length>0&&<section><div className="eyebrow"><BookOpen/> Evidence</div>
      {n.evidence.map((e,i)=><details key={i} open={n.evidence.length===1}><summary>{e.title}</summary><p>{e.detail}</p><code>{e.source}</code></details>)}</section>}
    <section className="source"><div className="eyebrow"><Database/> Source & identity</div>
      <p>{n.owner} · revision {n.revision}</p><code>{n.id}</code><code>{n.source}</code>
      {n.review&&<code>Review {n.review}</code>}
      {v.via&&<p>Arrived from {d.nodes[v.via.from].title} · {v.via.label}</p>}
      {p&&<p>{surface.title} · {p.title||p.id}</p>}
      <details><summary>Source fingerprint</summary><code>SHA-256 {d.sources[n.source]}</code></details>
    </section>
  </aside>
}

function App() {
  const [state,setState]=useState(initial), live=useRef(state)
  const [mode,setMode]=useState(false), [modal,show]=useState(null), [notice,tell]=useState('')
  const panel=useRef(),heading=useRef(),listRef=useRef(),restoreFocus=useRef(null),timer=useRef()
  const v=state.visit, n=subject(d,v), surface=d.nodes[v.surface]
  const close=()=>show(null)
  function report(s) {tell(s);clearTimeout(timer.current);timer.current=setTimeout(()=>tell(''),4300)}
  function captured() {
    const s=live.current
    return {...s,visit:{...s.visit,scroll:panel.current?.scrollTop||0,
      listScroll:listRef.current?.scrollTop||0,focus:activeKey()||s.visit.focus}}
  }
  function replace(next,focus) {
    live.current=next
    if(focus)restoreFocus.current=focus
    setState(next)
  }
  function send(action) {
    try {
      const before=captured()
      const next=transition(d,before,action)
      const travelled=next.back!==before.back
      if(travelled)setMode(false)
      replace(next,travelled?(action.type==='back'?'return':'entry'):
        action.type==='select'?'select':action.type==='pivot'?'pivot':null)
      if(action.type==='keep')report(next.kept.includes(n.id)?'Kept in this visit':'Removed from kept subjects')
    } catch(err){report(err.message)}
  }
  useLayoutEffect(()=>{
    const kind=restoreFocus.current
    if(!kind)return
    restoreFocus.current=null
    if(kind==='return'||kind==='entry'){
      const focus=kind==='return'&&v.focus&&Array.from(document.querySelectorAll('[data-focus]')).find(e=>e.dataset.focus===v.focus)
      ;(focus||heading.current)?.focus({preventScroll:true})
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
  function saveHere(){
    try{
      const bytes=save(d,captured())
      localStorage.setItem(key,bytes)
      if(localStorage.getItem(key)!==bytes)throw Error()
      report('Place and private layout saved on this device')
    }catch{report('Local storage unavailable. Export your place instead.')}
  }
  function resume(bytes){
    try{replace(restore(d,bytes),'return');close();setMode(false);report('Place restored · no commands replayed')}
    catch(e){report('Could not open place. '+e.message)}
  }
  const cmd=(type,attrs={})=>()=>send({type,...attrs})
  const find=()=>show('search')
  const counts=all.length+' subjects · '+totalLinks+' links'
  return <>
    <header>
      <button className="brand" title="All worlds" aria-label="Return to overview" data-focus="brand" onClick={cmd('find',{id:'atlas'})}>
        <span className="logo"><Layers3/></span>Multiverse</button>
      <span className="lab">Navigation lab</span>
      <button aria-label="Find a subject" className="search" onClick={find} data-focus="search"><Search/><span>Find a subject</span><kbd>⌘ K</kbd></button>
      <div className="actions">
        <button aria-label="Inspect this canvas" title="Inspect this canvas" data-focus="inspect" onClick={cmd('inspect')}><ScanSearch/><span>Inspect</span></button>
        <button aria-label="Kept subjects" title="Kept subjects" onClick={()=>show('kept')}><Bookmark/>{state.kept.length||null}</button>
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
        </nav>
        <div className="board">
          <div className="stars"/>
          <div className="toolbar">
            <div className="tools views">
              <button aria-pressed={v.view==='map'} onClick={cmd('pivot',{view:'map'})}><MapIcon/>Map</button>
              <button aria-pressed={v.view==='list'} onClick={cmd('pivot',{view:'list'})}><List/>List</button>
            </div>
            <label className="tools overlay"><Layers3/><select value={v.overlay} aria-label="Overlay" onChange={e=>send({type:'overlay',value:e.target.value})}>
              {questions.map(x=><option key={x}>{x}</option>)}</select></label>
          </div>
          {v.view==='map'?<MapView d={d} state={state} send={send} mode={mode} setMode={setMode}/>:<ListView d={d} state={state} send={send} listRef={listRef}/>}
        </div>
        <footer><span className="status"/><b>Local study</b><span>{counts}</span><button onClick={()=>show('data')}>Dataset {d.revision.slice(0,8)}</button></footer>
      </div>
      <Details state={state} send={send} panel={panel} heading={heading}/>
    </main>
    {['search','kept'].includes(modal)&&<Finder send={send} close={close} bookmarks={modal==='kept'} state={state}/>}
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
      <p>{counts}. Source snapshots and synthetic examples. No connected systems, private history or operational permissions.</p>
      <button className="line" onClick={()=>download('multiverse-navigation.json',JSON.stringify(d,null,2))}><Download/>Export dataset</button>
      <code>SHA-256 {d.revision}</code>
      {notice&&<p role="status">{notice}</p>}
    </Dialog>}
    <div role="status" className={notice?'toast':'visuallyHidden'}>{notice||n.title+' · '+v.overlay+' · '+surface.title}</div>
  </>
}
createRoot(document.getElementById('app')).render(<App/>)

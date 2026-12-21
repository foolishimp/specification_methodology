import {useEffect,useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import {ArrowLeft,ArrowRight,ArrowUpRight,Braces,Check,ChevronRight,Crosshair,Globe2,Link2,List,Pause,Pencil,Play,
  Plus,RotateCcw,Search,Shapes,SkipBack,SkipForward,SquarePlay,Trash2,X} from 'lucide-react'
import {ThemeToggle} from './theme.tsx'
import {describe,nodeUnit,ports,type World,type WorldNode,type WorldTrace} from './world.ts'
import {Board,Badge,wiring} from './world-board.tsx'
import {WorldEditor} from './world-editor.tsx'
import {current,initial,op,summary,title,traceOf,update,type Msg,type Tools} from './world-session.tsx'

type Props={
  world:World;onChange:(world:World)=>void;onExit:()=>void;onSample?:()=>void
  actions:ReactNode;status?:ReactNode;readOnly?:boolean
}
type Context=Tools&{trace:WorldTrace}
const tabs=[['entities','Entities',Shapes],['algorithms','Algorithms',Braces],['simulation','Simulation',SquarePlay]] as const

function Find({w,s,send}:Tools){
  const found=w.nodes.filter(n=>{
    const def=describe(n.kind)
    return [n.name,n.id,n.source,n.claim,...Object.values(n.params),def.label,def.category,def.model,def.owner]
      .join(' ').toLowerCase().includes(s.query.trim().toLowerCase())
  })
  const visit=(id:string)=>send({type:'select',id,locate:true,focus:true})
  return <div className="wb-find" role="search"
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)&&s.listing)send({type:'list',open:false})}}
    onKeyDown={e=>{if(e.key==='Escape'&&s.listing){e.stopPropagation();send({type:'list',open:false})}}}>
    <Search aria-hidden="true"/>
    <input id="world-search" aria-label="Find an entity or operation" autoComplete="off" placeholder="Find on canvas"
      value={s.query} onFocus={()=>send({type:'list',open:true})} onClick={()=>send({type:'list',open:true})}
      onChange={e=>send({type:'query',query:e.target.value})}
      onKeyDown={e=>{if(e.key==='Enter'&&found.length)visit(found[0].id)}}/>
    <button type="button" aria-label="List all items" aria-expanded={s.listing}
      onClick={()=>send({type:'list',open:!s.listing})}>{s.listing?<X/>:<List/>}</button>
    {s.listing&&<div className="wb-menu">
      <small role="status">{found.length?found.length+' on canvas':w.nodes.length?'No matches':'The canvas is empty'}</small>
      {found.map(n=><button key={n.id} onClick={()=>visit(n.id)}>
        <Badge n={n}/><span>{title(n)}<small>{describe(n.kind).label} · {n.id.slice(0,9)}</small></span>
        {n.id===s.selected?<Check/>:<ChevronRight/>}</button>)}
    </div>}
  </div>
}

function Scope({w,s,send}:Tools){
  return <label className="wb-scope"><Crosshair/>Scope<select id="world-scope" value={s.target}
    onChange={e=>send({type:'target',id:e.target.value})}>
    <option value="">All outputs ({w.outputs.length})</option>
    {w.nodes.map(n=><option value={n.id} key={n.id}>{title(n)} · {n.id.slice(0,7)}</option>)}
  </select></label>
}

function Playback({s,send,trace}:Context){
  const last=trace.steps.length
  return <div className="wb-player">
    <div><button className="btn primary" id="world-play" aria-pressed={s.playing} disabled={!last} onClick={()=>send({type:'play'})}>
      {s.playing?<><Pause/>Pause</>:<><Play/>{last&&s.cursor===last?'Replay':'Play'}</>}</button>
      <button id="world-restart" aria-label="Restart simulation" title="Restart" onClick={()=>send({type:'seek',cursor:0})}><RotateCcw/></button>
      <button id="world-back" aria-label="Previous step" title="Previous step" disabled={!s.cursor}
        onClick={()=>send({type:'seek',cursor:s.cursor-1})}><SkipBack/></button>
      <button id="world-step" aria-label="Next step" title="Next step" disabled={s.cursor>=last}
        onClick={()=>send({type:'seek',cursor:s.cursor+1})}><SkipForward/></button>
    </div>
    <input type="range" min={0} max={last} id="world-scrub" aria-label="Simulation step" disabled={!last}
      value={s.cursor} onChange={e=>send({type:'seek',cursor:+e.target.value})}/>
    <strong>{s.cursor} / {last}</strong>
  </div>
}

function Simulation({w,s,send,trace}:Context){
  const chosen=current(w,s)
  const index=trace.steps.findIndex(t=>t.id===s.selected)
  const step=index>=0&&index<s.cursor?trace.steps[index]:undefined
  const done=trace.steps.length>0&&s.cursor===trace.steps.length
  const issue=trace.steps.slice(0,s.cursor).some(t=>t.status!=='ok')
  const state=done?trace.ok?'Complete':'Needs attention':s.playing?'Playing':s.cursor?'Paused':trace.steps.length?'Ready to play':'Choose a result'
  return <>
    <section className="wb-summary">
      <small>Simulation · No live effects</small>
      <h2 id="world-detail" tabIndex={-1} aria-live="polite">{state}</h2>
      {!trace.steps.length?<p>Select a card under Entities and mark it as an output, or choose a single result in Scope.</p>:
        <p>{s.target?'One selected result':w.outputs.length+' declared output'+(w.outputs.length===1?'':'s')} · {trace.steps.length} step{trace.steps.length===1?'':'s'}</p>}
      {(done||!trace.steps.length)&&trace.issues.map((text,i)=><p className="wb-alert" key={i}>{text}</p>)}
    </section>
    <section aria-live="polite" className="wb-step">
      <small>{step?'Step '+(index+1)+' · '+(step.at||'Date unknown'):'Selected card'}</small>
      <h3>{chosen?title(chosen):'No selection'}</h3>
      {step?<><b className={step.status==='ok'?'wb-success':'wb-alert'}>{step.value}</b><p>{step.detail}</p></>:
        <p>{index<0?'Outside this result’s dependencies.':'Play or step forward to reveal this value.'}</p>}
      {chosen&&<button className="wb-text" onClick={()=>send({type:'layer',layer:'entities'})}>Inspect evidence<ArrowUpRight/></button>}
    </section>
    {!!trace.steps.length&&<section>
      <h3>Sequence</h3>
      {trace.steps.map((step,i)=><button key={step.id} className="wb-event"
        aria-pressed={s.selected===step.id} onClick={()=>send({type:'select',id:step.id})}>
        <span>{i+1}</span><span>{step.name||'Unnamed'}<small>{step.at||'Undated'}</small></span>
        <strong className={i<s.cursor&&step.status!=='ok'?'wb-alert':''}>{i<s.cursor?step.value:'—'}</strong>
      </button>)}
      {issue&&!done&&<p className="wb-alert">An earlier step needs attention.</p>}
    </section>}
  </>
}

function Definition({n}:{n:WorldNode}){
  const def=describe(n.kind)
  return <div className="wb-definition">
    <div id="world-model-pin"><span>Model · {def.model} · Revision {def.revision}</span><small>{def.owner}</small></div>
    <details key={n.id} id="world-definition">
      <summary>Model contract</summary>
      <dl>
        <dt>Category</dt><dd>{def.category}</dd>
        <dt>Meaning</dt><dd>{def.meaning}</dd>
        <dt>Unit or scale</dt><dd>{nodeUnit(n)||def.unit||'Unspecified'}</dd>
        <dt>{op(n)?'Algorithm':'Input'}</dt><dd>{def.help||def.label}</dd>
        <dt>Constraints</dt><dd>{def.constraints}</dd>
        <dt>Comparison</dt><dd>{def.comparison}</dd>
        <dt>Effects</dt><dd>{def.effects}</dd>
        <dt>Feature ID</dt><dd>{n.kind}</dd>
      </dl>
    </details>
  </div>
}
function Inspector(tools:Context){
  const {s,w,send,locked,trace}=tools
  const n=current(w,s)
  if(s.layer==='simulation')return <Simulation {...tools}/>
  const visit=(id:string)=>send({type:'select',id,locate:true,focus:true})
  const find=(id:string)=>w.nodes.find(o=>o.id===id)
  const deps=wiring(w.nodes).filter(l=>l.from===s.selected)
  const selected=w.outputs.includes(s.selected)
  const alg=s.layer==='algorithms'
  if(!n)return <>
    <section className="wb-summary"><small>World model</small><h2 id="world-detail" tabIndex={-1}>{w.name||'Untitled world'}</h2>
      <p>{w.purpose||'Describe what your model should explain and who needs the answer.'}</p>
      <button disabled={locked} className="wb-text" onClick={()=>send({type:'editor',mode:'title'})}><Pencil/>Edit model details</button>
    </section>
    <section className="wb-intro">
      <h3>Build a model</h3>
      <p><Shapes/><span><b>Describe the entities</b>Add facts, assumptions and the evidence behind them.</span></p>
      <p><Braces/><span><b>Connect an algorithm</b>Link typed inputs and mark a result as an output.</span></p>
      <p><SquarePlay/><span><b>Simulate the result</b>Follow each step and see what remains unknown.</span></p>
    </section>
  </>
  return <>
    <section className="wb-summary">
      <div className="wb-between"><small className="wb-here"><Crosshair/>You are here</small>
        <button id="world-edit" className="btn" disabled={locked} onClick={()=>send({type:'editor',mode:'edit'})}><Pencil/>Edit</button></div>
      <h2 id="world-detail" tabIndex={-1}>{title(n)}</h2>
      <p>{describe(n.kind).label} · <span className="wb-cap">{n.basis}</span>{n.at?' · '+n.at:''}</p>
      <p>{n.claim||'No claim recorded.'}</p>
      <Definition n={n}/>
      <label className="wb-check"><input id="world-output" type="checkbox" checked={selected}
        disabled={locked} onChange={()=>send({type:'output',id:n.id})}/>Model output</label>
    </section>
    {alg&&<section>
      <small>{op(n)?'Operation':'Input'}</small><h3>{summary(n)}</h3>
      <p>{trace.steps.some(t=>t.id===n.id)?'In scope for simulation.':'Outside the current result scope.'}</p>
      {op(n)&&<button className="wb-text" disabled={locked} onClick={()=>send({type:'editor',mode:'edit'})}>Connect inputs<ArrowRight/></button>}
    </section>}
    {!alg&&<section>
      <h3>Evidence</h3>
      <p>{n.source||'No source recorded.'}</p>
      <p className={n.basis==='unknown'?'wb-alert':''}>{summary(n)}</p>
      {n.basis!=='unknown'&&describe(n.kind).fields.map(f=>{
        const raw=n.params[f.key]
        const text=f.options?.find(o=>o.value===raw)?.label??raw
        return <small key={f.key}>{f.label} · {text||'Unspecified'}</small>
      })}
      <small>Identity · {n.id}</small>
    </section>}
    {!alg&&<section>
      <div className="wb-between"><h3>Relationships</h3>
        <button id="world-link" className="wb-text" disabled={locked||w.nodes.length<2||w.links.length>=128}
          onClick={()=>send({type:'editor',mode:'link'})}><Link2/>Link</button></div>
      {w.links.map((l,i)=>{
        if(n.id!==l.from&&n.id!==l.to)return null
        const out=n.id===l.from,o=find(out?l.to:l.from)
        return <div className="wb-between" key={i}><button className="wb-edge" disabled={!o} onClick={()=>o&&visit(o.id)}>
          {out?<ArrowRight/>:<ArrowLeft/>}<span><small>{out?l.verb:'Incoming · '+l.verb}</small>{o?title(o):'Missing entity'}</span></button>
          <button className="wb-icon" aria-label={'Remove relationship '+l.verb} disabled={locked}
            onClick={()=>send({type:'unlink',index:i})}><X/></button></div>
      })}
      <p>{w.nodes.length<2?'Add another entity to describe a relationship.':'Labels describe context. Only input bindings affect the calculation.'}</p>
    </section>}
    <section>
      <h3>Data connections</h3>
      {ports(n.kind).map(({label},i)=>{
        const src=find(n.inputs[i])
        return <button key={label} className="wb-edge" disabled={!src&&locked}
          onClick={()=>src?visit(src.id):send({type:'editor',mode:'edit'})}>
          <ArrowLeft/><span><small>{label} input</small>{src?title(src):'Connect missing input'}</span><ChevronRight/></button>
      })}
      {deps.map(({to,verb},i)=><button key={i} className="wb-edge" onClick={()=>visit(to)}>
        <ArrowRight/><span><small>Supplies {verb.toLowerCase()} to</small>{title(find(to)!)}</span><ChevronRight/></button>)}
      {!op(n)&&!deps.length&&<p>No operation uses this input.</p>}
    </section>
    <section><button id="world-remove" className="wb-text wb-danger" disabled={locked} onClick={()=>send({type:'editor',mode:'remove'})}>
      <Trash2/>Remove from model</button></section>
  </>
}

export function WorldView({world:w,onChange,onExit,onSample,actions,status,readOnly=false}:Props){
  const [s,set]=useState(()=>initial(w))
  const state=useRef(s)
  const send=(msg:Msg)=>{
    const [next,command]=update(w,state.current,msg,readOnly)
    state.current=next
    set(next)
    if(command?.type==='replace')onChange(command.world)
    if(command?.type==='exit')onExit()
  }
  const dispatch=useRef(send)
  useLayoutEffect(()=>{dispatch.current=send})
  useLayoutEffect(()=>{if(s.focus)document.getElementById(s.focus.id)?.focus()},[s.focus])
  useEffect(()=>{
    if(!s.playing)return
    const token=s.tick
    const timer=setTimeout(()=>dispatch.current({type:'tick',token}),900)
    return ()=>clearTimeout(timer)
  },[s.playing,s.tick])
  useEffect(()=>{
    if(!s.editor?.dirty)return
    const guard=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=true}
    window.addEventListener('beforeunload',guard)
    return ()=>window.removeEventListener('beforeunload',guard)
  },[s.editor?.dirty])
  const tools={s,w,send,locked:readOnly,trace:traceOf(w,s)}
  return <main className="explorer wb" aria-labelledby="world-heading">
    <header className="wb-head">
      <div className="wb-id">
        <button id="world-exit" className="wb-icon" aria-label="Return to workspace" title="Return to workspace"
          onClick={()=>send({type:'exit'})}><ArrowLeft/></button>
        <span className="wb-globe"><Globe2/></span>
        <div><h1 id="world-heading" tabIndex={-1}>World Builder</h1>
          <button id="world-title" disabled={readOnly} onClick={()=>send({type:'editor',mode:'title'})} title="Edit name and purpose">
            <span>{w.name||'Untitled world'}</span><Pencil/></button></div>
        {status}
      </div>
      <ThemeToggle/>{actions}
    </header>
    <div className="wb-tools">
      <nav className="ex-switch" aria-label="Model layers">
        {tabs.map(([id,name,Icon])=><button key={id} id={'world-'+id} aria-pressed={s.layer===id}
          onClick={()=>send({type:'layer',layer:id})}><Icon/>{name}</button>)}
      </nav>
      <Find {...tools}/>
      <Scope {...tools}/>
      <button className="btn primary" id="world-add" disabled={readOnly||w.nodes.length>=64}
        onClick={()=>send({type:'editor',mode:'add',id:'n'+crypto.randomUUID()})}><Plus/>Add<span> to canvas</span></button>
    </div>
    <div className="wb-work">
      <div className="wb-column">
        <Board {...tools} onSample={onSample}/>
        {s.layer==='simulation'?<Playback {...tools}/>:!!w.nodes.length&&<div className="wb-strip">
          <span>{w.nodes.length} item{w.nodes.length===1?'':'s'} · {w.outputs.length} output{w.outputs.length===1?'':'s'}</span>
          <button onClick={()=>send({type:'editor',mode:'title'})} disabled={readOnly} title={w.purpose||'Set a purpose'}>
            <Pencil/>{w.purpose||'Add a purpose to this model'}</button>
        </div>}
      </div>
      <div className="wb-inspector" id="world-inspector" role="region" aria-label="Inspector" key={s.layer}>
        <Inspector {...tools}/>
      </div>
    </div>
    <span className="wb-sr" role="status">{s.notice}</span>
    {s.editor&&<WorldEditor {...tools}/>}
  </main>
}

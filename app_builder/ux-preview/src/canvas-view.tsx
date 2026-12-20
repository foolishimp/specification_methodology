import { useRef, type KeyboardEvent, type PointerEvent, type WheelEvent } from 'react'
import { ArrowDown, ArrowRight, Braces, CalendarDays, ChevronRight, Clock3, Crosshair,
  Focus, LayoutDashboard, Minus, PanelTop, Plus, RotateCcw, Search, Shapes, SquarePlay, X } from 'lucide-react'
import { bound, entityTitles, reached, targets, type Bound, type CanvasState, type Point, type Target } from './canvas.ts'
import { entities, entityIds, matches, neighbors, relations, type Entity, type EntityId, type Relation } from './explore.ts'
import { Evidence, SymbolFor } from './explorer.tsx'
import { publication } from './catalogue.ts'
import { pinFor } from './contracts.ts'
import { ThemeToggle } from './theme.tsx'
import { Compose, Sources, Timeline } from './timeline.tsx'
import type { Props, Send } from './state.ts'

type Tools=Props&{c:CanvasState;places:Record<EntityId,Entity>;scope:Bound}
const layers=[
  {id:'entities',title:'Entities',Icon:Shapes},
  {id:'algorithms',title:'Algorithms',Icon:Braces},
  {id:'simulation',title:'Simulation',Icon:SquarePlay}
] as const
const isTask=(id:EntityId):id is Target=>id!=='buyer'&&id!=='hub'
const zoomRange=(value:number)=>Math.max(.05,Math.min(3,value))
const outputs:Record<Target,string>={
  delivery:'Confirmed quantity',fixing:'Eligible price',calendar:'Due date',amount:'Amount and date',review:'Review decision'
}

// The algorithm layer reads contract metadata. Only the entity preview
// requests illustrative values for every card, beyond the result boundary.
function catalogue(c:CanvasState):Record<EntityId,Entity>{
  return Object.fromEntries(entityIds.map(id=>{
    const source=publication(pinFor(c.plan,isTask(id)?id:'delivery'))
    return [id,{id,title:entityTitles[id],model:source.id,operation:source.operation,owner:source.owner,
      rev:source.rev,law:source.law,evidence:source.facts,kind:'Input',summary:source.purpose,
      value:id==='buyer'?'Recipient':id==='hub'?'Delivery point':''}]
  })) as Record<EntityId,Entity>
}

function visit(c:CanvasState,send:Send,id:EntityId){
  if(!c.ids.includes(id)){
    send({type:'canvasAdd',id})
    return
  }
  const pan={x:c.poses[id].x-500,y:c.poses[id].y-300}
  const beyond=Math.abs(pan.x-c.pan.x)+114>500/c.zoom||Math.abs(pan.y-c.pan.y)+63>300/c.zoom
  if(beyond||c.zoom<.55)send({type:'canvasViewport',pan,zoom:Math.max(1,c.zoom)})
  send({type:'canvasSelect',id,focus:true})
}

function Find({c,send}:Pick<Tools,'c'|'send'>){
  const found=matches(c.query)
  const clear=()=>send({type:'canvasQuery',value:''})
  const pick=(id:EntityId)=>{
    clear()
    visit(c,send,id)
  }
  return <div className="ex-find cv-find" role="search" onKeyDown={event=>{
    if(event.key==='Escape'&&c.query){
      event.preventDefault()
      event.stopPropagation()
      clear()
      send({type:'canvasSearch'})
    }
  }}>
    <Search aria-hidden="true"/>
    <input id="canvas-search" aria-label="Find or add an entity" placeholder="Find or add an entity" autoComplete="off"
      value={c.query} onChange={event=>send({type:'canvasQuery',value:event.target.value})}
      onKeyDown={event=>{if(event.key==='Enter'&&c.query.trim()&&found.length)pick(found[0])}}/>
    {c.query?<button aria-label="Clear search" onClick={()=>{clear();send({type:'canvasSearch'})}}><X/></button>:<kbd>⌘ K</kbd>}
    {c.query.trim()&&<div className="ex-results">
      <span role="status">{found.length?found.length+(found.length===1?' match':' matches'):'No matching entity. Try G7 or Buyer B.'}</span>
      {found.map(id=><button key={id} id={'canvas-hit-'+id} onClick={()=>pick(id)}>
        <SymbolFor id={id}/>{entityTitles[id]}<small>{c.ids.includes(id)?'Locate':'Add'}</small>
      </button>)}
    </div>}
  </div>
}

function ToolsBar({c,scope,send}:Pick<Tools,'c'|'scope'|'send'>){
  return <div className="cv-tools">
    <nav aria-label="Canvas layers" className="ex-switch">
      {layers.map(({id,title,Icon})=><button id={'canvas-'+id} key={id} aria-pressed={c.layer===id}
        onClick={()=>send({type:'canvasLayer',layer:id})}><Icon/>{title}</button>)}
    </nav>
    <div className="cv-target">
      <label htmlFor="canvas-target"><Crosshair/>Result</label>
      <select id="canvas-target" value={c.target} onChange={evt=>send({type:'canvasTarget',target:evt.target.value as Target})}>
        {targets.map(id=><option key={id} value={id}>{entityTitles[id]}</option>)}
      </select>
      {!!scope.missing.length&&<button className="btn" id="canvas-required"
        title={'Add '+scope.missing.map(id=>entityTitles[id]).join(', ')} onClick={()=>send({type:'canvasRequired'})}>
        <Plus/>Add required ({scope.missing.length})
      </button>}
    </div>
  </div>
}

// Measure from card centres in a shared 1000 × 600 world. Recompute ports as
// the cards move. A route is decorative, never an editable dependency.
function route(a:Point,b:Point,r:Relation){
  const dx=b.x-a.x,dy=b.y-a.y
  const vertical=Math.abs(dy)>158&&Math.abs(dx)-Math.abs(dy)<260||Math.abs(dx)<180
  const sx=Math.sign(dx),sy=Math.sign(dy)
  if(!vertical){
    const x1=a.x+114*sx,x2=b.x-118*sx
    const x=(x1+x2)/2
    return {d:'M'+x1+' '+a.y+'C'+x+' '+a.y+' '+x+' '+b.y+' '+x2+' '+b.y,x,y:(a.y+b.y)/2}
  }
  const start=a.x+(r.from==='delivery'?Math.max(-65,Math.min(dx*.2,65)):0)
  const end=b.x+(r.to==='fixing'?(r.from==='hub'?42:-39):0)
  const y1=a.y+63*sy,y2=b.y-67*sy,y=(y1+y2)/2
  const bend=Math.sign(end-start)*Math.min(Math.abs(start-end)/2,15,Math.abs(y2-y1)/2)
  const radius=Math.abs(bend)*sy
  return {d:'M'+start+' '+y1+'V'+(y-radius)+'Q'+start+' '+y+' '+(start+bend)+' '+y+
    'H'+(end-bend)+'Q'+end+' '+y+' '+end+' '+(y+radius)+'V'+y2,x:(start+end)/2,y}
}
function Routes({c,scope}:Tools){
  const links=c.layer==='algorithms'?scope.edges:relations
  return <g aria-hidden="true" className="cv-routes">
    <defs>{['normal','active'].map(state=><marker key={state} id={'cv-tip-'+state} markerWidth="11" markerHeight="12"
      refX="10" refY="6" orient="auto" markerUnits="userSpaceOnUse">
      <path d="M0 0L11 6 0 12Z" fill={state==='active'?'var(--ex-active)':'var(--ex-line)'}/>
    </marker>)}</defs>
    {links.filter(r=>c.ids.includes(r.from)&&c.ids.includes(r.to)).map(r=>{
      const active=r.from===c.selected||r.to===c.selected
      const {d,x,y}=route(c.poses[r.from],c.poses[r.to],r)
      // Closely spaced cards leave the full verb available in Connections.
      const crowded=c.ids.some(id=>Math.abs(c.poses[id].x-x)<119+4.2*r.verb.length&&Math.abs(c.poses[id].y-y)<78)
      return <g key={r.from+r.to} className={active?'is-active':undefined}>
        <path d={d} fill="none" markerEnd={'url(#cv-tip-'+(active?'active':'normal')+')'}/>
        {!crowded&&<text x={x} y={y} textAnchor="middle" dominantBaseline="central">{r.verb}</text>}
      </g>
    })}
  </g>
}

const moves:Record<string,Point>={
  ArrowLeft:{x:-1,y:0},ArrowRight:{x:1,y:0},ArrowUp:{x:0,y:-1},ArrowDown:{x:0,y:1}
}
const offset=(a:Point,b:Point,factor=1):Point=>({x:a.x+b.x*factor,y:a.y+b.y*factor})
type Gesture={pointer:number;node?:EntityId;start:Point;origin:Point;ratio:number;moved:boolean}
const ratio=(svg:SVGSVGElement)=>Math.min(svg.clientWidth/1000,svg.clientHeight/600)
function Board(tools:Tools){
  const {c,places,scope,send}=tools
  const drag=useRef<Gesture>()
  const algorithms=c.layer==='algorithms'
  const viewport=(pan:Point,zoom=c.zoom)=>send({type:'canvasViewport',pan,zoom:zoomRange(zoom)})
  const start=(evt:PointerEvent<SVGSVGElement>)=>{
    if(evt.button!==0||!evt.isPrimary)return
    const el=(evt.target as Element).closest<HTMLButtonElement>('[data-cv-node]')
    const node=el?.dataset.cvNode as EntityId|undefined
    const capture=el??evt.currentTarget
    capture.setPointerCapture(evt.pointerId)
    drag.current={pointer:evt.pointerId,node,start:{x:evt.clientX,y:evt.clientY},
      origin:node?c.poses[node]:c.pan,ratio:ratio(evt.currentTarget)*c.zoom,moved:false}
  }
  const move=(evt:PointerEvent<SVGSVGElement>)=>{
    const d=drag.current
    if(!d||d.pointer!==evt.pointerId||!evt.buttons)return
    const delta={x:evt.clientX-d.start.x,y:evt.clientY-d.start.y}
    if(!d.moved&&Math.hypot(delta.x,delta.y)<4)return
    d.moved=true
    if(d.node)send({type:'canvasMove',id:d.node,pos:offset(d.origin,delta,1/d.ratio)})
    else viewport(offset(d.origin,delta,-1/d.ratio))
  }
  const wheel=(evt:WheelEvent<SVGSVGElement>)=>{
    if(evt.ctrlKey||evt.metaKey)return
    const box=evt.currentTarget.getBoundingClientRect(),scale=ratio(evt.currentTarget)
    const anchor={x:evt.clientX-box.x-box.width/2,y:evt.clientY-box.y-box.height/2}
    const zoom=zoomRange(c.zoom*Math.exp(-Math.max(-200,Math.min(200,evt.deltaY))*.0018))
    viewport(offset(c.pan,anchor,(1/c.zoom-1/zoom)/scale),zoom)
  }
  const keys=(evt:KeyboardEvent<SVGSVGElement>)=>{
    if(evt.ctrlKey||evt.metaKey||evt.altKey)return
    const id=(evt.target as HTMLElement).dataset.cvNode as EntityId|undefined
    const direction=moves[evt.key]
    if(direction){
      if(id)send({type:'canvasMove',id,pos:offset(c.poses[id],direction,evt.shiftKey?48:12)})
      else viewport(offset(c.pan,direction,55/c.zoom))
    }else if(evt.key==='+'||evt.key==='=')viewport(c.pan,c.zoom*1.2)
    else if(evt.key==='-')viewport(c.pan,c.zoom/1.2)
    else if(evt.key==='0')send({type:'canvasFit'})
    else return
    evt.preventDefault()
  }
  const zoomBy=(factor:number)=>viewport(c.pan,c.zoom*factor)
  const x=500+c.pan.x-500/c.zoom,y=300+c.pan.y-300/c.zoom
  return <section className={'cv-board'+(c.zoom<1.5?' cv-far':'')} aria-label="Authoring canvas">
    <svg id="canvas-board" className="cv-space" role="group" aria-label="Pan by dragging or with arrow keys" tabIndex={0}
      viewBox={[x,y,1000/c.zoom,600/c.zoom].join(' ')}
      onPointerDown={start} onPointerMove={move} onPointerCancel={()=>{drag.current=undefined}}
      onWheel={wheel} onKeyDown={keys}
      onClick={evt=>{if(!drag.current?.moved&&evt.target===evt.currentTarget)send({type:'canvasSelect'})}}>
      <defs>
        <pattern id="cv-dots" patternUnits="userSpaceOnUse" width="22" height="22">
          <circle cx="1.5" cy="1.5" r="1.05" fill="var(--ex-dot)"/>
        </pattern>
      </defs>
      <rect x={x-2000/c.zoom} y={y-2000/c.zoom} width={5000/c.zoom} height={5000/c.zoom} fill="url(#cv-dots)" pointerEvents="none"/>
      <Routes {...tools}/>
      {c.ids.map(id=>{
        const p=places[id],pos=c.poses[id],task=algorithms&&isTask(id)
        const primary=id===c.target,inside=scope.required.includes(id)
        const step=task?reached(c,id):undefined
        return <foreignObject key={id} x={pos.x-114} y={pos.y-63} width="228" height="126" overflow="visible">
          <button id={'canvas-node-'+id} data-cv-node={id} className={'cv-node'+(primary?' cv-result':'')+(inside?'':' cv-outside')}
            aria-current={id===c.selected?'true':undefined} title={p.title+' · Drag or use arrow keys to move'}
            onClick={evt=>{
              if(evt.detail&&drag.current?.moved)return
              send({type:'canvasSelect',id,focus:true})
            }}>
            <span className="cv-label"><SymbolFor id={id}/>{task?p.model+' · '+p.rev:algorithms?'Context input':p.kind}
              {primary&&<span><Crosshair/>Result</span>}
            </span>
            <strong>{task?p.operation:p.title}</strong>
            <span className="cv-value">{task?<><ArrowRight/>{step?.value??outputs[id]}</>:p.value}</span>
          </button>
        </foreignObject>
      })}
    </svg>
    {!c.ids.length&&<div className="cv-empty">
      <LayoutDashboard/><h2>Start with one entity</h2><p>Search the G7 example or add its delivery.</p>
      <button className="btn" id="canvas-start" onClick={()=>send({type:'canvasAdd',id:'delivery'})}><Plus/>Add Delivery G7</button>
    </div>}
    <div className="cv-camera" role="group" aria-label="Canvas view">
      <button id="canvas-zoom-out" aria-label="Zoom out" disabled={c.zoom<=.05} onClick={()=>zoomBy(1/1.2)}><Minus/></button>
      <output aria-label="Zoom">{Math.round(c.zoom*100)}%</output>
      <button id="canvas-zoom-in" aria-label="Zoom in" disabled={c.zoom>=3} onClick={()=>zoomBy(1.2)}><Plus/></button>
      <button id="canvas-fit" aria-label="Fit canvas" title="Fit all cards (0)" onClick={()=>send({type:'canvasFit'})}><Focus/>Fit</button>
      <button id="canvas-layout" aria-label="Reset layout" title="Reset card layout" onClick={()=>send({type:'canvasLayout'})}><RotateCcw/></button>
    </div>
    {!!c.ids.length&&<Minimap {...tools}/>}
  </section>
}

function Minimap({c,send}:Tools){
  const xs=c.ids.map(id=>c.poses[id].x),ys=c.ids.map(id=>c.poses[id].y)
  const x=500+c.pan.x-500/c.zoom,y=300+c.pan.y-300/c.zoom
  const left=Math.min(...xs.map(v=>v-130),x),top=Math.min(...ys.map(v=>v-77),y)
  const right=Math.max(...xs.map(v=>v+130),x+1000/c.zoom),bottom=Math.max(...ys.map(v=>v+77),y+600/c.zoom)
  return <button className="cv-mini" aria-label="Recenter all entities" title="Fit all cards" onClick={()=>send({type:'canvasFit'})}>
    <svg viewBox={[left,top,right-left,bottom-top].join(' ')} aria-hidden="true">
      <rect x={x} y={y} width={1000/c.zoom} height={600/c.zoom} stroke="var(--accent)" fill="var(--soft)" strokeWidth="1.4" vectorEffect="non-scaling-stroke"/>
      {c.ids.map(id=><rect key={id} x={c.poses[id].x-114} y={c.poses[id].y-63} width="228" height="126" rx="21"
        fill={c.selected===id?'var(--accent)':id===c.target?'var(--ex-green)':'var(--ex-line)'}/>)}
    </svg>
  </button>
}

function Operation({c,places,scope}:Tools){
  const id=c.selected!
  const place=places[id]
  const current=isTask(id)?reached(c,id):undefined
  const required=scope.required.includes(id)
  if(!isTask(id))return <p>{place.summary} This is a context input.</p>
  const model=publication(pinFor(c.plan,id))
  return <>
    {!required&&<p className="cv-note">Outside the chosen result. Select this result to include its operation.</p>}
    <div className="cv-io">
      <div><small>Input</small><p>{model.inputs}</p></div>
      <ArrowDown/>
      <div><small>Operation</small><h3>{model.operation}</h3><p>{model.law}</p></div>
      <ArrowDown/>
      <div><small>Output</small><p>{model.output}</p>
        {current?<b>{current.value}</b>:required&&<p>Awaiting simulation</p>}
      </div>
    </div>
    {id==='review'&&<p>Includes the capacity check and case handover before review.</p>}
  </>
}

function Inspector(tools:Tools){
  const {s,c,places,scope,send}=tools
  const id=c.selected
  const place=id?places[id]:undefined
  const algorithm=c.layer==='algorithms'
  const next=id?neighbors(id):entityIds.map(id=>({id,verb:places[id].kind}))
  const missing=scope.missing.map(key=>places[key].title)
  const output=reached(c,c.target)
  return <div className="cv-inspector">
    <div className="cv-summary" aria-live="polite">
      <div className="cv-kicker"><Crosshair/>{places[c.target].title}</div>
      {missing.length?<p className="cv-gap"><b>Required</b> · {missing.join(', ')}</p>:<>
        <strong>{algorithm?output?.value??'Ready to simulate':places[c.target].value}</strong>
        <small>{scope.required.length} entities in scope{algorithm?' · '+c.cursor+' of '+scope.steps.length+' steps':' · G7 example'}</small>
      </>}
      {c.plan.monday==='unknown'&&scope.required.includes('calendar')&&<p className="cv-gap">Monday coverage is missing.</p>}
      <Sources s={s} c={c}/>
    </div>
    <div className="cv-scroll">
      {place&&<div className="cv-here">You are here</div>}
      <div className="cv-section-title">
        <h2 id="canvas-detail" tabIndex={-1}>{place?.title??'My context'}</h2>
        {id?<button id="canvas-remove" aria-label="Remove from canvas" title="Remove from canvas"
          onClick={()=>send({type:'canvasRemove',id})}><Minus/></button>:<small>{c.ids.length} of {entityIds.length}</small>}
      </div>
      {place?<><small>{place.owner} · {place.model} · Rev {place.rev}</small>
        {algorithm?<Operation {...tools}/>:<>
          <p>{place.summary}</p>
          <div className="ex-source cv-evidence" key={id}>
            <Evidence place={place} id="canvas-evidence"/>
          </div>
        </>}
        {isTask(place.id)&&place.id!==c.target&&<button className="text cv-use"
          onClick={()=>{if(isTask(place.id))send({type:'canvasTarget',target:place.id})}}><Crosshair/>Use as result</button>}
        <h3>Connections</h3></>:<p>{algorithm?'Select a card to inspect its inputs, operation and output.':'Select an entity to inspect it or follow a connection.'}</p>}
      <nav aria-label={id?'Connected entities':'Canvas entities'} className="cv-neighbors">
        {next.map(({id:key,verb})=>{
          const present=c.ids.includes(key)
          return <button key={key} id={(present?'canvas-select-':'canvas-add-')+key}
            onClick={()=>visit(c,send,key)}>
            <SymbolFor id={key}/><span>{id&&<small>{verb}</small>}<b>{places[key].title}</b></span>
            {present?<ChevronRight/>:<span className="cv-add"><Plus/>Add</span>}
          </button>
        })}
      </nav>
      {id&&next.some(n=>!c.ids.includes(n.id))&&<button className="text cv-use"
        onClick={()=>send({type:'canvasExpand',id})}><Plus/>Add all connections</button>}
    </div>
    <div className="cv-context">
      <span>{c.ids.length} on canvas</span>
      <button id="canvas-clear" disabled={!c.ids.length} onClick={()=>send({type:'canvasClear'})}>Clear</button>
      <button id="canvas-all" disabled={c.ids.length===entityIds.length} onClick={()=>send({type:'canvasAll'})}>Restore all</button>
    </div>
  </div>
}

function Settings({c,send}:Tools){
  return <div className="cv-foot">
    <div><span><Clock3/>Cutoff · UTC</span>
      <div className="ex-switch" aria-label="Knowledge cutoff" role="group">
        {(['16:00','16:10'] as const).map((cutoff,i)=><button key={cutoff} id={'canvas-cutoff-'+i} aria-pressed={c.plan.cutoff===cutoff}
          onClick={()=>send({type:'canvasPlan',patch:{cutoff}})}>{cutoff}</button>)}
      </div>
    </div>
    <div><span><CalendarDays/>Calendar</span>
      <div className="ex-switch" aria-label="Calendar revision" role="group">
        {(['A','B'] as const).map(calendar=><button key={calendar} id={'canvas-cal-'+calendar} aria-pressed={c.plan.calendar===calendar}
          onClick={()=>send({type:'canvasPlan',patch:{calendar}})}>{calendar}</button>)}
      </div>
      <label><input id="canvas-monday" type="checkbox" checked={c.plan.monday==='unknown'}
        onChange={evt=>send({type:'canvasPlan',patch:{monday:evt.target.checked?'unknown':'covered'}})}/>Monday coverage unknown</label>
    </div>
  </div>
}

export function Canvas({s,send}:Props){
  const c=s.canvas!
  const shared={c,scope:bound(c),send}
  const tools=c.layer==='simulation'?undefined:{...shared,s,places:c.layer==='entities'?entities(c.plan):catalogue(c)}
  return <div className="explorer cv-shell">
    <header className="cv-head">
      <div className="ex-brand"><span><LayoutDashboard/></span>
        <h1 id="canvas-heading" tabIndex={-1}>Gas settlement</h1><small>G7 · Canvas</small>
      </div>
      {tools&&<Find {...tools}/>}
      <div className="cv-actions">
        <a id="world-canvas" href="#world" aria-label="World Builder" title="World Builder"><Shapes/><span>World Builder</span></a>
        <ThemeToggle/>
        <button id="canvas-builder" aria-label="App Builder" title="Open App Builder without composing"
          onClick={()=>send({type:'canvasBuilder'})}><PanelTop/><span>App Builder</span></button>
        <Compose s={s} send={send}/>
        <button id="canvas-exit" aria-label="Exit canvas" title="Exit canvas" onClick={()=>send({type:'canvasExit'})}><X/></button>
      </div>
    </header>
    <ToolsBar {...shared}/>
    {!tools?<main className="cv-simulation"><Timeline s={s} send={send}/></main>:
      <main className="cv-work">
        <div className="cv-surface"><Board {...tools}/><Settings {...tools}/></div>
        <Inspector {...tools}/>
      </main>}
  </div>
}

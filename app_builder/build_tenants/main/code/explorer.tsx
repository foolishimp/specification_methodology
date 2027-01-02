import { ArrowLeft, ArrowRight, BookOpen, Braces, CalendarDays, ChartNoAxesCombined,
  ChevronDown, ChevronRight, Clock3, LayoutDashboard, Coins, Compass, FileCheck2, History, House, Map,
  MapPin, Pin, PinOff, Search, ShieldCheck, UserRound, X } from 'lucide-react'
import { entities, matches, neighbors, relations, type Entity, type EntityId, type ExploreState } from './explore.ts'
import { ThemeToggle } from './theme.tsx'
import { evaluate } from './trade.ts'
import type { Props, Send } from './state.ts'

type Places=Record<EntityId,Entity>
type Tools={e:ExploreState;places:Places;send:Send}
const icons={buyer:UserRound,hub:MapPin,delivery:FileCheck2,fixing:ChartNoAxesCombined,calendar:CalendarDays,amount:Coins,review:ShieldCheck}
export function SymbolFor({id}:{id:EntityId}){
  const Icon=icons[id]
  return <span aria-hidden="true" className={'ex-symbol ex-'+id}><Icon/></span>
}
function Find({e,places,send}:Tools){
  const found=matches(e.query)
  const clear=()=>send({type:'exploreQuery',value:''})
  return <div className="ex-find" role="search" onKeyDown={event=>{
    if(event.key==='Escape'&&e.query){
      event.preventDefault()
      event.stopPropagation()
      clear()
      send({type:'exploreSearch'})
    }
  }}>
    <Search aria-hidden="true"/>
    <input id="explore-search" aria-label="Search places" placeholder="Find an entity or record" autoComplete="off"
      value={e.query} onChange={event=>send({type:'exploreQuery',value:event.target.value})}
      onKeyDown={event=>{
        if(event.key==='Enter'&&e.query.trim()&&found.length)send({type:'exploreSelect',id:found[0]})
      }}/>
    {e.query?<button aria-label="Clear search" onClick={()=>{clear();send({type:'exploreSearch'})}}><X/></button>:<kbd>⌘ K</kbd>}
    {!!e.query.trim()&&<div className="ex-results">
      <span role="status">{found.length?found.length+(found.length===1?' match':' matches'):'No match. Try G7, Buyer B or FX-01.'}</span>
      {found.map(id=><button id={'search-'+id} key={id} onClick={()=>send({type:'exploreSelect',id})}>
        <SymbolFor id={id}/>{places[id].title}<small>{places[id].model}</small>
      </button>)}
    </div>}
  </div>
}

function Toolbar({e,places,send}:Tools){
  return <div className="ex-tools">
    <nav aria-label="Place navigation">
      <button id="explore-back" aria-label="Go back" title="Go back" disabled={!e.past.length} onClick={()=>send({type:'exploreBack'})}><ArrowLeft/></button>
      <button id="explore-forward" aria-label="Go forward" title="Go forward" disabled={!e.future.length} onClick={()=>send({type:'exploreForward'})}><ArrowRight/></button>
      <button id="explore-home" aria-label="Overview" aria-current={!e.selected?'location':undefined} onClick={()=>send({type:'exploreSelect'})}>
        <House/><span>Overview</span>
      </button>
      {e.selected&&<span aria-current="location"><ChevronRight/>{places[e.selected].title}</span>}
    </nav>
    <div className="ex-switch" role="group" aria-label="View">
      <button id="explore-graph" aria-pressed={e.view==='graph'} onClick={()=>send({type:'exploreView',view:'graph'})}><Map/>Map</button>
      <button id="explore-calendar" aria-pressed={e.view==='calendar'} onClick={()=>send({type:'exploreView',view:'calendar'})}><CalendarDays/>Calendar</button>
    </div>
  </div>
}

// The same coordinate system anchors cards, directional paths and labels.
// Each relation has one named route. Selection changes emphasis only.
const position:Record<EntityId,[number,number]>={
  buyer:[140,94],delivery:[500,94],hub:[860,94],
  calendar:[140,300],amount:[500,300],fixing:[860,300],review:[500,506]
}
const routes:Record<string,[string,number,number]>={
  buyer_delivery:['M260 94H377',320,94],
  delivery_hub:['M620 94H737',680,94],
  delivery_calendar:['M430 160V179Q430 197 412 197H158Q140 197 140 215V231',285,197],
  delivery_fixing:['M570 160V179Q570 197 588 197H842Q860 197 860 215V231',715,197],
  delivery_amount:['M500 160V231',500,197],
  calendar_amount:['M260 300H377',320,300],
  fixing_amount:['M740 300H623',680,300],
  amount_review:['M500 366V437',500,403]
}
const at=(x:number,y:number)=>({left:x/10+'%',top:y/6+'%'})
function MapView({e,places,send}:Tools){
  const links=relations.map(({from,to,verb})=>{
    const [d,x,y]=routes[from+'_'+to]
    const active=!!e.selected&&(e.selected===from||e.selected===to)
    return {from,to,verb,d,x,y,active}
  })
  const nearby=e.selected?neighbors(e.selected).map(r=>r.id):[]
  return <section className="ex-map" aria-label="Settlement map">
    <svg viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        {['line','active'].map(id=><marker key={id} id={'ex-arrow-'+id} markerUnits="userSpaceOnUse"
          markerWidth="11" markerHeight="12" refX="10" refY="6" orient="auto">
          <path d="M1 1L10 6 1 11Z" fill={'var(--ex-'+id+')'}/>
        </marker>)}
      </defs>
      {links.map(({from,to,d,active})=><path key={from+to} d={d} vectorEffect="non-scaling-stroke"
        fill="none" stroke={active?'var(--ex-active)':'var(--ex-line)'} strokeWidth={active?2.25:1.6}
        markerEnd={'url(#ex-arrow-'+(active?'active':'line')+')'}/>)}
    </svg>
    {links.map(({from,to,x,y,active,verb})=><span key={from+to} className={'ex-verb'+(active?' is-active':'')} style={at(x,y)} aria-hidden="true">{verb}</span>)}
    {(Object.keys(position) as EntityId[]).map(id=>{
      const place=places[id], here=id===e.selected
      return <button key={id} id={'place-'+id} style={at(...position[id])} aria-current={here?'location':undefined}
        className={'ex-place'+(nearby.includes(id)?' ex-near':'')} onClick={()=>send({type:'exploreSelect',id})}>
        <SymbolFor id={id}/>
        <span className="ex-kind">{here?<><MapPin/>You are here</>:place.kind}</span>
        {e.pins.includes(id)&&<Pin className="ex-mark" aria-label="Pinned"/>}
        <strong>{place.title}</strong><span className="ex-value">{place.value}</span>
      </button>
    })}
  </section>
}

function CalendarView({e,places,send}:Tools){
  const {due,selected}=evaluate(e.plan)
  const item=(id:EntityId,label:string)=><button key={id} id={'place-'+id} className="ex-event"
    aria-current={e.selected===id?'location':undefined} onClick={()=>send({type:'exploreSelect',id})}>
    <SymbolFor id={id}/><span><small>{label}</small><b>{places[id].title}</b></span>
    {e.pins.includes(id)&&<Pin className="ex-mark" aria-label="Pinned"/>}
    {e.selected===id&&<MapPin aria-label="You are here"/>}
  </button>
  const monday=e.plan.monday==='unknown'?'Unknown':e.plan.calendar==='A'?'Closed':'Open'
  return <section className="ex-agenda" aria-label="Settlement calendar">
    <div className="ex-month"><h2>March 2026 <small>UTC</small></h2>{item('calendar','Rev '+e.plan.calendar)}</div>
    <div className="ex-day ex-friday"><h3>Fri <b>06</b></h3>
      <div className="ex-events">
        {item('delivery','15:30 · Confirmed')}{item('buyer','Recipient')}{item('hub','Location')}
        {item('fixing',selected==='FX-02'?'16:05 · FX-02':'15:55 · FX-01')}
        {item('review','16:30 · Deadline')}
      </div>
    </div>
    {['Sat','Sun','Mon','Tue'].map((day,i)=>{
      const payment=!!due&&day===due.slice(0,3)
      const status=i<2?'Closed':i===2?monday:e.plan.calendar==='A'?'Open':due?'Beyond due date':'Unresolved'
      return <div key={day} className={'ex-day'+(payment?' is-due':'')}>
        <h3>{day} <b>{String(7+i).padStart(2,'0')}</b></h3>
        <span>{status}</span>{payment&&item('amount','Due · '+places.amount.value)}
      </div>
    })}
    {!due&&<div className="ex-day ex-undated"><b>Unknown date</b>{item('amount',places.amount.value)}</div>}
  </section>
}

function Controls({e,send}:Tools){
  const {plan}=e
  return <div className="ex-controls" role="group" aria-label="Explore this simulation only">
    <div>
      <span><Clock3/>Knowledge cutoff <small>UTC</small></span>
      <div className="ex-switch" role="group" aria-label="Knowledge cutoff">
        {(['16:00','16:10'] as const).map((cutoff,index)=><button key={cutoff} id={'explore-cutoff-'+index}
          aria-pressed={plan.cutoff===cutoff} onClick={()=>send({type:'explorePlan',patch:{cutoff}})}>{cutoff}</button>)}
      </div>
    </div>
    <div>
      <span><CalendarDays/>Calendar revision</span>
      <div className="ex-switch" role="group" aria-label="Calendar revision">
        {(['A','B'] as const).map(calendar=><button id={'calendar-'+calendar} key={calendar} aria-pressed={plan.calendar===calendar}
          onClick={()=>send({type:'explorePlan',patch:{calendar}})}>{calendar}</button>)}
      </div>
      <label><input type="checkbox" id="monday-unknown" checked={plan.monday==='unknown'}
        onChange={event=>send({type:'explorePlan',patch:{monday:event.target.checked?'unknown':'covered'}})}/>
        Monday coverage unknown</label>
    </div>
  </div>
}

export function Evidence({place,id}:{place:Entity;id:string}){
  return <details id={id}>
        <summary><BookOpen/>Evidence <small>{place.evidence.length}</small><ChevronDown/></summary>
        {place.evidence.map(f=><article key={f.id}>
          <h3>{f.label}</h3><small>{f.id} · {f.time} · {f.kind}</small><p>{f.body}</p>
        </article>)}
      </details>
}

function PlaceDetails({e,places,send}:Tools){
  const id=e.selected
  const place=id&&places[id]
  const pinned=id&&e.pins.includes(id)
  const links=id?neighbors(id):[
    {id:'delivery' as const,verb:'Where did it start?'},
    {id:'fixing' as const,verb:'Which price counts?'},
    {id:'calendar' as const,verb:'When is it due?'},
    {id:'amount' as const,verb:'How much is owed?'}
  ]
  return <section className="ex-inspector" aria-label="Place details">
    <div className="ex-location">
      <span><MapPin/>You are here</span>
      {id&&<button id={'pin-'+id} aria-pressed={pinned} onClick={()=>send({type:'explorePin',id})}>
        {pinned?<><PinOff/>Unpin</>:<><Pin/>Pin</>}
      </button>}
    </div>
    <h2 id="explore-detail" tabIndex={-1}>{place?.title??'G7 overview'}</h2>
    <p>{place?.summary??'Follow delivery G7 to see what Buyer B owes, when it’s due and who checks it.'}</p>
    <nav aria-label={id?'Connections':'Start exploring'} className="ex-links">
      {links.map(({id:next,verb})=><button key={next} id={'related-'+next} onClick={()=>send({type:'exploreSelect',id:next})}>
        <SymbolFor id={next}/><span><small>{verb}</small><b>{places[next].title}</b></span><ChevronRight/>
      </button>)}
    </nav>
    {place&&<div className="ex-source" key={id}>
      <div><b>{place.owner}</b> · {place.model} · Rev {place.rev}</div>
      <details id="explore-algorithm">
        <summary><Braces/>Algorithm<ChevronDown/></summary>
        <h3>{place.operation}</h3><p>{place.law}</p>
      </details>
      <Evidence place={place} id="explore-evidence"/>
    </div>}
  </section>
}
function Memory({e,places,send}:Tools){
  return <section aria-label="My context" className="ex-memory">
      <h3><Pin/>My context</h3>
      {e.pins.length?<div className="ex-pins">{e.pins.map(id=><span key={id}>
        <button id={'context-'+id} onClick={()=>send({type:'exploreSelect',id})}>{places[id].title}</button>
        <button id={'unpin-'+id} aria-label={'Unpin '+places[id].title} onClick={()=>send({type:'explorePin',id,focus:'explore-detail'})}><X/></button>
      </span>)}</div>:<p>Pin an entity to keep it close as you explore.</p>}
    </section>
}
function Trail({e,places,send}:Tools){
  return e.past.length?<nav aria-label="Visit trail" className="ex-trail">
      <h3><History/>Visit trail</h3>
      <div>{e.past.slice(-3).map((id,i)=><span key={i}>
        <button onClick={()=>send({type:'exploreSelect',id})}>{id?places[id].title:'Overview'}</button><ChevronRight/>
      </span>)}<b>{e.selected?places[e.selected].title:'Overview'}</b></div>
    </nav>:null
}

export function Explorer({s,send}:Props){
  const e=s.explore!
  const places=entities(e.plan)
  const tools={e,places,send}
  return <div className="explorer">
    <header className="ex-head">
      <div className="ex-brand"><span><Compass/></span><h1 id="heading" tabIndex={-1}>Gas settlement</h1>
        <small title="Changes in the explorer leave your working copy and saved runs untouched.">G7 · Simulation</small></div>
      <Find {...tools}/>
      <div className="ex-actions">
        <button id="canvas-open" className="btn primary" aria-label="Open canvas"
          title="Open canvas with pins and selection, or all G7 entities" onClick={()=>send({type:'canvas'})}>
          <LayoutDashboard/><span>Open canvas</span>
        </button><ThemeToggle/><button className="btn" aria-label="Exit explorer" id="explore-exit"
        onClick={()=>send({type:'exploreExit'})}><X/><span>Exit explorer</span></button></div>
    </header>
    <main className="ex-work">
      <div className="ex-canvas">
        <Toolbar {...tools}/>
        <div className="ex-paper">{e.view==='graph'?<MapView {...tools}/>:<CalendarView {...tools}/>}</div>
        <Controls {...tools}/>
      </div>
      <div className="ex-panel">
        <div id="explore-totals" aria-live="polite" aria-atomic="true">
          <div><span>Proposed amount</span><strong>{places.amount.value}</strong></div>
          <div><span>Due date</span><b>{places.calendar.value}</b></div>
          {e.plan.monday==='unknown'&&<p>Monday coverage is missing. Review is blocked.</p>}
        </div>
        <div className="ex-inspect-scroll">
          <PlaceDetails {...tools}/>
          <Trail {...tools}/>
        </div>
        <Memory {...tools}/>
      </div>
    </main>
  </div>
}

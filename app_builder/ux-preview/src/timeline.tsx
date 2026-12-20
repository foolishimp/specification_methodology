import { ArrowRight, CalendarDays, ChartNoAxesCombined, CircleAlert, CircleCheck, ClipboardCheck,
  Clock3, Coins, Cpu, FileCheck2, Layers3, LockOpen, Pause, Play, Plus, RotateCcw, SlidersHorizontal,
  StepBack, StepForward, Workflow, X } from 'lucide-react'
import { bound, events, entityTitles as titles, type CanvasState, type Composition } from './canvas.ts'
import { publication } from './catalogue.ts'
import { pinFor, type Key, type Step } from './contracts.ts'
import type { EntityId } from './explore.ts'
import type { Props, State } from './state.ts'

const stages:Record<Key,[string,typeof Coins]>={
  delivery:['Delivery',FileCheck2],fixing:['Fixing',ChartNoAxesCombined],calendar:['Date',CalendarDays],
  amount:['Payable',Coins],compute:['Capacity',Cpu],lock:['Handover',LockOpen],review:['Review',ClipboardCheck],
  case:['Settlement',Workflow]
}
const names=(ids:EntityId[])=>ids.map(id=>titles[id]).join(' · ')
const status=(step:Step)=>({ok:'Complete',blocked:'Blocked',waiting:'Waiting',unknown:'Unknown'})[step.status]
const shown=(steps:Step[],cursor:number,key:Key)=>steps.slice(0,cursor).find(step=>step.key===key)

function Settings({s,send}:Props){
  const c=s.canvas!,p=c.plan
  const prices=c.target==='fixing'||c.target==='amount'||c.target==='review'
  const dates=c.target==='calendar'||c.target==='amount'||c.target==='review'
  return <section className="sim-settings" aria-label="Simulation inputs">
    <h3><SlidersHorizontal/>Scenario</h3>
    {prices&&<div className="sim-field">
      <span>Knowledge cutoff · UTC</span>
      <div role="group" aria-label="Knowledge cutoff" className="sim-switch">
        {(['16:00','16:10'] as const).map(time=><button key={time} aria-pressed={p.cutoff===time}
          onClick={()=>send({type:'canvasPlan',patch:{cutoff:time}})}>{time}</button>)}
      </div>
    </div>}
    {dates&&<>
      <div className="sim-field">
        <span>Calendar revision</span>
        <div role="group" aria-label="Calendar revision" className="sim-switch">
          {(['A','B'] as const).map(rev=><button key={rev} aria-pressed={p.calendar===rev}
            onClick={()=>send({type:'canvasPlan',patch:{calendar:rev}})}>{rev}</button>)}
        </div>
      </div>
      <label className="checkbox"><input id="sim-monday" type="checkbox" checked={p.monday==='unknown'}
        onChange={e=>send({type:'canvasPlan',patch:{monday:e.target.checked?'unknown':'covered'}})}/>
        Monday coverage unknown</label>
    </>}
    {c.target==='review'&&<label>Independent reviewer
      <select id="sim-review" value={p.review} onChange={e=>send({type:'canvasPlan',patch:{review:e.target.value==='away'?'away':'available'}})}>
        <option value="available">Available</option>
        <option value="away">Unavailable until 16:40 UTC</option>
      </select></label>}
    <p>{prices||dates?'Changing an input restarts the sequence.':'The delivery uses a single signed confirmation.'}</p>
  </section>
}

// The cursor limits every displayed outcome, including the compact result ledger.
export function Timeline({s,send}:Props){
  const c=s.canvas!,{steps,pins,missing,valid}=bound(c),sequence=events(c)
  const {cursor,playing}=c
  const current=steps[cursor-1],event=sequence[cursor-1]
  const last=cursor===steps.length
  const Icon=current?stages[current.key][1]:Play
  const atEnd=last&&!!current
  const unit=current&&publication(pinFor(c.plan,current.key))
  const released=valid&&steps.length>0
  return <div className="sim-layout">
    <div className="sim-work">
      <div className="sim-top">
        <div><span>G7 · 6 March 2026</span><h2>{titles[c.target]}</h2></div>
        <div className="sim-controls" role="group" aria-label="Playback">
          <button id="sim-reset" className="btn" title="Reset" aria-label="Reset simulation"
            disabled={!cursor&&!playing} onClick={()=>send({type:'canvasReset'})}><RotateCcw/></button>
          <button id="sim-back" className="btn" title="Previous step" aria-label="Previous step" disabled={!cursor}
            onClick={()=>send({type:'canvasBack'})}><StepBack/></button>
          <button id="sim-play" className="btn primary" disabled={!released}
            onClick={()=>send({type:playing?'canvasPause':'canvasPlay'})}>
            {playing?<><Pause/>Pause</>:<><Play/>{atEnd?'Replay':'Play'}</>}</button>
          <button id="sim-next" className="btn" title="Next step" aria-label="Next step" disabled={!released||last}
            onClick={()=>send({type:'canvasNext'})}><StepForward/></button>
        </div>
      </div>
      <Sources s={s} c={c}/>
      {!released?<section className="sim-missing">
        <CircleAlert/><h3>Complete the inputs for {titles[c.target]}</h3>
        <p>Missing {names(missing)}</p>
        <button className="btn primary" onClick={()=>send({type:'canvasRequired'})}><Plus/>Add required entities</button>
      </section>:<>
        <section className="sim-track" aria-label="Operation sequence">
          <div className="sim-track-head"><b>Step {cursor} of {steps.length}</b>
            <span>{playing?'Playing':!cursor?'Ready':last?status(current):'Paused'}</span></div>
          <ol className="sim-events">
            {sequence.map(({key,title,time,operation},i)=>{
              const [name,Glyph]=stages[key],done=i<cursor,here=i+1===cursor
              const outcome=done?steps[i]:undefined
              return <li key={key} data-phase={here?'current':done?'past':'future'}>
                <button id={'sim-event-'+key} aria-current={here?'step':undefined}
                  aria-label={'Step '+(i+1)+' · '+operation+' · '+(outcome?outcome.value:'Pending')}
                  title={title} onClick={()=>send({type:'canvasSeek',cursor:i+1})}>
                  <span className="sim-node"><Glyph/>{outcome&&(outcome.status==='ok'?<CircleCheck/>:<CircleAlert/>)}</span>
                  <b>{name}</b><small>{!done?'Pending':time?time.replace(' UTC',''):status(steps[i])}</small>
                </button>
              </li>
            })}
          </ol>
          <div className="sim-scrub">
            <span>Start</span>
            <input type="range" aria-label="Simulation step" aria-valuetext={'Step '+cursor+' of '+steps.length}
              min={0} max={steps.length} value={cursor}
              onChange={e=>send({type:'canvasSeek',cursor:e.target.valueAsNumber})}/>
            <span>End</span>
          </div>
          <p><Clock3/>Times mark source records and simulated decisions in UTC.</p>
        </section>
        <section className="sim-current" id="sim-current" aria-live="polite" aria-atomic="true">
          <div className="sim-operation"><span><Icon/></span>
            <div><small>{unit?unit.id+' · Rev '+unit.rev+' · '+unit.owner:'First operation'}</small>
              <h3>{(event??sequence[0]).operation}</h3></div>
          </div>
          {current?<><strong data-status={current.status}>{current.value}</strong><p>{current.detail}</p>
            <div className="sim-stamp">{event.time?<><Clock3/>{event.time} · {current.key==='review'?'Simulated decision':'Source publication'}</>:
              <><Clock3/>No recorded event time</>}</div>
          </>:<><strong>Ready to simulate</strong><p>Play through the operations or choose a step to see what it produces.</p></>}
          {current&&<div className="sim-next">{!last?<><ArrowRight/>Next · {sequence[cursor].operation}</>:
            <>{current.status==='ok'?<CircleCheck/>:<CircleAlert/>}{status(current)} · Simulation only</>}</div>}
        </section>
      </>}
    </div>
    <div className="sim-side">
      <section className="sim-results" aria-label="Results so far">
        <h3><Workflow/>Results so far</h3>
        <dl>{pins.map(({key})=>{
          const observed=shown(steps,cursor,key)
          return <div key={key}><dt>{stages[key][0]}</dt><dd data-status={observed?.status}>
            {observed?.value??(atEnd?'Not reached':'Pending')}</dd></div>
        })}</dl>
      </section>
      <Settings s={s} send={send}/>
    </div>
  </div>
}

export function Sources({s,c}:{s:State;c:CanvasState}){
  const ids=c.sources
  if(!ids)return null
  const price=s.compositions?.find(d=>d.id===ids.fixing)
  const date=s.compositions?.find(d=>d.id===ids.calendar)
  if(!price||!date)return <p className="composition-sources">A source draft is unavailable.</p>
  const before=date.canvas.plan
  const changes=[
    c.plan.cutoff!==price.canvas.plan.cutoff&&'cutoff '+price.canvas.plan.cutoff+' → '+c.plan.cutoff,
    c.plan.calendar!==before.calendar&&'calendar '+before.calendar+' → '+c.plan.calendar,
    c.plan.monday!==before.monday&&'Monday '+before.monday+' → '+c.plan.monday,
    c.target!=='amount'&&'result '+titles[c.target]
  ].filter(Boolean)
  return <p className="composition-sources">From #{price.id} {price.name} + #{date.id} {date.name} · One shared G7 confirmation.
    {!!changes.length&&<b> Changed here · {changes.join(' · ')}</b>}</p>
}
function Scope({s,c,draft}:{s:State;c:CanvasState;draft?:Composition}){
  const {pins,steps,edges,required}=draft??bound(c)
  const p=c.plan
  const stopped=c.cursor===steps.length&&!!c.cursor
  const excluded=c.ids.filter(id=>!required.includes(id))
  return <div className="composition-scope">
    <Sources s={s} c={c}/>
    <h4>Inputs</h4>
    <p>G7 · Buyer B · 6 March 2026
      {required.includes('fixing')&&<> · Henry Hub · {p.cutoff} UTC cutoff</>}
      {required.includes('calendar')&&<> · Calendar {p.calendar} · Monday {p.monday}</>}
      {required.includes('review')&&<> · {p.workers} workers · {p.memory} MiB · Reviewer {p.review==='away'?'unavailable until 16:40 UTC':'available'}</>}
    </p>
    <h4>Operations and revisions</h4>
    <ol>{pins.map(pin=>{
      const m=publication(pin),result=shown(steps,c.cursor,pin.key)
      return <li key={pin.key}><span>{m.id} · {m.rev}</span>
        <b>{m.operation}</b><span data-status={result?.status}>
          {result?.key==='review'&&'Simulated · '}{result?.value??(stopped?'Not reached':'Pending')}</span></li>
    })}</ol>
    <h4>Mappings</h4>
    {edges.map(r=><p key={r.from+'-'+r.to}>{r.input} → {publication(pinFor(p,r.to)).operation}</p>)}
    {!!excluded.length&&<p>Outside this result · {names(excluded)}</p>}
  </div>
}
function Progress({c,steps}:{c:CanvasState;steps:Step[]}){
  const step=steps[c.cursor-1]
  return <span className="composition-progress">{titles[c.target]} · {!step?'Not simulated':c.cursor<steps.length?
    'Step '+c.cursor+' of '+steps.length:step.status==='ok'?'Simulated · '+step.value:status(step)+(step.status==='blocked'?' · '+step.value:'')}</span>
}
export function Compose({s,send}:Props){
  const c=s.canvas!,b=bound(c)
  const cancel=()=>send({type:'canvasComposer',open:false})
  return <>
    <button id="canvas-compose" className="btn primary" disabled={!b.valid}
      title={b.valid?'Review a session draft':'Missing '+names(b.missing)}
      onClick={()=>send({type:'canvasComposer',open:true})}>
      <Layers3/>Compose</button>
    {c.compose&&<dialog className="composition-modal" aria-labelledby="composition-heading"
      onCancel={e=>{e.preventDefault();cancel()}}>
      <div className="dialog-head"><h2 id="composition-heading">Compose in App Builder</h2>
        <button aria-label="Close composition" className="icon" onClick={cancel}><X/></button></div>
      <div className="dialog-body">
        <p>This draft lasts until you reload or close this tab. It cannot publish, build or pay.</p>
        <label>Draft name<input id="canvas-name" type="text" value={c.name} maxLength={60}
          onChange={e=>send({type:'canvasName',name:e.target.value})}/></label>
        {!c.name.trim()&&<p role="status">Enter a name for this draft.</p>}
        <Progress c={c} steps={b.steps}/>
        <Scope s={s} c={c}/>
        <div className="dialog-actions">
          <button className="btn" onClick={cancel}>Cancel</button>
          <button id="composition-create" disabled={!b.valid||!c.name.trim()} className="btn primary"
            onClick={()=>send({type:'canvasCompose'})}>Create draft<ArrowRight/></button>
        </div>
      </div>
    </dialog>}
  </>
}

export function Compositions({s,send}:Props){
  const drafts=s.compositions??[]
  const prices=drafts.filter(d=>d.target==='fixing'),dates=drafts.filter(d=>d.target==='calendar')
  return <section className="composition-list" aria-labelledby="canvas-compositions">
    <div className="composition-bar">
      <h2 id="canvas-compositions" tabIndex={-1}><Layers3/>Canvas drafts</h2>
      <button className="btn" id="new-canvas" onClick={()=>send({type:'canvas'})}><Plus/>New canvas</button>
    </div>
    {drafts.length>0&&<>
      <p>These drafts last until reload. Run and build controls below apply only to the separate G7 scenario.</p>
      {prices.length>0&&!dates.length&&<p>Create a settlement date draft to combine it with a price fixing.</p>}
      {dates.length>0&&!prices.length&&<p>Create a price fixing draft to combine it with a settlement date.</p>}
      {prices.length>0&&dates.length>0&&<form className="composition-pair" onSubmit={event=>{
        event.preventDefault()
        const data=new FormData(event.currentTarget)
        send({type:'canvasPair',fixing:Number(data.get('fixing')),calendar:Number(data.get('calendar'))})
      }}>
        <h3>Combine into a payable</h3>
        <p>Use the chosen price and date with one shared G7 delivery. Both drafts stay here.</p>
        <div key={drafts.length}>
          <label>Price fixing<select name="fixing">{prices.map(d=><option key={d.id} value={d.id}>#{d.id} · {d.name}</option>)}</select></label>
          <label>Settlement date<select name="calendar">{dates.map(d=><option key={d.id} value={d.id}>#{d.id} · {d.name}</option>)}</select></label>
          <button id="canvas-pair" className="btn primary"><Workflow/>Combine</button>
        </div>
      </form>}
      {s.compositionError&&<p className="warning" role="status">{s.compositionError}</p>}
      {drafts.map(d=><article className="composition-item" key={d.id} aria-labelledby={'composition-'+d.id}>
        <div className="composition-bar">
          <div><h3 id={'composition-'+d.id} tabIndex={-1}>#{d.id} · {d.name}</h3>
            <Progress c={d.canvas} steps={d.steps}/></div>
          <button className="btn" id={'reopen-'+d.id} aria-label={'Reopen '+d.name+' · '+d.id} onClick={()=>send({type:'canvasReopen',id:d.id})}>
            Reopen<ArrowRight/></button>
        </div>
        <details><summary>Inputs, operations and mappings</summary><Scope s={s} c={d.canvas} draft={d}/></details>
      </article>)}
    </>}
  </section>
}

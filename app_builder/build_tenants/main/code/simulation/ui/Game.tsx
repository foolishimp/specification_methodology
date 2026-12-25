import {useTrial} from './useTrial.ts'
import {TraceB} from './TraceB.tsx'
import type {Evidence} from '../inspection/evidence.ts'
import type {VersionProps} from './Versions.tsx'
import {useState,type ComponentType} from 'react'
import {ArrowRight,Check,GitBranch} from 'lucide-react'
import {Shell,Toolbar,Transport,usePlayback,type PageProps} from './Controls.tsx'
import type {Plan,Run} from '../contract.ts'
import {difference} from '../history.ts'
import {readTrial,saveTrial} from '../setup.ts'
import {Setup,SetupComparison} from './Setup.tsx'
import {canStep,selected,start,update} from '../player.ts'
import {withCapacity} from '../projection.ts'
import type {Camera} from './Board.tsx'
import {Factory,overlays,places,type Overlay,type Place,type View} from './Factory.tsx'

const headings:Record<View['status'],string>={
  working:'A holds the slot',checked:'Checks passed',decision:'Owner needed',held:'Answer withheld',
  accepted:'Owner accepted',completed:'A has finished',released:'Slot released',eligible:'B is eligible',
  requirements:'Answer expired',limit:'Run limit reached'
}
function summary(v:View,branch:boolean){
  switch(v.status){
    case 'working':return v.spare?'One slot is available. Step once to check B while A is still active.':'A is in progress. B cannot take a slot by being named. Run the checks to find the next decision.'
    case 'checked':return 'The evaluator found no remaining failures. A successful check cannot answer for the owner.'
    case 'decision':return branch?'Take the owner’s role. Check the result, then decide whether to accept it in this branch.':
      'A needs an owner. Withhold the answer to see why B waits, or fork here to try a different decision.'
    case 'held':return 'A stays open. Waiting longer will not release the slot. Return to the decision to try a different answer.'
    case 'accepted':return 'The result has an answer. Run to completion or change an input before the slot is released.'
    case 'completed':return 'The work is complete. One transition remains before the slot is free.'
    case 'released':return 'The scheduler can now check whether the next ticket fits.'
    case 'eligible':return v.used?'A still holds one slot. B is eligible for the other. No work on B has started.':'B can be considered. The simulation stops before any work starts.'
    case 'requirements':return 'The original answer covered different requirements. Agree to the revision before checking the new result.'
    case 'limit':return v.lines.at(-1)!.text+' The event budget is exhausted. Return to the starting setup to try a larger limit.'
  }
}
function details(v:View,place:Place,overlay:Overlay){
  if(overlay==='Cost')return 'No cost or rate is recorded. A logical tick has no monetary value.'
  if(overlay==='Authority')return {
    Queue:'The scheduler selects eligible work. Naming B cannot reserve capacity.',
    'Work cell':'The evaluator checks the result. Only the owner decides.',
    Owner:'The product owner can answer for this result. A prior answer has a specific scope.',
    Release:'The scheduler frees capacity after completion.'
  }[place]
  if(overlay==='Capacity')return v.used+' of '+v.limit+' slots occupied. '+v.spare+' available. '+v.reason
  return {Queue:v.reason,'Work cell':v.used?'A occupies its slot through completion.':'A is complete. The slot is free.',
    Owner:v.standing?'The requirements answer stands. Acceptance of the built result is a separate decision.':
      'The revised requirements need a new answer.',Release:v.used?'Completion must precede release.':'The slot has been released.'}[place]
}
function Compare({original,branch,startLabel}:{original:Run,branch:Run,startLabel:string}){
  const at=difference(original,branch)
  const columns=[original,branch].map(run=>withCapacity(run))
  return <section className="sy-compare" aria-label="Compare runs">
    <span className="sy-eyebrow">Decision branch</span>
    <strong>{at===null?'Same events so far':'First difference at tick '+at}</strong>
    <div>{columns.map((v,i)=><div key={i}><b>{i?'Branch':startLabel}</b>
      <p>{at!==null?v.lines[at-1]?.text??'No event yet.':v.reason}</p>
      <small>{v.eligible?'B eligible':v.reason}</small></div>)}</div>
  </section>
}
type Props=PageProps&{plan:Plan,proof:Evidence,versions?:ComponentType<VersionProps>}
const clock=(n:number)=>String(n).padStart(2,'0')
export function Game({plan,proof,versions:Versions,initialCamera='isometric',active=true,...page}:Props){
  const {s,motion,send,replace}=useTrial(()=>start(plan),update,m=>m.type==='choose')
  const [base,anchor]=useState<ReturnType<typeof start>|null>(null)
  const [starting,keep]=useState<ReturnType<typeof start>|null>(null)
  const [place,pick]=useState<Place>('Queue'),[overlay,layer]=useState<Overlay>('Flow')
  const [camera,setCamera]=useState<Camera>(initialCamera)
  const [zoom,magnify]=useState(false)
  const [inspections,enqueue]=useState<Place[]>([])
  const [returnView,remember]=useState<{place:Place,overlay:Overlay,camera:Camera,zoom:boolean,inspections:Place[]}|null>(null)
  function inspectPlace(p:Place,queue:boolean){
    if(queue)enqueue(list=>list.includes(p)?list:[...list,p])
    else pick(p)
  }
  const run=selected(s),v=withCapacity(run,s.cursor)
  const startLabel=base?'Copy':'Original'
  const inBranch=s.track==='branch',end=run.events.length,latest=end===s.cursor
  const forkAt=v.status==='held'?v.tick-1:v.tick
  const {playing,generation}=s
  usePlayback(playing&&active,generation,send)
  if(!active)return null
  const copyName=base?'builder-trial.json':starting?'multiverse-run-'+run.implementation.id.replace('@','-')+'.json':undefined
  return <Shell {...page} scenario="queue" copyName={copyName} copyLabel={base?'Setup copy':undefined} pause={()=>send({type:'pause'})} serialize={()=>saveTrial(s,base)} restore={json=>{
    const next=readTrial(json,plan)
    anchor(next.base);remember(null);replace(next.trial);pick('Queue');magnify(false);enqueue([])
  }}>
      <div className="sy-title">
        <div><div className="sy-eyebrow">STDO Builder <i>/</i> Revision 2</div>
          <h1>Can ticket B start?</h1>
          <p>{base?'Setup copy · '+(v.limit===1?'1 slot':'2 slots')+' · Stop after '+run.plan.bound+
            (run.plan.bound===1?' event':' events'):'Free the only slot without skipping the owner’s decision.'}</p>
        </div>
        <div className="sy-switch">
          <button aria-pressed={!inBranch} onClick={()=>send({type:'track',name:'original'})}>{startLabel}</button>
          {s.branch?<button aria-pressed={inBranch} onClick={()=>send({type:'track',name:'branch'})}><GitBranch/>Branch</button>:
            <button onClick={()=>send({type:'fork',at:forkAt})}><GitBranch/>Fork</button>}
        </div>
      </div>
      <div className="sy-layout">
        <section className="sy-scene" data-playing={playing} aria-label="Simulation canvas">
          <Toolbar camera={camera} setCamera={setCamera} zoom={zoom} magnify={magnify}>
            {overlays.map(o=><button key={o} aria-pressed={overlay===o} onClick={()=>layer(o)}>{o}</button>)}
          </Toolbar>
          <Factory motion={motion} camera={camera} view={v} overlay={overlay} place={place} pick={inspectPlace} zoom={zoom}/>
          <Transport tick={v.tick} end={end} playing={playing} canStep={canStep(s)} send={send} label={'Tick '+clock(v.tick)}/>
        </section>
        <aside className="sy-rail">
          <div className="sy-readout">
            <div className="sy-eyebrow">{inBranch?'Branch':startLabel} <i>/</i> Tick {clock(v.tick)}</div>
            <div aria-live="polite" aria-atomic="true">
              <h2>{v.status==='working'&&v.spare?'One slot available':headings[v.status]}</h2>
              <p>{!latest?'Viewing an earlier event. Step forward to replay the recorded outcome.':
                v.status==='held'&&s.branch?'A keeps the slot. Discard the branch to try another decision from the original.':
                summary(v,inBranch)}</p>
            </div>
            <div className="sy-tickets">
              <div><b>A</b> {v.used?v.lines.at(-1)?.kind==='completed'?'Finished':'In slot':'Done'}</div>
              <ArrowRight/><div><b>B</b> {v.eligible?'Eligible':'Waiting'}</div>
            </div>
            <div className="sy-options">
              {latest&&v.status==='decision'&&<>
                {inBranch&&<button className="sy-primary" onClick={()=>send({type:'choose',choice:'accept'})}><Check/>Accept in simulation</button>}
                <button onClick={()=>send({type:'choose',choice:'withhold'})}>Withhold answer</button>
              </>}
              {!s.branch&&(v.status==='decision'||v.status==='held')&&
                <button className="sy-primary" onClick={()=>send({type:'fork',at:forkAt})}><GitBranch/>Fork at decision</button>}
              {latest&&v.status==='accepted'&&<>
                <button onClick={()=>send({type:'choose',choice:'requirements'})}>Edit requirements</button>
                <button onClick={()=>send({type:'choose',choice:'code'})}>Edit code only</button>
              </>}
              {latest&&v.status==='requirements'&&
                <button className="sy-primary" onClick={()=>send({type:'choose',choice:'confirm'})}>Agree to revision</button>}
              <TraceB run={run} view={v} proof={proof} branch={inBranch} setup={!!base} pause={()=>send({type:'pause'})}/>
              {s.branch&&<button onClick={()=>send({type:'discard'})}>Discard branch</button>}
              {!starting&&<Setup state={s} base={base} pause={()=>send({type:'pause'})} begin={pair=>{
                remember({place,overlay,camera,zoom,inspections})
                anchor(pair.base);replace(pair.trial);enqueue([])
              }} back={()=>{
                if(!base)return
                if(returnView){
                  pick(returnView.place);layer(returnView.overlay);setCamera(returnView.camera)
                  magnify(returnView.zoom);enqueue(returnView.inspections)
                }
                anchor(null);remember(null);replace(base)
              }}/>}
            </div>
          </div>
          <div className="sy-inspect">
            <div className="sy-eyebrow">Inspect station</div>
            <div className="sy-places">{places.map(p=><button key={p} aria-pressed={place===p}
              title={'Inspect '+p+' · Shift to queue'} onClick={e=>inspectPlace(p,e.shiftKey)}>{p}</button>)}</div>
            {inspections.length>0&&<div className="sy-inspections">
              <p role="status">{inspections.join(' → ')}</p>
              <button onClick={()=>{pick(inspections[0]);enqueue(inspections.slice(1))}}>Next inspection</button>
              <button onClick={()=>enqueue([])}>Cancel inspections</button>
            </div>}
            <p>{details(v,place,overlay)}</p>
            <details onToggle={e=>{if(e.currentTarget.open)send({type:'pause'})}}>
              <summary>Rules and evidence</summary>
              <p>Hold Shift while selecting stations to queue inspections. Reviewing a station never changes the run.</p>
              <p>{v.limit===1?'One slot is assumed.':'Two slots are an alternate assumption.'} Separate observations show B waiting with A active and selected when A is gone. This sequence assumes successful checks and completion. Each tick is one event.</p>
              <p>Source · {plan.sources[({Queue:'select','Work cell':'check',Owner:'decide',Release:'finish'} as const)[place]]}</p>
              <p>Requirements · {plan.sources.standing}</p>
              <p>Review · {plan.review.slice(0,12)} · {run.implementation.id} · {run.plan.bound} ticks maximum</p>
            </details>
            {Versions&&!base&&<Versions state={s} working={!!starting} pause={()=>send({type:'pause'})}
              begin={copy=>{keep(s);replace(copy)}}
              back={()=>{if(starting){replace(starting);keep(null)}}}/>}
          </div>
        </aside>
      </div>
      {base&&<SetupComparison base={base} trial={s}/>}
      {s.branch&&latest&&<Compare startLabel={startLabel} original={s.original} branch={s.branch.run}/>}
      <section className="sy-history" aria-label="Ordered events">
        <h2>Event history</h2>
        <ol>
          <li><button onClick={()=>send({type:'seek',at:0})}><b>00</b><span>Initial state</span>
            <strong>{v.limit===1?'A holds the slot. B is queued.':'A holds one slot. B is queued.'}</strong>
            <small>{v.limit===1?'One slot assumed':'Two slots assumed'}</small></button></li>
          {v.lines.map(e=><li key={e.tick}><button onClick={()=>send({type:'seek',at:e.tick})}>
            <b>{clock(e.tick)}</b><span>{e.actor}</span><strong>{e.text}</strong><small>After {clock(e.cause)}</small>
          </button></li>)}
        </ol>
      </section>
  </Shell>
}

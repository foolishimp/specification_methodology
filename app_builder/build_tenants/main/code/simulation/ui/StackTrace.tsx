import {useLayoutEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {ArrowLeft,ChevronRight,Layers3,Route} from 'lucide-react'
import type {Key} from '../../contracts.ts'
import {get} from '../../catalogue.ts'
import {decimal,type Run} from '../stacks/runner.ts'
import {preferences} from '../stacks/weights.ts'
import {useDialog} from './useDialog.ts'
import type {Station} from './StackBoard.tsx'

type Props={run:Run,at:number,place:Station,branch:boolean,weight:number}
const source:Record<Station,Key>={Batch:'amount',Workers:'compute',Limits:'compute',Review:'review'}

function World({run,place}:{run:Run,place:Station}){
  const [path,follow]=useState<Key[]>([source[place]])
  const model=get(path.at(-1)!)
  const heading=useRef<HTMLHeadingElement>(null)
  useLayoutEffect(()=>{heading.current?.focus()},[path])
  return <>
    <div className="sy-eyebrow">World model · {model.id} · {model.rev} · {model.owner}</div>
    <h2 ref={heading} tabIndex={-1}>{model.title}</h2>
    <p>{model.operation} · {model.condition}</p>
    <div className="sy-options">
      {path.length>1&&<button onClick={()=>follow(path.slice(0,-1))}><ArrowLeft/>Back one model</button>}
      {model.inputsFrom.map(key=><button key={key} onClick={()=>follow([...path,key])}>{get(key).title}</button>)}
    </div>
    <dl>
      <dt>Source rule</dt><dd>{model.law}</dd>
      <dt>Evidence</dt><dd>{model.facts.map(f=><p key={f.id}>{f.kind} · {f.id} · {f.time} · {f.body}</p>)}</dd>
      <dt>Effect</dt><dd>{model.effects}</dd>
    </dl>
    {model.key==='compute'&&<Resources run={run}/>}
  </>
}
function Resources({run}:{run:Run}){
  const {stack:s,application:app}=run.binding,r=run.resources
  return <>
    <div className="sy-eyebrow">Selected binding · {s.revision}</div>
    <h2>{s.kind==='sample'?'Observed worker pool':s.kind==='ec2'?'EC2 blueprint':s.overhead===100?'Reference calculation':'Alternative overhead'}</h2>
    <p>{app.operation} · shared input in confirmation order. The slowest share determines elapsed work. Charge overhead once.</p>
    <dl>
      <dt>Allocation</dt><dd>{r.shares.join(' + ')} = {app.count} confirmations across {s.workers} workers</dd>
      {s.kind!=='sample'?<>
        {s.kind==='ec2'&&<>
          <dt>EC2 placement</dt><dd>{s.profile.instances} × {s.profile.instanceType} · {s.profile.region} · {s.profile.software}</dd>
          <dt>Allocation rule</dt><dd>{s.profile.slots} workers and {s.profile.shared} MiB shared per instance. All instances work concurrently.</dd>
        </>}
        <dt>Critical path</dt><dd>{Math.max(...r.shares)} × {s.perTrade} ms + {s.overhead} ms = {r.elapsed} ms</dd>
        <dt>Working space</dt><dd>{s.shared} MiB shared + {s.workers} × {s.perWorker} MiB = {r.peak} MiB</dd>
        <dt>Assumptions</dt><dd>{s.kind==='ec2'?s.profile.source+' · '+s.profile.date+' · user-supplied estimate.':'G7 trade batch · revision A. Synthetic timing and capacity.'} {s.credits===null?'Cost unknown.':s.credits+' credits per batch.'}</dd>
      </>:<>
        <dt>Observed pool</dt><dd>{s.runtime} · {s.location} · {s.parallelism} available logical CPUs. {s.scheduling}.</dd>
        <dt>Worker times</dt><dd>{s.durations.map(decimal).join(' / ')} ms</dd>
        <dt>Critical path</dt><dd>{decimal(r.work)} ms + {decimal(r.overhead)} ms observed remainder = {decimal(r.elapsed)} ms</dd>
        <dt>Evidence</dt><dd>One matching batch · {s.observed}. Whole-process peak RSS of {s.rssKiB} KiB includes the runtime. Isolated working space and cost remain unknown.</dd>
        <dt>Probe source</dt><dd>G7.amount@A · SHA-256 <code>{s.source}</code></dd>
      </>}
      <dt>Contract</dt><dd>{s.contract} · {s.workload} · {s.units}</dd>
    </dl>
  </>
}
function Composition({run,at,place,weight}:Props){
  const {application:app,stack}=run.binding
  const {limits,terms}=app
  return <>
    <div className="sy-eyebrow">Layered composition · {place}</div>
    <h2>{stack.revision} · {app.operation}</h2>
    <p>{run.events[at-1]?.text??'Inspect the selected plan before the first event.'} Follow {place} into {get(source[place]).title}.</p>
    <dl>
      <dt>Business flow</dt><dd>G7 · {terms.cutoff}. Price {terms.fixing} and calendar {terms.calendar} share one confirmation. Each proposed payable is USD {(terms.cents/100).toFixed(2)}, due {terms.due}.</dd>
      <dt>Organisation</dt><dd>{app.approval} owns the decision. Machine time excludes the human wait.</dd>
      <dt>Computation</dt><dd>Split {app.count} confirmations across {stack.workers} workers. Gather the results in input order. Check the slowest worker before review.</dd>
      <dt>Hard limits</dt><dd>At most {limits.workers} workers, {limits.peak} MiB peak and {limits.elapsed} ms per batch. {at>=4&&[...run.failures,...run.gaps].join(' · ')}</dd>
      <dt>Application weights</dt><dd>{preferences.owner} · {preferences.id} · {preferences.scope}. {weight}% latency and {100-weight}% cost. Lower is better for both. Scores fall linearly from 1 to 0 over {preferences.latency.join('–')} ms and {preferences.cost.join('–')} credits, capped at the endpoints.</dd>
    </dl>
  </>
}
function Trace({done,...props}:Props&{done:()=>void}){
  const ref=useRef<HTMLDialogElement>(null)
  const [world,open]=useState(false)
  useLayoutEffect(()=>{ref.current?.showModal()},[])
  const {run,at,branch}=props
  return createPortal(<dialog ref={ref} className="sy sy-proof gs-trace" aria-label="Layered composition"
    onClose={event=>{event.stopPropagation();done()}}>
    <div className="sy-proof-head">
      <div>G7 · {run.binding.application.role} / {branch?'Capacity copy':'Original'} / Event {at}</div>
      <button onClick={()=>ref.current?.close()}><ArrowLeft/>Back to simulation</button>
    </div>
    <div className="gs-pane">
      <div className="gs-path">Application <ChevronRight/> Simulation <ChevronRight/> Composition {world&&<><ChevronRight/> World model</>}</div>
      <button aria-pressed={world} onClick={()=>open(!world)}>{world?<><ArrowLeft/>Back to composition</>:<><Layers3/>World model</>}</button>
      <div aria-live="polite">{world?<World run={run} place={props.place}/>:<Composition {...props}/>}</div>
    </div>
  </dialog>,document.body)
}

export function StackTrace({pause,...props}:Props&{pause:()=>void}){
  const {opener,begin,visit,done}=useDialog()
  return <>
    <button ref={opener} aria-haspopup="dialog" onClick={()=>{pause();begin()}}><Route/>Inspect layers</button>
    {visit&&<Trace key={visit} {...props} done={done}/>}
  </>
}

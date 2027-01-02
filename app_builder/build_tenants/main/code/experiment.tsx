import { GitFork } from 'lucide-react'
import { type Plan, same } from './contracts.ts'
import { type Props, runById } from './state.ts'
import { evaluate, money, priceOptions, reviewOptions } from './trade.ts'

function inputs(p:Plan):Record<keyof Plan,string>{
  return {
    cutoff:p.cutoff+' UTC',fixing:p.fixing,calendar:p.calendar,price:priceOptions[p.price],
    monday:p.monday,workers:String(p.workers),memory:p.memory+' MiB',
    prepare:p.prepare==='service'?'Calculation service':'Human preparer',
    degraded:p.degraded?'Yes':'No',review:reviewOptions[p.review],response:p.response
  }
}
const labels:Record<keyof Plan,string>={
  cutoff:'Cutoff',fixing:'Fixings',calendar:'Calendar',price:'Mapping',monday:'Monday coverage',
  workers:'Workers',memory:'Memory',prepare:'Prepared by',degraded:'Worker lost',
  review:'Handover',response:'Decision record'
}

export function Experiment({s,send}:Props){
  const fork=s.fork
  if(!fork)return null
  const source=runById(s,fork.from)
  if(!source||!same(source.plan,fork.inputs))return <p className="warning">Checkpoint A changed. Open a verified run from Runs to start a new scenario.</p>
  const a=evaluate(source.plan),b=evaluate(s.plan)
  const diff=a.amount===null||b.amount===null?null:b.amount-a.amount
  const before=inputs(source.plan),after=inputs(s.plan)
  const changes=(Object.keys(labels) as (keyof Plan)[]).filter(k=>before[k]!==after[k])
  return <section className="experiment" aria-label="Scenario comparison">
    <div className="row">
      <h2 id="fork-summary" tabIndex={-1}><GitFork/>{s.runId&&fork.name.trim()||'Scenario comparison'}</h2>
      <button className="text" onClick={()=>send({type:'restore',id:source.id})}>Reopen A</button>
    </div>
    {!s.runId&&<label>Hypothesis <small>(optional)</small>
      <input id="hypothesis" value={fork.name} maxLength={60} placeholder="What if we wait for the corrected fixing?"
        onChange={e=>send({type:'hypothesis',name:e.target.value})}/>
    </label>}
    <div className="outcomes" aria-live="polite" aria-atomic="true">
      <div><small>A · Run {source.id}</small><b>{money(a.amount)}</b>{a.due||'Unknown date'}</div>
      <div><small>B · {s.runId?'Run '+s.runId:'Preview'}</small><b>{money(b.amount)}</b>{b.due||'Unknown date'}</div>
      <div><small>Change · B − A</small><b>{diff===null?'Unknown':(diff>0?'+':'')+money(diff)}</b>
        {!a.due||!b.due?'Date unknown':a.due===b.due?'Same date':'Date changed'}</div>
    </div>
    {changes.length?<ul>{changes.map(k=><li key={k}><strong>{labels[k]}</strong> {before[k]} → {after[k]}</li>)}</ul>
      :<p>Inputs match. Change the cutoff, calendar or another input to see the difference.</p>}
    <p>{s.runId?'Both runs are saved locally.':'Use Run & save to keep B. Reopening A discards unsaved changes.'} Forks are simulations only.</p>
  </section>
}

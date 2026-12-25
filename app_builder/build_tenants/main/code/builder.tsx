import { ArrowRight, Boxes, ClipboardList, GitFork, History, ListChecks, Play, RotateCcw, StepForward } from 'lucide-react'
import { baseline, same, pinFor, unlinkedCheck, type Plan } from './contracts.ts'
import {Launcher} from './simulation/ui/Launcher.tsx'
import {Stacks} from './simulation/ui/Stacks.tsx'
import { allKeys, get } from './catalogue.ts'
import { Cutoff, Fields, Glyph, Source } from './library.tsx'
import { type Props, runById } from './state.ts'
import { Experiment } from './experiment.tsx'
import { Compositions } from './timeline.tsx'
import { confirmation } from './review.ts'
import { evaluate, firstDifference, money, noteFor, priceOptions, pricingInput, reviewOptions, initialTrace } from './trade.ts'

const calendar={A:'A · Monday closed',B:'B · Monday open'}
const fixing={A:'A · Full history',B:'B · Current only'}
const choices=<T extends string>(options:Record<T,string>)=>Object.entries<string>(options).map(([k,v])=><option key={k} value={k}>{v}</option>)
function Controls({s,send}:Props){
  const p=s.plan
  const select=<K extends keyof Plan>(key:K,title:string,items:Record<string,string>)=>
    <label>{title}<select value={String(p[key])} onChange={e=>send({type:'plan',patch:{[key]:e.target.value}})}>{choices(items)}</select></label>
  const r=evaluate(p)
  return <section className="card controls">
    <h2>Scenario inputs</h2><Cutoff s={s} send={send}/>
    {select('fixing','Price fixings',fixing)}
    {select('price','Price → obligation',priceOptions)}
    {select('calendar','Settlement calendar',calendar)}
    <label className="checkbox"><input type="checkbox" checked={p.monday==='unknown'} onChange={e=>send({type:'plan',patch:{monday:e.target.checked?'unknown':'covered'}})}/>Remove Monday coverage</label>
    <h3>Preparation</h3>
    {select('prepare','Prepared by',{service:'Calculation service',human:'Human preparer'})}
    {p.prepare==='service'?<>
      <div className="two">
        <label>Workers<select value={p.workers} onChange={e=>send({type:'plan',patch:{workers:+e.target.value}})}>{[1,2,3,4].map(k=><option key={k}>{k}</option>)}</select></label>
        <label>Memory (MiB)<select value={p.memory} onChange={e=>send({type:'plan',patch:{memory:+e.target.value}})}>{[8,10,12,16].map(k=><option key={k}>{k}</option>)}</select></label>
      </div>
      <label className="checkbox"><input type="checkbox" checked={p.degraded} onChange={e=>send({type:'plan',patch:{degraded:e.target.checked}})}/>Lose one worker before start</label>
      <div className="estimate"><b>1,000 cases · 1,000 ms limit</b><p>{r.time?r.time.toLocaleString('en-US')+' ms · '+r.memory+' MiB estimated':'No worker available'}</p>
        {r.reason&&<strong className="warning">{r.reason}</strong>}</div>
    </>:<p>One preparer checks the source documents and sends G7 for independent review. Manual time is unknown.</p>}
    <h3>Approval and recovery</h3>
    {select('review','Handover scenario',reviewOptions)}
    <p>The reviewer must be independent. The example deadline is 16:30 UTC.</p>
    <button className="btn fill" id="reset" onClick={()=>send({type:'reset'})}><RotateCcw/>{s.fork?"Reset B to A":"Reset scenario"}</button>
  </section>
}

export function Builder({s,send}:Props) {
  const p=s.plan, r=evaluate(p)
  const saved=runById(s,s.runId)
  const trace=saved?.steps??r.steps
  const reached=s.cursor>=trace.length
  const viaOutcome=s.projection==='Outcome'
  const groups=viaOutcome?[
    ['Amount',['delivery','fixing','amount']],['Due date',['delivery','calendar']],['Review',['compute','lock','review']]
  ] as const:[
    ['Sources',['delivery','fixing','calendar']],['Preparation',['amount','compute','lock']],['Independent review',['review']]
  ] as const
  return <>
    <div className="world-manager-row">
      <div className="crumb"><Boxes/>App Builder <ArrowRight/>Gas settlement</div>
      <a className="world-library-link" href="#apps">World drafts<ArrowRight/></a>
    </div>
    <Compositions s={s} send={send}/>
    <div className="heading-row">
      <div><h1 tabIndex={-1} id="heading">Gas settlement</h1><div className="meta">G7<i/>Buyer B<i/>{s.runId?'Run '+s.runId:'Working copy'}<i/>Simulation</div></div>
      <div className="actions">
        <Launcher className="btn" label="Compare stacks" disabled={!same(p,baseline)}
          render={close=><Stacks close={close}/>}/>
        <button className="btn" id="history" onClick={()=>send({type:'open',modal:'history',trigger:'history'})}><History/>Runs ({s.library.runs.length})</button>
        <button id="build" className="btn" disabled={!!s.fork} title={s.fork?"Forks are simulations only":undefined} onClick={()=>send({type:'open',modal:'build',trigger:'build'})}><ClipboardList/>Review build</button>
      </div>
    </div>
    {!same(p,baseline)&&<p>Stack comparison uses the original G7 scenario. Reset the scenario to compare it.</p>}
    <Experiment s={s} send={send}/>
    <div className="columns builder">
      <div className="stack">
        <section className="card process">
          <div className="row"><h2>Process view</h2><div className="switch">{(['Outcome','Responsibility'] as const).map(value=>
            <button key={value} aria-pressed={s.projection===value} onClick={()=>send({type:'projection',value})}>{value}</button>)}</div></div>
          <div className="summary">
            <div><span>Amount · USD</span><strong>{money(r.amount)}</strong></div>
            <div><span>Due date</span><strong>{r.due||'Unknown'}</strong></div>
            <div><span>Review</span><strong>{!reached?'Pending':r.last.key==='review'?r.last.value:'Blocked'}</strong></div>
          </div>
          <p className="attribution">Fixings {p.fixing} · {pricingInput(p)} · {p.cutoff} UTC<br/>
            {r.gap?'No eligible fixing':r.source+' · '+r.quotation} · Calendar {p.calendar}</p>
          {r.gap&&<p className="warning">{r.gap}</p>}
          {!r.due&&<p className="warning">Monday is unclassified. The payable is blocked.</p>}
          {groups.map(([group,keys],i)=><div key={group}><h3>{group}</h3>
            {keys.map(k=><Source key={k} k={k} s={s} send={send} id={'flow-'+i+'-'+k} label={get(k).title+' · '+noteFor(k,p,s.cursor)}/>)}</div>)}
          <p>Both branches share one read of G7. Changing the view keeps the same work and results.</p>
        </section>
        <section className="card trace">
          <div className="row"><h2 tabIndex={-1} id="trace"><ListChecks/>{s.runId?'Run '+s.runId:'Execution trace'}</h2>
            <button className="text" id="compare-runs" onClick={()=>send({type:'open',modal:'runs',trigger:'compare-runs'})}>Compare runs <ArrowRight/></button></div>
          {saved?.observes&&<p>Check of run {saved.observes}. {r.last.status==='ok'?
            'The record confirms the original decision.':'Access denied. The decision is still unknown.'}</p>}
          {saved&&unlinkedCheck(saved)&&<p className="warning">Older check without an original run ID. Its source cannot be verified.</p>}
          {!s.cursor&&<p>Step through the example or run and save the complete trace. All responses are simulated.</p>}
          <ol>{trace.slice(0,s.cursor).map((step,i)=><li key={i} className={'step '+step.status}>
            <span>{i+1}</span><div>
              <div className="row"><b>{step.title}</b><strong>{step.value}</strong></div>
              <p>{step.detail}</p><button className="text" id={'step-'+i} onClick={()=>send({type:'view',pin:pinFor(p,step.key),section:'Evidence',from:'step-'+i})}>
                <Glyph id={step.key} plain/>{get(step.key).title} · Rev {pinFor(p,step.key).rev}</button>
            </div>
          </li>)}</ol>
          {reached&&r.last.value==='Response lost'&&<>
            {!saved&&<p>Checking saves the interrupted run and its decision check together in this browser.</p>}
            <button className="btn primary" disabled={s.storage!=='ok'} onClick={()=>send({type:'recover'})}>Check decision record</button>
          </>}
          <div className="actions">
            <button className="btn" disabled={reached} onClick={()=>send({type:'step'})}><StepForward/>Step</button>
            <button className="btn primary" disabled={!!s.runId||s.storage!=='ok'} onClick={()=>send({type:'run'})}><Play/>{s.runId?'Run saved':'Run & save'}</button>
            {saved&&saved.plan.response==='pending'&&<button className="btn" id="fork" disabled={s.storage!=='ok'||!!s.pending} onClick={()=>send({type:'fork'})}><GitFork/>Fork scenario</button>}
          </div>
        </section>
      </div>
      <Controls s={s} send={send}/>
    </div>
  </>
}

export function HistoryView({s,send}:Props){
  return <>
    <p>These snapshots are saved in this browser. Opening one restores its original inputs and observations.</p>
    {!s.library.runs.length&&<p>No saved runs. Use Run &amp; save to record your first trace.</p>}
    {s.library.runs.map(r=><button className="history source" key={r.id} onClick={()=>send({type:'restore',id:r.id})}>
      <span><b>Run {r.id} · {r.plan.cutoff} UTC · {money(evaluate(r.plan).amount)}</b><small>{r.fork&&<>B from run {r.fork.from} · {r.fork.name.trim()&&r.fork.name+' · '}</>}{r.observes?'Check of run '+r.observes+' · ':unlinkedCheck(r)?'Original run ID missing · ':''}{reviewOptions[r.plan.review]} · {r.steps.at(-1)?.value}</small></span><ArrowRight/>
    </button>)}
  </>
}

export function CompareRuns({s,send}:Props){
  const ref=runById(s,s.compareRun)
  const a=ref?.steps||initialTrace,b=evaluate(s.plan).steps.slice(0,s.cursor)
  const end=Math.max(a.length,b.length)
  const first=a.length>=b.length?firstDifference(a,b):firstDifference(b,a)
  return <>
    <label>Compare with<select value={ref?.id||''} onChange={e=>send({type:'compareRun',id:+e.target.value||undefined})}>
      <option value="">Original example · 16:00 UTC</option>
      {s.library.runs.map(r=><option key={r.id} value={r.id}>Run {r.id} · {r.plan.cutoff} UTC · {r.steps.at(-1)?.value}</option>)}
    </select></label>
    {!s.cursor?<p>Step through the working copy or run it to compare observations.</p>:<p>{first===-1?'No difference in the ordered observations.':'First difference at step '+(first+1)+' · '+(a[first]||b[first]).title+'.'} The working column shows steps already reached.</p>}
    <div className="comp header"><b>{ref?'Run '+ref.id:'Original example'}</b><b>Working copy</b></div>
    {Array.from({length:end},(_,i)=><div className={'comp '+(i===first?'first':'')} key={i}>
      {[a[i],b[i]].map((v,n)=><div key={n}>{v?<><small>{v.title}</small><b>{v.value}</b><span>{v.detail}</span></>:'Not reached'}</div>)}
    </div>)}
  </>
}
function BuildDetails({s}:Props){
  const p=s.plan,r=evaluate(p)
  return <Fields pairs={[
      ['Case', 'G7 · Buyer B · '+p.cutoff+' UTC · '+(s.runId?'Run '+s.runId:'Unsaved plan. Run and review the current inputs.')],
      ['Outcome',money(r.amount)+' · '+(r.due||'Unknown date')+' · '+(s.runId?r.last.value:'No saved result')],
      ['Pins',allKeys.map(k=>get(k).title+' '+pinFor(p,k).rev).join(' · ')],
      ['Mapping',priceOptions[p.price]+' · same G7 buyer and delivery · '+(p.monday==='covered'?'calendar coverage supplied':'unknown Monday')],
      ['Preparation',p.prepare==='human'?'Manual evidence check. Timing unknown.':r.workers+' active workers · '+p.memory+' MiB limit · '+(r.reason||'measure the service at 1,000 cases')],
      ['Human procedure','Check source, price and date. '+reviewOptions[p.review]+'. Escalate when authority is unclear.'],
      ['Controls','Independent review by 16:30. Restrict the queue and retain the revision and decision.'],
      ['Recovery','Release lock before waiting. Reconcile a missing response with the authorised record.'],
      ['Outstanding','Confirm mappings, target support, staffing, actual performance, permissions and acceptance checks.']
    ]}/>
}

export function BuildReview({s,send}:Props){
  const h=s.handoff
  if(!h)return <>
    <p className="warning">No STDO Builder target or owner grant is connected. This preview cannot commission work.</p>
    <BuildDetails s={s} send={send}/>
    <button className="btn primary" disabled>Submit to STDO Builder</button>
  </>
  const r=h.receipt
  const sending=h.request?.action==='submit'
  const confirmed=r?.state==='submitted'
  const ready=r?.state==='ready'
  const canSend=!!confirmation(s)
  const status=h.request?({inspect:'Checking the test target…',prepare:'Preparing the ticket for review…',submit:'Creating the test ticket and checking the result…'})[h.request.action]:r?.message
  return <>
    <div className="row sandbox-heading">
      <h3>STDO Builder</h3><span className="pill">Local test target</span>
    </div>
    <p role="status" className={r?.state==='unknown'||r?.state==='blocked'?'warning':''}>{status}</p>
    {r?.target&&<p className="target-path"><b>Target</b> · {r.target}</p>}
    {r?.state==='available'&&!h.request&&<p className="warning">Only the saved original G7 example qualifies. Reset the scenario and choose Run &amp; save, or reopen a saved original run.</p>}
    {confirmed&&<div className="ticket-result">
      <h3>Test ticket · {r.ticket}</h3>
      <p>STDO Builder returned the ticket for G7 run {r.runId}. No build was started.</p>
      {r.runId!==s.runId&&<p>This ticket belongs to an earlier selection. The target accepts one ticket.</p>}
    </div>}
    {(ready||confirmed)&&<>
      <h3>{confirmed?'Submitted text':'Proposed ticket'} · G7 run {r.runId}</h3>
      <p className="ticket-text">{r.body}</p>
    </>}
    {ready&&<p>{canSend||sending?'This creates one local ticket. It cannot start work, approve a decision or issue a payment.':'The reviewed selection is stale. Reopen the saved run and review it again.'}</p>}
    {!confirmed&&<details className="build-details"><summary>Current plan and outstanding checks</summary><BuildDetails s={s} send={send}/></details>}
    <div className="dialog-actions">
      <button className="btn" disabled={sending} onClick={()=>send({type:'close'})}>{confirmed?'Close review':'Cancel'}</button>
      {r?.state==='unknown'||r?.state==='blocked'?
        <button className="btn primary" disabled={!!h.request} onClick={()=>send({type:'inspectTicket'})}>Check ticket status</button>:
        !confirmed&&<button className="btn primary" disabled={!canSend} onClick={()=>send({type:'confirmTicket'})}>{sending?'Creating ticket…':'Create test ticket'}</button>}
    </div>
  </>
}

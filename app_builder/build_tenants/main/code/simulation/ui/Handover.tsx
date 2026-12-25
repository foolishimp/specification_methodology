import {useTrial} from './useTrial.ts'
import {useState} from 'react'
import {example,normal,type Plan} from '../handover/model.ts'
import {compare,openRun,save,start,update,view,type Action} from '../handover/player.ts'
import {Shell,Toolbar,Transport,usePlayback,type PageProps} from './Controls.tsx'
import {HandoverBoard,layers,stations,type Layer,type Progress,type Station} from './HandoverBoard.tsx'
import type {Camera} from './Board.tsx'

const headings:Record<Progress['status'],string>={
  ready:'Ready to calculate',running:'Calculation running',prepared:'Ready to hand over',deadline:'Compute deadline missed',
  queued:'Case queued',waiting:'Reviewer away',timeout:'Wait limit reached',decision:'Reviewer needed',
  cycle:'Circular wait',sending:'Decision recorded',interrupted:'Reply lost',escalate:'Escalation needed',
  recovered:'Decision recovered',completed:'Reply delivered'
}
const result=(v:Pick<Progress,'outcome'>)=>v.outcome==='approve'?'Approval confirmed':v.outcome==='refuse'?'Refusal confirmed':'Outcome unknown'
function guide(v:Progress){
  switch(v.status){
    case 'ready':return 'Run the batch. The first task in the ready queue gets the execution lane.'
    case 'running':return 'Calculation holds G7. The batch has a machine budget of one second.'
    case 'prepared':return 'The batch fits. Step to see who holds the lock when review begins.'
    case 'deadline':return 'The batch missed its budget by '+(v.ms!-example.budgetMs)+' ms. Review cannot start. Compare four workers.'
    case 'queued':return 'Review is ready. The case is free to inspect.'
    case 'cycle':return 'Neither task can release the other. Release the case before waiting for a reply.'
    case 'waiting':return 'Waiting for availability · '+v.elapsed+' of '+example.waitLimit+' intervals. No answer has been given.'
    case 'timeout':return 'The wait budget ran out. There is no cycle or decision. Check reviewer availability.'
    case 'decision':return 'Act as the independent reviewer. Inspect the case and choose a simulated response.'
    case 'sending':return 'One decision is on record. The calculation is still waiting for its reply.'
    case 'interrupted':return 'The calculation cannot confirm the outcome. Check the existing record once. Do not repeat the decision.'
    case 'escalate':return v.events.at(-1)!.text
    case 'recovered':case 'completed':return result(v)+' for G7 · A. No payment is issued.'
  }
}
function inspect(v:Progress,place:Station,layer:Layer){
  if(layer==='Cost')return 'No staffing or machine rates are supplied. The amount on G7 is the proposed payable.'
  return {
    Pool:v.plan.workers+' workers · 1,000 cases. One batch costs 100 ms plus 3 ms per case on the busiest worker.',
    Lock:'Only one task may hold G7. '+(v.holder?v.holder+' holds it.':'It is free.')+' Review needs it before answering.',
    Review:'The reviewer must be independent of the preparer. The three waiting intervals are illustrative. Machine time cannot predict a human response.',
    Reply:'A lost reply can be resolved only by a readable decision for G7, revision A and the independent reviewer. A different record requires escalation.'
  }[place]
}

function Changes({send}:{send:(action:Action)=>void}){
  const [p,set]=useState(normal)
  return <details className="sy-changes" onToggle={e=>{if(e.currentTarget.open)send({type:'pause'})}}>
    <summary>Change handover</summary>
    <div className="sy-trial">
      <label className="sy-term">Workers
        <select value={p.workers} onChange={e=>set({...p,workers:e.target.value==='3'?3:4})}>
          <option value="4">Four workers</option><option value="3">Three workers</option>
        </select>
      </label>
      <label><input type="checkbox" checked={p.retain} onChange={()=>set({...p,retain:!p.retain})}/>Keep lock until reply</label>
      <label><input type="checkbox" checked={p.available} onChange={()=>set({...p,available:!p.available})}/>Reviewer available</label>
      <label><input type="checkbox" checked={p.lost} onChange={()=>set({...p,lost:!p.lost})}/>Lose the reply</label>
      {p.lost&&<label className="sy-term">Decision record
        <select value={p.record} onChange={e=>set({...p,record:e.target.value as Plan['record']})}>
          <option value="matching">Exact case</option>
          <option value="wrong">Other revision</option>
          <option value="restricted">Access denied</option>
        </select>
      </label>}
      <p>Keep the original. Replay from the last unaffected event. Decide again in the branch.</p>
      <button onClick={()=>send({type:'fork',plan:p})}>Fork with changes</button>
    </div>
  </details>
}
function Comparison({state}:{state:ReturnType<typeof start>}){
  const comparison=compare(state)
  if(!comparison)return null
  const {original,branch,first,at}=comparison
  return <section className="sy-compare" aria-label="Compare handovers">
    <strong>{first===null?'Same events through tick '+Math.min(original.events.length,branch.events.length):'First difference at tick '+first}</strong>
    <small> · Fork at tick {at}</small>
    <div>{[original,branch].map((v,i)=><div key={i}>
      <b>{i?'Branch':'Original'} · {headings[v.status]}</b>
      <p>{first!==null?v.events[first-1].text:v.events.at(-1)?.text??'Ready'}</p>
      <small>{result(v)} · {v.events.length} events</small>
    </div>)}</div>
  </section>
}

export function Handover({active=true,initialCamera='isometric',...page}:PageProps){
  const {s,motion,send,replace}=useTrial(start,update,m=>m.type==='act'&&m.choice!=='step')
  const [camera,setCamera]=useState<Camera>(initialCamera)
  const [zoom,magnify]=useState(false)
  const [place,pick]=useState<Station>('Pool'),[layer,show]=useState<Layer>('Flow')
  const [queue,enqueue]=useState<Station[]>([])
  usePlayback(active&&s.playing,s.generation,send)
  if(!active)return null
  const v=view(s),branch=s.track==='branch'
  const select=(station:Station,shift:boolean)=>{
    if(shift)enqueue(order=>order.includes(station)?order:[...order,station])
    else pick(station)
  }
  return <Shell {...page} scenario="handover" pause={()=>send({type:'pause'})} serialize={()=>save(s)}
    restore={json=>{
      const next=openRun(json)
      replace(next);pick('Pool');enqueue([]);magnify(false)
    }}>
    <div className="sy-title">
      <div><div className="sy-eyebrow">G7 <i>/</i> Case A · Simulated handover</div>
        <h1>Can review finish?</h1>
        <p>Find what holds the case. Change the handover and compare the two runs.</p>
      </div>
      <div className="sy-switch">
        <button aria-pressed={!branch} onClick={()=>send({type:'track',name:'original'})}>Original</button>
        {s.branch&&<button aria-pressed={branch} onClick={()=>send({type:'track',name:'branch'})}>Branch</button>}
      </div>
    </div>
    <div className="sy-layout">
      <section className="sy-scene" data-playing={s.playing} aria-label="Simulation canvas">
        <Toolbar camera={camera} setCamera={setCamera} zoom={zoom} magnify={magnify}>
          {layers.map(l=><button key={l} aria-pressed={layer===l} onClick={()=>show(l)}>{l}</button>)}
        </Toolbar>
        <HandoverBoard motion={motion} camera={camera} zoom={zoom} place={place} pick={select} progress={v} layer={layer}/>
        <Transport tick={s.cursor} end={v.end} canStep={v.canStep} playing={s.playing} send={send} label={'Tick '+s.cursor}/>
      </section>
      <aside className="sy-rail">
        <div className="sy-readout">
          <div className="sy-eyebrow">{branch?'Branch':'Original'} <i>/</i> Tick {s.cursor}</div>
          <div aria-live="polite">
            <h2>{headings[v.status]}</h2>
            <p>{v.replay?'Replay the recorded events to continue.':guide(v)}</p>
            {v.report.edges.map(e=><p className="sy-edge" key={e.from}>{e.from} waits for {e.kind==='reply'?'the reply from '+e.to:e.key+' held by '+e.to}.</p>)}
          </div>
          <div className="sy-verdict">
            <strong>USD {(example.amount/100).toLocaleString('en-US',{minimumFractionDigits:2})}</strong>
            <p>Cutoff {example.cutoff} UTC · Due {example.due}</p>
            <p>{v.ms?v.ms+' ms · '+v.memory+' MiB':v.plan.workers+' workers'} · {v.holder?v.holder+' holds G7':'G7 free'}</p>
          </div>
          <div className="sy-options">
            {!v.replay&&v.choices.includes('approve')&&<>
              <button className="sy-primary" onClick={()=>send({type:'act',choice:'approve'})}>Approve in simulation</button>
              <button onClick={()=>send({type:'act',choice:'refuse'})}>Refuse in simulation</button>
            </>}
            {!v.replay&&v.choices.includes('reconcile')&&
              <button className="sy-primary" onClick={()=>send({type:'act',choice:'reconcile'})}>Check decision record</button>}
            {s.branch&&<button onClick={()=>send({type:'discard'})}>Discard branch</button>}
          </div>
          {!s.branch&&<Changes send={send}/>}
        </div>
        <div className="sy-inspect">
          <div className="sy-eyebrow">Inspect station</div>
          <div className="sy-places">{stations.map(p=><button key={p} aria-pressed={p===place}
            onClick={e=>select(p,e.shiftKey)}>{p}</button>)}</div>
          {queue.length>0&&<div className="sy-inspections">
            <p role="status">{queue.join(' → ')}</p>
            <button onClick={()=>{pick(queue[0]);enqueue(queue.slice(1))}}>Next inspection</button>
            <button onClick={()=>enqueue([])}>Cancel inspections</button>
          </div>}
          <p>{inspect(v,place,layer)}</p>
          <details onToggle={e=>{if(e.currentTarget.open)send({type:'pause'})}}>
            <summary>Scheduler and evidence</summary>
            <p>One lane. Finish the running task first, then select the first ready task. Each tick records one event.</p>
            {v.tasks.map(task=><p key={task.id}>{task.id} · {v.report.ready.includes(task.id)?'ready':task.state}</p>)}
            <p>G7 · A · {example.fixing} at 15:55 UTC. Calendar A. Resource estimates come from the synthetic G7 case.</p>
          </details>
        </div>
      </aside>
    </div>
    <Comparison state={s}/>
    <section className="sy-history" aria-label="Ordered events">
      <h2>Handover history</h2>
      <ol>{v.events.map(e=><li key={e.tick}><button onClick={()=>send({type:'seek',at:e.tick})}>
        <b>{e.tick}</b><span>{e.actor}</span><strong>{e.text}</strong><small>After {e.cause}</small>
      </button></li>)}</ol>
      {!s.cursor&&<p className="sy-empty">Run the batch or step through the handover.</p>}
    </section>
  </Shell>
}

import {useTrial} from './useTrial.ts'
import {useState} from 'react'
import {Check,GitBranch} from 'lucide-react'
import {openRun,project,save,start,update,type Term} from '../delivery/run.ts'
import {Shell,Toolbar,Transport,usePlayback,type PageProps} from './Controls.tsx'
import {Terminal,layers,stations,type Layer,type Station,type Visible} from './Terminal.tsx'
import {Prediction} from './Prediction.tsx'
import type {VisibilityRule} from '../visibility.ts'
import type {Camera} from './Board.tsx'

const terms={transfer:'Transfer',recording:'Recording',acceptance:'Acceptance',unknown:'No term'}
function verdict(delta:number|null){
  if(delta===null)return 'Unresolved'
  if(delta===0)return 'At cutoff'
  return Math.abs(delta)+' min '+(delta<0?'early':'late')
}
function note(v:Visible,station:Station,layer:Layer){
  if(layer==='Cost')return 'Cost is unknown. This case supplies no prices for the timing decision.'
  if(layer==='Authority')return {
    Jetty:'The operator observes physical transfer.',Entry:'The service records the handover.',
    Review:'An available, authorised reviewer must decide.',Deal:'The selected term determines which event counts.'
  }[station]
  const {transfer,recording,acceptance}=v.facts
  switch(station){
    case 'Jetty':return transfer?'Transfer finished at '+transfer+'.':'There is no visible proof of transfer yet.'
    case 'Entry':return recording?'The service recorded the transfer at '+recording+'.':'The entry is not visible at this time.'
    case 'Review':return acceptance?'Accepted at '+acceptance+'.':recording?'The service entry permits review. Acceptance is still open.':'Review needs an entry.'
    case 'Deal':return 'The selected event must occur by '+v.cutoff+' inclusive on one local clock.'
  }
}

function Comparison({view:v}:{view:Visible}){
  if(!v.comparison)return null
  const {original,branch,first}=v.comparison
  return <section className="sy-compare" aria-label="Compare runs">
    <strong>{first?'First difference at '+first:'Same evidence so far'}</strong>
    <div>{[original,branch].map(({facts,delta},i)=><div key={i}>
      <b>{i?'Branch':'Original'} · {v.now}</b>
      <p>{verdict(delta)}</p>
      <small>Entry {facts.recording??'unknown'} · Acceptance {facts.acceptance??'unknown'}</small>
    </div>)}</div>
  </section>
}

export function Shipment({initialCamera='isometric',active=true,...page}:PageProps){
  const {s,motion,send,replace}=useTrial(start,update,m=>m.type==='accept')
  const [camera,setCamera]=useState<Camera>(initialCamera)
  const [layer,show]=useState<Layer>('Flow'),[place,pick]=useState<Station>('Jetty')
  const [rule,predict]=useState<VisibilityRule|null>(null)
  const [zoom,magnify]=useState(false)
  const [inspections,enqueue]=useState<Station[]>([])
  usePlayback(s.playing&&active,s.generation,send)
  if(!active)return null
  const v=project(s),branch=s.track==='branch',reviewer=s.role==='Reviewer'
  const middle=v.now===v.cutoff
  const verdictText=s.term==='unknown'?'No term selected':verdict(v.delta)
  const guide=s.term==='unknown'?'Choose the event named in the contract before judging the delivery.':
    v.delta!==null?terms[s.term]+' counts under this term. Compare it with the other events on the same record.':
    reviewer&&!v.facts.recording?'You have no service entry yet. Check what the operator knows.':
    s.term==='acceptance'?'A record alone cannot establish acceptance.':
      'The selected event is not established by the evidence you can see.'
  function inspect(p:Station,queue:boolean){
    if(queue)enqueue(list=>list.includes(p)?list:[...list,p])
    else pick(p)
  }
  return <Shell {...page} scenario="shipment" pause={()=>send({type:'pause'})} serialize={()=>save(s)} restore={json=>{
    replace(openRun(json));pick('Jetty');magnify(false);enqueue([]);predict(null)
  }}>
    <div className="sy-title">
      <div><div className="sy-eyebrow">Oil delivery <i>/</i> Shipment 42</div>
        <h1>Was delivery on time?</h1>
        <p>See what each role knew at the {v.cutoff} cutoff. Decide which event counts.</p>
      </div>
      <div className="sy-switch">
        <button aria-pressed={!branch} onClick={()=>send({type:'track',name:'original'})}>Original</button>
        {s.branch?<button aria-pressed={branch} onClick={()=>send({type:'track',name:'branch'})}><GitBranch/>Branch</button>:
          <button onClick={()=>send({type:'fork'})}><GitBranch/>Try earlier entry</button>}
      </div>
    </div>
    <div className="sy-layout">
      <section className="sy-scene" data-playing={s.playing} aria-label="Simulation canvas">
        <Toolbar camera={camera} setCamera={setCamera} zoom={zoom} magnify={magnify}>
          {layers.map(o=><button key={o} aria-pressed={layer===o} onClick={()=>show(o)}>{o}</button>)}
        </Toolbar>
        <Terminal motion={motion} view={v} camera={camera} zoom={zoom} place={place} layer={layer} pick={inspect}/>
        <Transport tick={s.cursor} end={v.last} playing={s.playing} canStep={s.cursor<v.last} send={send} label={v.now}/>
      </section>
      <aside className="sy-rail">
        <div className="sy-readout">
          <div className="sy-eyebrow">{branch?'Branch':'Original'} <i>/</i> {v.now}</div>
          <h2>{middle?'At the cutoff':s.cursor===v.last?'End of record':v.now<v.cutoff?'Before the cutoff':'After the cutoff'}</h2>
          <div className="sy-roles" role="group" aria-label="View as">
            {(['Reviewer','Operator'] as const).map(name=><button key={name} aria-pressed={s.role===name}
              onClick={()=>send({type:'role',name})}>{name}</button>)}
          </div>
          <label className="sy-term">Deal term
            <select aria-label="Deal term" value={s.term} onChange={e=>send({type:'term',term:e.target.value as Term})}>
              {Object.entries(terms).map(([key,name])=><option key={key} value={key}>{name}</option>)}
            </select>
          </label>
          <div className="sy-verdict" aria-live="polite" aria-atomic="true">
            <strong data-state={v.delta===null?'open':v.delta>0?'late':'met'}>{verdictText}</strong>
            <p>{guide}</p>
          </div>
          {branch&&<div className="sy-decision">
            <p>{v.facts.acceptance?'Fresh simulated answer at '+v.facts.acceptance+'.':
              !v.facts.recording?'The earlier entry is not visible yet.':!reviewer?'Switch to Reviewer to try a decision.':
                'The branch needs a new answer. Set the two assumptions for this moment.'}</p>
            {v.mayCheck&&<>
              <label><input type="checkbox" checked={v.available} onChange={()=>send({type:'available'})}/>Reviewer available</label>
              <label><input type="checkbox" checked={v.authorised} onChange={()=>send({type:'authorised'})}/>Reviewer authorised</label>
              <button className="sy-primary" disabled={!v.canAccept} onClick={()=>send({type:'accept'})}><Check/>Accept in simulation</button>
            </>}
          </div>}
          {s.branch&&<div className="sy-options"><button onClick={()=>send({type:'discard'})}>Discard branch</button></div>}
        </div>
        <div className="sy-inspect">
          <div className="sy-eyebrow">Inspect station</div>
          <div className="sy-places">{stations.map(p=><button key={p} aria-pressed={place===p}
            onClick={e=>inspect(p,e.shiftKey)}>{p}</button>)}</div>
          {inspections.length>0&&<div className="sy-inspections">
            <p role="status">{inspections.join(' → ')}</p>
            <button onClick={()=>{pick(inspections[0]);enqueue(inspections.slice(1))}}>Next inspection</button>
            <button onClick={()=>enqueue([])}>Cancel inspections</button>
          </div>}
          <p>{note(v,place,layer)}</p>
          <Prediction view={{events:v.events,now:v.now}} role={s.role} branch={branch}
            rule={rule} choose={next=>{send({type:'pause'});predict(next)}}/>
          <details onToggle={e=>{if(e.currentTarget.open)send({type:'pause'})}}>
            <summary>Rules and evidence</summary>
            <p>One synthetic shipment, one local day. Original times come from the Shipment 42 example. Changing the recording time leaves the prior review decision behind.</p>
            <p>Transfer is visible immediately to the operator. The reviewer learns of it from the service entry. The file contains the entire fictional example.</p>
          </details>
        </div>
      </aside>
    </div>
    <Comparison view={v}/>
    <section className="sy-history" aria-label="Ordered events">
      <h2>Evidence visible to the {s.role.toLowerCase()} · {v.now}</h2>
      {!v.events.length&&<p className="sy-empty">No delivery evidence available yet.</p>}
      <ol>{v.events.map(e=><li key={e.kind}><div className="sy-fact">
        <b>{e.time}</b><span>{terms[e.kind]}</span><strong>{e.source}</strong><small>Known at {e.known}</small>
      </div></li>)}</ol>
    </section>
  </Shell>
}

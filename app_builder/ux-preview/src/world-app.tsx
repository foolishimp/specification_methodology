import {useState} from 'react'
import {ArrowUpRight,Boxes,ChevronRight,Play} from 'lucide-react'
import {same} from './contracts.ts'
import {load,replay,type Draft} from './world-storage.ts'
import type {WorldTrace,WorldStep} from './world.ts'

export function result(step:WorldStep|undefined){
  if(!step)return 'Unavailable'
  return step.status==='ok'?step.value:[step.status,step.value].filter(Boolean).join(' · ')
}
export const countLabel=(count:number,noun:string)=>count+' '+noun+(count===1?'':'s')

function Results({draft,trace}:{draft:Draft,trace:WorldTrace}){
  return <div className="world-app-results">
    {draft.outputs.map(id=>{
      const step=trace.steps.find(x=>x.id===id)
      return <div key={id}><small>{step?.name||id} · Simulation</small>
        <strong>{result(step)}</strong>
        {step&&<span>{step.detail.split(/ (Observed|Assumed) · /)[0]}</span>}
      </div>
    })}
  </div>
}

function WorldApp({draft,later}:{draft:Draft,later:boolean}){
  const [last,setLast]=useState<WorldTrace>()
  const {source,trace}=draft
  const node=(id:string)=>source.world.nodes.find(n=>n.id===id)
  return <article className="world-app" tabIndex={-1} id={'world-app-'+draft.id}>
    <div className="world-app-head">
      <div><h3>{draft.name}</h3><small>{source.world.name} · Pinned R{source.number}{later?' · Newer revision available':''}</small></div>
      <button className="btn primary world-app-run" onClick={()=>setLast(replay(draft))}><Play/>Rerun</button>
    </div>
    <Results draft={draft} trace={trace}/>
    {!trace.ok&&<p>Unresolved simulation · {trace.issues[0]}</p>}
    <div role="status">{last&&(same(last,trace)?<>Rerun matches the saved simulation · {countLabel(trace.steps.length,'step')}</>:
      <>The explanation changed. The saved result is unchanged.<Results draft={draft} trace={last}/></>)}</div>
    <details>
      <summary>Inputs and operations · {trace.steps.length}</summary>
      <p>{source.world.purpose}</p>
      <ol>{(last??trace).steps.map(step=><li key={step.id}>
        <b>{step.name||step.id} · {result(step)}</b>
        <small>{step.kind}{step.at&&' · '+step.at}{step.inputs.length>0&&' · Uses '+step.inputs.map(id=>node(id)?.name||id||'unbound input').join(', ')}</small>
        <span>{step.detail}</span>
      </li>)}</ol>
    </details>
    <a href={'#world/'+source.id} className="world-app-source">Open source R{source.number}<ArrowUpRight/></a>
  </article>
}

export function WorldApps(){
  const [library]=useState(load)
  if(!library.apps.length&&!library.error)return null
  return <section className="world-apps" aria-label="World drafts">
    <h2><Boxes/>World drafts <small>Local only</small></h2>
    <p>These simulations stay in this browser. Build review applies only to the separate G7 workspace.</p>
    {library.error&&<p role="alert">{library.error}</p>}
    {library.apps.map(draft=><WorldApp key={draft.id} draft={draft}
      later={library.revisions.some(r=>r.world.id===draft.source.world.id&&r.number>draft.source.number)}/>)}
    <a href="#world">World Builder<ChevronRight/></a>
  </section>
}

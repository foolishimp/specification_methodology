import {ArrowUpRight} from 'lucide-react'
import type {Dispatch} from '../host.ts'
import {tone} from '../Map.tsx'
import {key,pin} from '../model.ts'
import {starters,type Starter} from './catalogue.ts'

// One stop per recorded visit. A model keeps its lane and canvas colour on return.
function Route({data}:{data:NonNullable<Starter['data']>}){
  const {project,models}=data
  const views=[...project.trail,project.view]
  const members=new Map(models.map((model,i)=>[key(pin(model)),{model,i}]))
  const owners=new Set<string>()
  const points=views.map(({active},step)=>{
    const entry=active&&members.get(key(active))
    if(entry)owners.add(entry.model.owner)
    const x=views.length===1?150:12+276*step/(views.length-1)
    const y=entry&&models.length>1?12+30*entry.i/(models.length-1):27
    return {x,y,colour:active?tone(active):''}
  })
  const radius=Math.min(5,90/points.length)
  return <>
    <span className="pv-starter-route" aria-hidden="true">
      <svg viewBox="0 0 300 54" aria-hidden="true">
        {points.map(({x,y},i)=>{
          if(!i)return null
          const before=points[i-1],mid=(x+before.x)/2
          return <path key={i} d={`M${before.x} ${before.y} C${mid} ${before.y} ${mid} ${y} ${x} ${y}`}/>
        })}
        {points.map(({x,y,colour},i)=>
          <circle key={i} cx={x} cy={y} r={radius} className={colour}/>)}
      </svg>
    </span>
    <span className="pv-starter-size">
      {models.length} {models.length===1?'model':'models'} · {views.length} {views.length===1?'step':'steps'}
    </span>
    <span className="pv-starter-owners">{[...owners].join(' · ')}</span>
  </>
}

export function Starters({send,disabled}:{send:Dispatch,disabled:boolean}){
  if(!starters.length)return null
  return <section className="pv-starters" aria-labelledby="pv-start-heading">
    <div><h2 id="pv-start-heading">Start with an example</h2><p>Each opens a fresh copy. Save to keep it.</p></div>
    <div className="pv-starter-grid">
      {starters.map(({key,title,question,provenance,data})=>
        <button key={key} className="pv-starter" disabled={disabled} aria-label={'Start '+title}
          aria-describedby={'pv-question-'+key} onClick={()=>send({type:'start',starter:key})}>
          <span id={'pv-question-'+key}>
            {provenance&&<span className="pv-starter-source">{provenance}</span>}
            <strong>{title}<ArrowUpRight aria-hidden="true"/></strong>
            <small>{question}</small>
            {data&&<Route data={data}/>}
          </span>
        </button>)}
    </div>
  </section>
}

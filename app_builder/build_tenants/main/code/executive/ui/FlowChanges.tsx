// Compare the two verified briefs. Titles may repeat and a step can move and change hands.
import type {Brief} from '../review.ts'
import {key} from '../../projects/model.ts'

type Step=Brief['steps'][number]
type Roles=Record<Step['kind'],string>

function differences(before:Step|undefined,after:Step|undefined,i:number,j:number){
  if(!before)return ['Added step']
  if(!after)return ['Removed step']
  const labels:string[]=[]
  if(i!==j)labels.push('Moved '+(i+1)+' → '+(j+1))
  if(before.title!==after.title)labels.push('Renamed')
  if(before.owner!==after.owner)labels.push('Reassigned')
  if(before.kind!==after.kind)labels.push('Role changed')
  if(before.action!==after.action)labels.push('Action changed')
  if(before.sources.length!==after.sources.length||before.sources.some((ref,k)=>key(ref)!==key(after.sources[k])))
    labels.push('Sources changed')
  return labels
}

function Side({step,other,prior,position,roles}:{
  step:Step,other?:Step,prior:boolean,position:number,roles:Roles
}){
  const pins=new Set(other?.sources.map(key))
  return <div>
    <strong>{prior?'Previous wording':'Proposed wording'}</strong>
    <p>Step {position+1} · {roles[step.kind]} · {step.owner}</p>
    {prior&&other&&step.title!==other.title&&<p>{step.title}</p>}
    <p>{step.action}</p>
    {step.sources.map(ref=><div className="mv-pin" key={key(ref)}>
      {!pins.has(key(ref))&&<b>{prior?'Source removed':'Source added'}</b>}
      <code>{ref.model} · Rev {ref.revision} · {ref.item}</code>
    </div>)}
  </div>
}

// Match occurrences so removing one of two equal entries remains visible.
function remaining(values:string[],matching:string[]){
  const counts=new Map<string,number>()
  for(const entry of matching)counts.set(entry,(counts.get(entry)??0)+1)
  return values.filter(entry=>{
    const count=counts.get(entry)
    if(!count)return true
    counts.set(entry,count-1)
    return false
  })
}

export function FlowChanges({previous,proposed,roles}:{previous:Brief,proposed:Brief,roles:Roles}){
  const ids=new Set([...proposed.steps,...previous.steps].map(s=>s.id))
  const steps=[...ids].flatMap(id=>{
    const i=previous.steps.findIndex(s=>s.id===id),j=proposed.steps.findIndex(s=>s.id===id)
    const before=previous.steps[i],after=proposed.steps[j]
    const tags=differences(before,after,i,j)
    return tags.length?[{id,i,j,before,after,tags}]:[]
  })
  const terms=(['checks','constraints'] as const).flatMap(field=>{
    const old=previous[field],next=proposed[field]
    const label=field==='checks'?'check':'constraint'
    return [...remaining(old,next).map(text=>({status:'Removed '+label,text})),
      ...remaining(next,old).map(text=>({status:'Added '+label,text}))]
  })
  return <>
    {!!steps.length&&<section aria-label="Flow changes" className="mv-delta">
      <h3>Flow changes · {previous.steps.length} → {proposed.steps.length} {proposed.steps.length===1?'step':'steps'}</h3>
      {steps.map(({id,i,j,before,after,tags})=><article className="mv-wording" key={id}>
        <div className="mv-delta-tags">
          <h4>{(after??before).title} <code>{id}</code></h4>
          {tags.map(tag=><span key={tag}>{tag}</span>)}
        </div>
        <div className="mv-grid">
          {before&&<Side step={before} other={after} prior position={i} roles={roles}/>}
          {after&&<Side step={after} other={before} prior={false} position={j} roles={roles}/>}
        </div>
      </article>)}
    </section>}
    {!!terms.length&&<section aria-label="Checks and constraints" className="mv-terms">
      <h3>Checks and constraints</h3>
      <p>These proposed changes still need review.</p>
      <ul>{terms.map(({status,text},i)=><li key={i}><b>{status}</b>{text}</li>)}</ul>
    </section>}
  </>
}

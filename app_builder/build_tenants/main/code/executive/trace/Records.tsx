import {ArrowDownLeft,ArrowUpRight,Bookmark,BookmarkCheck,BookOpen,CodeXml,FileText,
  ListPlus,Orbit,Route,UserRound,UsersRound} from 'lucide-react'
import {findItem,findModel,key,type Item,type Ref} from '../../projects/model.ts'
import type {Review} from '../review.ts'
import type {Choice,Trace} from './trace.ts'

export function identity(ref:Ref){
  return ref.model+' · Rev '+ref.revision+' · '+ref.item
}

export function describe(review:Review,ref:Ref|null){
  const {models,brief}=review
  if(!ref)return {Icon:Orbit,level:'Application',title:brief.title,summary:brief.outcome}
  const model=findModel(models,ref)
  const item=findItem(models,ref)
  const step=model===models[0]?brief.steps.findIndex(s=>s.id===ref.item):-1
  const Icon=step<0?FileText:({human:UserRound,program:CodeXml,mixed:UsersRound})[brief.steps[step].kind]
  const level=step>=0?'Step '+(step+1):model===models[0]?'Outcome':'Source'
  return {Icon,level,title:item?.title??ref.item,summary:item?.summary,item,model}
}

export function relation(c:Choice){
  if(c.kind==='step')return c.label
  return [c.direction==='in'?'Incoming':'Outgoing',c.label,c.kind,c.input].filter(Boolean).join(' · ')
}

export function Evidence({item}:{item:Item}){
  return <div className="trace-evidence">
    {item.evidence.map(({title,source,detail},i)=><article key={i}>
      <h4><BookOpen/>{title}</h4>
      <p>{detail}</p><small>{source}</small>
    </article>)}
    {!item.evidence.length&&<p>No evidence recorded for this item.</p>}
  </div>
}

export function Comparison({t,keep,locked}:{t:Trace,keep:(ref:Ref)=>void,locked:boolean}){
  return <>
    <h3>Kept for comparison</h3>
    {t.project.kept.length<2&&<p>Keep two or more records to compare their sources and evidence here.</p>}
    {t.project.kept.map(ref=>{
      const {title,item,model}=describe(t.review,ref)
      return <article className="trace-kept" key={key(ref)}>
        <div className="trace-row"><strong>{title}</strong>
          <button onClick={()=>keep(ref)} aria-label={'Remove '+title} disabled={locked}>Remove</button>
        </div>
        <small>{identity(ref)}</small>
        <small>{model?.title} · {item?.basis} · {model?.owner}</small>
        <p>{item?.summary}</p>
        {item&&<Evidence item={item}/>}
      </article>
    })}
  </>
}

type LinkListProps={
  t:Trace,links:Choice[],locked:boolean,activate:(choice:Choice,focus:string,event:React.MouseEvent)=>void,
  append:(choice:Choice)=>void,keep:(ref:Ref)=>void,inspect:(choice:Choice,from:string)=>void
}
export function LinkList({t,links,locked,activate,append,keep,inspect}:LinkListProps){
  return <ul className="trace-list" aria-label={t.project.view.selection?'Connected records':'Proposed steps'}>
    {links.map(c=>{
      const title=c.title
      const kept=t.project.kept.some(r=>key(c.ref)===key(r))
      const Direction=c.direction==='step'?Route:c.direction==='in'?ArrowDownLeft:ArrowUpRight
      const unavailable=!!c.problem||locked
      return <li key={c.key} data-model={c.ref.model} data-revision={c.ref.revision} data-item={c.ref.item}>
        <button className="trace-target" aria-label={title} data-focus={'list-'+c.key} disabled={unavailable}
          aria-description={relation(c)+' · '+identity(c.ref)}
          onContextMenu={e=>{e.preventDefault();if(!unavailable)inspect(c,'list-'+c.key)}}
          title={'Inspect '+title} onClick={e=>activate(c,'list-'+c.key,e)}>
          <small><Direction/>{relation(c)}</small><strong>{title}</strong>
          <small>{identity(c.ref)}</small>
        </button>
        {!c.problem&&<div className="trace-pair">
          <button aria-label={'Add to queue · '+title} disabled={locked} title="Add to queue"
            aria-description={relation(c)+' · '+identity(c.ref)}
            onClick={()=>append(c)}><ListPlus/></button>
          <button aria-label={'Keep · '+title} disabled={locked} aria-pressed={kept}
            aria-description={identity(c.ref)}
            title={kept?'Remove from comparison':'Keep for comparison'}
            onClick={()=>keep(c.ref)}>{kept?<BookmarkCheck/>:<Bookmark/>}</button>
        </div>}
        {c.problem&&<small className="trace-warn">{c.problem}</small>}
      </li>
    })}
    {!links.length&&<li>No connected records in this review.</li>}
  </ul>
}

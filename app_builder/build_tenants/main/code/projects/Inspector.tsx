import {Receipt} from './Receipt.tsx'
import {ArrowDownToLine, ArrowRight, BookOpen, Check, ChevronRight, FileText, RefreshCw,
  FolderOpen, Import, Layers3, Link2, Pin as PinIcon, Plus, SearchX, TriangleAlert} from 'lucide-react'
import {findItem,findModel,key,pin,ref,type Item,type Model,type Pin,type Ref} from './model.ts'
import {connectionPlace,connections,gaps,problem,recovery,search} from './state.ts'
import type {Active,Panel} from './host.ts'
import {tone} from './Map.tsx'

type Inspection=Panel & {readOnly?:boolean}

function claim(s:Active,item:Item,target:Ref){
  return item.basis==='derived'&&gaps(s.project,s.shelf.catalog,target).length?'Conclusion withheld. Inspect missing support.':item.summary
}
function Row({s,send,model,item,result=false}:Panel & {model:Model,item:Item,result?:boolean}){
  const target=ref(pin(model),item.id)
  const current=!!s.project.view.selection&&key(s.project.view.selection)===key(target)
  const origin=(result?'result-':'row-')+key(target)
  return <li><button className={'pv-row '+tone(pin(model))} data-place={origin} aria-current={current?'location':undefined}
    onClick={()=>send({type:'navigate',origin,msg:{type:'select',ref:target}})}>
    <span className="pv-sign"><FileText/></span>
    <span>
      <small>{item.kind} · {item.basis}</small>
      <strong>{item.title}</strong>
      <span>{claim(s,item,target)}</span>
      <small>{result&&model.title+' · '}{model.id} · Rev {model.revision} · {item.id}</small>
    </span>
    <ChevronRight/>
  </button></li>
}

export function Results({s,send}:Panel){
  const hits=search(s.project,s.shelf.catalog,s.project.view.query)
  return <section className="pv-list" aria-label="Search results">
    <h2 role="status">{hits.length?'Search results · '+hits.length:'No matches'}</h2>
    {hits.length?<ul>{hits.map(hit=><Row key={key(hit.ref)} s={s} send={send} item={hit.item} model={hit.model} result/>)}</ul>
      :<div className="pv-missing"><SearchX/><p>Try a different name or ID. Search covers the available models in this project.</p>
        <button className="btn" onClick={()=>send({type:'navigate',msg:{type:'view',patch:{query:''}}})}>Return to view</button>
      </div>}
  </section>
}
function OpenModel({s,send,target,origin}:Panel & {target:Pin,origin:string}){
  const issue=problem(s.project,s.shelf.catalog,target)
  const model=!issue&&findModel(s.shelf.catalog,target)
  return <button className={'pv-row '+tone(target)} data-place={origin} disabled={!model}
    onClick={()=>send({type:'navigate',origin,msg:{type:'open',pin:{model:target.model,revision:target.revision}}})}>
    <span className="pv-sign">{model?<Layers3/>:<TriangleAlert/>}</span>
    <span><strong>{model?model.title:'Unavailable'}</strong>
      <small>{target.model} · Rev {target.revision}</small>
      {model?<span>{model.summary}</span>:<span>{issue}</span>}
    </span>
    {model&&<ChevronRight/>}
  </button>
}
export function ItemList({s,send}:Panel){
  const {project,shelf}=s
  const target=project.view.active
  const model=target&&!problem(project,shelf.catalog,target)&&findModel(shelf.catalog,target)
  return <section className="pv-list" id="project-list" aria-label="Project list" onScroll={e=>{
    const scrollY=e.currentTarget.scrollTop
    if((!target||model)&&scrollY!==project.view.scrollY)send({type:'navigate',msg:{type:'view',patch:{scrollY}}})
  }}>
    <h2>{model?model.title:'Project models'}</h2>
    {model&&!model.items.length&&<p>This model has no items. Return to the project overview to open another.</p>}
    <ul>{model?model.items.map(item=><Row key={item.id} s={s} send={send} item={item} model={model}/>):
      project.members.map(p=><li key={key(p)}><OpenModel s={s} send={send} origin={'list-'+key(p)} target={p}/></li>)}</ul>
  </section>
}

function Location({title}:{title:string}){
  return <h2 data-place="location" tabIndex={-1}>{title}</h2>
}
function About({model}:{model:Model}){
  return <div className="pv-about">
    <small>Owner</small><b>{model.owner}</b>
    <small>Model</small><span>{model.id} · Rev {model.revision}</span>
  </div>
}
function Restore({s,send}:Panel){
  return <div className="actions">
    <button className="btn" onClick={()=>send({type:'pick'})} disabled={!!s.uncertain||s.reading}><Import/>Import JSON</button>
    <button className="btn" onClick={()=>send({type:'refresh'})}><RefreshCw/>Refresh library</button>
  </div>
}

function Overview({s,send,readOnly}:Inspection){
  const {members}=s.project
  const missing=members.some(p=>recovery(s.project,s.shelf.catalog,p)==='import')
  return <>
    <div className="pv-subject"><FolderOpen/>Project</div>
    <Location title="Project overview"/>
    <p>Open a model to explore its items. Follow a connection to see what comes next.</p>
    <h3>Models <span>{members.length}</span></h3>
    <ul>{members.map(p=><li key={key(p)}><OpenModel s={s} send={send} target={p} origin={'model-'+key(p)}/></li>)}</ul>
    {missing&&!readOnly&&<Restore s={s} send={send}/>}
  </>
}

function ModelDetails({send,model}:Panel & {model:Model}){
  return <>
    <div className="pv-subject"><Layers3/>World model · Rev {model.revision}</div>
    <Location title={model.title}/>
    <p>{model.summary}</p>
    <About model={model}/>
    <h3>Items <span>{model.items.length}</span></h3>
    <ul>{model.items.map(item=>{
      const target=ref(pin(model),item.id)
      const origin='inspect-'+key(target)
      return <li key={item.id}><button className="pv-compact" data-place={origin}
        onClick={()=>send({type:'navigate',origin,msg:{type:'select',ref:target}})}>
        <span><b>{item.title}</b><small>{item.kind} · {item.id}</small></span><ChevronRight/>
      </button></li>
    })}</ul>
  </>
}

const roles={relation:['Relationship',Link2],input:['Input',ArrowDownToLine],evidence:['Evidence',BookOpen]} as const
function Neighbours({s,send,target,readOnly}:Inspection & {target:Ref}){
  const edges=connections(s.project,s.shelf.catalog,target)
  const {catalog}=s.shelf
  const absent=edges.some(e=>e.problem&&!findModel(catalog,e.ref))
  return <>
    <h3>Connections <span>{edges.length}</span></h3>
    {!edges.length&&<p>No connections recorded.</p>}
    <ul className="pv-links">{edges.map(({link,ref:to,direction,problem:issue})=>{
      const origin=connectionPlace(to,direction,link)
      const out=direction==='out'
      const [role,Icon]=roles[link.kind]
      const model=findModel(catalog,to)
      const available=model&&!s.project.members.some(m=>m.model===to.model&&m.revision===to.revision)
      const subject=issue&&!available?to.item:findItem(catalog,to)?.title??to.item
      const contents=<>
        <span className={'pv-role pv-'+link.kind}><Icon/>
          {link.input?'Input '+link.input+' from '+link.to.item:role+' · '+(out?'to':'from')}
        </span>
        <strong>{out?<>{link.label} <ArrowRight/> {subject}</>:<>{subject} {link.label} {findItem(catalog,target)?.title}</>}</strong>
        <small>{!issue&&model?model.title:to.model} · Rev {to.revision} · {to.item}</small>
      </>
      return <li key={origin}>{issue?
        <div className="pv-blocked">{contents}<p>{readOnly?'The exact item is unavailable in this review.':issue}</p>
          {!readOnly&&available&&<button className="btn" onClick={()=>send({type:'add',pins:[pin(model)]})}><Plus/>Add {model.title}</button>}
        </div>:
        <button data-place={origin}
          onClick={()=>send({type:'navigate',origin,msg:out?{type:'follow',link}:{type:'select',ref:to}})}>
          {contents}
        </button>}
      </li>
    })}</ul>
    {absent&&!readOnly&&<Restore s={s} send={send}/>}
  </>
}

function ItemDetails({s,send,model,target,readOnly}:Inspection & {model:Model,target:Ref}){
  const item=findItem(s.shelf.catalog,target)!
  const kept=s.project.kept.some(r=>key(r)===key(target))
  const issues=gaps(s.project,s.shelf.catalog,target)
  return <>
    <div className="pv-subject"><Layers3/>{model.title} · Rev {model.revision}</div>
    <Location title={item.title}/>
    <div className="pv-item-bar">
      <span>{item.kind} · {item.id}</span>
      {!readOnly&&<button className="btn" data-place="keep" aria-pressed={kept} onClick={()=>send({type:'navigate',msg:{type:kept?'unkeep':'keep',ref:target}})}>
        {kept?<><Check/>Kept</>:<><PinIcon/>Keep</>}
      </button>}
    </div>
    <p>{claim(s,item,target)}</p>
    <div className="pv-basis-row">
      <span className={'pv-basis pv-'+item.basis}>{item.basis}</span>
      <button className="text" data-place="jump-evidence" onClick={()=>send({type:'focus',place:'evidence'})}>
        <BookOpen/>Evidence · {item.evidence.length}
      </button>
    </div>
    {issues.length>0&&<div className="pv-gap"><b><TriangleAlert/>Missing support</b>
      {issues.map((issue,i)=><p key={i}>{issue}</p>)}</div>}
    <Neighbours s={s} send={send} target={target} readOnly={readOnly}/>
    <h3 tabIndex={-1} data-place="evidence">Evidence <span>{item.evidence.length}</span></h3>
    {item.evidence.map((e,i)=><article className="pv-evidence" key={i}>
      <h4><BookOpen/>{e.title}</h4><p>{e.detail}</p><small>{e.source}</small>
    </article>)}
    {!readOnly&&<Receipt s={s} target={target}/>}
    {!item.evidence.length&&<p>No supporting source recorded.</p>}
    <About model={model}/>
  </>
}

export function Inspector({s,send,readOnly}:Inspection){
  const {active,selection}=s.project.view
  const target=selection??active
  const issue=target&&problem(s.project,s.shelf.catalog,target)
  const model=active&&findModel(s.shelf.catalog,active)
  return <section className="pv-inspector" aria-label="Inspector" key={target?key(target):'project'}>
    {issue?<><Location title="Location unavailable"/><p>{readOnly?'This source is unavailable in the review.':issue}</p>
      <p>Your place and other models are preserved.</p>
      {!readOnly&&target&&recovery(s.project,s.shelf.catalog,target)==='import'&&<Restore s={s} send={send}/>}</>
      :model?selection?<ItemDetails s={s} send={send} model={model} target={selection} readOnly={readOnly}/>:
        <ModelDetails s={s} send={send} model={model}/>:<Overview s={s} send={send} readOnly={readOnly}/>}
  </section>
}

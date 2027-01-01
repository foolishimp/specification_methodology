import {useRef,useState} from 'react'
import {connections,connectionPlace} from './state.ts'
import {findItem,findModel,stamp,type Ref} from './model.ts'
import type {Active} from './host.ts'

type Choice='wait'|'hard'
type Result={invocation:string,branch:string,trial:string,events:{id:string,at:number,state?:string}[]}
type Program={
  link:{selection:Ref,stamp:string,question:{subject:string,branch:string,trial:string,position:number},event:string,
    grounds:{source:string,index:number}}
  receipt:{rows:{id:string,at:number,source:string,producers:string[]}[],revision:string}
  members:{model:string,revision:string,stamp:string}[]
  play:(rule:Choice)=>Result
}
declare const MultiverseReceipt:Program|undefined

export function Receipt({s,target}:{s:Active,target:Ref}){
  const dialog=useRef<HTMLDialogElement>(null)
  const [copy,edit]=useState(false)
  const [rule,choose]=useState<Choice>('wait')
  const [result,show]=useState<Result|null>(null)
  const [list,order]=useState(false)
  const [error,report]=useState('')
  if(s.project.id!=='mv-phase-zero')return null
  if(typeof MultiverseReceipt==='undefined')return target.model==='mv.record'&&target.item==='corrected'&&
    document.querySelector('meta[name="mv-withhold-comparison"]')?<p>Receipt access withheld</p>:null
  const {link,receipt,members,play}=MultiverseReceipt
  if(target.item!==link.selection.item||target.model!==link.selection.model||target.revision!==link.selection.revision)return null
  const exact=members.every(pin=>{
    const m=findModel(s.shelf.catalog,pin)
    return m&&stamp(m)===pin.stamp&&s.project.members.some(p=>p.model===pin.model&&p.revision===pin.revision&&p.stamp===pin.stamp)
  })
  if(!exact)return <p>Receipt unavailable · Recheck model revisions.</p>
  if(document.querySelector('meta[name="mv-withhold-comparison"]')||s.incoming?.length||
      s.shelf.shared?.some(x=>x.id===s.project.id))
    return <p>Receipt access withheld · A shared visit carries no permission.</p>
  const row=receipt.rows.find(r=>r.id===link.event)!
  const q=link.question
  const reset=()=>{edit(false);show(null);order(false);report('')}
  const invoke=()=>{
    try{show(play(rule));report('')}
    catch{report('This copy cannot resolve the selected receipt.');show(null)}
  }
  const last=result?.events.find(e=>e.id==='ready')??result?.events.find(e=>e.id==='close')
  const incoming=s.project.trail.at(-1)
  const via=incoming?.selection&&connections(s.project,s.shelf.catalog,incoming.selection)
    .find(e=>connectionPlace(e.ref,e.direction,e.link)===incoming.focus)
  const from=incoming?.selection&&findItem(s.shelf.catalog,incoming.selection)?.title
  return <>
    <button className="btn" onClick={()=>{reset();dialog.current?.showModal()}}>Inspect receipt on canvas</button>
    <dialog className="mv-receipt" ref={dialog} aria-label="Receipt investigation" onClose={()=>{
      reset()
      const place=Array.from(document.querySelectorAll<HTMLElement>('.pv-work [data-place]')).find(e=>e.dataset.place===s.place)
      place?.focus({preventScroll:true})
    }}>
      <h2>{copy?'Try a copy':'Original evidence'}</h2>
      <p>{q.subject} · {result?.trial??q.trial} · {result?'Private copy':q.branch} · Position {q.position}</p>
      <section className="receipt-flow" aria-label="Receipt canvas">
        <div><small>{row.source} · Simulation</small><strong>{row.id} · Inbox at {row.at}</strong>
          <span>{row.producers.length?row.producers.join(', '):'No producer disclosed for this receipt.'}</span></div>
        <div><small>{copy?'Hypothetical variant':'Recorded projection'}</small>
          <strong>{last?(last.state==='ready'?'Ready':'Blocked')+' at '+last.at:copy?'Choose a rule':receipt.revision}</strong>
          {result?<details><summary>Run details</summary>
            <p>Branch · {result.branch}</p><p>Invocation · {result.invocation}</p></details>:
            <span>{copy?'The original stays unchanged.':'Original invocation unknown'}</span>}</div>
      </section>
      {copy?<div>
        <label>Closing rule<select value={rule} onChange={e=>{choose(e.target.value as Choice);show(null);order(false)}}>
          <option value="hard">Seal at the deadline</option><option value="wait">Wait for both receipts</option>
        </select></label>
        <button className="btn primary" onClick={invoke}>Play copy</button>
        {result&&<button className="btn" onClick={()=>order(!list)}>{list?'Show canvas':'Event list'}</button>}
        {result&&list&&<ol>{result.events.map(e=><li key={e.id} aria-current={e.id===row.id?'step':undefined}>
          {e.id} · {e.at}{e.state?' · '+e.state:''}</li>)}</ol>}
        {error&&<p role="alert">{error}</p>}
        <button className="btn" onClick={reset}>Original evidence</button>
      </div>:<>
        <p>{link.grounds.source}#/{link.grounds.index}</p>
        <button className="btn primary" onClick={()=>edit(true)}>Try a copy</button>
      </>}
      <p>Private visit · {s.project.view.layer} · {s.project.view.zoom}× · {s.project.trail.length} steps
        {incoming&&' · From '+(from??(incoming.selection?'unavailable item':'overview'))}
        {via&&' · '+via.link.label}</p>
      <button className="btn" onClick={()=>dialog.current?.close()}>Return to finding</button>
    </dialog>
  </>
}

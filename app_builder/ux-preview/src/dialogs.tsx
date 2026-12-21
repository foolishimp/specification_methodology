import { AlertCircle, ArrowRight, Check, LockKeyhole, Trash2, X } from 'lucide-react'
import { details, get, publication, versions } from './catalogue.ts'
import { blank, terms, type Draft, type Field, type Pin } from './contracts.ts'
import { BuildReview, CompareRuns, HistoryView } from './builder.tsx'
import { affected, Diagram, Sidebar } from './library.tsx'
import { current, draftById, experimentPlan, previewPin, type Modal, type Props } from './state.ts'
import { evaluate, money, quantity } from './trade.ts'

const titles:Record<Modal,string>={
  library:'Model library',edit:'Propose a revision',discard:'Discard unsaved changes?',delete:'Delete local draft?',
  compare:'Compare revisions',help:'About this preview',map:'Model relationships',history:'Saved runs',build:'Build review',runs:'Compare runs'
}
const stages=['Definition','Algorithm','Check changes']
const fields:Field[][]=[['title','owner','purpose','claim','evidence','entities'],['operation','inputs','condition','law','output','failure','effects']]
const hints:Partial<Record<Field,string>>={purpose:'Which decision does this support, and for whom?',claim:'What must be true?',evidence:'Name the source, date, authority and any gaps.',entities:'Which things must be distinguished? How do they relate?'}
function Diff({base,next,label}:{base:Pin|null;next:Draft['fields'];label:string}){
  const original=base?details(publication(base)):blank()
  const changes=(Object.keys(terms) as Field[]).filter(k=>original[k]!==next[k])
  return changes.length?<>
    <div className="comp header"><b>{base?'Revision '+base.rev:'Empty model'}</b><b>{label}</b></div>
    {changes.map(k=><div key={k} className="change"><h4>{terms[k]} · {!next[k]?'Removed':!original[k]?'Added':'Changed'}</h4>
      <div className="comp"><span>{original[k]||'Unspecified'}</span><span>{next[k]||'Removed'}</span></div></div>)}
  </>:<p>All contract fields match the source.</p>
}
function DraftCheck({d,s,send}:Props&{d:Draft}){
  const missing=(Object.keys(terms) as Field[]).filter(k=>!d.fields[k].trim())
  return <>
    <h3>Contract check</h3><p>{missing.length?'Missing fields include '+missing.map(k=>terms[k]).join(', ')+'. Partial drafts can be saved.':'All fields are present. Their meaning and evidence still need owner review.'}</p>
    {d.base?.key==='fixing'&&<div className="trial">
      <h3>Try a price assumption</h3>
      <label>Assumed fixing · cents per MMBtu
        <input type="range" min={100} max={600} step={5} value={s.trial} onChange={e=>send({type:'trial',value:+e.target.value})}/></label>
      <b>{money(s.trial)} × 1,250 MMBtu = {money(s.trial*quantity)}</b>
      <p>Local arithmetic only. This assumption cannot replace a missing publication.</p>
    </div>}
    {d.base&&<p>G7 uses Rev {current(s,d.base.key).rev}. {affected(s,d.base).length} saved runs refer to the base revision. None will migrate automatically.</p>}
    <Diff base={d.base} next={d.fields} label="Draft"/>
    {d.note&&<p>Additional evidence · {d.note}</p>}
    <p><LockKeyhole size={14}/> The owner workflow is unavailable. No publication will be requested. Draft text is descriptive and cannot execute.</p>
  </>
}

function Editor({s,send}:Props){
  const d=s.draft!
  const existing=draftById(s,d.id)
  return <>
    <p>{d.base?get(d.base.key).title+' · Based on Rev '+d.base.rev:'New local model'} · {s.draftChanged?'Unsaved changes':existing?'Saved draft D'+d.id:'Local draft'}</p>
    <nav className="tabs" id="editor-section" tabIndex={-1} aria-label="Draft sections">
      {stages.map((name,i)=><button key={name} aria-current={s.draftStage===i?'step':undefined} onClick={()=>send({type:'stage',index:i as 0|1|2})}>{name}</button>)}
    </nav>
    {s.draftStage===2?<DraftCheck s={s} send={send} d={d}/>:<>
      {fields[s.draftStage].map(k=>{
        const props={id:'edit-'+k,value:d.fields[k],placeholder:hints[k],required:k==='title'||k==='purpose',
          onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>send({type:'field',name:k,value:e.target.value})}
        return <label key={k}>{terms[k]}{props.required?' *':''}
          {['title','owner','operation'].includes(k)?<input {...props} maxLength={k==='operation'?1200:80}/>:<textarea {...props} rows={k==='evidence'?4:2} maxLength={1200}/>}</label>
      })}
      {!s.draftStage&&<label>Attach supporting evidence<textarea rows={2} maxLength={1200} placeholder="Source reference or observation" value={d.note} onChange={e=>send({type:'field',name:'note',value:e.target.value})}/></label>}
    </>}
    <div className="dialog-actions">
      {existing&&<button className="icon danger" aria-label="Delete draft" onClick={()=>send({type:'open',modal:'delete',trigger:s.trigger!})}><Trash2/></button>}
      {s.draftStage<2&&<button className="btn" onClick={()=>send({type:'stage',index:s.draftStage===0?1:2})}>{stages[s.draftStage+1]} <ArrowRight/></button>}
      <button className="btn primary" disabled={s.storage!=='ok'} onClick={()=>send({type:'save'})}><Check/>Save draft</button>
    </div>
  </>
}

function Compare({s,send}:Props) {
  const m=publication(s.pin)
  const drafts=s.library.drafts.filter(d=>d.base?.key===m.key&&d.base.rev===m.rev)
  const other=versions(m.key).find(rev=>rev!==m.rev)
  const draft=drafts.find(x=>x.id===s.compareId)??(!other?drafts[0]:undefined)
  const next=other?publication({key:m.key,rev:other}):undefined
  if(!draft&&!next)return <><p>{m.title} has one published revision and no local drafts. Save a proposed change to compare its contract with Revision {m.rev}.</p>
    <button className="btn primary" onClick={()=>send({type:'derive',trigger:'compare'})}>New revision</button></>
  const preview=previewPin(s)
  const label=draft?'Draft D'+draft.id:'Revision '+other
  return <>
    <label>Compare {m.title} Rev {m.rev} with<select value={draft?.id||''} onChange={e=>send({type:'compareWith',id:+e.target.value||undefined})}>
      {next&&<option value="">Revision {other}</option>}
      {drafts.map(d=><option key={d.id} value={d.id}>Draft D{d.id} · {d.fields.title}</option>)}
    </select></label>
    <h3>Impact on G7 · {s.plan.cutoff} UTC</h3>
    {draft?<p>Contract changes need review. Descriptive edits cannot override a published operation. {draft.note&&'Added evidence · '+draft.note}</p>:
      next&&<>
        <p>G7 pins · Fixings {s.plan.fixing} · Calendar {s.plan.calendar}<br/>
          {preview&&preview.key!==m.key
            ?'Both columns exclude the '+get(preview.key).title+' Rev '+preview.rev+' preview.'
            :'Only the '+m.title+' revision varies.'}</p>
        <div className="comp first">{[m,next].map(pin=>{
          const plan=experimentPlan(s.plan,pin)
          const r=evaluate(plan)
          return <div key={pin.rev}><b>Rev {pin.rev} · {money(r.amount)}</b>
            <span>{r.due||'Unknown date'}</span>
            <small>Fixings {plan.fixing} · Calendar {plan.calendar}</small>
            {r.gap&&<span>{r.gap}</span>}</div>
        })}</div>
      </>}
    <p>{affected(s,s.pin).length} saved runs use Revision {m.rev}. A new experiment requires fresh review and leaves earlier results intact.</p>
    <Diff base={s.pin} next={draft?.fields??details(next!)} label={label}/>
    <div className="dialog-actions"><button className="btn" onClick={()=>send({type:'close'})}>Keep current pin</button>
    {draft?<button className="btn primary" onClick={()=>send({type:'derive',id:draft.id,trigger:'compare'})}>Open draft</button>:
      next&&<button className="btn primary" onClick={()=>send({type:'migrate',pin:{key:next.key,rev:next.rev}})}>Try Rev {other} in a copy <ArrowRight/></button>}</div>
  </>
}

export function Notice({s,send}:Props) {
  const recovery=s.storage==='limited'&&s.recovery
  const repair=recovery?'Unverified runs and linked checks · '+recovery.ids.join(', ')+'. Drafts remain readable. Choose Restore writing to archive the original in this browser and keep only verified records active.':''
  const error=s.error||repair||(['off','uncertain','changed'].includes(s.storage)?'Local storage needs verification. Reopen saved records before further changes.':'')
  return <div role="status" aria-live="polite" className={'notice '+(error?'alert':'')}>
    {(error||s.notice)&&<>{error?<AlertCircle/>:<Check/>}<span>{error||s.notice}</span>
    {recovery&&<button className="btn" onClick={()=>send({type:'restoreLibrary'})}>Restore writing</button>}
    {['off','uncertain','changed'].includes(s.storage)&&<button className="btn" onClick={()=>send({type:'start'})}>Read library</button>}</>}
  </div>
}

export function Dialog({s,send}:Props){
  const modal=s.modal
  if(!modal)return null
  const title=modal==='edit'&&!s.draft?.base?'New model':titles[modal]
  return <dialog aria-labelledby="dialog-title" className={'modal '+modal} onCancel={e=>{e.preventDefault();send({type:'close'})}}>
    <div className="dialog-head"><h2 id="dialog-title" tabIndex={-1}>{title}</h2><button className="icon" aria-label="Close" onClick={()=>send({type:'close'})}><X/></button></div>
    <div className="dialog-body">
      <Notice s={s} send={send}/>
      {modal==='library'&&<Sidebar s={s} send={send} compact/>}
      {modal==='edit'&&<Editor s={s} send={send}/>}
      {modal==='compare'&&<Compare s={s} send={send}/>}
      {modal==='history'&&<HistoryView s={s} send={send}/>}
      {modal==='runs'&&<CompareRuns s={s} send={send}/>}
      {modal==='map'&&<Diagram s={s} send={send} expanded/>}
      {modal==='build'&&<BuildReview s={s} send={send}/>}
      {modal==='help'&&<>
        <h3>World Builder</h3><p>Inspect the model library or open the world editor to create and test a model. These eight sample models describe one gas delivery. Published means available in the sample catalogue. All times are UTC on 6 March 2026 unless marked otherwise.</p>
        <p>Use ⌘ K or Ctrl K to search. Inspect the fixing evidence, compare the two cutoffs, then try revision B in a copy. Escape closes a dialog.</p>
        <h3>Local workspace</h3><p>This preview stores up to 100 drafts and 100 runs in this browser per address. Keep one tab open for edits. Use fictional data only. {s.handoff?'Build review can create one ticket in a local test target. No build or payment will run.':'No workflow, payment or live trading system is connected.'}</p>
        <h3>App Builder</h3><p>Assemble an application from selected model operations. Switch views to test a service, manual preparation, reduced capacity or a lost response. Only Run &amp; save and checking the simulated decision record store a trace.</p>
        <h3>STDO Builder</h3><p>This separate application handles authorised delivery requests. Reviewing a plan alone sends nothing.</p></>}
      {(modal==='discard'||modal==='delete')&&<>
        <p>{modal==='delete'?'Delete the saved draft and any unsaved changes? The sample publication remains intact.':'The previous saved version will remain available.'}</p>
        <div className="dialog-actions"><button className="btn" onClick={()=>send({type:'close'})}>Keep editing</button>
          <button className="btn danger" onClick={()=>send({type:modal})}>{modal==='delete'?'Delete draft':'Discard changes'}</button></div></>}
    </div>
  </dialog>
}

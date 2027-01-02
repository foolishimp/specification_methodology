import {ArrowLeft,ArrowUpRight,CornerDownRight,GitBranch,History as Clock,Inbox,MessageSquareText,X} from 'lucide-react'
import {useState} from 'react'
import type {History} from '../history.ts'
import type {Packet,Review} from '../review.ts'
import {handback} from '../ui/handback.ts'
import {currentBook,packet,workspace,type Send,type State} from './workspace.ts'

function Lineage({history,previous,send,busy}:{history:History,previous:Packet['previous'],send:Send,busy:boolean}){
  const labels=new Map(history.reviews.map(r=>[r.id,r.brief.revision]))
  return <div className="mh-lineage">
    <label><span><Clock/>Revision history</span>
      <select aria-label="Revision history" value={history.current} disabled={busy} onChange={e=>send({type:'visit',id:e.currentTarget.value})}>
        {history.reviews.map(r=><option value={r.id} key={r.id}>
          Revision {r.brief.revision} · {r.previous?'From '+labels.get(r.previous):'Original'}
        </option>)}
      </select>
    </label>
    {previous&&<button disabled={busy} onClick={()=>send({type:'visit',id:previous.id})}>
      <ArrowLeft/>Back to revision {previous.brief.revision}
    </button>}
  </div>
}

function Draft({h,send,busy}:{h:History,send:Send,busy:boolean}){
  const [discard,setDiscard]=useState(false)
  const d=h.pending!
  const source=h.reviews.find(r=>r.id===d.expected)!
  const index=source.brief.steps.findIndex(s=>s.id===d.step)
  const original=source.brief.steps[index]?.action??source.brief.proposal
  const {scope}=handback(source,index,d.feedback)
  const duplicate=h.reviews.some(r=>r.brief.revision===d.revision)
  const valid=d.feedback.trim()&&d.action.trim()&&d.revision.trim()&&!duplicate&&d.action!==original
  const active=h.current===source.id
  return <div className="mh-received">
    <h3><CornerDownRight/>{active?'Note received':'Pending draft'} · Rev {source.brief.revision}</h3>
    <p>{d.feedback||'Share a note about this selection to continue.'}</p>
    <strong>{scope}</strong>
    {active?<form onSubmit={e=>{e.preventDefault();if(valid)send({type:'create'})}}>
      <div className="mh-old"><b>Current wording</b><p>{original}</p></div>
      <label>Proposed wording
        <textarea aria-label="Proposed wording" rows={3} value={d.action} disabled={busy} placeholder="Write the replacement text"
          onChange={e=>send({type:'draft',field:'action',text:e.currentTarget.value})}/>
      </label>
      <div className="mh-submit">
        <label>New revision
          <input aria-label="New revision" value={d.revision} disabled={busy} autoComplete="off"
            onChange={e=>send({type:'draft',field:'revision',text:e.currentTarget.value})}/>
        </label>
        <button className="btn primary" disabled={busy||!valid}><GitBranch/>Create revision</button>
      </div>
      {duplicate&&<small>Choose an unused revision name.</small>}
      {d.action===original&&<small>Change the current wording to create a revision.</small>}
    </form>:<button className="btn" disabled={busy} onClick={()=>send({type:'visit',id:source.id,step:d.step})}>
      Resume draft<ArrowUpRight/>
    </button>}
    <div className="mh-discard">
      {discard?<><button disabled={busy} onClick={()=>setDiscard(false)}>Keep draft</button>
        <button disabled={busy} onClick={()=>send({type:'discard'})}>Confirm discard</button></>:
        <button disabled={busy} onClick={()=>setDiscard(true)}>Discard draft</button>}
    </div>
    <small>Review · {source.id}</small>
  </div>
}

function Guide({review}:{review:Review}){
  return <div className="mh-empty">
    <MessageSquareText/>
    <h3>{review.previous?'Try another change':'Create a revision'}</h3>
    <p>Choose a step in <strong>Flow and sources</strong> or review the whole proposal in <strong>Overview</strong>.</p>
    <p>Choose <strong>Give feedback</strong> and <strong>Share with host</strong>. Then enter your proposed wording here.</p>
  </div>
}

export function HistoryPanel({s,send,close}:{s:State,send:Send,close:()=>void}){
  const book=currentBook(s),{review,previous}=packet(book),h=book.history
  return <section id="host-context" className="mh-context" aria-label="Host context">
    <div className="mh-label"><h2><Inbox/>Host context</h2>
      <button className="icon" aria-label="Close context" onClick={close}><X/></button>
    </div>
    {h?<><Lineage history={h} previous={previous} send={send} busy={!!s.command}/>
      {h.pending?<Draft h={h} send={send} busy={!!s.command}/>:<Guide review={review}/>}
      <div className="mh-source">
        <h3>Before you leave</h3>
        <p><strong>{workspace(s)?'Download project':'Download history'}</strong> to keep every branch, the shared note and draft wording.
          Use <strong>Open file</strong> to resume or attach the JSON in your conversation.</p>
        <p>Local only. Nothing is sent to an assistant or Builder.</p>
      </div></>:<div className="mh-empty"><h3>Read only</h3>
      <p>This review omits earlier revisions. Open the full history to continue from here.</p></div>}
  </section>
}

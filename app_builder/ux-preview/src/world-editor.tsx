import {useLayoutEffect,useRef} from 'react'
import {ArrowRight,X} from 'lucide-react'
import {outputKind,ports,type Kind,type WorldNode} from './world.ts'
import {labels,title,op,type Tools} from './world-session.tsx'

function NodeForm({w,s,send}:Tools){
  const d=s.editor!,n=d.node,adding=d.mode==='add'
  const patch=(node:Partial<WorldNode>)=>send({type:'change',node})
  const number=(id:string,label:string)=><label>{label}
    <input id={'world-'+id} value={d.scalar} inputMode="decimal" placeholder="Enter a value"
      onChange={e=>send({type:'change',fields:{scalar:e.target.value}})}/></label>
  const date=(key:'date'|'from'|'through'|'at',label:string)=><label>{label}
    <input id={'world-'+key} type="date" value={n[key]} onChange={e=>patch({[key]:e.target.value})}/></label>
  return <>
    <div className="wb-pair">
      <label>Type<select id="world-kind" disabled={!adding} value={n.kind}
        onChange={e=>send({type:'kind',kind:e.target.value as Kind})}>
        {(['Entities','Algorithms'] as const).map((group,i)=><optgroup key={group} label={group}>
          {(Object.keys(labels) as Kind[]).filter(k=>!!ports(k).length===!!i)
            .map(k=><option key={k} value={k}>{labels[k]}</option>)}
        </optgroup>)}
      </select></label>
      <label>Name<input id="world-node-name" maxLength={120} placeholder="Give it a name" value={n.name}
        onChange={e=>patch({name:e.target.value})}/></label>
    </div>
    {op(n)&&<div className="wb-bind">
      <strong>Connect inputs</strong>
      <p>{n.kind==='multiply'?'Quantity × price in the same unit gives an amount in USD.':
        n.kind==='offset'?'Count open days from the start date within the selected calendar.':
        'A simulated human decision checks an amount and date. No real approval is issued.'}</p>
      <div className="wb-pair">
        {ports(n.kind).map(({label,kind},i)=>{
          const choices=w.nodes.filter(o=>o.id!==n.id&&outputKind(o.kind)===kind)
          return <label key={label}>{label}
            <select id={'world-input-'+i} value={n.inputs[i]||''} onChange={e=>{
              const inputs=[...n.inputs];inputs[i]=e.target.value;patch({inputs})
            }}>
              <option value="">{choices.length?'Choose input':'No '+labels[kind].toLowerCase()+' yet'}</option>
              {choices.map(o=><option key={o.id} value={o.id}>{title(o)}{o.unit?' · '+o.unit:''} ({o.id.slice(0,7)})</option>)}
            </select></label>
        })}
        {n.kind==='offset'&&number('days','Open days')}
      </div>
      {n.inputs.includes('')&&<small>Save with gaps and connect the remaining inputs later.</small>}
    </div>}
    {n.kind==='record'&&<label>Record text<textarea id="world-text" rows={2} maxLength={1200} value={n.text}
      onChange={e=>patch({text:e.target.value})}/></label>}
    {(n.kind==='quantity'||n.kind==='price'||n.kind==='money')&&<div className="wb-pair">
      {n.kind==='quantity'?number('quantity','Quantity'):number('cents',n.kind==='price'?'USD per unit':'Amount in USD')}
      {n.kind!=='money'&&<label>Unit<input id="world-unit" placeholder="e.g. MMBtu" value={n.unit} maxLength={40}
        onChange={e=>patch({unit:e.target.value})}/></label>}
    </div>}
    {n.kind==='date'&&date('date','Date')}
    {n.kind==='calendar'&&<>
      <div className="wb-pair">{date('from','Coverage starts')}{date('through','Coverage ends')}</div>
      <label>Closed dates, separated by commas<input id="world-closed" value={d.closures} placeholder="YYYY-MM-DD, YYYY-MM-DD"
        onChange={e=>send({type:'change',fields:{closures:e.target.value}})}/></label>
      <label className="wb-check"><input id="world-weekends" type="checkbox" checked={n.weekends}
        onChange={e=>patch({weekends:e.target.checked})}/>Closed on Saturday and Sunday</label>
    </>}
    {n.kind==='decision'&&<label>Simulated human decision<select id="world-decision" value={n.decision}
      onChange={e=>patch({decision:e.target.value as WorldNode['decision']})}>
      <option value="pending">Pending</option><option value="approved">Approved</option><option value="refused">Refused</option>
    </select><small>Approval needs a date. This sets a scenario only.</small></label>}
    <label>Claim or purpose<input id="world-claim" placeholder="What does this establish?" maxLength={1200}
      value={n.claim} onChange={e=>patch({claim:e.target.value})}/></label>
    <div className="wb-pair">
      <label>Basis<select id="world-basis" value={n.basis} onChange={e=>patch({basis:e.target.value as WorldNode['basis']})}>
        <option value="unknown">Unknown</option><option value="observed">Observed</option><option value="assumed">Assumed</option>
      </select></label>{date('at','Known on')}
    </div>
    <label>Source or evidence<input id="world-source" value={n.source} maxLength={1200} placeholder="Record, owner or assumption"
      onChange={e=>patch({source:e.target.value})}/></label>
    <small>To simulate, enter a name, claim and source. Choose Observed for evidence or Assumed for a scenario. Unknown keeps the result unresolved. A decision gate needs dated inputs for approval.</small>
  </>
}

export function WorldEditor(tools:Tools){
  const {w,s,send}=tools,d=s.editor!,n=d.node
  const ref=useRef<HTMLDialogElement>(null)
  useLayoutEffect(()=>{
    const dlg=ref.current!
    if(!dlg.open)dlg.showModal()
    dlg.querySelector<HTMLElement>('input,select:not(:disabled),#world-cancel')?.focus()
    return ()=>dlg.close()
  },[])
  const cancel=()=>send({type:'cancel'})
  const caption={title:'Model details',link:'Add relationship',add:'Add to canvas',edit:'Edit '+title(n),remove:'Remove '+title(n)+'?'}[d.mode]
  const apply={title:'Apply details',link:'Add relationship',add:'Add to canvas',edit:'Apply changes',remove:'Remove'}[d.mode]
  return <dialog ref={ref} className="wb-dialog" aria-labelledby="world-caption" onKeyDown={e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancel()}
  }} onCancel={e=>{e.preventDefault();cancel()}}>
    <form onSubmit={e=>{e.preventDefault();send({type:'apply'})}}>
      <div className="wb-dialog-head"><h2 id="world-caption">{d.warning?'Discard changes?':caption}</h2>
        <button type="button" aria-label="Close editor" onClick={cancel}><X/></button></div>
      {d.warning?<><p className="wb-fields">Your edits in this form haven’t been applied.</p>
        <div className="wb-dialog-foot">
          <button type="button" className="btn" id="world-stay" onClick={()=>send({type:'stay'})}>Keep editing</button>
          <button type="button" className="btn wb-danger" id="world-discard" onClick={()=>send({type:'discard'})}>Discard changes</button>
        </div></>:<>
        <div className="wb-fields">
          {d.mode==='title'?<>
            <label>Model name<input id="world-name" value={d.name} maxLength={120} placeholder="Name your model"
              onChange={e=>send({type:'change',fields:{name:e.target.value}})}/></label>
            <label>Purpose<textarea id="world-purpose" value={d.purpose} rows={3} maxLength={1200}
              placeholder="What question should this model answer, and for whom?"
              onChange={e=>send({type:'change',fields:{purpose:e.target.value}})}/></label>
          </>:d.mode==='link'?<>
            <p>Describe how two entities relate. Relationships never supply calculation inputs.</p>
            <div className="wb-direction"><strong>{title(n)}</strong><ArrowRight/></div>
            <label>Relationship<input id="world-verb" value={d.verb} placeholder="e.g. delivered to" maxLength={120}
              onChange={e=>send({type:'change',fields:{verb:e.target.value}})}/></label>
            <label>To<select id="world-to" value={d.to} onChange={e=>send({type:'change',fields:{to:e.target.value}})}>
              <option value="">Choose an entity</option>
              {w.nodes.filter(o=>o.id!==n.id).map(o=><option key={o.id} value={o.id}>{title(o)} ({o.id.slice(0,7)})</option>)}
            </select></label>
          </>:d.mode==='remove'?<>
            <p>This removes the card, its relationships and any output selection from this draft. Earlier revisions are unchanged.</p>
            {w.nodes.filter(o=>o.inputs.includes(n.id)).map(o=><strong key={o.id}>{title(o)} will need a replacement input.</strong>)}
          </>:<NodeForm {...tools}/>}
        </div>
        {d.error&&<p className="wb-error" role="alert" id="world-error" tabIndex={-1}>{d.error}</p>}
        <div className="wb-dialog-foot"><button type="button" className="btn" id="world-cancel" onClick={cancel}>Cancel</button>
          <button type="submit" id="world-apply" className={'btn '+(d.mode==='remove'?'wb-danger':'primary')}>{apply}</button>
        </div>
      </>}
    </form>
  </dialog>
}

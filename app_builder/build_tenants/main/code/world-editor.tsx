import {useLayoutEffect,useRef} from 'react'
import {ArrowRight,X} from 'lucide-react'
import {bindingIssue,describe,kinds,nodeUnit,type WorldNode} from './world.ts'
import {title,type Tools} from './world-session.tsx'

function FeatureList(){
  const groups=new Map<string,string[]>()
  for(const id of kinds()){
    const {category}=describe(id)
    if(!groups.has(category))groups.set(category,[])
    groups.get(category)!.push(id)
  }
  return <>{[...groups].map(([category,ids])=><optgroup key={category} label={category}>
    {ids.map(id=>{
      const {label,model,revision}=describe(id)
      return <option key={id} value={id}>{label} · {model} R{revision}</option>
    })}
  </optgroup>)}</>
}

function Parameters({s,send}:Tools){
  const n=s.editor!.node,{fields}=describe(n.kind)
  if(!fields.length)return null
  return <div className="wb-pair wb-params">{fields.map(field=>{
    const {key,label,type,options,maxLength,placeholder}=field
    const props={id:'world-'+key,value:n.params[key]??'',
      onChange:(e:{target:{value:string}})=>send({type:'parameter',key,value:e.target.value})}
    return <label key={key} className={type==='textarea'?'wb-wide':undefined}>{label}
      {type==='select'?<select {...props}>
        {options?.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
      </select>:type==='textarea'?<textarea {...props} rows={2} placeholder={placeholder} maxLength={maxLength}/>:
        <input {...props} type={type==='decimal'?'text':type} inputMode={type==='decimal'?'decimal':undefined}
          placeholder={placeholder} maxLength={maxLength}/>}
    </label>
  })}</div>
}

function Bindings({w,s,send}:Tools){
  const n=s.editor!.node,{ports}=describe(n.kind)
  if(!ports.length)return null
  return <div className="wb-bind">
    <strong>Connect inputs</strong>
    <div className="wb-pair">
      {ports.map(({label},i)=>{
        const choices=w.nodes.filter(o=>o.id!==n.id).map(o=>{
          const unit=nodeUnit(o),issue=bindingIssue(n,i,o)
          return {id:o.id,issue,label:title(o)+(unit?' · '+unit:'')+' ('+o.id.slice(0,7)+')'}
        })
        const compatible=choices.filter(c=>!c.issue),others=choices.filter(c=>c.issue)
        const selected=choices.find(c=>c.id===n.inputs[i])
        return <label key={i}>{label}
          <select id={'world-input-'+i} value={n.inputs[i]||''} onChange={e=>send({type:'bind',index:i,id:e.target.value})}>
            <option value="">{compatible.length?'Choose input':'No matching input yet'}</option>
            {compatible.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}
            {!!others.length&&<optgroup label="Incompatible · select to see why">
              {others.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}
            </optgroup>}
          </select>
          {selected?.issue&&<small className="wb-alert">{selected.issue}</small>}
        </label>
      })}
    </div>
    {n.inputs.includes('')&&<small>Save with gaps and connect the remaining inputs later.</small>}
  </div>
}

function NodeForm(tools:Tools){
  const {s,send}=tools,d=s.editor!,n=d.node
  const def=describe(n.kind)
  const patch=(node:Partial<Pick<WorldNode,'name'|'claim'|'basis'|'source'|'at'>>)=>send({type:'change',node})
  return <>
    <div className="wb-pair">
      <label>Model feature<select id="world-kind" disabled={d.mode!=='add'} value={n.kind}
        onChange={e=>send({type:'kind',kind:e.target.value})}>
        <FeatureList/>
      </select></label>
      <label>Name<input id="world-node-name" maxLength={120} placeholder="Give it a name" value={n.name}
        onChange={e=>patch({name:e.target.value})}/></label>
    </div>
    <div className="wb-feature" aria-live="polite">
      <small>{def.category} · {def.owner} · Revision {def.revision}</small>
      <p>{def.help||def.meaning}</p>
    </div>
    <Bindings {...tools}/>
    <Parameters {...tools}/>
    <label>Claim or purpose<input id="world-claim" placeholder="What does this establish?" maxLength={1200}
      value={n.claim} onChange={e=>patch({claim:e.target.value})}/></label>
    <div className="wb-pair">
      <label>Basis<select id="world-basis" value={n.basis} onChange={e=>patch({basis:e.target.value as WorldNode['basis']})}>
        <option value="unknown">Unknown</option><option value="observed">Observed</option><option value="assumed">Assumed</option>
      </select></label>
      <label>Known on<input id="world-at" type="date" value={n.at} onChange={e=>patch({at:e.target.value})}/></label>
    </div>
    <label>Source or evidence<input id="world-source" value={n.source} maxLength={1200} placeholder="Record, owner or assumption"
      onChange={e=>patch({source:e.target.value})}/></label>
    <small>To simulate, enter a name, claim and source. Choose Observed for evidence or Assumed for a scenario. Unknown keeps the result unresolved.</small>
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

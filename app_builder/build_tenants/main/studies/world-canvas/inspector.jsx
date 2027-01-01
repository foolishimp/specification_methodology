import {directory,recordingsFor} from '../../code/observation/editor.mjs'
import {useState} from 'react'
import {ArrowUpRight,Cable,ChevronDown,Copy,Cuboid,FilePlus2,History,Layers,Trash2} from 'lucide-react'
import {connections,details,materialize,operationName,placements} from './candidate/machine.ts'
import {read} from './workspace.mjs'
import {resultFor} from './board.jsx'

function Field({field,node,name,change,blocked}) {
  const def=details(node.kind)
  const value=node.params[field.key]
  const suffix=field.key==='value'&&node.params.unit?' · '+node.params.unit:''
  const label=(field.label==='Value'||def.fields.length===1?name:name+' · '+field.label)+suffix
  function apply(input) {
    if(input.value!==value)change(field.key,input.value)
  }
  return <label className="input-line">
    <span>{label}</span>
    {field.options?<select value={value} disabled={blocked} onChange={e=>apply(e.target)}>
      {field.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>:
      <input defaultValue={value} type={field.type==='date'?'date':'text'} disabled={blocked}
        maxLength={field.maxLength??1200} inputMode={field.type==='decimal'?'decimal':'text'}
        onBlur={e=>apply(e.target)} onKeyDown={e=>{
          if(e.key==='Escape')e.currentTarget.value=value
          if(e.key==='Enter'||e.key==='Escape')e.currentTarget.blur()
        }}/>}
  </label>
}
function Bindings({app,unit,world,send,historic}) {
  const choices=connections(app,unit.id).filter(c=>c.sources.length)
  const outgoing=app.wires.filter(w=>w.source===unit.id)
  if(!choices.length&&!outgoing.length)return null
  return <div className="partition">
    <h3><Cable/>Connections</h3>
    {choices.map(c=>{
      const bound=app.wires.find(w=>w.target===unit.id&&w.node===c.node&&w.port===c.port)
      const selected=c.sources.findIndex(o=>o.source===bound?.source&&o.output===bound.output)
      return <label key={c.node+c.port}>{c.label}
        <select value={selected} disabled={historic} onChange={e=>{
          const source=c.sources[+e.target.value]
          if(!source)send({type:'unwire',id:unit.id,node:c.node,port:c.port})
          else send({type:'wire',wire:{source:source.source,output:source.output,target:unit.id,node:c.node,port:c.port}})
        }}>
          <option value="-1">Internal · {operationName(unit.model,world.nodes.find(n=>n.id===c.local))}</option>
          {c.sources.map((o,i)=><option key={i} value={i}>{o.label}</option>)}
        </select>
      </label>
    })}
    {outgoing.map(w=><button className="text-action" key={JSON.stringify(w)}
      onClick={()=>send({type:'activate',id:app.id,unit:w.target})}>
      Supplies {app.units.find(u=>u.id===w.target)?.name}<ArrowUpRight/></button>)}
  </div>
}
function Evidence({s,send}) {
  const {event,record,cursor}=read(s)
  if(!event)return null
  const steps=record.trace.steps
  const producers=placements(record.app,record.graph.routes[event.id])
  return <div className="partition">
    <h3><History/>Step {cursor.index+1} · {event.name}</h3>
    <div><small>Produced by {producers.map(u=>u.name+' · '+u.id+' · R'+u.model.revision).join(' › ')}</small></div>
    <b>{event.value}</b><p>{event.detail}</p>
    {event.at&&<small>Evidence date · {event.at}</small>}
    {event.inputs.map((id,i)=>{
      const index=steps.findIndex(e=>e.id===id)
      return index<0?null:<button className="text-action" key={i}
        onClick={()=>send({type:'seek',index})}>From {steps[index].name}<ArrowUpRight/></button>
    })}
  </div>
}
function Options({name,value,rows,current,change,option,children}){
  const [page,go]=useState(null)
  const start=page?.value===value?page.start:Math.floor((current??0)/16)*16
  return <select aria-label={name} value={value} onChange={e=>{
    const v=e.target.value
    if(v===':next'||v===':previous')go({value,start:start+(v===':next'?16:-16)})
    else {go(null);change(v)}
  }}>
    {children}
    {start>0&&<option value=":previous">Earlier choices</option>}
    {current!=null&&(current<start||current>=start+16)&&option(rows[current],current)}
    {rows.slice(start,start+16).map((row,i)=>option(row,i+start))}
    {start+16<rows.length&&<option value=":next">More choices</option>}
  </select>
}
export function Inspector({s,send,dialog,locate,stored}) {
  const {unit,app,record,cursor,historic}=read(s)
  const world=unit&&materialize(unit)
  const [list,setList]=useState(false)
  const history=recordingsFor(s.project,app)
  const runs=history?.list??[]
  const fields=world?.nodes.filter(n=>Object.keys(n.params).length)??[]
  const result=unit&&resultFor(unit,record,cursor?.index)
  const used=new Set()
  if(world){
    function mark(id) {
      if(used.has(id))return
      used.add(id)
      const n=world.nodes.find(n=>n.id===id)
      n?.inputs.forEach((from,idx)=>{
        if (!app.wires.some(w=>w.target===unit.id&&w.node===id&&w.port===idx)) mark(from)
      })
    }
    world.outputs.forEach(mark)
  }
  return <aside aria-label="Inspector">
    <div className="inspect-title">
      <h2><Layers/>Application</h2><small>Revision {app.revision}</small>
    </div>
    <div className="app-list">
      <Options name="Application" value={app.id} rows={s.project.apps} change={id=>locate(id)}
        current={directory(s.project.apps).ordinal(app.id)}
        option={a=><option key={a.id} value={a.id}>{a.name}</option>}/>
      <button aria-label="New app" title="New app" onClick={()=>dialog('new')}><FilePlus2/></button>
    </div>
    <div className="small-actions">
      <button disabled={!app.units.length} onClick={()=>dialog('duplicate')}><Copy/>Duplicate app</button>
      <button disabled={!app.units.length||historic} onClick={()=>dialog('model')}><Cuboid/>Save as model</button>
    </div>
    {runs.length>0&&<label className="history">Run
      <Options name="Run history" value={cursor?.run??-1} rows={runs} current={history.ordinal.get(cursor?.run)}
        change={v=>send({type:'history',index:+v})}
        option={({r,i},j)=><option key={i} value={i}>Run {j+1} · R{r.app.revision} · {r.trace.ok?'Complete':'Check inputs'}</option>}>
        <option value="-1">Current revision</option>
      </Options></label>}
    {historic&&<button className="notice" onClick={()=>send({type:'history',index:-1})}>Past revision · Return to current</button>}
    {stored&&record&&<p>Saved trace · unverified</p>}
    <button className="list-toggle" aria-expanded={list} onClick={()=>setList(!list)}>
      {app.units.length} model{app.units.length===1?'':'s'} · {app.wires.length} connection{app.wires.length===1?'':'s'}<ChevronDown/></button>
    {list&&app.units.map(u=><button key={u.id} className="text-action" onClick={()=>locate(app.id,u.id)}>
      {u.name}<ArrowUpRight/></button>)}
    {s.view==='timeline'&&<Evidence {...{s,send}}/>}
    {unit?<div key={unit.id} className="partition">
      <small>{unit.model.name} · R{unit.model.revision} · {unit.id}</small>
      <div className="unit-title"><h2>{unit.name}</h2>
        {!historic&&<button aria-label="Remove model" title="Remove model" onClick={()=>send({type:'remove',id:unit.id})}><Trash2/></button>}
      </div>
      <p>{world.purpose}</p>
      {result&&<div className={'output '+result.status}><span>{result.name}</span>
        <strong>{result.value}</strong></div>}
      <Bindings {...{app,unit,world,send,historic}}/>
      {fields.length>0&&<div className="partition">
        <h3>Inputs</h3>
        {fields.filter(n=>used.has(n.id)).map(n=>details(n.kind).fields.filter(f=>f.key!=='unit'||!details(n.kind).fixedUnit).map(field=>
          <Field key={JSON.stringify([n.id,field.key,n.params[field.key]])} field={field} node={n} name={operationName(unit.model,n)} blocked={historic}
            change={(key,value)=>send({type:'input',id:unit.id,node:n.id,key,value})}/>))}
        <small>Edits are local assumptions.</small>
      </div>}
      <details open={s.view==='systems'} className="partition">
        <summary>Operations &amp; evidence · {world.nodes.length}</summary>
        {world.nodes.map(n=>{
          const d=details(n.kind)
          const idx=record?.trace.steps.findIndex(e=>e.id===record.graph.address[unit.id][n.id])
          return <div className="operation" key={n.id}>
            <b>{operationName(unit.model,n)}</b><small>{n.kind}</small>
            <p>{d.meaning}</p><small>{n.basis} · {n.source||'No source'} · {d.owner}</small>
            {!used.has(n.id)&&<small>Replaced by an external input</small>}
            {idx>=0&&<button className="text-action" onClick={()=>send({type:'seek',index:idx})}>Step {idx+1}<ArrowUpRight/></button>}
          </div>
        })}
      </details>
      <button className="text-action" disabled={historic} onClick={()=>dialog('rename')}>Rename instance</button>
    </div>:<p>Choose a model in the build tray to start this application.</p>}
    {s.view!=='timeline'&&<Evidence {...{s,send}}/>}
    {record?.trace.issues.map((issue,i)=><p className="notice" key={i}>{issue}</p>)}
  </aside>
}

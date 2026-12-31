import React,{useState,useRef,useMemo,useLayoutEffect} from 'react'
import {createPortal} from 'react-dom'
import {ArrowLeft,ArrowUp,ArrowUpRight,ChevronRight,Compass,Map as Mini,Pin,Radio,Users,Minus,Plus,X,GripVertical,Settings2,PanelsTopLeft,Trash2} from 'lucide-react'
import {clamp} from './geometry.mjs'
import {subject,getPlace} from './navigation.mjs'
import {fresh,titles,ids,docks,readWorkspace,storeWorkspace,capturePin,resolvePin,arrange} from './workspace.mjs'

const icons={location:Compass,pins:Pin,mini:Mini,activity:Radio,crew:Users}
export function useWorkspace(d,world){
  const [data,set]=useState(()=>readWorkspace(d,world))
  const [events,log]=useState([])
  const phone=useRef()
  function record(text){log(previous=>[text,...previous].slice(0,24))}
  const resolved=useMemo(()=>data.pins.map(pin=>resolvePin(d,world,pin)),[data.pins,world,d])
  function save(patch){
    const next={...data,...patch}
    set({...next,notice:storeWorkspace(d,next)})
  }
  return {...data,phone,record,events,save,resolved}
}
export function workspaceActions(h,prefs,setPrefs,open,report){
  const current={...h.current,mini:prefs.mini,scope:prefs.scope}
  const panes=current.panes
  function apply(next,extra={}){
    h.save({current:next,...extra})
    if(next.mini!==prefs.mini||next.scope!==prefs.scope)setPrefs({...prefs,mini:next.mini,scope:next.scope})
  }
  function change(id,patch,extra={}){
    const {on,...rest}=patch
    const item={...panes[id],...rest}
    if(on!==undefined)item.on=on
    const next={...current,active:id,panes:{...panes,[id]:item}}
    if(id==='mini'&&on!==undefined)next.mini=on?'open':'closed'
    apply(next,extra)
  }
  function mini(next){
    const item=panes.mini
    apply({...current,mini:next.mini,scope:next.scope,active:'mini',
      panes:{...panes,mini:{...item,fold:false}}})
  }
  function pin(v,title){
    if(h.pins.length>=20)return report('Remove an observation to make space for another')
    const snapshot=capturePin(v)
    const same=p=>JSON.stringify(p)===JSON.stringify(snapshot)
    change('pins',{on:true,fold:false},{pins:[snapshot,...h.pins.filter(p=>!same(p))]})
    h.record('Pinned · '+title)
  }
  return {...h,current,panes,change,apply,mini,pin,open}
}

function Contents({id,h,d,state,send,jump,plot,find}){
  const v=state.visit
  if(id==='mini')return plot
  if(id==='location')return <>
    <div className="hLinks">
      <button disabled={!state.back.length} onClick={()=>send({type:'back'})}><ArrowLeft/>Go back</button>
      <button disabled={!v.path.length} onClick={()=>send({type:'up'})}><ArrowUp/>Parent</button>
    </div>
    {v.path.map((step,i)=><button className="hCrumb" key={i} onClick={()=>send({type:'up',depth:i})}>
      <ChevronRight/>{d.nodes[step.surface].title}</button>)}
    <strong>{d.nodes[v.surface].title}</strong>
    <small>{getPlace(d,v)?.title||subject(d,v).title} · {v.overlay}</small>
  </>
  if(id==='pins')return <>
    {h.notice&&<small>{h.notice}</small>}
    {!h.pins.length&&<small>Choose Pin observation in the inspector to keep a frozen reading here.</small>}
    {h.resolved.map(({result,title,route,context,source,primary,pin,subject:original},i)=>
      <div className="hReading" key={JSON.stringify(pin)}>
        <small>Frozen · {pin.overlay}{primary?' · primary reading':''}</small>
        <strong>{title}</strong>
        <b>{result.value}</b>
        <small className="hStanding">{result.standing}</small>
        <small>{route}</small>
        {context&&<small>{context.summary}</small>}
        <details><summary>Source and path</summary>
          <small>{original} · {source}</small>
          <code>{[...JSON.parse(pin.frame),pin.pick].filter(Boolean).join(' / ')||'All worlds'}</code>
          {pin.edge&&<small>Via {pin.edge}</small>}
          {context?.rows?.map(([k,val],j)=><small key={j}>{k} · {val}</small>)}
        </details>
        <div className="hLinks">
          <button title="Visit with current trial" onClick={()=>jump(pin)}>Visit place <ArrowUpRight/></button>
          <button aria-label={'Remove observation '+title} onClick={()=>h.save({pins:h.pins.filter((_,j)=>i!==j)})}><Trash2/></button>
        </div>
      </div>)}
  </>
  if(id==='activity')return <>
    <div className="hLinks"><button onClick={find}>Find place</button><button onClick={()=>send({type:'find',id:d.root})}>Overview</button></div>
    <small>This session · newest first</small>
    {!h.events.length&&<small>Visits and trial changes will appear here.</small>}
    {h.events.map((text,i)=><div className="hEvent" key={i}>{text}</div>)}
  </>
  return <div className="hCrew"><strong>Copilot · disconnected</strong>
    <small>Agent 1 · vacant</small><small>Agent 2 · vacant</small><small>Reserved space only. No chat or execution.</small></div>
}

function Pane({id,h,rect,stacked,selected,keys,onStart,children}){
  const pane=h.panes[id],name=titles[id],Icon=icons[id]
  const patch=values=>h.change(id,values)
  return <div className="hPane" role="region" aria-label={name+' instrument'} tabIndex={0}
    data-instrument={id} data-dock={pane.dock} data-fold={pane.fold} style={rect}>
    <div className="hBar">
      {stacked&&keys.length>1?<select aria-label="Visible instrument" value={selected}
        onChange={e=>h.change(e.target.value,{fold:false})}>
        {keys.map(k=><option value={k} key={k}>{titles[k]}</option>)}</select>:
        <div className="hHandle" onPointerDown={e=>onStart(e,id,false)}>
          {!stacked&&<GripVertical/>}<Icon/>{name}
        </div>}
      <button aria-label={'Position '+name} title="Position and size" onClick={()=>h.open(id)}><Settings2/></button>
      <button aria-label={(pane.fold?'Expand ':'Collapse ')+name} onClick={()=>patch({fold:!pane.fold})}>{pane.fold?<Plus/>:<Minus/>}</button>
      <button aria-label={'Hide '+name} onClick={()=>patch({on:false})}><X/></button>
    </div>
    {!pane.fold&&<div key={id==='pins'?JSON.stringify(h.pins[0]):id} className="hBody" tabIndex={0} role="group" aria-label={name+' contents'}>{children}</div>}
    {!pane.fold&&!stacked&&<div className="hGrip" aria-hidden="true" onPointerDown={e=>onStart(e,id,true)}/>}
  </div>
}

export function Desk(props){
  const {h,plot}=props
  const zone=useRef(), drag=useRef()
  const [size,measure]=useState({w:0,h:0})
  const [draft,preview]=useState(null)
  useLayoutEffect(()=>{
    const el=zone.current
    const resize=()=>{drag.current=null;preview(null);measure({w:el.clientWidth,h:el.clientHeight})}
    resize()
    const cancel=()=>{drag.current=null;preview(null)}
    window.addEventListener('blur',cancel)
    const ro=new ResizeObserver(resize)
    ro.observe(el)
    return ()=>{ro.disconnect();window.removeEventListener('blur',cancel)}
  },[])
  const panes=draft?{...h.panes,[draft.id]:draft.pane}:h.panes
  const native=panes.mini.dock==='Map'&&!ids.some(k=>k!=='mini'&&panes[k].on)
  const keys=ids.filter(k=>k==='mini'?plot&&!native:panes[k].on)
  const selected=keys.includes(h.current.active)?h.current.active:keys[0]
  const slim=size.w<580||size.h<235
  const priority=draft?.id??(panes[selected]?.dock==='Float'?selected:null)
  const boxes=slim?null:arrange(panes,keys,size.w,size.h,priority)
  const stacked=!boxes
  function start(e,id,resize){
    if(stacked||drag.current||e.button!==0)return
    e.preventDefault()
    zone.current.setPointerCapture(e.pointerId)
    drag.current={pointer:e.pointerId,id,resize,x:e.clientX,y:e.clientY,base:boxes[id],pane:panes[id]}
  }
  function move(e){
    const a=drag.current
    if(!a||a.pointer!==e.pointerId)return
    const {base:b,id}=a,dx=e.clientX-a.x,dy=e.clientY-a.y
    const patch=a.resize?{w:clamp(b.width+dx,210,Math.min(480,size.w)),h:clamp(b.height+dy,144,Math.min(600,size.h))}:
      {dock:'Float',x:clamp(b.left+dx,0,size.w-b.width),y:clamp(b.top+dy,0,size.h-b.height)}
    const pane={...a.pane,...patch}
    if(arrange({...panes,[id]:pane},keys,size.w,size.h,id)){
      a.next=pane
      preview({id,pane})
    }
  }
  function stop(e){
    const a=drag.current
    if(a?.pointer!==e.pointerId)return
    drag.current=null
    preview(null)
    if(e.type==='pointerup'&&a.next){
      const {x,y,w,h:height,dock}=a.next
      h.change(a.id,{x,y,w,h:height,dock})
    }
  }
  const children=selected&&(stacked?[selected]:keys).map(id=>
    <Pane key={id} {...{id,h,stacked,selected,keys}} onStart={start}
      rect={boxes?.[id]}><Contents {...props} id={id}/></Pane>)
  return <>
    {native&&plot&&<div className="miniDock homePlot">{plot}</div>}
    <div ref={zone} className="hZone" onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}>
      {stacked&&h.phone.current?createPortal(children,h.phone.current):children}
    </div>
  </>
}

export function HudSettings({h,focus,close,map}){
  const [name,type]=useState(''),[edit,choose]=useState(focus),[remove,ask]=useState(null)
  const [message,note]=useState('')
  const settings=h.current
  function reveal(id){
    if(id==='mini')map()
    h.change(id,{on:true,fold:false,...(id==='mini'&&h.panes.mini.dock==='Map'?{dock:'Right'}:{})})
    close()
  }
  function save(e){
    e.preventDefault()
    if(!name.trim())return note('Enter a layout name.')
    if(h.layouts.some(l=>l.name===name.trim()))return note('That name is already in use.')
    if(h.layouts.length>=12)return note('Remove one of the twelve layouts first.')
    h.save({layouts:[...h.layouts,{name:name.trim(),settings}]})
    note('Saved '+name.trim())
    type('')
  }
  return <div className="hSettings">
    <p>Choose instruments. Drag a title or resize from the corner. Small windows use a single tray above the inspector.</p>
    {h.notice&&<p role="status">{h.notice}</p>}
    {ids.map(id=>{
      const pane=h.panes[id],label=titles[id],Icon=icons[id]
      const on=id==='mini'?settings.mini==='open':pane.on
      const update=patch=>h.change(id,patch)
      return <div key={id} className="hRow">
        <div>
          <button className="hShow" onClick={()=>reveal(id)}><Icon/>{label}{id==='pins'?' · '+h.pins.length:''}</button>
          <button aria-label={'Configure '+label} aria-expanded={edit===id} onClick={()=>choose(id===edit?null:id)}><Settings2/></button>
          <button className="hToggle" aria-label={(on?'Turn off ':'Show ')+label} aria-pressed={on}
            onClick={()=>on?update({on:false}):reveal(id)}>{on?'On':id==='mini'&&settings.mini==='auto'?'Auto':'Off'}</button>
        </div>
        {edit===id&&<div className="hEdit">
          <label>Position<select aria-label={label+' position'} value={pane.dock} onChange={e=>update({dock:e.target.value})}>
            {(id==='mini'?['Map',...docks]:docks).map(k=><option key={k} value={k}>{k==='Map'?'Map corner':k==='Float'?'Floating':'Dock '+k.toLowerCase()}</option>)}
          </select></label>
          {pane.dock==='Float'&&<label>Move<select aria-label={label+' corner'} value="" onChange={e=>{
            const corner=e.target.value
            update({x:corner.includes('right')?10000:0,y:corner.includes('Bottom')?10000:0})
          }}><option value="" disabled>To corner…</option>
            {['Top left','Top right','Bottom left','Bottom right'].map(k=><option key={k}>{k}</option>)}</select></label>}
          {pane.dock!=='Map'&&<label>Size<select aria-label={label+' size'} value="" onChange={e=>{
            const [w,height]=e.target.value.split(',').map(Number)
            update({w,h:height})
          }}><option value="" disabled>{Math.round(pane.w)} × {Math.round(pane.h)}</option>
            <option value="224,205">Compact</option><option value="280,285">Standard</option><option value="352,375">Large</option></select></label>}
          {id==='mini'&&<button onClick={()=>h.apply({...settings,mini:'auto',scope:'auto'})}>Automatic at depth</button>}
        </div>}
      </div>
    })}
    <div className="hSection"><strong>My HUD layouts</strong>
      <button onClick={()=>{h.apply(fresh());note('Default instrument positions restored. Pins and named layouts kept.')}}>Reset HUD</button>
    </div>
    <small>Local to this browser · includes minimap settings. Pins stay with you across layouts.</small>
    <form onSubmit={save}><input value={name} onChange={e=>type(e.target.value)} aria-label="HUD layout name" maxLength={32} placeholder="Layout name"/>
      <button>Save layout</button></form>
    {message&&<small role="status">{message}</small>}
    {h.layouts.map(({name,settings},i)=><div className="hSaved" key={name}>
      {remove===name?<>
        <span>Delete “{name}” in this browser?</span><button onClick={()=>ask(null)}>Cancel</button>
        <button onClick={()=>{h.save({layouts:h.layouts.filter((_,j)=>i!==j)});ask(null)}}>Confirm</button>
      </>:<>
        <button aria-label={'Recall layout '+name} onClick={()=>{h.apply(settings);close()}}><PanelsTopLeft/>{name}</button>
        <button aria-label={'Delete layout '+name} onClick={()=>ask(name)}><Trash2/></button>
      </>}
    </div>)}
    <button className="line" onClick={close}>Done</button>
  </div>
}

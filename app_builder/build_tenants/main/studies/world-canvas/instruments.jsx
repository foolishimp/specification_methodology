import {useRef,useState} from 'react'
import {Activity,Boxes,Crosshair,Expand,Eye,Grip,GripVertical,Map as MapIcon,MapPin,Minus,PanelRightOpen,Plus,WifiOff,SquareArrowOutUpRight,SquareSplitHorizontal,X} from 'lucide-react'
import {read} from './workspace.mjs'
import {placements} from './candidate/machine.ts'
import {editLayouts} from './places.mjs'
import {recordingsFor} from '../../code/observation/editor.mjs'
import policy from '../../design/editor/controls.json' with {type:'json'}

export function runCaption(s){
  const {app,cursor,event}=read(s)
  if(!event)return 'Draft · No run selected'
  const ordinal=recordingsFor(s.project,app).ordinal.get(cursor.run)
  return 'Recorded simulation · Run '+(ordinal+1)+' · Step '+(cursor.index+1)+' · '+event.name+' · '+event.value
}

const {instruments}=policy.rules
const icons={Location:MapPin,Activity,Minimap:MapIcon,Areas:Boxes,Observations:Eye,Copilot:WifiOff}
const clamp=(n,max)=>Math.max(0,Math.min(n,max))
export function Floating({dock,setDock,children,label='Instruments',variant='',name,front,raise}) {
  const panel=useRef(null),drag=useRef(null)
  const {left,wide,x,y,width,height,collapsed}=dock
  const style={width,height:collapsed?undefined:height,zIndex:front?4:undefined}
  if(x!=null&&y!=null)Object.assign(style,{right:'auto',
    left:'calc(8px + (100% - 16px) * '+x+')',top:'calc(8px + (100% - 58px) * '+y+')',
    transform:'translate('+(-100*x)+'%,'+(-100*y)+'%)'})
  function measure(resize){
    const box=panel.current.getBoundingClientRect(),bounds=panel.current.parentNode.getBoundingClientRect()
    return {dock,box,bounds,resize}
  }
  function start(e){
    const grip=e.target.closest('[data-grip]')
    if(!e.isPrimary||e.button!==0||!grip)return
    drag.current={...measure(grip.hasAttribute('data-size')),id:e.pointerId,x:e.clientX,y:e.clientY}
    grip.focus({preventScroll:true})
    panel.current.setPointerCapture(e.pointerId)
    e.preventDefault()
  }
  function adjust(g,dx,dy){
    const {box,bounds}=g
    const w=bounds.width-16,h=bounds.height-58
    const width=g.resize?Math.max(236,clamp(box.width+dx,w)):box.width
    const height=g.resize?Math.max(100,clamp(box.height+dy,h)):box.height
    setDock({...g.dock,...g.resize&&{width,height},
      x:clamp((box.left-bounds.left-8+(g.resize?0:dx))/Math.max(1,w-width),1),
      y:clamp((box.top-bounds.top-8+(g.resize?0:dy))/Math.max(1,h-height),1)})
  }
  function cancel(){
    if(drag.current)setDock(drag.current.dock)
    drag.current=null
  }
  function keyboard(e){
    if(e.key==='Escape'&&drag.current){
      e.preventDefault();e.stopPropagation();cancel()
      return
    }
    const grip=e.target.closest('[data-grip]')
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(!grip||!d||drag.current)return
    e.preventDefault();e.stopPropagation()
    const step=e.shiftKey?1:12
    adjust(measure(grip.hasAttribute('data-size')),d[0]*step,d[1]*step)
  }
  return <section ref={panel} aria-label={label} style={style}
    className={'instruments '+variant+' '+(left?'left ':'')+(wide?'wide':'')} onPointerDown={start}
    onPointerDownCapture={raise} onFocusCapture={raise} onKeyDown={keyboard}
    onPointerMove={e=>{
      const g=drag.current
      if(g?.id===e.pointerId)adjust(g,e.clientX-g.x,e.clientY-g.y)
    }}
    onPointerCancel={cancel} onLostPointerCapture={cancel}
    onPointerUp={e=>{if(drag.current?.id===e.pointerId)drag.current=null}}>
    {children}
    {!collapsed&&(name?<button data-grip="" data-size="" className="hud-size" title="Drag or use arrows to resize"
      aria-label={'Resize '+name} onClick={()=>setDock({...dock,width:undefined,height:undefined})}><Grip/></button>:
      <span data-grip="" data-size="" className="hud-size" title="Drag to resize"><Grip/></span>)}
  </section>
}

function Inspection({snapshot,close,visits}){
  const {v,selection,producer,caption,scope,pane,work,bytes,choices}=snapshot
  const {camera,detailMode,hud,mode,tuning}=v.pose
  const {models,revision,context,owner}=policy.rules
  const inputs=[
    ['subject','Subject',<>
      <p>{v.app} R{v.revision} · {selection?'Selected '+selection:'No selection'}</p>
      {producer&&<p>Produced by {producer}</p>}
      <p>{caption}</p>
    </>],
    ['camera','Camera',<>
      {!!v.path.length&&<p>Looking at {v.title}</p>}
      {choices.map(({id,trail,choice})=><p key={id}>{choice} · {trail}</p>)}
      <p>{Math.round(camera.k*100)}% · {tuning.scope==='pointer'?'Under pointer':'Canvas'} · {detailMode}</p>
      <p>Centre {Math.round(camera.x)}, {Math.round(camera.y)}</p>
    </>],
    ['layout','Workspace',<>
      <p>Pane {pane} · {v.view==='systems'?'Systems':'World'} · {mode==='map'?'Map':'List'}</p>
      <p>{hud.join(' · ')||'No instruments'}</p>
    </>],
    ['access','Visible window',<>
      <p>{scope}</p>
      <p>{work.cells} cells · {work.rows} rows · {bytes} B</p>
    </>]
  ]
  return <section className="reflection" aria-label="Captured visit">
    <small>{owner} · {context}</small>
    <h3>{revision}</h3>
    <p>Captured visit · Stays fixed as you navigate.</p>
    <button onClick={()=>{if(visits.visit(v))close()}}>Return to visit</button>
    <button onClick={close}>Close inspection</button>
    {visits.issue&&<p role="status">{visits.issue}</p>}
    {inputs.map(([role,title,reading])=><div key={role}>
      <h3>{title} <code>{models[role]}</code></h3>
      {reading}
    </div>)}
    <details>
      <summary>Control sources</summary>
      <p>{models.application} · SHA-256</p>
      {Object.entries(policy.inputs).map(([name,digest])=><p key={name}>
        {name}.lean <code>{digest}</code>
      </p>)}
    </details>
  </section>
}

function Layouts({layouts,setLayouts,hud,dock,widgets,apply}){
  const [title,type]=useState('')
  const [notice,report]=useState('')
  function change(name,layout){
    if(layout&&layouts.some(row=>row.name===name))return report('Choose a different name.')
    if(layout&&layouts.length>=policy.rules.layoutLimit)return report('Forget a layout to make room.')
    try{
      setLayouts(editLayouts(name,layout))
      if(layout)type('')
      report(layout?'Saved in this browser.':'Layout forgotten.')
    }catch{report('Cannot change HUD layouts. Check private storage.')}
  }
  return <details className="hud-layouts">
    <summary>HUD layouts</summary>
    <p>Reuse instruments and their positions in any pane. Keep the current view and time.</p>
    {layouts.map(row=><div key={row.name}>
      <button aria-label={'Use layout '+row.name} onClick={()=>{apply(row);report('Using '+row.name+'.')}}>{row.name}</button>
      <button aria-label={'Forget layout '+row.name} title="Forget layout" onClick={()=>change(row.name)}><X/></button>
    </div>)}
    <form onSubmit={e=>{e.preventDefault();change(title.trim(),{hud,dock,widgets})}}>
      <input aria-label="HUD layout name" placeholder="Layout name" value={title} maxLength={80} onChange={e=>type(e.target.value)}/>
      <button disabled={!title.trim()}>Save layout</button>
    </form>
    {notice&&<p role="status">{notice}</p>}
  </details>
}

function VisitRows({rows,visit,forget}){
  if(!rows.length)return null
  const label=forget?'Kept subjects':'Recent visits'
  return <section className="kept" aria-label={label}>
    <b>{label}</b>
    {rows.map((v,i)=><div key={i}>
      <button onClick={()=>visit(v)}>{!forget&&'Revisit '}{v.title}
        <small>R{v.revision} · {v.cursor?'Step '+(v.cursor.index+1):'Draft'} · {Math.round(v.pose.camera.k*100)}%</small>
      </button>
      {forget&&<button aria-label={'Forget '+v.title} onClick={()=>forget(v)}><X/></button>}
    </div>)}
  </section>
}

function Areas({levels,regionDetail,query,search}){
  const match=query.trim().toLowerCase()
  const rows=[...levels.values()].filter(({r,app})=>
    (app.name+' '+r.trail+' '+r.key).toLowerCase().includes(match))
  return <section className="regional" aria-label="Regional detail">
    <p>Focus opens one branch. Use Maximum on other paths to compare them.</p>
    <input type="search" aria-label="Find a region" placeholder="Search names or paths" value={query}
      onChange={e=>search(e.target.value)}/>
    {!rows.length&&<p>{levels.size?'No matching path in this view.':'Zoom in to see individual placements.'}</p>}
    {rows.map(({id,r,app,choice,inherited,open,ancestors})=><div className="area-row" key={id}>
      <div><small>{r.path.length>1?r.path.slice(0,-1).map(u=>u.name).join(' › '):app.name}</small>
        <strong>{r.unit.name}</strong></div>
      <span className="exposed">{open&&ancestors.every(a=>a.open)?'Open':'Compact'}</span>
      <select aria-label={r.trail+' · '+r.key} value={choice??'Inherit'} onChange={e=>regionDetail(id,e.target.value)}>
        <option value="Inherit">Inherit · {inherited}</option>
        {choice==='Overview'&&<option>Overview</option>}
        <option>Minimal</option><option>Automatic</option><option>Maximum</option>
      </select>
      <button aria-label={'Focus '+r.trail} title={'Focus '+r.trail}
        onClick={()=>regionDetail(id,'Focus')}><Crosshair/>Focus</button>
    </div>)}
    <button className="clear" onClick={()=>regionDetail(null,'Clear')}>Clear area choices</button>
  </section>
}

export function Instruments({hud,setHud,tray,showTray,raised,raise,widgets,setWidgets,compact,dock,setDock,motion,setMotion,detailMode,setDetailMode,answer,cam,scope,s,
  inspect,frame,peer,here,visits,question,setQuestion,path,zoomInto,locate,levels,regionDetail,layouts,setLayouts}){
  const [query,search]=useState('')
  const [snapshot,show]=useState(null)
  const {left:side,wide}=dock
  const {app,unit,record,event}=read(s)
  const {view,window:w}=answer
  const floating=hud.filter(name=>!compact&&widgets[name])
  if(!tray&&!floating.length)return answer.limited||view.kind==='summary'?
    <div className="scope-note">{scope} · Local area only</div>:null
  function toggle(name){
    setHud(hud.includes(name)?hud.filter(x=>x!==name):[...hud,name])
    raise(!compact&&widgets[name]&&!hud.includes(name)?name:'tray')
  }
  function detach(name){
    const i=floating.length
    setWidgets({...widgets,[name]:{left:true,wide:false,x:Math.floor(i/2)*.28,y:i%2,collapsed:false}})
    raise(name)
  }
  function attach(name){
    const next={...widgets}
    delete next[name]
    setWidgets(next)
    showTray(true)
    raise('tray')
  }
  const owner=path.length?[...levels.values()].find(row=>row.r===path[0])?.app:app
  const prompt=event?'What produced '+event.name+'?':'What am I inspecting?'
  function inspectHere(){
    const producer=event&&placements(record.app,record.graph.routes[event.id]).map(u=>u.name).join(' › ')
    const choices=[...levels.values()].filter(row=>row.choice).map(({id,r,choice})=>({id,trail:r.trail,choice}))
    show({v:here(),selection:unit?.name,producer,caption:runCaption(s),scope,pane:peer||'A',
      work:answer.work,bytes:answer.bytes,choices})
  }
  const content={
    Location:<>
      <b>{owner.name} · R{owner.revision}</b>
      {path.length?<div className="breadcrumbs">{path.map((r,i)=><span key={r.key}>{i>0&&' › '}
        <button aria-label={'Go to '+r.trail} onClick={()=>zoomInto(r)}>{r.unit.name}</button>
      </span>)}</div>:<p>{unit?.name??app.name}</p>}
      <p>{scope} · {Math.round(cam.k*100)}% · {answer.work.rows} rows · {answer.bytes} B</p>
      <button onClick={frame}>Return to overview</button>
      <button onClick={visits.keep}>Keep subject</button>
      <VisitRows rows={visits.kept} visit={visits.visit} forget={visits.forget}/>
    </>,
    Activity:<>
      <p>{runCaption(s)}</p>
      <VisitRows rows={visits.saved.trail.slice(-6).reverse()} visit={visits.visit}/>
    </>,
    Minimap:<>
      <p>{scope}</p>
      <div className="mini" role="group" aria-label="Current window">
        {view.items.map(p=>{
          const x=p.px??(p.x+(p.w-1)/2)*256,y=p.py??(p.y+(p.h-1)/2)*192
          const name=p.id?p.name+' · '+p.id:p.count+' centres at '+p.x+', '+p.y
          return <button key={p.id??[p.x,p.y].join(',')} title={name} aria-label={'Centre on '+name}
            aria-pressed={!!p.id&&unit?.id===p.id} style={{left:((x/256-w.x+.5)*100/w.w)+'%',top:((y/192-w.y+.5)*100/w.h)+'%'}}
            onClick={()=>locate({x,y})}>{p.count??'●'}</button>
        })}
      </div>
    </>,
    Areas:<Areas {...{levels,regionDetail,query,search}}/>,
    Observations:<>
      <p>{unit?.model.name} · Definition R{unit?.model.revision} · {unit?.id}</p>
      <p>{event?'Recorded simulation · '+event.name+' · '+event.value:'Hypothetical input · Run to compare'}</p>
      {record&&<p>Source · {record.app.id} R{record.app.revision} · {event.id}</p>}
      {!peer&&<>
        <label>Question<input value={question} maxLength={240} placeholder={prompt}
          onChange={e=>setQuestion(e.target.value)}/></label>
        <button disabled={!event||!inspect} onClick={()=>inspect(question.trim()||prompt)}>Pin observation</button>
        {!event?<p>Run the app to pin a recorded answer.</p>:!inspect&&<p>Close a comparison to make room for a pin.</p>}
      </>}
    </>,
    Copilot:<p>Copilot disconnected · No data sent</p>
  }
  return <>
    {tray&&<Floating {...{dock,setDock}} variant="tray" front={raised==='tray'} raise={()=>raise('tray')}>
      <div className="hud-head">
        <strong data-grip="" title="Drag to move"><GripVertical/>Canvas HUD</strong>
        <button aria-label="Move" title="Switch sides" onClick={()=>setDock({left:!side,wide})}><SquareSplitHorizontal/></button>
        <button aria-label="Resize" title="Switch width" onClick={()=>setDock({left:side,wide:!wide})}><Expand/></button>
        <button aria-label="Hide" title="Hide tray" onClick={()=>showTray(false)}><X/></button>
      </div>
      {snapshot?<div className="hud-body" key="inspection">
        <Inspection snapshot={snapshot} visits={visits} close={()=>show(null)}/>
      </div>:<div className="hud-body" key="controls">
        <div className="hud-menu">{instruments.map(name=>{
          const Icon=icons[name]
          return <button key={name} aria-pressed={hud.includes(name)} onClick={()=>toggle(name)}><Icon/>{name}</button>
        })}</div>
        <div className="hud-options">
          <label>Motion<select value={motion} onChange={e=>setMotion(e.target.value)}>
            {['Automatic','Instant','Smooth'].map(m=><option key={m}>{m}</option>)}</select></label>
          <label>Detail<select value={detailMode} onChange={e=>setDetailMode(e.target.value)}>
            {['Automatic','Overview','Minimal','Hold','Maximum'].map(m=><option key={m}>{m}</option>)}</select></label>
        </div>
        <button className="inspect-here" onClick={inspectHere}>Inspect this canvas</button>
        <Layouts {...{layouts,setLayouts,hud,dock,widgets}} apply={row=>{
          setHud(row.hud);setDock(row.dock);setWidgets(row.widgets??{});raise('tray')
        }}/>
        {hud.filter(name=>!floating.includes(name)).map(name=><section key={name} className="hud-card">
          <h3>{name}{!compact&&<button aria-label={'Detach '+name} title={'Detach '+name}
            onClick={()=>detach(name)}><SquareArrowOutUpRight/></button>}</h3>
          {content[name]}
        </section>)}
        <button className="clear" onClick={()=>{
          setMotion('Automatic');setDetailMode('Automatic');setDock({left:false,wide:false});setWidgets({});setHud(['Location']);search('')
        }}>Reset HUD</button>
      </div>}
    </Floating>}
    {floating.map(name=>{
      const pose=widgets[name],save=next=>setWidgets({...widgets,[name]:next})
      const action=(pose.collapsed?'Expand ':'Collapse ')+name
      const Icon=icons[name]
      return <Floating key={name} dock={pose} setDock={save} label={name+' instrument'} name={name}
        variant={'widget'+(pose.collapsed?' collapsed':'')} front={raised===name} raise={()=>raise(name)}>
        <div className="hud-head">
          <button data-grip="" aria-label={'Move '+name} title="Drag or use arrows to move"
            onClick={()=>save({...pose,x:pose.x>.5?0:1})}><Icon/>{name}</button>
          <button aria-label={action} title={action} onClick={()=>save({...pose,collapsed:!pose.collapsed})}>
            {pose.collapsed?<Plus/>:<Minus/>}
          </button>
          <button aria-label={'Dock '+name} title={'Dock '+name} onClick={()=>attach(name)}><PanelRightOpen/></button>
          <button aria-label={'Hide '+name} title={'Hide '+name} onClick={()=>toggle(name)}><X/></button>
        </div>
        {!pose.collapsed&&<div className="hud-body">{content[name]}</div>}
      </Floating>
    })}
  </>
}

import {useRef} from 'react'
import {Grip,GripVertical,X} from 'lucide-react'
import {read} from './workspace.mjs'
import {recordingsFor} from '../../code/observation/editor.mjs'
import {areaKey} from './navigation.mjs'

export function runCaption(s){
  const {app,cursor,event}=read(s)
  if(!event)return 'Draft · No run selected'
  const ordinal=recordingsFor(s.project,app).ordinal.get(cursor.run)
  return 'Recorded simulation · Run '+(ordinal+1)+' · Step '+(cursor.index+1)+' · '+event.name+' · '+event.value
}

const instruments=['Location','Activity','Minimap','Areas','Observations','Copilot']
const clamp=(n,max)=>Math.max(0,Math.min(n,max))
export function Floating({dock,setDock,children,label='Instruments',variant=''}) {
  const panel=useRef(null),drag=useRef(null)
  const {left,wide,x,y,width,height}=dock
  const style={width,height}
  if(x!=null&&y!=null)Object.assign(style,{right:'auto',
    left:'calc(8px + (100% - 16px) * '+x+')',top:'calc(8px + (100% - 58px) * '+y+')',
    transform:'translate('+(-100*x)+'%,'+(-100*y)+'%)'})
  function start(e){
    if(!e.isPrimary||e.button!==0||!e.target.closest('[data-grip]'))return
    const box=panel.current.getBoundingClientRect(),bounds=panel.current.parentNode.getBoundingClientRect()
    drag.current={dock,box,bounds,id:e.pointerId,x:e.clientX,y:e.clientY,resize:!!e.target.closest('[data-size]')}
    panel.current.setPointerCapture(e.pointerId)
    e.preventDefault()
  }
  function move(e){
    const g=drag.current
    if(!g||g.id!==e.pointerId)return
    const {box,bounds}=g
    const dx=e.clientX-g.x,dy=e.clientY-g.y
    const w=bounds.width-16,h=bounds.height-58
    const width=g.resize?Math.max(236,clamp(box.width+dx,w)):box.width
    const height=g.resize?Math.max(100,clamp(box.height+dy,h)):box.height
    setDock({...g.dock,...g.resize&&{width,height},
      x:clamp((box.left-bounds.left-8+(g.resize?0:dx))/Math.max(1,w-width),1),
      y:clamp((box.top-bounds.top-8+(g.resize?0:dy))/Math.max(1,h-height),1)})
  }
  return <section ref={panel} aria-label={label} style={style}
    className={'instruments '+variant+' '+(left?'left ':'')+(wide?'wide':'')} onPointerDown={start} onPointerMove={move}
    onPointerCancel={()=>{if(drag.current)setDock(drag.current.dock);drag.current=null}}
    onPointerUp={()=>{drag.current=null}} onLostPointerCapture={()=>{drag.current=null}}>
    {children}
    <span data-grip="" data-size="" className="hud-size" title="Drag to resize"><Grip/></span>
  </section>
}

export function Instruments({hud,setHud,dock,setDock,motion,setMotion,detailMode,setDetailMode,answer,cam,scope,s,
  inspect,frame,peer,visits,question,setQuestion,current,locate,areas,setAreas,apps}){
  const {left:side,wide}=dock
  const {app,unit,record,event}=read(s)
  const {view,window:w}=answer
  if(!hud.length)return answer.limited||view.kind==='summary'?
    <div className="scope-note">{scope} · Local area only</div>:null
  const toggle=name=>setHud(hud.includes(name)?hud.filter(x=>x!==name):[...hud,name])
  const subject=current?.trail??unit?.name??app.name
  const prompt=event?'What produced '+event.name+'?':'What am I inspecting?'
  return <Floating {...{dock,setDock}}>
    <div><strong data-grip="" title="Drag to move"><GripVertical/>Inspect this canvas</strong>
      <button onClick={()=>setDock({left:!side,wide})}>Move</button>
      <button onClick={()=>setDock({left:side,wide:!wide})}>Resize</button>
      <button onClick={()=>setHud([])}>Hide</button>
    </div>
    <div>{instruments.map(name=><button key={name} aria-pressed={hud.includes(name)} onClick={()=>toggle(name)}>{name}</button>)}</div>
    {hud.includes('Location')&&<>
      <b>{app.name} · R{app.revision}</b>
      <p>{subject}</p>
      <p>{scope} · {Math.round(cam.k*100)}% · {answer.work.rows} rows · {answer.bytes} B</p>
      <button onClick={frame}>Return to overview</button>
      <button onClick={visits.keep}>Keep subject</button>
      {visits.kept.length>0&&<section className="kept" aria-label="Kept subjects">
        <b>Kept subjects</b>
        {visits.kept.map((v,i)=><div key={i}>
          <button onClick={()=>visits.visit(v)}>{v.title}
            <small>R{v.revision} · {v.cursor?'Step '+(v.cursor.index+1):'Draft'} · {Math.round(v.pose.camera.k*100)}%</small>
          </button>
          <button aria-label={'Forget '+v.title} onClick={()=>visits.forget(v)}><X/></button>
        </div>)}
      </section>}
    </>}
    {hud.includes('Activity')&&<p>{runCaption(s)}</p>}
    {hud.includes('Minimap')&&<>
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
    </>}
    {hud.includes('Areas')&&<section aria-label="Regional detail">
      <b>Detail by placement</b>
      {apps.length===0&&<p>Zoom in to see individual placements.</p>}
      {apps.flatMap(a=>a.units.map(u=>{
        const key=areaKey(a,u)
        return <label key={key}>{u.name} · {u.id}
          <select value={areas[key]??'Inherit'} onChange={e=>{
            const next={...areas}
            if(e.target.value==='Inherit')delete next[key]
            else next[key]=e.target.value
            setAreas(next)
          }}>{['Inherit','Overview','Maximum'].map(x=><option key={x}>{x}</option>)}</select>
        </label>
      }))}
      <button onClick={()=>setAreas({})}>Clear area choices</button>
    </section>}
    {hud.includes('Observations')&&<>
      <p>{unit?.model.name} · Definition R{unit?.model.revision} · {unit?.id}</p>
      <p>{event?'Recorded simulation · '+event.name+' · '+event.value:'Hypothetical input · Run to compare'}</p>
      {record&&<p>Source · {record.app.id} R{record.app.revision} · {event.id}</p>}
      {!peer&&<>
        <label>Question<input value={question} maxLength={240} placeholder={prompt}
          onChange={e=>setQuestion(e.target.value)}/></label>
        <button disabled={!event||!inspect} onClick={()=>inspect(question.trim()||prompt)}>Pin observation</button>
        {!event?<p>Run the app to pin a recorded answer.</p>:!inspect&&<p>Close a comparison to make room for a pin.</p>}
      </>}
    </>}
    {hud.includes('Copilot')&&<p>Copilot disconnected · No data sent</p>}
    <label>Motion<select value={motion} onChange={e=>setMotion(e.target.value)}>
      {['Automatic','Instant','Smooth'].map(m=><option key={m}>{m}</option>)}</select></label>
    <label>Detail<select value={detailMode} onChange={e=>setDetailMode(e.target.value)}>
      {['Automatic','Overview','Hold','Maximum'].map(m=><option key={m}>{m}</option>)}</select></label>
    <button onClick={()=>{setMotion('Automatic');setDetailMode('Automatic');setDock({left:false,wide:false});setAreas({});setHud(['Location'])}}>Reset HUD</button>
  </Floating>
}

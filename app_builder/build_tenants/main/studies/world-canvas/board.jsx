import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {ArrowRight,Box,Component,Focus,Grid2X2,Minus,Plus,Scan,Waypoints,X} from 'lucide-react'
import {Site} from './art.jsx'
import {Operations,expand} from './operations.jsx'
import {fit,zoomAt,unproject} from './candidate/camera.ts'
import {owner} from './candidate/machine.ts'
import {read} from './workspace.mjs'

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export function resultFor(unit,record,index) {
  if (!record) return null
  const id=record.graph.address[unit.id]?.[unit.model.world.outputs[0]]
  return record.trace.steps.slice(0,index+1).find(s=>s.id===id)
}
function Links({apps}) {
  return <svg className="wires" aria-hidden="true">
    {apps.flatMap(app=>app.wires.map(w=>{
      const a=app.units.find(u=>u.id===w.source),b=app.units.find(u=>u.id===w.target)
      const d=`M${a.x} ${a.y} L${b.x} ${b.y}`
      return <g key={JSON.stringify([app.id,w])}>
        <path d={d} className="sleeve"/><path d={d} className="flow"/>
        <g transform={`translate(${(a.x+b.x)/2} ${(a.y+b.y)/2}) rotate(${Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI})`}>
          <circle r="12"/><path d="M-5 0H5M0 -5L5 0 0 5" className="direction"/>
        </g>
      </g>
    }))}
  </svg>
}

function Building({unit,app,active,selected,s,record,index}) {
  const output=resultFor(unit,record,index)
  const here=record&&owner(record,record.trace.steps[index]?.id)?.id===unit.id
  const caption=output?.value??(record?'Pending':app.name)
  return <button className={['building',active?'active':'',selected?'selected':'',here?'here':''].join(' ')}
    data-unit={unit.id} data-app={app.id} aria-label={'Inspect '+unit.name+' in '+app.name}
    title={unit.name+' · '+app.name+' · '+unit.id} aria-pressed={!!selected}
    style={{left:unit.x,top:unit.y}}>
    {s.view==='systems'?<span className="module">
      <span className="module-icon"><Component/>{unit.model.world.nodes.length} operations</span>
      <strong>{unit.name}</strong>
      <span>{unit.model.world.outputs.map(id=>unit.model.world.nodes.find(n=>n.id===id)?.name).join(' · ')}</span>
      <b>{caption}</b>
    </span>:<>
      <span className="pad"/>
      <Site plan={s.plan} skin={unit.model.skin}/>
      <span className="plaque"><strong>{unit.name}</strong><span>{caption}</span></span>
    </>}
  </button>
}

export function Board({s,send,brush,place,cancel,tools}) {
  const container=useRef(null), drag=useRef(null)
  const [size,resize]=useState({w:860,h:580})
  const [spatial,setSpatial]=useState({x:0,y:0,k:1})
  const [detail,setDetail]=useState({x:0,y:0,k:1})
  const deep=s.view==='systems'&&s.expanded
  const [cam,setCam]=deep?[detail,setDetail]:[spatial,setSpatial]
  const [shadow,shift]=useState(null), [mouse,point]=useState(null)
  const {app,unit,cursor,record,historic}=read(s)
  const apps=s.project.apps.map(a=>a.id===app.id?app:a)
  const list=apps.flatMap(a=>a.units)
  const nodes=deep?expand(app):[]
  const visible=shadow?apps.map(a=>({...a,units:a.units.map(u=>u.id===shadow.id?{...u,x:shadow.x,y:shadow.y}:u)})):apps
  const center={x:size.w/2,y:size.h/2}
  const local=e=>{
    const r=container.current.getBoundingClientRect()
    return {x:e.clientX-r.left,y:e.clientY-r.top}
  }
  const frame=()=>setCam(fit(deep?nodes:list,size))
  useLayoutEffect(()=>{
    if(deep)setDetail(fit(nodes,size))
  },[deep,app.id,app.revision])
  const focus=p=>p&&setCam(c=>({x:p.x,y:p.y-16,k:clamp(c.k,.68,1.4)}))
  tools.current={frame,focus,center:()=>({x:cam.x,y:cam.y}),board:()=>container.current?.focus()}
  useLayoutEffect(()=>{
    const board=container.current
    let mounted=false
    const measure=()=>{
      const next={w:board.clientWidth,h:board.clientHeight}
      if(!next.w||!next.h)return
      resize(next)
      if(!mounted){setCam(fit(list,next));mounted=true}
    }
    measure()
    const observer=new ResizeObserver(measure)
    observer.observe(board)
    return ()=>observer.disconnect()
  },[])
  useEffect(()=>{
    const el=container.current
    function wheel(e){
      e.preventDefault()
      const p=local(e)
      setCam(c=>zoomAt(c,p,Math.exp(-clamp(e.deltaY,-250,250)*.0035),size))
    }
    el.addEventListener('wheel',wheel,{passive:false})
    return ()=>el.removeEventListener('wheel',wheel)
  },[size,deep])
  function down(e){
    if (!e.isPrimary||e.button!==0||e.target.closest('.map-controls,.placement,.op-node'))return
    const target=e.target.closest('[data-unit]')?.dataset
    const at=local(e)
    drag.current={target,at,cam,moved:false}
    container.current.setPointerCapture(e.pointerId)
    container.current.focus({preventScroll:true})
  }
  function move(e) {
    const p=local(e)
    if(brush)point(unproject(p,cam,size))
    const d=drag.current
    if (!d||!e.isPrimary)return
    const dx=(p.x-d.at.x)/d.cam.k,dy=(p.y-d.at.y)/d.cam.k
    if(!d.moved&&Math.hypot(dx,dy)*d.cam.k<4)return
    d.moved=true
    if(!brush&&d.target?.app===app.id&&!historic){
      const from=app.units.find(u=>u.id===d.target.unit)
      shift({id:from.id,x:Math.round(from.x+dx),y:Math.round(from.y+dy)})
    }else setCam({...d.cam,x:d.cam.x-dx,y:d.cam.y-dy})
  }
  function up(e) {
    if(!e.isPrimary||!drag.current)return
    const {target,moved}=drag.current
    drag.current=null
    if(moved&&shadow)send({type:'move',...shadow})
    if(!moved&&brush)place(unproject(local(e),cam,size))
    else if(!moved&&target)send({type:'activate',id:target.app,unit:target.unit})
    shift(null)
  }
  function keyboard(e) {
    if(e.target.closest('.map-controls,.placement,.op-node'))return
    const target=e.target.closest('[data-unit]')?.dataset
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if (delta) {
      const [x,y]=delta
      if(e.shiftKey&&unit&&!historic&&!deep)send({type:'move',id:unit.id,x:unit.x+x*25,y:unit.y+y*25})
      else setCam(c=>({...c,x:c.x+x*75/c.k,y:c.y+y*75/c.k}))
    } else if(e.key==='Enter'||e.key===' ') {
      if(brush)place({x:cam.x,y:cam.y})
      else if(target)send({type:'activate',id:target.app,unit:target.unit})
      else return
    } else if(['+','=','-'].includes(e.key))setCam(c=>zoomAt(c,center,e.key==='-'?.8:1.25,size))
    else if(e.key==='Escape')cancel()
    else if(e.key==='Home')frame()
    else return
    e.preventDefault()
  }
  const pitch=72*cam.k*2**Math.max(0,Math.floor(Math.log2(.7/cam.k)))
  const ghost=mouse??{x:cam.x,y:cam.y}
  return <div className={'board '+(brush?'placing ':'')+(s.playing?'playing ':'')+(cam.k<.48?'far':'')}
    role="region" aria-label="Canvas" tabIndex="0" ref={container} hidden={s.view==='timeline'}
    onPointerDown={down} onPointerUp={up} onPointerMove={move} onKeyDown={keyboard}
    onPointerLeave={()=>point(null)} onPointerCancel={()=>{drag.current=null;shift(null)}}
    style={{backgroundSize:`${pitch*2}px ${pitch}px`,backgroundPosition:`${center.x-cam.x*cam.k}px ${center.y-cam.y*cam.k}px`}}>
    <div className="plane" style={{transform:`translate(${center.x-cam.x*cam.k}px,${center.y-cam.y*cam.k}px) scale(${cam.k})`}}>
      {deep?<Operations {...{nodes,record,cursor,send,app}}/>:<>
      <Links apps={visible}/>
      {visible.flatMap(a=>a.units.map(u=>({a,u}))).sort((a,b)=>a.u.y-b.u.y).map(({a,u})=>{
        const active=a.id===s.active, c=s.cursors[a.id]
        return <Building key={u.id} unit={u} app={a} active={active} selected={active&&unit?.id===u.id}
          s={s} record={active?record:s.project.runs[c?.run]} index={active?cursor?.index:c?.index}/>
      })}
      </>}
      {brush&&<div className="building ghost" style={{left:ghost.x,top:ghost.y}}>
        <Site skin={brush.skin} plan={s.plan}/></div>}
    </div>
    {!list.length&&!brush&&<div className="empty"><Box/><h2>Place your first model</h2>
      <p>Pick a model below, then choose a spot on the canvas.</p></div>}
    <div className="map-controls">
      {s.view==='world'&&<button onClick={()=>send({type:'plan'})}>{s.plan?<Box/>:<Grid2X2/>}{s.plan?'Isometric':'Top down'}</button>}
      {s.view==='systems'&&<button onClick={()=>send({type:'expand'})} disabled={!app.units.length}>
        <Component/>{deep?'Collapse':'Expand operations'}</button>}
      <button title="Zoom out" aria-label="Zoom out" onClick={()=>setCam(c=>zoomAt(c,center,.8,size))}><Minus/></button>
      <button aria-label="Actual size" onClick={()=>setCam({...cam,k:1})}>{Math.round(cam.k*100)}%</button>
      <button title="Zoom in" aria-label="Zoom in" onClick={()=>setCam(c=>zoomAt(c,center,1.25,size))}><Plus/></button>
      <button title="Fit all · Home" aria-label="Fit all" onClick={frame}><Scan/></button>
      <button title="Find selection" aria-label="Find selection" disabled={!unit} onClick={()=>focus(deep?
        nodes.find(n=>n.id===record?.trace.steps[cursor?.index]?.id)??nodes.find(n=>n.unit.id===unit.id):unit)}><Focus/></button>
    </div>
    {brush&&<div className="placement"><span>Place {brush.name}</span>
      <button onClick={()=>place({x:cam.x,y:cam.y})}>At centre</button>
      <button aria-label="Cancel placement" onClick={cancel}><X/></button></div>}
  </div>
}

export function Timeline({s,send}) {
  const {record,cursor,app}=read(s)
  const scroller=useRef(null)
  useLayoutEffect(()=>{
    scroller.current?.querySelector('[aria-current=step]')?.scrollIntoView({block:'nearest',inline:'nearest'})
  },[cursor])
  if(!record)return <div className="timeline"><div className="empty">
    <Waypoints/><h2>No run for this revision</h2><p>Run the application to see the order of its calculations.</p></div></div>
  const steps=record.trace.steps
  return <section className="timeline" aria-label="Execution timeline">
    <div className="timeline-head"><div><small>Execution order</small><h2>{app.name}</h2></div>
      <span>Each column is one step <ArrowRight/></span></div>
    <div className="time-scroll" ref={scroller}>
      <div className="time-grid" style={{gridTemplateColumns:`154px repeat(${steps.length}, 128px)`}}>
        <b className="corner">Model instance</b>
        {steps.map((e,i)=><button key={e.id} className="tick" aria-label={'Go to step '+(i+1)}
          onClick={()=>send({type:'seek',index:i})}>{String(i+1).padStart(2,'0')}</button>)}
        {app.units.flatMap(u=>[<strong key={u.id} className="lane">{u.name}</strong>,...steps.map((e,i)=>
          <div className={'cell '+(i===cursor.index?'current':'')} key={u.id+e.id}>
            {owner(record,e.id)?.id===u.id&&<button aria-label={'Step '+(i+1)+' · '+e.name}
              aria-current={i===cursor.index?'step':undefined} onClick={()=>send({type:'seek',index:i})}>
              {e.name}<b>{i<=cursor.index?e.value:'Later'}</b>
            </button>}
          </div>)])}
      </div>
    </div>
  </section>
}

import {useLayoutEffect,useMemo,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight,ArrowUp,Box,Boxes,Component,Focus,Frame,Grid2X2,LayoutGrid,Minus,MousePointer2,Plus,RotateCcw,Scan,Settings,Waypoints,X} from 'lucide-react'
import {Site} from './art.jsx'
import {Operations,Interior,layout} from './operations.jsx'
import {unproject} from './candidate/camera.ts'
import {scrollPreference} from '../navigation-calculus-5/input.mjs'
import {useMapInput} from '../../code/map-input.mjs'
import {areaDetails,cameraInput,cardWidth,detailMix,drillTarget,drillZoom,enclosing,fingers,fitRegion,interiorAt,logical,overview,physical,regionFor,zoomLimit} from './navigation.mjs'
import {defaults,loadTuning,localTargets,maxZoom,resizeTarget,targetKey} from './tuning.mjs'
import {Tuning} from './Tuning.jsx'
import {wireCentre,moveChild,privateLayout,arrangeVisible,arrangeOperations,arrangeZone,resizeZone,positionIn,swapTiles} from './arrangement.mjs'
import policy from '../../design/editor/controls.json' with {type:'json'}
import {capture,resolvePosition,useVisits} from './visits.mjs'
import {owner,worldOf} from './candidate/machine.ts'
import {read} from './workspace.mjs'
import {scene} from '../../code/observation/editor.mjs'
import {Instruments} from './instruments.jsx'
import {frameKey,parentAt,worldFrame,WorldTrail,OpenWorld} from './world-frame.jsx'

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export function resultFor(unit,record,index) {
  if (!record) return null
  const id=record.graph.address[unit.id]?.[worldOf(unit.model).outputs[0]]
  return record.trace.steps.slice(0,index+1).find(s=>s.id===id)
}
function Links({apps}) {
  return <svg className="wires" aria-hidden="true">
    {apps.flatMap(app=>app.wires.map(w=>{
      const a=app.units.find(u=>u.id===w.source),b=app.units.find(u=>u.id===w.target)
      const centre=wireCentre(a,b)
      const d=`M${a.x} ${a.y} L${b.x} ${b.y}`
      return <g key={JSON.stringify([app.id,w])}>
        <path d={d} className="sleeve"/><path d={d} className="flow"/>
        <g transform={`translate(${centre.x} ${centre.y}) rotate(${Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI})`}>
          <circle r="12"/><path d="M-5 0H5M0 -5L5 0 0 5" className="direction"/>
        </g>
      </g>
    }))}
  </svg>
}

function Building({unit,app,active,selected,s,record,index,nested,zoomInto,grip,zoomId,enter}) {
  const world=worldOf(unit.model)
  const matches=id=>record.graph.routes[id]?.join('/').startsWith(app.prefix+'/'+unit.id+'/')
  const result=!nested&&record&&app.prefix&&record.graph.world.outputs.find(matches)
  const output=!nested&&(app.prefix?record?.trace.steps.slice(0,index+1).find(s=>s.id===result):resultFor(unit,record,index))
  const here=!nested&&record&&(app.prefix?matches(record.trace.steps[index]?.id):owner(record,record.trace.steps[index]?.id)?.id===unit.id)
  const caption=nested?nested.path.at(-2).name:output?.value??(record?'Pending':app.name)
  return <><button className={['building',active?'active':'',selected?'selected':'',here?'here':''].join(' ')}
    data-unit={nested?undefined:unit.id} data-app={app.id} data-zoom={nested?.key} data-zoom-id={zoomId}
    aria-label={nested?'Zoom into '+nested.trail:'Inspect '+unit.name+' in '+app.name}
    onClick={nested?()=>zoomInto(nested):undefined}
    title={unit.name+' · '+app.name+' · '+unit.id} aria-pressed={!!selected}
    style={{left:unit.x,top:unit.y}} {...grip}>
    {s.view==='systems'?<span className="module">
      <span className="module-icon"><Component/>{world.nodes.length} operations</span>
      <strong>{unit.name}</strong>
      <span>{world.outputs.map(id=>world.nodes.find(n=>n.id===id)?.name).join(' · ')}</span>
      <b>{caption}</b>
    </span>:<>
      <span className="pad"/>
      <Site plan={s.plan} skin={unit.model.skin}/>
      <span className="plaque"><strong>{unit.name}</strong>{!nested&&<span>{caption}</span>}</span>
    </>}
  </button>
    {enter&&<OpenWorld at={unit} name={nested?.trail??unit.name}
      open={()=>enter(app,nested?nested.path.map(u=>u.id):[unit.id])}/>}
  </>
}

function Region({region,selected,context}) {
  const {unit,path,scale}=region
  const {app,s,active,zoomInto,levels,output,index,targets}=context
  const key=targetKey(app,region.key),target=targets?.get(key)
  const factor=target?.factor??1
  const {mix,open:inside}=levels.get(key)
  const slot=target?.slot
  const display=(target?.drawBase??scale)*factor
  const offset=slot?'translate('+(slot.x-unit.x)+'px,'+(slot.y-unit.y)+'px) ':''
  const layer={'--px':1/(context.screenScale*display)+'px',...(slot||factor!==1)&&{
    transform:offset+'scale('+factor*(slot?.k??1)+')',transformOrigin:unit.x+'px '+unit.y+'px'}}
  const id={'data-zoom-id':target?.id,'data-local':factor!==1||undefined}
  const hint='Drag to move in this pane · Drop on another to swap · Shift + arrows to nudge · Add Option or Alt to swap'
  const grip=target.holder?{'data-move':target.id,title:unit.name+' · '+hint,'aria-description':hint}:
    inside||app.prefix?{'data-free':target.id,title:'Drag to move in this pane · Shift + arrows to nudge'}:undefined
  // The two drawings share a coordinate frame. Only one can accept input.
  return <>
    {!inside&&<div className="layer" {...id} style={{...layer,opacity:1-mix}}>
      <Building nested={path.length>1?region:null} record={output} enter={context.enter} {...{unit,app,s,active,zoomInto,selected,index,grip}}/>
    </div>}
    {mix>0&&(inside||!slot)&&<div className="layer" {...id} inert={inside?undefined:''} aria-hidden={!inside||undefined} data-compact={context.screenScale*display<2}
      style={{...layer,opacity:inside?1:mix}}>
      <Contents {...{region,selected,context,target,grip}}/>
    </div>}
  </>
}

function ZoneGrip({target}){
  const hint=Math.round(target.size.w)+' × '+target.size.h+' · Drag or use arrows to resize · Enter restores the default size'
  return <span role="button" tabIndex={0} className="zone-grip" data-resize={target.id}
    aria-label={'Resize '+target.name} aria-description={hint} title={hint}>
    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13 13 3M9 13 13 9"/></svg>
  </span>
}

function Contents({region,selected,context,target,grip}){
  const {unit,key,local,children,trail,path}=region
  const {app,record,cursor}=context
  const handle=<ZoneGrip target={target}/>
  const open=<OpenWorld name={trail} open={()=>context.enter(app,path.map(u=>u.id))}/>
  const absolute=app.prefix?app.prefix+'/'+key:key
  if(!unit.model.composition)return <Interior {...context} {...{region,selected,grip,target,absolute}}>
    <div className="zone-actions">{open}</div>{handle}
  </Interior>
  const route=record?.graph.routes[record.trace.steps[cursor.index].id]
  const composition=unit.model.composition
  const units=target?.slots?composition.units.map((u,i)=>({id:u.id,...target.slots[i]})):composition.units
  return <div className={'assembly'+(selected?' selected':'')} data-path={key}
    data-arranged={!!target.slots||undefined} role="group" aria-label={app.name+' · '+trail}
    style={{left:unit.x,top:unit.y,width:target.size.w,height:target.size.h}}>
    <button data-app={app.id} data-unit={path[0].id} aria-pressed={selected} {...grip}
      aria-label={'Inspect '+path[0].name+' in '+app.name}>
      {trail} · {unit.model.composition.name} · R{unit.model.composition.revision}
    </button>
    <div className="zone-actions">
      {children.length>0&&(!target.fitId||target.fitId===target.id)&&<>
        <button aria-label={'Arrange to fit in '+trail} title={'Arrange to fit · '+trail}
        onClick={()=>context.arrange(target,false)}><LayoutGrid/><span>Arrange to fit</span></button>
        {target.fitId&&<button aria-label={'Restore layout in '+trail} title={'Restore layout · '+trail}
          onClick={()=>context.arrange(target,true)}><RotateCcw/></button>}
      </>}
      {open}
    </div>
    <div className="components" style={{transform:'translate('+local.x+'px,'+local.y+'px) scale('+local.k+')'}}>
      <Links apps={[{id:composition.id,units,wires:layout(app.origin??app).wires.get(absolute)??[]}]}/>
      {children.map(child=><Region key={child.key} region={child} context={context}
        selected={selected&&route?.[absolute.split('/').length]===child.unit.id}/>)}
    </div>
    {handle}
  </div>
}

function ComponentList({region,zoomInto}){
  if(!region.children.length)return null
  return <ul>{region.children.map(child=><li key={child.key}>
    <button aria-label={'Zoom into '+child.trail} onClick={()=>zoomInto(child)}>
      <Focus/>{child.unit.name} · {child.unit.id}
    </button>
    <ComponentList region={child} zoomInto={zoomInto}/>
  </li>)}</ul>
}

export function Board({s,send,brush,place,cancel,tools,reader,peer=false,initial,inspect,restore,layouts,setLayouts,visible:deskVisible=true}) {
  const [mode,setMode]=useState(initial?.mode??'map')
  const [hud,setHud]=useState(initial?.hud??[])
  const [tray,showTray]=useState(initial?.tray??!!initial?.hud?.length)
  const [raised,raise]=useState('tray')
  const [widgets,setWidgets]=useState(initial?.widgets??{})
  const [prefs]=useState(loadTuning)
  const [motion,setMotion]=useState(initial?.motion??prefs.motion)
  const [tuning,setTuning]=useState(initial?.tuning??(initial?defaults:prefs.tuning))
  const [drawingLayout,setDrawingLayout]=useState(()=>privateLayout(initial??{}))
  const [preview,previewLayout]=useState(null)
  const shown=preview??drawingLayout
  const modified=shown.arranged.length>0||Object.keys(shown.sizes).length>0||Object.keys(shown.centres).length>0
  const [canvas,setCanvas]=useState(initial?.canvas)
  const [picked,setPicked]=useState(initial?.picked)
  const pages=useRef({...initial?.pages})
  const root=scene(s)
  const world=useMemo(()=>worldFrame(root,canvas,drawingLayout.centres),[root,canvas,drawingLayout.centres])
  const {source,scope:opened}=world
  const [{spatial,magnifications},setWorld]=useState(()=>({
    spatial:initial?.camera??{x:0,y:0,k:1},magnifications:initial?.magnifications??{}}))
  const setSpatial=next=>setWorld(v=>({...v,spatial:typeof next==='function'?next(v.spatial):next}))
  const setMagnifications=next=>setWorld(v=>({...v,magnifications:typeof next==='function'?next(v.magnifications):next}))
  const [panel,setPanel]=useState(false)
  const gear=useRef(null),touchHit=useRef(null)
  const localOnly=tuning.scope==='pointer'
  const [shifted,previewShift]=useState(false)
  const other=policy.rules.switchTarget[tuning.scope]
  const pointerMode=(shifted?other:tuning.scope)==='pointer'
  const zoomLabel=pointerMode?'Under pointer':'Canvas'
  const toggleTarget=()=>setTuning(t=>({...t,scope:policy.rules.switchTarget[t.scope]}))
  const closePanel=()=>{setPanel(false);gear.current?.focus({preventScroll:true})}
  function update(next){
    if(!localOnly&&next.freezeParent!==tuning.freezeParent)setMagnifications({})
    setTuning(next)
  }
  const [scroll,setScroll]=useState(()=>initial?.scroll??scrollPreference())
  const changeInput=value=>setScroll(peer?value:scrollPreference(value))
  const [detailMode,setDetailMode]=useState(initial?.detailMode??'Automatic')
  const [paging,setPage]=useState(null)
  const [held,setHeld]=useState(initial?.held??16)
  const [keptDetail,setKeptDetail]=useState(initial?.keptDetail)
  const [legacyHold,setLegacyHold]=useState(initial?.heldOpen?initial.heldScale??2.2:0)
  const [dock,setDock]=useState(initial?.dock??{left:false,wide:false})
  const [areas,setAreas]=useState(initial?.areas??{})
  const [question,setQuestion]=useState(initial?.question??'')
  const pending=useRef(null)
  const touches=useRef(new Map())
  const container=useRef(null), surface=useRef(null), drag=useRef(null)
  const [size,resize]=useState({w:860,h:580})
  const [detail,setDetail]=useState(initial?.detail??{x:0,y:0,k:1})
  const deep=opened?!!world.nodes:s.view==='systems'&&s.expanded
  const [viewCamera,moveCamera]=deep?[detail,setDetail]:[spatial,setSpatial]
  const cam=physical(viewCamera,size)
  const [duration,setDuration]=useState(0)
  function remember(ms){
    if(!pending.current||performance.now()-pending.current.time>500)pending.current={origin:here(),time:performance.now()}
    setDuration(ms)
  }
  function setCam(next,ms=tuning.duration){
    remember(ms)
    moveCamera(c=>logical(typeof next==='function'?next(physical(c,size)):next,size))
  }
  const [shadow,shift]=useState(null), [mouse,point]=useState(null)
  const {app,unit,cursor,record,historic}=read(s)
  const ownerApp=opened?.owner??app
  const list=source.extent
  const pageKey=JSON.stringify([source.revision,cam,size])
  const offset=paging?.key===pageKey?paging.offset:0
  const ordered=mode==='list'&&!deep
  const automatic=cam.k<.20?4:cam.k<.45?8:16
  const custom=Object.keys(areas).length>0
  const regional=custom||detailMode==='Minimal'||detailMode==='Hold'&&!!keptDetail
  const limit=custom?16:detailMode==='Hold'?held:detailMode==='Overview'?1:detailMode==='Automatic'?automatic:16
  const detailK=detailMode==='Maximum'?Infinity:detailMode==='Hold'&&!keptDetail?legacyHold:
    detailMode==='Automatic'?viewCamera.k:0
  const freeze=tuning.freezeParent&&!deep&&!brush&&detailMode==='Automatic'
  const revealing=!brush&&!deep&&!ordered&&(freeze||Object.keys(magnifications).length>0||regional||detailMix(detailK,tuning)>0)
  const inside=revealing&&interiorAt(detailK,tuning)
  // At close range a visible frame can straddle its centre's index cell.
  const windowSize=revealing?{w:size.w+208*cam.k,h:size.h+114*cam.k}:size
  const answer=reader.observe(source,cam,windowSize,ordered?{offset,revision:source.revision}:{limit})
  const {view,window:area}=answer
  const groups=new Map()
  if(view.kind!=='summary')for(const row of view.items){
    if(!groups.has(row.app))groups.set(row.app,[])
    groups.get(row.app).push(source.unit(row.id))
  }
  const apps=Array.from(groups,([id,units])=>{
    const a=source.app(id),ids=new Set(units.map(u=>u.id))
    return {...a,units,wires:a.wires.filter(w=>ids.has(w.source)&&ids.has(w.target))}
  })
  const packing=shown.packing&&physical(shown.packing,size)
  const opKey=n=>targetKey(ownerApp,['operation',n.id])
  const nodes=world.nodes?arrangeOperations(world.nodes,n=>magnifications[opKey(n)]??1,packing,size).map(n=>{
    const point=shown.centres[opKey(n)]
    return point?{...n,...point}:n
  }):deep?layout(app).nodes:[]
  // Older saved views stored one scale for Hold. Keep that interpretation
  // until the viewer takes an occurrence-by-occurrence snapshot.
  const legacy=detailMode==='Hold'&&!keptDetail
  const levels=areaDetails(deep?[]:apps,legacy?'Automatic':detailMode,legacy?legacyHold:viewCamera.k,
    areas,keptDetail,magnifications,tuning)
  // Shift can redirect the very first sample, before a React render.
  const targets=localTargets({apps,root:regionFor,nodes:deep?nodes:null,app:ownerApp,scales:magnifications,
    levels,size,width:cardWidth(size),layout:shown,packing})
  const subject=targets&&Object.keys(magnifications).reverse().map(id=>targets.get(id)).find(Boolean)
  const path=revealing&&!subject?enclosing(apps,cam,levels,targets):[]
  if(revealing&&subject?.r)for(const t of [...subject.parents,subject]){
    if(!levels.get(t.id).open)break
    path.push(t.r)
  }
  const current=path.at(-1)
  function changeDetail(value,next={},keep=[]){
    pending.current=null
    visits.depart()
    setAreas(next)
    setKeptDetail(keep)
    setDetailMode(value)
  }
  function chooseDetail(value){
    if(value==='Hold')setHeld(limit)
    const keep=value==='Hold'?[...levels.values()].filter(row=>row.open&&row.ancestors.every(a=>a.open)).map(row=>row.id):
      value==='Minimal'?path.map(r=>targetKey(source.owner(r.path[0].id),r.key)):[]
    changeDetail(value,{},keep)
  }
  function regionDetail(id,value){
    if(value==='Focus')return changeDetail('Minimal',{[id]:'Maximum'})
    if(value==='Clear')return changeDetail('Automatic')
    const next={...areas}
    if(value==='Inherit')delete next[id]
    else next[id]=value
    changeDetail(detailMode,next,keptDetail)
  }
  const ceiling=zoomLimit(deep?[]:apps,size,tuning,modified?targets:null)
  function arrange(target,restore){
    commitLayout(arrangeZone(drawingLayout,target,restore))
  }
  function arrangeAll(){
    const roots=deep?[]:apps.flatMap(a=>a.units.map(u=>targetKey(a,u.id)))
    commitLayout(arrangeVisible(drawingLayout,roots,viewCamera))
  }
  function moveWorld(target,dx,dy){
    const point={x:target.x+dx,y:target.y+dy}
    return {...drawingLayout,centres:{...drawingLayout.centres,[target.id]:point}}
  }
  function privateMove(target,dx,dy,pointer,exchange=false){
    const parent=target.holder
    const key=target.parents.length?target.r.unit.id:target.id
    const plan=moveChild(parent.slots?parent:parent.fit(),key,dx,dy,pointer,exchange)
    return positionIn(drawingLayout,parent,plan)
  }
  function commitLayout(next){
    if(!next)return
    pending.current=null
    visits.depart()
    setDuration(0)
    setDrawingLayout(next)
  }
  function drill(id,factor,start,end,ms,scope){
    const target=targets.get(id)
    if(!target)return true
    if([...target.parents,target].some(t=>levels.get(t.id).mode!=='Automatic'))return false
    remember(ms)
    setWorld(state=>drillZoom(state,target,factor,start,end,size,{...tuning,scope}))
    return true
  }
  function localZoom(id,factor,ms){
    const target=targets?.get(id)
    if(!target)return
    remember(ms)
    setMagnifications(prev=>{
      const next={...prev}
      const current=prev[id]??1
      const k=resizeTarget(target,current,current*factor,cam,size,tuning,viewCamera.k)
      delete next[id]
      if(Math.abs(k-1)>1e-6)next[id]=k
      return next
    })
  }
  function drillUp(){
    if(!localOnly&&!freeze)return path.length>1?zoomInto(path.at(-2)):fitAll()
    if(!subject||(!localOnly&&!subject.parents.length))return fitAll()
    visits.depart()
    const next={...magnifications}
    delete next[subject.id]
    // The parent can be off the centre line. Keep its occurrence as the
    // current address even when only the camera supplied its scale.
    const parent=subject.parents.at(-1)
    if(freeze&&parent){
      delete next[parent.id]
      next[parent.id]=parent.factor
    }
    setMagnifications(next)
  }
  function zoomInto(region){
    const scale=fitRegion(size,tuning,region.path.length)
    const target=targets&&[...targets.values()].find(t=>t.r===region)
    visits.depart()
    pending.current=null
    setDuration(tuning.duration)
    if(target&&freeze){
      setWorld(state=>drillZoom(state,target,Infinity,undefined,undefined,size,tuning))
    }else if(target&&localOnly){
      const next={...magnifications}
      let base=cam.k
      for(const t of [...target.parents,target]){
        // Only List can address a hidden child. On the map its parents
        // are already open and must keep their exact scale.
        const k=t===target?scale:ordered?Math.max(base*t.factor,fitRegion(size,tuning,t.r.path.length)):base*t.factor
        delete next[t.id]
        next[t.id]=Math.min(maxZoom,k/base)
        base*=next[t.id]*t.r.local.k
      }
      setMagnifications(next)
    }else if(!localOnly)moveCamera(logical({x:(target??region).x,y:(target??region).y,k:scale/region.scale},size))
    const id=targetKey(source.owner(region.path[0].id),region.key)
    if(regional&&!levels.get(id)?.open)setAreas({...areas,[id]:'Automatic'})
    if(detailMode!=='Minimal')setDetailMode('Automatic')
    setMode('map')
    container.current.focus({preventScroll:true})
  }
  const packed=shown.packing&&!brush
  const visible=shadow||packed||preview?apps.map(a=>({...a,units:a.units.map(u=>{
    if(u.id===shadow?.id)return {...u,x:shadow.x,y:shadow.y}
    const point=preview?.centres[targetKey(a,u.id)]
    if(point)return {...u,...point}
    const slot=targets.get(targetKey(a,u.id))?.slot
    return slot?{...u,...slot}:u
  })})):apps
  const center={x:size.w/2,y:size.h/2}
  const local=e=>{
    const r=container.current.getBoundingClientRect()
    return {x:e.clientX-r.left,y:e.clientY-r.top}
  }
  const frame=()=>{pending.current=null;setMagnifications({});setDuration(tuning.duration);moveCamera(overview(deep?nodes:list,size,tuning))}
  const fitAll=()=>{visits.depart();frame()}
  const firstDetail=useRef(initial?.detail&&s.expanded)
  useLayoutEffect(()=>{
    if(deep&&!opened&&!firstDetail.current)setDetail(overview(nodes,size,tuning))
    firstDetail.current=false
  },[deep,app.id,app.revision])
  function focus(p){
    pending.current=null
    if(!p)return
    const owner=!deep&&source.owner(p.id)
    const point=owner?targets.get(targetKey(owner,p.id))??p:p
    moveCamera(c=>({x:point.x,y:point.y-16,k:clamp(c.k,.68,1.4)}))
  }
  const drawing=()=>({canvas,picked,camera:spatial,relative:true,detail,mode,hud,motion,scroll,tuning,magnifications,...drawingLayout,detailMode,held,
    keptDetail,...legacy&&{heldOpen:!!legacyHold,heldScale:legacyHold||undefined},dock,widgets,tray,areas,question})
  function here(){
    const active=document.activeElement?.closest('[data-operation]')
    const operation=container.current?.contains(active)?active.dataset.operation:record?.trace.steps[cursor.index]?.id
    const pose=drawing()
    // List is a way to choose a destination on this map.
    if(ordered)pose.mode='map'
    return capture(s,pose,current,question,operation??'')
  }
  function applyView(p){
    pending.current=null
    if(frameKey(canvas)!==frameKey(p.canvas))pages.current[frameKey(canvas)]=drawing()
    setCanvas(p.canvas);setPicked(p.picked)
    setPage(null)
    cancelDrag()
    setDuration(0);setSpatial(p.camera);setDetail(p.detail);setMode(p.mode)
    setMotion(p.motion);setScroll(p.scroll);setDetailMode(p.detailMode)
    setTuning(p.tuning??defaults);setMagnifications(p.magnifications??{})
    setDrawingLayout(privateLayout(p))
    setHeld(p.held);setKeptDetail(p.keptDetail);setLegacyHold(p.heldOpen?p.heldScale??2.2:0)
    setDock(p.dock);setHud(p.hud);setQuestion(p.question??'');setAreas(p.areas??{})
    setWidgets(p.widgets??{});showTray(p.tray??!!p.hud?.length)
    raise('tray')
  }
  const visits=useVisits(initial?.visits,here,v=>{
    const next=resolvePosition(s,v,reader)
    firstDetail.current=!!next.expanded
    restore(next)
    applyView(v.pose)
    requestAnimationFrame(()=>{
      const el=container.current
      const op=el&&[...el.querySelectorAll('[data-operation]')].find(n=>n.dataset.operation===v.focus&&!n.closest('[inert]'))
      ;(op||el)?.focus({preventScroll:true})
    })
  })
  useLayoutEffect(()=>{
    const g=pending.current
    if(!g)return
    if(g.origin.path.slice(canvas?.path.length??0).join('/')!==(current?.key??'')){
      visits.depart(g.origin)
      pending.current=null
    }else if(performance.now()-g.time>500)pending.current=null
  },[cam.x,cam.y,cam.k,magnifications])
  const snapshot=()=>({...drawing(),pages:{...pages.current},visits:visits.saved})
  function openAt(next){
    reader.check()
    const destination=worldFrame(root,next,{})
    if(destination.missing)return
    const saved=pages.current[frameKey(next)]
    const start=overview(destination.nodes??destination.source.extent,size,tuning)
    visits.depart()
    applyView(saved?{...saved,canvas:next}:{...drawing(),...privateLayout(),canvas:next,picked:undefined,
      camera:start,detail:start,mode:'map',magnifications:{},detailMode:'Automatic',
      areas:{},keptDetail:undefined,heldOpen:false})
    container.current.focus({preventScroll:true})
  }
  function enter(owner,path){
    openAt({app:owner.id,revision:owner.revision,path:[...canvas?.path??[],...path]})
  }
  function upTo(length){openAt(parentAt(canvas,length))}
  function select(id,unit){
    if(opened)setPicked(unit)
    else send({type:'activate',id,unit})
  }
  useLayoutEffect(()=>{
    // A changed revision cannot inherit positions from a different
    // occurrence. Draft placement always starts on the main canvas.
    if(canvas&&(world.missing||brush)){
      const saved=pages.current.root
      if(saved)applyView({...saved,canvas:undefined})
      else setCanvas(undefined)
    }
  },[world.missing,brush])
  tools.current={frame,focus,snapshot,depart:()=>{pending.current=null;visits.depart()},visit:visits.visit,
    center:()=>({x:cam.x,y:cam.y}),board:reveal=>{
    const el=container.current,pane=el?.closest('[data-pane]')
    if(reveal)pane?.scrollIntoView({block:'nearest',inline:'nearest'})
    const timeline=el?.hidden&&pane?.querySelector('.timeline')
    const target=timeline?(timeline.querySelector('[aria-current=step]')??timeline):el
    target?.focus({preventScroll:true})
  }}
  useLayoutEffect(()=>{
    const board=container.current
    let mounted=false
    const measure=()=>{
      const next={w:board.clientWidth,h:board.clientHeight-42}
      if(!next.w||next.h<=0)return
      resize(next)
      if(mounted)return
      mounted=true
      if(!initial)moveCamera(overview(deep?nodes:list,next,tuning))
      else if(!initial.relative){
        setSpatial(logical(initial.camera,next))
        if(initial.detail)setDetail(logical(initial.detail,next))
      }
    }
    measure()
    const observer=new ResizeObserver(measure)
    observer.observe(board)
    return ()=>observer.disconnect()
  },[])
  function cancelDrag(){
    touches.current.clear()
    drag.current=null
    shift(null)
    previewLayout(null)
  }
  function destination(id,point,scope=tuning.scope){
    const target=targets?.get(id)
    return freeze&&target?drillTarget(target,point,cam,viewCamera.k,{...tuning,scope}):id
  }
  function hit(point,element,scope){
    const el=surface.current
    if(!targets||!el)return
    const rect=el.getBoundingClientRect()
    const target=element?.closest?.('[data-zoom-id]')??el.ownerDocument.elementFromPoint(
      rect.left+rect.width/2+point.x,rect.top+rect.height/2+point.y)?.closest('[data-zoom-id]')
    if(target&&el.contains(target))return destination(target.dataset.zoomId,point,scope)
  }
  function ownsShift(el){
    if(brush||el?.closest?.('input,textarea,select,[contenteditable],dialog'))return false
    const board=container.current,doc=board.ownerDocument
    const hovered=doc.querySelector('.map-surface:hover')
    if(hovered)return hovered===surface.current
    const focused=el?.closest?.('[data-pane]')
    return focused?focused.contains(board):!!board.closest('[data-active="true"]')
  }
  const input=cameraInput({size,setCamera:setCam,cancel:cancelDrag,limit:ceiling,tuning,target:hit,localZoom,
    shift:{other,owns:ownsShift,toggle:toggleTarget,preview:previewShift},
    drill:freeze?drill:null,
    preference:scroll,busy:()=>!!drag.current||touches.current.size>0})
  useMapInput(surface,input,deskVisible&&!ordered&&s.view!=='timeline')
  const step=1+tuning.step/100
  const zoom=(factor,element)=>input.zoom(factor,undefined,undefined,tuning.duration,
    destination(element?.closest('[data-zoom-id]')?.dataset.zoomId??subject?.id??targets?.keys().next().value))
  function tileAt(el,direct){
    const tile=el.closest('.inside .op-node')
    if(!tile)return
    const parent=targets.get(tile.closest('.layer').dataset.zoomId)
    if(!direct&&!parent.fitId)return
    const cells=[...tile.parentElement.querySelectorAll('.op-node')].sort((a,b)=>a.style.order-b.style.order)
    const columns=Number(tile.closest('.interior').style.getPropertyValue('--cols'))
    return {parent,columns,from:cells.indexOf(tile),ids:cells.map(c=>c.dataset.operation),
      boxes:cells.map(c=>c.getBoundingClientRect())}
  }
  function down(e){
    if(e.target.closest('.map-controls,.placement,.area-list,.instruments,.cluster,.zone-actions,.open-world,.world-trail'))return
    if(e.pointerType==='touch'){
      touches.current.set(e.pointerId,local(e))
      container.current.setPointerCapture(e.pointerId)
      if(touches.current.size===2){
        const scope=shifted||e.shiftKey?other:tuning.scope
        touchHit.current={id:hit(fingers(touches.current,size),null,scope),scope}
      }
      if(touches.current.size>1){drag.current=null;shift(null);previewLayout(null);return}
    }
    if (!e.isPrimary||![0,1].includes(e.button))return
    const target=e.button===0&&e.target.closest('[data-unit]')?.dataset
    const at=local(e)
    const primary=!brush&&e.button===0
    const handle=primary&&e.target.closest('[data-move],[data-resize],[data-free]')
    const free=handle&&targets.get(handle.dataset.free)
    const child=handle&&targets.get(handle.dataset.move)
    const zone=handle&&targets.get(handle.dataset.resize)
    const tile=primary&&tileAt(e.target,e.shiftKey)
    const op=e.button===0&&e.target.closest('.op-node,[data-zoom]')
    drag.current={target,at,cam,child,zone,tile,op,free,private:!!(child||zone||tile||free),pointer:e.pointerId,moved:false}
    container.current.setPointerCapture(e.pointerId)
    const focusTarget=handle||(tile?op:container.current)
    focusTarget.focus({preventScroll:true})
  }
  function move(e) {
    const p=local(e)
    if(touches.current.has(e.pointerId)){
      const before=fingers(touches.current,size)
      touches.current.set(e.pointerId,p)
      if(before.d){
        const after=fingers(touches.current,size)
        if(after.d)input.pinch(before,after,after.d/before.d,touchHit.current.id,touchHit.current.scope)
        return
      }
    }
    if(brush)point(unproject(p,cam,size))
    const d=drag.current
    if (!d||!e.isPrimary)return
    const dx=(p.x-d.at.x)/d.cam.k,dy=(p.y-d.at.y)/d.cam.k
    if(!d.moved&&Math.hypot(dx,dy)*d.cam.k<4)return
    d.moved=true
    if(d.private){
      if(d.free){
        d.next=moveWorld(d.free,dx,dy)
      }else if(d.zone){
        const scale=d.zone.drawBase*d.zone.factor
        d.next=resizeZone(drawingLayout,d.zone,2*dx/scale,2*dy/scale)
      }else if(d.tile){
        const {parent,ids,boxes,from}=d.tile
        const to=boxes.findIndex(b=>e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom)
        d.next=swapTiles(drawingLayout,parent,ids,from,to)
      }else{
        const parent=d.child.holder,scale=parent.drawBase*parent.factor
        const world=unproject(p,d.cam,size)
        d.next=privateMove(d.child,dx/scale,dy/scale,{x:(world.x-parent.x)/scale,y:(world.y-parent.y)/scale})
      }
      setDuration(0)
      previewLayout(d.next)
      return
    }
    if(!opened&&!peer&&!localOnly&&!inside&&!brush&&d.target?.app===app.id&&!historic&&!d.op&&
      !levels.get(targetKey(app,d.target.unit))?.open){
      const from=app.units.find(u=>u.id===d.target.unit)
      shift({id:from.id,x:Math.round(from.x+dx),y:Math.round(from.y+dy)})
    }else setCam({...d.cam,x:d.cam.x-dx,y:d.cam.y-dy},0)
  }
  function up(e) {
    touches.current.delete(e.pointerId)
    if(!e.isPrimary||!drag.current)return
    const {target,moved,op,private:localEdit,next}=drag.current
    drag.current=null
    if(moved&&localEdit){
      previewLayout(null)
      commitLayout(next)
    }else if(moved&&shadow)send({type:'move',...shadow})
    if(!moved&&brush)place(unproject(local(e),cam,size))
    else if(!moved&&op?.isConnected)op.click()
    else if(!moved&&target)select(target.app,target.unit)
    shift(null)
  }
  function keyboard(e) {
    if(drag.current?.private){
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancelDrag()}
      return
    }
    if(e.key==='Escape'&&panel){e.preventDefault();e.stopPropagation();closePanel();return}
    if(e.key==='Escape'&&opened&&!e.target.closest('.instruments,input,textarea,select')){
      e.preventDefault();e.stopPropagation();upTo(canvas.path.length-1);return
    }
    if(e.target.closest('.map-controls,.placement,.cluster,.area-list,.instruments,.zone-actions,.open-world,.world-trail'))return
    const target=e.target.closest('[data-unit]')?.dataset
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    const zone=targets.get(e.target.closest('[data-resize]')?.dataset.resize)
    if(zone){
      const step=policy.rules.nudge*(e.shiftKey?8:2)
      if(delta)commitLayout(resizeZone(drawingLayout,zone,delta[0]*step,delta[1]*step))
      else if(e.key==='Enter'||e.key===' ')commitLayout(resizeZone(drawingLayout,zone))
      else return
      e.preventDefault()
      return
    }
    if (delta) {
      const [x,y]=delta
      const child=targets?.get(e.target.closest('.layer[data-zoom-id]')?.dataset.zoomId)
      const tile=e.shiftKey&&tileAt(e.target,true)
      const free=targets.get(e.target.closest('[data-free]')?.dataset.free)
      if(tile)commitLayout(swapTiles(drawingLayout,tile.parent,tile.ids,tile.from,tile.from+x+y*tile.columns))
      else if(e.shiftKey&&free)commitLayout(moveWorld(free,x*policy.rules.nudge,y*policy.rules.nudge))
      else if(e.shiftKey&&child?.holder)commitLayout(privateMove(child,x*policy.rules.nudge,y*policy.rules.nudge,null,e.altKey))
      else if(!opened&&!peer&&e.shiftKey&&unit&&!historic&&!deep&&!e.target.closest('.components'))send({type:'move',id:unit.id,x:unit.x+x*25,y:unit.y+y*25})
      else setCam(c=>({...c,x:c.x+x*75/c.k,y:c.y+y*75/c.k}))
    } else if(e.key==='Enter'||e.key===' ') {
      if(brush)place({x:cam.x,y:cam.y})
      else if(target)select(target.app,target.unit)
      else return
    } else if(['+','=','-'].includes(e.key)){
      container.current.focus({preventScroll:true})
      zoom(e.key==='-'?1/step:step,e.target)
    }
    else if(e.key==='Escape')cancel()
    else if(e.key==='0'&&current)zoomInto(current)
    else if(e.key==='Home'||e.key==='0')fitAll()
    else if(e.key==='Backspace'&&visits.back)visits.back()
    else return
    e.preventDefault()
  }
  const pitch=72*cam.k*2**Math.max(0,Math.floor(Math.log2(.7/cam.k)))
  const ghost=mouse??{x:cam.x,y:cam.y}
  const movePage=n=>setPage({key:pageKey,offset:n})
  const scope='Permitted centres · cells '+area.x+', '+area.y+' · '+area.w+' × '+area.h
  return <div className={'board '+(brush?'placing ':'')+(s.playing?'playing ':'')+(cam.k<.48?'far':'')}
    role="region" aria-label={peer?'Comparison canvas'+(peer==='B'?'':' '+peer):'Canvas'} data-motion={motion}
    data-area={JSON.stringify(area)} data-rows={answer.work.rows} data-cells={answer.work.cells}
    data-bytes={answer.bytes} data-revision={source.revision} tabIndex="0" ref={container} hidden={s.view==='timeline'}
    onPointerDown={down} onPointerUp={up} onPointerMove={move} onKeyDown={keyboard}
    onPointerLeave={()=>point(null)} onPointerCancel={cancelDrag}
    onLostPointerCapture={e=>{if(drag.current?.pointer===e.pointerId)cancelDrag()}}
    style={{backgroundSize:`${pitch*2}px ${pitch}px`,backgroundPosition:`${center.x-cam.x*cam.k}px ${center.y-cam.y*cam.k}px`}}>
    {ordered?<div className="area-list">
      <strong>{scope}</strong>
      <p>{view.count} in this area · {app.name} · R{app.revision}</p>
      <ol start={offset+1}>{view.items.map(p=><li key={p.id}>
        <button onClick={()=>select(p.app,p.id)}
          aria-pressed={(opened?picked:unit?.id)===p.id}>{p.name} · {p.group} · {p.id}</button>
        <OpenWorld name={p.name} open={()=>enter(source.app(p.app),[p.id])}/>
        <ComponentList region={regionFor(source.unit(p.id))} zoomInto={zoomInto}/>
      </li>)}</ol>
      <button disabled={!offset} onClick={()=>movePage(Math.max(0,offset-16))}>Previous area page</button>
      <button disabled={view.next==null} onClick={()=>movePage(view.next)}>Next area page</button>
    </div>:<div className="map-surface" ref={surface}
      style={{'--camera-duration':duration+'ms','--card-width':4*cardWidth(size)+'px'}}>
    <div className="plane" style={{transform:`translate(${center.x-cam.x*cam.k}px,${center.y-cam.y*cam.k}px) scale(${cam.k})`}}>
      {deep?<Operations {...{nodes,cursor,send,targets}} app={ownerApp} record={ownerApp.id===app.id?record:null} free={!!opened}/>:<>
      <Links apps={visible}/>
      {view.kind==='summary'&&view.items.map(bucket=><button className="cluster" key={bucket.x+','+bucket.y}
        style={{left:(bucket.x+(bucket.w-1)/2)*256,top:(bucket.y+(bucket.h-1)/2)*192,
          transform:'translate(-50%,-50%) scale('+1/cam.k+')'}}
        onClick={()=>{
          setCam({x:(bucket.x+(bucket.w-1)/2)*256,y:(bucket.y+(bucket.h-1)/2)*192,k:Math.max(.8,cam.k)})
          setMode('list')
        }}>{bucket.count} centres · {bucket.x},{bucket.y} · {bucket.w} × {bucket.h}</button>)}
      {visible.flatMap(a=>a.units.map(u=>({a,u}))).sort((a,b)=>a.u.y-b.u.y).map(({a,u})=>{
        const active=a.id===s.active, c=s.cursors[a.id]
        const selected=opened?picked===u.id:active&&unit?.id===u.id
        if(revealing||packed||opened)return <Region key={u.id} region={regionFor(packed?source.unit(u.id):u)} selected={selected}
          context={{app:source.app(a.id),record:active?record:null,cursor:c,send,s,active,zoomInto,levels,targets,arrange,enter,screenScale:cam.k,
            output:active?record:s.project.runs[c?.run],index:active?cursor?.index:c?.index}}/>
        return <Building key={u.id} unit={u} app={a} active={active} selected={selected} zoomId={targetKey(a,u.id)} enter={brush?null:enter}
          s={s} record={active?record:s.project.runs[c?.run]} index={active?cursor?.index:c?.index}/>
      })}
      </>}
      {brush&&<div className="building ghost" style={{left:ghost.x,top:ghost.y}}>
        <Site skin={brush.skin} plan={s.plan}/></div>}
    </div></div>}
    {opened&&<WorldTrail scope={opened} go={upTo}/>}
    {opened&&deep&&!nodes.length&&<div className="empty" role="status">No operations on the current output paths</div>}
    {!list.length&&!ordered&&!brush&&!opened&&<div className="empty"><Box/><h2>Place your first model</h2>
      <p>Pick a model below, then choose a spot on the canvas.</p></div>}
    {visits.issue&&<div className="scope-note" role="status">{visits.issue}</div>}
    {!deep&&<Instruments {...{hud,setHud,tray,showTray,raised,raise,widgets,setWidgets,compact:size.w<650||size.h<300,
      dock,setDock,motion,setMotion,detailMode,setDetailMode:chooseDetail,
      answer,cam:viewCamera,scope,s,peer,frame:fitAll,here,visits,levels,regionDetail,path,zoomInto,layouts,setLayouts,question,setQuestion,
      inspect:inspect&&((label)=>inspect({...here(),question:label})),
      locate:p=>{visits.depart();focus(p);setMode('map');container.current.focus({preventScroll:true})}}}/>}
    {panel&&<Tuning front={raised==='tuning'} raise={()=>raise('tuning')}
      {...{tuning,update,close:closePanel,shifted,local:pointerMode,zoom:Math.round(viewCamera.k*1000*(pointerMode&&subject?subject.base*subject.factor:1))/10,subject,
      clear:()=>setMagnifications({}),scroll,changeInput:setScroll,motion,setMotion,detailMode,chooseDetail,deep,
      reset:()=>{setMagnifications({});update(defaults);setMotion('Automatic');chooseDetail('Automatic');setScroll('auto')}}}/>}
    <div className="map-controls">
      <button ref={gear} aria-label="Advanced systems" title="Advanced systems · Tune zoom and drill-through"
        aria-expanded={panel} onClick={()=>{if(!panel)raise('tuning');setPanel(!panel)}}><Settings/></button>
      {!deep&&<button aria-pressed={ordered} onClick={()=>setMode(ordered?'map':'list')}>{ordered?'Map':'List'}</button>}
      {!deep&&<button aria-pressed={tray} title="Show or hide the instrument tray"
        onClick={()=>{
          if(!tray){
            raise('tray')
            if(!hud.length)setHud(['Location'])
          }
          showTray(!tray)
        }}>HUD</button>}
      {!ordered&&<button className="zoom-target" aria-label={'Zoom target · '+zoomLabel} aria-pressed={pointerMode}
        data-shift={shifted||undefined} title={zoomLabel+' · Tap Shift to switch · Hold Shift for one pinch or roll'} onClick={toggleTarget}>
        {pointerMode?<MousePointer2/>:<Boxes/>}<span>{zoomLabel}</span>
      </button>}
      {!ordered&&<select aria-label="Scroll input" title="Mouse wheel zooms · Trackpad scroll pans · Pinch zooms"
        value={scroll} onChange={e=>changeInput(e.target.value)}>
        <option value="auto">Auto</option><option value="mouse">Mouse</option><option value="trackpad">Trackpad</option>
      </select>}
      <button title="Zoom out" aria-label="Zoom out" onClick={()=>zoom(1/step)}><Minus/></button>
      <button aria-label="Actual size" title="Relative zoom · Reset to 100%" onClick={()=>{setMagnifications({});moveCamera({...viewCamera,k:1})}}>{Math.round(viewCamera.k*100+1e-10)}%</button>
      <button title="Zoom in" aria-label="Zoom in" onClick={()=>zoom(step)}><Plus/></button>
      <button title="Fit all · Frame the project · Home" aria-label="Fit all" onClick={fitAll}><Scan/><span>Fit all</span></button>
      {(!deep||opened)&&!ordered&&!brush&&<>
        <button className="arrange" title={deep?'Arrange operations by dependency at this zoom':'Arrange visible zones and contents at this zoom'} aria-label="Arrange to fit"
          disabled={deep?!nodes.length:!apps.length} onClick={arrangeAll}><LayoutGrid/><span>Arrange to fit</span></button>
        {modified&&<button title="Restore original positions and sizes · Keep zoom" aria-label="Restore layout"
          onClick={()=>commitLayout(privateLayout())}><RotateCcw/><span>Restore layout</span></button>}
      </>}
      <button title="Back · Backspace" aria-label="Back" disabled={!visits.back} onClick={visits.back??undefined}><ArrowLeft/><span>Back</span></button>
      {current&&<>
        <button aria-label="Drill up" title={'Drill up · '+(path.at(-2)?.trail??'Overview')}
          onClick={drillUp}><ArrowUp/><span>Drill up</span></button>
        <button aria-label="Fit region" title={'Fit region · 0 · '+current.trail}
          onClick={()=>zoomInto(current)}><Frame/><span>Fit region</span></button>
      </>}
      <button title="Find selection" aria-label="Find selection" disabled={opened?!deep&&!picked:!unit} onClick={()=>{visits.depart();focus(deep?
        nodes.find(n=>n.id===record?.trace.steps[cursor?.index]?.id)??nodes.find(n=>n.unit.id===unit?.id)??nodes[0]:
        opened?source.unit(picked):unit)}}><Focus/></button>
      {s.view==='world'&&<button aria-label={s.plan?'Isometric':'Top down'} onClick={()=>send({type:'plan'})}>
        {s.plan?<Box/>:<Grid2X2/>}<span>{s.plan?'Isometric':'Top down'}</span></button>}
      {s.view==='systems'&&!opened&&<button aria-label={deep?'Collapse':'Expand operations'} onClick={()=>send({type:'expand'})} disabled={!app.units.length}>
        <Component/><span>{deep?'Collapse':'Expand operations'}</span></button>}
      {!ordered&&<small>{pointerMode?'Zoom a model':scroll==='trackpad'?'Pinch to zoom':
        scroll==='mouse'?'Wheel to zoom':'Scroll to pan · pinch to zoom'} · Shift switches target</small>}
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
  if(!record)return <section className="timeline" aria-label="Execution timeline" tabIndex={-1}><div className="empty">
    <Waypoints/><h2>No run for this revision</h2><p>Run the application to see the order of its calculations.</p></div></section>
  const steps=record.trace.steps
  const start=Math.max(0,Math.min(cursor.index-8,steps.length-16))
  const page=steps.slice(start,start+16)
  return <section className="timeline" aria-label="Execution timeline" tabIndex={-1}>
    <div className="timeline-head"><div><small>Execution order</small><h2>{app.name}</h2></div>
      <span>Each column is one step <ArrowRight/></span></div>
    <div className="time-scroll" ref={scroller}>
      <div className="time-grid" style={{gridTemplateColumns:`154px repeat(${page.length}, 128px)`}}>
        <b className="corner">Model instance</b>
        {page.map((e,i)=><button key={e.id} className="tick" aria-label={'Go to step '+(start+i+1)}
          onClick={()=>send({type:'seek',index:start+i})}>{String(start+i+1).padStart(2,'0')}</button>)}
        {app.units.flatMap(u=>[<strong key={u.id} className="lane">{u.name}</strong>,...page.map((e,i)=>
          <div className={'cell '+(start+i===cursor.index?'current':'')} key={u.id+e.id}>
            {owner(record,e.id)?.id===u.id&&<button aria-label={'Step '+(start+i+1)+' · '+e.name}
              aria-current={start+i===cursor.index?'step':undefined} onClick={()=>send({type:'seek',index:start+i})}>
              {e.name}<b>{start+i<=cursor.index?e.value:'Later'}</b>
            </button>}
          </div>)])}
      </div>
    </div>
  </section>
}

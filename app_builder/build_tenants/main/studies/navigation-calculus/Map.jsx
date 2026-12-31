import React,{useMemo,useRef,useLayoutEffect,useState} from 'react'
import {ArrowRight,ChevronRight,Maximize,Minus,Plus,Move,Undo2,Layers3,Database,Server,Building2,ClipboardList,FileCheck2,Blocks,BookOpen,GitFork,Workflow,History,Route,Package,Activity,Shield,Settings,ScrollText,RadioTower,Factory,Cpu,Receipt,ChartColumn,FolderOpen,MapPin,Scale,Eye,Cloud,PanelsTopLeft,UserRound,Network} from 'lucide-react'
import {getPlace,subject,posKey,projection,pathOf} from './navigation.mjs'

export function styleFor(d,n){
  const route=pathOf(d,n.id)
  const world=d.nodes[route[0]?.pick]||n
  return {colour:n.colour||world.colour||'#87e1cf',skin:n.skin||world.skin||'spire'}
}
const corners=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]
const iso=([x,y],z=0)=>[(x-y)*.86,(x+y)*.405-z]
const pt=points=>points.map(p=>p.join(',')).join(' ')
const facet=(a,b,c,d)=>pt([a,b,c,d])
function Tower({x,y,w=17,d=w,h=28,tint='#add2ed',windows=true,z=0}) {
  const q=corners(x,y,w,d), [a,b,c,e]=q.map(p=>iso(p,z+h)), [,f,g,i]=q.map(p=>iso(p,z))
  return <g>
    <polygon points={facet(e,c,g,i)} fill={tint}/><polygon points={facet(e,c,g,i)} opacity=".42" fill="#162046"/>
    <polygon points={facet(b,c,g,f)} fill={tint}/><polygon points={facet(b,c,g,f)} opacity=".72" fill="#0b1632"/>
    {windows&&Array.from({length:Math.floor((h-3)/6)},(_,l)=><g key={l} transform={'translate(0 '+(4+l*6)+')'} strokeWidth={1.9}>
      <line x1={e[0]+2} y1={e[1]+1} x2={c[0]-2} y2={c[1]-1} stroke={l%4===2?'#1a2c45':l%5===0?'#ffe7b5':tint} strokeDasharray="3 1.3"/>
      <line x1={c[0]+2} y1={c[1]-1} x2={b[0]-2} y2={b[1]+1} stroke={l%3===1?tint:'#192843'} strokeDasharray="2 2"/>
    </g>)}
    <polygon points={facet(a,b,c,e)} fill={tint} stroke="#eef9ff" strokeOpacity=".55" strokeWidth=".65"/>
    {windows&&<polygon points={pt(corners(x+2,y+2,w-4,d-4).map(p=>iso(p,z+h+.1)))} fill="#20304a" opacity=".4"/>}
  </g>
}
function Tree({x,y}) {
  return <g transform={'translate('+x+' '+y+')'}><path d="M0 0V-8" stroke="#776c51" strokeWidth="1.8"/>
    <path d="M-5 -3L0 -19L5 -3L0 -1Z" fill="#36887e"/><path d="M-5 -3L0 -19V-1Z" fill="#8ad9a3"/></g>
}
function Wind({x,y,h=42}) {
  return <g transform={'translate('+x+' '+y+')'}>
    <path d={'M-2 0L0 -'+h+'L2 0Z'} fill="#e6efff"/>
    <g transform={'translate(0 -'+h+')'}>
      {[10,130,250].map(a=><path key={a} d="M-1 0L-2 -7L0 -23L1 -6Z" transform={'rotate('+a+')'} fill="#fff"/>)}
      <circle r="2.8" fill="#9ebdce" stroke="#fff"/>
    </g>
  </g>
}
function Tank({x,y}) {
  return <g transform={'translate('+x+' '+y+')'}><path d="M-15 0v-21h30v21a15 7 0 0 1 -30 0" fill="#92a8ba"/>
    <path d="M-14 1v-20h10v25z" fill="#d6e2e3"/>
    <ellipse cy="-21" rx="15" ry="7" fill="#f8f4e9"/><ellipse cy="-21" rx="11" ry="5" fill="#b4c4d6"/>
    <path d="M-15 -10a15 7 0 0 0 30 0" fill="none" stroke="#fe9c58" strokeWidth="3"/></g>
}
function Skyline({skin,c}) {
  switch(skin) {
    case 'cube':return <>
      {[-31,26].map((x,i)=><Tower key={i} x={x} y={-34} w={12} h={24+i*6} tint={c}/>)}
      <Tower x={-25} y={-25} w={50} h={10} tint={c}/>
      <Tower x={-20} y={-20} w={40} h={11} z={14} tint="#c3b4ff"/>
      <Tower x={-16} y={-16} w={32} h={12} z={30} tint={c}/>
      {[51,58,65].map((z,i)=><Tower key={i} x={-14} y={-14} w={28} h={4} z={z} windows={false} tint={i===2?'#dfd4ff':c}/>)}
      <path d="M0 -80l13 6-13 6-13-6zM0 -80v12" fill="none" stroke="#fff" strokeWidth="1.6"/>
      <Tower x={-22} y={29} w={13} h={18} tint="#89ccff"/>
      <Tower x={28} y={4} w={11} h={14} tint={c}/></>
    case 'wind':case 'port':return <>
      <Tower x={-45} y={-27} w={54} d={11} h={9} tint="#a1f2db"/>
      <Wind x={-40} y={2} h={39}/><Wind x={-3} y={-9} h={58}/><Wind x={37} y={1} h={41}/>
      <Tower x={-12} y={9} w={36} d={19} h={13} tint="#dbf4e1"/><Tower x={26} y={-8} w={16} d={28} h={10} tint={c}/>
      <path d="M-67 6l53 25 13-6" fill="none" stroke="#69d1e9" strokeWidth="3"/>
    </>
    case 'oil':return <>
      {[[-32,-23],[-14,-33],[10,-35]].map(([x,y],i)=><g key={i}>
        <Tower x={x} y={y} w={8} h={41+i*6} tint={c} windows={false}/>
        <Tower x={x} y={y} w={8} h={6} z={32+i*6} tint="#faf3db" windows={false}/></g>)}
      <Tower x={-32} y={-7} w={45} d={24} h={22} tint={c}/>
      <Tank x={-33} y={9}/><Tank x={33} y={8}/><Tank x={5} y={21}/>
    </>
    case 'data':return <>
      {[-38,-12,14].map((x,i)=><Tower key={i} x={x} y={-31} w={20} d={29} h={46-i*6} tint={c}/>)}
      {[-28,0,28].map((x,i)=><Tower key={i} x={x} y={8} w={22} d={18} h={18+i*3} tint="#b4d8ee"/>)}
      <path d="M0 -53v-14q15 1 13-13h-27" fill="none" stroke="#d7eeff" strokeWidth="1.8"/>
      <path d="M-12 -81q14 22 28 0z" fill="#ddeaff"/><circle cx="2" cy="-85" r="2.5" fill={c}/>
    </>
    case 'farm':return <>
      <Tower x={-36} y={-31} w={29} d={25} h={24} tint="#ffbe86"/>
      <path d="M-36 -26l25 -20 19 10 3 14-20-8z" fill="#de865a"/>
      <Wind x={24} y={-8} h={38}/>
      {Array.from({length:7},(_,i)=><Tower key={i} x={-30+i*9} y={6} w={7} d={30} h={4} windows={false} tint={i%2?'#efd082':c}/>)}
    </>
    default:return <>
      {[[ -36,-17,44],[-13,-27,skin==='spire'?78:56],[13,-30,40],[-12,1,33],[14,-3,47],[-6,23,18]].map(([x,y,h],i)=>
        <Tower key={i} x={x} y={y} w={18} h={h} tint={i%3===0?'#d0e4f3':c}/>)}
      {skin==='spire'&&<path d="M12 -91v-15" stroke="#e7f4ff" strokeWidth="1.5"/>}
    </>
  }
}
export function Island({skin,colour,active=false}) {
  const top=[[-86,0],[-40,-26],[0,-33],[43,-26],[86,0],[48,25],[0,35],[-47,25]]
  return <svg viewBox="-117 -112 234 178" className="island" aria-hidden="true">
    <ellipse cx="0" cy="20" rx="100" ry="38" stroke={colour} strokeWidth={active?1.4:.65} strokeOpacity={active?.95:.45} fill={colour} fillOpacity=".08"/>
    {active&&<ellipse cy="20" rx="109" ry="43" stroke={colour} strokeWidth=".8" strokeDasharray="14 5 2 5" opacity=".75" fill="none"/>}
    {top.slice(4).map(([x,y],j)=>{
      const [nx,ny]=top[(j+5)%8]
      return <g key={x}><path d={`M${x} ${y} L${nx} ${ny} l${-nx*.13} 13 L${x*.87} ${y+13}Z`} fill={colour}/>
        <path d={`M${x} ${y} L${nx} ${ny} l${-nx*.13} 13 L${x*.87} ${y+13}Z`} opacity={.55+j*.085} fill="#081326"/>
        <path d={`M${x*.91} ${y+9}L${nx*.91} ${ny+9}`} stroke={colour} strokeWidth=".9" strokeDasharray="9 3 2 2" opacity=".75"/></g>
    })}
    <polygon points={pt(top)} fill="#27405b" stroke={colour} strokeWidth="1.4"/>
    <polygon points={pt(top)} fill={colour} fillOpacity={['farm','wind'].includes(skin)?.46:.21}/>
    <path d="M-55 -14l88 41M-53 19l89-42M-35 27l92-43" stroke={colour} opacity=".5" strokeWidth="2" fill="none"/>
    <Skyline skin={skin} c={colour}/>
    <Tree x={-57} y={8}/><Tree x={-45} y={16}/><Tree x={54} y={10}/>
  </svg>
}

// Category and exact identity, never the display name, choose the mark.
const symbols={mirror:PanelsTopLeft,verbs:Route,'project/project-recovery':History,
  'project/roadmap':MapPin,'project/workstreams':Workflow,'project/sidecar-calculus':GitFork,history:Blocks,
  briefs:ScrollText,renderer:PanelsTopLeft,host:Settings,transition:Workflow,materials:Database, snapshot:Eye,lens:Scale,
  terminal:Factory,audit:ClipboardList,regional:ChartColumn,'cost-model':Receipt,'harbour-replay':History,
  'project/oil-app':Blocks,'project/oil-power':Package,arrival:History,decisions:ClipboardList,substation:RadioTower,
  'project/stdo':BookOpen,'project/build-chain':Workflow,tickets:ClipboardList,
  cloud:Cloud,monte:ChartColumn,platform:Server,g7:ScrollText,'g7-close':History,lot:Package,futures:ChartColumn,fx:Scale,measures:Scale}
function glyph(n) {
  if(Object.hasOwn(symbols,n.id))return symbols[n.id]
  if(n.kind==='Project')return FolderOpen
  if(n.kind==='Model')return Blocks
  if(n.kind==='Application')return PanelsTopLeft
  if(n.kind==='Operation')return Route
  if(/human|decision|role|reviewer/i.test(n.kind))return UserRound
  if(/risk|authority|policy|check|rule|limit|obligation/i.test(n.kind))return Shield
  if(/cost|charge|cash|deal|valuation|price|estimate/i.test(n.kind))return Receipt
  if(/algorithm|calculation|program|computation/i.test(n.kind))return Cpu
  if(/record|evidence|log|observation|receipt/i.test(n.kind))return FileCheck2
  if(/stage|shipment|inventory|production/i.test(n.kind))return Package
  if(/mixed|control|pattern/i.test(n.kind))return Network
  return n.children.length?Building2:n.links.length?Activity:ScrollText
}
function Mark({n}) {
  const Glyph=glyph(n)
  return <span className="mark" aria-hidden="true"><Glyph/></span>
}
const atlas=[[-186,-224],[186,-224],[356,0],[0,0],[-356,0],[-186,224],[186,224]]
const cell=(i,count)=>{
  const cols=Math.ceil(Math.sqrt(count*1.32)),rows=Math.ceil(count/cols)
  return [(i%cols-(Math.min(cols,count-Math.floor(i/cols)*cols)-1)/2)*255,(Math.floor(i/cols)-(rows-1)/2)*212]
}
export function layout(d,state){
  const v=state.visit, root=v.surface===d.root, children=d.nodes[v.surface].children
  const sites=children.map((p,i)=>{
    const n=d.nodes[p.ref], position=state.positions[posKey(v.surface,p.id)]
    const [x,y]=root?atlas[i]:cell(i,children.length)
    return {...p,n,...styleFor(d,n),homeX:x,homeY:y,x:position?.x??x,y:position?.y??y}
  })
  const edges=[]
  for (const site of sites) for (const l of site.n.links){
    const candidates=sites.filter(t=>t.ref===l.to)
    if(candidates.length===1&&candidates[0]!==site)edges.push({s:site,t:candidates[0],l})
  }
  return {sites,edges}
}
const round=n=>Math.round(n*100)/100
export function MapView({d,state,send,mode,setMode}) {
  const v=state.visit, current=d.nodes[v.surface], root=v.surface===d.root
  const {sites,edges}=useMemo(()=>layout(d,state),[d,v.surface,state.positions])
  const ref=useRef(null),drag=useRef(null),skip=useRef(false),wheel=useRef(0),gesture=useRef(null)
  const [size,resize]=useState({w:960,h:680})
  useLayoutEffect(()=>{
    const ob=new ResizeObserver(([e])=>resize({w:e.contentRect.width,h:e.contentRect.height}))
    ob.observe(ref.current)
    return ()=>ob.disconnect()
  },[])
  const width=Math.max(...sites.map(p=>Math.abs(p.homeX)*2))+248
  const height=Math.max(...sites.map(p=>Math.abs(p.homeY)*2))+(root?242:212)
  const fit=Math.min(1.22,(size.w-16)/width,(size.h-26)/height)
  const scale=Math.max(.29,fit)*v.z, selected=sites.find(x=>x.id===v.pick)
  const pan=(x,y)=>send({type:'pan',x:round(x),y:round(y)})
  const zoom=(z)=>send({type:'zoom',z:round(z)})
  function fitAll(){
    const xs=sites.map(s=>s.x),ys=sites.map(s=>s.y)
    const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys)
    const z=Math.min(1,width/(right-left+248),height/(bottom-top+(root?242:212)))
    zoom(z)
    const moved=sites.some(s=>s.x!==s.homeX||s.y!==s.homeY)
    pan(moved?-(right+left)/2:0,moved?-(top+bottom)/2:0)
  }
  function enter(site) {
    if(site?.n.children.length)send({type:'enter',pick:site.id})
  }
  function choose(site) {
    if(skip.current){skip.current=false;return}
    if(v.pick===site.id && !mode)enter(site)
    else send({type:'select',pick:site.id})
  }
  function down(e){
    gesture.current=null
    if(e.button!==0)return
    const p=e.target.closest('[data-pick]')?.getAttribute('data-pick')
    const site=mode&&sites.find(x=>x.id===p)
    if(site&&v.pick!==p)send({type:'select',pick:p})
    drag.current={x:e.clientX,y:e.clientY,ox:site?site.x:v.x,oy:site?site.y:v.y,site,scale}
    skip.current=false
  }
  function move(e){
    const g=drag.current
    if(!g)return
    const dx=e.clientX-g.x,dy=e.clientY-g.y
    if(Math.hypot(dx,dy)<5&&!skip.current)return
    if(!skip.current)e.currentTarget.setPointerCapture(e.pointerId)
    skip.current=true
    const x=round(g.ox+dx/g.scale),y=round(g.oy+dy/g.scale)
    if(g.site)send({type:'move',x,y})
    else pan(x,y)
  }
  function key(e){
    const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
    if(!delta)return
    e.preventDefault()
    if(mode&&selected)send({type:'move',x:selected.x+delta[0]*18,y:selected.y+delta[1]*18})
    else pan(v.x-delta[0]*36/v.z,v.y-delta[1]*36/v.z)
  }
  function scroll(e) {
    if(Math.abs(e.deltaY)<1||Date.now()<wheel.current)return
    const p=e.target.closest('[data-pick]')?.getAttribute('data-pick')
    const target=sites.find(x=>x.id===p)
    const now=Date.now(),g=gesture.current
    // One wheel burst = one entry. An empty part of the map is never an entrance.
    if(!g||g.surface!==v.surface||g.pick!==p||now-g.last>350||e.deltaY>0)
      gesture.current={surface:v.surface,pick:p,start:{x:v.x,y:v.y,z:v.z}}
    gesture.current.last=now
    if(e.deltaY<0 && v.z>=2.45 && target?.n.children.length && !mode) {
      wheel.current=now+650
      send({type:'enter',pick:p,start:gesture.current.start})
      gesture.current=null
      return
    }
    const z=Math.max(.42,Math.min(2.5,round(v.z*Math.exp(Math.max(-.21,Math.min(.21,-e.deltaY*.003))))))
    const rect=ref.current.getBoundingClientRect()
    const factor=(v.z/z-1)/scale
    pan(v.x+(e.clientX-rect.left-rect.width/2)*factor,v.y+(e.clientY-rect.top-rect.height/2)*factor)
    zoom(z)
  }
  const style={transform:'translate(-50%,-50%) scale('+scale+') translate('+v.x+'px,'+v.y+'px)'}
  return <div className="frame">
    <div className="sky" ref={ref} tabIndex={0} aria-label="Spatial map. Arrow keys pan. Select a site, then enter."
      onKeyDown={key} onPointerDown={down} onPointerMove={move} onPointerUp={()=>{drag.current=null}}
      onPointerCancel={()=>{drag.current=null}} onWheel={scroll}
      onClick={e=>{if(!skip.current&&e.target===ref.current)send({type:'select',pick:null});skip.current=false}}>
      <div className={'space'+(root?' overview':'')} style={style}>
        {root&&<div className="orbit"/>}
        <svg className="routes" width="2" height="2" viewBox="-1 -1 2 2" aria-hidden="true">
          {edges.map(({s,t,l},i)=>{
            const bright=v.pick===s.id||v.pick===t.id
            const path='M'+s.x+' '+s.y+' Q'+((s.x+t.x)/2+(t.y-s.y)*.13)+' '+((s.y+t.y)/2+(s.x-t.x)*.13)+' '+t.x+' '+t.y
            return <g key={l.id} opacity={bright?.94:.5} style={{color:bright?s.colour:'#72a4c2'}}>
              <path d={path} fill="none" stroke="currentColor" strokeWidth="5" opacity=".13"/>
              <path d={path} fill="none" stroke="currentColor" strokeWidth={bright?1.6:1} strokeDasharray={l.kind==='input'?'none':'5 5'}/>
              <circle r="3" fill={s.colour} className="signal"><animateMotion dur={4+i%4+'s'} repeatCount="indefinite" path={path}/></circle>
            </g>
          })}
        </svg>
        {sites.map(p=>{
          const n=p.n, active=p.id===v.pick, title=p.title||n.title
          const tagged=v.overlay!=='Structure'
          const detail=v.z>1.28
          const district=root||n.skin
          const short=v.z<.7 && !active
          return <button key={p.id} type="button" aria-pressed={active} aria-label={title} title={title+' · '+n.owner}
            className={'site'+(active?' selected':'')+(mode?' movable':'')+(short?' compact':'')+(detail?' detail':'')} data-pick={p.id} data-focus={'site:'+p.id}
            style={{'--tone':p.colour,left:p.x,top:p.y,'--label':Math.max(1,Math.min(1.37,.85/scale))}}
            onClick={()=>choose(p)} onKeyDown={e=>{if(e.key==='Enter'&&n.children.length){e.preventDefault();enter(p)}}}>
            {district?<Island skin={p.skin} colour={p.colour} active={active}/>:<Mark n={n}/>}
            <span className="plate"><span className="pin"/><span>{title}</span>{n.children.length>0&&<ChevronRight size={15}/>}</span>
            {(tagged||root||detail)&&<span className="badge">{tagged?projection(d,v,n):n.children.length?n.children.length+' places':n.kind+' · rev '+n.revision}</span>}
          </button>
        })}
      </div>
    </div>
    <div className="mapTools tools">
      <button aria-label="Zoom out" onClick={()=>zoom(v.z/1.24)} disabled={v.z<=.42}><Minus/></button>
      <button onClick={fitAll} title="Fit map" aria-label="Fit map"><Maximize/><small>{Math.round(100*v.z)}%</small></button>
      <button aria-label="Zoom in" onClick={()=>zoom(v.z*1.24)} disabled={v.z>=2.5}><Plus/></button>
      <span className="sep"/>
      <button aria-label="Arrange places" title="Move one appearance in your private layout" aria-pressed={mode} onClick={()=>setMode(!mode)}><Move/></button>
      {mode&&selected&&<button aria-label="Reset selected position" onClick={()=>send({type:'move',x:0,y:0,reset:true})}><Undo2/></button>}
    </div>
    <span className="hint">{mode?'Drag a site or use arrow keys · private layout':v.z>=2.45?'Zoom again over a site to enter':root?'Select a world · scroll to zoom · drag to pan':current.children.length+' places · '+edges.length+' internal links'}</span>
  </div>
}
export function ListView({d,state,send,listRef}) {
  const v=state.visit
  return <div className="list" ref={listRef}><ol>{d.nodes[v.surface].children.map(p=>{
    const n=d.nodes[p.ref]
    return <li key={p.id} className={p.id===v.pick?'chosen':''}>
      <button data-focus={'site:'+p.id} onClick={()=>send({type:'select',pick:p.id})} aria-pressed={p.id===v.pick}>
        <Layers3 color={styleFor(d,n).colour}/><span><b>{p.title||n.title}</b>
        <small>{projection(d,v,n)} · {n.owner} · {n.id}</small>{n.summary}</span></button>
      {n.children.length>0&&<button aria-label={'Enter '+(p.title||n.title)} onClick={()=>send({type:'enter',pick:p.id})}><ArrowRight/></button>}
    </li>
  })}</ol></div>
}

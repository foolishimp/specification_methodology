import {Relief,Link,Instrument} from './renderers.jsx'
import {reading,description,box} from './presentation.mjs'
import {connections,expansion,network,label} from './detail.mjs'
import {Minimap} from './panels.jsx'
import {bindCanvas,wheelFactor} from './input.mjs'
import React,{useMemo,useRef,useLayoutEffect,useState} from 'react'
import {ArrowRight,ChevronRight,Maximize,Minus,Plus,Move,Undo2,Layers3,Database,Server,Building2,ClipboardList,FileCheck2,Blocks,BookOpen,GitFork,Workflow,History,Route,Package,Activity,Shield,Settings,ScrollText,RadioTower,Factory,Cpu,Receipt,ChartColumn,FolderOpen,MapPin,Scale,Eye,Cloud,PanelsTopLeft,UserRound,Network} from 'lucide-react'
import {projection,pathOf} from './navigation.mjs'
import {targetAt,atlas,camera,local,lens,focusFrame,fit,midpoint,moveCamera,project,pathKey,scene,travel,clamp} from './geometry.mjs'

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
function Derrick({x,y,flip=false}){
  return <g transform={'translate('+x+' '+y+') scale('+(flip?-1:1)+' 1)'}>
    <path d="M-12 2L-3 -44 6 -43 12 3M-10 -5L9 -21H-8L6 -37M-5 -35H6L-10 -6" stroke="#eaa15f" strokeWidth="2.7" fill="none"/>
    <path d="M-20 -46L4 -53 42 -74 44 -70 3 -46 -20 -41Z" fill="#ffd882" stroke="#e39a56"/>
    <path d="M-16 -47L-3 -62 42 -74M42 -71V-35" stroke="#fff4c2" fill="none"/>
    <path d="M36 -34H48M-21 -44H-12" stroke="#354451" strokeWidth="5"/>
    <rect x="-6" y="-49" width="13" height="9" rx="1" fill="#ffb461"/><path d="M-4 -45H5" stroke="#305369" strokeWidth="4"/>
  </g>
}
function Port({terminal,c}){
  return <>
    <path d="M-81 2L-7 34 71 2 12 -21Z" fill="#20708a"/>
    <path d="M-61 9L-5 33 71 1M-65 -7L13 26" stroke="#a5fbdf" strokeWidth="1.4" fill="none"/>
    <Tower x={-36} y={-31} w={67} d={43} h={7} tint="#adc5cb"/>
    <Derrick x={34} y={-7}/>
    {terminal?<><Tank x={-23} y={-13}/><Tank x={7} y={-17}/><Tank x={-11} y={1}/></>:
      <><Wind x={-36} y={-5} h={44}/><Wind x={-5} y={-7} h={61}/>
        <Tower x={-9} y={-5} w={30} d={16} h={14} tint={c}/></>}
    {['#e8915a','#94d2ec','#ffe4b0'].map((t,i)=><Tower key={i} x={17+i*9} y={-19} w={8} d={15} h={8} tint={t} windows={false}/>)}
    <g transform="translate(-26 19) rotate(23)">
      <path d="M-28 -5H20L31 0 20 6H-25Z" fill="#243c58" stroke="#94c5cf"/>
      <path d="M-23 -4H-15V3H-23Z" fill="#fcf4dd"/>
      <path d="M-11 -2H20" stroke="#ea8d59" strokeDasharray="8 2" strokeWidth="6"/>
    </g>
  </>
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
    case 'wind':case 'port':return <Port terminal={skin==='port'} c={c}/>
    case 'city':return <>
      <Tower x={-44} y={-16} w={18} h={44} tint="#c3c9df"/>
      <Tower x={-25} y={-39} w={23} h={68} tint={c}/>
      <Tower x={3} y={-41} w={17} h={50} tint="#f6c895"/>
      <Tower x={-25} y={-10} w={58} d={38} h={8} tint="#b1bece"/>
      <Tower x={-20} y={-7} w={49} d={30} h={21} z={8} tint="#e4d5c8"/>
      {[-20,-11,-2,7,16,25].map(x=><Tower key={x} x={x} y={23} w={4} h={21} z={8} windows={false} tint="#ffe8ce"/>)}
      <Tower x={-23} y={-9} w={56} d={38} h={5} z={29} windows={false} tint="#ffd2a8"/>
      <Tower x={-14} y={-4} w={40} d={22} h={3} z={34} windows={false} tint={c}/>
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
    <path d="M-68 -6L-14 21L50 -11M-48 -18L28 19L61 3" stroke="#163140" strokeWidth="4" fill="none"/>
    <path d="M-68 -6L-14 21L50 -11M-48 -18L28 19L61 3" stroke="#ffe7a6" strokeDasharray="4 4" strokeWidth="1.2" fill="none"/>
    <Skyline skin={skin} c={colour}/>
    {skin==='cube'&&<g stroke="#97ecff" fill="none" strokeWidth="1.3">
      <path d="M-57 4V-36L0 -64 57 -36V5L0 32Z" opacity=".72" strokeDasharray="3 3"/>
      {[-1,1].map(k=><g key={k}><circle cx={57*k} cy="-36" r="4" fill="#122c48"/><circle cx={57*k} cy="4" r="2.5" fill="#85fbe1"/></g>)}
    </g>}
    <Tree x={-57} y={8}/><Tree x={-45} y={16}/><Tree x={54} y={10}/>
  </svg>
}

// Category and exact identity, never the display name, choose the mark.
const symbols={PanelsTopLeft,Route,History,MapPin,Workflow,GitFork,Blocks,ScrollText,Settings,Database,Eye,Scale,Factory,ClipboardList,ChartColumn,Receipt,Package,RadioTower,BookOpen,Cloud,Server}
function glyph(n) {
  const landscapes={wind:Factory,city:ChartColumn,cube:Layers3,farm:Package,spire:Blocks,oil:Database,data:Server}
  if(!n.icon&&Object.hasOwn(landscapes,n.skin))return landscapes[n.skin]
  if(Object.hasOwn(symbols,n.icon))return symbols[n.icon]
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
export function Reading({result}) {
  return <span className="result" data-kind={result.kind}>
    <span className="standing">{result.standing}</span>
    <span>{result.value}</span>
  </span>
}

const centre={x:0,y:0}
const abbreviation=name=>name.split(/[^a-z0-9]+/i).map(w=>w[0]).join('').toUpperCase()
const Artwork=React.memo(function Artwork({n,district,skin,colour,active}){
  return district?<Island skin={skin} colour={colour} active={active}/>:<Mark n={n}/>
})
export function Canvas({drawing,d,world,c,size,v,current,choose,mode,prefs,setPrefs,fitAll}){
  const open=!mode&&prefs.mode!=='Automatic'?expansion(world,current,c.k*current.span/lens(size),prefs):null
  const links=useMemo(()=>connections(world),[world])
  const {sites,regions,edges}=scene(world,c,size,mode?current:null,open)
  const closed=open&&!open.has(current.key)
  const captions=[]
  if(open)for(const {f,x,y,w,h} of regions){
    const worldLabel=!f.parent.parent
    const top=worldLabel&&y>=-size.h/2?Math.max(15-size.h/2,y-h/2):y-h/2
    if(w<(worldLabel?42:148)||Math.abs(x)>size.w/2-Math.min(83,w/2)||Math.abs(top)>size.h/2-14)continue
    if(captions.some(a=>Math.abs(top-a.top)<27&&Math.abs(x-a.x)<Math.min(171,(w+a.w)/2)))continue
    captions.push({f,x,top,w})
  }
  const process=drawing==='Process',terrain=drawing==='Terrain'
  const tagged=v.overlay!=='Structure'
  // Drawing and connector geometry use the same screen rectangle.
  function measure(p,x,y,scale){
    const root=!p.frame.parent
    const expanded=open&&prefs.mode!=='Minimal'
    const target=targetAt(x,y,scale,root,open,expanded,tagged,captions,size)
    if(!target)return null
    let {width,height}=box(scale,root,drawing,tagged)
    height=Math.min(height,target.clearance)
    const compact=terrain?target.symbol:width<56||height<36
    if(compact)width=height=Math.max(24,Math.min(34,height))
    // Keep the exposed part of a fringe target reachable. Process ports
    // follow the painted rectangle, including this edge adjustment.
    if(target.onScreen&&!target.centred){
      if(Math.abs(x)>=size.w/2)width=Math.max(width,target.w)
      if(Math.abs(y)>=size.h/2)height=Math.max(height,target.h)
    }
    return {x,y,width,height,tiny:target.tiny,compact,expanded,target}
  }
  const ports=new Map()
  if(process)for(const {p,x,y,scale,opacity} of sites){
    if(opacity<.5)continue
    const bounds=measure(p,x,y,scale)
    if(bounds&&(!open||!bounds.tiny||p.frame.parent))ports.set(p,bounds)
  }
  const obstacles=[...ports.values()]
  const net=open&&network(links,open,c,size,process?ports:null)
  const routed=process&&open?links.filter(({a,b})=>a.frame===b.frame&&ports.has(a)&&ports.has(b))
    .map(link=>({...link,f:link.a.frame,opacity:1})):edges
  // One batched path per colour for the small structure. Expanded
  // placements remain visible as connection points inside their outlines.
  const dots=new Map()
  let marks=0
  if(open)for(const p of world.sites){
    if(!open.has(p.frame.key))continue
    const {x,y}=project(c,p)
    if(Math.abs(x)>size.w/2||Math.abs(y)>size.h/2)continue
    const colour=styleFor(d,p.n).colour
    const r=clamp(c.k*p.frame.unit*8,.7,2.4)
    dots.set(colour,(dots.get(colour)||'')+'M'+(x-r).toFixed(2)+' '+y.toFixed(2)+'h'+(2*r).toFixed(2))
    marks++
  }
  const cache=useMemo(()=>new Map(),[v.cases,v.via,v.overlay,d,drawing])
  const read=n=>{
    if(!cache.has(n))cache.set(n,reading(d,v,n,drawing))
    return cache.get(n)
  }
  const tone=f=>styleFor(d,d.nodes[f.id]).colour
  const selected=open&&open.has(current.key)&&current.sites.find(p=>p.id===v.pick)
  const pin=selected&&project(c,selected)
  const origin=project(c,world.root)
  const scale=c.k
  const octave=Math.log2(scale*32)
  const phase=octave-Math.floor(octave)
  const visible=mode||sites.some(s=>s.opacity>=.48&&Math.abs(s.x)<size.w/2&&Math.abs(s.y)<size.h/2)
  const nearest=visible||open?null:world.sites.reduce((best,p)=>{
    const {x,y}=project(c,p),dist=Math.hypot(x,y)
    return !best||dist<best.dist?{p,x,y,dist}:best
  },null)
  return <div className="space">
    {[0,1].map(layer=>{
      const spacing=24*Math.pow(2,phase+layer)
      return <div key={layer} className="gridDots" aria-hidden="true" style={{
        width:size.w,height:size.h,opacity:layer?1-phase:phase,backgroundSize:spacing+'px '+spacing+'px',
        backgroundPosition:(origin.x%spacing+size.w/2-spacing/2)+'px '+(origin.y%spacing+size.h/2-spacing/2)+'px'
      }}/>
    })}
    {terrain&&<Relief places={world.root.sites} origin={origin} scale={scale}/>}
    {terrain&&scale<2&&<div className="orbit" style={{left:origin.x,top:origin.y,scale:String(scale),transformOrigin:'0 0',opacity:Math.min(1,2-scale)}}/>}
    {regions.map(({f,x,y,w,h,opacity})=>{
      if(w>size.w*6||h>size.h*6||open&&w<8)return null
      // Automatic captions sit on the border. Leave it clear behind a card.
      const caption=opacity>=.5&&!open&&(terrain||!sites.some(site=>{
        if(site.opacity<.5)return false
        const card=box(site.scale,!site.p.frame.parent,drawing,tagged)
        return Math.abs(site.y-(y-h/2))<card.height/2+14&&
          Math.abs(site.x-x)<(card.width+Math.min(w,230))/2
      }))
      return <div key={f.key} className={open&&w<170?"district fine":"district"} data-region={f.id} aria-hidden="true"
        style={{left:x,top:y,width:w,height:h,opacity,'--tone':tone(f)}}>
        {caption&&<span>{d.nodes[f.id].title}</span>}
      </div>
    })}
    <svg className="routes" width="2" height="2" viewBox="-1 -1 2 2" aria-hidden="true">
      {net&&<g className="weave" data-marks={marks} data-expanded={open.size} data-links={net.counts[0]} data-cross={net.counts[1]}>
        <path d={net.paths[1]} stroke="#91bfe7" opacity=".17" strokeWidth=".75" fill="none"/>
        <path d={net.paths[0]} stroke="#9acef3" opacity=".52" strokeWidth="1" fill="none"/>
        {[...dots].map(([colour,d])=><path key={colour} d={d} stroke={colour} strokeLinecap="round" strokeWidth="1.9"/>)}
        {pin&&Math.abs(pin.x)<size.w/2&&Math.abs(pin.y)<size.h/2&&<circle cx={pin.x} cy={pin.y} r="6" stroke="#ffde97" fill="#ffde9730" strokeWidth="1.5"/>}
      </g>}
      {routed.map(entry=>{
        const {f,a,b,edge}=entry
        const bright=current===f&&(v.pick===a.id||v.pick===b.id)
        return <Link key={f.key+edge.id} drawing={drawing} entry={entry} bright={bright}
          colour={styleFor(d,a.n).colour} ports={ports} obstacles={obstacles}/>
      })}
    </svg>
    {captions.map(({f,x,top,w})=>{
      const p=f.parent.sites.find(p=>p.inside===f)
      const active=f.parent===current&&v.pick===p.id
      return <button className="districtLabel" key={f.key} style={{left:x,top,maxWidth:Math.min(w-8,166),'--tone':tone(f)}}
        title={label(f)} aria-label={'Enter area '+label(f)} aria-current={active?'location':undefined}
        onClick={()=>choose(p,true)}><span>{w<69?abbreviation(label(f)):label(f)}</span>{w>=115&&<ChevronRight size={12}/>}</button>
    })}
    {sites.map(({p,x,y,scale,opacity})=>{
      const {frame:f,n}=p, here=f===current, active=here&&p.id===v.pick, title=p.title||n.title
      const root=!f.parent, district=root||!!n.skin
      const {colour,skin}=styleFor(d,n)
      const bounds=ports.get(p)??measure(p,x,y,scale)
      if(!bounds)return null
      const {width,height,tiny,expanded,compact}=bounds
      if(open&&root&&tiny&&(Math.abs(x)>size.w/2||Math.abs(y)>size.h/2))return null
      if(open&&root&&tiny)return <button key={p.id} aria-pressed={active} aria-description={description(read(n))||undefined} className="districtLabel" style={{left:x,top:y,'--tone':colour}}
        aria-label={title} title={[title,description(read(n))].filter(Boolean).join(' · ')} onClick={()=>choose(p,false)} onKeyDown={e=>{
          if(e.key==='Enter'){e.preventDefault();choose(p,true)}
        }}>{abbreviation(title)}</button>
      if(closed&&p.inside&&current.path[p.frame.path.length]?.pick===p.id&&
        pathKey(current.path.slice(0,p.frame.path.length))===p.frame.key)return null
      const result=read(n)
      const level=clamp((width-60)/105,0,1)
      let icon=Math.min(1.12,scale*(district?1:1.07))*(tagged?.74:1)
      if(expanded&&!compact){
        const reserved=tagged?94:root||scale>1.15?54:32
        icon=Math.min(icon,(height-reserved)/(district?154:86))
      }
      const {centred,onScreen}=bounds.target
      const interactive=opacity>=.5&&onScreen&&(!mode||here)
      if(opacity<.5)return <div key={f.key+':'+p.id} className="preview" aria-hidden="true"
        style={{left:x,top:y,opacity:opacity*.8,background:colour}}/>
      const props={'data-fit':terrain?undefined:height<60||width<76?'tiny':height<101||width<128?'narrow':height<136?'medium':'roomy',className:'site'+(compact?' micro':expanded?' expanded':'')+(active&&interactive?' selected':'')+(mode&&here?' movable':'')+(tiny?' miniature':tagged&&height<103?' dense':''),
        style:{'--tone':colour,left:x,top:y,width,height,opacity:Math.min(1,opacity*1.55),'--label':.74+.26*level,'--art':icon,
          '--type':(10+4*level)+'px'}}
      const content=compact?<Mark n={n}/>:!terrain?
        <Instrument drawing={drawing} n={n} title={title} result={result} width={width} height={height} Glyph={glyph(n)}/>:<>
        <span className="art"><Artwork n={n} district={district} skin={skin} colour={colour} active={active}/></span>
        {!tiny&&<span className="plate"><span className="pin"/><span>{title}</span>{n.children.length>0&&<ChevronRight size={15}/>}</span>}
        {!tiny&&(tagged||root||scale>1.15)&&<span className={tagged?'badge tagged':'badge'}>{tagged?<Reading result={result}/>:n.children.length?n.children.length+' places':n.kind+' · rev '+n.revision}</span>}
      </>
      const key=f.key+':'+p.id
      if(!interactive&&(compact||!terrain))return null
      if(!interactive)return <div {...props} key={key} className="site fringe" aria-hidden="true"><span className="art"><Artwork n={n} district={district} skin={skin} colour={colour}/></span></div>
      return <button key={key} {...props} type="button" aria-pressed={active} aria-label={n.kind==='Operation'?'Operation · '+title:title}
        aria-description={description(result)||undefined}
        title={title+' · '+n.owner+(result?' · '+description(result):'')}
        tabIndex={centred?0:-1} data-pick={p.id} data-frame={f.id} data-focus={here?'site:'+p.id:undefined}
        onClick={()=>choose(p,false)} onKeyDown={e=>{if(e.key==='Enter'&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();choose(p,true)}}}>{content}</button>
    })}
    {closed&&<button className="bearing collapsed summary" style={{'--tone':tone(current)}}
      onClick={()=>setPrefs({...prefs,mode:'Automatic'})}>
      <Layers3/><strong>{d.nodes[current.id].title}</strong>
      <small>{current.sites.length} places · {prefs.mode}</small>Show in Automatic</button>}
    {open&&!closed&&!marks&&<button className="bearing collapsed" onClick={fitAll}>Fit {d.nodes[current.id].title}</button>}
    {nearest&&<button className="bearing" style={{left:clamp(nearest.x,90-size.w/2,size.w/2-90),
      top:clamp(nearest.y,26-size.h/2,size.h/2-26)}} onClick={()=>choose(nearest.p,true)}>
      <ArrowRight style={{transform:'rotate('+Math.atan2(nearest.y,nearest.x)+'rad)'}}/>{nearest.p.title||nearest.p.n.title}</button>}
  </div>
}

export function MapView({desk,drawing='Terrain',instant=false,d,state,send,mode,setMode,preference,setPreference,prefs,setPrefs}){
  const v=state.visit, world=useMemo(()=>atlas(d,state.positions),[d,state.positions])
  const current=world.frames.get(pathKey(v.path)), selected=current.sites.find(p=>p.id===v.pick)
  const ref=useRef(null), pointers=useRef(new Map()), drag=useRef(null), burst=useRef(null)
  const focused=useRef(null)
  const handlers=useRef(), frame=useRef(0), pending=useRef(null)
  const [size,resize]=useState({w:960,h:680}),[motion,animate]=useState(null)
  const target=useMemo(()=>camera(current,v,size),[current,v.x,v.y,v.z,size])
  const shown=motion??target, display=useRef(shown)
  const last=useRef({size,world,target}), live=useRef({frame:current,c:target})
  useLayoutEffect(()=>{
    const el=ref.current
    function measure(){
      const w=el.clientWidth,h=el.clientHeight
      if(w&&h)resize(s=>s.w===w&&s.h===h?s:{w,h})
    }
    measure()
    const ob=new ResizeObserver(measure)
    ob.observe(el)
    const off=bindCanvas(el,handlers)
    return ()=>{ob.disconnect();off();cancelAnimationFrame(frame.current)}
  },[])
  useLayoutEffect(()=>{
    const prev=last.current, start=display.current
    const duration=pending.current??300
    if(pending.current===null)burst.current=null
    pending.current=null
    live.current={frame:current,c:target}
    last.current={size,world,target}
    cancelAnimationFrame(frame.current)
    if(instant||!duration||prev.size!==size||prev.world!==world||matchMedia('(prefers-reduced-motion: reduce)').matches||
      (start.x===target.x&&start.y===target.y&&start.k===target.k)){
      display.current=target
      animate(null)
      return
    }
    const begin=performance.now()
    animate(start)
    function tick(now){
      const t=clamp((now-begin)/duration,0,1)
      display.current=travel(start,target,duration<=90?Math.sqrt(t):t,size)
      animate(t===1?null:display.current)
      if(t<1)frame.current=requestAnimationFrame(tick)
    }
    frame.current=requestAnimationFrame(tick)
  },[target,instant])
  useLayoutEffect(()=>{
    const el=ref.current
    if(motion||!el.dataset.restore)return
    const node=[...el.querySelectorAll('[data-focus]')].find(n=>n.dataset.focus===el.dataset.restore)
    if(document.activeElement===document.body||document.activeElement?.tagName==='H1')node?.focus({preventScroll:true})
    delete el.dataset.restore
  },[motion])
  // A reveal or clip can remove the focused button mid-flight, even
  // without a route change. Leave live controls and pending Back alone.
  useLayoutEffect(()=>{
    const el=ref.current,button=focused.current
    if(!button)return
    if(!button.isConnected&&document.activeElement===document.body&&!el.dataset.restore)
      el.focus({preventScroll:true})
    if(document.activeElement!==button)focused.current=null
  })
  // Keep the last *displayed* camera when grabbing a flight in progress.
  function interrupt(){
    cancelAnimationFrame(frame.current)
    live.current.c=display.current
  }
  function commit(c,f,g,duration=0,pick){
    live.current={c,frame:f}
    pending.current=duration
    if(!duration){cancelAnimationFrame(frame.current);display.current=c;animate(null)}
    send({type:'pan',...local(f,c,size),gesture:g,pick})
  }
  function move(a,b,factor,g,duration=0){
    const {c,frame:f}=live.current
    const next=moveCamera(world,size,c,a,b,factor)
    const focus=mode?f:focusFrame(world,size,next,f,factor!==1?b:centre)
    commit(next,focus,g,duration)
  }
  function choose(p,enter){
    if(mode&&p.frame!==current)return
    if(enter&&p.inside&&!mode&&current!==p.frame){
      commit(fit(p.inside,size),p.inside,{},280,null)
    }else if(p.frame!==current){
      commit(enter?camera(p.frame,{x:-p.u,y:-p.v,z:1},size):display.current,p.frame,{},enter?240:0,p.id)
    }else if(p.inside&&!mode&&(enter||v.pick===p.id)){
      send({type:'enter',pick:p.id})
    }else send({type:'select',pick:p.id})
  }
  function point(e){
    const rect=ref.current.getBoundingClientRect()
    return {x:e.clientX-rect.left-rect.width/2,y:e.clientY-rect.top-rect.height/2}
  }
  function series(type){
    const now=performance.now()
    if(!burst.current||burst.current.type!==type||now-burst.current.time>210)burst.current={type}
    burst.current.time=now
    return burst.current
  }
  handlers.current={
    preference,busy:()=>pointers.current.size>0,
    cancel(){
      const ids=[...pointers.current.keys()]
      pointers.current.clear()
      drag.current=null
      burst.current=null
      for(const id of ids)if(ref.current.hasPointerCapture(id))ref.current.releasePointerCapture(id)
      delete ref.current.dataset.dragging
    },
    pinch(a,b,factor,g){
      if(!g.start)interrupt()
      move(a,b,factor,g)
    },
    wheel(e,a,kind,g){
      if(!g.start)interrupt()
      const unit=e.deltaMode===1?16:e.deltaMode===2?size.h:1
      if(kind==='pan'){
        move(centre,{x:-(e.shiftKey?e.deltaX||e.deltaY:e.deltaX)*unit,y:e.shiftKey?0:-e.deltaY*unit},1,g)
      }else{
        const factor=wheelFactor(e.deltaY*unit,kind,preference)
        move(a,a,factor,g,kind==='zoom'&&Math.abs(Math.log(factor))>.12?72:0)
      }
    }
  }
  const middle=()=>midpoint([...pointers.current.values()])
  function down(e){
    const wheelButton=e.button===1
    if((e.button!==0&&!wheelButton)||pointers.current.size>=2)return
    if(wheelButton){
      e.preventDefault()
      ref.current.setPointerCapture(e.pointerId)
      ref.current.dataset.dragging='true'
    }
    burst.current=null
    const points=pointers.current
    points.set(e.pointerId,point(e))
    if(points.size===1){
      const id=e.target.closest('[data-pick]')?.dataset.pick
      const site=!wheelButton&&mode&&current.sites.find(s=>s.id===id)
      drag.current={site,wheelButton,g:{},moved:false,last:middle()}
      if(site&&site.id!==v.pick)send({type:'select',pick:site.id})
    }else{
      interrupt()
      Object.assign(drag.current,{site:null,moved:true,last:middle()})
      for(const id of points.keys())ref.current.setPointerCapture(id)
    }
  }
  function dragMove(e){
    if(!pointers.current.has(e.pointerId))return
    if(e.pointerType==='mouse'&&!(e.buttons&(drag.current.wheelButton?4:1))){release(e);return}
    pointers.current.set(e.pointerId,point(e))
    const action=drag.current,a=action.last,b=middle(),dx=b.x-a.x,dy=b.y-a.y
    if(!action.moved){
      if(Math.hypot(dx,dy)<4)return
      interrupt()
      ref.current.dataset.dragging='true'
      action.moved=true
      ref.current.setPointerCapture(e.pointerId)
    }
    if(action.site){
      const unit=current.unit*live.current.c.k
      action.dx=(action.dx??0)+dx/unit
      action.dy=(action.dy??0)+dy/unit
      send({type:'move',x:action.site.u+action.dx,y:action.site.v+action.dy})
    }else move(a,b,a.d>2&&b.d>2?b.d/a.d:1,action.g)
    action.last=b
  }
  function release(e){
    if(!pointers.current.delete(e.pointerId))return
    if(e.type==='pointercancel')drag.current.moved=true
    if(pointers.current.size)drag.current.last=middle()
    else delete ref.current.dataset.dragging
  }
  function zoom(factor){
    const point=selected?project(live.current.c,selected):centre
    const anchor=Math.abs(point.x)<size.w/2&&Math.abs(point.y)<size.h/2?point:centre
    const g=series('zoom')
    g.anchor??=anchor
    move(g.anchor,g.anchor,factor,g,145)
  }
  function locate(target,g){
    const c=g.start?live.current.c:display.current
    const next=moveCamera(world,size,c,centre,{x:(c.x-target.x)*c.k,y:(c.y-target.y)*c.k},1)
    commit(next,focusFrame(world,size,next,live.current.frame,centre),g)
  }
  function fitAll(){commit(fit(current,size),current,{},230)}
  function key(e){
    if(e.metaKey||e.ctrlKey||e.altKey)return
    if(!mode&&(e.key.startsWith('Arrow')||['+','=','-','0'].includes(e.key)))ref.current.focus({preventScroll:true})
    const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
    if(delta){
      if(mode&&selected)send({type:'move',x:selected.u+delta[0]*18,y:selected.v+delta[1]*18})
      else move(centre,{x:-delta[0]*62,y:-delta[1]*62},1,series('key'),90)
    }else if(e.key==='+'||e.key==='=')zoom(1.24)
    else if(e.key==='-')zoom(1/1.24)
    else if(e.key==='0')fitAll()
    else return
    e.preventDefault()
  }
  const percent=shown.k*world.root.span/lens(size)*100
  return <div className="frame">
    <div className="sky" ref={ref} tabIndex={0} data-focus="sky" data-surface={v.surface}
      data-moving={motion?'yes':'no'} data-camera={[shown.x,shown.y,shown.k].join(',')}
      aria-label="Spatial map. Drag or arrow keys to pan. Wheel, pinch or plus and minus to zoom. Zero fits the region."
      onKeyDown={key} onPointerDown={down} onPointerMove={dragMove} onPointerUp={release}
      onPointerCancel={release} onLostPointerCapture={e=>{if(e.target===ref.current)release(e)}}
      onFocusCapture={e=>{focused.current=e.target.closest('button')}}
      onBlurCapture={e=>{if(e.relatedTarget)focused.current=null}}
      onClickCapture={e=>{
        if(e.detail&&drag.current?.moved){e.stopPropagation();e.preventDefault();return}
        // Safari can leave focus on the body after a button click.
        if(e.detail&&document.activeElement===document.body)
          (e.target.closest('button')||ref.current).focus({preventScroll:true})
      }}
      onClick={e=>{if(e.target===ref.current)send({type:'select',pick:null})}}>
      <Canvas drawing={drawing} d={d} world={world} c={shown} size={size} v={v} current={current} choose={choose} fitAll={fitAll} mode={mode} prefs={prefs} setPrefs={setPrefs}/>
    </div>
    <div className="mapTools tools">
      <button aria-label="Zoom out" onClick={()=>zoom(1/1.24)}><Minus/></button>
      <button onClick={fitAll} title="Fit region · zoom relative to overview" aria-label="Fit map"><Maximize/><small>{percent>=10000?(percent/1000).toFixed(1)+'k':Math.round(percent)}%</small></button>
      <button aria-label="Zoom in" onClick={()=>zoom(1.24)}><Plus/></button>
      <select className="inputMode" aria-label="Scroll input" title="Mouse wheel zooms · Trackpad scroll pans · Pinch zooms" value={preference} onChange={e=>setPreference(e.target.value)}>
        <option value="auto">Auto</option><option value="mouse">Mouse</option><option value="trackpad">Trackpad</option>
      </select>
      <button aria-label="Arrange places" title="Move one appearance in your private layout" aria-pressed={mode} onClick={()=>setMode(!mode)}><Move/></button>
      {mode&&selected&&<button aria-label="Reset selected position" onClick={()=>send({type:'move',x:0,y:0,reset:true})}><Undo2/></button>}
    </div>
    {mode?desk?.(null):<Minimap desk={desk} percent={percent} world={world} current={current} c={shown} size={size} prefs={prefs} setPrefs={setPrefs} move={locate}/>}
    <span className="hint">{!mode&&drawing==='Process'?<><i/> Input <i className="dash"/> Reference · arrows follow links</>:!mode&&drawing==='Operations'?'Local data · '+(v.overlay==='Structure'?'Evidence and catalogue':v.overlay):mode?'Middle drag to pan':preference==='trackpad'?'Scroll to pan · pinch to zoom':preference==='mouse'?'Wheel to zoom · middle drag to pan':'Middle drag to pan · wheel or pinch to zoom'}</span>
  </div>
}
export function ListView({d,state,send,listRef}) {
  const v=state.visit
  return <div className="list" ref={listRef}><ol>{d.nodes[v.surface].children.map(p=>{
    const n=d.nodes[p.ref]
    return <li key={p.id} className={p.id===v.pick?'chosen':''}>
      <button data-focus={'site:'+p.id} onClick={()=>send({type:'select',pick:p.id})} aria-pressed={p.id===v.pick}>
        <Layers3 color={styleFor(d,n).colour}/><span><b>{p.title||n.title}</b>
        <small>{n.owner} · {n.id}</small>
        {v.overlay!=='Structure'&&<Reading result={projection(d,v,n)}/>}
        <small>{n.kind} · {n.provenance?.label??"Unknown basis"}{n.provenance?.gap&&' · '+n.provenance?.gap}</small>{n.summary}</span></button>
      {n.children.length>0&&<button aria-label={'Enter '+(p.title||n.title)} onClick={()=>send({type:'enter',pick:p.id})}><ArrowRight/></button>}
    </li>
  })}</ol></div>
}

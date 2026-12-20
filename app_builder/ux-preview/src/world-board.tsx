import {useLayoutEffect,useRef,useState,type KeyboardEvent,type PointerEvent,type WheelEvent} from 'react'
import {ArrowRight,Braces,CalendarClock,CalendarDays,CalendarPlus,Coins,Crosshair,FileText,Focus,HandCoins,
  Minus,Package,Plus,Receipt,Shapes,ShieldCheck,UserRoundCheck,X} from 'lucide-react'
import {ports,type WorldNode,type WorldTrace} from './world.ts'
import {bound,labels,op,title,type Camera,type Point,type Size,type Tools} from './world-session.tsx'

const symbols={record:FileText,quantity:Package,price:Coins,money:HandCoins,date:CalendarDays,calendar:CalendarClock,
  decision:UserRoundCheck,multiply:X,offset:CalendarPlus,gate:ShieldCheck}
export function Badge({n}:{n:WorldNode}){
  const Icon=symbols[n.kind]
  return <span className={'wb-badge wb-'+n.kind}><Icon aria-hidden="true"/></span>
}
export function caption(n:WorldNode){
  const usd='$'+Math.floor(n.cents/100).toLocaleString('en-US')+'.'+String(n.cents%100).padStart(2,'0')
  if(!op(n)&&n.basis==='unknown')return 'Value unknown'
  switch(n.kind){
    case 'quantity':return n.quantity.toLocaleString('en-US',{maximumFractionDigits:6})+' '+n.unit
    case 'money':return usd
    case 'price':return usd+' / '+(n.unit||'unit missing')
    case 'date':return n.date||'Date missing'
    case 'calendar':return n.from&&n.through?n.from+' – '+n.through:'Coverage missing'
    case 'decision':return n.decision==='pending'?'Pending':n.basis==='assumed'?n.decision==='approved'?'Would approve':'Would refuse':'Simulated · '+n.decision
    case 'record':return n.text||'Record missing'
    case 'multiply':return 'Quantity × price'
    case 'offset':return '+'+n.days+' open day'+(n.days===1?'':'s')
    case 'gate':return 'Amount, date, decision'
  }
}
type Link={from:string;to:string;verb:string;relation?:boolean}
export function wiring(nodes:WorldNode[]):Link[]{
  return nodes.flatMap(n=>ports(n.kind).map((p,i)=>({from:n.inputs[i],to:n.id,verb:p.label})).filter(l=>l.from))
}
type Props=Tools&{trace:WorldTrace;onSample?:()=>void}
const halfW=106,halfH=55
function extent(nodes:WorldNode[]){
  const x=nodes.map(n=>n.x),y=nodes.map(n=>n.y)
  const left=Math.min(...x)-halfW-34,top=Math.min(...y)-halfH-18
  return {left,top,width:Math.max(...x)+halfW+20-left,height:Math.max(...y)+halfH+18-top}
}
function Paths({w,s,camera,size}:Tools&{camera:Camera;size:Size}){
  const map=new Map(w.nodes.map(n=>[n.id,n]))
  const links:Link[]=wiring(w.nodes)
  if(s.layer==='entities')links.push(...w.links.map(l=>({...l,relation:true})))
  const seen:Point[]=[]
  return <svg className="wb-lines" aria-hidden="true" viewBox={[camera.x-size.width/2/camera.zoom,camera.y-size.height/2/camera.zoom,
    size.width/camera.zoom,size.height/camera.zoom].join(' ')}>
    <defs>{['wire','active','relation'].map(style=><marker id={'wb-tip-'+style} className={'wb-'+style} key={style}
      markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto" markerUnits="userSpaceOnUse">
      <path d="M0 0 L10 5 L0 10Z"/></marker>)}</defs>
    {links.map((l,i)=>{
      const a=map.get(l.from),b=map.get(l.to)
      if(!a||!b)return null
      const active=a.id===s.selected||b.id===s.selected
      const style=l.relation?'relation':active?'active':'wire'
      const dx=b.x-a.x,dy=b.y-a.y,sx=Math.sign(dx)||1,sy=Math.sign(dy)||1
      const vertical=Math.abs(dx)<2*halfW+12&&Math.abs(dy)>2*halfH
      const x=(a.x+b.x)/2,y=(a.y+b.y)/2
      // Detour around another card in the same column.
      const around=vertical&&w.nodes.some(o=>o!==a&&o!==b&&Math.abs(o.x-x)<halfW&&Math.abs(o.y-y)<Math.abs(dy)/2)
      const spread=bound((a.y-b.y)*.19,-34,34)
      let path:string,tx=x,ty=y+spread/2
      if(around){
        const c=Math.min(a.x,b.x)-halfW-17
        path='M'+(a.x-halfW)+' '+a.y+' Q'+c+' '+a.y+' '+c+' '+(a.y+sy*17)+' V'+(b.y-sy*17)+
          ' Q'+c+' '+b.y+' '+(b.x-halfW-1)+' '+b.y
      }else if(vertical){
        const start=a.y+halfH*sy,end=b.y-(halfH+3)*sy
        path='M'+a.x+' '+start+' C'+a.x+' '+y+' '+b.x+' '+y+' '+b.x+' '+end
        ty=y
      }else{
        const start=a.x+halfW*sx,end=b.x-(halfW+3)*sx
        path='M'+start+' '+a.y+' C'+x+' '+a.y+' '+x+' '+(b.y+spread)+' '+end+' '+(b.y+spread)
      }
      const show=!around&&l.verb.length<20&&!seen.some(o=>Math.abs(o.x-tx)<100&&Math.abs(o.y-ty)<19)&&
        !w.nodes.some(o=>Math.abs(o.x-tx)<halfW+8+3.8*l.verb.length&&Math.abs(o.y-ty)<halfH+12)
      if(show)seen.push({x:tx,y:ty})
      return <g className={'wb-'+style} key={i}><path d={path} markerEnd={'url(#wb-tip-'+style+')'}/>
        {show&&<text x={tx} y={ty} textAnchor="middle" dominantBaseline="central">{l.verb}</text>}</g>
    })}
  </svg>
}

function Empty({send,locked,onSample}:Props){
  return <div className="wb-empty">
    <div className="wb-sketch" aria-hidden="true">
      <span><Shapes/></span><ArrowRight/><span><Braces/></span><ArrowRight/><span><Receipt/></span>
    </div>
    <h2>Start with a question</h2>
    <p>Model what you know, connect inputs to a calculation and step through the result.</p>
    <div><button id="world-first" className="btn primary" disabled={locked}
      onClick={()=>send({type:'editor',mode:'add',id:'n'+crypto.randomUUID()})}><Plus/>Add first entity</button>
      {onSample?<button id="world-example" className="btn" onClick={onSample}>Try delivery sample<ArrowRight/></button>:
        <small>Choose Sample above for a worked example.</small>}</div>
  </div>
}

const offset=(p:Point,q:Point,factor:number)=>({x:p.x+q.x*factor,y:p.y+q.y*factor})
const directions:Record<string,Point>={ArrowLeft:{x:-1,y:0},ArrowRight:{x:1,y:0},ArrowUp:{x:0,y:-1},ArrowDown:{x:0,y:1}}
type Gesture={id:number;node?:WorldNode;start:Point;camera:Camera;moved:boolean}
export function Board(props:Props){
  const {w,s,send,locked,trace}=props
  const el=useRef<HTMLDivElement>(null)
  const drag=useRef<Gesture>()
  const [size,setSize]=useState<Size>({width:960,height:620})
  useLayoutEffect(()=>{
    const observer=new ResizeObserver(([entry])=>{
      const {width,height}=entry.contentRect
      if(width>0&&height>0)setSize({width,height})
    })
    observer.observe(el.current!)
    return ()=>observer.disconnect()
  },[])
  const b=extent(w.nodes),sim=s.layer==='simulation'
  const camera=s.camera??{x:b.left+b.width/2,y:b.top+b.height/2,
    zoom:Math.min(1.32,size.width/b.width,size.height/b.height)}
  const {zoom}=camera
  const view=(p:Point,factor=zoom)=>send({type:'view',camera:{x:p.x,y:p.y,zoom:bound(factor,.035,3)}})
  const start=(e:PointerEvent<HTMLDivElement>)=>{
    if(!e.isPrimary||e.button!==0)return
    const card=(e.target as Element).closest<HTMLButtonElement>('[data-wb-card]')
    const node=card?w.nodes.find(n=>n.id===card.dataset.wbCard):undefined
    ;(card??e.currentTarget).setPointerCapture(e.pointerId)
    drag.current={id:e.pointerId,node,camera,start:{x:e.clientX,y:e.clientY},moved:false}
  }
  const move=(e:PointerEvent<HTMLDivElement>)=>{
    const g=drag.current
    if(!g||e.pointerId!==g.id||!e.buttons)return
    const d={x:e.clientX-g.start.x,y:e.clientY-g.start.y}
    if(!g.moved&&Math.hypot(d.x,d.y)<4)return
    if(g.node&&!locked&&!sim){
      if(!g.moved)view(g.camera)
      send({type:'move',id:g.node.id,pos:offset(g.node,d,1/g.camera.zoom)})
    }else view(offset(g.camera,d,-1/g.camera.zoom))
    g.moved=true
  }
  const wheel=(e:WheelEvent<HTMLDivElement>)=>{
    if(e.ctrlKey||e.metaKey)return
    const box=e.currentTarget.getBoundingClientRect()
    const anchor={x:e.clientX-box.left-box.width/2,y:e.clientY-box.top-box.height/2}
    const z=bound(zoom*Math.exp(-bound(e.deltaY,-200,200)*.002),.035,3)
    view(offset(camera,anchor,1/zoom-1/z),z)
  }
  // Keep the scaled focus ring inside the clip. Pan only as far as needed.
  const follow=(card:Point,center:Point=camera,factor=zoom)=>{
    const pad=14
    const z=Math.min(factor,size.width/(2*(halfW+pad)),size.height/(2*(halfH+pad)))
    const dx=Math.max(0,size.width/(2*z)-halfW-pad),dy=Math.max(0,size.height/(2*z)-halfH-pad)
    view({x:bound(center.x,card.x-dx,card.x+dx),y:bound(center.y,card.y-dy,card.y+dy)},z)
  }
  const keys=(e:KeyboardEvent<HTMLDivElement>)=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return
    const direction=directions[e.key]
    const node=w.nodes.find(n=>n.id===(e.target as HTMLElement).dataset.wbCard)
    if(direction){
      if(node&&!locked&&!sim){
        const pos=offset(node,direction,e.shiftKey?40:10)
        follow(pos)
        send({type:'move',id:node.id,pos})
      }else if(node){
        follow(node,offset(camera,direction,54/zoom))
      }else view(offset(camera,direction,54/zoom))
    }else if(e.key==='+'||e.key==='='||e.key==='-'){
      const factor=bound(e.key==='-'?zoom/1.2:zoom*1.2,.035,3)
      if(node)follow(node,camera,factor)
      else view(camera,factor)
    }else if(e.key==='0')send({type:'view'})
    else return
    e.preventDefault()
  }
  return <div className="wb-stage">
    <div ref={el} className="wb-frame">
      {!w.nodes.length?<Empty {...props}/>:<div className="wb-space" tabIndex={0} role="group" id="world-board"
        aria-label="Model canvas. Pan with arrow keys, zoom with plus and minus, fit with zero."
        onKeyDown={keys} onPointerDown={start} onPointerMove={move} onWheel={wheel} onPointerCancel={()=>{drag.current=undefined}}>
        <Paths {...props} camera={camera} size={size}/>
        {w.nodes.map(n=>{
          const selected=n.id===s.selected,output=(s.target?[s.target]:w.outputs).includes(n.id)
          const index=trace.steps.findIndex(t=>t.id===n.id)
          const step=index>=0&&index<s.cursor?trace.steps[index]:undefined
          const type=n.kind==='gate'?'Gate':n.kind==='offset'&&output?'Offset':op(n)?labels[n.kind]:n.basis
          const label=sim?index<0?'Outside scope':step?step.status:'Step '+(index+1):type
          const value=sim?step?.value||step?.status||(index<0?'Excluded':'Awaiting step'):
            s.layer==='algorithms'&&op(n)&&n.inputs.includes('')?'Missing inputs':caption(n)
          return <button id={'world-node-'+n.id} key={n.id} data-wb-card={n.id} aria-pressed={selected}
            className={'wb-card'+(selected?' wb-current':'')+(s.layer!=='entities'&&index<0?' wb-outside':'')}
            style={{left:size.width/2+(n.x-camera.x)*zoom-halfW,top:size.height/2+(n.y-camera.y)*zoom-halfH,
              transform:'scale('+zoom+')',width:halfW*2,height:halfH*2}}
            onFocus={e=>{
              if(!e.currentTarget.matches(':focus-visible'))return
              if(Math.abs(n.x-camera.x)+halfW+10>size.width/2/zoom||Math.abs(n.y-camera.y)+halfH+10>size.height/2/zoom)
                follow(n,n,Math.max(zoom,.9))
            }}
            title={title(n)+' · '+value}
            onClick={e=>{if(!e.detail||!drag.current?.moved)send({type:'select',id:n.id,focus:true})}}>
            <span><Badge n={n}/><span>{label}</span>{output&&<strong><Crosshair/>Output</strong>}</span>
            <b>{title(n)}</b><span>{value}</span>
          </button>
        })}
      </div>}
    </div>
    {!!w.nodes.length&&<div className="wb-bottom">
      <div className="wb-camera">
        <button aria-label="Zoom out" onClick={()=>view(camera,zoom/1.25)}><Minus/></button>
        <button aria-label="Actual size" onClick={()=>view(camera,1)}>{Math.round(zoom*100)}%</button>
        <button aria-label="Zoom in" onClick={()=>view(camera,zoom*1.25)}><Plus/></button>
        <button id="world-fit" onClick={()=>send({type:'view'})}><Focus/> Fit</button>
      </div>
      <small>{sim?'Simulation only':s.layer==='algorithms'?'Arrows supply typed inputs':'Drag cards to arrange · Arrow keys move a focused card'}</small>
      <svg aria-hidden="true" className="wb-minimap" viewBox={[b.left,b.top,b.width,b.height].join(' ')}>
        {w.nodes.map(n=><rect key={n.id} x={n.x-halfW} y={n.y-halfH} width={halfW*2} height={halfH*2} rx="14"
          fill={n.id===s.selected?'var(--accent)':'var(--ex-line)'}/>)}
        <rect x={camera.x-size.width/(2*zoom)} y={camera.y-size.height/(2*zoom)} width={size.width/zoom} height={size.height/zoom}
          fill="none" stroke="var(--accent)" vectorEffect="non-scaling-stroke"/>
      </svg>
    </div>}
  </div>
}

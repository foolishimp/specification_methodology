import {useId,useLayoutEffect,useRef,useState,type CSSProperties,type MouseEvent} from 'react'
import {BookmarkCheck,ChevronLeft,ChevronRight,Maximize,Minus,Plus,TriangleAlert} from 'lucide-react'
import {key} from '../../projects/model.ts'
import type {View} from '../../projects/state.ts'
import {describe,identity,relation} from './Records.tsx'
import {choices,type Choice,type Trace} from './trace.ts'

type Camera=Partial<Pick<View,'x'|'y'|'zoom'|'focus'>>
type Via='keyboard'|'pointer'
const via=(e:MouseEvent):Via=>e.detail?'pointer':'keyboard'
type Point={x:number,y:number}
type Props={
  t:Trace,links:Choice[],flight:string|null,arriving:boolean,locked:boolean,
  move:(patch:Camera,source:Via)=>void,
  activate:(c:Choice,focus:string,event:MouseEvent)=>void,
  inspect:(c:Choice)=>void,show:()=>void
}
// The same order applies to an inspection and a still view of it.
export function sceneLinks(t:Trace){
  const priority=(c:Choice)=>c.direction==='in'?2:c.kind==='relation'?1:0
  return choices(t).sort((a,b)=>priority(a)-priority(b))
}

const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
const coast='M-141-40Q-151-67-102-70C-66-72-68-47-42-49C-23-51 18-92 67-83Q91-79 104-54C108-47 96-28 119-16Q145-3 131 14C117 35 67 21 55 45Q37 83-1 76C-23 75-36 39-73 43Q-116 49-124 18C-128 1-117-4-141-40Z'

// The terrain, route geometry and HTML controls share a camera. All records
// remain in the named list even when a small viewport fits only a few routes.
function Terrain({width:w,height:h}:{width:number,height:number}){
  const id=useId()
  const scale=Math.max(w,h)/590
  return <svg className="trace-terrain" aria-hidden="true" overflow="visible">
    <defs>
      <pattern id={id+'grid'} width="34" height="34" patternUnits="userSpaceOnUse">
        <path d="M0 34V0H34" stroke="#a2e5dc" fill="none" opacity=".1"/>
        <circle r="1.4" fill="#a2e5dc" opacity=".36"/>
      </pattern>
      <g id={id+'island'} fill="none" stroke="currentColor">
        {Array.from({length:23},(_,i)=><path key={i} d={coast} strokeWidth={i%5===0?1.2:.72}
          transform={'scale('+(1.95-i*.077)+') rotate('+(i*1.1)+')'}
          vectorEffect="non-scaling-stroke"/>)}
      </g>
    </defs>
    <rect x={-2*w} y={-2*h} width={5*w} height={5*h} fill={'url(#'+id+'grid)'}/>
    {[[.05,.03,28],[.88,.92,-36],[.96,.03,41],[-.2,1,-19]].map(([x,y,r],i)=>
      <use key={i} href={'#'+id+'island'} transform={'translate('+w*x+' '+h*y+') rotate('+r+') scale('+scale+')'}/>)}
  </svg>
}

function Compass({size}:{size:number}){
  return <svg aria-hidden="true" className="trace-compass" width={size} height={size} viewBox="-100 -100 200 200">
    <g stroke="currentColor" fill="none">
      <circle r="95" opacity=".15"/>
      <circle r="80" opacity=".26" strokeDasharray="2 6"/>
      <circle r="66" opacity=".6"/>
      <circle r="59" opacity=".3"/>
      <path d="M-95 0A95 95 0 0 1-10-94M95 0A95 95 0 0 1 10 94" strokeWidth="1.5"/>
      {Array.from({length:48},(_,i)=><path key={i} d={i%6?'M0-87v4':'M0-91v11'}
        transform={'rotate('+7.5*i+')'} opacity={i%6?.4:.9}/>)}
    </g>
    <g fill="currentColor"><circle r="3" cx="-95"/><circle r="3" cx="95"/><circle r="2" cy="-66"/></g>
  </svg>
}

function RouteLine({a,b,choice,hot}:{a:Point,b:Point,choice:Choice,hot:boolean}){
  const incoming=choice.direction==='in'
  const dx=b.x-a.x,dy=b.y-a.y
  const path='M'+a.x+' '+a.y+'C'+(a.x+dx*.53)+' '+a.y+' '+(b.x-dx*.53)+' '+b.y+' '+b.x+' '+b.y
  const angle=Math.atan2(1.5*dy,.705*dx)*180/Math.PI+(incoming?180:0)
  return <g data-kind={choice.kind} data-hot={hot} opacity={choice.problem?.5:1}>
    <path d={path} stroke="currentColor" strokeOpacity=".09" strokeWidth="6" fill="none"/>
    <path d={path} stroke="currentColor" strokeWidth={hot?2.3:1.4}
      strokeDasharray={choice.problem||incoming?'5 5':undefined} fill="none"/>
    <path d="M-5-4 5 0-5 4-2 0Z" fill="currentColor"
      transform={'translate('+(.5*(a.x+b.x))+' '+(.5*(a.y+b.y))+') rotate('+angle+')'}/>
  </g>
}

export function TraceScene({t,links,flight,arriving,locked,move,activate,inspect,show}:Props){
  const stage=useRef<HTMLDivElement>(null)
  const drag=useRef<(Point & {pointer:number})|null>(null)
  const [{width:w,height:h},size]=useState({width:760,height:580})
  const [hover,light]=useState<string|null>(null)
  const {review,project:{view,kept}}=t
  const {x,y,zoom,selection,focus}=view
  const current=describe(review,selection)
  useLayoutEffect(()=>{
    const observer=new ResizeObserver(([{contentRect:{width,height}}])=>size({width,height}))
    observer.observe(stage.current!)
    return ()=>observer.disconnect()
  },[])
  const compact=w<560||h<400
  const capacity=clamp(Math.floor((h-12)/(compact?80:86)),2,6)
  const pages=Math.max(1,Math.ceil(links.length/capacity))
  const selectedIndex=links.findIndex(c=>flight?flight===c.key:focus==='map-'+c.key||focus==='list-'+c.key)
  const page=clamp(!flight&&/^page\.\d+$/.test(focus)?Number(focus.slice(5)):Math.floor(selectedIndex/capacity),0,pages-1)
  const from=page*capacity,portion=links.slice(from,from+capacity)
  const center={x:portion.length?w*.225:w*.5,y:h*.49}
  const diameter=compact?Math.min(108,w*.25,h*.35):Math.min(h*.38,clamp(w*.19,118,214))
  const spread=Math.min(h-12,portion.length*(compact?98:148))
  const points=portion.map((c,i)=>{
    const frac=(i+.5)/portion.length-.5
    const x=w*((compact?.56:.62)-.38*frac*frac)
    return {x,y:center.y+spread*frac,c}
  })
  const target=points.find(p=>p.c.key===flight)??center
  // Scale the chosen pin to the size of the new hub. Its centre meets the
  // incoming hub at the centre of the viewport, even in a panned scene.
  const scale=Math.max(1.3,.9*diameter/(compact?36:50))/zoom
  const shift=(position:number,span:number,pan:number)=>span/2-position-pan/(zoom*scale)
  const style:CSSProperties={transform:'translate('+x+'px,'+y+'px) scale('+zoom+')'}
  const flightStyle:CSSProperties=flight?{transform:'scale('+scale+') translate('+
    shift(target.x,w,x)+'px,'+shift(target.y,h,y)+'px)'}:{}
  const pan=(px:number,py:number,source:Via)=>move({x:clamp(px,-w*zoom,w*zoom),y:clamp(py,-h*zoom,h*zoom)},source)
  const changeZoom=(n:number,source:Via)=>move({zoom:clamp(Math.round((zoom+n)*10)/10,.5,2)},source)
  const fit=(source:Via)=>move({x:0,y:0,zoom:1},source)
  function keyboard(e:React.KeyboardEvent){
    if(locked||e.altKey||e.metaKey||e.ctrlKey)return
    switch(e.key){
      case 'ArrowLeft':pan(x+36,y,'keyboard');break
      case 'ArrowRight':pan(x-36,y,'keyboard');break
      case 'ArrowUp':pan(x,y+36,'keyboard');break
      case 'ArrowDown':pan(x,y-36,'keyboard');break
      case '+':case '=':changeZoom(.2,'keyboard');break
      case '-':changeZoom(-.2,'keyboard');break
      case '0':fit('keyboard');break
      default:return
    }
    e.preventDefault()
  }
  return <section className="trace-scene" aria-label="Trace canvas">
    <div ref={stage} className="trace-stage" tabIndex={0} data-focus="canvas" onKeyDown={keyboard}
      aria-label="Pan with arrow keys. Zoom with plus and minus. Press zero to fit." role="group"
      onWheel={e=>{if(!locked&&!e.ctrlKey)changeZoom(e.deltaY>0?-.1:.1,'pointer')}}
      onPointerDown={e=>{
        if(locked||e.button!==0||e.isPrimary===false||(e.target as Element).closest('button'))return
        drag.current={pointer:e.pointerId,x:e.clientX-x,y:e.clientY-y}
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={e=>{
        const d=drag.current
        if(!locked&&d?.pointer===e.pointerId)pan(e.clientX-d.x,e.clientY-d.y,'pointer')
      }}
      onLostPointerCapture={()=>{drag.current=null}}>
      <div className="trace-camera" style={style}>
        <div className="trace-world" data-flight={!!flight} data-arrive={arriving}
          key={selection?key(selection):'overview'} style={flightStyle}>
          <Terrain width={w} height={h}/>
          <svg aria-hidden="true" className="trace-routes">
            {points.map(p=><RouteLine key={p.c.key} choice={p.c} a={center} b={p}
              hot={(flight??hover)===p.c.key}/>)}
          </svg>
          <button className="trace-hub" onClick={show} aria-label={'Details · '+current.title}
            style={{left:center.x,top:center.y,width:diameter*.9,height:diameter*.9}}>
            <Compass size={diameter*1.38}/>
            <current.Icon/>
            <span className="trace-label" style={{width:w*.4}}>{current.title}</span>
          </button>
          {points.map(({c,x,y})=>{
            const {Icon,level}=describe(review,c.ref)
            const saved=kept.some(r=>key(c.ref)===key(r))
            const pin=c.ref.model+'@'+c.ref.revision+'/'+c.ref.item
            return <button key={c.key} data-kind={c.kind} data-hot={(flight??hover)===c.key}
              className="trace-node" aria-label={'Visit '+c.title} data-focus={'map-'+c.key}
              aria-description={relation(c)+' · '+identity(c.ref)}
              style={{left:x,top:y,width:w-x+(compact?2:6)}}
              disabled={!!c.problem||locked} title={relation(c)+' · '+identity(c.ref)}
              onFocus={()=>light(c.key)} onBlur={()=>light(null)}
              onPointerEnter={()=>light(c.key)} onPointerLeave={()=>light(null)}
              onContextMenu={e=>{e.preventDefault();if(!locked&&!c.problem)inspect(c)}}
              onClick={e=>activate(c,'map-'+c.key,e)}>
              <span className="trace-pin">{c.problem?<TriangleAlert/>:<Icon/>}</span>
              <span className="trace-caption">
                <small>{saved&&<BookmarkCheck/>}{c.kind==='step'?level:(c.direction==='in'?'← ':'')+c.label}
                  {c.kind!=='step'&&c.input?' · '+c.input:''}</small>
                <strong>{c.title}</strong>
                <span className="trace-coordinates">{pin}</span>
              </span>
            </button>
          })}
        </div>
      </div>
    </div>
    <div className="trace-hud">
      <span>{current.level}</span>
      {pages>1&&<div className="trace-pager">
        <button aria-label="Previous connections" disabled={locked||page===0}
          onClick={e=>move({focus:'page.'+(page-1)},via(e))}><ChevronLeft/></button>
        <span>{from+1}–{from+portion.length} / {links.length}</span>
        <button aria-label="More connections" disabled={locked||page===pages-1}
          onClick={e=>move({focus:'page.'+(page+1)},via(e))}><ChevronRight/></button>
      </div>}
    </div>
    <div className="trace-zoom">
      <button data-focus="zoom-out" aria-label="Zoom out" title="Zoom out (−)" disabled={locked||zoom<=.5}
        onClick={e=>changeZoom(-.2,via(e))}><Minus/></button>
      <span>{Math.round(zoom*100)}%</span>
      <button data-focus="zoom-in" aria-label="Zoom in" title="Zoom in (+)" disabled={locked||zoom>=2}
        onClick={e=>changeZoom(.2,via(e))}><Plus/></button>
      <button data-focus="fit" aria-label="Fit" title="Fit the canvas (0)" disabled={locked} onClick={e=>fit(via(e))}><Maximize/></button>
    </div>
  </section>
}

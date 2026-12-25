import {EventCue,type Cue,type Motion} from './EventCue.tsx'
import {useId,useLayoutEffect,useRef,useState} from 'react'
import {Floor,Pad,floorPoints} from './TopDown.tsx'

export type Camera='isometric'|'top-down'
const mint='#5ce9bb'

// Distances in the ground plane are foreshortened vertically by one half.
export function Block({x=0,y=0,w,h,top='#314c66',left='#192d41',right='#223d54',rim='#506a83'}:
  {x?:number,y?:number,w:number,h:number,top?:string,left?:string,right?:string,rim?:string}){
  const k=w/2
  return <g transform={`translate(${x} ${y})`} strokeLinejoin="round" strokeWidth="1.6">
    <path d={`M${-w} 0 L0 ${k} V${k-h} L${-w} ${-h} Z`} fill={left} stroke={rim}/>
    <path d={`M${w} 0 L0 ${k} V${k-h} L${w} ${-h} Z`} fill={right} stroke={rim}/>
    <path d={`M${-w} ${-h} L0 ${-h-k} L${w} ${-h} L0 ${k-h} Z`} fill={top} stroke={rim}/>
  </g>
}
function Belt({x,y,dx,dy,running}:{x:number,y:number,dx:number,dy:number,running:boolean}){
  const line=`M${x} ${y}l${dx} ${dy}`
  return <g fill="none">
    <path d={line} stroke="#081524" strokeWidth="46" transform="translate(0 10)"/>
    <path d={line} stroke="#445d74" strokeWidth="40"/>
    <path d={line} stroke="#13283b" strokeWidth="35"/>
    <path d={line} stroke="#2c4254" strokeWidth="27" strokeDasharray="3 10"/>
    <path d={line} className={running?'sy-pulse':''} stroke={running?mint:'#658098'} strokeWidth="3" strokeDasharray="8 15"/>
  </g>
}
export type BoardProps<T extends string>={
  names:readonly [T,T,T,T],selected:T,pick:(p:T,queue:boolean)=>void,camera:Camera,zoom:boolean,title:string,
  labels:string[],lights:string[],signals:boolean[],cue:Cue|undefined,motion:Motion,
  symbol:(at:number,overhead:boolean,id:string)=>React.ReactNode
}
export function Board<T extends string>({camera,zoom,names,selected,pick,title,labels,lights,signals,
  symbol,cue,motion}:BoardProps<T>){
  const id=useId(),overhead=camera==='top-down'
  const board=useRef<HTMLDivElement>(null)
  const [scale,setScale]=useState<'full'|'compact'|'small'>('full')
  useLayoutEffect(()=>{
    // Size containment here can collapse the fieldset when a run is loaded.
    // Read the board itself, including in split layouts and embedded panels.
    const el=board.current!
    const measure=(width:number)=>setScale(width<350?'small':width<730?'compact':'full')
    measure(el.getBoundingClientRect().width)
    const observer=new ResizeObserver(([entry])=>measure(entry.contentRect.width))
    observer.observe(el)
    return ()=>observer.disconnect()
  },[])
  // A panel can expand while the player is tabbing between stations.
  // Keep that row of controls until focus leaves the floor.
  const [inspecting,setInspecting]=useState(false)
  const compact=scale!=='full'||inspecting
  const points=overhead?floorPoints:[[137,235],[405,112],[673,235],[405,356]]
  const [cx,cy]=points[names.indexOf(selected)]
  const path=cue&&(cue.from===cue.to?names[cue.to]:names[cue.from]+' → '+names[cue.to])
  return <><div ref={board} className="sy-board" data-zoom={zoom} data-camera={camera}
    data-compact={compact} data-scale={scale} onFocus={()=>setInspecting(true)}
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setInspecting(false)}}>
  <svg className="sy-map" data-camera={camera} data-zoom={zoom} viewBox={zoom?`${Math.min(420,Math.max(0,cx-195))} ${Math.min(186,Math.max(0,cy-143))} 390 266`:'0 0 810 452'}
    aria-label={cue?title+'. '+cue.detail:title} role="group">
    <defs>
      <pattern id={id+'g'} width="64" height="32" patternUnits="userSpaceOnUse">
        <path d="M0 0L64 32 M0 32L64 0" stroke="#7ca0bf" strokeWidth="0.8" opacity=".14"/>
        <circle cx="32" cy="16" r="1" fill="#a2c4e3" opacity=".24"/>
      </pattern>
      <radialGradient id={id+'l'}><stop stopColor="#4ca9fc" stopOpacity=".13"/><stop offset="1" stopColor="#4ca9fc" stopOpacity="0"/></radialGradient>
    </defs>
    {overhead?<Floor id={id} signals={signals}/>:<>
      <rect width="810" height="452" fill={`url(#${id}g)`}/>
      <g aria-hidden="true">
        <Belt x={137} y={225} dx={268} dy={-123} running={signals[0]}/>
        <Belt x={405} y={102} dx={268} dy={123} running={signals[1]}/>
        <Belt x={673} y={225} dx={-268} dy={121} running={signals[2]}/>
        <path d="M350 342L145 248" stroke={signals[3]?mint:'#496277'} strokeWidth="3" strokeDasharray="7 7" className={signals[3]?'sy-pulse':''}/>
        <path d="M392 222l13 -6 13 6 -13 6z M392 232l13 6 13 -6 M392 242l13 6 13 -6" fill="none" stroke="#587388" strokeWidth="2"/>
      </g>
    </>}
    <ellipse cx={cx} cy={cy} rx="213" ry="155" fill={`url(#${id}l)`}/>
    {points.map(([x,y],i)=>{
      const name=names[i],chosen=selected===name,c=lights[i]
      const labelY=overhead?(i<2?-97:97):(i===3?66:74)
      return <g key={name} transform={`translate(${x} ${y})`} className="sy-station" onClick={e=>pick(name,e.shiftKey)}
        aria-hidden="true">
        {overhead?<Pad id={id} color={c} chosen={chosen} symbol={symbol(i,true,id)}/>:<>
          <ellipse cx="0" cy="12" rx="100" ry="45" fill="#06111d" opacity=".54"/>
          <path className="sy-ring" d="M-107 0L0 -54 107 0 0 54Z" fill="none" stroke={chosen?c:'#4d657d'} strokeWidth={chosen?2.5:1} strokeDasharray={chosen?'7 5':'3 9'}/>
          <Block w={90} h={13}/>
          <Block w={86} y={-13} h={4} rim={c} left={c} right={c}/>
          <Block w={86} y={-17} h={9} top="#294359"/>
          <g transform="translate(0 -26)">
            {symbol(i,false,id)}
          </g>
        </>}
        {(!zoom||chosen)&&<g transform={`translate(0 ${labelY})`}>
          <g className="sy-label">
            <rect x="-94" y="-16" width="188" height="32" rx="8" stroke={chosen?c:'#334c60'} fill="#0e2030"/>
            <text textAnchor="middle" y="5" fontSize="14.5" fontWeight="600" fill="#edf6ff">{name}<tspan fill={c}> · {labels[i]}</tspan></text>
          </g>
        </g>}
      </g>
    })}
    {cue&&<EventCue cue={cue} motion={motion} points={points} names={names} overhead={overhead} zoom={zoom}/>}
  </svg>
    {compact&&!zoom&&points.map(([x,y],i)=>{
      const name=names[i],above=overhead?i<2:i===1
      // Reserve the middle of the floor for movement between stations.
      const offset=overhead?(above?-80:80):(above?-115:55)
      return <button key={name} className="sy-caption" data-above={above} aria-pressed={selected===name}
        title={'Inspect '+name+' · Shift to queue'} onClick={e=>pick(name,e.shiftKey)}
        style={{left:x/810*100+'%',top:(y+offset)/452*100+'%'}}>
        {name}<span style={{color:lights[i]}}>{labels[i]}</span>
      </button>
    })}
    </div>
    <p className="sy-event-line" data-tone={cue?.tone} aria-hidden="true">
      {cue?<>{path} · <b>{cue.label}</b></>:'No new visible event'}
    </p>
  </>
}

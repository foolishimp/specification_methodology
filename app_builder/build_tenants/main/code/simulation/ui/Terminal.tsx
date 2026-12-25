import type {Cue,Motion} from './EventCue.tsx'
import type {project} from '../delivery/run.ts'
import {Board,type Camera} from './Board.tsx'

export type Visible=ReturnType<typeof project>
export const stations=['Jetty','Entry','Review','Deal'] as const
export type Station=typeof stations[number]
export const layers=['Flow','Timing','Authority','Cost'] as const
export type Layer=typeof layers[number]
const mint='#5ce9bb',gold='#ffc775',blue='#79afff',grey='#8ba6ba'

function Tanker({top,color}:{top:boolean,color:string}){
  return <g transform={top?'':'translate(0 -20) rotate(-26)'} strokeLinejoin="round">
    {[-1,1].map(side=><path key={side} d={'M-52 '+(side*26)+' q6 -4 12 0 t12 0t12 0t12 0t12 0t12 0t12 0t12 0'}
      stroke="#487ea5" strokeWidth="2" fill="none"/>)}
    {!top&&<path d="M-50 2H53L42 18L20 27H-41L-50 20Z" fill="#aa5739" stroke="#f59872" strokeWidth="2"/>}
    <path d="M-50 -18H20Q42 -17 54 0Q42 17 20 18H-50Z" fill="#153f56" stroke={color} strokeWidth="3"/>
    <rect x="-42" y="-14" width="16" height="28" rx="2" fill="#dcebf4"/>
    <path d="M-37 -11V11M-31 -11V11" stroke="#397499" strokeWidth="3"/>
    {[-13,3,19].map(x=><rect key={x} x={x-5} y="-12" width="12" height="24" rx="3" fill={color}/>)}
    <path d="M-20 0H40" stroke="#124056" strokeWidth="4"/>
    <path d="M-20 0H40" stroke="#dcebf4" strokeWidth="1.4"/>
  </g>
}
function Receipt({top,color,known}:{top:boolean,color:string,known:boolean}){
  return <g transform={top?'':'translate(0 -26) skewY(-10)'} strokeLinejoin="round">
    <rect x="-33" y="-30" width="60" height="70" rx="6" fill="#0a1b2a" stroke={color} strokeWidth="2"/>
    <rect x="-25" y="-39" width="58" height="70" rx="4" fill={known?color:'#223e54'} stroke={color} strokeWidth="2"/>
    <path d="M-13 -21H21 M-13 -10H15 M-13 1H19" fill="none" stroke={known?'#16364d':color} strokeWidth="4"/>
    {known&&<path d="M4 14l6 6 12 -11" fill="none" stroke="#123d44" strokeWidth="4"/>}
  </g>
}
function Symbol({at,top,color,view:v}:{at:number,top:boolean,color:string,view:Visible}){
  if(at===0)return <Tanker top={top} color={color}/>
  if(at===1)return <Receipt top={top} color={color} known={!!v.facts.recording}/>
  return <g transform={top?'':'translate(0 -32)'}>
    {!top&&<path d="M-30 34L0 20 30 34 0 48Z" fill="#2b526a" stroke="#7392aa" strokeWidth="2"/>}
    <circle r="35" fill="#0c2032" stroke={color} strokeWidth="3"/>
    {at===2?v.facts.acceptance?
      <path d="M-16 1L-5 12 16 -11" fill="none" stroke={color} strokeWidth="6"/>:
      <g fill={color}><circle cy="-9" r="10"/><path d="M-18 16a18 15 0 0 1 36 0z"/></g>:
      <g stroke={color}>
        {Array.from({length:12},(_,n)=><path key={n} d="M0 -26v4" strokeWidth="2" transform={'rotate('+n*30+')'}/>)}
        <path d="M0 14V-21" strokeWidth="4" strokeLinecap="round"/><circle r="4" fill={color}/>
      </g>}
  </g>
}
type Props={motion:Motion,view:Visible,camera:Camera,zoom:boolean,place:Station,layer:Layer,pick:(p:Station,queue:boolean)=>void}
export function Terminal({motion,view:v,camera,zoom,place,layer,pick}:Props){
  const {transfer,recording,acceptance}=v.facts
  const verdict=v.delta===null?'Open':v.delta<=0?'Met':'Missed'
  const lights=[transfer?blue:grey,recording?mint:grey,acceptance?mint:recording?gold:grey,
    v.delta===null?grey:v.delta<=0?mint:gold]
  const labels={
    Flow:[transfer?'Finished':'Unseen',recording?'Logged':'Unseen',acceptance?'Accepted':'Open',verdict],
    Timing:[transfer??'Unknown',recording??'Unknown',acceptance??'Unknown',v.cutoff],
    Authority:['Operator','Service','Reviewer','Contract'],Cost:stations.map(()=>'Unknown')
  }[layer]
  return <Board motion={motion} cue={message(v)} camera={camera} zoom={zoom} names={stations} selected={place} pick={pick}
    title="Shipment from the jetty to the service entry, reviewer and deal" lights={lights} labels={labels}
    signals={[!!transfer&&!recording,!!recording&&!acceptance,!!acceptance,false]}
    symbol={(i,top)=><Symbol at={i} top={top} color={lights[i]} view={v}/>}/>
}

// Only facts visible at this stop are eligible for a marker. A role switch
// changes the projection without producing another event.
function message(v:Visible):Cue|undefined{
  const last=v.events.filter(e=>e.known===v.now).at(-1)
  if(!last)return
  const detail=last.source+' · '+last.time+' · Known at '+last.known
  switch(last.kind){
    case 'transfer':return {from:0,to:0,label:'Transfer finished',detail,tone:'info'}
    case 'recording':return {from:0,to:1,label:'Entry recorded',detail,tone:'info'}
    case 'acceptance':return {from:2,to:3,label:'Accepted',detail,tone:'advance'}
  }
}

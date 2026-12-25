import type {CSSProperties} from 'react'

type Station=0|1|2|3
type Tone='advance'|'wait'|'stop'|'info'
const colors={advance:'#79efca',wait:'#ffcb79',stop:'#ff947a',info:'#9bcaff'}
export type Cue={from:Station,to:Station,label:string,detail:string,tone:Tone}
export type Motion=number|null
type Props={cue:Cue,motion:Motion,points:number[][],names:readonly string[],overhead:boolean,zoom:boolean}

// The visible event has already happened. Movement describes its route and
// has no completion handler, timer or authority to advance the simulation.
export function EventCue({cue,motion,points,names,overhead,zoom}:Props){
  const {from,to,label,tone}=cue
  const color=colors[tone]
  const [x,y]=points[to],[startX,startY]=points[from]
  const move={'--mv-dx':(startX-x)+'px','--mv-dy':(startY-y)+'px'} as CSSProperties
  const dx=x+(overhead?74:63),dy=y-(overhead?60:47)
  return <g data-event-cue={label} data-from={names[from]} data-to={names[to]} pointerEvents="none" aria-hidden="true">
    {!zoom&&<g className="sy-event-label" transform="translate(405 226)">
      <rect x="-83" y="-17" width="166" height="34" rx="17" fill="#081726" stroke={color} strokeWidth="1.6"/>
      <text textAnchor="middle" y="5" fill={color} fontSize="15" fontWeight="650">{label}</text>
    </g>}
    <g transform={'translate('+dx+' '+dy+')'}>
      <g key={motion??'still'} style={move} className={motion===null?'sy-arrived':'sy-moving'}>
        <circle r="13" fill="#081726" stroke={color} strokeWidth="2"/>
        {tone==='stop'?<path d="M-4 -4L4 4M4 -4L-4 4" stroke={color} strokeWidth="2.8"/>:
          tone==='advance'?<path d="M-6 0L-2 4 6 -5" stroke={color} strokeWidth="2.8" fill="none"/>:
          <circle r="5" fill={color}/>}
      </g>
    </g>
  </g>
}

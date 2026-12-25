import type {Cue,Motion} from './EventCue.tsx'
import type {view} from '../handover/player.ts'
import {Board,Block,type Camera} from './Board.tsx'

export type Progress=ReturnType<typeof view>
export const stations=['Pool','Lock','Review','Reply'] as const
export type Station=typeof stations[number]
export const layers=['Flow','Capacity','Authority','Cost'] as const
export type Layer=typeof layers[number]
const mint='#6de5c4',blue='#82baff',gold='#ffcc78',red='#ff927c',grey='#a0b6c8'

function Pool({top,count,color}:{top:boolean,count:number,color:string}){
  return <g>{[0,1,2,3].map(i=>{
    const x=top?(i%2?29:-29):(i%2?1:-47)+(i>1?0:45)
    const y=top?(i>1?21:-21):(i%2?0:-23)+(i>1?24:0)
    const c=i<count?color:'#52677a'
    return <g key={i} transform={'translate('+x+' '+y+')'} strokeLinejoin="round">
      {top?<rect x="-23" y="-16" width="46" height="32" rx="5" stroke={c} fill="#294863" strokeWidth="2"/>:
        <Block w={22} h={i<count?38:6} top={i<count?'#3c6c87':'#203547'} rim={c}/>}
      {i<count&&<g transform={top?'':'translate(0 -38) rotate(27) scale(.8 .65)'}>
        <path d="M-13 -7H13M-13 0H13M-13 7H13" stroke="#0b2135" strokeWidth="4"/>
        <path d="M5 -7H13M5 0H13M5 7H13" stroke={c} strokeWidth="3"/>
      </g>}
    </g>
  })}</g>
}
function Symbol({at,top,color:c,progress:v}:{at:number,top:boolean,color:string,progress:Progress}){
  if(at===0)return <Pool top={top} count={v.plan.workers} color={c}/>
  return <g transform={top?'':'translate(0 -28) skewY(-9)'} strokeLinejoin="round">
    {at===1?<g>
      <path d={v.holder?'M-18 1V-18a18 18 0 0 1 36 0V1':'M-18 1V-24a18 18 0 0 1 36 0V-16'}
        stroke={c} strokeWidth="9" fill="none"/>
      <rect x="-33" y="-7" width="66" height="45" rx="6" fill={c}/>
      <path d="M0 10V26" stroke="#18354a" strokeWidth="6"/>
      <circle cy="11" r="6" fill="#18354a"/>
    </g>:at===2?<g>
      <rect x="-41" y="-28" width="82" height="59" rx="8" fill="#0f2235" stroke={c} strokeWidth="3"/>
      <rect x="-14" y="-35" width="28" height="10" rx="4" fill={c}/>
      <circle cx="-17" cy="-6" r="9" fill={c}/>
      <path d="M-31 19a14 14 0 0 1 28 0Z" fill={c}/>
      <path d="M4 -7H29M4 3H25M4 13H18" stroke={c} strokeWidth="3"/>
    </g>:<g>
      <rect x="-39" y="-26" width="78" height="52" rx="6" fill="#193950" stroke={c} strokeWidth="3"/>
      <path d="M-38 -22L0 6 38 -22M-37 23L-10 -2M37 23L10 -2" fill="none" stroke={c} strokeWidth="3"/>
      {v.status==='interrupted'&&<path d="M-16 -40L5 -13 -6 10 15 40" fill="none" stroke="#0a1826" strokeWidth="9"/>}
    </g>}
  </g>
}

export function HandoverBoard({motion,progress:v,camera,zoom,place,pick,layer}:{
  motion:Motion,progress:Progress,camera:Camera,zoom:boolean,place:Station,pick:(p:Station,queue:boolean)=>void,layer:Layer
}){
  const review=v.tasks.find(t=>t.id==='Review')
  const status=v.status,cycle=v.report.cycles.length>0
  const lights=[status==='deadline'?red:v.ms?mint:blue,cycle?red:v.holder?gold:mint,
    cycle?red:review?.state==='completed'?mint:review?gold:grey,v.outcome?mint:status==='interrupted'||status==='escalate'?red:grey]
  const labels={
    Flow:[v.ms?v.ms+' ms':v.plan.workers+' ready',v.holder==='Calculation'?'Held':v.holder??'Free',
      cycle?'Blocked':status==='decision'?'Answer':v.report.next==='Review'?'Ready':review?.state==='waiting'?'Away':review?'Done':'Idle',
      v.outcome?'Known':status==='interrupted'?'Lost':status==='escalate'?'Unknown':'Pending'],
    Capacity:[v.plan.workers+' workers',v.holder?'1 of 1':'0 of 1',v.plan.available?'Staffed':'Away','1 record'],
    Authority:['Service','Exclusive','Independent','Exact case'],
    Cost:stations.map(()=>'Unknown')
  }[layer]
  return <Board motion={motion} cue={message(v)} names={stations} selected={place} pick={pick} camera={camera} zoom={zoom} labels={labels} lights={lights}
    title="Worker pool, case lock, reviewer and reply" signals={[status==='running',status==='queued',status==='sending',!!v.outcome]}
    symbol={(at,top)=><Symbol at={at} top={top} progress={v} color={lights[at]}/>}/>
}

function message(v:Progress):Cue|undefined{
  const last=v.events.at(-1)
  if(!last)return
  const detail=last.text
  switch(v.status){
    case 'ready':return
    case 'running':return {from:0,to:1,label:'Lock acquired',detail,tone:'info'}
    case 'prepared':return {from:0,to:0,label:'Within budget',detail,tone:'advance'}
    case 'deadline':return {from:0,to:0,label:'Budget exceeded',detail,tone:'stop'}
    case 'cycle':return {from:1,to:1,label:'Circular wait',detail,tone:'stop'}
    case 'queued':return {from:1,to:2,label:'Case queued',detail,tone:'info'}
    case 'waiting':return {from:2,to:2,label:'Waiting',detail,tone:'wait'}
    case 'timeout':return {from:2,to:2,label:'Time out',detail,tone:'stop'}
    case 'decision':return {from:2,to:2,label:'Review needed',detail,tone:'wait'}
    case 'sending':return {from:2,to:2,label:'Recorded',detail,tone:'info'}
    case 'interrupted':return {from:3,to:3,label:'Reply lost',detail,tone:'stop'}
    case 'escalate':return {from:3,to:3,label:'Escalate',detail,tone:'stop'}
    case 'completed':return {from:3,to:0,label:'Delivered',detail,tone:'advance'}
    case 'recovered':return {from:3,to:0,label:'Recovered',detail,tone:'advance'}
  }
}

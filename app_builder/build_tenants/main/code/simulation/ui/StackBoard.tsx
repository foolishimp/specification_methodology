import {Block,Board,type Camera} from './Board.tsx'
import type {Cue,Motion} from './EventCue.tsx'
import {decimal,type Run} from '../stacks/runner.ts'

export const stations=['Batch','Workers','Limits','Review'] as const
export type Station=typeof stations[number]
const mint='#66e8be',blue='#88bdff',red='#ff927e',gold='#ffd080',dim='#a2b2c7'

function Rack({top,count,color}:{top:boolean,count:number,color:string}){
  return <>{[0,1,2,3].map(i=>{
    const x=top?(i%2?28:-28):(i%2?1:-1)*24+(i>1?-24:24)
    const y=top?(i>1?22:-22):(i%2?12:-12)+(i>1?12:-12)
    const c=i<count?color:'#516275'
    return <g key={i} transform={'translate('+x+' '+y+')'}>
      {top?<rect x="-22" y="-16" width="44" height="32" rx="6" stroke={c} strokeWidth="2" fill="#254660"/>:
        <Block w={21} h={i<count?34:6} rim={c} top="#305678"/>}
      {(top||i<count)&&[0,1,2].map(row=><path key={row} d={top?'M-12 '+(row*7-7)+'h24':'M-17 '+(row*9-23)+'l12 6'}
        stroke={c} strokeWidth="3" strokeLinecap="round"/>)}
    </g>
  })}</>
}
function Icon({at,top,count,color:c,miss}:{at:number,top:boolean,count:number,color:string,miss:boolean}){
  if(at===1)return <Rack top={top} count={count} color={c}/>
  return <g transform={top?'':'translate(0 -22)'}>
    {!top&&<Block w={48} h={12} y={22} rim={c}/>}
    {at===0?[0,1,2].map(i=><g key={i} transform={'translate('+(i*7-7)+' '+(8-i*9)+')'}>
      <rect x="-29" y="-20" width="58" height="40" rx="5" fill="#1b344c" stroke={c} strokeWidth="2"/>
      <path d="M-17 -9H15 M-17 0H17 M-17 9H6" stroke={c} strokeWidth="3"/>
    </g>):at===2?<g>
      <circle r="33" fill="#122538" stroke={c} strokeWidth="3"/>
      <path d="M-23 4a23 23 0 0 1 46 0" fill="none" stroke={c} strokeWidth="5" strokeDasharray="5 2"/>
      <path d={miss?'M0 4L22 -3':'M0 4L-12 -14'} stroke={c} strokeWidth="4" strokeLinecap="round"/>
      <circle cy="4" r="5" fill={c}/>
    </g>:<g fill="#162d41" stroke={c} strokeWidth="3">
      <rect x="-29" y="-32" width="58" height="64" rx="9"/>
      <circle cy="-10" r="10" fill={c}/>
      <path d="M-17 17a17 13 0 0 1 34 0Z" fill={c}/>
    </g>}
  </g>
}

function cue(run:Run,at:number):Cue|undefined{
  const event=run.events[at-1]
  if(!event)return
  const detail=event.text
  switch(event.kind){
    case 'input':return {from:0,to:0,tone:'info',label:'Inputs pinned',detail}
    case 'allocate':return {from:0,to:1,tone:'advance',label:'Batch split',detail}
    case 'calculate':return {from:1,to:2,tone:'info',label:decimal(run.resources.elapsed)+' ms',detail}
    case 'check':return {from:2,to:2,tone:'info',label:'Check limits',detail}
    case 'stop':return {from:2,to:2,tone:'stop',label:'Limit exceeded',detail}
    case 'unknown':return {from:2,to:2,tone:'wait',label:'Evidence gap',detail}
    case 'review':return {from:2,to:3,tone:'advance',label:'Review needed',detail}
  }
}

export function StackBoard({run,at,motion,camera,zoom,place,pick}:{
  run:Run,at:number,motion:Motion,camera:Camera,zoom:boolean,place:Station,pick:(s:Station)=>void
}){
  const done=at===run.events.length,pass=run.status==='eligible',miss=at>=4&&run.status==='failed'
  const lights=[at?mint:blue,at>=2?mint:blue,at<4?dim:pass?mint:miss?red:gold,done&&pass?gold:dim]
  const count=run.binding.stack.workers
  const labels=['1,000',count+' active',at<4?'1 s':pass?'Pass':miss?'Failed':'Gap',done?pass?'Waiting':'Held':'Idle']
  return <Board motion={motion} cue={cue(run,at)} names={stations} selected={place} pick={pick}
    camera={camera} zoom={zoom} labels={labels} lights={lights} signals={[at===2,at===3,done&&pass,false]}
    title="G7 calculation and independent review" symbol={(i,top)=><Icon at={i} top={top} count={count} color={lights[i]} miss={miss}/>}/>
}

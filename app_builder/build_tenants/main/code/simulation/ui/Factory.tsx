import type {Cue,Motion} from './EventCue.tsx'
import {Board,Block,type Camera} from './Board.tsx'
import type {withCapacity} from '../projection.ts'

export type View=ReturnType<typeof withCapacity>
export const places=['Queue','Work cell','Owner','Release'] as const
export type Place=typeof places[number]
export const overlays=['Flow','Capacity','Authority','Cost'] as const
export type Overlay=typeof overlays[number]
const mint='#5ce9bb',gold='#ffc775',blue='#79afff',grey='#91acc0'

function ticketSymbol(index:number,top:boolean,id:string,c:string,signed:boolean,v:View){
  const letters=[v.waiting,v.used?v.active:undefined],ready=v.eligible
  if(!top){
    const i=index
    return <>
      {i===0&&<Parcel letter={letters[0]??''} ready={ready}/>}
      {i===1&&<>
        <Block w={49} h={7} rim="#6291ba" top="#162b40"/>
        {letters[1]&&<g transform="translate(0 -7)">
          <Block w={39} h={28} top="#a8d2ff" left="#4988d1" right="#2c579b" rim="#bcddff"/>
          <text transform="matrix(1 .5 0 1 -29 0)" fontSize="21" fontWeight="800" fill="#071c33">{letters[1]}</text>
          <path d="M7 -28L24 -36M-4 -34L13 -42" stroke="#477fb3" strokeWidth="3"/>
        </g>}
        {[-1,1].map(k=><g key={k}><Block w={11} x={k*58} h={33}/><Block w={11} x={k*58} y={-33} h={4} rim={c} top={c}/></g>)}
      </>}
      {i===2&&<>
        <Block w={45} h={10}/><Block w={19} h={38}/>
        <circle cy="-52" r="30" fill="#0a1b2a" stroke={c} strokeWidth="3"/>
        {signed?<path d="M-13 -52l9 9 18 -20" fill="none" stroke={c} strokeWidth="5"/>:
          <g fill={c}><circle cy="-60" r="8"/><path d="M-15 -39a15 12 0 0 1 30 0z"/></g>}
      </>}
      {i===3&&<>
        <path d="M-45 0L0 -23 45 0 0 23Z" stroke={c} strokeWidth="2" fill="#152d3e"/>
        <path d="M-19 1L0 -9 19 1M-19 10L0 0 19 10" fill="none" stroke={c} strokeWidth="3"/>
      </>}
    </>
  }
  const letter=letters[index],stripes='url(#'+id+'stripe)'
  return <>
    {index<2&&<>
      {letter&&<>
        <rect x="-39" y="-39" width="78" height="78" rx="5" fill={c} stroke="#d3edff" strokeWidth="1.5"/>
        <path d="M-37 -25H37M-37 25H37" stroke="#091c31" strokeWidth="2" opacity=".25"/>
        {index===0?<path d="M-38 -31H38M-38 31H38" stroke="#fff" strokeWidth="10" opacity=".4"/>:
          <path d="M-33 -31h19m-19 62h19m27 -62h19m-19 62h19" stroke="#345886" strokeWidth="3"/>}
        <text textAnchor="middle" y="13" fill="#0c2134" fontSize="37" fontWeight="800">{letter}</text>
      </>}
      {index===1&&[-1,1].map(side=><g key={side} transform={'scale('+side+' 1)'}>
        <path d="M62 -16H51V-31H42V31H51V16H62Z" fill="#506f89" stroke={c} strokeWidth="2"/>
      </g>)}
    </>}
    {index===2&&<>
      <circle r="39" stroke="#304e66" strokeWidth="7" fill="#0a1b2a"/>
      <circle r="38" fill="none" stroke={c} strokeWidth="3"/>
      {signed?<path d="M-17 1L-5 12 19 -14" fill="none" stroke={c} strokeWidth="6"/>:
        <g fill={c}><circle cy="-10" r="10"/><path d="M-19 17a19 15 0 0 1 38 0z"/></g>}
    </>}
    {index===3&&<>
      <rect x="-53" y="-42" width="106" height="84" rx="3" fill={stripes} opacity=".38"/>
      <rect x="-43" y="-33" width="86" height="66" rx="4" stroke={c} strokeWidth="2" fill="#193345"/>
      <path d="M-16 2L0 -14 16 2M-16 16L0 0 16 16" fill="none" stroke={c} strokeWidth="4"/>
    </>}
  </>
}
function Parcel({letter,ready}:{letter:string,ready:boolean}){
  return <g>
    <Block w={43} h={39} {...(ready?{rim:'#abf9db',top:'#8df3cd',left:'#229c83',right:'#146b62'}:
      {rim:'#ffdf94',top:'#ffd993',left:'#ce803a',right:'#995128'})}/>
    <path d="M-27 -47L13 -27V-4L24 -10V-33L-16 -53Z" fill="#fff" opacity=".4"/>
    <text transform="matrix(1 .5 0 1 -32 -6)" fill="#101e2b" fontWeight="800" fontSize="23">{letter}</text>
  </g>
}
type Props={motion:Motion,camera:Camera,view:View,overlay:Overlay,place:Place,pick:(p:Place,queue:boolean)=>void,zoom:boolean}
export function Factory({motion,camera,view:v,overlay,place,pick,zoom}:Props){
  const s=v.status
  const last=v.lines.at(-1)?.kind
  const pending=s==='decision'||s==='held'||s==='requirements'||s==='limit'&&
    (last==='requested'||last==='withheld'||last==='requirements-edited')
  const finished=s==='completed'||s==='limit'&&last==='completed'
  const signed=s==='accepted'||s==='limit'&&last==='accepted'||finished||!v.used
  const signals=[v.eligible,pending||s==='checked',signed&&!!v.used,!v.used]
  const lights=[v.eligible?mint:gold,v.used?blue:grey,signed?mint:pending?gold:grey,v.used?grey:mint]
  const labels={
    Flow:[v.eligible?'Eligible':'Waiting',v.used?finished?'Finished':'Active':'Clear',signed?'Accepted':pending?'Waiting':'Standby',v.used?v.spare?'A held':'Locked':'Free'],
    Capacity:['1 queued',v.used+' / '+v.limit+' used',pending?'1 decision':'No wait',v.spare+' free'],
    Authority:['Scheduler','Evaluator','Owner','Scheduler'],Cost:places.map(()=>'Unknown')
  }[overlay]
  return <Board motion={motion} cue={message(v)} camera={camera} zoom={zoom} names={places} selected={place} pick={pick}
    title="Ticket flow through queue, work cell, owner and release" labels={labels} lights={lights} signals={signals}
    symbol={(i,top,id)=>ticketSymbol(i,top,id,lights[i],signed,v)}/>
}

function message(v:View):Cue|undefined{
  const last=v.lines.at(-1)
  if(!last)return
  const detail=last.text
  switch(last.kind){
    case 'checked':return {from:1,to:1,label:'Checked',detail,tone:'advance'}
    case 'requested':return {from:1,to:2,label:'Owner asked',detail,tone:'wait'}
    case 'withheld':return {from:2,to:2,label:'Withheld',detail,tone:'stop'}
    case 'accepted':return {from:2,to:1,label:'Accepted',detail,tone:'advance'}
    case 'completed':return {from:1,to:1,label:'A finished',detail,tone:'advance'}
    case 'released':return {from:1,to:3,label:'Slot released',detail,tone:'advance'}
    case 'eligible':return {from:v.used?0:3,to:0,label:'B eligible',detail,tone:'advance'}
    case 'code-edited':return {from:1,to:1,label:'Recheck',detail,tone:'info'}
    case 'requirements-edited':return {from:1,to:2,label:'New terms',detail,tone:'wait'}
    case 'confirmed':return {from:2,to:1,label:'Agreed',detail,tone:'info'}
  }
}

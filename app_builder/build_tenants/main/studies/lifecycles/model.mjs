// One closed synthetic record per trade. The G7 quantity and final eligible mark
// are bound to the tenant's existing example. No real trade or external effect.
import {decide} from '../../code/simulation/time.ts'
import {baseline} from '../../code/contracts.ts'
import {evaluate,quantity} from '../../code/trade.ts'
const g7=evaluate(baseline)
if (g7.selected!=='FX-01' || g7.cents!==340 || quantity!==1250 || baseline.cutoff!=='16:00') {
  throw Error('Recheck the G7 example before using this study')
}
export const cases=[
  {id:'G7',name:'Henry Hub gas',qty:[1000,quantity],price:310,marks:[324,332,g7.cents],shifts:[0,0],risk:1052,pnl:1009,riskTiming:{effective:1020,occurred:1021,recorded:1028}},
  {id:'N4',name:'Northern gas',qty:[800,960],price:329,marks:[331,335,323],shifts:[16,28],risk:1009,pnl:1038},
  {id:'W2',name:'Western gas',qty:[1650,1500],price:296,marks:[299,301,306],shifts:[25,-32],risk:1019,pnl:1016}
]
export const latest=1110
export const close=1020
export const byId=(rows,id)=>rows.find(r=>r.id===id)
export const money=cents=>(cents<0?'−':'')+'$'+(Math.abs(cents)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const net=cents=>(cents>0?'+':'')+money(cents)
export const number=n=>n.toLocaleString('en-US')
export const cycles=['','Booking','Amendment','Closing mark']
export const lanes=[
  ['trade','Trade','Capture & amend','Trade capture'],
  ['market','Market data','Price updates','Market feed'],
  ['pnl','P&L','Mark to market','P&L engine'],
  ['risk','Risk','Stress test','Risk engine'],
  ['close','End of day','P&L close','Close control']
]
export const laneOf=key=>lanes.find(([id])=>key===id)
export const service=row=>row.id==='post'?'P&L ledger':row.id==='bell'?'Business clock':laneOf(row.lane)[3]
export function build(item){
  const entries=[]
  const add=(id,cycle,lane,code,label,start,end,needs,order,value,result)=>{
    const orderRef=['pnl','risk'].includes(lane)||id==='gate'||id==='post'?'WO-'+item.id+'-'+code:null
    entries.push({id,cycle,lane,ref:item.id+'·'+code,orderRef,label,start,end,needs,order,value,result,instant:start===end})
  }
  for(let i=0;i<3;i++) {
    const c=i+1, rev=Math.min(2,c), offset=item.shifts[i]??0
    const t=[520,715,955][i]+offset, m=[498,688,955][i]+offset
    const qty=item.qty[rev-1], mark=item.marks[i], pnl=(mark-item.price)*qty
    const shock=[6,8,10][i]
    if(i<2) add('t'+c,c,'trade','T'+c,i?'Amended':'Booked',t,t,[],
      i?'The trader revised the volume. A fresh pair of calculations starts.':'The booking creates a P&L order and a risk order in parallel.',
      number(qty)+' MMBtu','Long '+number(qty)+' MMBtu at '+money(item.price)+' per MMBtu. Revision '+c+'.')
    add('m'+c,c,'market',i===2&&item.id==='G7'?'FX-01':'M'+c,['Opening mark','Midday mark','Closing mark'][i],m,m,[],
      i===2?'The closing mark requests fresh P&L and risk results for the amended trade.':'The next trade revision uses this price.',
      money(mark),money(mark)+' per MMBtu.'+(i===2&&item.id==='G7'?' FX-01 is the G7 fixing eligible at the 16:00 cutoff.':''))
    const inputs=['t'+rev,'m'+c]
    add('p'+c,c,'pnl','PL'+c,['Initial P&L','Revised P&L','Closing P&L'][i],t,[t+94,t+87,item.pnl][i],inputs,
      'Value the current volume against the mark using the booked price.',net(pnl),
      '('+money(mark)+' − '+money(item.price)+') × '+number(qty)+' MMBtu = '+net(pnl)+'.')
    add('r'+c,c,'risk','R'+c,['Initial risk','Revised risk','Closing risk'][i],t,[t+121,t+112,item.risk][i],inputs,
      'Estimate the loss on a '+money(shock)+' fall per MMBtu. This is a separate order from P&L.',
      money(qty*shock),number(qty)+' MMBtu × '+money(shock)+' = '+money(qty*shock)+' stress loss.')
  }
  if(item.riskTiming&&item.risk>=item.riskTiming.recorded)byId(entries,'r3').riskTiming=item.riskTiming
  add('bell',3,'close','EOD','Close requested',close,close,[],
    'The scheduled cutoff creates a close request.','17:00 UTC','Check the required receipts.')
  add('gate',3,'close','PKT','Close held',close,null,item.needs??['bell','p3','r3'],
    'The controller checks the inputs declared by the close rule.','Close packet','')
  add('post',3,'close','EPL','EOD P&L',null,null,['gate'],
    'Record the P&L in the close packet. This is a simulated ledger entry.',byId(entries,'p3').value,
    'The ledger recorded the final P&L for '+item.id+'.')
  const run={entries,policy:item.policy??'wait'}
  const scheduled=schedule(run,latest)
  const stops=[...scheduled.flatMap(e=>[e.start,e.end]),latest].filter(t=>Number.isFinite(t)&&t<=latest)
  return {...run,entries:scheduled,stops:[...new Set(stops)].sort((a,b)=>a-b)}
}

// Re-evaluate the declared edges, including on a changed branch. A missing
// receipt is not a zero-minute result. The ledger requires an admitted packet.
function schedule({entries,policy},cut){
  const gate=byId(entries,'gate')
  const inputs=entries.filter(e=>e.id!=='post'&&e.id!=='gate')
  const facts=inputs.map(e=>{
    const time=Number.isSafeInteger(e.end)?e.end:null
    const timing=e.id==='r3'?e.riskTiming:null
    return {id:e.id,clock:e.lane,...(timing??{effective:time,occurred:time,recorded:time}),
      visible:{controller:time}}
  })
  const rule={role:'controller',needs:gate.needs,policy,cutoff:close,
    mappings:{close:'receipt',pnl:'receipt',risk:'receipt',trade:'receipt',market:'receipt'}}
  const outcome=decide(rule,facts,cut)
  const open=outcome.state==='ready'?outcome.at:null
  const label=outcome.state==='excluded'?'Cutoff missed':open===null?'Close held':'Ready to close'
  const last=inputs.filter(e=>e.end===open&&gate.needs.includes(e.id)&&e.id!=='bell')
  const reason=last.map(e=>e.lane==='risk'?'risk':e.lane==='pnl'?'P&L':e.label).join(' and ')
  const result=open===close?(gate.needs.includes('p3')&&gate.needs.includes('r3')?
    'Both results were ready at the cutoff.':'All required inputs were ready at the cutoff.'):
    open===null?'':'The close waited '+(open-close)+' min for '+reason+'. The packet opened at '+clock(open)+' UTC.'
  const post=byId(entries,'post')
  const posting=open!==null&&outcome.causes.includes('p3')?open:null
  return [...inputs.map((e,i)=>({...e,timing:facts[i]})),
    {...gate,decision:outcome.state,missing:outcome.missing,label,end:open,
      instant:open===close||outcome.state==='excluded',result},
    {...post,instant:false,start:posting,end:posting===null?null:posting+56}]
}

// Only the controller's visible projection crosses into either renderer.
export function atTime(run,cut){
  const visible=schedule(run,cut).filter(e=>Number.isFinite(e.start)&&e.start<=cut)
  const done=new Set(visible.filter(e=>Number.isFinite(e.end)&&e.end<=cut).map(e=>e.id))
  return visible.map(({end,value,result,timing,riskTiming,...e})=>{
    const ready=done.has(e.id)
    const missing=e.id==='gate'?e.missing:e.needs.filter(id=>!done.has(id))
    const output={ref:e.ref,at:end,orderRef:e.orderRef}
    return {...e,ready,missing,until:ready?end:e.instant?e.start:cut,
      ...(ready?{end,value,result,output,...(timing?{timing}:{})}:{})}
  })
}

export function circuit(rows,cycle){
  const nodes=rows.filter(r=>r.cycle===cycle || (cycle===3 && r.id==='t2'))
  const edges=nodes.flatMap(to=>to.needs.flatMap(id=>{
    const from=byId(nodes,id)
    return from?[{from,to,delivered:!!from.output&&!to.missing.includes(id)}]:[]
  }))
  return {nodes,edges}
}

const epoch=Date.UTC(2026,2,6)
export const date=t=>new Date(epoch+Math.round(t)*60000)
export const clock=t=>date(t).toISOString().slice(11,16)
export const day=t=>date(t).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
export const dateValue=t=>date(t).toISOString().slice(0,10)
export const atDate=s=>(Date.parse(s+'T00:00:00Z')-epoch)/60000+780
export const fit={centre:810,span:720}
export const view=(centre,span)=>({centre:Math.max(-1063000000,Math.min(4100000000,centre)),span:Math.max(15,Math.min(525600,span))})
export const project=(t,range)=>.5+(t-range.centre)/range.span
export function zoomAt(range,factor,x=.5){
  const {span}=view(range.centre,range.span*factor)
  return view(range.centre+(x-.5)*(range.span-span),span)
}
export function ticks(range,width){
  const step=[1,2,5,10,15,30,60,120,180,360,720,1440,2880,7200,14400,43200,86400,172800,525600]
    .find(s=>s*width/range.span>=(range.span>2000?98:73))??525600
  const ticks=[]
  for(let t=Math.ceil((range.centre-range.span/2)/step)*step;t<=range.centre+range.span/2;t+=step){
    const label=step>=1440?date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}):clock(t)
    ticks.push({t,label})
  }
  return ticks
}

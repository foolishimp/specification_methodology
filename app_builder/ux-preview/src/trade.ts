import { type Plan, type Step, type Key, type Run, baseline } from './contracts.ts'

export const money=(cents:number|null)=>cents===null?'Unknown':new Intl.NumberFormat('en-US',{currency:'USD',style:'currency'}).format(cents/100)
export const quantity=1250
export const reviewOptions:Record<Plan['review'],string>={
  available:'Independent approval', away:'Reviewer unavailable', substitute:'Authorised substitute',
  unverified:'Unverified substitute',same:'Preparer uses another login',deadlock:'Hold lock until approval',
  lost:'Lost approval response',inaccessible:'Recovery access denied',refused:'Reviewer refuses'
}
export const priceOptions:Record<Plan['price'],string>={
  history:'Match by hub, day and unit',missing:'Remove early quote',barrel:'Use price per barrel',unbound:'Disconnect price',cycle:'Depend on final payable'
}
export function pricingInput(p:Plan){
  switch(p.price){
    case 'unbound':return 'Price disconnected'
    case 'barrel':return 'Quote per barrel'
    case 'cycle':return 'Dependency cycle'
    case 'missing':if(p.fixing==='A')return 'FX-01 removed'
  }
  return p.fixing==='B'?'Current quote only':'Full history'
}
export function fixingEvidence(p:Plan,id:string,selected:string|null){
  switch(p.price){
    case 'missing':if(id==='FX-01')return 'Removed from this scenario. The run has no early observation.'
      break
    case 'barrel':return 'The scenario supplies a price per barrel. The units do not match MMBtu.'
    case 'unbound':return 'The price input is disconnected. This publication cannot reach the payable.'
    case 'cycle':return 'A dependency cycle blocks selection. The payable depends on its own amount.'
  }
  if(id===selected)return 'Selected at '+p.cutoff+' UTC'
  if(id==='FX-02'&&p.cutoff==='16:00')return 'Ineligible · After the cutoff'
  if(id==='FX-01'&&selected==='FX-02')return 'Superseded by FX-02'
  return 'No matching publication in this scenario'
}
export function evaluate(p:Plan) {
  const steps:Step[]=[]
  const step=(key:Key,title:string,value:string,detail:string,status:Step['status']='ok')=>steps.push({key,title,value,detail,status})
  step('delivery','Read confirmation','1,250 MMBtu','Buyer B · Henry Hub · G7 · Friday 6 March. Share this read across both branches.')
  const latest=p.cutoff==='16:10'
  const gap=p.price==='unbound'?'No price input. Connect a fixing to the payable.':
    p.price==='cycle'?'Cycle detected. Amount → payable → amount has no stopping rule.':
    p.price==='barrel'?'USD per barrel cannot price MMBtu. A conversion is missing.':
    !latest && (p.fixing==='B'||p.price==='missing')?'No price known by 16:00. The 16:05 correction is too late. Restore the publication history.':''
  const cents=gap?null:latest?360:340
  const amount=cents===null?null:cents*quantity
  const quotation=cents===null?'Unknown':money(cents)+' / MMBtu'
  const selected=gap?null:latest?'FX-02':'FX-01'
  const source=selected?selected+(latest?' · 16:05 UTC':' · 15:55 UTC'):''
  step('fixing','Select fixing',quotation,gap||source+' · eligible by '+p.cutoff+' UTC.',gap?'blocked':'ok')
  const due=p.monday==='unknown'?null:p.calendar==='A'?'Tue, 10 Mar':'Mon, 9 Mar'
  step('calendar','Advance one open day',due||'Unknown',!due?'Monday has no coverage. Check the calendar owner.':p.calendar==='A'?'Calendar A closes Saturday through Monday.':'Calendar B opens on Monday.',due?'ok':'blocked')
  const ready=!!due && amount!==null
  step('amount','Prepare payable',money(amount),!ready?'Cannot complete the payable without both branches.':'1,250 MMBtu × '+money(cents)+' per MMBtu. Due '+due+' 2026 for G7.',ready?'ok':'blocked')
  const workers=p.workers-Number(p.degraded)
  const time=workers?100+3*Math.ceil(1000/workers):null
  const memory=4+2*workers
  const human=p.prepare==='human'
  const reason=!time?'No available workers.':[
    time>1000?'Deadline missed by '+(time-1000)+' ms.':'',
    memory>p.memory?'Memory exceeds the limit by '+(memory-p.memory)+' MiB.':''
  ].filter(Boolean).join(' ')
  if(ready){
    if(human)step('compute','Prepare by hand','Manual procedure','The preparer reads the two branches and queues G7. The human preparation time is unmeasured.')
    else step('compute','Estimate batch',time?time.toLocaleString('en-US')+' ms · '+memory+' MiB':'Stalled',
      workers+' available · 1,000 cases. '+(reason||'Within the time and memory budget. Actual performance is unmeasured.'),reason?'blocked':'ok')
  }
  const canReview=ready&&(human||!reason)
  if(canReview) {
    const holds=p.review==='deadlock'
    step('lock','Hand over the case',holds?'Circular wait':'Lock released',holds?
      'Preparation holds G7 while waiting for review. The reviewer waits for the same lock to record a decision. Release it before waiting.':
      'Release G7 before waiting. Send the original evidence and case revision to the review queue.',holds?'blocked':'ok')
    if(!holds)switch(p.review) {
      case 'away':step('review','Review','Waiting','Unavailable until 16:40 UTC. The 16:30 deadline will be missed by at least 10 minutes. Escalate or arrange a substitute.','waiting');break
      case 'same':step('review','Review','Refused','A second login belongs to the same preparer. An independent person is required.','blocked');break
      case 'refused':step('review','Review','Refused','The reviewer requested a correction. Revise the case and seek fresh review.','blocked');break
      case 'unverified':step('review','Review','Authority unknown','No evidence authorises this substitute. Escalate to the control office.','unknown');break
      case 'lost':
      case 'inaccessible':
        step('review','Review','Response lost','Check the simulated G7 decision record before doing anything else. Do not repeat approval.','unknown')
        if(p.response==='observed'){
          if(p.review==='lost')step('review','Reconcile decision','Recovered','The record confirms one decision for this exact G7 run. No second approval.')
          else step('review','Reconcile decision','Unresolved','ACL-1 restricts reconciliation while APR-1 requires the record. Escalate to the control office.','unknown')
        }
        break
      default:step('review','Review','Approved',p.review==='substitute'?'Authorised substitute at 16:27 UTC. The 16:30 deadline holds.':'Independent reviewer · 16:25 UTC. One simulated decision. No payment.')
    }
  }
  const last=steps.at(-1)!
  return {steps,amount,cents,due,quotation,selected,source,gap,ready,workers,time,memory,reason,last}
}
export const firstDifference=(a:Step[],b:Step[])=>a.findIndex((x,i)=>JSON.stringify(x)!==JSON.stringify(b[i]))
export function sameTrace(r:Run) {return JSON.stringify(r.steps)===JSON.stringify(evaluate(r.plan).steps)}
export function noteFor(key:Key,p:Plan,cursor=0){
  const e=evaluate(p)
  if(key==='review'||key==='lock'){
    const last=e.steps.slice(0,cursor).reverse().find(item=>item.key===key)
    return last?.value??(cursor<e.steps.length?'Pending':'Not reached')
  }
  switch(key){
    case 'delivery':return '1,250 MMBtu'
    case 'fixing':return e.quotation
    case 'calendar':return e.due||'Unknown date'
    case 'amount':return money(e.amount)
    case 'compute':return p.prepare==='human'?'Manual':e.time?e.time+' ms':'Stalled'
    case 'case':return e.ready?money(e.amount):'Incomplete'
  }
}
export const initialTrace=evaluate(baseline).steps

import { blank, type Key, type Fact, type Pin, type Publication, type Details } from './contracts.ts'

const delivery='Trading', ops='Operations', combined='Compositions'
const day='6 Mar 2026 · UTC'
const read='Read only. No change to the source.'
const fact=(id:string,label:string,time:string,body:string,kind:Fact['kind']='Observed'):Fact=>({id,label,time,body,kind})
type Entry=Omit<Publication,'rev'|'usedBy'|'evidence'>
const models:Entry[]=[
  {key:'delivery',id:'WM-01',group:delivery,title:'Confirmations',owner:'Trade operations', valid:day,
    purpose:'Identify the quantity delivered to the buyer and the day it was received.',
    claim:'Buyer B received 1,250 MMBtu of gas at Henry Hub on 6 March.',
    facts:[fact('G7','Delivery confirmation','15:30 UTC','Buyer B · Henry Hub · natural gas · 1,250 MMBtu · Friday 6 March 2026. The reference identifies this delivery only.')],
    entities:'Buyer B → receives → Delivery G7\nDelivery G7 → measured in → MMBtu\nDelivery G7 → delivered at → Henry Hub',
    operation:'Read confirmation', inputs:'Confirmed delivery ID and buyer ID',condition:'G7 is confirmed for buyer B by the cutoff.',
    law:'Read the signed quantity, hub and delivery day once. Share that observation with the price and calendar branches.',
    output:'Delivery day, location and quantity in MMBtu',failure:'No match or ambiguous buyer leaves the delivery unresolved. A similar booking number does not identify this case.',
    effects:read,inputsFrom:[]},
  {key:'fixing',id:'WM-02',group:delivery,title:'Price fixings',owner:'Market data',valid:day,
    purpose:'Determine which price was known when the buyer’s obligation was calculated.',
    claim:'The latest eligible fixing at 16:00 UTC was $3.40 per MMBtu.',
    facts:[fact('FX-01','Initial fixing','15:55 UTC','USD 3.40 per MMBtu for the G7 delivery day at Henry Hub. Available before both example cutoffs.'),
      fact('FX-02','Corrected fixing','16:05 UTC','USD 3.60 per MMBtu. Supersedes FX-01 for decisions from 16:05 onward. It cannot justify an earlier decision.')],
    entities:'Delivery G7 → priced by → Henry Hub fixing\nFixing → published as → FX-01 and FX-02\nFX-02 → corrects → FX-01',
    operation:'Select eligible fixing',inputs:'Hub, delivery day, MMBtu, quote history and cutoff in UTC',
    condition:'Match hub, delivery date and unit. The publication must be known by the cutoff.',
    law:'Exclude later publications. Of the remaining matching prices, take the most recently published one.',
    output:'One price in USD per MMBtu and its publication ID',failure:'Missing history or incompatible units leave the amount unknown. The delivery date can still be used.',
    effects:read,inputsFrom:['delivery']},
  {key:'calendar',id:'WM-03',group:delivery,title:'Settlement calendar',owner:'Settlement operations',valid:'6–10 Mar 2026 · UTC',
    purpose:'Find the next business day after delivery using the agreed calendar.',
    claim:'The first open day after Friday is Tuesday 10 March.',
    facts:[fact('CAL-A','Calendar A','06 Mar · 09:00 UTC','Saturday 7, Sunday 8 and Monday 9 March are closed. Tuesday 10 is open.','Assumption')],
    entities:'Delivery G7 → occurs on → Friday 6 March\nCalendar A → classifies → Settlement day\nSettlement day → determines → Due date',
    operation:'Advance one open day',inputs:'Delivery day and calendar revision',condition:'The calendar classifies every intervening day.',
    law:'Advance one date at a time until the first open day. Stop if coverage ends.',
    output:'Settlement date in March 2026',failure:'Unknown Monday coverage blocks the due date without blocking the amount.',
    effects:read,inputsFrom:['delivery']},
  {key:'amount',id:'WM-04',group:delivery,title:'Obligations',owner:'Settlement operations',valid:day,
    purpose:'Calculate what buyer B owes and when the proposed payment falls due.',
    claim:'At the original cutoff the proposed payable is USD 4,250.00 due on Tuesday 10 March.',
    facts:[fact('OB-01','Settlement terms','09:00 UTC','Unit price × confirmed quantity, rounded once to cents. Due one business day after delivery.','Assumption'),
      fact('OB-02','Original calculation','16:00 UTC','1,250 MMBtu × USD 3.40 per MMBtu = USD 4,250.00. Calendar A supplies the date.','Derived')],
    entities:'Buyer B → owes → Obligation\nObligation → prices → Delivery G7\nObligation → falls due on → Settlement day',
    operation:'Calculate payable',inputs:'Confirmed MMBtu, USD per MMBtu, business day and common buyer',
    condition:'All branches refer to the same case, day and buyer.',law:'Multiply quantity by the eligible fixing, round to cents and join the due date for this delivery.',
    output:'Proposed payable in USD and due date',failure:'An incomplete branch blocks the final payable. Preserve any independently supported result.',
    effects:'Propose only. No booking or payment.',inputsFrom:['delivery','fixing','calendar']},
  {key:'compute',id:'WM-05',group:ops,title:'Batch capacity',owner:'Platform engineering',valid:'G7 batch exercise',
    purpose:'Test whether the calculation service can complete a batch within the time and memory limits.',
    claim:'Four workers meet the modelled one-second deadline under normal conditions.',
    facts:[fact('CPU-1','Batch assumptions','Before run','1,000 independent calculations. Budget 1,000 ms with a maximum of four workers.','Assumption')],
    entities:'Batch → contains → Calculations\nWorker → executes → Calculation\nService → allocates → Memory',
    operation:'Estimate capacity',inputs:'Available workers, memory budget in MiB and workload',condition:'Workers have equal capacity and independent jobs.',
    law:'Add 100 ms overhead to 3 ms × the largest whole worker share. Peak memory is 4 MiB plus 2 MiB per active worker.',
    output:'Estimated latency in ms and peak memory in MiB',failure:'Zero available workers stalls the batch. Estimates cannot establish actual service performance.',
    effects:'Simulate costs only.',inputsFrom:['amount']},
  {key:'review',id:'WM-06',group:ops,title:'Human review',owner:'Control office',valid:'G7 review exercise',
    purpose:'Preserve a separate human decision when either a person or software prepares the case.',
    claim:'The reviewer must be authorised and independent of the preparer.',
    facts:[fact('APR-1','Independent approval','Before handover','Resolve people across logins. A separate authorised reviewer must act by 16:30 UTC.','Assumption'),
      fact('ACL-1','Access and retention','Before handover','Restrict the queue. Retain the revision, reviewer and decision. Only an authorised operator may reconcile it.','Assumption')],
    entities:'Preparer → hands off → Case revision\nReviewer → records → Decision\nDecision → refers to → Case revision',
    operation:'Review proposed payable',inputs:'Case, reviewer, preparer, authority and response',condition:'The reviewer is available, independent and authorised.',
    law:'Compare the source, price and date. Approve, refuse or request correction against the exact case. Never infer approval from a delay.',
    output:'A simulated decision or explicit outstanding state',failure:'Unresolved identity or missing authority blocks review. Escalate an unavailable reviewer.',
    effects:'Simulated response only.',inputsFrom:['amount','lock']},
  {key:'lock',id:'WM-07',group:ops,title:'Case locking',owner:'Process engineering',valid:'G7 handover exercise',
    purpose:'Explain when a calculation and a reviewer cannot make progress.',
    claim:'Releasing the case lock before waiting lets the reviewer record a decision.',
    facts:[fact('OS-1','Exclusive lock','Before handover','There is one lock per case. Only the holder can release it. A reviewer needs the lock to record a response.','Assumption')],
    entities:'Calculator → holds → Case lock\nReviewer → requires → Case lock\nCalculator → awaits → Reviewer',
    operation:'Release and hand over',inputs:'Lock ownership, waiting tasks and permitted release actions',condition:'The current holder and dependencies are identified.',
    law:'Release before waiting. If each task waits on the other with no release path, stop at the cycle.',
    output:'Ready, waiting or circular wait with dependencies',failure:'An unavailable reviewer is a wait. It does not establish a resource cycle.',
    effects:'Simulate ownership. No real locks.',inputsFrom:['compute']},
  {key:'case',id:'WM-08',group:combined,title:'Gas settlement',owner:'Process office',valid:'G7 example · 6 Mar 2026',
    purpose:'Determine whether one proposed gas payable can proceed through independent review.',
    claim:'The price, due date and decision must refer to the same confirmed delivery and buyer.',
    facts:[fact('G7-MAP','Case mapping','Before run','The amount and date use the same confirmation G7. Review binds to the exact prepared case.','Assumption')],
    entities:'Case → identifies → Delivery G7\nCase → proposes → Payable\nDecision → reviews → Case revision',
    operation:'Prepare and review',inputs:'G7, cutoff, source revisions, preparation plan and reviewer response',
    condition:'Both branches join on G7. Resource and review controls must hold.',
    law:'Share the delivery, derive amount and date, check capacity and hand off to a separate reviewer. Stop at missing evidence or a blocked control.',
    output:'Proposed USD payable, date and review state',failure:'A gap in a required input blocks dependent work. The remaining path stays visible.',
    effects:'Local simulation only. No trade or STDO Builder request.',inputsFrom:['amount','compute','lock','review']}
]

export const allKeys = models.map(m=>m.key)
export const groups = [delivery,ops,combined]
export const versions=(key:Key):('A'|'B')[]=>key==='calendar'||key==='fixing'?['A','B']:['A']
export function publication({key,rev}:Pin):Publication {
  const m=models.find(x=>x.key===key)!
  if(!versions(key).includes(rev))throw Error('Unknown sample revision')
  const item={...m,rev,usedBy:models.filter(x=>x.inputsFrom.includes(key)).map(x=>x.key)}
  if(rev==='B' && key==='calendar')Object.assign(item,{
    claim:'Monday 9 March is open in calendar B.', entities:m.entities.replace('Calendar A','Calendar B'),
    facts:[fact('CAL-B','Calendar B','06 Mar · 10:00 UTC','Only Saturday and Sunday are closed. Monday is open.','Assumption')]})
  if(rev==='B' && key==='fixing')Object.assign(item,{
    purpose:'Quote the current fixing when no earlier publication history is retained.',
    claim:'Only the correction at 16:05 UTC is available.',
    inputs:'Hub, delivery day, MMBtu and latest quote only', law:'Use the current quotation when its publication time is eligible. No earlier history is retained.',
    facts:[{...m.facts[1],body:'USD 3.60 per MMBtu. The earlier quote is unavailable in this sample feed.'}],
    entities:'Delivery G7 → priced by → Henry Hub fixing\nFixing → currently recorded as → FX-02'})
  return {...item,evidence:item.facts.map(f=>f.id+' · '+f.time+' · '+f.body).join('\n')}
}
export const get=(key:Key)=>publication({key,rev:'A'})
export const details=(m:Publication):Details=>Object.fromEntries(Object.keys(blank()).map(k=>[k,m[k as keyof Details]])) as Details
export function dependsOn(consumer:Key, source:Key):boolean {
  return get(consumer).inputsFrom.some(k=>k===source||dependsOn(k,source))
}

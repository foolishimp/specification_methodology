import {answer,missing} from './observation.mjs'

// Synthetic publications transcribed from TRADE.md, Select and compose.
// All times are minutes UTC on D. The fixing publication set stays on A
// through both price events. A correction is not a calendar migration.
const source='specification/requirements/TRADE.md'
const day='2026-03-06'
const quote={hub:'Henry Hub',day,basis:'gas',unit:'MMBtu',currency:'USD'}
export function inputs(){
  return {
    confirmation:{...quote,id:'G7',buyer:'B',quantity:1250,revision:'A'},
    fixings:{revision:'A',history:true,events:[
      {...quote,published:955,cents:340,kind:'Publication'},
      {...quote,published:965,cents:360,kind:'Correction'}
    ]},
    obligations:{revision:'A',delivery:'G7',buyer:'B',cutoff:960},
    calendar:{revision:'A',open:{'2026-03-07':false,'2026-03-08':false,'2026-03-09':false,'2026-03-10':true}}
  }
}
const alternatives={
  original:'Original',later:'16:10 copy',latest:'Latest only',absent:'No early fixing',
  unit:'Per barrel',gap:'Calendar gap',migrate:'Calendar B'
}
const pad=n=>String(n).padStart(2,'0')
const time=n=>pad(Math.floor(n/60))+':'+pad(n%60)
const money=cents=>(cents<0?'−':'')+'USD '+Math.floor(Math.abs(cents)/100).toLocaleString('en-US')+'.'+pad(Math.abs(cents)%100)
const date=iso=>new Date(iso+'T00:00:00Z').toLocaleDateString('en-GB',{
  weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'
}).replace(',','')

function nextOpen(start,calendar){
  const cursor=new Date(start+'T00:00:00Z')
  const steps=[]
  for(let i=0;i<=Object.keys(calendar.open).length;i++){
    cursor.setUTCDate(cursor.getUTCDate()+1)
    const iso=cursor.toISOString().slice(0,10)
    const state=calendar.open[iso]
    if(typeof state!=='boolean')return {steps,gap:'Coverage missing for '+iso}
    steps.push(iso+(state?' open':' closed'))
    if(state)return {steps,due:iso}
  }
  return {steps,gap:'Calendar exhausted'}
}

export function calculate(input,{asOf,scenario}){
  const {confirmation:c,fixings:f,obligations:o,calendar}=input
  const cutoff=scenario==='later'?970:o.cutoff
  const selectedCalendar={revision:calendar.revision,open:{...calendar.open}}
  if(scenario==='gap')delete selectedCalendar.open['2026-03-09']
  if(scenario==='migrate'){
    selectedCalendar.revision='B'
    selectedCalendar.open['2026-03-09']=true
  }
  const schedule=nextOpen(c.day,selectedCalendar)
  const stored=f.events
    .filter(e=>scenario!=='absent'||e.published!==955)
    .map(e=>scenario==='unit'?{...e,unit:'barrel'}:e)
    .sort((a,b)=>a.published-b.published)
  const history=f.history&&scenario!=='latest'
  // Seeking backwards cannot recover a publication discarded by the source.
  const publications=(history?stored:stored.slice(-1)).filter(e=>e.published<=asOf)
  const eligible=publications.filter(e=>e.published<=cutoff&&
    ['hub','day','basis','unit','currency'].every(k=>c[k]===e[k]))
  const price=eligible.at(-1)
  const priceGap=!history?'Publication history missing':
    !price&&!publications.length&&asOf<cutoff?'No publication visible yet':
    !price&&scenario==='unit'?'Incompatible unit':
    !price?'No matching publication by cutoff':
    eligible.at(-2)?.published===price.published?'Ambiguous publication time':
    !Number.isSafeInteger(price.cents)?'Price unavailable':null
  const amountGap=priceGap??(!Number.isSafeInteger(c.quantity*price.cents)?'Quantity unavailable':null)
  const amount=amountGap?null:c.quantity*price.cents
  const blocked=amountGap??schedule.gap??(asOf<cutoff?'Cutoff pending':null)
  return {asOf,cutoff,publications,price:priceGap?null:price,priceGap,amountGap,amount,
    calendar:selectedCalendar.revision,...schedule,blocked}
}

const joined=new Set(['g7','g7-terms','payable','terms5'])
function read(d,v,n){
  const input=d.inputs[settlement.key], c=input.confirmation
  const r=calculate(input,v), trial=v.scenario!=='original'
  const branch=alternatives[v.scenario]
  const pending=v.asOf<r.cutoff
  const label=trial?'Hypothetical · '+branch:'Derived · synthetic G7'
  const basis={kind:trial?'simulated':'derived',label,origin:trial?'simulation':'synthetic-publications',
    scenario:v.scenario,asOf:v.asOf,cutoff:r.cutoff}
  const result=(value,gap)=>gap?missing(value,source,basis,gap):answer(value,basis,source)
  const amount=result(r.amount===null?'Amount blocked':money(r.amount)+(pending?' provisional':''),r.amountGap)
  const due=result(r.due?date(r.due):'Date blocked',r.gap)
  const price=result(r.price?money(r.price.cents)+' / '+c.unit+' · '+time(r.price.published)+(pending?' provisional':''):'Price unknown',r.priceGap)
  const quantity=answer(c.quantity.toLocaleString('en-US')+' '+c.unit,{kind:'assumed',label:'Supplied · synthetic G7'},source)
  const payable=result(r.blocked?'Payable blocked':money(r.amount)+' · due '+date(r.due),r.blocked)
  const primary=joined.has(n.id)?payable:({terms1:quantity,terms2:price,terms3:amount,terms4:due})[n.id]
  const answers={Evidence:primary}
  if(joined.has(n.id)||n.id==='terms3')answers.Cost=amount
  if(joined.has(n.id))answers.Risk=result(r.blocked?'Review blocked':trial?'Fresh review required':'Review required',r.blocked)
  const summary=(trial?'G7 · ':'')+label+' · as of '+time(v.asOf)+' · cutoff '+time(r.cutoff)+' UTC'
  const pins='Confirmation A · Fixings A · Obligations A · Calendar '+r.calendar
  const rows=[['Case','G7 · buyer B · '+branch],['As of',time(v.asOf)+' UTC'],['Cutoff',time(r.cutoff)+' UTC · inclusive'],
    ['Revisions',pins],['Case source',source]]
  const related=[],notes=['Viewed '+time(v.asOf)+' UTC · decision cutoff '+time(r.cutoff)+' UTC inclusive.']
  if(joined.has(n.id))related.push(['Amount',amount],['Due date',due])
  if(joined.has(n.id)||n.id==='terms3')related.push(['Eligible fixing',price])
  if(joined.has(n.id)||n.id==='terms2'||n.id==='terms3'){
    notes.push((trial?'Copy inputs':'Supplied synthetic publications')+' through '+time(v.asOf)+' UTC')
    for(const e of r.publications){
      const status=e.published>r.cutoff?'after cutoff · excluded':r.price===e?(pending?'provisional':'selected'):r.priceGap?'unusable':'not selected'
      notes.push(e.kind+' · '+time(e.published)+' · '+money(e.cents)+' / '+e.unit+' · '+status)
    }
    if(!r.publications.length)notes.push('No visible publications.')
    if(r.amount!==null)notes.push(label+' · '+quantity.value+' × '+money(r.price.cents)+' / '+c.unit+' = '+amount.value)
  }
  if(joined.has(n.id)||n.id==='terms4')notes.push('Calendar '+r.calendar+' · '+r.steps.join(' → '))
  notes.push('G7 · Buyer B · Henry Hub gas · '+c.day+' · '+pins)
  if(joined.has(n.id)&&v.scenario==='later'&&r.amount!==null&&v.asOf>=r.cutoff){
    const baseline=calculate(input,{...v,scenario:'original'})
    if(baseline.amount!==null)notes.push('Original at 16:00 · '+money(baseline.amount)+' · change '+money(r.amount-baseline.amount))
  }
  if(trial)notes.push('Copy only. Original cutoff 16:00 UTC and calendar A remain pinned. Fresh review required.')
  return {answers,context:{...basis,source,summary,rows},panel:{id:'settlement',title:'G7 · 6 Mar 2026 · UTC',
    primary,related,notes,foot:'Synthetic case · no approval or payment action.'}}
}

export const settlement={
  key:'settlement@1',revision:'A',
  subjects:[...joined,'terms1','terms2','terms3','terms4'],
  controls:[
    {key:'asOf',label:'As of UTC',initial:970,options:[954,955,960,964,965,970].map(t=>[t,time(t)])},
    {key:'scenario',label:'Settlement case',initial:'original',branch:true,options:Object.entries(alternatives)}
  ],
  inputs,
  available(d){
    const data=d.inputs?.[this.key]
    const {confirmation:c,obligations:o,fixings:f,calendar}=data??{}
    return c?.id==='G7'&&c.buyer==='B'&&Object.keys(quote).every(k=>c[k]===quote[k])&&
      Number.isSafeInteger(c.quantity)&&c.quantity>0&&
      o?.delivery===c.id&&o.buyer===c.buyer&&o.cutoff===960&&
      [c,o,f,calendar].every(x=>x?.revision==='A')&&Array.isArray(f.events)&&
      f.events.every(e=>Number.isInteger(e?.published)&&e.published>=0&&e.published<1440&&Number.isSafeInteger(e.cents)&&e.cents>=0)&&!!calendar.open
  },
  read
}

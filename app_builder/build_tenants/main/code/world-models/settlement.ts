import {block,ok,validDay,type Field,type Model,type Operation,type WorldNode} from '../world-core.ts'

// Preserve the exact diagnostic on earlier incompatible connections during replay.
const mismatch:Operation['mismatch']=(port,source,output)=>{
  if(output.startsWith('settlement@1/')||output==='measure@1/record')
    return port.label+' needs '+port.kind.split('/')[1]+'. '+source.name+' supplies '+output.split('/')[1]+'.'
}
const unit:Field={key:'unit',type:'text',label:'Unit',maxLength:40,placeholder:'MMBtu'}
const day=(key:string,label:string):Field=>({key,label,type:'date',maxLength:40})
const datePin='settlement@1/date'
const closed=(n:WorldNode)=>n.params.closed?n.params.closed.split(',').map(s=>s.trim()):[]
function dollars(cents:bigint){
  return '$'+(cents/100n).toLocaleString('en-US')+'.'+(cents%100n).toString().padStart(2,'0')
}
function cents(value:string){
  const [whole,part='']=value.split('.')
  return BigInt(whole+part.padEnd(2,'0'))
}
function amount(price:boolean):Operation{
  const check=(n:WorldNode)=>{
    const value=n.params.cents
    if((!value&&n.basis!=='unknown')||value&&(!/^\d+(\.\d{1,2})?$/.test(value)||cents(value)>Number.MAX_SAFE_INTEGER))
      return 'Enter a nonnegative USD amount in whole cents.'
  }
  return {label:price?'Unit price':'Money',icon:'measure',unit:price?'USD / unit':'USD',
    meaning:price?'Agreed USD per delivered unit.':'An explicit USD amount.',constraints:'Use whole cents, zero or above.',
    fields:[{key:'cents',label:price?'Price per unit (USD)':'Amount (USD)',type:'decimal',maxLength:32},...(price?[unit]:[])],
    ...(price?{unitOf:(n:WorldNode)=>'USD / '+n.params.unit.trim()}:{}),
    validate:check,caption:n=>'$'+n.params.cents+(price?' / '+n.params.unit:''),
    run:n=>{
      if(price&&!n.params.unit.trim())return block('Enter the price unit.')
      if(!n.params.cents)return block('Enter a nonnegative USD amount in whole cents.')
      const raw=cents(n.params.cents)
      return price?ok(dollars(raw)+' / '+n.params.unit,'Unit price in USD.',raw):ok(dollars(raw),'Amount in USD.',raw)
    }}
}
const quantityError='Use a nonnegative quantity with up to six decimal places.'
function invalidQuantity(n:WorldNode){
  const {quantity}=n.params
  if(!quantity&&n.basis==='unknown')return
  if(!/^\d+(\.\d{1,6})?$/.test(quantity)||Number(quantity)>Number.MAX_SAFE_INTEGER)return quantityError
}
const daysError='Choose 1 to 366 open days.'
function invalidDays(n:WorldNode){
  const {days}=n.params
  if(!days&&n.basis==='unknown')return
  if(!/^\d+$/.test(days)||Number(days)<1||Number(days)>366)return daysError
}
const invalidClosed=(n:WorldNode)=>closed(n).length>366||closed(n).some(d=>!validDay(d))?'Enter each closed date as YYYY-MM-DD.':undefined

export const settlement:Model={id:'settlement',revision:'1',category:'Commodity settlement',owner:'Settlement desk',operations:{
  quantity:{label:'Quantity',icon:'measure',meaning:'Quantity of delivered goods.',constraints:quantityError,unit:'delivery unit',
    unitOf:n=>n.params.unit.trim(),fields:[{key:'quantity',type:'decimal',label:'Quantity',maxLength:32},unit],
    validate:invalidQuantity,caption:n=>n.params.quantity+' '+n.params.unit,
    run:({params:p})=>!p.unit.trim()?block('Enter the quantity unit.'):!p.quantity?block(quantityError):
      ok(Number(p.quantity).toLocaleString('en-US',{maximumFractionDigits:6})+' '+p.unit,'Quantity.',p.quantity)},
  price:amount(true),
  money:amount(false),
  date:{label:'Date',icon:'clock',meaning:'Effective date.',unit:'UTC date',constraints:'Supply a valid date.',
    fields:[day('date','Date')],caption:n=>n.params.date,
    run:n=>validDay(n.params.date)?ok(n.params.date,'Effective date.'):block('Enter a valid date.')},
  calendar:{label:'Calendar',icon:'grid',meaning:'Business days within explicit coverage.',unit:'UTC days',
    constraints:'List up to 366 closed dates, separated by commas.',
    fields:[day('from','First date'),day('through','Last date'),
      {key:'weekends',type:'select',initial:'yes',label:'Weekends',options:[{value:'yes',label:'Closed'},{value:'no',label:'Open'}]},
      {key:'closed',type:'textarea',label:'Closed dates, separated by commas',placeholder:'2026-03-09',maxLength:15006}],
    validate:invalidClosed,caption:({params:p})=>p.from+' – '+p.through,
    run:n=>{
      const {from,through,weekends}=n.params
      if(!validDay(from)||!validDay(through)||from>through)return block('Set the first and last dates of calendar coverage.')
      const count=new Set(closed(n)).size
      return ok(from+' – '+through,(weekends==='yes'?'Weekends closed.':'Weekends open.')+' '+count+' listed closure'+(count===1?'.':'s.'))
    }},
  decision:{label:'Decision',icon:'person',phase:2,meaning:'A supplied or simulated response.',unit:'response',
    constraints:'A pending response holds the review.',fields:[{key:'decision',type:'select',label:'Response',initial:'pending',
      options:[{value:'pending',label:'Pending'},{value:'approved',label:'Approve'},{value:'refused',label:'Refuse'}]}],
    caption:n=>n.params.decision,
    run:n=>{
      if(n.params.decision==='pending')return {status:'waiting',value:'Pending',detail:'Waiting for a human response.'}
      const assumed=n.basis==='assumed'
      const response=n.params.decision==='approved'?(assumed?'Would approve':'Approved'):(assumed?'Would refuse':'Refused')
      return ok(response,assumed?'Conditional response for simulation only.':'Supplied response for simulation only.',n.params.decision)
    }},
  multiply:{mismatch,label:'Multiply',icon:'operation',meaning:'Quantity × unit price, rounded once to USD cents.',unit:'USD',
    constraints:'The quantity and price must use the same unit.',output:'settlement@1/money',
    ports:[{label:'Quantity',kind:'settlement@1/quantity'},{label:'Price',kind:'settlement@1/price'}],
    run:(_n,[q,p])=>{
      const unit=p.node.params.unit
      if(q.unit!==unit.trim())return block('Unit mismatch between '+q.node.params.unit+' and '+unit+'. Supply a price for the same unit.')
      const [whole,fraction='']=String(q.raw).split('.')
      const scale=10n**BigInt(fraction.length),cents=BigInt(p.raw)
      const value=(BigInt(whole+fraction)*cents+scale/2n)/scale
      return ok(dollars(value),q.raw+' '+q.node.params.unit+' × '+dollars(cents)+' per '+unit+'. Rounded once to USD cents.',value)
    }},
  offset:{mismatch,label:'Business day offset',icon:'operation',meaning:'Count open dates after the starting day.',unit:'UTC date',
    constraints:daysError,output:datePin,ports:[{label:'Start date',kind:datePin},{label:'Calendar',kind:'settlement@1/calendar'}],
    fields:[{key:'days',type:'decimal',label:'Open days',initial:'1',maxLength:32}],validate:invalidDays,
    caption:n=>'+'+n.params.days+' open days',
    run:(n,[date,calendar])=>{
      const days=Number(n.params.days),p=calendar.node.params
      if(!days)return block(daysError)
      const excluded=new Set(closed(calendar.node)),cursor=new Date(String(date.raw))
      for(let visited=0,open=0;visited<1100;visited++){
        cursor.setUTCDate(cursor.getUTCDate()+1)
        const next=cursor.toISOString().slice(0,10)
        if(next<p.from||next>p.through)return block('No calendar coverage for '+next+'. Extend the calendar.')
        const weekend=cursor.getUTCDay()===0||cursor.getUTCDay()===6
        if((weekend&&p.weekends==='yes')||excluded.has(next))continue
        if(++open===days)return ok(next,days+' open '+(days===1?'day':'days')+' after '+date.raw+' using '+calendar.node.name+'.')
      }
      return block('Open-day search reached the simulation bound.')
    }},
  gate:{mismatch,label:'Review',icon:'shield',meaning:'Check complete terms against a dated response.',unit:'review status',
    constraints:'Approval must follow the amount and date. Simulation only.',
    ports:[{label:'Amount',kind:'settlement@1/money'},{label:'Due date',kind:datePin},{label:'Decision',kind:'settlement@1/decision'}],
    run:(_n,[amount,due,decision])=>{
      if(decision.raw!=='approved')return block('The supplied reviewer declined. No payment.','Refused')
      const response=decision.node.at
      if(!response||[amount,due].some(v=>!v.step.at||v.step.at>response))
        return block('Supply a dated approval after the amount and date are known.')
      const conditional=decision.node.basis==='assumed'?'Simulated approval under an assumed response':'Simulated approval using the supplied response'
      return ok('Approved · simulated',conditional+' for '+amount.step.value+' due '+due.step.value+'. No payment.')
    }}
}}

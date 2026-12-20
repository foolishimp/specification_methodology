import { z } from 'zod'

// Storage validates shape and stable identities. A draft can still have unresolved bindings.
export const Kind=z.enum(['record','quantity','price','money','date','calendar','decision','multiply','offset','gate'])
export type Kind=z.infer<typeof Kind>
export const Basis=z.enum(['observed','assumed','unknown'])
export type Basis=z.infer<typeof Basis>
const label=z.string().max(120)
const id=label.refine(s=>s.length>0&&s.trim()===s)
const description=z.string().max(1200)
const day=z.string().max(40)
const references=z.array(label).max(3)
export const WorldNode=z.strictObject({
  id,kind:Kind,name:label,claim:description,source:description,basis:Basis,at:day,inputs:references,
  x:z.number(),y:z.number(),text:description,quantity:z.number(),unit:z.string().max(40),cents:z.number(),
  date:day,from:day,through:day,closed:z.array(day).max(366),weekends:z.boolean(),days:z.number(),
  decision:z.enum(['pending','approved','refused'])
})
export type WorldNode=z.infer<typeof WorldNode>
export const World=z.strictObject({
  id,name:label,purpose:description,nodes:z.array(WorldNode).max(64),
  links:z.array(z.strictObject({from:id,to:id,verb:label})).max(128),
  outputs:z.array(id).max(64)
}).refine(w=>new Set(w.nodes.map(n=>n.id)).size===w.nodes.length,'Use a unique ID for each item.')
export type World=z.infer<typeof World>
export const WorldStep=z.strictObject({
  id,name:label,kind:Kind,inputs:references,at:day,
  status:z.enum(['ok','blocked','waiting','unknown']),value:z.string().max(2400),detail:z.string().max(4096)
})
export type WorldStep=z.infer<typeof WorldStep>
export const WorldTrace=z.strictObject({
  steps:z.array(WorldStep).max(64),issues:z.array(z.string().max(4500)).max(132),ok:z.boolean()
})
export type WorldTrace=z.infer<typeof WorldTrace>

export function ports(kind:Kind):{label:string;kind:Kind}[]{
  switch(kind){
    case 'multiply':return [{label:'Quantity',kind:'quantity'},{label:'Price',kind:'price'}]
    case 'offset':return [{label:'Start date',kind:'date'},{label:'Calendar',kind:'calendar'}]
    case 'gate':return [{label:'Amount',kind:'money'},{label:'Due date',kind:'date'},{label:'Decision',kind:'decision'}]
    default:return []
  }
}
export function outputKind(kind:Kind):Kind{
  return kind==='multiply'?'money':kind==='offset'?'date':kind
}
export function makeNode(kind:Kind,id:string,name=''):WorldNode{
  const inputs=ports(kind).map(()=>'')
  return {id,kind,name,claim:'',source:'',basis:inputs.length?'assumed':'unknown',at:'',inputs,x:500,y:300,
    text:'',quantity:1,unit:'',cents:0,date:'',from:'',through:'',closed:[],weekends:true,days:1,decision:'pending'}
}
export function emptyWorld(id='world'):World{
  return {id,name:'Untitled world',purpose:'',nodes:[],links:[],outputs:[]}
}

// A second set of source records exercises exactly the same graph with distinct identities.
function deliveryExample(id:string,alternate:boolean):World{
  const key=(role:string)=>alternate?'lot-'+role:role
  const day=alternate?'2026-04-02':'2026-03-06'
  const issue=alternate?'2026-04-01':'2026-03-01'
  const ref=alternate?'H12':'G7'
  const row=(role:string,kind:Kind,name:string,x:number,y:number,claim:string,source:string,
    data:Partial<WorldNode>):WorldNode=>({
    ...makeNode(kind,key(role),name),x,y,claim,source,basis:'assumed',...data
  })
  const confirmation='Delivery confirmation · '+ref
  return {
    id,name:'Gas delivery '+ref,purpose:'Calculate what the buyer owes and when, then test an independent review.',
    nodes:[
      row('quantity','quantity','Delivered gas',130,74,'Gas received by the buyer.',confirmation,
        {quantity:alternate?800:1250,unit:'MMBtu',basis:'observed',at:day}),
      row('price','price','Contract price',130,222,'Agreed USD price per delivered unit.','Pricing notice · '+ref,
        {cents:alternate?300:340,unit:'MMBtu',basis:'observed',at:day}),
      row('delivery','date','Delivery date',130,376,'The day the buyer received the gas.',confirmation,
        {date:day,basis:'observed',at:day}),
      row('calendar','calendar','Settlement calendar',130,524,'Weekends and listed dates are closed.','Settlement desk · '+issue,
        {from:issue,through:alternate?'2026-04-30':'2026-03-31',closed:alternate?['2026-04-03','2026-04-06']:['2026-03-09'],at:issue}),
      row('amount','multiply','Amount',470,140,'Price the quantity once and round to cents.','Contract · '+ref,
        {inputs:[key('quantity'),key('price')]}),
      row('decision','decision','Reviewer response',470,300,'An independent reviewer accepts complete terms for this example only.',
        'Simulated control desk · '+ref,{decision:'approved',at:day}),
      row('due','offset','Due date',470,460,'Payment falls due one open day after delivery.','Settlement terms · '+ref,
        {inputs:[key('delivery'),key('calendar')]}),
      row('review','gate','Payment review',820,300,'Require amount, date and independent approval.','Review policy · '+ref,
        {inputs:[key('amount'),key('due'),key('decision')]})
    ],
    links:[{from:key('delivery'),to:key('quantity'),verb:'confirms'}],outputs:[key('review')]
  }
}
export const sampleWorld=(id='delivery')=>deliveryExample(id,false)
export const alternateWorld=(id='shipment')=>deliveryExample(id,true)

type Result=Pick<WorldStep,'value'|'detail'|'status'>
const ok=(value:string,detail:string):Result=>({value,detail,status:'ok'})
const block=(detail:string,value='Blocked'):Result=>({value,detail,status:'blocked'})
const validDay=(d:string)=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d
function dollars(cents:bigint){
  return '$'+(cents/100n).toLocaleString('en-US')+'.'+(cents%100n).toString().padStart(2,'0')
}
function observe(n:WorldNode):Result{
  switch(n.kind){
    case 'record':return n.text.trim()?ok(n.text,'Text record.'):block('Enter the record text.')
    case 'quantity':
      if(!n.unit.trim())return block('Enter the quantity unit.')
      if(!/^\d+(\.\d{1,6})?$/.test(String(n.quantity))||n.quantity>Number.MAX_SAFE_INTEGER)
        return block('Use a nonnegative quantity with up to six decimal places.')
      return ok(n.quantity.toLocaleString('en-US',{maximumFractionDigits:6})+' '+n.unit,'Quantity.')
    case 'money':case 'price':{
      if(n.kind==='price'&&!n.unit.trim())return block('Enter the price unit.')
      if(n.cents<0||!Number.isSafeInteger(n.cents))return block('Enter a nonnegative USD amount in whole cents.')
      const usd=dollars(BigInt(n.cents))
      return n.kind==='price'?ok(usd+' / '+n.unit,'Unit price in USD.'):ok(usd,'Amount in USD.')
    }
    case 'date':return validDay(n.date)?ok(n.date,'Effective date.'):block('Enter a valid date.')
    case 'calendar':{
      if(!validDay(n.from)||!validDay(n.through)||n.from>n.through)return block('Set the first and last dates of calendar coverage.')
      if(n.closed.some(d=>!validDay(d)))return block('Enter each closed date as YYYY-MM-DD.')
      const count=new Set(n.closed).size
      return ok(n.from+' – '+n.through,(n.weekends?'Weekends closed.':'Weekends open.')+' '+count+' listed closure'+(count===1?'.':'s.'))
    }
    case 'decision':
      if(n.decision==='pending')return {status:'waiting',value:'Pending',detail:'Waiting for a human response.'}
      const assumed=n.basis==='assumed'
      const response=n.decision==='approved'?(assumed?'Would approve':'Approved'):(assumed?'Would refuse':'Refused')
      return ok(response,assumed?'Conditional response for simulation only.':'Supplied response for simulation only.')
    default:return block('This operation needs inputs.')
  }
}

function multiply(q:WorldNode,p:WorldNode):Result{
  if(q.unit.trim()!==p.unit.trim())return block('Unit mismatch between '+q.unit+' and '+p.unit+'. Supply a price for the same unit.')
  // Use the decimal entered, with one half-up rounding at the final cent.
  const [whole,fraction='']=String(q.quantity).split('.')
  const scale=10n**BigInt(fraction.length)
  const amount=(BigInt(whole+fraction)*BigInt(p.cents)+scale/2n)/scale
  return ok(dollars(amount),q.quantity+' '+q.unit+' × '+dollars(BigInt(p.cents))+' per '+p.unit+'. Rounded once to USD cents.')
}

function offset(date:string,calendar:WorldNode,days:number):Result{
  if(!Number.isInteger(days)||days<1||days>366)return block('Choose 1 to 366 open days.')
  const closed=new Set(calendar.closed)
  const cursor=new Date(date)
  // At most 366 open days and 366 listed closures, with two weekly weekend days.
  for(let visited=0,open=0;visited<1100;visited++){
    cursor.setUTCDate(cursor.getUTCDate()+1)
    const next=cursor.toISOString().slice(0,10)
    if(next<calendar.from||next>calendar.through)return block('No calendar coverage for '+next+'. Extend the calendar.')
    const weekend=cursor.getUTCDay()===0||cursor.getUTCDay()===6
    if((weekend&&calendar.weekends)||closed.has(next))continue
    if(++open===days)return ok(next,days+' open '+(days===1?'day':'days')+' after '+date+' using '+calendar.name+'.')
  }
  return block('Open-day search reached the simulation bound.')
}

function resolve(n:WorldNode,nodes:Map<string,WorldNode>,results:Map<string,WorldStep>):Result{
  if(!n.name.trim())return block('Name this item.')
  if(n.at&&!validDay(n.at))return block('Supply a valid evidence date or leave it undated.')
  if(n.basis==='unknown')return {status:'unknown',value:'Unknown',detail:'The evidence is unknown. Supply an observation or an assumption.'}
  if(!n.claim.trim()||!n.source.trim())return block('State the claim and its source.')
  const expected=ports(n.kind)
  if(n.inputs.length>expected.length)return block('Remove extra input bindings.')
  if(!expected.length)return observe(n)
  const args:WorldNode[]=[],values:WorldStep[]=[]
  for(const [index,port] of expected.entries()){
    const key=n.inputs[index],arg=nodes.get(key),step=results.get(key)
    if(!arg||!step)return block('Connect '+port.label+(key?' · missing item '+key:'')+'.')
    if(outputKind(arg.kind)!==port.kind)return block(port.label+' needs '+port.kind+'. '+arg.name+' supplies '+outputKind(arg.kind)+'.')
    if(step.status==='waiting')return {status:'waiting',value:'Waiting',detail:'Waiting for '+arg.name+'.'}
    if(step.status!=='ok')return block(n.name+' requires '+(arg.name||arg.id)+' ('+step.status+'). Check that input.')
    args.push(arg)
    values.push(step)
  }
  const tooLate=n.at&&values.find(v=>v.at>n.at)
  if(tooLate)return block(tooLate.name+' becomes available on '+tooLate.at+', after this rule’s date.')
  switch(n.kind){
    case 'multiply':return multiply(args[0],args[1])
    case 'offset':return offset(values[0].value,args[1],n.days)
    case 'gate':{
      if(args[2].decision!=='approved')return block('The supplied reviewer declined. No payment.','Refused')
      const response=args[2].at
      if(!response||values.slice(0,2).some(v=>!v.at||v.at>response))
        return block('Supply a dated approval after the amount and date are known.')
      const conditional=args[2].basis==='assumed'?'Simulated approval under an assumed response':'Simulated approval using the supplied response'
      return ok('Approved · simulated',conditional+' for '+values[0].value+' due '+values[1].value+'. No payment.')
    }
    default:return block('No operation.')
  }
}

// Plan only the dependency closure of the requested outputs. Shared IDs run once.
// On the same date, show available facts and calculations before human responses.
// Stable IDs break ties independently of display order.
export function evaluateWorld(world:World,outputs?:string[]):WorldTrace{
  const parsed=World.safeParse(world)
  if(!parsed.success)return {ok:false,steps:[],issues:['Invalid world. Check unique identities, field types and size limits.']}
  const w=parsed.data,selected=outputs??w.outputs
  const issues:string[]=[]
  if(!w.name.trim())issues.push('Name the world.')
  if(!w.purpose.trim())issues.push('Describe the purpose.')
  if(!selected.length)issues.push('Select at least one result.')
  if(!z.array(id).max(64).safeParse(selected).success)return {ok:false,steps:[],issues:['Choose up to 64 result IDs.']}
  const nodes=new Map(w.nodes.map(n=>[n.id,n]))
  const pending=new Map<string,WorldNode>()
  const results=new Map<string,WorldStep>()
  function include(key:string){
    const n=nodes.get(key)
    if(!n||pending.has(key))return
    pending.set(key,n)
    n.inputs.forEach(include)
  }
  for(const key of new Set(selected)){
    if(!nodes.has(key))issues.push('Missing result '+key+'. Choose an available item.')
    else include(key)
  }
  function save(n:WorldNode,result:Result,at:string){
    const {id,name,kind,inputs}=n
    const evidence=n.basis==='unknown'?'':(' '+(n.basis==='assumed'?'Assumed':'Observed')+' · '+n.claim+' · '+n.source)
    results.set(id,{id,name,kind,inputs,at,...result,detail:result.detail+evidence})
    if(result.status!=='ok')issues.push((name.trim()||id)+' · '+result.detail)
    pending.delete(id)
  }
  while(pending.size){
    const ready=[...pending.values()].filter(n=>!n.inputs.some(k=>pending.has(k)))
    if(!ready.length){
      // With no ready work, following unresolved inputs must revisit an item.
      const path:string[]=[]
      let key=[...pending.keys()].sort()[0]
      while(!path.includes(key)){
        path.push(key)
        key=pending.get(key)!.inputs.find(k=>pending.has(k))!
      }
      const cycle=path.slice(path.indexOf(key))
      for(const key of cycle){
        const n=pending.get(key)!
        save(n,block('Dependency cycle. Check inputs to '+n.name+'.'),'')
      }
      continue
    }
    const work=ready.map(n=>{
      const known=n.inputs.map(k=>results.get(k)?.at||'')
      // A dated peer or a date on the rule cannot establish when an undated input was known.
      const undated=known.some(day=>!day)||known.length!==ports(n.kind).length
      const at=undated?'':[validDay(n.at)?n.at:'',...known].sort().at(-1)!
      const phase=n.kind==='decision'?2:n.inputs.length?1:0
      return {n,at,order:(at||'~')+' '+phase+n.id}
    }).sort((a,b)=>a.order<b.order?-1:1)
    const {n,at}=work[0]
    save(n,resolve(n,nodes,results),at)
  }
  return {steps:[...results.values()],issues,ok:!issues.length}
}

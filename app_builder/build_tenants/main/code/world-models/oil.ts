// T-010 · Reusable contracts. The selected simulation supplies the quantities and terms.
import {block,ok,type Model,type Operation,type Port,type WorldNode} from '../world-core.ts'
import {numeric} from './measures.ts'

const maxCents=BigInt(Number.MAX_SAFE_INTEGER)
function dollars(cents:bigint){
  const amount=cents<0n?-cents:cents
  return (cents<0n?'-$':'$')+(amount/100n).toLocaleString('en-US')+'.'+String(amount%100n).padStart(2,'0')
}
function cents(value:string){
  const [whole,part='']=value.split('.')
  return BigInt(whole+part.padEnd(2,'0'))
}
function priceIssue(n:WorldNode){
  const value=n.params.value
  if(!value&&n.basis==='unknown')return
  if(!/^\d+(\.\d{1,2})?$/.test(value)||cents(value)>maxCents)return 'Enter a nonnegative USD rate in whole cents within range.'
}
const index=numeric('Index X','One reference price shared by the sale and hedge.','USD/bbl')
const market:Operation={...index,constraints:'Nonnegative USD per barrel, to the cent.',
  validate:n=>index.validate!(n)??priceIssue(n),
  run:n=>ok(dollars(cents(n.params.value))+' / bbl',index.meaning,cents(n.params.value))}
const barrels=(name:string,meaning:string)=>numeric(name,meaning,'bbl','count')
const firm={label:'Firm volume',kind:'oil@1/firm'},covered={label:'Covered',kind:'oil@1/hedged'}
const shipped={label:'Shipped',kind:'oil@1/shipped'},price={label:'Index X',kind:'oil@1/index'}
const cash=(label:string)=>({label,kind:'settlement@1/money'})

function amount(label:string,meaning:string,ports:Port[],
  calculate:(values:bigint[],rate:bigint)=>bigint|string,term?:string):Operation{
  return {label,meaning,ports,icon:'operation',unit:'USD',
    constraints:'Whole USD cents in the supported integer range.'+(term?' Use a nonnegative rate.':''),
    ...(term?{fields:[{key:'value',type:'decimal' as const,label:term,maxLength:32}],validate:priceIssue}:{}),
    run:(n,inputs)=>{
      const args:bigint[]=[]
      for(const {raw,unit} of inputs){
        // The metering peer returns up to six decimal places. Keep those
        // micro-kWh intact until applying the tariff and rounding once.
        if(unit==='kWh'){
          if(typeof raw!=='number'||raw<0||raw>1e9)return block('Use 0 to 1,000,000,000 kWh of consumption.')
          args.push(BigInt(raw.toFixed(6).replace('.','')))
        }else args.push(BigInt(raw))
      }
      const rate=term?cents(n.params.value):0n
      const result=calculate(args,rate)
      if(typeof result==='string')return block(result)
      if(result>maxCents||result< -maxCents)return block('USD result outside the supported range.')
      const detail=meaning+' '+inputs.map(({step})=>step.value).join(' · ')+(term?' · '+term+' '+dollars(rate):'')
      return ok(dollars(result),detail,result)
    }}
}

export const oil:Model={id:'oil',revision:'1',category:'Oil P&L',owner:'Trading model author',operations:{
  index:market,
  firm:barrels('Firm volume','Contract volume for the exposure and hedge limit.'),
  shipped:barrels('Shipped volume','Barrels shipped, excluding retained inventory.'),
  accepted:barrels('Accepted volume','Barrels the customer accepted against the sale.'),
  hedged:barrels('Hedge volume','Barrels covered by the cash hedge.'),
  open:{label:'Open exposure',icon:'measure',unit:'bbl',ports:[firm,covered],
    meaning:'Firm volume less hedge volume.',constraints:'A negative value means excess cover.',
    run:(_n,[f,h])=>{
      const open=BigInt(f.raw)-BigInt(h.raw)
      return ok(open+' bbl','Firm barrels less hedge cover. Shipped and accepted quantities are separate.',open)
    }},
  limit:{label:'Hedge limit',icon:'shield',unit:'review status',ports:[firm,covered],
    meaning:'Compare hedge cover with the chosen share of firm barrels.',
    constraints:'Whole percent, zero through 100. Round down to whole barrels. No order or approval.',
    fields:[{key:'value',type:'decimal',label:'Maximum cover (%)',maxLength:3}],
    validate:n=>n.basis==='unknown'&&!n.params.value||/^\d+$/.test(n.params.value)&&Number(n.params.value)<=100?
      undefined:'Supply a whole percentage from 0 to 100.',
    run:({params},[f,h])=>{
      const limit=BigInt(f.raw)*BigInt(params.value)/100n,excess=BigInt(h.raw)-limit
      return ok(excess>0n?'Review · '+excess+' bbl over':'Within limit',
        params.value+'% of '+f.step.value+' permits up to '+limit+' bbl. Cover is '+h.step.value+'. No trade action.')
    }},
  physical:amount('Gross sale','Accepted barrels × (X + premium).',[
    {label:'Accepted',kind:'oil@1/accepted'},price,shipped],
    ([accepted,x,loaded],premium)=>accepted>loaded?'Accepted volume exceeds shipped volume.':accepted*(x+premium),
    'Premium (USD/bbl)'),
  hedge:amount('Cash hedge','Hedge barrels × (fixed price − X).',[covered,price],
    ([q,x],fixed)=>q*(fixed-x),'Fixed price (USD/bbl)'),
  receivable:amount('Receivable','Sale less the agreed customer credit.',[
    {label:'Sale',kind:'oil@1/physical'},cash('Credit')],([sale,credit])=>sale-credit),
  cost:amount('Production cost','Shipped barrels × unit cost.',[shipped],([q],rate)=>q*rate,'Cost (USD/bbl)'),
  charge:amount('Power cost','Metered kWh × tariff, rounded half up to cents.',[
    {label:'Energy',kind:'energy@1/reading'}],([micro],rate)=>(micro*rate+500000n)/1000000n,'Tariff (USD/kWh)'),
  pnl:amount('Net P&L','Receivable + cash hedge − production − freight − power.',[
    {label:'Receivable',kind:'oil@1/receivable'},{label:'Cash hedge',kind:'oil@1/hedge'},
    {label:'Production',kind:'oil@1/cost'},cash('Freight'),{label:'Power cost',kind:'oil@1/charge'}],
    ([ar,swap,cost,freight,power])=>ar+swap-cost-freight-power)
}}

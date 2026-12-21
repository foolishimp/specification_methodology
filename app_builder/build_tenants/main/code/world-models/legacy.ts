import {z} from 'zod'
import {TraceShape,WorldShape,WorldNode,WorldStep,type World,type WorldTrace} from '../world-core.ts'

// The original browser format stored every field on every node. Only fields
// owned by the selected operation survive in memory. No browser write occurs.
const oldKind=z.enum(['record','quantity','price','money','date','calendar','decision','multiply','offset','gate'])
const pin=(kind:z.infer<typeof oldKind>)=>(kind==='record'?'measure':'settlement')+'@1/'+kind
const day=z.string().max(40)
const refs=z.array(z.string().max(120)).max(3)
const node=WorldNode.omit({kind:true,params:true,inputs:true}).extend({
  kind:oldKind,inputs:refs,text:z.string().max(1200),quantity:z.number(),unit:z.string().max(40),cents:z.number(),
  date:day,from:day,through:day,closed:z.array(day).max(366),weekends:z.boolean(),days:z.number(),
  decision:z.enum(['pending','approved','refused'])
})
function parameters(n:z.infer<typeof node>):Record<string,string>{
  const {text,quantity,unit,date,from,through,weekends,closed,days,decision}=n
  const cents=Number.isSafeInteger(n.cents)&&n.cents>=0?
    Math.trunc(n.cents/100)+'.'+String(n.cents%100).padStart(2,'0'):String(n.cents/100)
  switch(n.kind){
    case 'record':return {text}
    case 'quantity':return {quantity:String(quantity),unit}
    case 'price':return {cents,unit}
    case 'money':return {cents}
    case 'date':return {date}
    case 'calendar':return {from,through,weekends:weekends?'yes':'no',closed:closed.join(',')}
    case 'offset':return {days:String(days)}
    case 'decision':return {decision}
    default:return {}
  }
}
export const legacyWorld=WorldShape.omit({format:true,nodes:true}).extend({nodes:z.array(node).max(64)})
  .transform((w):World=>({...w,format:'world/2',nodes:w.nodes.map(n=>{
    const {id,name,kind,claim,source,basis,at,inputs,x,y}=n
    return {id,name,kind:pin(kind),claim,source,basis,at,inputs,x,y,params:parameters(n)}
  })}))
const step=WorldStep.extend({kind:oldKind,inputs:refs})
export const legacyTrace=TraceShape.omit({format:true,steps:true}).extend({steps:z.array(step).max(64)})
  .transform((t):WorldTrace=>({...t,format:'trace/2',steps:t.steps.map(s=>({...s,kind:pin(s.kind)}))}))

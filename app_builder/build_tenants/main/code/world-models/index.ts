import {createRuntime,emptyWorld,type World,type WorldNode} from '../world-core.ts'
import {oil} from './oil.ts'
import files from '../projects/starters/files.mjs'
import {measures} from './measures.ts'
import {energy,manufacturing} from './production.ts'
import {settlement} from './settlement.ts'

export {legacyWorld,legacyTrace} from './legacy.ts'
export const runtime=createRuntime([measures,settlement,energy,manufacturing,oil])
export const defaultKind='measure@1/measure'
const makeNode=runtime.makeNode

function deliveryExample(id:string,alternate:boolean):World{
  const key=(role:string)=>alternate?'lot-'+role:role
  const day=alternate?'2026-04-02':'2026-03-06'
  const issue=alternate?'2026-04-01':'2026-03-01'
  const ref=alternate?'H12':'G7'
  function row(role:string,kind:string,name:string,x:number,y:number,claim:string,source:string,
    params:Record<string,string>,inputs:string[]=[],at='',observed=false):WorldNode{
    const n=makeNode('settlement@1/'+kind,key(role),name)
    return {...n,x,y,claim,source,basis:observed?'observed':'assumed',params:{...n.params,...params},inputs:inputs.map(key),at}
  }
  const confirmation='Delivery confirmation · '+ref
  return {
    ...emptyWorld(id),name:'Gas delivery '+ref,purpose:'Calculate what the buyer owes and when, then test an independent review.',
    nodes:[
      row('quantity','quantity','Delivered gas',130,74,'Gas received by the buyer.',confirmation,
        {quantity:alternate?'800':'1250',unit:'MMBtu'},[],day,true),
      row('price','price','Contract price',130,222,'Agreed USD price per delivered unit.','Pricing notice · '+ref,
        {cents:alternate?'3.00':'3.40',unit:'MMBtu'},[],day,true),
      row('delivery','date','Delivery date',130,376,'The day the buyer received the gas.',confirmation,
        {date:day},[],day,true),
      row('calendar','calendar','Settlement calendar',130,524,'Weekends and listed dates are closed.','Settlement desk · '+issue,
        {from:issue,through:alternate?'2026-04-30':'2026-03-31',closed:alternate?'2026-04-03,2026-04-06':'2026-03-09'},[],issue),
      row('amount','multiply','Amount',470,140,'Price the quantity once and round to cents.','Contract · '+ref,
        {},['quantity','price']),
      row('decision','decision','Reviewer response',470,300,'An independent reviewer accepts complete terms for this example only.',
        'Simulated control desk · '+ref,{decision:'approved'},[],day),
      row('due','offset','Due date',470,460,'Payment falls due one open day after delivery.','Settlement terms · '+ref,
        {},['delivery','calendar']),
      row('review','gate','Payment review',820,300,'Require amount, date and independent approval.','Review policy · '+ref,
        {},['amount','due','decision'])
    ],
    links:[{from:key('delivery'),to:key('quantity'),verb:'confirms'}],outputs:[key('review')]
  }
}
export const sampleWorld=(id='delivery')=>deliveryExample(id,false)
export const alternateWorld=(id='shipment')=>deliveryExample(id,true)

function pair(id:string,model:string,name:string,purpose:string,first:[string,string,string],second:[string,string],output:string):World{
  function row(key:string,value:string,source:string,x:number,y:number,inputs:string[]=[]):WorldNode{
    const kind=model+'@1/'+key,d=runtime.describe(kind),node=makeNode(kind,key,d.label)
    if(!inputs.length)node.params.value=value
    return {...node,claim:d.meaning,source,basis:inputs.length?'assumed':'observed',at:inputs.length?'':'2026-03-06',x,y,inputs}
  }
  return {...emptyWorld(id),name,purpose,nodes:[
    row(...first,260,190),row('duration',...second,260,410),row(output,'',name+' · model rule',730,300,[first[0],'duration'])
  ],outputs:[output]}
}
const samples=[
  {id:'settlement',label:'Gas delivery G7',create:sampleWorld},
  {id:'energy',label:'Electrical energy',create:(id:string)=>pair(id,'energy','Electrical energy','Estimate energy at constant power.',
    ['power','5','Meter record'],['3','Interval log'],'energy')},
  {id:'manufacturing',label:'Manufacturing throughput',create:(id:string)=>pair(id,'manufacturing','Manufacturing throughput','Measure accepted pieces per operating hour.',
    ['accepted','90','Accepted count'],['1.5','Operating log'],'throughput')}
]

// Scenario data is optional. Keep the construction and available operations
// usable without a case, and never shadow an existing or ambiguous sample.
for(const {scenario} of files){
  const sample=scenario?.sample
  if(!sample||samples.some(s=>s.id===sample)||files.filter(f=>f.scenario?.sample===sample).length!==1)continue
  const world=runtime.World.safeParse(scenario.inputs)
  if(!world.success||world.data.id!==sample||!world.data.name.trim())continue
  samples.push({id:sample,label:world.data.name,create:(id:string)=>runtime.World.parse({...world.data,id})})
}

export const examples=samples.map(({id,label})=>({id,label}))
export function exampleWorld(example:string,id=example){
  const sample=samples.find(s=>s.id===example)
  if(!sample)throw Error('Unknown example '+example)
  return sample.create(id)
}

// Read-only G7 orientation. Each node names an entity, not a copy per path or view.
import { Plan, baseline, pinFor, type Fact, type Rev } from './contracts.ts'
import { publication } from './catalogue.ts'
import { evaluate, fixingEvidence, money } from './trade.ts'

export const entityIds=['buyer','hub','delivery','fixing','calendar','amount','review'] as const
export type EntityId=typeof entityIds[number]
export type Entity={
  id:EntityId;title:string;kind:string;value:string;summary:string
  owner:string;rev:Rev;model:string;operation:string;law:string;evidence:Fact[]
}
export type Relation={from:EntityId;to:EntityId;verb:string;reverse:string}
export const relations:readonly Relation[]=[
  {from:'buyer',to:'delivery',verb:'receives',reverse:'received by'},
  {from:'delivery',to:'hub',verb:'delivered at',reverse:'hosts'},
  {from:'delivery',to:'fixing',verb:'priced by',reverse:'prices delivery'},
  {from:'delivery',to:'calendar',verb:'settled using',reverse:'schedules'},
  {from:'delivery',to:'amount',verb:'supplies quantity',reverse:'uses quantity from'},
  {from:'fixing',to:'amount',verb:'prices',reverse:'uses price from'},
  {from:'calendar',to:'amount',verb:'sets date for',reverse:'dated by'},
  {from:'amount',to:'review',verb:'checked by',reverse:'checks'}
]
// The inspector can follow additional direct links without crossing the overview lines.
export const detailRelations:readonly Relation[]=[
  {from:'buyer',to:'amount',verb:'owes',reverse:'owed by'},
  {from:'hub',to:'fixing',verb:'has fixing',reverse:'quoted at'}
]
export function neighbors(id:EntityId){
  return [...relations,...detailRelations].flatMap(r=>r.from===id?[{id:r.to,verb:r.verb}]:r.to===id?[{id:r.from,verb:r.reverse}]:[])
}

const titles:Record<EntityId,string>={
  buyer:'Buyer B',hub:'Henry Hub',delivery:'Delivery G7',fixing:'Price fixing',
  calendar:'Settlement calendar',amount:'Payable',review:'Independent review'
}
const aliases:Record<EntityId,string>={
  buyer:'buyer b party recipient',hub:'henry hub location delivery point',
  delivery:'g7 confirmation gas 1250 mmbtu wm-01',
  fixing:'fx-01 fx-02 market data quote correction pricing wm-02',
  calendar:'cal-a cal-b monday business day date wm-03',
  amount:'usd obligation payment amount terms ob-01 wm-04',
  review:'reviewer control approval apr-1 acl-1 wm-06'
}
const normalize=(value:string)=>value.toLowerCase().replace(/[^a-z0-9]/g,'')
export function matches(query:string):EntityId[]{
  const term=normalize(query)
  if(!term)return query.trim()?[]:[...entityIds]
  if(term==='g7pay')return ['amount']
  const exact=entityIds.find(id=>id===term||normalize(titles[id])===term)
  if(exact)return [exact]
  return entityIds.filter(id=>[titles[id],aliases[id]].some(label=>normalize(label).includes(term)))
}

export function entities(plan:Plan):Record<EntityId,Entity>{
  const result=evaluate(plan)
  const delivery=publication(pinFor(plan,'delivery'))
  const fixing=publication(pinFor(plan,'fixing'))
  const calendar=publication(pinFor(plan,'calendar'))
  const amount=publication(pinFor(plan,'amount'))
  const review=publication(pinFor(plan,'review'))
  const node=(id:EntityId,source:typeof delivery,kind:string,value:string,summary:string,
    evidence=source.facts,operation=source.operation,law=source.law):Entity=>({
    id,title:titles[id],kind,value,summary,owner:source.owner,rev:source.rev,model:source.id,
    operation,law,evidence
  })
  const received=result.steps[0].value
  const due=result.due??'Unknown'
  const availability=result.ready?'Required':'Blocked'
  const prices=fixing.facts.map(f=>({
    ...f,label:f.label+' · '+fixingEvidence(plan,f.id,result.selected)
  }))
  const days=plan.monday==='covered'?calendar.facts:calendar.facts.map(f=>({
    ...f,label:f.label+' · incomplete',body:'Monday 9 March is unclassified in this example. Stop before inferring a due date.'
  }))
  const calculation:Fact={
    id:'G7-PAY',label:'Proposed amount',time:plan.cutoff+' UTC',kind:'Derived',
    body:result.gap||received+' × '+result.quotation+' = '+money(result.amount)+' using '+result.selected+'. '+
      (result.due?'Calendar '+plan.calendar+' gives '+due+'.':'The date is unknown. The amount still stands.')
  }
  return {
    buyer:node('buyer',delivery,'Party','Recipient','Buyer B receives the gas and owes the proposed payable.',
      delivery.facts,'Identify the buyer','Read the receiver from the signed G7 confirmation. Use that buyer for both the amount and the due date.'),
    hub:node('hub',delivery,'Location','Delivery point','Henry Hub identifies the delivery location used to match the price.',
      delivery.facts,'Match the hub','Read the location on G7. Only use a fixing for that hub, delivery day and unit.'),
    delivery:node('delivery',delivery,'Confirmation',received,delivery.claim),
    fixing:node('fixing',fixing,'Market data',result.quotation,
      result.gap||result.source+' applies at '+plan.cutoff+' UTC.',prices),
    calendar:node('calendar',calendar,'Business days',due,
      result.due?'Calendar '+plan.calendar+' gives '+due+' as the next open day.':'Monday coverage is missing. The due date is unknown.',days),
    amount:node('amount',amount,'Obligation',money(result.amount),
      result.ready?'Buyer B owes the proposed amount on '+due+'.':'The payable needs a price and a due date. Each known result is retained.',
      [amount.facts[0],calculation]),
    review:node('review',review,'Control',availability,
      result.ready?'An independent reviewer must check the proposal by 16:30 UTC. No decision is recorded.':
        'The proposal is incomplete. Resolve missing inputs before review.')
  }
}

type Selection=EntityId|undefined
export type ExploreState={
  selected?:EntityId;query:string;pins:EntityId[];view:'graph'|'calendar'
  past:Selection[];future:Selection[];plan:Plan
}
export type ExploreMsg=
  | {type:'explore'}|{type:'exploreExit'}|{type:'exploreSearch'}
  | {type:'exploreSelect';id?:EntityId}|{type:'exploreBack'}|{type:'exploreForward'}
  | {type:'explorePin';id:EntityId;focus?:string}
  | {type:'exploreView';view:ExploreState['view']}|{type:'exploreQuery';value:string}
  | {type:'explorePlan';patch:Partial<Pick<Plan,'cutoff'|'calendar'|'monday'>>}

const allowed=Plan.pick({cutoff:true,calendar:true,monday:true}).partial().strict()
const initial=():ExploreState=>({query:'',pins:[],view:'graph',past:[],future:[],plan:{...baseline}})
export type ExploreTransition=[ExploreState|undefined,({kind:'focus';target:string})[]]
export function explore(s:ExploreState|undefined,m:ExploreMsg):ExploreTransition{
  const focus=(target:string)=>({kind:'focus' as const,target})
  if(!s)return m.type==='explore'?[initial(),[focus('heading')]]:[undefined,[]]
  const navigate=(selected:Selection,past:Selection[],future:Selection[]):ExploreTransition=>
    [{...s,selected,past,future,query:''},[focus(selected?'explore-detail':'heading')]]
  switch(m.type){
    case 'explore':return [s,[]]
    case 'exploreExit':return [undefined,[focus('explore-open')]]
    case 'exploreSearch':return [s,[focus('explore-search')]]
    case 'exploreQuery':return [{...s,query:m.value},[]]
    case 'exploreSelect':
      if(m.id!==undefined&&!entityIds.includes(m.id))return [s,[]]
      return m.id===s.selected?navigate(s.selected,s.past,s.future):navigate(m.id,[...s.past,s.selected],[])
    case 'exploreBack':
      return s.past.length?navigate(s.past.at(-1),s.past.slice(0,-1),[s.selected,...s.future]):[s,[]]
    case 'exploreForward':
      return s.future.length?navigate(s.future[0],[...s.past,s.selected],s.future.slice(1)):[s,[]]
    case 'explorePin':{
      if(!entityIds.includes(m.id))return [s,[]]
      const pins=s.pins.includes(m.id)?s.pins.filter(id=>id!==m.id):[...s.pins,m.id]
      return [{...s,pins},m.focus?.startsWith('explore-')?[focus(m.focus)]:[]]
    }
    case 'exploreView':return m.view==='calendar'||m.view==='graph'?[{...s,view:m.view},[]]:[s,[]]
    case 'explorePlan':{
      const parsed=allowed.safeParse(m.patch)
      if(!parsed.success)return [s,[]]
      const plan=Plan.safeParse({...s.plan,...parsed.data})
      return plan.success?[{...s,plan:plan.data},[]]:[s,[]]
    }
  }
}

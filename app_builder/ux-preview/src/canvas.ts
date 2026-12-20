import { baseline, pinFor, Plan, same, type Pin, type Step, type Key } from './contracts.ts'
import type { State, Msg, Transition } from './state.ts'
import { publication } from './catalogue.ts'
import { simulate, simulatedDecision } from './trade.ts'
import { entityIds, neighbors, type EntityId, type Relation, type ExploreState } from './explore.ts'

export const targets=['delivery','fixing','calendar','amount','review'] as const
export type Target=typeof targets[number]
export type Point={x:number;y:number}
export type Layer='entities'|'algorithms'|'simulation'
export type Sources={fixing:number;calendar:number}
type Binding=Relation&{to:Target;input:string}
export type CanvasState={
  ids:EntityId[];selected?:EntityId;layer:Layer;target:Target;query:string
  poses:Record<EntityId,Point>;pan:Point;zoom:number
  plan:Plan;cursor:number;playing:boolean;name:string;compose:boolean;sources?:Sources
}
export type Composition={
  id:number;name:string;target:Target;required:EntityId[];edges:Binding[]
  pins:Pin[];steps:Step[];canvas:CanvasState
}
export type Bound={pins:Pin[];required:EntityId[];missing:EntityId[];edges:Binding[];steps:Step[];valid:boolean}
export type CanvasEvent={key:Key;title:string;operation:string;time?:string}
export type CanvasCmd={kind:'canvasTimer';token:number;delay:number}|{kind:'canvasStop'}
export type CanvasMsg=
  | {type:'canvas'}|{type:'canvasExit'}|{type:'canvasBuilder'}|{type:'canvasReopen';id:number}
  | {type:'canvasPair';fixing:number;calendar:number}
  | {type:'canvasSelect';id?:EntityId;focus?:boolean}|{type:'canvasLayer';layer:Layer}
  | {type:'canvasTarget';target:Target}|{type:'canvasQuery';value:string}
  | {type:'canvasAdd'|'canvasRemove'|'canvasExpand';id:EntityId}
  | {type:'canvasAll'|'canvasClear'|'canvasRequired'|'canvasFit'|'canvasLayout'|'canvasSearch'}
  | {type:'canvasMove';id:EntityId;pos:Point}|{type:'canvasViewport';pan:Point;zoom:number}
  | {type:'canvasPlan';patch:Partial<Pick<Plan,'cutoff'|'calendar'|'monday'|'review'>>}
  | {type:'canvasPlay'|'canvasPause'|'canvasNext'|'canvasBack'|'canvasReset'}
  | {type:'canvasSeek';cursor:number}|{type:'canvasTick';token:number}
  | {type:'canvasName';name:string}|{type:'canvasComposer';open:boolean}|{type:'canvasCompose'}

const positions:Record<EntityId,Point>={
  buyer:{x:140,y:94},delivery:{x:500,y:94},hub:{x:860,y:94},
  calendar:{x:140,y:300},amount:{x:500,y:300},fixing:{x:860,y:300},review:{x:500,y:506}
}

// Operational dependencies are independent of card placement and browsing links.
// The review card includes the separate capacity and handover operations.
const inputs:readonly Binding[]=[
  {from:'buyer',to:'delivery',verb:'identifies',reverse:'received by',input:'Buyer ID · Buyer B'},
  {from:'delivery',to:'fixing',verb:'supplies day',reverse:'for day of',input:'G7 delivery date'},
  {from:'hub',to:'fixing',verb:'matches hub',reverse:'quoted at',input:'Delivery location · Henry Hub'},
  {from:'delivery',to:'calendar',verb:'supplies day',reverse:'counts from',input:'G7 delivery date'},
  {from:'delivery',to:'amount',verb:'supplies quantity',reverse:'uses quantity from',input:'G7 confirmed quantity (MMBtu) and buyer ID'},
  {from:'fixing',to:'amount',verb:'prices',reverse:'priced by',input:'Eligible price (USD per MMBtu)'},
  {from:'calendar',to:'amount',verb:'dates',reverse:'dated by',input:'Settlement due date'},
  {from:'amount',to:'review',verb:'hands off',reverse:'checks',input:'Proposed amount and due date for G7'}
]
const targetsInOrder:Record<Target,Key[]>={
  delivery:['delivery'],
  fixing:['delivery','fixing'],
  calendar:['delivery','calendar'],
  amount:['delivery','fixing','calendar','amount'],
  review:['delivery','fixing','calendar','amount','compute','lock','review']
}
export const entityTitles:Record<EntityId,string>={
  buyer:'Buyer B',hub:'Henry Hub',
  delivery:'Delivery G7',fixing:'Price fixing',calendar:'Settlement date',amount:'Payable',review:'Independent review'
}
const origin={x:0,y:0}
function trace(c:CanvasState){
  const keys=targetsInOrder[c.target]
  const edges=inputs.filter(r=>keys.some(k=>k===r.to))
  const required=entityIds.filter(id=>id===c.target||edges.some(e=>e.from===id))
  const missing=required.filter(id=>!c.ids.includes(id))
  const pins=keys.map(k=>pinFor(c.plan,k))
  const {steps,selected}=missing.length?{steps:[],selected:null}:simulate(c.plan,c.target)
  return {required,missing,pins,edges,steps,selected,valid:!missing.length}
}
export function bound(c:CanvasState):Bound{
  const {selected,...scope}=trace(c)
  return scope
}

export function reached(c:CanvasState,id:EntityId):Step|undefined{
  return bound(c).steps.slice(0,c.cursor).find(step=>step.key===id)
}

export function events(c:CanvasState):CanvasEvent[]{
  const {steps,selected}=trace(c)
  return steps.map(({key,title,status},index)=>{
    const source=publication(pinFor(c.plan,key))
    // Presentation ticks never stand in for business time.
    const time=key==='delivery'?source.facts[0].time:
      key==='fixing'?source.facts.find(f=>f.id===selected)?.time:
      key==='review'&&c.plan.review==='available'&&status==='ok'?simulatedDecision:undefined
    return {key,title,operation:source.operation,...(time&&index<c.cursor?{time}:{})}
  })
}

const coordinate=(n:number)=>Number.isFinite(n)&&Math.abs(n)<=Number.MAX_SAFE_INTEGER
const point=(p:Point)=>p&&coordinate(p.x)&&coordinate(p.y)
function fit(c:CanvasState){
  if(!c.ids.length)return {pan:origin,zoom:1}
  const x=c.ids.map(id=>c.poses[id].x),y=c.ids.map(id=>c.poses[id].y)
  const left=Math.min(...x),right=Math.max(...x),top=Math.min(...y),bottom=Math.max(...y)
  const pan={x:left/2+right/2-500,y:top/2+bottom/2-300}
  const zoom=Math.min(1,1000/(right-left+264),600/(bottom-top+162))
  return {pan,zoom}
}

function fresh(explore?:ExploreState):CanvasState{
  const context=new Set(explore?.pins)
  if(explore?.selected)context.add(explore.selected)
  const c:CanvasState={
    ids:entityIds.filter(id=>!context.size||context.has(id)),selected:explore?.selected,
    layer:'entities',target:'amount',poses:structuredClone(positions),pan:origin,zoom:1,query:'',
    plan:{...(explore?.plan??baseline)},cursor:0,playing:false,compose:false,name:entityTitles.amount
  }
  return {...c,...fit(c)}
}

function save(c:CanvasState,id:number):Composition{
  const canvas={...c,playing:false,compose:false,name:c.name.trim()}
  const {required,edges,pins,steps}=bound(canvas)
  return structuredClone({id,name:canvas.name,target:c.target,required,edges,pins,steps,canvas})
}

// This study supports one join. Both sources must still describe the exact G7 calculation.
function source(drafts:Composition[],id:number,target:'fixing'|'calendar'){
  const d=drafts.find(x=>x.id===id)
  if(!d||d.target!==target||d.canvas.target!==target||!Plan.safeParse(d.canvas.plan).success)return
  const b=bound(d.canvas)
  if(!b.valid||!same(d.required,b.required)||!same(d.edges,b.edges)||!same(d.pins,b.pins)||!same(d.steps,b.steps))return
  return d
}
function pair(drafts:Composition[],ids:Sources):CanvasState|undefined{
  const price=source(drafts,ids.fixing,'fixing'),date=source(drafts,ids.calendar,'calendar')
  if(!price||!date||!same(price.pins[0],date.pins[0]))return
  const {cutoff,fixing,price:pricing}=price.canvas.plan
  const {calendar,monday}=date.canvas.plan
  const plan={...baseline,cutoff,fixing,price:pricing,calendar,monday}
  const c=fresh()
  return {...c,plan,ids:bound(c).required,layer:'algorithms',selected:'amount',sources:ids}
}

const allowed=Plan.pick({cutoff:true,calendar:true,monday:true,review:true}).partial().strict()
const focus=(target:string)=>({kind:'focus' as const,target})
const timer=(token:number):CanvasCmd=>({kind:'canvasTimer',token,delay:900})
const stop:CanvasCmd={kind:'canvasStop'}
export function isCanvas(m:Msg):m is CanvasMsg{return typeof m.type==='string'&&m.type.startsWith('canvas')}

export function canvasUpdate(state:State,m:CanvasMsg):Transition{
  const c=state.canvas
  const drafts=state.compositions??[]
  const ignore:Transition=[state,[]]
  if(state.stack||state.pending||state.modal)return ignore
  if(!c){
    const {compositionError,...origin}=state
    const enter=(canvas:CanvasState):Transition=>[{...origin,canvas},[focus('canvas-heading')]]
    if(m.type==='canvas')return enter(fresh(state.explore))
    if(state.page!=='builder'||state.explore)return ignore
    if(m.type==='canvasReopen'){
      const existing=drafts.find(d=>d.id===m.id)
      if(existing)return enter(structuredClone(existing.canvas))
      return [{...state,compositionError:'That session draft is unavailable.'},[focus('canvas-compositions')]]
    }
    if(m.type==='canvasPair'){
      const combined=pair(drafts,{fixing:m.fixing,calendar:m.calendar})
      if(combined)return enter(combined)
      return [{...state,compositionError:'Select a complete price fixing and a settlement date for the same G7 delivery.'},
        [focus('canvas-compositions')]]
    }
    return ignore
  }

  const change=(patch:Partial<CanvasState>,target?:string):Transition=>{
    const next={...c,...patch}
    const cmds:Transition[1]=c.playing&&!next.playing?[stop]:[]
    if(target)cmds.push(focus(target))
    return [{...state,canvas:next},cmds]
  }
  const invalidate=(patch:Partial<CanvasState>)=>change({...patch,cursor:0,playing:false})
  const context=(values:EntityId[],selected=c.selected):Transition=>{
    const ids=entityIds.filter(id=>values.includes(id))
    const pick=selected&&ids.includes(selected)?selected:undefined
    if(same(c.ids,ids))return change({selected:pick})
    return invalidate({ids,selected:pick,...fit({...c,ids})})
  }
  const builder=(draft?:Composition):Transition=>{
    const {canvas:removed,explore:prior,...rest}=state
    return [{...rest,page:'builder',compositionError:undefined,...(draft?{compositions:[draft,...drafts]}:{})},
      [...(c.playing?[stop]:[]),focus(draft?'composition-'+draft.id:'canvas-compositions')]]
  }
  if(c.compose&&m.type!=='canvasComposer'&&m.type!=='canvasName'&&m.type!=='canvasCompose')return ignore
  switch(m.type){
    case 'canvasExit':{
      const {canvas:removed,...rest}=state
      return [rest,[...(c.playing?[stop]:[]),focus(state.explore?'canvas-open':'canvas-compositions')]]
    }
    case 'canvasBuilder':return builder()
    case 'canvasSearch':return change(c.layer==='simulation'?{layer:'entities',playing:false}:{},'canvas-search')
    case 'canvasQuery':return typeof m.value==='string'?change({query:m.value}):ignore
    case 'canvasSelect':
      if(m.id!==undefined&&!c.ids.includes(m.id))return ignore
      return change({selected:m.id},m.focus?'canvas-detail':undefined)
    case 'canvasLayer':
      return ['entities','algorithms','simulation'].includes(m.layer)?change({layer:m.layer,playing:c.playing&&m.layer==='simulation'}):ignore
    case 'canvasTarget':
      if(!targets.includes(m.target)||c.target===m.target)return ignore
      return invalidate({target:m.target,name:c.name===entityTitles[c.target]?entityTitles[m.target]:c.name})
    case 'canvasAdd':return entityIds.includes(m.id)?context([...c.ids,m.id],m.id):ignore
    case 'canvasRemove':return c.ids.includes(m.id)?context(c.ids.filter(id=>id!==m.id)):ignore
    case 'canvasExpand':
      return c.ids.includes(m.id)?context([...c.ids,...neighbors(m.id).map(n=>n.id)],m.id):ignore
    case 'canvasAll':return context([...entityIds])
    case 'canvasClear':return context([])
    case 'canvasRequired':return context([...c.ids,...bound(c).required])
    case 'canvasFit':return change(fit(c))
    case 'canvasLayout':return change({poses:structuredClone(positions),...fit({...c,poses:positions})})
    case 'canvasMove':
      return c.ids.includes(m.id)&&point(m.pos)?change({poses:{...c.poses,[m.id]:{...m.pos}}}):ignore
    case 'canvasViewport':
      if(!point(m.pan)||!Number.isFinite(m.zoom)||m.zoom<=0)return ignore
      return change({pan:{...m.pan},zoom:Math.max(.05,Math.min(3,m.zoom))})
    case 'canvasPlan':{
      const patch=allowed.safeParse(m.patch)
      if(!patch.success)return ignore
      const plan=Plan.safeParse({...c.plan,...patch.data})
      if(!plan.success||!['available','away'].includes(plan.data.review)||same(plan.data,c.plan))return ignore
      return invalidate({plan:plan.data})
    }
    case 'canvasPause':return c.playing?change({playing:false}):ignore
    case 'canvasReset':return change({playing:false,cursor:0})
    case 'canvasNext':case 'canvasBack':case 'canvasSeek':{
      const cursor=m.type==='canvasSeek'?m.cursor:c.cursor+(m.type==='canvasNext'?1:-1)
      if(!Number.isInteger(cursor)||cursor<0||cursor>bound(c).steps.length)return ignore
      return change({cursor,playing:false})
    }
    case 'canvasPlay':case 'canvasTick':{
      if(m.type==='canvasTick'?(!c.playing||state.canvasToken!==m.token):c.playing)return ignore
      const n=bound(c).steps.length
      if(!n)return ignore
      const cursor=m.type==='canvasTick'?c.cursor+1:c.cursor===n?0:c.cursor
      if(cursor>=n)return change({playing:false,cursor:n})
      // A token spans the whole session, so a queued tick cannot hit a reopened draft.
      const canvasToken=(state.canvasToken??0)+1
      return [{...state,canvasToken,canvas:{...c,playing:true,cursor}},[timer(canvasToken)]]
    }
    case 'canvasComposer':
      if(typeof m.open!=='boolean'||m.open&&!bound(c).valid)return ignore
      return change({compose:m.open,playing:false},m.open?'canvas-name':'canvas-compose')
    case 'canvasName':
      return c.compose&&typeof m.name==='string'&&m.name.length<=60?change({name:m.name}):ignore
    case 'canvasCompose':
      return c.compose&&c.name.trim()&&bound(c).valid?builder(save(c,drafts.length+1)):ignore
    default:return ignore
  }
}

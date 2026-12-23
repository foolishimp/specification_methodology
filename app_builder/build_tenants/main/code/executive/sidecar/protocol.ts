// T-024. Project only the selected record and the link used to get there.
import {z} from 'zod'
import {Evidence,findItem,Item,Ref} from '../../projects/model.ts'
import {incoming,type Trace} from '../trace/trace.ts'

export const limits={messageBytes:128*1024,invitationMs:120_000,leaseMs:30_000,confirmationMs:4000} as const
const text=z.string().min(1)
export const digest=z.string().regex(/^[0-9a-f]{64}$/)
const ReviewPoint=z.strictObject({
  app:text,revision:text,review:digest,ref:Ref,title:text,summary:text,basis:Item.shape.basis,
  evidence:z.array(Evidence).min(1),
  via:z.strictObject({key:text,origin:Ref.nullable(),title:text,label:text}).nullable()
})
export const Point=z.union([ReviewPoint,ReviewPoint.omit({app:true,revision:true,review:true})
  .extend({workspace:z.literal('projects')})])
export type Point=z.infer<typeof Point>

export function point(t:Trace):z.infer<typeof ReviewPoint>|null{
  const {review,project:{view:{selection:ref}}}=t
  const item=ref&&findItem(review.models,ref)
  if(!ref||!item?.evidence.length)return null
  const edge=incoming(t)
  const via=edge&&{key:edge.key,origin:edge.origin,label:edge.label,title:edge.origin?
    findItem(review.models,edge.origin)!.title:review.brief.title}
  return {app:review.brief.id,revision:review.brief.revision,review:review.id,ref,
    title:item.title,summary:item.summary,basis:item.basis,evidence:item.evidence,via}
}

export const id=z.string().uuid()
const seq=z.number().int().positive()
export const Command=z.discriminatedUnion('type',[
  z.strictObject({type:z.literal('share'),seq,id,point:Point}),
  z.strictObject({type:z.literal('withdraw'),seq}),
  z.strictObject({type:z.literal('follow'),id}),
  z.strictObject({type:z.literal('ack'),id,request:id}),
  z.strictObject({type:z.literal('disconnect')}),
  z.strictObject({type:z.literal('poll')})
])
export type Command=z.infer<typeof Command>
export const Observation=z.strictObject({type:z.literal('observe'),id,index:z.number().int().nonnegative(),show:z.boolean()})
type Active={id:string,point:Point,phase:'waiting'|'ready'|'viewing'|'returned',confirmed?:boolean,index?:number}
export type State={connected:boolean,seq:number,active?:Active,notice:string}
export const initial:State={connected:true,seq:0,notice:'Nothing shared'}
export type Message={type:'share',id:string,point:Point}|{type:'withdraw'|'disconnect'|'lost'|'follow'|'back'|'revisit'}
  |{type:'shared',id:string}
  |{type:'confirm',id:string,request:string}
  |{type:'withdrawn'|'disconnected'|'unknown'}
  |z.infer<typeof Observation>

export function transition(s:State,m:Message):{state:State,command?:Command}{
  const same={state:s}
  if(m.type==='disconnected'||m.type==='unknown'){
    return s.connected?same:{state:{...s,notice:m.type==='disconnected'?'Disconnected':'Disconnected locally · Host status unknown'}}
  }
  if(!s.connected)return same
  const a=s.active,seq=s.seq+1
  switch(m.type){
    case 'share':
      if(a)return same
      return {state:{...s,seq,notice:'',active:{id:m.id,point:m.point,phase:'waiting'}},
        command:{...m,seq}}
    case 'shared':
      return a?.id===m.id?{state:{...s,active:{...a,confirmed:true}}}:same
    case 'confirm':
      return a?.id===m.id?{state:s,command:{type:'ack',id:a.id,request:m.request}}:same
    case 'withdrawn':
      return a?same:{state:{...s,notice:'Share withdrawn'}}
    case 'withdraw':
      if(!a)return same
      return {state:{connected:true,seq,notice:'Withdrawing…'},command:{type:'withdraw',seq}}
    case 'lost':return {state:{connected:false,seq,notice:'Connection lost'}}
    case 'disconnect':return {state:{connected:false,seq,notice:'Disconnecting…'},command:{type:'disconnect'}}
    case 'observe':
      if(!a||a.id!==m.id||!a.point.evidence[m.index]||a.phase==='returned'||a.phase==='viewing'||
        (a.index!==undefined&&(a.index!==m.index||!m.show)))return same
      return {state:{...s,active:{...a,index:m.index,phase:m.show?'viewing':'ready'}}}
    case 'follow':
      return a?.phase==='ready'?{state:s,command:{type:'follow',id:a.id}}:same
    case 'revisit':
      return a?.phase==='returned'?{state:{...s,active:{...a,phase:'viewing'}}}:same
    case 'back':
      return a?.phase==='viewing'?{state:{...s,active:{...a,phase:'returned'}}}:same
  }
}

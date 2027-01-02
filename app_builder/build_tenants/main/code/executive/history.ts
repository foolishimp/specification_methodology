// T-014. Only verified proposal data crosses the browser, CLI and MCP boundary.
// The cursor may move independently of a pending note. Neither can grant intake.
import {z} from 'zod'
import {content,key,pin} from '../projects/model.ts'
import {ReviewSchema,checkRevision,makeReview,verifyPacket,verifyReview,type Packet,type Review} from './review.ts'

const digest=z.string().regex(/^[a-f0-9]{64}$/)
const target=z.string().regex(/\S/).nullable()
const draft=z.string().refine(s=>!s.includes('\0'),'NUL is not text')
export const Correction=z.strictObject({expected:digest,step:target,feedback:draft,action:draft,revision:draft})
export type Correction=z.infer<typeof Correction>
const File=z.strictObject({
  format:z.literal('multiverse.history/1'),reviews:ReviewSchema.array().min(1),
  current:digest,step:target,pending:Correction.nullable()
})
export type History=z.infer<typeof File>

function selection(h:History,id:string,step:string|null){
  const review=h.reviews.find(r=>r.id===id)
  if(!review)throw Error('Unknown review in this history.')
  if(step!==null&&!review.brief.steps.some(s=>s.id===step))throw Error('No such step in this review.')
  return review
}

export async function verifyHistory(input:unknown):Promise<History>{
  const h=File.parse(input)
  const seen=new Map<string,Review>(),sources=new Map<string,string>()
  for(const record of h.reviews){
    const review=await verifyReview(record)
    if(seen.has(review.id))throw Error('Duplicate review in history.')
    if(!review.previous){
      if(seen.size)throw Error('History requires one initial proposal.')
    }else{
      const parent=seen.get(review.previous)
      if(!parent)throw Error('Missing or out-of-order predecessor. Open the full history.')
      checkRevision(parent,review)
    }
    // Compare siblings too. Each native model revision, including the projection
    // of the proposal itself, can have exactly one meaning in this history.
    for(const model of review.models){
      const id=key(pin(model)),value=content(model)
      if(sources.has(id)&&sources.get(id)!==value)throw Error('Conflicting source revision '+id)
      sources.set(id,value)
    }
    seen.set(review.id,review)
  }
  h.reviews=[...seen.values()]
  if(new Set(h.reviews.map(r=>r.project.id)).size!==h.reviews.length)throw Error('Duplicate proposal revision.')
  selection(h,h.current,h.step)
  if(h.pending)selection(h,h.pending.expected,h.pending.step)
  return h
}

export async function startHistory(packet:Packet):Promise<History>{
  const {review,previous}=await verifyPacket(packet)
  if(previous?.previous)throw Error('Earlier ancestors are missing. This packet can be read on its own. Open the full history to continue.')
  return {format:'multiverse.history/1',reviews:previous?[previous,review]:[review],current:review.id,step:null,pending:null}
}

export function currentPacket(h:History):Packet{
  const review=selection(h,h.current,h.step)
  return {review,previous:review.previous?selection(h,review.previous,null):null}
}

export function selectReview(h:History,id:string,step:string|null=null):History{
  selection(h,id,step)
  return {...h,current:id,step}
}

export function clearFeedback(h:History):History{return {...h,pending:null}}

export function draftFeedback(h:History,step:string|null,feedback:string,action='',revision=''):History{
  selection(h,h.current,step)
  if(h.pending&&(h.pending.expected!==h.current||h.pending.step!==step))
    throw Error('Return to the pending note or discard it before changing the target.')
  const pending=feedback||action||revision?Correction.parse({expected:h.current,step,feedback,action,revision}):null
  return {...h,step,pending}
}

export async function correct(history:History,value:Correction):Promise<History>{
  const c=Correction.parse(value)
  const h=await verifyHistory(history)
  if(c.expected!==h.current)throw Error('Select the review named in the correction first.')
  const parent=selection(h,c.expected,c.step)
  const {pending}=h
  if(pending&&(pending.expected!==c.expected||pending.step!==c.step||pending.feedback&&pending.feedback!==c.feedback))
    throw Error('The pending note names different feedback or a different target. Return to that note.')
  if(h.reviews.some(r=>r.brief.revision===c.revision))throw Error('Choose a fresh proposal revision.')
  const {brief}=parent
  const old=c.step===null?brief.proposal:brief.steps.find(s=>s.id===c.step)!.action
  if(old===c.action)throw Error('The proposed wording has not changed.')
  const change=c.step===null?{proposal:c.action}:{
    steps:brief.steps.map(s=>s.id===c.step?{...s,action:c.action}:s)
  }
  const review=await makeReview({...brief,...change,revision:c.revision,feedback:c.feedback},
    parent.models.slice(1),parent,h.reviews)
  return {...h,reviews:[...h.reviews,review],current:review.id,step:c.step,pending:null}
}

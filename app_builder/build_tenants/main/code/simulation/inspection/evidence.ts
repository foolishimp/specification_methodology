import {z} from 'zod'
import type {Review} from '../../executive/review.ts'
import {Evidence as Row,Item,Ref,key,findModel} from '../../projects/model.ts'
import {builderPlan,extract,sample} from '../builder.ts'

const refs=sample.bindings
const observed='observed',interpreted='interpreted'
function step(id:string,ref:Ref,basis:z.infer<typeof Item>['basis']){
  return {path:'step' as const,id,ref,basis}
}
function link(from:Ref,ref:Ref,input?:string){
  return {path:'link' as const,from,ref,input,basis:input?'assumed' as const:interpreted}
}
const capacity={...refs.select.source,item:sample.capacity.item}
const routes={
  queue:step('select',refs.select.source,observed),
  selection:step('select',{model:'builder-decisions',revision:'1',item:'REQ-ALG-010'},interpreted),
  capacity:link(refs.select.source,capacity,'test-limit'),
  limit:link(capacity,{model:'builder-operations',revision:'1',item:'REQ-PARAM-001'}),
  parallel:link(refs.select.source,{model:'builder-flows',revision:'1',item:'REQ-FLOW-009'}),
  standing:step('agree',refs.agree.source,observed),
  checks:step('evaluate',refs.evaluate.source,observed),
  answer:step('accept',refs.accept.source,interpreted),
  assessment:step('accept',{model:'stdo-method',revision:'2',item:'assessment'},observed),
  finish:step('merge',refs.merge.source,interpreted),
  authority:step('show',{model:'stdo-method',revision:'2',item:'work-authority'},observed)
}
export type Topic=keyof typeof routes
const entry=Item.pick({title:true,kind:true,summary:true,basis:true}).extend({ref:Ref,evidence:Row.array().min(1).max(8)})
const topics=Object.keys(routes) as Topic[]
export const Evidence=z.strictObject({
  format:z.literal('builder-evidence/1'),review:z.literal(sample.review),
  items:z.record(z.enum(topics),entry)
}).refine(({items})=>topics.every(topic=>{
  const {ref,basis}=routes[topic]
  return key(items[topic].ref)===key(ref)&&items[topic].basis===basis
}),'Mismatched evidence reference or basis')
export type Evidence=z.infer<typeof Evidence>

// Call only after the enclosing review has verified the packet. Resolve each
// link from its declared origin, including those with an input role.
export function readEvidence(review:Review):Evidence{
  builderPlan(extract(review))
  const items=topics.map(topic=>{
    const route=routes[topic],{ref}=route
    const matches=route.path==='step'?
      review.brief.steps.filter(s=>s.id===route.id).flatMap(s=>s.sources.filter(source=>key(source)===key(ref))):
      findModel(review.models,route.from)?.links.filter(l=>l.from===route.from.item&&
        l.kind===(route.input?'input':'evidence')&&l.input===route.input&&key(l.to)===key(ref))
    const found=findModel(review.models,ref)?.items.filter(i=>i.id===ref.item)
    if(matches?.length!==1||found?.length!==1)throw Error('Check the Builder evidence path for '+topic)
    const {basis,title,kind,summary,evidence}=found[0]
    return [topic,{title,kind,summary,basis,ref,evidence}]
  })
  return Evidence.parse({format:'builder-evidence/1',review:review.id,items:Object.fromEntries(items)})
}

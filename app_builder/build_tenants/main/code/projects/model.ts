import {z} from 'zod'

const text=z.string().regex(/\S/, 'Expected non-blank text')
export const Pin=z.strictObject({model:text,revision:text})
export type Pin=z.infer<typeof Pin>
export const Ref=Pin.extend({item:text})
export type Ref=z.infer<typeof Ref>
export const Evidence=z.strictObject({title:text,source:text,detail:text})
export type Evidence=z.infer<typeof Evidence>
export const Item=z.strictObject({
  id:text,title:text,kind:text,summary:text,
  basis:z.enum(['observed','interpreted','assumed','derived','unknown']),
  evidence:z.array(Evidence),
  requires:z.array(text).refine(ids=>new Set(ids).size===ids.length,'Duplicate required input').optional()
})
export type Item=z.infer<typeof Item>
export const Link=z.strictObject({
  from:text,to:Ref,kind:z.enum(['relation','input','evidence']),label:text,input:text.optional()
})
export type Link=z.infer<typeof Link>

export function pin(model:Model):Pin {return {model:model.id,revision:model.revision}}
export function ref({model,revision}:Pin,item:string):Ref {return {model,revision,item}}
export function key(p:Pin|Ref){
  return JSON.stringify('item' in p?[p.model,p.revision,p.item]:[p.model,p.revision])
}
export function linkKey(link:Link){
  return JSON.stringify([link.from,link.kind,link.input,link.label,key(link.to)])
}

// Targets can be absent. Their full references explain the gap to a reader.
export const Model=z.strictObject({
  format:z.literal('multiverse.model/1'),id:text,revision:text,title:text,summary:text,owner:text,
  items:z.array(Item),links:z.array(Link)
}).superRefine(({items,links},ctx)=>{
  const index=new Map(items.map(item=>[item.id,item]))
  if(index.size!==items.length)ctx.addIssue({code:'custom',message:'Duplicate item ID'})
  if(new Set(links.map(linkKey)).size!==links.length)ctx.addIssue({code:'custom',message:'Duplicate link'})
  const assigned=new Set<string>()
  for(const {from,input,kind} of links){
    const source=index.get(from)
    if(!source)ctx.addIssue({code:'custom',message:'Missing link origin '+from})
    if(input===undefined)continue
    const role=JSON.stringify([from,input])
    if(kind!=='input'||!source?.requires?.includes(input)||assigned.has(role))
      ctx.addIssue({code:'custom',message:'Undeclared or duplicate input '+input+' on '+from})
    assigned.add(role)
  }
})
export type Model=z.infer<typeof Model>

// Stable comparison for imports. Order within a list of items, links or input
// identifiers is a presentation choice. Evidence retains its recorded order.
export function content(model:Model){
  const items=model.items.map(i=>JSON.stringify([i.id,i.title,i.kind,i.summary,i.basis,
    i.evidence.map(e=>[e.title,e.source,e.detail]),[...i.requires??[]].sort()])).sort()
  return JSON.stringify([model.format,model.id,model.revision,model.title,model.summary,model.owner,
    items,model.links.map(linkKey).sort()])
}

// A compact local drift check over UTF-16 code units. No authorship claim.
export function stamp(model:Model){
  const value=content(model)
  let hash=0xcbf29ce484222325n
  for(let i=0;i<value.length;i++)
    hash=BigInt.asUintN(64,(hash^BigInt(value.charCodeAt(i)))*0x100000001b3n)
  return hash.toString(16).padStart(16,'0')
}

export function findModel(catalog:readonly Model[],p:Pin){
  const matches=catalog.filter(m=>m.id===p.model&&m.revision===p.revision)
  if(matches.length!==1)return undefined
  const model=matches[0]
  return 'stamp' in p&&p.stamp!==stamp(model)?undefined:model
}
export function findItem(catalog:readonly Model[],target:Ref){
  return findModel(catalog,target)?.items.find(item=>item.id===target.item)
}

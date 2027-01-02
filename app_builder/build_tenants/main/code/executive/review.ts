// T-012. Both the assistant and the offline viewer rebuild the same proposal.
import {z} from 'zod'
import {Model, Ref, content, key, pin, ref, stamp, type Item, type Link} from '../projects/model.ts'
import {Project, createProject, gaps} from '../projects/state.ts'

const text=z.string().regex(/\S/,'Use non-blank text').refine(s=>!s.includes('\0'),'NUL is not text')
const slug=z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/,'Use lowercase words separated by hyphens')
const unique=<T,>(values:T[])=>new Set(values).size===values.length
const Step=z.strictObject({
  id:slug.refine(id=>id!=='outcome','Reserve outcome for the intended result'),
  title:text,kind:z.enum(['human','program','mixed']),owner:text,action:text,
  sources:Ref.array().refine(refs=>unique(refs.map(key)),'Duplicate source')
})
export const Brief=z.strictObject({
  id:slug,revision:text,title:text.max(80),request:text,interpretation:text,outcome:text,
  assumptions:text.array().optional(),questions:text.array(),constraints:text.array(),checks:text.array(),
  steps:Step.array().refine(steps=>unique(steps.map(s=>s.id)),'Duplicate step ID'),
  proposal:text,feedback:text.optional()
})
export type Brief=z.infer<typeof Brief>
const digest=z.string().regex(/^[0-9a-f]{64}$/)
const Body=z.strictObject({format:z.literal('multiverse.review/1'),previous:digest.nullable(),
  brief:Brief,models:Model.array(),project:Project})
const Review=Body.extend({id:digest})
export {Review as ReviewSchema}
export type Review=z.infer<typeof Review>
const Packet=z.strictObject({review:Review,previous:Review.nullable()})
export type Packet=z.infer<typeof Packet>

function selectSources(brief:Brief,supplied:readonly Model[]){
  const catalog=new Map<string,Model>()
  for(const model of supplied){
    const id=key(pin(model))
    if(catalog.has(id))throw Error('Ambiguous model revision '+id)
    catalog.set(id,model)
  }
  // Include whole cited publications and the evidence needed for cited items.
  // A descriptive cross-link alone never opts an unrelated publication in.
  const pending=brief.steps.flatMap(s=>s.sources)
  const seen=new Set<string>(), selected=new Map<string,Model>()
  for(const target of pending){
    if(seen.has(key(target)))continue
    seen.add(key(target))
    const id=key({model:target.model,revision:target.revision})
    const model=catalog.get(id)
    if(!model?.items.some(i=>i.id===target.item))throw Error('Missing source '+key(target))
    selected.set(id,model)
    for(const l of model.links)if(l.from===target.item&&l.kind!=='relation')pending.push(l.to)
  }
  return [...selected.keys()].sort().map(k=>selected.get(k)!)
}

function plan(brief:Brief):Model{
  const identity={model:'proposal/'+brief.id,revision:brief.revision}
  const links:Link[]=[]
  const items:Item[]=brief.steps.map((step,i)=>{
    const next=brief.steps[i+1]
    links.push({from:step.id,to:ref(identity,next?.id??'outcome'),kind:'relation',label:next?'next':'intended result'})
    for(const to of step.sources)links.push({from:step.id,to,kind:'evidence',label:'informed by'})
    return {id:step.id,title:step.title,kind:step.kind,summary:step.owner+' · '+step.action,basis:'interpreted',
      evidence:[{title:'Proposed responsibility',source:'Executive interpretation',detail:step.owner}]}
  })
  items.push({id:'outcome',title:'Intended outcome',kind:'Proposal',summary:brief.outcome,basis:'interpreted',
    evidence:[
      {title:'Original request',source:'Conversation',detail:brief.request},
      {title:'Proposed change',source:'Executive interpretation',detail:brief.proposal},
      ...brief.constraints.map(detail=>({title:'Constraint',source:'Proposed brief',detail})),
      ...brief.checks.map(detail=>({title:'Check to run',source:'Proposed brief',detail})),
      ...brief.questions.map(detail=>({title:'Open question',source:'Proposed brief',detail})),
      ...(brief.assumptions??[]).map(detail=>({title:'Assumption',source:'Proposed brief',detail})),
      ...brief.feedback?[{title:'Revision feedback',source:'Conversation',detail:brief.feedback}]:[]
    ]})
  return Model.parse({format:'multiverse.model/1',id:identity.model,revision:identity.revision,
    title:brief.title,summary:brief.interpretation,owner:'Executive proposal',items,links})
}

async function projectReview(brief:Brief,supplied:Model[],previous:string|null):Promise<Review>{
  if(Boolean(previous)!==Boolean(brief.feedback))throw Error('Feedback belongs to a revision with an exact predecessor.')
  const model=plan(brief)
  const models=[model,...selectSources(brief,supplied)]
  const project=createProject(key(pin(model)),brief.title)
  project.members=models.map(m=>({...pin(m),stamp:stamp(m)}))
  const route=model.items.map(item=>({...project.view,active:pin(model),selection:ref(pin(model),item.id)}))
  project.view=route.pop()!
  project.trail=route
  for(const step of brief.steps)for(const source of step.sources){
    const issues=gaps(project,models,source)
    if(issues.length)throw Error('Unsupported source '+key(source)+' · '+issues.join(' '))
  }
  // Schema order fixes object key order. Keep the exact words and all array orders.
  const body=Body.parse({format:'multiverse.review/1',brief,previous,models,project})
  const data=new TextEncoder().encode(JSON.stringify(body))
  const hash=await crypto.subtle.digest('SHA-256',data)
  const id=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
  return {...body,id}
}

export async function verifyReview(value:unknown):Promise<Review>{
  const record=Review.parse(value)
  const expected=await projectReview(record.brief,record.models.slice(1),record.previous)
  if(JSON.stringify(record)!==JSON.stringify(expected))throw Error('Review content or identity changed.')
  return expected
}

export function checkRevision(before:Review,after:Review){
  const a=before.brief,b=after.brief
  if(before.id!==after.previous)throw Error('The predecessor does not match this review.')
  if(a.id!==b.id||a.request!==b.request)throw Error('A revision must preserve the original request and identity.')
  if(a.revision===b.revision)throw Error('Choose a new revision.')
  checkKnown(after,[before])
}

// A packet carries its immediate predecessor. Hosts may retain additional
// verified reviews. Never assign a different digest to a visible revision.
function checkKnown(after:Review,known:readonly Review[]){
  for(const before of known){
    if(before.id===after.id)continue
    if(before.project.id===after.project.id)throw Error('That proposal revision already has different content.')
    const prior=new Map(before.models.map(m=>[key(pin(m)),content(m)]))
    for(const model of after.models){
      const k=key(pin(model))
      if(prior.has(k)&&prior.get(k)!==content(model))throw Error('Source changed at the same revision '+k)
    }
  }
}

export async function makeReview(value:unknown,sources:readonly Model[]=[],previous?:Review,known:readonly Review[]=[]):Promise<Review>{
  const brief=Brief.parse(value)
  const models=Model.array().parse(sources)
  const parent=previous&&await verifyReview(previous)
  const result=await projectReview(brief,models,parent?.id??null)
  if(parent)checkRevision(parent,result)
  checkKnown(result,known)
  return result
}

export async function verifyPacket(value:unknown,known:readonly Review[]=[]):Promise<Packet>{
  const packet=Packet.parse(value)
  const review=await verifyReview(packet.review)
  const previous=packet.previous&&await verifyReview(packet.previous)
  if(previous)checkRevision(previous,review)
  else if(review.previous)throw Error('Missing predecessor.')
  if(previous)checkKnown(previous,known)
  checkKnown(review,known)
  return {review,previous}
}

export function compareReviews(before:Review,after:Review):string[]{
  checkRevision(before,after)
  const a=before.brief,b=after.brief
  const changes:string[]=[]
  const same=(x:unknown,y:unknown)=>JSON.stringify(x)===JSON.stringify(y)
  for(const field of ['title','interpretation','outcome','assumptions','constraints','questions','checks','proposal'] as const){
    if(!same(a[field],b[field]))changes.push('Changed '+field)
  }
  for(const step of a.steps)if(!b.steps.some(s=>s.id===step.id))changes.push('Removed step · '+step.title)
  for(const [i,step] of b.steps.entries()){
    const j=a.steps.findIndex(s=>s.id===step.id)
    if(j<0)changes.push('Added step · '+step.title)
    else{
      if(i!==j)changes.push('Moved '+step.title+' from '+(j+1)+' to '+(i+1))
      if(!same(a.steps[j],step))changes.push('Changed step · '+step.title)
    }
  }
  return changes
}

export function proposalText({brief:b,id,previous}:Review):string{
  const section=(name:string,values:string[])=>values.length?['',name,...values.map(s=>'• '+s)]:[]
  return [
    'Proposal · '+b.title,'Revision '+b.revision+' · '+b.id,'Review '+id,
    'For backlog consideration only. No authority to run, approve, release or deploy.',
    ...previous?['Previous review '+previous,'','Feedback',b.feedback!]:[],
    '','Original request',b.request,'','Executive interpretation',b.interpretation,
    '','Intended outcome',b.outcome,'','Proposed change',b.proposal,
    ...section('Assumptions',b.assumptions??[]),...section('Constraints',b.constraints),
    ...b.steps.flatMap((s,i)=>['',(i+1)+'. '+s.title+' · '+s.kind+' · '+s.owner,s.action,
      ...s.sources.map(r=>'Source '+key(r))]),
    ...section('Checks to run',b.checks),...section('Open questions',b.questions),''
  ].join('\n')
}

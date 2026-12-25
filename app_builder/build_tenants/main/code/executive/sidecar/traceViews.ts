// T-025 · A companion describes a camera in a verified application review.
// It carries no copy of the review and cannot be replayed as a private place.
import {z} from 'zod'
import {NamedView,preview} from '../../projects/views.ts'
import {gaps,problem} from '../../projects/state.ts'
import type {Review} from '../review.ts'
import {begin,type Trace} from '../trace/trace.ts'
import type {Verified} from './launcher.ts'

type Project=Pick<Verified,'workspace'|'sha'>
export const maxViewBytes=65536
const format='multiverse.trace-view/1'
const digest=z.string().regex(/^[0-9a-f]{64}$/)
const offset=z.number().min(-1e6).max(1e6)
const Companion=z.strictObject({
  format:z.literal(format),project:z.string(),sha:digest,application:z.string(),review:digest,
  view:NamedView.extend({x:offset,y:offset}).refine(v=>!/[\p{Cc}\p{Bidi_Control}]/u.test(v.name))
})
export type TraceView=z.infer<typeof Companion>

function checkSize(raw:string){
  if(new TextEncoder().encode(raw).length>maxViewBytes)throw Error('Choose a Trace view file up to 64 KiB.')
}

function checked({workspace,sha}:Project,review:Review,value:unknown):TraceView{
  const parsed=Companion.safeParse(value)
  if(!parsed.success)throw Error('Choose a valid Multiverse Trace view file.')
  const file=parsed.data
  if(file.project!==workspace.id||file.sha!==sha)
    throw Error('This view needs a different project or file version. Open the matching project first.')
  const matches=workspace.applications.flatMap(h=>h.reviews).filter(r=>r.id===file.review)
  if(matches.length!==1||matches[0]!==review||file.application!==review.brief.id)
    throw Error('Open the matching application and review before using this view.')
  const ref=file.view.selection
  if(problem(review.project,review.models,ref)||gaps(review.project,review.models,ref).length)
    throw Error('The exact record or its supporting evidence is unavailable in this review.')
  return file
}

export function previewTrace(project:Project,t:Trace,name:string){
  const view=preview(t.project,name)
  if(!view||/[\p{Cc}\p{Bidi_Control}]/u.test(view.name))
    throw Error('Select a record and use a single line of 1 to 64 characters for its name.')
  const file=checked(project,t.review,{format,project:project.workspace.id,sha:project.sha,
    application:t.review.brief.id,review:t.id,view})
  checkSize(JSON.stringify(file))
  return file
}

export function readTraceView(project:Project,review:Review,raw:string){
  checkSize(raw)
  let value:unknown
  try{value=JSON.parse(raw)}catch{throw Error('Choose a valid Multiverse Trace view file.')}
  return checked(project,review,value)
}

// Render from the reader's data. Do not invent an incoming edge, event or step.
export function visitTraceView(project:Project,review:Review,file:TraceView):Trace{
  const {selection,layer,x,y,zoom}=checked(project,review,file).view
  const {model,revision}=selection
  const t=begin(review,null)
  const view={...t.project.view,selection,active:{model,revision},layer,x,y,zoom}
  return {...t,project:{...t.project,kept:[],view}}
}

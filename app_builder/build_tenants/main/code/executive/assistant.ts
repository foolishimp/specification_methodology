// Conversation tools return data. File access and rendering belong to the caller.
import {z} from 'zod'
import {Model,Ref,content,findItem,findModel,key,pin,stamp} from '../projects/model.ts'
import {connections,createProject,gaps,search} from '../projects/state.ts'
import {scenario} from '../projects/play/scenario-run.ts'
import {compareReviews,type Packet,type Review} from './review.ts'

export function library(value:unknown):Model[]{
  const models=Model.array().parse(Array.isArray(value)?value:[value])
  if(new Set(models.map(m=>key(pin(m)))).size!==models.length)throw Error('Duplicate model revision.')
  return models
}

export function checkSources(review:Review,models:Model[]){
  for(const expected of review.models.slice(1)){
    const actual=findModel(models,pin(expected))
    if(!actual||content(actual)!==content(expected))throw Error('Missing or changed source '+key(pin(expected)))
  }
}

function browse(models:Model[]){
  const project=createProject('catalogue','Source catalogue')
  project.members=models.map(m=>({...pin(m),stamp:stamp(m)}))
  return project
}

export function lookup(models:Model[],query:string){
  return search(browse(models),models,query).map(({ref,item})=>({ref,title:item.title,kind:item.kind,basis:item.basis}))
}
export function inspect(models:Model[],target:Ref){
  const project=browse(models)
  const item=findItem(models,target)
  if(!item)throw Error('Missing source '+key(target))
  const issues=gaps(project,models,target)
  return {ref:target,owner:findModel(models,target)!.owner,
    item:issues.length&&item.basis==='derived'?{...item,summary:null}:item,
    issues,connections:connections(project,models,target)}
}

export function resume({review,previous}:Packet){
  const {brief,project}=review
  return {...brief,id:review.id,previous:review.previous,proposalId:brief.id,
    project:project.id,sources:project.members.slice(1),changes:previous?compareReviews(previous,review):[],
    status:'proposal',checksStatus:'Proposed checks. No outcomes or decisions inferred.',
    next:['Confirm the interpretation and any open questions with their owners.',
      'Use the exact review ID when revising from feedback. Keep the earlier directory.',
      'Inspect the separate receipt if intake was attempted. Do not infer a submission or retry.']}
}

const Edit=z.tuple([z.string(),z.string(),z.string()])
export function experiment(sample:string,edits?:unknown[]){
  const run=scenario(sample)
  if(!run)throw Error('Unknown sample '+sample)
  const fields=run.fields.map(({id,...field})=>({...field,node:JSON.parse(id)[0] as string}))
  const record=({results,steps,issues}:typeof run.baseline)=>({results,steps,issues})
  const base={sample,name:run.name,fields,baseline:record(run.baseline)}
  if(!edits)return base
  const values:Record<string,string>={}
  for(const [node,key,value] of Edit.array().min(1).parse(edits)){
    const id=JSON.stringify([node,key])
    const field=run.fields.find(f=>f.id===id)
    if(!field)throw Error('Unknown decimal field '+id)
    if(Object.hasOwn(values,id))throw Error('Duplicate edit '+id)
    if(field.maxLength!==undefined&&value.length>field.maxLength)throw Error('Input too long for '+id)
    values[id]=value
  }
  const trial=run.calculate(values)
  return {...base,edits,status:trial.issues.length?'issues':'calculated',trial:record(trial)}
}

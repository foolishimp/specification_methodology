import {files} from './files.mjs'
import {examples,retired} from '../examples.ts'
import {Model, content, findModel, key, pin} from '../model.ts'
import {Project, problem} from '../state.ts'
import type {Shelf} from '../storage.ts'
import {exampleWorld} from '../../world-models/index.ts'

function validate(source:unknown,data:unknown){
  const p=Project.safeParse(source)
  const m=Model.array().safeParse(data)
  if(!p.success||!m.success)return null
  const project=p.data, models=m.data
  if(!project.view.selection||models.length!==project.members.length||
    project.members.some(member=>!findModel(models,member)))return null
  const targets=[...project.kept,...project.trail.map(v=>v.selection),project.view.selection]
  if(targets.some(ref=>ref&&problem(project,models,ref)))return null
  return {project,models}
}

type Bundle=NonNullable<ReturnType<typeof validate>>
function bind(design:Bundle|null,link:typeof files[number]['scenario']){
  if(!link)return link
  const data=validate(link.project,link.models)
  if(!design||!data||design.project.id===data.project.id||
    data.project.members.some(m=>design.project.members.some(p=>key(m)===key(p))))return null
  if(link.sample){
    try{
      if(JSON.stringify(exampleWorld(link.sample))!==JSON.stringify(link.inputs))return null
    }catch{return null}
  }
  return {data,sample:link.sample,token:link.token}
}

export const starters=files.map(({key,question,provenance,project,models=examples,retained,scenario})=>{
  const data=validate(project,models)
  const earlier=retained.map(r=>validate(r.project,r.models))
  return {key,question,provenance,title:data?.project.name??'Unavailable example',data,earlier,scenario:bind(data,scenario)}
})
export type Starter=typeof starters[number]

const prefix=(starter:Starter)=>'starter.'+starter.key+'.'
function sources(project:Project){
  // Former library models could be added one at a time, even to a blank project.
  const library=project.members.flatMap(member=>findModel(retired,member)??[])
  const entry=starters.find(s=>project.id.startsWith(prefix(s)))
  if(!entry)return library
  // A copy might contain extra members. Only whole publications can supply
  // the starter's private sources. Never complete a set with a newer revision.
  const bundles=[entry.data,...entry.earlier].filter(data=>data?.project.members.every(source=>
    project.members.some(member=>key(member)===key(source)&&member.stamp===source.stamp)))
  return [...library,...bundles.flatMap(bundle=>bundle?.models??[])]
}

function collision(model:Model,shelf:Shelf){
  const target=pin(model)
  const current=shelf.catalog.filter(m=>key(pin(m))===key(target))
  if(current.length>1||current.length===1&&content(current[0])!==content(model)||
    shelf.issues.some(issue=>issue.startsWith('multiverse.v1.model.'+key(target)+' · ')))
    return model.id+' · Rev '+model.revision+' conflicts with a local record. Try the starter in a clean browser profile.'
}

type Scenario={data:Bundle,sample?:string,error?:never}|{error:string,data?:never}
export function scenarioFor(project:Project,shelf:Shelf):Scenario|undefined{
  const entry=starters.find(s=>project.id.startsWith(prefix(s)))
  if(!entry||entry.scenario===undefined)return
  const link=entry.scenario
  if(!link||!entry.data||!project.id.startsWith(prefix(entry)+link.token+'.')||
    project.members.length!==entry.data.project.members.length||sources(project).length!==project.members.length||
    project.members.some(m=>!findModel(shelf.catalog,m)))
    return {error:'Scenario unavailable. Check the original design and its source revisions.'}
  if(link.data.models.some(m=>collision(m,shelf)))
    return {error:'Scenario unavailable. A source conflicts with this library. Try a clean profile.'}
  return {data:link.data,sample:link.sample}
}

// Never expose bundled revisions in the global picker or repair unrelated imports.
export function forProject(shelf:Shelf,project:Project):Shelf{
  const catalog=[...shelf.catalog], issues=[...shelf.issues]
  for(const model of sources(project)){
    const issue=collision(model,shelf)
    if(issue)issues.push(issue)
    else if(!findModel(catalog,pin(model)))catalog.push(model)
  }
  return {...shelf,catalog,issues}
}

export function startCopy(starter:string,id:string,shelf:Shelf){
  const entry=starters.find(s=>s.key===starter)
  if(!entry?.data)return {error:'This starter could not be verified. Choose another investigation.'}
  for(const model of entry.data.models){
    const error=collision(model,shelf)
    if(error)return {error}
  }
  const token=entry.scenario?entry.scenario.token+'.':''
  const project={...entry.data.project,id:prefix(entry)+token+id}
  if(shelf.projects.some(p=>p.id===project.id))return {error:'That copy already exists. Start again for a new copy.'}
  return {project}
}

// The library does not yet know the pins of an unsaved copy.
export function importConflict(project:Project,text:string){
  const models=sources(project)
  if(!models.length)return
  let data:unknown
  try{data=JSON.parse(text)}catch{return} // Storage reports malformed files.
  const incoming=Model.array().safeParse(Array.isArray(data)?data:[data])
  if(incoming.success){
    for(const model of incoming.data){
      const issue=collision(model,{catalog:models,issues:[],projects:[]})
      if(issue)return issue
    }
  }
}

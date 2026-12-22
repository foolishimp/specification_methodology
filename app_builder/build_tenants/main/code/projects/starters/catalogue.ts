import chain from '../../../../../examples/build-chain/project.json' with {type:'json'}
import chainModels from '../../../../../examples/build-chain/models.json' with {type:'json'}
import recovery from '../../../../../examples/project-recovery/project.json' with {type:'json'}
import recoveryModels from '../../../../../examples/project-recovery/models.json' with {type:'json'}
import roadmap from '../../../../../examples/roadmap/project.json' with {type:'json'}
import roadmapModels from '../../../../../examples/roadmap/models.json' with {type:'json'}
import work from '../../../../../examples/workstreams/project.json' with {type:'json'}
import workModels from '../../../../../examples/workstreams/models.json' with {type:'json'}
import {examples} from '../examples.ts'
import {Model, content, findModel, key, pin} from '../model.ts'
import {Project, createProject, problem, update} from '../state.ts'
import type {Shelf} from '../storage.ts'

// The original two models have no project file. Use the ordinary visit operations.
function investigation(){
  let project=createProject('stdo','STDO investigation')
  for(const model of examples)project=update(project,examples,{type:'add',pin:pin(model)}).project
  return update(project,examples,{type:'select',ref:{model:'stdo-method',revision:'1',item:'work-authority'}}).project
}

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

export const starters=[
  {key:'chain',title:'The build chain',question:'Can replay change a saved project?',data:validate(chain,chainModels)},
  {key:'stdo',title:'STDO investigation',question:'Who can authorise a task to start?',data:validate(investigation(),examples)},
  {key:'recovery',title:'Project recovery',question:'Why did the trail return without the evidence?',data:validate(recovery,recoveryModels)},
  {key:'roadmap',title:'Multiverse roadmap',question:'Which modules support a shortcut for Back?',data:validate(roadmap,roadmapModels)},
  {key:'workstreams',title:'Parallel work',question:'What does the canvas team need from others?',data:validate(work,workModels)}
] as const
export type Starter=typeof starters[number]

const prefix=(starter:Starter)=>'starter.'+starter.key+'.'
function sources(project:Project){
  const data=starters.find(s=>project.id.startsWith(prefix(s)))?.data
  if(!data||!data.project.members.every(source=>project.members.some(
    member=>key(member)===key(source)&&member.stamp===source.stamp)))return []
  return data.models
}

function collision(model:Model,shelf:Shelf){
  const target=pin(model)
  const current=shelf.catalog.filter(m=>key(pin(m))===key(target))
  if(current.length>1||current.length===1&&content(current[0])!==content(model)||
    shelf.issues.some(issue=>issue.startsWith('multiverse.v1.model.'+key(target)+' · ')))
    return model.id+' · Rev '+model.revision+' conflicts with a local record. Try the starter in a clean browser profile.'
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
  const project={...entry.data.project,id:prefix(entry)+id}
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

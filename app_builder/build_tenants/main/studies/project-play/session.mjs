import {session} from './visits.mjs'
import {Project} from '../../code/projects/state.ts'
import {Model,findModel} from '../../code/projects/model.ts'
import {compile} from '../../code/simulation/continuous/models/index.ts'
import {simulate} from '../../code/simulation/continuous/simulation/index.ts'
import source from '../../../../examples/build-chain/project.json' with {type:'json'}
import publications from '../../../../examples/build-chain/models.json' with {type:'json'}
import g7 from '../../parallel/g7-v3.json' with {type:'json'}

const project = Project.parse(source)
const catalogue = publications.map(p=>Model.parse(p))
const models = project.members.map(pin=>{
  const model=findModel(catalogue,pin)
  if (!model) throw Error('Missing or changed publication '+pin.model)
  return model
})
const {format} = g7
export const projects = {name:project.name, models, trade:g7.application, inputs:g7.publications}
export const itemId = (model,item)=>model.id+'@'+model.revision+'/'+item.id
export const roles = {record:'Record inspector',controller:'Controller',desk:'Risk desk',observer:'P&L observer'}

export function openCatalogue(subject) {
  if (!models.some(m=>m.items.some(i=>itemId(m,i)===subject))) throw Error('Unavailable project item')
  const {plan}=compile({format,publications:models,application:null,inputs:null})
  const history={subject,trial:null,branch:null,roles:['record'],publications:plan.publications}
  return session(history,project.id,'record',null,subject,{format,roles,validTime})
}

let executed=0
export const simulations=()=>executed

export function runTrade(role='record',position=1352) {
  if (!Object.hasOwn(roles,role) || !validTime(position)) throw Error('Unsupported reading')
  const row=g7.trials.find(t=>t.trial==='baseline')
  const {plan}=compile({format,publications:g7.publications,application:{...g7.application,rule:'hard'},inputs:{...g7.inputs,...row}})
  const {history}=simulate({format,plan,commands:g7.commands})
  executed++
  return session(history,g7.application.id,role,position,'close',{format,roles,validTime})
}
const validTime=t=>Number.isInteger(t)&&t>=1320&&t<=g7.inputs.through

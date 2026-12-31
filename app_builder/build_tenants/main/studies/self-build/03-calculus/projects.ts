import {sha} from '../../navigation-calculus-5/catalogue.mjs'
import {initial,transition,type Command,type Host,type Message} from '../../../code/projects/host.ts'
import {findModel,Model} from '../../../code/projects/model.ts'
import {Project,problem} from '../../../code/projects/state.ts'
import * as proxy from '../../../code/executive/sidecar/protocol.ts'
import {investigation} from '../../../code/executive/sidecar/investigation.ts'
import type {Atom,Grant,Outcome} from './language.ts'

export type Seed = {receiver:'projects',project:Project,models:Model[]}
export type Projects = {host:Host,session:proxy.State,spent:boolean}
export type Effect = Command|proxy.Command
export type ProjectResult = {projects:Projects,stop?:string,messages:(Message|proxy.Message)[],effects:Effect[]}

// The initial observation starts after loading and resuming a private project.
export function reopen(seed:Seed):Projects{
  const project=Project.parse(seed.project)
  const catalog=Model.array().parse(seed.models)
  if(project.members.some(m=>!findModel(catalog,m)))throw Error('stale member')
  for(const v of [project.view,...project.trail]){
    if(v.selection&&problem(project,catalog,v.selection))throw Error('invalid mapping')
  }
  const shelf={catalog,projects:[project],issues:[]}
  const host=transition(transition(initial,{type:'loaded',shelf}),{type:'resume',project})
  return {host,session:proxy.initial,spent:false}
}

export function projectStep(s:Projects,a:Atom,grant:Grant,outcome?:Outcome):ProjectResult{
  const {host,session}=s
  const project=host.project!
  const stop=(why:string):ProjectResult=>({projects:s,stop:why,messages:[],effects:[]})
  if(host.pending||host.uncertain)return stop('reconcile original request')
  if(a.op==='back'||a.op==='save'){
    if(a.op==='back'&&!project.trail.length)return stop('empty trail')
    const message:Message=a.op==='back'?{type:'navigate',msg:{type:'back'}}:{type:'save'}
    const next=transition(host,message)
    const result:ProjectResult={projects:{...s,host:next},messages:[message],effects:next.commands}
    if(a.op==='back')return result
    const command=next.pending
    if(command?.kind!=='save')return {...result,stop:'save unavailable'}
    if(!outcome||outcome.id!==command.id||outcome.commandSha256!==sha(JSON.stringify(command)))
      return {...result,stop:'unmatched outcome'}
    const receipt:Message={type:'receipt',command,receipt:{status:outcome.status,message:outcome.message}}
    const after=transition(next,receipt)
    return {projects:{...s,host:after},messages:[message,receipt],effects:[...next.commands,...after.commands],
      ...(outcome.status==='completed'?{}:{stop:outcome.status})}
  }

  // The connection is a fixture. No broker, disclosure or execution here.
  const consent=grant.consent
  let message:proxy.Message
  switch(a.op){
    case 'share':case 'show':{
      if(!consent||a.id!==consent.id)return stop('no consent')
      const point=investigation(project,host.shelf.catalog)
      if(!point||JSON.stringify(project)!==JSON.stringify(consent.project)||
        JSON.stringify(proxy.Point.parse(point))!==JSON.stringify(consent.point))return stop('stale consent')
      if(a.op==='share'){
        if(s.spent)return stop('consumed')
        message={type:'share',id:a.id,point}
      }else{
        if(consent.index!==a.index||!point.evidence[a.index])return stop('ungranted citation')
        if(session.active?.id!==a.id||session.active.phase!=='waiting')return stop('inactive share')
        message={type:'observe',id:a.id,index:a.index,show:true}
      }
      break
    }
    case 'withdraw':message={type:'withdraw'};break
    case 'returnCitation':message={type:'back'};break
    default:return stop('unsupported receiver')
  }
  const {state,command}=proxy.transition(session,message)
  if(state===session)return stop('inactive share')
  return {projects:{host,session:state,spent:true},messages:[message],
    effects:command?[proxy.Command.parse(command)]:[]}
}

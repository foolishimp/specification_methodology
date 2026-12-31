import {z} from 'zod'
import {initial,subject,transition,projection} from '../../navigation-calculus-5/navigation.mjs'
import {atlas,pathKey} from '../../navigation-calculus-5/geometry.mjs'
import {machineView} from '../../navigation-calculus-5/runtime.mjs'
import {reading} from '../../navigation-calculus-5/presentation.mjs'
import {fresh,capturePin,resolvePin,openPin} from '../../navigation-calculus-5/workspace.mjs'
import type {Atom} from './language.ts'

type Node = {id:string,revision:string,source:string,children:{id:string,ref:string}[],
  links:{id:string,to:string}[],machine?:string}
export type Dataset = {revision:string,root:string,nodes:Record<string,Node>}
type Visit = {surface:string,pick:string|null,path:{surface:string,pick:string}[],overlay:string,
  cases:Record<string,unknown>,via:unknown,focus:string,x:number,y:number,z:number}
type Navigation = {visit:Visit,back:Visit[],positions:Record<string,{x:number,y:number}>,kept:Visit[]}
type Pin = {frame:string,pick:string|null,x:number,y:number,z:number,
  overlay:string,cases:Visit['cases'],edge:string|null}
export type Lab = {nav:Navigation,drawing:'Terrain'|'Process'|'Operations',
  hud:{current:ReturnType<typeof fresh>,layouts:never[],pins:Pin[]}}
export const startLab=(d:Dataset):Lab=>({
  nav:initial(d),drawing:'Terrain',hud:{current:fresh(),layouts:[],pins:[]}
})
const Answer=z.looseObject({kind:z.enum(['formal','observed','simulated','assumed','derived','interpreted','missing']),
  value:z.string(),source:z.string().min(1),standing:z.string().min(1),gap:z.string()})

function observe(d:Dataset,s:Lab){
  const v=s.nav.visit, n:Node=subject(d,v)
  const machine=machineView(d,v,n)
  const answer=Answer.parse(projection(d,v,n))
  return {id:n.id,revision:n.revision,source:n.source,visit:v,answer,
    controls:machine?.values??null,context:machine?.context??null,
    mark:reading(d,v,n,s.drawing),drawing:s.drawing}
}

function sites(d:Dataset,s:Lab):{id:string,ref:string,u:number,v:number}[]{
  const world=atlas(d,s.nav.positions)
  const frame=world.frames.get(pathKey(s.nav.visit.path))
  if(!frame||frame.id!==s.nav.visit.surface)throw Error('invalid frame')
  return frame.sites.map(({id,ref,u,v}:{id:string,ref:string,u:number,v:number})=>({id,ref,u,v}))
}

export type LabMessage =
  | {type:'find'|'follow',id:string}
  | {type:'select',pick:string}
  | {type:'pan'|'move',x:number,y:number}
  | {type:'zoom',z:number}
  | {type:'pivot',view:'map'|'list'}
  | {type:'overlay',value:string}
  | {type:'draw',drawing:Lab['drawing']}
  | ({type:'seek'|'branch'} & Record<string,string|number|boolean>)
  | {type:'back'}
  | {type:'pin',pin:Pin}
  | {type:'visitPin',index:number}
export type LabResult = {lab:Lab,stop?:string,message?:LabMessage,
  observation?:ReturnType<typeof observe>,hits?:ReturnType<typeof sites>,
  pin?:ReturnType<typeof resolvePin>}
export function labStep(d:Dataset,s:Lab,a:Atom):LabResult{
  const v=s.nav.visit
  const stop=(reason:string):LabResult=>({lab:s,stop:reason})
  const send=(message:LabMessage):LabResult=>({
    lab:{...s,nav:transition(d,s.nav,message)},message
  })
  switch(a.op){
    case 'find':
    case 'follow': {
      if(!Object.hasOwn(d.nodes,a.id))return stop('unknown target')
      if(d.nodes[a.id].revision!==a.revision)return stop('stale target')
      if(a.op==='find')return send({type:'find',id:a.id})
      const n:Node=subject(d,v)
      if(!n.links.some(l=>l.id===a.edge&&l.to===a.id))return stop('invalid mapping')
      return send({type:'follow',id:a.edge})
    }
    case 'choose':{
      const hits=sites(d,s).filter(p=>p.ref===a.ref)
      if(!hits.length)return stop('no match')
      if(a.pick===null)return {...stop('cancelled'),hits}
      if(a.pick===undefined&&hits.length!==1)return {...stop('choose one'),hits}
      const pick=a.pick??hits[0].id
      if(!hits.some(p=>p.id===pick))return stop('invalid mapping')
      return {...send({type:'select',pick}),hits}
    }
    case 'pan':case 'move':return send({type:a.op,x:a.x,y:a.y})
    case 'zoom':return send({type:'zoom',z:a.z})
    case 'pivot':return send({type:'pivot',view:a.view})
    case 'overlay':return send({type:'overlay',value:a.value})
    case 'draw':return {lab:{...s,drawing:a.drawing},message:{type:'draw',drawing:a.drawing}}
    case 'seek':case 'branch':return send({type:a.op,...a.changes})
    case 'back':return s.nav.back.length?send({type:'back'}):stop('empty trail')
    case 'read':{
      const observation=observe(d,s)
      const {kind,gap}=observation.answer
      if(a.require&&(kind!==a.require||gap))return {...stop('unsupported claim'),observation}
      return {lab:s,observation}
    }
    case 'pin':{
      if(s.hud.pins.length>=20)return stop('pin limit')
      const pin=capturePin(v)
      const hud={...s.hud,pins:[...s.hud.pins,pin]}
      return {lab:{...s,hud},message:{type:'pin',pin},pin:resolvePin(d,atlas(d,s.nav.positions),pin)}
    }
    case 'visitPin':{
      const pin=s.hud.pins[a.index]
      if(!pin)return stop('unknown pin')
      return {lab:{...s,nav:openPin(d,atlas(d,s.nav.positions),s.nav,pin)},message:{type:'visitPin',index:a.index}}
    }
    default:return stop('unsupported receiver')
  }
}

import {createRuntime,type World} from '../world-core.ts'
import {measures} from './measures.ts'
import {models} from './installed.mjs'
import {worlds} from '../projects/starters/files.mjs'

export {legacyWorld,legacyTrace} from './legacy.ts'
export const runtime=createRuntime([measures,...models])
export const defaultKind='measure@1/measure'

const samples=new Map<string,World>()
export const examples=worlds.flatMap(({inputs,label})=>{
  const w=runtime.World.safeParse(inputs)
  if(!w.success||!w.data.name.trim()||samples.has(w.data.id))return []
  const {id}=w.data
  samples.set(id,w.data)
  return label?[{id,label}]:[]
})
export function exampleWorld(example:string,id=example){
  const sample=samples.get(example)
  if(!sample)throw Error('Unknown example '+example)
  return {...structuredClone(sample),id}
}
// Existing study callers use these two fixture names.
export const sampleWorld=(id='delivery')=>exampleWorld('settlement',id)
export const alternateWorld=(id='shipment')=>exampleWorld('shipment',id)

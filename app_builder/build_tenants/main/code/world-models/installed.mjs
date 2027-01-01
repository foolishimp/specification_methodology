// Only this local allowlist can select code. An example supplies data, never a
// path or an implementation. Include dependencies of each installed model.
import {worlds} from '../projects/starters/files.mjs'
import {WorldShape} from '../world-core.ts'
const selected=new Set(worlds.flatMap(({inputs})=>{
  const world=WorldShape.safeParse(inputs)
  return world.success?world.data.nodes.map(n=>n.kind.split('/')[0]):[]
}))
// The oil calculator has two external port types, even if disconnected.
if(selected.has('oil@1')){selected.add('settlement@1');selected.add('energy@1')}
export const providers=[
  ['settlement','settlement'],['energy','production'],['manufacturing','production'],
  ['oil','oil'],['creature','creature']
].filter(([name])=>selected.has(name+'@1'))

export const models=await Promise.all(providers.map(async ([name,file])=>
  (await import('./'+file+'.ts'))[name]))

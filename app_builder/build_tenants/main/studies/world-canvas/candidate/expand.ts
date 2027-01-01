import {assemble,placements,type App} from './machine.ts'

// Layer the selected outputs by dependency depth. Coordinates are presentation only.
export function expand(app:App) {
  const {world,routes}=assemble(app)
  const nodes=new Map(world.nodes.map(n=>[n.id,n]))
  const depth=new Map<string,number>()
  function include(id:string):number {
    if (!depth.has(id)) depth.set(id,1+Math.max(-1,...nodes.get(id)!.inputs.map(include)))
    return depth.get(id)!
  }
  world.outputs.forEach(include)
  const columns=new Map<number,string[]>()
  for(const [id,d] of depth) {
    if(!columns.has(d))columns.set(d,[])
    columns.get(d)!.push(id)
  }
  return [...columns].flatMap(([d,column])=>column.map((id,i)=>{
    const {name,inputs}=nodes.get(id)!
    const route=routes[id],path=placements(app,route)
    return {id,inputs,name,route,unit:path[0],trail:path.map(u=>u.name).join(' › '),
      x:d*296,y:(i-(column.length-1)/2)*112}
  }))
}

import {assemble,type App} from './machine.ts'

// Layer the selected outputs by dependency depth. Coordinates are presentation only.
export function expand(app:App) {
  const {world,address}=assemble(app)
  const nodes=new Map(world.nodes.map(n=>[n.id,n]))
  const owners=new Map(app.units.flatMap(u=>Object.values(address[u.id]).map(id=>[id,u] as const)))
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
    return {id,inputs,name,unit:owners.get(id)!,x:d*296,y:(i-(column.length-1)/2)*112}
  }))
}

import {describe,evaluateWorld,examples,exampleWorld,nodeUnit,validateFields} from '../../world.ts'

// The registry selects an installed calculation. The caller supplies only decimal edits.
export function scenario(sample:string){
  if(!examples.some(e=>e.id===sample))return null
  const world=exampleWorld(sample)
  const inputs=world.nodes.map(node=>{
    const decimals=describe(node.kind).fields.filter(f=>f.type==='decimal')
    const fields=decimals.map(f=>({
      id:JSON.stringify([node.id,f.key]),key:f.key,maxLength:f.maxLength,
      name:decimals.length===1?node.name:node.name+' · '+f.label,
      unit:node.inputs.length?f.label:nodeUnit(node),
      value:node.basis==='unknown'?'':node.params[f.key]
    }))
    return {node,fields}
  })
  function calculate(edits:Record<string,string>){
    const errors=new Map<string,string>()
    const nodes=inputs.map(({node,fields})=>{
      if(!fields.some(f=>Object.hasOwn(edits,f.id)))return node
      const trial={...node,params:{...node.params},basis:'assumed' as const,
        claim:'Temporary trial input',source:'Scenario'}
      let missing=false
      for(const f of fields){
        const value=(edits[f.id]??f.value).trim()
        trial.params[f.key]=value
        if(!value)missing=true
      }
      if(missing)return {...trial,basis:'unknown' as const}
      const issue=validateFields(trial)
      if(issue)for(const f of fields)errors.set(f.id,issue)
      return trial
    })
    const trace=evaluateWorld({...world,nodes})
    const results=world.outputs.map(id=>trace.steps.find(s=>s.id===id)??
      {id,name:id,status:'blocked',value:'Unavailable'})
    const steps=trace.steps.filter(s=>s.inputs.length&&!world.outputs.includes(s.id))
    return {results,steps,errors,issues:trace.issues}
  }
  return {name:world.name,fields:inputs.flatMap(i=>i.fields),baseline:calculate({}),calculate}
}

import {z} from 'zod'

// One non-preemptive execution lane, exclusive resources and one mandatory
// prerequisite per waiter. Input order is the ready queue's tie breaker.
const key=z.string().regex(/^[A-Za-z][A-Za-z0-9._-]{0,35}$/)
const resources=key.array().max(32)
const wait=z.discriminatedUnion('kind',[
  z.strictObject({kind:z.literal('resource'),key}),
  z.strictObject({kind:z.literal('reply'),key}),
  z.strictObject({kind:z.literal('person'),key,elapsed:z.int().min(0),limit:z.int().positive()})
])
const task=z.strictObject({
  id:key,state:z.enum(['ready','running','waiting','interrupted','completed']),
  holds:resources.default([]),wait:wait.optional()
})
const Snapshot=z.strictObject({resources,tasks:task.array().min(1).max(32)})
export type Task=z.input<typeof task>
type Edge={from:string,to:string,kind:'resource'|'reply',key:string}

function cycles(edges:Edge[]){
  const next=new Map(edges.map(edge=>[edge.from,edge]))
  const visited=new Set<string>(),loops:Edge[][]=[]
  for(const first of edges){
    const path:Edge[]=[],offset=new Map<string,number>()
    let edge:Edge|undefined=first
    while(edge&&!visited.has(edge.from)){
      visited.add(edge.from)
      offset.set(edge.from,path.length)
      path.push(edge)
      edge=next.get(edge.to)
    }
    if(!edge)continue
    const start=offset.get(edge.from)
    if(start!==undefined)loops.push(path.slice(start))
  }
  return loops
}

export function schedule(input:unknown){
  const {tasks,resources}=Snapshot.parse(input)
  const byId=new Map(tasks.map(t=>[t.id,t]))
  if(byId.size!==tasks.length||new Set(resources).size!==resources.length)throw Error('Duplicate scheduler identity')
  const owners=new Map<string,string>()
  for(const t of tasks){
    if((t.state==='waiting')!==!!t.wait)throw Error('Wait and task state disagree')
    for(const resource of t.holds){
      if(!resources.includes(resource)||owners.has(resource)||t.state==='completed')
        throw Error('Unverified exclusive holder for '+resource)
      owners.set(resource,t.id)
    }
  }
  const ready:string[]=[],edges:Edge[]=[],timeouts:string[]=[]
  let running:string|null=null
  for(const {id,state,wait} of tasks){
    if(state==='running'){
      if(running!==null)throw Error('Only one task may run at once')
      running=id
    }
    if(state==='ready')ready.push(id)
    if(!wait)continue
    const {kind,key}=wait
    switch(kind){
      case 'person':
        if(wait.elapsed>=wait.limit)timeouts.push(id)
        break
      case 'resource':{
        if(!resources.includes(key))throw Error('Unknown required resource')
        const to=owners.get(key)
        if(to)edges.push({from:id,to,kind,key})
        else ready.push(id)
        break
      }
      case 'reply':
        if(!byId.has(key)||byId.get(key)?.state==='completed')throw Error('Missing active reply producer')
        edges.push({from:id,to:key,kind,key})
        break
    }
  }
  return {running,ready,next:running??ready[0]??null,edges,cycles:cycles(edges),timeouts}
}

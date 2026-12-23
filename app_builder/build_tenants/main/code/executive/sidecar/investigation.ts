// Deliberately independent of view, search, saved trail, labels and bookmarks.
import {content,findItem,findModel,key,linkKey,type Model} from '../../projects/model.ts'
import {connectionPlace,connections,problem,type Project} from '../../projects/state.ts'
import type {Point} from './protocol.ts'

export async function fingerprint(project:Project,catalog:Model[]){
  if(!project.members.length)return null
  const members=[]
  for(const member of project.members){
    const model=findModel(catalog,member)
    if(!model)return null
    members.push(content(model))
  }
  const bytes=new TextEncoder().encode(JSON.stringify([project.format,project.id,members.sort()]))
  const hash=await crypto.subtle.digest('SHA-256',bytes)
  return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
}

export function investigation(project:Project,catalog:Model[]):Point|null{
  const ref=project.view.selection
  if(!ref||problem(project,catalog,ref))return null
  const item=findItem(catalog,ref)
  if(!item?.evidence.length)return null
  const from=project.trail.at(-1)
  const origin=from?.selection
  let via:Point['via']=null
  if(origin&&from&&!problem(project,catalog,origin)){
    // Inspector identifies a particular edge. The map groups the published
    // neighbours by target and activates its first connection in that order.
    const edges=connections(project,catalog,origin).filter(e=>!e.problem&&key(e.ref)===key(ref))
    const edge=from.focus==='node-'+key(ref)?edges[0]:
      edges.find(e=>from.focus===connectionPlace(ref,e.direction,e.link))
    if(edge)via={origin,title:findItem(catalog,origin)!.title,label:edge.link.label,
      key:JSON.stringify([key(origin),edge.direction,linkKey(edge.link)])}
  }
  return {workspace:'projects',ref,title:item.title,summary:item.summary,basis:item.basis,
    evidence:item.evidence,via}
}

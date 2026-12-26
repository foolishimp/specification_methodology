import { copy, permittedRelations, readAnswer } from './model.ts';
import type { Gap } from './model.ts';
export type SystemEdge = {from:string;to:string;type:string;label:string;event?:string};
export type SystemNode = {id:string;label:string};
export type SystemView = {anchor:string;path:string[];current:string|null;nodes:SystemNode[];edges:SystemEdge[];gaps:Gap[]};

/** Inspect explicit paths without changing the visit's selected event. */
export function inspectSystems(value:unknown,anchor:string,requestedPath:string[]=[]):SystemView {
  const a=readAnswer(value), nodes:SystemNode[]=[],edges:SystemEdge[]=[],gaps:Gap[]=[];
  const add=(id:string,label=id)=>{if(!nodes.some(n=>n.id===id))nodes.push({id,label});};
  let roots:string[]=[];
  if(a.publications) {
    for(const p of a.publications)for(const item of p.items)add(`${p.id}@${p.revision}/${item.id}`,item.title??item.id);
    if(!nodes.some(n=>n.id===anchor))return {anchor,path:[],current:null,nodes:[],edges:[],gaps:[{code:'subject-unavailable',message:'Pinned subject unavailable'}]};
    for(const p of a.publications)for(const r of p.links) {
      const from=`${p.id}@${p.revision}/${r.from}`,to=`${r.to.model}@${r.to.revision}/${r.to.item}`;
      if(nodes.some(n=>n.id===from))edges.push({from,to,type:'descriptive',label:r.label??r.kind??'relationship'});
    }
    roots=[anchor];gaps.push({code:'typed-relations-unavailable',message:'Catalogue supports pinned inspection and explicit paths; typed owner, producer and part relationships are unavailable'});
  } else {
    if(!(a.facts??[]).some(f=>f.id===anchor))return {anchor,path:[],current:null,nodes:[],edges:[],gaps:[{code:'subject-unavailable',message:'Selected event unavailable'}]};
    // A relation's event is its disclosure support, never its graph endpoint.
    const relations=permittedRelations(a).filter(r=>r.event===anchor);
    for(const r of relations){add(r.from);add(r.to);edges.push({from:r.from,to:r.to,type:r.type,label:r.type,event:r.event});}
    roots=[...new Set(relations.filter(r=>r.type==='producer').map(r=>r.from))];
    if(!roots.length){roots=[...new Set(relations.map(r=>r.from))];gaps.push({code:'producer-unavailable',event:anchor,message:'Producer relationship unavailable'});}
    if(!relations.some(r=>r.type==='part'))gaps.push({code:'parts-unavailable',event:anchor,message:'Part relationships unavailable'});
  }
  const path:string[]=[];
  const requested=requestedPath.length?requestedPath:(roots.length===1?[roots[0]]:[]);
  if(!requested.length&&roots.length>1)gaps.push({code:'ambiguous-root',message:'Choose an explicit permitted root'});
  for(const id of requested) {
    const previous=path.at(-1);
    if(path.includes(id)){gaps.push({code:'cycle',message:'Path revisits a node; expansion stopped'});break;}
    if(!nodes.some(n=>n.id===id)){gaps.push({code:'target-unavailable',message:'Pinned path target unavailable'});break;}
    if(previous?!edges.some(e=>e.from===previous&&e.to===id):!roots.includes(id)) {
      gaps.push({code:'path-unavailable',message:'Requested path has no permitted relationship'});break;
    }
    path.push(id);
  }
  return copy({anchor,path,current:path.at(-1)??null,nodes,edges,gaps});
}

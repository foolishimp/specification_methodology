import {digest,grid} from './grid.mjs'

// Only ingest uses Builder's positional f/s keys. Keep the full source identity
// independent of list order and a revision even when a heading's text changes.
export function catalogue(run,previous=[]) {
  const stored=new Map(previous.map(p=>[p.id,p]))
  const occupied=new Set(previous.map(p=>p.x+','+p.y))
  const counts=new Map()
  for(const frame of run.frames)for(const term of frame.inputs)
    counts.set(term.ref,(counts.get(term.ref)??0)+1)
  const nextSlot=new Map()
  function place(row,start){
    const made=stored.get(row.id)
    if(made)return {...row,x:made.x,y:made.y}
    let n=nextSlot.get(start)??0,x,y
    do{x=start+n%4;y=Math.floor(n++/4)}while(occupied.has(x+','+y))
    occupied.add(x+','+y)
    nextSlot.set(start,n)
    return {...row,x,y}
  }
  return [
    ...run.frames.map(f=>place({id:'frame-'+digest([f.title,f.role]),title:f.title,
      group:f.role,skin:'manufacturing',label:f.role+' · '+f.inputs.length+' sections',
      source:digest(f.inputs.map(({file,section,term})=>[file,section,term]))},0)),
    ...run.sections.map((s,i)=>place({id:'section-'+digest([s.file,s.title]),title:s.title,
      group:s.file,skin:'assembly',label:(counts.get(s.id)??0)+' references',source:s.sha},5))
  ]
}

export function staticSource(places) {
  const index=grid(places)
  const root={subject:'builder/window',trial:null,branch:null}
  const history={...root,roles:['record'],publications:[{id:'builder',owner:'Multiverse',definitions:['window']}]}
  return {root,work:index.work,at(position){
    if(position!==null)throw Error('Static catalogue')
    return {index,history}
  }}
}

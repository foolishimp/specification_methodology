import {useState} from 'react'
import {read} from './workspace.mjs'
import {scene} from '../../code/observation/editor.mjs'
import policy from '../../design/editor/controls.json' with {type:'json'}

// An address belongs to one open project. Saved layouts supply the project
// cut separately. Neither navigation nor recall replaces the user's draft.
export function position(s){
  const {app,unit,cursor,event}=read(s)
  return {app:app.id,revision:app.revision,unit:unit?.id??null,cursor:cursor??null,
    event:event?.id??null,view:s.view,plan:s.plan,expanded:!!s.expanded}
}
export function resolvePosition(s,address,reader){
  reader.check()
  const {app:id,cursor,unit,view,plan,expanded}=address
  if(!scene(s).app(id))throw Error('Application unavailable')
  const next={...s,active:id,playing:false,view,plan,expanded,
    cursors:{...s.cursors,[id]:cursor},selected:{...s.selected,[id]:unit}}
  const observed=position(next),{record,event}=read(next)
  const exact=observed.revision===address.revision&&observed.unit===unit&&observed.event===address.event&&
    (!cursor||!!event&&record.app.id===id)&&(!address.path?.length||validPath(next,address))&&
    (!address.pose?.canvas||resolveCanvas(scene(next),address.pose.canvas))
  if(!policy.rules.return[exact?'exact':'unresolved'])throw Error('The original revision or occurrence is unavailable')
  return next
}
export function resolveCanvas(source,{path,app,revision}){
  const owner=source.owner(path[0])
  if(!owner||owner.id!==app||owner.revision!==revision)return
  let u=source.unit(path[0])
  const chain=[u]
  for(const id of path.slice(1)){
    u=u.model.composition?.units.find(x=>x.id===id)
    if(!u)return
    chain.push(u)
  }
  return {owner,chain,unit:u,key:path.join('/')}
}
function validPath(s,{path,rootRevision,rootApp,rootAppRevision}){
  const hit=resolveCanvas(scene(s),{path,app:rootApp,revision:rootAppRevision})
  return !!hit&&hit.chain[0].model.revision===rootRevision
}

export function capture(s,pose,current,question,focus){
  const {unit,app}=read(s)
  const scope=pose.canvas&&resolveCanvas(scene(s),pose.canvas)
  const chain=[...scope?.chain??[],...current?.path??[]]
  const root=chain[0],owner=root&&scene(s).owner(root.id)
  return {...position(s),pose,question,focus,title:chain.map(u=>u.name).join(' › ')||unit?.name||app.name,
    path:chain.map(u=>u.id),rootRevision:root?.model.revision,
    rootApp:owner?.id,rootAppRevision:owner?.revision}
}
const key=({focus,...v})=>JSON.stringify(v)
function push(trail,origin){
  if(trail.length&&key(trail.at(-1))===key(origin))return trail
  return [...trail.slice(1-policy.rules.historyLimit),origin]
}

export function useVisits(initial,here,restore){
  const [trail,setTrail]=useState(initial?.trail??[])
  const [kept,setKept]=useState(initial?.kept??[])
  const [issue,report]=useState('')
  const pin=initial?.pin
  function depart(origin=here()){
    setTrail(t=>push(t,origin))
  }
  function keep(){
    const v=here()
    setKept(rows=>[v,...rows.filter(r=>key(r)!==key(v))])
    report('')
  }
  function visit(v,back=false){
    try{
      const origin=here()
      restore(v)
      setTrail(t=>back?t.slice(0,-1):push(t,origin))
      report('')
      return true
    }catch(e){report(e.message)}
  }
  return {saved:{trail,kept,pin},depart,keep,visit,issue,kept,pin,
    forget:v=>setKept(rows=>rows.filter(r=>r!==v)),
    back:trail.length?()=>visit(trail.at(-1),true):null}
}

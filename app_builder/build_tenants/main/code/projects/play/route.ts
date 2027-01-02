// Play has no persistence or project commands. The final view follows the saved trail.
import {findModel, key, linkKey, ref, type Model, type Pin, type Ref} from '../model.ts'
import {connections, gaps, problem, update, type Msg, type Project, type View} from '../state.ts'

type Catalog=readonly Model[]
type Track='original'|'branch'
export type Replay={
  original:Project,branch:Project|null,track:Track,index:number,playing:boolean,generation:number
}
export type Action=
  |{type:'play'|'pause'|'restart'|'next'|'previous'}
  |{type:'seek',index:number}|{type:'tick',generation:number}
  |{type:'switch',track:Track}|{type:'choose',key:string}
type Description={title:string,detail:string,problem:string|null}
export type Choice=Description & {key:string,label:string,recorded:boolean}

export function begin(original:Project):Replay{
  return {original,branch:null,track:'original',index:0,playing:false,generation:0}
}

function visit(p:Project,index:number){
  return index===p.trail.length?p.view:p.trail[index]
}
export function current(r:Replay):Project{
  const p=r[r.track]!
  return {...p,trail:p.trail.slice(0,r.index),view:visit(p,r.index)}
}

// Resolve one exact library snapshot. A new catalogue or project needs a fresh lookup.
function lookup(p:Project,catalog:Catalog){
  const sources=new Map(p.members.map(member=>{
    const model=findModel(catalog,member)
    return [key(member),model&&{model,items:new Map(model.items.map(item=>[item.id,item]))}]
  }))
  function source(target:Pin){
    return sources.get(key({model:target.model,revision:target.revision}))
  }
  function explain(target:Pin|Ref):Description{
    const detail=target.model+' · Rev '+target.revision+('item' in target?' · '+target.item:'')
    const entry=source(target)
    if(entry){
      if(!('item' in target))return {title:entry.model.title,detail,problem:null}
      const item=entry.items.get(target.item)
      if(item){
        const missing=item.basis==='derived'||item.requires?.length?gaps(p,catalog,target):[]
        return {title:item.title,detail,problem:missing[0]??null}
      }
    }
    return {title:'item' in target?'Item unavailable':'Revision unavailable',detail,problem:problem(p,catalog,target)}
  }
  function describeView(view:View):Description{
    const target=view.selection??view.active
    return target?explain(target):{title:'Project overview',detail:p.name,problem:null}
  }
  return {source,explain,describeView}
}
export function describer(p:Project,catalog:Catalog){
  return lookup(p,catalog).describeView
}
// Only the reading panel needs item content. Keep comparisons and choice descriptions small.
export function readVisits(p:Project,catalog:Catalog){
  const {describeView,source}=lookup(p,catalog)
  return [...p.trail,p.view].map(view=>{
    const info=describeView(view)
    const target=view.selection
    const item=target&&!info.problem?source(target)?.items.get(target.item):undefined
    return {view,...info,item}
  })
}
export function describe(view:View,p:Project,catalog:Catalog):Description{
  return describer(p,catalog)(view)
}
function destination(view:View){
  const target=view.selection??view.active
  return target?key(target):null
}

function options(r:Replay,catalog:Catalog){
  const p=current(r), {active,selection}=p.view
  const {source,explain}=lookup(p,catalog)
  const origin=destination(p.view)
  const next=visit(r.original,r.index+1)
  const recorded=next&&destination(visit(r.original,r.index))===origin?destination(next):null
  function option(target:Pin|Ref,label:string,msg:Msg,edge?:string){
    const id=key(target)
    const choice={...explain(target),label,recorded:id===recorded,
      key:JSON.stringify([p.id,r.track,r.index,origin,id,edge])}
    return {choice,msg}
  }
  if(!active)return p.members.map(pin=>option(pin,'Open model',{type:'open',pin}))
  const selected=source(active)
  if(!selected)return []
  if(!selection)return selected.model.items.map(item=>{
    const target=ref(active,item.id)
    return option(target,'Open item',{type:'select',ref:target})
  })
  return connections(p,catalog,selection).map(({ref,link,direction})=>{
    const outward=direction==='out'
    const label=[(outward?'Follow ':'Incoming ')+link.kind,link.label,link.input].filter(Boolean).join(' · ')
    const msg:Msg=outward?{type:'follow',link}:{type:'select',ref}
    return option(ref,label,msg,direction+linkKey(link))
  })
}

export function choices(r:Replay,catalog:Catalog):Choice[]{
  return options(r,catalog).map(o=>o.choice)
}

export function step(r:Replay,a:Action,catalog:Catalog):Replay{
  const end=r[r.track]!.trail.length
  // Every change invalidates the previous timer, including a successfully consumed tick.
  const move=(index:number,playing=false):Replay=>({...r,index,playing,generation:r.generation+1})
  const pause=()=>r.playing?move(r.index):r
  switch(a.type){
    case 'play':return r.playing||!end?r:move(r.index===end?0:r.index,true)
    case 'pause':return pause()
    case 'restart':return move(0)
    case 'previous':return move(Math.max(0,r.index-1))
    case 'next':return move(Math.min(end,r.index+1))
    case 'seek':return Number.isSafeInteger(a.index)&&a.index>=0&&a.index<=end?move(a.index):r
    case 'tick':return r.playing&&a.generation===r.generation?move(r.index+1,r.index+1<end):r
    case 'switch':{
      if(a.track!=='original'&&a.track!=='branch')return r
      const target=r[a.track]
      return target?{...move(Math.min(r.index,target.trail.length)),track:a.track}:r
    }
    case 'choose':{
      // Resolve against this frame again. A button never supplies its own destination.
      const option=options(r,catalog).find(o=>o.choice.key===a.key)
      if(!option||option.choice.problem)return pause()
      const change=update(current(r),catalog,option.msg)
      if(change.error)return pause()
      return {...move(change.project.trail.length),branch:change.project,track:'branch'}
    }
  }
}

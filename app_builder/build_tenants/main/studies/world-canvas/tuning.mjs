import {z} from 'zod'
import {scrollPreference} from '../navigation-calculus-5/input.mjs'
import {childLayout} from './arrangement.mjs'
import policy from '../../design/editor/controls.json' with {type:'json'}

const {dials}=policy.rules
const mapDials=f=>Object.fromEntries(Object.entries(dials).map(([key,values])=>[key,f(...values)]))
export const defaults=Object.freeze({...mapDials((_,value)=>value),scope:'canvas',bounded:true,
  freezeParent:policy.rules.freezeParent})
export function range(t,key){
  const [min,,max]=dials[key]
  switch(key){
    case 'start':return [min,Math.min(max,t.enter-1,t.through-1)]
    case 'enter':case 'through':return [Math.max(min,t.start+1),Math.min(max,t.fit)]
    case 'fit':return [Math.max(min,t.enter,t.through),Math.min(max,t.leaf)]
    case 'leaf':return [Math.max(min,t.fit),max]
    default:return [min,max]
  }
}
export const tuning=z.strictObject({
  ...mapDials((min,_,max)=>z.int().min(min).max(max)),
  scope:z.enum(['canvas','pointer']),bounded:z.boolean(),freezeParent:z.boolean().default(defaults.freezeParent)
}).refine(t=>t.start<Math.min(t.enter,t.through)&&Math.max(t.enter,t.through)<=t.fit&&t.fit<=t.leaf)

const preferences=z.strictObject({tuning,motion:z.enum(['Automatic','Instant','Smooth'])})
const key='multiverse.canvas.navigation.1'
export function loadTuning(){
  try{return preferences.parse(JSON.parse(localStorage.getItem(key)))}
  catch{return {tuning:defaults,motion:'Automatic'}}
}
export function saveTuning(tuning,motion,scroll){
  try{
    localStorage.setItem(key,JSON.stringify(preferences.parse({tuning,motion})))
    scrollPreference(scroll)
    return true
  }catch{return false}
}

export const entry=(t,depth)=>depth>1?t.through:t.enter
export const maxZoom=2**18
export const targetKey=(app,path)=>JSON.stringify([app.id,app.revision,path])
// One scale per occurrence in this private pane. Siblings share their
// parent's transform, never the transform of the item under the pointer.
export function localTargets(apps,root,nodes,app,scales,arranged=[],levels,positions={}){
  const targets=new Map()
  function visit(owner,r,base,parents,x=r.x,y=r.y,drawBase=base,slot){
    const id=targetKey(owner,r.key)
    const factor=scales[id]??1
    const target={id,r,base,drawBase,slot,factor,parents,x,y,name:r.trail}
    targets.set(id,target)
    const {local}=r
    const childBase=base*factor*local.k
    // A fitted drawing still enters detail at its original semantic zoom.
    // The extra scale only affects geometry, including nested layouts.
    const fitId=parents.at(-1)?.fitId??(arranged.includes(id)?id:undefined)
    if(fitId&&r.children.length){
      target.fitId=fitId
      const boxes=r.children.map(child=>{
        const childId=targetKey(owner,child.key)
        const k=scales[childId]??1
        const open=levels.get(childId).open
        // Closed buildings also need space for the two-line name plaque.
        return {child:child.unit.id,w:(open?208:260)*local.k*k,h:(open?114:292)*local.k*k}
      })
      Object.assign(target,childLayout(boxes,local,positions[fitId]?.[id]))
    }
    target.children=r.children.map((child,i)=>{
      const place=target.slots?.[i],p=place??child.unit
      return visit(owner,child,childBase,[...parents,target],
        x+drawBase*factor*(local.x+p.x*local.k),y+drawBase*factor*(local.y+p.y*local.k),
        drawBase*factor*local.k*(place?.k??1),place)
    })
    return target
  }
  if(nodes){
    for(const n of nodes){
      const id=targetKey(app,['operation',n.id])
      targets.set(id,{id,name:n.name,base:1,factor:scales[id]??1,parents:[],x:n.x,y:n.y})
    }
  }else for(const owner of apps)for(const u of owner.units)visit(owner,root(u),1,[])
  return targets
}

export function resizeTarget(target,current,requested,cam,size,t,logicalK){
  const base=target.base*logicalK
  const width=size.w/2-t.margin-Math.abs(target.x-cam.x)*cam.k
  const height=size.h/2-t.margin-Math.abs(target.y-cam.y)*cam.k
  const room=Math.min(width/(target.r?104:111),height/57)/((target.drawBase??target.base)*cam.k)
  const enter=entry(t,target.parents.length+1)/100/base
  const ceiling=Math.min(t.leaf/100/base,t.bounded?room:Infinity)
  // Changing the limits mid-visit must never reverse a gesture.
  return requested>current?Math.min(requested,maxZoom,Math.max(current,enter,ceiling)):
    Math.max(requested,Math.min(current,t.minimum/1000/base))
}

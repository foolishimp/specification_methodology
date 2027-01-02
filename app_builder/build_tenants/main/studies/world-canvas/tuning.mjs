import {z} from 'zod'
import {scrollPreference} from '../navigation-calculus-5/input.mjs'
import {childLayout,interior,standardZone} from './arrangement.mjs'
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
export function localTargets({apps,root,nodes,app,scales,levels,size,width,layout,packing}){
  const {arranged,positions,sizes}=layout
  const targets=new Map()
  const zone=(id,r)=>sizes[id]??(r.children.length?standardZone:{w:width,h:standardZone.h})
  function box(owner,r,scale,child){
    const id=targetKey(owner,r.key),k=scale*(scales[id]??1)
    // Include the two-line name plaque of a closed building.
    const {w,h}=levels.get(id).open?zone(id,r):{w:260,h:292}
    return {child,w:w*k,h:h*k}
  }
  function visit(owner,r,base,parents,x,y,drawBase,slot,holder){
    const id=targetKey(owner,r.key)
    const factor=scales[id]??1
    const target={id,r,base,drawBase,slot,factor,parents,x,y,name:r.trail,holder,size:zone(id,r)}
    targets.set(id,target)
    const {local}=r
    const childBase=base*factor*local.k
    // A fitted drawing still enters detail at its original semantic zoom.
    // The extra scale only affects geometry, including nested layouts.
    target.fitId=parents.at(-1)?.fitId??(arranged.includes(id)?id:undefined)
    target.order=positions[target.fitId]?.[id]
    if(r.children.length){
      // A first drag can engage the layout without a preparatory click.
      target.fit=()=>childLayout(r.children.map(c=>box(owner,c,local.k,c.unit.id)),
        local,target.order,interior(target.size))
      if(target.fitId)Object.assign(target,target.fit())
    }
    target.children=r.children.map((child,i)=>{
      const place=target.slots?.[i],p=place??child.unit
      return visit(owner,child,childBase,[...parents,target],
        x+drawBase*factor*(local.x+p.x*local.k),y+drawBase*factor*(local.y+p.y*local.k),
        drawBase*factor*local.k*(place?.k??1),place,target)
    })
    return target
  }
  if(nodes){
    for(const n of nodes){
      const id=targetKey(app,['operation',n.id])
      targets.set(id,{id,name:n.name,base:1,drawBase:n.k??1,factor:scales[id]??1,parents:[],x:n.x,y:n.y})
    }
  }else{
    const rows=apps.flatMap(owner=>owner.units.map(u=>({owner,r:root(u),id:targetKey(owner,u.id)})))
    // Only the current authorised rows can supply drawings. Anchor the
    // frame in world coordinates so panning still moves the packed view.
    const members=packing?rows.filter(row=>packing.roots.includes(row.id)):[]
    if(members.length){
      const {x,y,k}=packing
      const width=Math.max(1,size.w-32)/k,height=Math.max(1,size.h-32)/k
      const holder={id:'pane',fitId:'pane',x,y,drawBase:1,factor:1,
        ...childLayout(members.map(({owner,r,id})=>box(owner,r,1,id)),
          {x:-x,y:-y,k:1},positions.pane?.pane,{width,height,centreY:0})}
      members.forEach((row,i)=>{row.slot=holder.slots[i];row.holder=holder})
    }
    for(const {owner,r,slot,holder} of rows){
      visit(owner,r,1,[],slot?.x??r.x,slot?.y??r.y,slot?.k??1,slot,holder)
    }
  }
  return targets
}

export function resizeTarget(target,current,requested,cam,size,t,logicalK){
  const base=target.base*logicalK
  const width=size.w/2-t.margin-Math.abs(target.x-cam.x)*cam.k
  const height=size.h/2-t.margin-Math.abs(target.y-cam.y)*cam.k
  const room=Math.min(2*width/(target.size?.w??222),2*height/(target.size?.h??114))/((target.drawBase??target.base)*cam.k)
  const enter=entry(t,target.parents.length+1)/100/base
  const ceiling=Math.min(t.leaf/100/base,t.bounded?room:Infinity)
  // Changing the limits mid-visit must never reverse a gesture.
  return requested>current?Math.min(requested,maxZoom,Math.max(current,enter,ceiling)):
    Math.max(requested,Math.min(current,t.minimum/1000/base))
}

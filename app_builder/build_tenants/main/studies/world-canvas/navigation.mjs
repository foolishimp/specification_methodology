// Reuse Navigation 5's device handling and geometry. Only the camera crosses
// this boundary. Model placement, execution and selection stay in workspace.
import {wheelFactor} from '../navigation-calculus-5/input.mjs'
import {lens,midpoint,transform,unproject,reveal} from '../navigation-calculus-5/geometry.mjs'
import {fit} from './candidate/camera.ts'
import policy from '../../design/editor/controls.json' with {type:'json'}
import {defaults,entry,maxZoom,targetKey} from './tuning.mjs'

// Each saved layout has a local coordinate frame inside its placement.
// Use the same transform for drawing, keyboard focus and pointer travel.
export {maxZoom}
const regions=new WeakMap()
function region(unit,x,y,scale,parents){
  const path=[...parents,unit],key=path.map(u=>u.id).join('/'),trail=path.map(u=>u.name).join(' › ')
  const parts=unit.model.composition?.units??[]
  const frame=fit(parts,{w:236,h:148})
  const local={x:-frame.x*frame.k,y:6-frame.y*frame.k,k:frame.k}
  // Bound only the inline preview. Opening a placement as its own canvas
  // restarts at unit scale, even beyond the reach of this camera.
  const children=scale*local.k*maxZoom<1?[]:parts.map(child=>region(child,x+scale*(local.x+child.x*local.k),
    y+scale*(local.y+child.y*local.k),scale*local.k,path))
  return {unit,key,trail,path,x,y,scale,children,local}
}
export function regionFor(unit){
  if(!regions.has(unit))regions.set(unit,region(unit,unit.x,unit.y,1,[]))
  return regions.get(unit)
}
const centre={x:0,y:0}
export const aperture=size=>Math.min(1,lens(size)/policy.rules.referenceWidth)
export const physical=(c,size)=>({...c,k:c.k*aperture(size)})
export const logical=(c,size)=>({...c,k:Math.min(maxZoom,c.k/aperture(size))})
export function overview(points,size,t=defaults){
  const c=logical(fit(points,size),size)
  return {...c,k:Math.min(t.start/100,c.k)}
}
// Map the atlas fade (.365 to .685) to the interval around entry.
export function detailMix(k,t=defaults,depth=1){
  if(t.depth&&depth>t.depth&&k!==Infinity)return 0
  return reveal(.365+.16*(100*k-t.start)/(entry(t,depth)-t.start))
}
export const cardWidth=size=>Math.min(208,Math.max(110,.33*size.w))
export const fitRegion=(size,t=defaults,depth=1)=>Math.max(entry(t,depth)/100*aperture(size),
  Math.min(t.fit/100,t.leaf/100*aperture(size),(size.w-24)/208,(size.h-24)/114))
// Keep one legible and keyboard-addressable target at the crossover.
// Percentages like 154 can round just below the exact handover after scaling.
const opened=mix=>mix+1e-10>=policy.rules.handoverPercent/100
export const interiorAt=(k,t,depth)=>opened(detailMix(k,t,depth))

// Only descend through the roots in this authorised window. A child's
// interest can expose its ancestors without changing a sibling's rule.
export function areaDetails(apps,base,zoom,rules,kept,magnifications,t){
  const levels=new Map(),fixed=new Set(kept)
  function visit(app,r,inherited,scale,ancestors){
    const id=targetKey(app,r.key),choice=rules[id],mode=choice??inherited
    const k=scale*(magnifications[id]??1)
    const retained=!choice&&fixed.has(id)&&(mode==='Hold'||mode==='Minimal')
    const row={id,r,app,choice,inherited,mode,ancestors}
    levels.set(id,row)
    let expose=retained
    for(const child of r.children){
      if(visit(app,child,mode,k*r.local.k,[...ancestors,row]))expose=true
    }
    const detail=policy.rules.detail
    row.mix=expose?detail.route/100:mode==='Automatic'?detailMix(zoom*k,t,r.path.length):
      mode==='Hold'?0:detail[mode]/100
    row.open=opened(row.mix)
    return row.open&&(expose||!!choice)
  }
  for(const a of apps)for(const u of a.units)visit(a,regionFor(u),base,1,[])
  return levels
}
// Follow actual placements under the centre, including repeated model uses.
export function enclosing(apps,camera,levels,targets){
  const path=[]
  let rows=apps.flatMap(a=>a.units.map(unit=>({r:regionFor(unit),a,
    target:targets?.get(targetKey(a,unit.id))})))
  while(rows.length){
    const frame=rows.find(({r,a,target})=>levels.get(targetKey(a,r.key)).open&&
      Math.abs(camera.x-(target??r).x)<=(target?.size.w??208)/2*(target?target.drawBase*target.factor:r.scale)&&
      Math.abs(camera.y-(target??r).y)<=(target?.size.h??114)/2*(target?target.drawBase*target.factor:r.scale))
    if(!frame)break
    path.push(frame.r)
    rows=frame.r.children.map((r,i)=>({r,a:frame.a,target:frame.target?.children[i]}))
  }
  return path
}
// Navigation 5's last-visible-centre bound, evaluated only on the
// placements in this read. The available detail is local to each leaf.
export function zoomLimit(apps,size,t=defaults,targets){
  const leaves=[]
  function collect(r,target){
    if(r.children.length)r.children.forEach((child,i)=>collect(child,target?.children[i]))
    else leaves.push(target?{...r,x:target.x,y:target.y,drawBase:target.drawBase,size:target.size}:r)
  }
  for(const app of apps)for(const unit of app.units)collect(regionFor(unit),targets?.get(targetKey(app,unit.id)))
  const width=cardWidth(size)
  const ceiling=t.bounded?Math.min(t.leaf/100,(size.w-24)/width,(size.h-24)/114):t.leaf/100
  const reach=(delta,half,offset)=>delta===0?Infinity:(half-16-Math.sign(delta)*offset)/Math.abs(delta)
  const room=(delta,radius,half,offset)=>Math.min(
    (half-t.margin+offset)/(radius-delta),(half-t.margin-offset)/(radius+delta))
  return (camera,start,end)=>{
    if(!leaves.length)return ceiling
    const anchor=unproject(camera,start)
    let limit=0
    for(const p of leaves){
      const scale=p.drawBase??p.scale
      const dx=p.x-anchor.x,dy=p.y-anchor.y,w=(p.size?.w??width)*scale/2,h=(p.size?.h??114)*scale/2
      const enter=entry(t,p.path.length)/100*aperture(size)
      const upper=Math.max(ceiling,enter)/p.scale
      if(!t.bounded){limit=Math.max(limit,upper);continue}
      // Over a leaf, keep its edges in view around the actual anchor.
      // A pointer near the pane edge must still be able to enter the leaf.
      if(Math.abs(dx)<w&&Math.abs(dy)<h)return Math.max(enter/p.scale,Math.min(upper,
        room(dx,w,size.w/2,end.x),room(dy,h,size.h/2,end.y)))
      limit=Math.max(limit,Math.min(upper,reach(dx,size.w/2,end.x),reach(dy,size.h/2,end.y)))
    }
    return limit
  }
}
export function magnify(camera,factor,start=centre,end=start,limit=()=>defaults.leaf/100,floor=defaults.minimum/1000){
  const requested=camera.k*factor
  const k=factor>1?Math.min(requested,Math.max(camera.k,limit(camera,start,end))):
    Math.max(requested,Math.min(floor,camera.k))
  return transform(camera,start,end,k)
}

export function fingers(points,size){
  const {x,y,d}=midpoint([...points.values()])
  return {x:x-size.w/2,y:y-size.h/2,d}
}

// Resolve one branch at gesture start, before the hit element is replaced.
// Project each child's centre in its parent's frame at the handover.
export function drillTarget(target,point,cam,logicalK,t){
  const p=point?unproject(cam,point):target
  let x=(p.x-target.x)/target.drawBase,y=(p.y-target.y)/target.drawBase
  let base=logicalK*target.base
  while(target.children.length&&(!t.depth||target.r.path.length<t.depth)){
    const {local,path}=target.r
    const k=Math.max(target.factor,entry(t,path.length)/100/base)
    const scale=t.scope==='canvas'&&path.length===1?target.factor:k
    x=(x/scale-local.x)/local.k
    y=(y/scale-local.y)/local.k
    const distance=child=>Math.hypot((child.slot??child.r.unit).x-x,(child.slot??child.r.unit).y-y)
    target=target.children.reduce((a,b)=>distance(b)<distance(a)?b:a)
    const point=target.slot??target.r.unit
    x=(x-point.x)/(target.slot?.k??1)
    y=(y-point.y)/(target.slot?.k??1)
    base*=k*local.k
  }
  return target.id
}

// Consume each sample once. Going out unwinds the innermost scale first.
// The camera and occurrence scales are one state update, including when
// several trackpad samples arrive before the next render.
export function drillZoom(state,target,factor,start=centre,end=start,size,t){
  const branch=[...target.parents,target].slice(0,t.depth||undefined)
  const inward=factor>=1
  const canvas=t.scope==='canvas'
  let camera=state.spatial,base=canvas?(state.magnifications[branch[0].id]??1):camera.k
  const scales={...state.magnifications}
  for(const item of inward?branch:branch.reverse()){
    const root=!item.parents.length
    const global=root&&canvas
    const before=global?camera.k:scales[item.id]??1
    const boundary=entry(t,item.r.path.length)/100/base
    const floor=root?t.minimum/1000/base:1
    const requested=before*factor
    const after=inward?Math.min(requested,Math.max(before,Math.min(maxZoom,boundary))):
      Math.max(requested,Math.min(before,floor))
    if(after!==before){
      if(global){
        camera=logical(transform(physical(camera,size),start,end,after*aperture(size)),size)
      }else{
        delete scales[item.id]
        if(Math.abs(after-1)>1e-10)scales[item.id]=after
      }
    }
    if(after===requested)break
    factor=requested/after
    if(inward)base*=after*item.r.local.k
  }
  return {spatial:camera,magnifications:scales}
}

// The atlas expects a negative delta for a forward roll. Shift can put
// that roll on X, and WebKit can report a reversed device direction.
function wheelDelta(e,shifted){
  const delta=shifted&&Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
  return e.webkitDirectionInvertedFromDevice?-delta:delta
}

export function cameraInput({size,setCamera,cancel,busy,limit,preference,tuning=defaults,target,localZoom,drill,shift}){
  function zoom(factor,start,end,ms,hit,scope=tuning.scope){
    if(hit&&drill&&drill(hit,factor,start,end,ms,scope))return
    if(scope==='pointer'&&!policy.rules.localBlankMovesCamera){
      if(hit)localZoom(hit,factor,ms)
      return
    }
    setCamera(c=>magnify(c,factor,start,end,limit,tuning.minimum/1000*aperture(size)),ms)
  }
  return {
    // Let the PoC adapter measure the burst. The selected application
    // rule resolves an ambiguous vertical reading to the intended action.
    preference,middle:true,busy,cancel,target,scope:tuning.scope,zoom,shift,
    pinch:(start,end,factor,hit,scope)=>zoom(factor**(tuning.pinch/100),start,end,0,hit,scope),
    wheel(e,point,detected,hit,scope=tuning.scope){
      const signal=detected==='pinch'?'pinch':scope!==tuning.scope?'shiftWheel':
        e.deltaX?'lateral':detected==='zoom'?'detent':'fine'
      const kind=policy.rules.input[preference][signal]
      const unit=e.deltaMode===1?16:e.deltaMode===2?size.h:1
      if(kind==='pan'){
        const dx=e.deltaX||0,dy=e.deltaY
        const speed=unit*tuning.pan/100
        setCamera(c=>magnify(c,1,{x:dx*speed,y:dy*speed},centre),0)
      }else{
        const gain=kind==='pinch'?tuning.pinch:tuning.wheel
        const delta=kind==='pinch'?e.deltaY:wheelDelta(e,signal==='shiftWheel')
        const factor=wheelFactor(delta*unit,kind,preference)**(gain/100)
        const duration=kind==='zoom'&&Math.abs(Math.log(factor))>.12?Math.round(tuning.duration*.45):0
        zoom(factor,point,point,duration,hit,scope)
      }
    }
  }
}

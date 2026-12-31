import {pathKey,clamp} from './geometry.mjs'
import {initial,subject,getPlace,projection} from './navigation.mjs'
import {machineView,validateCases} from './runtime.mjs'
import {defaults,recall,trail} from './detail.mjs'

export const titles={location:'Location',pins:'Observations',mini:'Minimap',activity:'Activity',crew:'Copilot'}
export const ids=Object.keys(titles)
export const workspaceKey='multiverse.navigation.study5.hud'
export const docks=['Left','Right','Float']
export function fresh(){
  const pane=(dock,w,h,x=30,y=30)=>({on:false,fold:false,dock,w,h,x,y})
  return {active:'pins',mini:'auto',scope:'auto',panes:{
    location:pane('Left',255,188),pins:pane('Left',286,300),mini:pane('Map',222,228),
    activity:pane('Right',258,238),crew:pane('Right',248,168)
  }}
}
const check=ok=>{if(!ok)throw Error('Invalid workspace')}
function layout(world,l){
  check(ids.includes(l.active)&&['auto','open','closed'].includes(l.mini))
  check(l.scope==='auto'||world.frames.has(l.scope))
  const panes={}
  for(const id of ids){
    const {on,fold,dock,x,y,w,h}=l.panes[id]
    check(typeof on==='boolean'&&typeof fold==='boolean'&&(docks.includes(dock)||id==='mini'&&dock==='Map'))
    check([x,y,w,h].every(Number.isFinite)&&x>=0&&x<=1e5&&y>=0&&y<=1e5&&w>=210&&w<=480&&h>=144&&h<=600)
    panes[id]={on,fold,dock,x,y,w,h}
  }
  return {active:l.active,mini:l.mini,scope:l.scope,panes}
}
// Pins contain only replay inputs. A guarded trace may depend on its incoming
// edge. Derive that edge from the current catalogue and re-run the reader.
export function capturePin(v){
  const {pick,x,y,z,overlay,cases}=v
  return {frame:pathKey(v.path),pick,x,y,z,overlay,cases,edge:v.via?.edge??null}
}
export function openPin(d,world,state,pin){
  return recall(d,world,state,{...pin,prefs:defaults}).next
}
export function resolvePin(d,world,raw){
  const {frame,pick,x,y,z,overlay,cases,edge}=raw
  validateCases(d,cases)
  const pin={frame,pick,x,y,z,overlay,cases,edge}
  const v={...openPin(d,world,initial(d),pin).visit,cases}
  const n=subject(d,v),p=getPlace(d,v)
  if(edge!==null){
    const from=Object.values(d.nodes).find(a=>a.links.some(l=>l.id===edge))
    check(from)
    v.via={from:from.id,edge}
  }
  const view=machineView(d,v,n)
  const primary=overlay==='Structure'&&view
  const result=primary?view.panel.primary:projection(d,v,n)
  return {pin,title:p?.title||n.title,route:trail(world.frames.get(frame)),subject:n.title,
    source:result.source||n.source,context:view?.context,primary:!!primary,result}
}
export function readWorkspace(d,world,host=globalThis){
  const empty={current:fresh(),layouts:[],pins:[]}
  let text
  try{text=host.localStorage.getItem(workspaceKey)}
  catch{return {...empty,notice:'Storage unavailable · this session only'}}
  if(text===null)return empty
  try{
    check(text.length<=500000)
    const r=JSON.parse(text)
    check(r.revision===d.revision&&Array.isArray(r.layouts)&&r.layouts.length<=12&&Array.isArray(r.pins)&&r.pins.length<=20)
    const names=new Set()
    const layouts=r.layouts.map(({name,settings})=>{
      check(typeof name==='string'&&name.trim()&&name.length<=32&&!names.has(name))
      names.add(name)
      return {name,settings:layout(world,settings)}
    })
    return {current:layout(world,r.current),layouts,pins:r.pins.map(p=>resolvePin(d,world,p).pin)}
  }catch{return {...empty,notice:'Saved HUD incompatible or damaged · using defaults. The next HUD change starts a fresh copy.'}}
}
export function storeWorkspace(d,{current,layouts,pins},host=globalThis){
  try{
    const text=JSON.stringify({revision:d.revision,current,layouts,pins})
    check(text.length<=500000)
    host.localStorage.setItem(workspaceKey,text)
    check(host.localStorage.getItem(workspaceKey)===text)
    return ''
  }catch{return 'Could not save HUD · changes last for this session'}
}

// Fit panels inside the clear space between the two map toolbars. If a
// configuration cannot fit, switch to a single reachable tab at a time.
export function arrange(panes,keys,width,height,priority){
  const placed={},gap=8
  const order=priority?[priority,...keys.filter(k=>k!==priority)]:keys
  for(const k of order){
    const p=panes[k],w=Math.min(width,p.w),h=Math.min(height,p.fold?38:p.h)
    const left=p.dock==='Left'?0:p.dock==='Float'?clamp(p.x,0,width-w):width-w
    const top=p.dock==='Float'?clamp(p.y,0,height-h):k==='mini'?height-h:0
    const used=Object.values(placed)
    const xs=[left,...used.flatMap(r=>[r.left+r.width+gap,r.left-w-gap]),0,width-w]
    const ys=[top,...used.flatMap(r=>[r.top+r.height+gap,r.top-h-gap]),0,height-h]
    let best,score=Infinity
    for(const x of xs)for(const y of ys){
      if(x<0||x+w>width||y<0||y+h>height)continue
      if(used.some(r=>x<r.left+r.width+gap&&x+w+gap>r.left&&y<r.top+r.height+gap&&y+h+gap>r.top))continue
      const cost=Math.abs(x-left)*(p.dock==='Float'?1:10)+Math.abs(y-top)
      if(cost<score){score=cost;best={left:x,top:y,width:w,height:h}}
    }
    if(!best)return null
    placed[k]=best
  }
  return placed
}

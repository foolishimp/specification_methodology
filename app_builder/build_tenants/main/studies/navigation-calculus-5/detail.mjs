import {pathKey,project,lens} from './geometry.mjs'
import {home,questions,restore,save} from './navigation.mjs'

export const modes=['Automatic','Minimal','Maximum','Hold','Custom']
export const defaults={mode:'Automatic',rules:{},held:[],mini:'auto',scope:'auto'}
export function label(f){
  if(!f.parent)return 'All worlds'
  const p=f.parent.sites.find(p=>p.inside===f)
  const title=p.title||p.n.title
  return f.parent.sites.some(q=>q!==p&&(q.title||q.n.title)===title)?title+' · '+p.id:title
}
export function trail(f){
  const parts=[]
  while(f.parent){parts.unshift(label(f));f=f.parent}
  return parts.join(' › ')||'All worlds'
}
// Resolve every region before clipping. A deeper interest opens only the
// chain leading to it, without changing the rule inherited by its siblings.
export function expansion(world,current,z,prefs){
  const open=new Set([world.root.key]),rules=new Map()
  const expose=f=>{
    while(f&&!open.has(f.key)){open.add(f.key);f=f.parent}
  }
  if(prefs.mode==='Hold')return new Set(prefs.held)
  if(prefs.mode==='Minimal')expose(current)
  for(const f of world.frames.values()){
    const mode=prefs.mode==='Custom'?prefs.rules[f.key]??rules.get(f.parent?.key)??'Minimal':prefs.mode
    rules.set(f.key,mode)
    if(mode==='Maximum'||mode==='Automatic'&&z*f.span/current.span>=.525)expose(f)
  }
  return open
}
export function changeMode(world,v,prefs,mode){
  const held=mode==='Hold'?[...expansion(world,world.frames.get(pathKey(v.path)),v.z,prefs)]:prefs.held
  return {...prefs,mode,held}
}
export function override(prefs,key,value,focus=false){
  const rules=focus?{}:{...prefs.rules}
  if(value==='Inherit')delete rules[key]
  else rules[key]=value
  return {...prefs,mode:'Custom',rules}
}

// Within a frame prefer the single local occurrence. Across frames a
// unique target is required. The root has no parent placement.
export function connections(world){
  const targets=new Map(),links=[]
  for(const p of world.sites)targets.set(p.ref,targets.has(p.ref)?null:p)
  for(const a of world.sites)for(const edge of a.n.links){
    const local=a.frame.sites.filter(p=>p.ref===edge.to)
    const b=local.length===1?local[0]:targets.get(edge.to)
    if(b&&a!==b)links.push({a,b,edge})
  }
  return links
}
// Clip long connections before sending them to the SVG renderer, including
// segments with both endpoints outside the visible window.
export function clip(a,b,{w,h}){
  let start=0,end=1
  for(const [axis,r] of [['x',w/2],['y',h/2]]){
    const delta=b[axis]-a[axis]
    if(!delta){
      if(Math.abs(a[axis])>r)return null
      continue
    }
    const t=(-r-a[axis])/delta,u=(r-a[axis])/delta
    start=Math.max(start,Math.min(t,u))
    end=Math.min(end,Math.max(t,u))
    if(start>end)return null
  }
  const at=t=>({x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y)})
  return [at(start),at(end)]
}
export function network(links,open,c,size,ports){
  const paths=['',''],counts=[0,0]
  for(const {a,b} of links){
    if(!open.has(a.frame.key)||!open.has(b.frame.key))continue
    const s=project(c,a),t=project(c,b),i=Number(a.frame!==b.frame)
    const mid=(s.x+t.x)/2
    const points=ports?[s,{x:mid,y:s.y},{x:mid,y:t.y},t]:[s,t]
    let visible=false
    for(let j=1;j<points.length;j++){
      const cut=clip(points[j-1],points[j],size)
      if(!cut)continue
      visible=true
      if(!i&&ports?.has(a)&&ports.has(b))break
      const [start,end]=cut
      paths[i]+='M'+start.x.toFixed(2)+' '+start.y.toFixed(2)+'L'+end.x.toFixed(2)+' '+end.y.toFixed(2)
    }
    if(visible)counts[i]++
  }
  return {paths,counts}
}
export function miniCamera(frame,size,c,screen){
  let k=lens(size)/frame.span
  if(c)k=Math.min(k,(size.w-10)*c.k/screen.w,(size.h-10)*c.k/screen.h)
  return {x:frame.x,y:frame.y,k}
}
export function viewport(mini,c,size){
  const {x,y}=project(mini,c),w=size.w*mini.k/c.k,h=size.h*mini.k/c.k
  return {x:x-w/2,y:y-h/2,width:w,height:h}
}
export function miniTarget(start,point,mini,drag){
  return {x:start.x+(point.x-drag.x)/mini.k,y:start.y+(point.y-drag.y)/mini.k,k:start.k}
}

const storageKey='multiverse.navigation.study5.views'
export function snapshot(name,v,prefs){
  const {pick,x,y,z,overlay}=v
  return {name,frame:pathKey(v.path),pick,x,y,z,overlay,prefs}
}
function check(value){if(!value)throw Error('Unavailable view')}
function validPrefs(world,p){
  check(modes.includes(p.mode)&&['auto','open','closed'].includes(p.mini))
  check(p.scope==='auto'||world.frames.has(p.scope))
  check(Array.isArray(p.held)&&p.held.length<=world.frames.size)
  const held=new Set(p.held)
  check(held.size===p.held.length&&(p.mode!=='Hold'||held.has(world.root.key)))
  for(const k of held){
    const f=world.frames.get(k)
    check(f&&(!f.parent||held.has(f.parent.key)))
  }
  check(p.rules&&typeof p.rules==='object'&&!Array.isArray(p.rules))
  for(const [k,m] of Object.entries(p.rules))
    check(world.frames.has(k)&&modes.slice(0,3).includes(m))
  return {mode:p.mode,held:p.held,rules:p.rules,scope:p.scope,mini:p.mini}
}
// Whitelist camera and presentation fields. A view never supplies cases,
// arrival, an inspection capture, positions, or history.
export function recall(d,world,state,item){
  const {frame,pick,x,y,z,overlay}=item,f=world.frames.get(frame)
  check(f&&questions.includes(overlay)&&(pick===null||typeof pick==='string'&&f.sites.some(p=>p.id===pick)))
  const prefs=validPrefs(world,item.prefs)
  const visit={...home(d),path:f.path,surface:f.id,pick,x,y,z,overlay,cases:state.visit.cases}
  const normalized=z*world.root.span/f.span
  check(normalized>=.449&&normalized<=1e6)
  const limit=world.root.span*2+100000
  check(Math.abs(x*f.unit)<limit&&Math.abs(y*f.unit)<limit)
  const next={...state,visit,back:[...state.back.slice(-127),state.visit]}
  restore(d,save(d,next))
  return {next,prefs}
}
export function loadViews(d,world,host=globalThis){
  let text
  try{text=host.localStorage.getItem(storageKey)}
  catch{return {items:[],notice:'Storage blocked · views last for this session.'}}
  if(text===null)return {items:[],source:null}
  try{
    check(text.length<2000000)
    const {revision,items}=JSON.parse(text)
    check(revision===d.revision&&Array.isArray(items)&&items.length<=32)
    const names=new Set()
    const clean=items.map(item=>{
      const name=item.name
      check(typeof name==='string'&&name.trim()===name&&name.length&&name.length<=48&&!names.has(name))
      names.add(name)
      const {next,prefs}=recall(d,world,{visit:home(d),kept:[],positions:{},back:[]},item)
      return snapshot(name,next.visit,prefs)
    })
    return {items:clean,source:text}
  }catch{return {items:[],source:text,notice:'Invalid or older views ignored. Saving replaces that local list.'}}
}
export function storeViews(d,items,host=globalThis){
  try{
    const text=JSON.stringify({revision:d.revision,items})
    host.localStorage.setItem(storageKey,text)
    check(host.localStorage.getItem(storageKey)===text)
    return {items,source:text,notice:'Views updated on this device.'}
  }catch{return {items,notice:'Storage unavailable · changes last for this session.'}}
}

// Compare the bytes read by this tab before replacing a shared list.
// A failed or denied write leaves a session-only copy until reload.
export function editViews(d,world,library,items,host=globalThis){
  if(library.source!==undefined){
    const latest=loadViews(d,world,host)
    if(latest.source===library.source)return storeViews(d,items,host)
    if(latest.source!==undefined)return {...latest,stale:true,
      notice:'Views changed elsewhere. List refreshed. Check it and try again.'}
  }
  return {items,notice:'Storage unavailable · changes last for this session.'}
}
export const autoMini=({w,h},percent)=>w>=900&&h>=550&&percent>=150

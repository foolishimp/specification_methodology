import {pathKey} from './geometry.mjs'
import {machineView,changeCase,validateCases,inspectionContext} from './runtime.mjs'
export {projection} from './runtime.mjs'
// All data is local. Visits reference a catalogue, never a live machine or a grant.
export const operations = {
  select:{name:'Select',rule:'Identify one appearance on the current surface.'},
  pan:{name:'Pan',rule:'Change the visible extent in local coordinates.'},
  zoom:{name:'Zoom',rule:'Zoom about a point. Carry the camera across nested placements.'},
  overlay:{name:'Overlay',rule:'Carry a question about the same subjects. Missing mappings remain visible.'},
  enter:{name:'Drill down',rule:'Enter one declared placement. Save the origin once, including the pre-gesture camera.'},
  up:{name:'Drill up',rule:'Return to the enclosing surface by its chosen placement path.'},
  follow:{name:'Drill through',rule:'Follow a named relationship to the exact target. Keep the incoming edge.'},
  pivot:{name:'Pivot',rule:'Change representation between the map and ordered text while keeping the same anchor.'},
  seek:{name:'Seek',rule:'Change a declared perspective within the selected machine.'},
  branch:{name:'Branch',rule:'Compare an isolated alternative and keep the originating visit.'},
  back:{name:'Back',rule:'Recover the preceding visit, focus, question and camera even after a cross-project jump.'},
  find:{name:'Find',rule:'Jump to a selected, pinned address. Never resolve names automatically.'},
  inspect:{name:'Inspect this canvas',rule:'Capture one local visit and open the representation of this reader.'},
  move:{name:'Move',rule:'Move one private placement only. Change no facts or relationships.'},
  keep:{name:'Keep',rule:'Keep an exact address for another visit.'}
}
export const questions = ['Structure','Evidence','Cost','Risk','Owner']
const has=(o,k)=>Object.hasOwn(o,k)
const requireThat=(ok,why)=>{if(!ok)throw Error(why)}
const finite=n=>Number.isFinite(n) && Math.abs(n)<=100000
const validCamera=({x,y,z})=>[x,y,z].every(Number.isFinite)&&Math.max(Math.abs(x),Math.abs(y))<=1e9&&z>=1e-6&&z<=1e6
export const posKey=(s,p)=>JSON.stringify([s,p])
export const getPlace=(d,v)=>d.nodes[v.surface].children.find(p=>p.id===v.pick)
export const subject=(d,v)=>d.nodes[getPlace(d,v)?.ref ?? v.surface]
export const home=d=>({surface:d.root,pick:d.start??null,path:[],via:null,view:'map',overlay:'Structure',
  x:0,y:0,z:1,cases:{},scroll:0,focus:'',listScroll:0,mirror:null})
export const initial=d=>({visit:home(d),back:[],positions:{},kept:[]})

export function addresses(d) {
  const roots=new Map([[d.root,[]]])
  const queue=[d.root]
  while (queue.length) {
    const surface=queue.shift()
    for(const {id,ref} of d.nodes[surface].children){
      if(roots.has(ref)||id!==ref)continue
      roots.set(ref,[...roots.get(surface),{surface,pick:id}])
      queue.push(ref)
    }
  }
  for(const id of Object.keys(d.nodes))requireThat(roots.has(id),'Unreachable subject '+id)
  return roots
}
const cache=new WeakMap()
export function pathOf(d,id) {
  if(!cache.has(d))cache.set(d,addresses(d))
  const path=cache.get(d).get(id)
  requireThat(path,'Unavailable subject')
  return path
}
// Store addresses, never a recursive copy of state, history or bookmarks.
const address=({surface,pick,path})=>({surface,pick,path})
function snapshot(d,v) {
  const {mirror,...visit}=v, n=subject(d,v)
  return {...visit,id:n.id,revision:n.revision,source:n.source,depth:v.path.length,context:inspectionContext(d,v,n)}
}
function capture(d,v) {
  const {mirror}=v
  const frame=snapshot(d,v)
  if(!mirror)return {...frame,prior:[],truncated:false}
  const {prior,truncated,...last}=mirror
  return {...frame,prior:[last,...prior.slice(0,6)],truncated:truncated||prior.length>=7}
}
// Identity includes the path through shared interiors, arrival, case and
// presentation. Scroll and focus are restored but clicking Keep changes neither key.
function placeKey(v) {
  const {scroll,listScroll,focus,...place}=v
  return JSON.stringify(place)
}
export const keptIndex=(state)=>state.kept.findIndex(k=>placeKey(k)===placeKey(state.visit))
function arrived(d,v,route,pick,via) {
  const last=route.at(-1)
  const surface=last ? getPlace(d,last).ref : d.root
  const mirror=surface!==d.inspection?.surface?null:v.surface===surface?v.mirror:capture(d,v)
  return {...v,surface,pick,path:route,via,x:0,y:0,z:1,scroll:0,listScroll:0,focus:'',mirror}
}
function jump(d,v,id,via) {
  const path=pathOf(d,id)
  if(d.nodes[id].children.length)return arrived(d,v,path,null,via)
  return arrived(d,v,path.slice(0,-1),path.at(-1).pick,via)
}
function checkRoute(d,path) {
  let here=d.root
  requireThat(Array.isArray(path)&&path.length<=64,'Invalid path')
  for(const step of path) {
    const p=here===step.surface && typeof step.pick==='string' && getPlace(d,step)
    requireThat(p && d.nodes[p.ref].children.length,'Broken placement path')
    here=p.ref
  }
  return here
}
// A gesture retains its first captured visit, even if it pans across several
// regions. Its bookkeeping is transient and never goes into a saved place.
export function cameraStep(d,state,action,gesture,selections){
  const key=pathKey(action.path)
  const crossed=pathKey(state.visit.path)!==key
  // Ascending still points at the child we left. Lateral and inward
  // roaming can recall an exact occurrence, including a deliberate null.
  const parent=action.path.length<state.visit.path.length&&
    key===pathKey(state.visit.path.slice(0,action.path.length))
  if(crossed&&!parent&&action.pick===undefined&&selections?.has(key))
    action={...action,pick:selections.get(key)}
  const next=transition(d,state,{...action,type:'pan',origin:gesture.recorded?undefined:gesture.start??state.visit})
  gesture.start??=state.visit
  if(crossed)gesture.recorded=true
  return next
}
export function transition(d,state,a) {
  const v=state.visit, n=subject(d,v)
  const set=patch=>({...state,visit:{...v,...patch}})
  const push=(visit,origin=v)=>({...state,visit,back:[...state.back.slice(-127),origin]})
  const via=label=>({from:n.id,label,origin:address(v)})
  requireThat(has(operations,a.type),'Unknown action')
  switch(a.type) {
    case 'select':
      requireThat(a.pick===null||getPlace(d,{...v,pick:a.pick}),'Missing appearance')
      return set({pick:a.pick,scroll:0,focus:''})
    case 'pan':{
      if(a.path){
        const surface=checkRoute(d,a.path)
        requireThat(validCamera(a),'Invalid camera')
        const crossed=pathKey(v.path)!==pathKey(a.path)
        const pick=a.pick!==undefined?a.pick:crossed?(a.path.length<v.path.length&&pathKey(v.path.slice(0,a.path.length))===pathKey(a.path)?v.path[a.path.length].pick:null):v.pick
        requireThat(pick===null||getPlace(d,{surface,pick}),'Missing appearance')
        const next=crossed?arrived(d,v,a.path,pick,via('Canvas')):v
        const visit={...next,pick,x:a.x,y:a.y,z:a.z}
        return crossed&&a.origin?push(visit,a.origin):{...state,visit}
      }
      requireThat(finite(a.x)&&finite(a.y),'Pan out of range')
      return set({x:a.x,y:a.y})
    }
    case 'zoom':
      requireThat(finite(a.z)&&a.z>0,'Invalid scale')
      return set({z:Math.max(1e-6,a.z)})
    case 'enter': {
      const p=getPlace(d,{...v,pick:a.pick??v.pick})
      requireThat(p && d.nodes[p.ref].children.length,'No interior at this appearance')
      const route=[...v.path,{surface:v.surface,pick:p.id}]
      requireThat(route.length<=64,'Depth limit')
      return push(arrived(d,v,route,null,via(p.title||d.nodes[p.ref].title)))
    }
    case 'up':{
      if(!v.path.length)return state
      const i=a.depth??v.path.length-1
      requireThat(Number.isInteger(i)&&i>=0&&i<v.path.length,'Missing parent')
      return push(arrived(d,v,v.path.slice(0,i),v.path[i].pick,via('Enclosing surface')))
    }
    case 'back':
      if(!state.back.length)return state
      return {...state,visit:state.back.at(-1),back:state.back.slice(0,-1)}
    case 'follow':{
      const l=n.links.find(x=>x.id===a.id)
      requireThat(l,'Relationship is not available here')
      const next=jump(d,v,l.to,{...via(l.label),edge:l.id})
      if(l.guarded)requireThat(machineView(d,next,subject(d,next))?.arrival===l.id,'Machine refused this connection')
      return push(next)
    }
    case 'inspect': {
      const target=d.inspection
      requireThat(target&&d.nodes[target.surface]?.children?.some(p=>p.id===target.pick),'Inspection unavailable')
      return push({...jump(d,v,target.surface,via('Inspect this canvas')),pick:target.pick,mirror:capture(d,v)})
    }
    case 'find':
      if(has(a,'kept')){
        requireThat(Number.isInteger(a.kept)&&state.kept[a.kept],'Unavailable kept visit')
        return push(state.kept[a.kept])
      }
      return push(jump(d,v,a.id,via('Find')))
    case 'overlay':
      requireThat(questions.includes(a.value),'Unknown question')
      return set({overlay:a.value})
    case 'pivot':
      requireThat(['map','list'].includes(a.view),'Unknown perspective')
      return set({view:a.view})
    case 'seek':
    case 'branch': {
      const cases=changeCase(d,v,n,a)
      if(cases===v.cases)return state
      return a.type==='branch'?push({...v,cases}):set({cases})
    }
    case 'move': {
      requireThat(getPlace(d,v)&&finite(a.x)&&finite(a.y),'Invalid private move')
      const k=posKey(v.surface,v.pick)
      const positions={...state.positions}
      if(a.reset)delete positions[k]
      else positions[k]={x:a.x,y:a.y}
      return {...state,positions}
    }
    case 'keep':{
      const index=keptIndex(state)
      const kept=index<0?[...state.kept,v]:state.kept.filter((_,i)=>i!==index)
      return {...state,kept}
    }
  }
}

function checkVisit(d,v) {
  requireThat(Object.keys(v).sort().join()===Object.keys(home(d)).sort().join(),'Unsupported visit fields')
  requireThat(checkRoute(d,v.path)===v.surface && (v.pick===null||getPlace(d,v)),'That place is unavailable')
  requireThat(validCamera(v)&&[v.scroll,v.listScroll].every(finite)&&
    typeof v.focus==='string'&&['map','list'].includes(v.view)&&questions.includes(v.overlay),'Invalid camera or overlay')
  validateCases(d,v.cases)
  if(v.via!==null) {
    const src=d.nodes[v.via.from]
    requireThat(has(d.nodes,v.via.from)&&typeof v.via.label==='string','Unknown origin')
    const o=v.via.origin
    requireThat(checkRoute(d,o.path)===o.surface && (o.pick===null||getPlace(d,o)) &&
      subject(d,o).id===src.id,'Invalid incoming address')
    if(v.via.edge) requireThat(src.links.some(l=>l.id===v.via.edge&&l.label===v.via.label),'Missing incoming relationship')
  }
  if(v.mirror!==null) {
    const {prior,truncated,...m}=v.mirror
    requireThat(v.surface===d.inspection?.surface&&Array.isArray(prior)&&prior.length<=7&&typeof truncated==='boolean','Invalid inspection')
    for(const frame of [m,...prior]){
      const {id,revision,source,depth,context,...visit}=frame
      requireThat(!has(visit,'mirror'),'Nested snapshot')
      checkVisit(d,{...visit,mirror:null})
      const n=subject(d,visit)
      requireThat(id===n.id&&revision===n.revision&&source===n.source&&depth===visit.path.length&&
        JSON.stringify(context)===JSON.stringify(inspectionContext(d,visit,n)),'Invalid inspection binding')
    }
  }
}
export function save(d,s) {
  return JSON.stringify({format:'private/navigation-4',revision:d.revision,visit:s.visit,back:s.back,kept:s.kept,positions:s.positions})
}
export function restore(d,bytes) {
  const raw=JSON.parse(bytes)
  requireThat(raw.format==='private/navigation-4'&&raw.revision===d.revision,'Saved place needs its original dataset')
  const {visit,back,kept,positions}=raw
  requireThat(Array.isArray(back)&&back.length<=128&&Array.isArray(kept),'Invalid history')
  for(const v of [visit,...back,...kept]) checkVisit(d,v)
  for(const [key,p] of Object.entries(positions)){
    const [surface,pick]=JSON.parse(key)
    requireThat(has(d.nodes,surface)&&getPlace(d,{surface,pick})&&finite(p.x)&&finite(p.y),'Missing moved placement')
  }
  return {visit,back,positions,kept}
}


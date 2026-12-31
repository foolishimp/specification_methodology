// All data is local. Visits reference a catalogue, never a live machine or a grant.
export const operations = {
  select:{name:'Select',rule:'Identify one appearance on the current surface.'},
  pan:{name:'Pan',rule:'Change the visible extent in local coordinates.'},
  zoom:{name:'Zoom',rule:'Change detail. Further zoom into a selected interior is a separate entry.'},
  overlay:{name:'Overlay',rule:'Carry a question about the same subjects. Missing mappings remain visible.'},
  enter:{name:'Drill down',rule:'Enter one declared placement. Save the origin once, including the pre-gesture camera.'},
  up:{name:'Drill up',rule:'Return to the enclosing surface by its chosen placement path.'},
  follow:{name:'Drill through',rule:'Follow a named relationship to the exact target. Keep the incoming edge.'},
  pivot:{name:'Pivot',rule:'Change representation between the map and ordered text while keeping the same anchor.'},
  seek:{name:'Seek',rule:'Change the Harbour clock or observer without running a machine.'},
  branch:{name:'Branch',rule:'Compare a separate synthetic handover with the original without inheriting the late receipt.'},
  back:{name:'Back',rule:'Recover the preceding visit, focus, question and camera even after a cross-project jump.'},
  find:{name:'Find',rule:'Jump to a selected, pinned address. Never resolve names automatically.'},
  inspect:{name:'Inspect this canvas',rule:'Capture one local visit and open the representation of this reader.'},
  move:{name:'Move',rule:'Move one private placement only. Change no facts or relationships.'},
  keep:{name:'Keep',rule:'Keep an exact address for another visit.'}
}
export const questions = ['Structure','Evidence','Cost','Risk','Owner']
export const scenarios = {original:'Original',fast:'Faster',queue:'Queued'}
export const roles = ['Receiver','Supplier','Reviewer']
export const times = [300,301,360,420]
const has=(o,k)=>Object.hasOwn(o,k)
const requireThat=(ok,why)=>{if(!ok)throw Error(why)}
const finite=n=>Number.isFinite(n) && Math.abs(n)<=100000
export const posKey=(s,p)=>JSON.stringify([s,p])
export const getPlace=(d,v)=>d.nodes[v.surface].children.find(p=>p.id===v.pick)
export const subject=(d,v)=>d.nodes[getPlace(d,v)?.ref ?? v.surface]
export const home=()=>({surface:'atlas',pick:'mv',path:[],via:null,view:'map',overlay:'Structure',
  x:0,y:0,z:1,time:300,role:'Receiver',scenario:'original',complete:true,scroll:0,focus:'',listScroll:0,mirror:null})
export const initial=()=>({visit:home(),back:[],positions:{},kept:[]})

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
function capture(d,v) {
  const n=subject(d,v)
  return {id:n.id,surface:v.surface,pick:v.pick,via:v.via?.label??'Direct',
    depth:v.path.length,view:v.view,overlay:v.overlay,x:v.x,y:v.y,z:v.z}
}
function arrived(d,v,route,pick,via) {
  const last=route.at(-1)
  const surface=last ? getPlace(d,last).ref : d.root
  const mirror=surface==='mirror' && v.surface!=='mirror'?capture(d,v):v.mirror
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
export function transition(d,state,a) {
  const v=state.visit, n=subject(d,v)
  const set=patch=>({...state,visit:{...v,...patch}})
  const push=(visit,origin=v)=>({...state,visit,back:[...state.back.slice(-127),origin]})
  const via=label=>({from:n.id,label})
  requireThat(has(operations,a.type),'Unknown action')
  switch(a.type) {
    case 'select':
      requireThat(a.pick===null||getPlace(d,{...v,pick:a.pick}),'Missing appearance')
      return set({pick:a.pick,scroll:0,focus:''})
    case 'pan':
      requireThat(finite(a.x)&&finite(a.y),'Pan out of range')
      return set({x:a.x,y:a.y})
    case 'zoom':
      requireThat(finite(a.z)&&a.z>0,'Invalid scale')
      return set({z:Math.min(2.5,Math.max(.42,a.z))})
    case 'enter': {
      const p=getPlace(d,{...v,pick:a.pick??v.pick})
      requireThat(p && d.nodes[p.ref].children.length,'No interior at this appearance')
      const origin={...v,pick:p.id}
      if(a.start){
        const {x,y,z}=a.start
        requireThat([x,y,z].every(finite)&&z>=.42&&z<=2.5,'Invalid origin')
        Object.assign(origin,{x,y,z})
      }
      const route=[...v.path,{surface:v.surface,pick:p.id}]
      requireThat(route.length<=64,'Depth limit')
      return push(arrived(d,origin,route,null,{from:v.surface,label:p.title||d.nodes[p.ref].title}),origin)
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
      return push(jump(d,v,l.to,{...via(l.label),edge:l.id}))
    }
    case 'inspect':
      return push({...jump(d,v,'mirror',via('Inspect this canvas')),pick:'snapshot',mirror:capture(d,v)})
    case 'find':
      return push(jump(d,v,a.id,via('Find')))
    case 'overlay':
      requireThat(questions.includes(a.value),'Unknown question')
      return set({overlay:a.value})
    case 'pivot':
      requireThat(['map','list'].includes(a.view),'Unknown perspective')
      return set({view:a.view})
    case 'seek':{
      const {time=v.time,role=v.role,complete=v.complete}=a
      requireThat(n.clock==='meter' && times.includes(time)&&roles.includes(role)&&typeof complete==='boolean','Invalid clock or role')
      return set({time,role,complete})
    }
    case 'branch':
      requireThat(n.clock==='meter' && has(scenarios,a.scenario),'Unavailable trial')
      return v.scenario===a.scenario?state:push({...v,scenario:a.scenario})
    case 'move': {
      requireThat(getPlace(d,v)&&finite(a.x)&&finite(a.y),'Invalid private move')
      const k=posKey(v.surface,v.pick)
      const positions={...state.positions}
      if(a.reset)delete positions[k]
      else positions[k]={x:a.x,y:a.y}
      return {...state,positions}
    }
    case 'keep':{
      const kept=state.kept.includes(n.id)?state.kept.filter(k=>k!==n.id):[...state.kept,n.id]
      return {...state,kept}
    }
  }
}

function checkVisit(d,v) {
  requireThat(Object.keys(v).sort().join()===Object.keys(home()).sort().join(),'Unsupported visit fields')
  requireThat(checkRoute(d,v.path)===v.surface && (v.pick===null||getPlace(d,v)),'That place is unavailable')
  requireThat([v.x,v.y,v.z,v.scroll,v.listScroll].every(finite)&&v.z>=.42&&v.z<=2.5&&
    typeof v.focus==='string'&&['map','list'].includes(v.view)&&questions.includes(v.overlay),'Invalid camera or overlay')
  requireThat(roles.includes(v.role)&&times.includes(v.time)&&has(scenarios,v.scenario)&&typeof v.complete==='boolean','Invalid case')
  if(v.via) {
    const src=d.nodes[v.via.from]
    requireThat(has(d.nodes,v.via.from)&&typeof v.via.label==='string','Unknown origin')
    if(v.via.edge) requireThat(src.links.some(l=>l.id===v.via.edge&&l.label===v.via.label),'Missing incoming relationship')
  }
  if(v.mirror) {
    const m=v.mirror
    requireThat(typeof m.id==='string'&&typeof m.surface==='string'&&has(d.nodes,m.surface)&&has(d.nodes,m.id)
      &&(m.pick===null||typeof m.pick==='string'&&getPlace(d,m))&&subject(d,m).id===m.id&&[m.x,m.y,m.z,m.depth].every(finite)
      &&[m.view,m.overlay,m.via].every(x=>typeof x==='string'),'Invalid inspection')
  }
}
export function save(d,s) {
  return JSON.stringify({format:'private/navigation-1',revision:d.revision,visit:s.visit,back:s.back,kept:s.kept,positions:s.positions})
}
export function restore(d,bytes) {
  const raw=JSON.parse(bytes)
  requireThat(raw.format==='private/navigation-1'&&raw.revision===d.revision,'Saved place needs its original dataset')
  const {visit,back,kept,positions}=raw
  requireThat(Array.isArray(back)&&back.length<=128&&Array.isArray(kept)&&kept.every(k=>has(d.nodes,k)),'Invalid history')
  for(const v of [visit,...back]) checkVisit(d,v)
  for(const [key,p] of Object.entries(positions)){
    const [surface,pick]=JSON.parse(key)
    requireThat(has(d.nodes,surface)&&getPlace(d,{surface,pick})&&finite(p.x)&&finite(p.y),'Missing moved placement')
  }
  return {visit,back,positions,kept}
}

export const clock=sec=>'12:'+String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')
export const receiptAtClose=arrival=>Number.isInteger(arrival)&&arrival>=0&&arrival<=300
export function readings(d, placements, visible, confirmed=Infinity) {
  const accepted=new Map()
  for (const p of placements) {
    const reading=d.nodes[p.ref].reading
    if (reading?.eligible && visible && (reading.receipt??0)<=confirmed) accepted.set(p.ref,reading.kWh)
  }
  return {references:placements.length, distinct:accepted.size,
    kWh:accepted.size?[...accepted.values()].reduce((x,y)=>x+y,0):null}
}
// The declared schedule is a hypothesis. Visibility of receipt is a separate fact.
export function observe(d,v) {
  const original=v.scenario==='original'
  const service=original?360:120, wait=v.scenario==='queue'?240:0
  const arrival=service+wait, qualifies=receiptAtClose(arrival)
  const supplier=v.role==='Supplier'
  const received=!supplier && v.time>=arrival
  const value=supplier||received?d.nodes.r7.reading.kWh:null
  const amount=qualifies&&received?value*.20:null
  const held=!supplier&&!qualifies
  const answer=supplier?'Issued at 12:00:00':qualifies?'Eligible · $'+amount.toFixed(2):'Held at close'
  const reason=supplier?'Receiver decision unavailable from this standpoint.':
    received?(qualifies?'Received by close':'Late receipt')+' · '+clock(arrival)+'. '+(qualifies?'No payment issued.':'Original hold preserved.'):
    v.complete?'Complete inbox through '+clock(v.time)+'. No qualifying receipt.':'Incomplete inbox. The reason for the recorded hold is unresolved.'
  return {answer,reason,amount,held,value,receipt:received?arrival:null,service,wait,
    regional:readings(d,d.nodes.regional.children,received,v.time),original}
}
export function projection(d,v,n) {
  const meter=n.clock==='meter'?observe(d,v):null
  if(v.overlay==='Owner')return n.owner
  if(v.overlay==='Cost') {
    if (meter&&['terminal','harbour','price-code','cost-model','cost','port','r7'].includes(n.id))
      return meter.amount===null?'No eligible charge':'$'+meter.amount.toFixed(2)+' eligible'
    return n.amount||'No cost mapping'
  }
  if(v.overlay==='Risk')return n.risk || (meter?(v.role==='Supplier'?'Receiver unknown':meter.held?'Settlement held':'Approval open'):'Unassessed')
  if(v.overlay==='Evidence') {
    if(n.result)return n.result
    if(meter) {
      if(n.id==='regional')return meter.regional.kWh===null?'Awaiting receipts':meter.regional.kWh+' kWh'
      if(n.id==='r8')return 'Excluded'
      if(n.id==='r9')return v.role!=='Supplier' && v.time>=n.reading.receipt ?n.reading.kWh+' kWh':'Value unknown'
      if(['r7','m1','port','source'].includes(n.id))return meter.value===null?'Value unknown':meter.value+' kWh'
      return meter.answer
    }
    return n.evidence?.length ? n.evidence.length+' sources' : n.basis
  }
  return n.kind
}

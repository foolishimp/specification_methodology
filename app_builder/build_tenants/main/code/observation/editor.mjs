import {publish} from './window.mjs'

// Immutable project edits replace the apps array. Runs and camera changes
// reuse it. Historic views replace only the recorded application.
const scenes=new WeakMap()
const cell=(x,n)=>Math.floor(x/n+.5)
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
const bytes=value=>new TextEncoder().encode(JSON.stringify(value)).length
export function scene(s){
  const {apps,runs}=s.project
  let current=scenes.get(apps)
  if(!current){
    current=build(apps)
    scenes.set(apps,current)
  }
  const record=runs[s.cursors[s.active]?.run]?.app
  if(!record||record.revision===current.app(s.active)?.revision)return current
  let previous=current.history.get(record)
  if(!previous){
    previous=build(apps.map(a=>a.id===record.id?record:a))
    current.history.set(record,previous)
  }
  return previous
}

export function build(apps){
  const byId=new Map(),byUnit=new Map(),entries=[]
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
  for(const app of apps){
    byId.set(app.id,app)
    for(const u of app.units){
      const {x,y,id,name}=u
      x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)
      byUnit.set(id,{unit:u,app})
      entries.push({id,app:app.id,revision:app.revision,name,group:app.name,
        x:cell(x,256),y:cell(y,192),px:x,py:y,skin:u.model.skin})
    }
  }
  const extent=entries.length?[{x:x0,y:y0},{x:x1,y:y1}]:[]
  const index=publish(entries,()=>crypto.randomUUID())
  function observe(cam,size,{offset,revision=index.revision,limit=16}={}){
    if(![cam.x,cam.y,cam.k,size.w,size.h].every(Number.isFinite)||cam.k<=0)throw Error('Invalid camera')
    const axis=(p,length,unit)=>{
      const a=cell(p-length/2/cam.k,unit),b=cell(p+length/2/cam.k,unit)
      return b-a<8?[a,b-a+1,false]:[cell(p,unit)-4,8,true]
    }
    const [x,w,wide]=axis(cam.x,size.w,256),[y,h,tall]=axis(cam.y,size.h,192)
    const window={x:clamp(x,-1e6,1e6),y:clamp(y,-1e6,1e6),w,h}
    const view=index.query({...window,revision,offset},{items:limit})
    const result={window,revision,view,work:index.work(),limited:wide||tall||x!==window.x||y!==window.y}
    // Long international names can consume the byte budget before the row
    // bound. Retain exact spatial membership and an explicit continuation.
    if(view.kind!=='summary' && bytes(result)>12288){
      view.kind='page'
      view.count??=view.items.length
      view.offset??=0
      do{
        view.items.pop()
        view.next=view.offset+view.items.length
      }while(view.items.length && bytes(result)>12288)
      if(!view.items.length)throw Error('A single record exceeds the observation budget')
    }
    return {...result,bytes:bytes(result)}
  }
  // A committed private move republishes centres, never the application.
  // Observations still go through the same bounded, revocable reader.
  const positioned=place=>build(apps.map(app=>({...app,units:app.units.map(u=>place(app,u))})))
  return {observe,positioned,extent,history:new WeakMap(),app:id=>byId.get(id),unit:id=>byUnit.get(id)?.unit,
    owner:id=>byUnit.get(id)?.app,
    revision:index.revision}
}

// The local host owns this handle. A saved address never includes a handle.
// Check on issue and again on delivery, including revoke followed by regrant.
export function access(allowed=true){
  let epoch={allowed}
  return {
    replace(allowed){epoch={allowed:allowed===true}},
    connect(){
      const issued=epoch
      function check(){
        if(issued!==epoch)throw Error('Permission changed')
        if(!issued.allowed)throw Error('Access withheld')
      }
      function observe(source,...args){check();return source.observe(...args)}
      return {check,observe,async deliver(...args){
        const result=observe(...args)
        await Promise.resolve()
        check()
        return result
      }}
    }
  }
}

// Native selectors can otherwise materialize an unbounded list even when
// the canvas itself is finite. Build lookup tables per immutable publication.
const directories=new WeakMap(),recordings=new WeakMap()
export function directory(apps){
  if(!directories.has(apps)){
    const ordinals=new Map(apps.map((a,i)=>[a.id,i]))
    directories.set(apps,{ordinal:id=>ordinals.get(id),app:id=>apps[ordinals.get(id)]})
  }
  return directories.get(apps)
}
export function recordingsFor(project,app){
  const {runs}=project
  if(!recordings.has(runs)){
    const byApp=new Map()
    for(let i=0;i<runs.length;i++){
      const r=runs[i],id=r.app.id
      if(!byApp.has(id))byApp.set(id,{list:[],latest:new Map(),ordinal:new Map()})
      const {list,latest,ordinal}=byApp.get(id)
      ordinal.set(i,list.length)
      list.push({r,i})
      latest.set(r.app.revision,i)
    }
    recordings.set(runs,byApp)
  }
  return recordings.get(runs).get(app.id)
}

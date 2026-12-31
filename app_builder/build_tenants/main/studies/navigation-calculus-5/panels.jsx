import React,{useRef,useState} from 'react'
import {Map as MapIcon,PanelBottomClose,Trash2,Plus} from 'lucide-react'
import {pathKey,project,unproject,clamp} from './geometry.mjs'
import {trail,label,override,miniCamera,miniTarget,viewport,snapshot,editViews,autoMini} from './detail.mjs'

export function Areas({world,v,prefs,setPrefs,close}){
  const current=world.frames.get(pathKey(v.path))
  const selected=current.sites.find(p=>p.id===v.pick)?.inside
  const [query,search]=useState('')
  const frames=[...world.frames.values()]
  const rows=[...new Set([selected,current,...frames.filter(f=>prefs.rules[f.key]),...frames])].filter(Boolean)
  function apply(f,mode,focus=false){
    setPrefs(override(prefs,f.key,mode,focus))
    if(focus)close()
  }
  return <>
    <p>Custom starts minimal. Each choice carries into its children. Focus shows just that branch in full and clears other choices. Use Maximum on several rows to keep them together.</p>
    <div className="viewRow">
      <input type="search" placeholder="Find any region or path" aria-label="Find a region" value={query} onChange={e=>search(e.target.value)}/>
      <button onClick={()=>setPrefs({...prefs,mode:'Custom',rules:{}})}>Clear all</button>
    </div>
    <div className="areaList">
      {rows.filter(f=>(trail(f)+' '+f.key).toLowerCase().includes(query.trim().toLowerCase())).map(f=>{
        let parent=f.parent
        while(parent&&!prefs.rules[parent.key])parent=parent.parent
        const inherited=parent?prefs.rules[parent.key]:'Minimal'
        return <div className="areaRow" key={f.key}>
          <div><small>{f===selected?'Selected · ':f===current?'Here · ':''}{f.parent?trail(f.parent):'Base detail'}</small>
            <strong>{label(f)}</strong></div>
          <select aria-label={'Detail for '+trail(f)} value={prefs.rules[f.key]||'Inherit'} onChange={e=>apply(f,e.target.value)}>
            <option value="Inherit">Inherit · {inherited}</option>
            <option>Minimal</option><option>Automatic</option><option>Maximum</option>
          </select>
          {f.parent&&<button aria-label={'Focus '+trail(f)} onClick={()=>apply(f,'Maximum',true)}>Focus</button>}
        </div>
      })}
    </div>
    <div className="viewRow"><span role="status">{Object.keys(prefs.rules).length} choices · {prefs.mode}</span><button className="accent" onClick={close}>Done</button></div>
  </>
}

export function Views({world,d,v,prefs,library,setLibrary,open}){
  const [name,rename]=useState('')
  const {items,notice}=library
  const title=name.trim()
  const [pending,confirm]=useState(null)
  function write(values,removed){
    const result=editViews(d,world,library,values)
    if(removed&&!result.stale)result.notice=result.source===undefined
      ?'Removed “'+removed+'” here only. Local deletion could not be verified.'
      :'Deleted “'+removed+'” from this browser.'
    setLibrary(result)
    confirm(null)
    if(!result.stale)rename('')
  }
  return <>
    <p>Save the map position, selection, overlay, detail, areas and minimap here. Opening a view keeps your current trial and layout. Back restores the previous place and map settings.</p>
    <form className="viewRow" onSubmit={e=>{e.preventDefault();write([...items,snapshot(title,v,prefs)])}}>
      <input aria-label="View name" placeholder="Name this view" maxLength={48} value={name} onChange={e=>rename(e.target.value)}/>
      <button type="submit" className="accent" disabled={!!pending||!title||items.length>=32||items.some(x=>x.name===title)}><Plus/>Save view</button>
    </form>
    <small role="status">{notice||items.length+' of 32 local views'}</small>
    {items.map(item=>pending===item?<div className="forgetView" key={item.name}>
      <p>Delete “{item.name}” from My views in this browser? Other views, your saved place, open map and trial stay unchanged.</p>
      <div className="viewRow">
        <button autoFocus onClick={()=>confirm(null)}>Cancel</button>
        <button onClick={()=>write(items.filter(x=>x!==item),item.name)}>Confirm delete</button>
      </div>
    </div>:<div className="viewRow savedRow" key={item.name}>
      <button aria-label={'Open view '+item.name} onClick={()=>open(item)}><strong>{item.name}</strong><small>{item.prefs.mode} · {item.overlay}</small></button>
      <button disabled={!!pending} aria-label={'Update view '+item.name} onClick={()=>write(items.map(x=>x===item?snapshot(x.name,v,prefs):x))}>Update</button>
      <button aria-label={'Delete view '+item.name} onClick={()=>confirm(item)}><Trash2/></button>
    </div>)}
  </>
}

const box={w:192,h:133}
export function Minimap({desk,percent,world,current,c,size,prefs,setPrefs,move}){
  const [lock,freeze]=useState(null),drag=useRef(null)
  const open=prefs.mini==='open'||prefs.mini==='auto'&&current.parent&&autoMini(size,percent)
  const scope=lock||world.frames.get(prefs.scope)||current.parent||world.root
  const mini=miniCamera(scope,box,c,size)
  const ancestors=new Set([world.root])
  for(let f=current;f;f=f.parent)ancestors.add(f)
  ancestors.add(scope)
  const view=viewport(mini,c,size)
  const boundary=f=>{
    const {x,y}=project(mini,f),width=f.width*f.unit*mini.k,height=f.height*f.unit*mini.k
    return {x:x-width/2,y:y-height/2,width,height}
  }
  const point=e=>{
    const r=e.currentTarget.getBoundingClientRect()
    return {x:((e.clientX-r.left)/r.width-.5)*box.w,y:((e.clientY-r.top)/r.height-.5)*box.h}
  }
  function down(e){
    if(e.button!==0||drag.current)return
    e.preventDefault()
    e.currentTarget.focus({preventScroll:true})
    e.currentTarget.setPointerCapture(e.pointerId)
    const p=point(e),inside=p.x>=view.x&&p.x<=view.x+view.width&&p.y>=view.y&&p.y<=view.y+view.height
    const start=inside?c:{...unproject(mini,p),k:c.k}
    drag.current={id:e.pointerId,start,p,mini,g:{},moved:false}
    freeze(scope)

  }
  function pan(e){
    const a=drag.current
    if(a?.id!==e.pointerId)return
    const p=point(e)
    if(!a.moved&&Math.hypot(p.x-a.p.x,p.y-a.p.y)<2)return
    a.moved=true
    move(miniTarget(a.start,p,a.mini,a.p),a.g)
  }
  function release(e){
    const a=drag.current
    if(a?.id!==e.pointerId)return
    if(e.type==='pointerup'&&!a.moved)move({...unproject(a.mini,a.p),k:a.start.k},a.g)
    drag.current=null
    freeze(null)
  }
  function key(e){
    if(e.metaKey||e.ctrlKey||e.altKey)return
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(!dir)return
    e.preventDefault()
    const step=(e.shiftKey?2:12)/mini.k
    move({...c,x:c.x+dir[0]*step,y:c.y+dir[1]*step},{})
  }
  const plot=(open||lock)&&<div className="locator">
      <select aria-label="Minimap scope" value={prefs.scope} onChange={e=>setPrefs({...prefs,scope:e.target.value})}>
        <option value="auto">Auto · {label(current.parent||world.root)}</option>
        {[...ancestors].map(f=><option key={f.key} value={f.key}>Pin · {trail(f)}</option>)}
      </select>
      <button className="miniPlot" aria-label="Navigate minimap" title="Tap to centre · drag the window · arrows to pan · Enter to centre"
        data-scope={scope.key} onKeyDown={key} onPointerDown={down} onPointerMove={pan}
        onBlur={()=>{drag.current=null;freeze(null)}} onPointerUp={release} onLostPointerCapture={release} onPointerCancel={release}
        onClick={e=>{if(!e.detail)move({x:scope.x,y:scope.y,k:c.k},{})}}>
        <svg viewBox="-96 -66.5 192 133" aria-hidden="true">
          <rect {...boundary(scope)} rx="7" fill="#13273a" stroke="#385675"/>
          {scope.edges.map(({a,b,edge},i)=>{
            const s=project(mini,a),t=project(mini,b)
            return <line key={i} x1={s.x} y1={s.y} x2={t.x} y2={t.y} stroke="#8ba4bf" opacity=".44"/>
          })}
          {scope.sites.map(p=>{
            const {x,y}=project(mini,p),color=p.n.colour||'#94bbd2'
            return p.inside?<g key={p.id}><rect {...boundary(p.inside)} fill={color} stroke={color} fillOpacity=".13" strokeOpacity=".65" rx="3"/>
              {p.inside.sites.map(q=>{
                const r=project(mini,q)
                return <circle key={q.id} cx={r.x} cy={r.y} r="1.35" fill={color}/>
              })}</g>:<circle key={p.id} cx={x} cy={y} r="3" fill={color}/>
          })}
          <rect {...boundary(current)} stroke="#ffc677" fill="none" strokeWidth="1.5" rx="3"/>
          <rect className="windowBox" {...view} stroke="#92fff0" fill="#6affeb" fillOpacity=".15" strokeWidth="1.6"/>
          <circle cx={clamp(view.x+view.width/2,-93,93)} cy={clamp(view.y+view.height/2,-63,63)} r="2.6" fill="white"/>
        </svg>
      </button>
    </div>
  return <>
    {desk&&desk(plot)}
    <div className="miniDock">
    {!desk&&plot}
    <button className="miniToggle tools" aria-label="Minimap" aria-expanded={!!open} onClick={()=>setPrefs({...prefs,mini:open?'closed':'open'})}>
      {open?<PanelBottomClose/>:<MapIcon/>} <span>Minimap</span>
    </button>
  </div></>
}

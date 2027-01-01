import {createRef,useRef,useState,useEffect} from 'react'
import {Columns2,Rows2,Bookmark,Pin,X} from 'lucide-react'
import {Board,Timeline} from './board.jsx'
import {runCaption} from './instruments.jsx'
import {resolvePosition} from './visits.mjs'
import {read,step} from './workspace.mjs'
import {scene,access} from '../../code/observation/editor.mjs'
import {Panes} from './panes.jsx'
import {leaves,nextPane,replace,divider,slots} from './layout.mjs'
import {places,loadLayouts} from './places.mjs'

const paused=s=>({...s,playing:false,past:[],future:[]})
export function readers(){
  const permitted=!document.querySelector('meta[name="mv-withhold-comparison"]')
  return [access().connect(),access(permitted).connect()]
}
export function Saved({restore}){
  const [version,refresh]=useState(0)
  let rows
  try{rows=places(localStorage).list()}catch{return <p>Private storage unavailable. Use a canvas file.</p>}
  if(!rows.length)return null
  return <section aria-label="My views" key={version}><h2>My views</h2>
    {rows.map(row=><button className="return" key={row.key} disabled={row.broken}
      onClick={()=>restore(row.key)}><Bookmark/>{row.name}<small>{row.split?'Split layout':'Place'}</small></button>)}
    <button onClick={()=>{
      if(confirm('Forget private views and their local snapshots in this browser? Saved projects will stay.')){
        places(localStorage).forget();refresh(version+1)
      }
    }}>Forget my views</button>
  </section>
}

function reading(main,pane){
  const {linked,follow}=pane
  let peer=pane.s
  if(follow){
    if(!scene(main).app(peer.active))return null
    peer={...peer,project:main.project,cursors:main.cursors,issued:main.issued}
  }
  const selected=read(main).unit
  if(linked&&selected&&scene(peer).app(peer.active)?.units.some(u=>u.id===selected.id))
    peer={...peer,selected:{...peer.selected,[peer.active]:selected.id}}
  return peer
}

export function Desk({s,send,brush,place,cancel,tools,tell,initial,accessors,restore,visible}){
  const [tree,setTree]=useState(initial?.tree??'A')
  const [active,activate]=useState(initial?.active??'A')
  const [peers,update]=useState(initial?.peers??{})
  const [issue,report]=useState(initial?.issue??'')
  const [saving,save]=useState(false)
  const [layouts,setLayouts]=useState(loadLayouts)
  const [handles]=useState(()=>Object.fromEntries(slots.map(id=>[id,id==='A'?tools:createRef()])))
  const dialog=useRef(null)
  const [reader,peerReader]=accessors
  const ids=leaves(tree).sort(),dest=nextPane(tree)
  const views={A:s}
  for(const [id,pane] of Object.entries(peers))views[id]=reading(s,pane)
  useEffect(()=>{if(saving)dialog.current.showModal()},[saving])
  function focus(id){
    activate(id)
    requestAnimationFrame(()=>handles[id].current?.board(true))
  }
  function split(axis,src=active,pin){
    try{
      peerReader.check()
      if(!dest||!views[src])throw Error('Comparison unavailable')
      const pose=handles[src].current.snapshot()
      pose.visits={kept:[],trail:[],pin}
      if(pin){pose.hud=[];pose.tray=false}
      const copy={s:paused(views[src]),pose,linked:false,follow:false}
      update({...peers,[dest]:copy})
      setTree(replace(tree,src,{a:src,b:dest,axis,ratio:divider.centre}))
      report('')
      focus(dest)
    }catch(e){report(e.message)}
  }
  function close(id){
    if(id==='A')return
    const rest={...peers}
    delete rest[id]
    update(rest)
    setTree(replace(tree,id,null))
    if(active===id)focus('A')
  }
  async function remember(e){
    e.preventDefault()
    try{
      const name=e.currentTarget.elements.title.value.trim()
      if(!name)return
      const split=e.currentTarget.elements.both?.checked
      const copies={}
      if(split){
        peerReader.check()
        for(const [id,{linked,follow}] of Object.entries(peers)){
          if(!views[id])throw Error('Comparison unavailable')
          copies[id]={s:views[id],pose:handles[id].current.snapshot(),linked,follow}
        }
      }
      await places(localStorage).save({name,tree:split?tree:'A',active:split?active:'A',
        main:{s,pose:tools.current.snapshot()},peers:copies})
      save(false);tell('Saved in Projects · My views')
    }catch{tell('Cannot save this view. Check access and local storage.');save(false)}
  }
  function render(id){
    if(id==='A')return <>
      <Board {...{s,send,brush,place,cancel,tools,reader,restore,visible,layouts,setLayouts}} initial={initial?.main.pose}
        inspect={dest?pin=>split('x','A',pin):undefined}/>
      {s.view==='timeline'&&<Timeline {...{s,send}}/>}
    </>
    const peer=views[id],{linked,follow,pose}=peers[id],x=peer&&read(peer)
    const patch=fields=>update(all=>({...all,[id]:{...all[id],...fields}}))
    const peerSend=m=>{
      if(!['activate','view','plan','expand','seek'].includes(m.type))return
      try{
        if(['activate','seek'].includes(m.type))handles[id].current?.depart()
        patch({s:step(peer,m),linked:linked&&!['activate','seek'].includes(m.type),follow:follow&&m.type!=='seek'})
      }catch(e){tell(e.message)}
    }
    const pin=pose.visits?.pin
    let captured
    if(pin&&peer){
      try{captured=resolvePosition(peer,pin,peerReader)}catch{captured=null}
    }
    return <section className="peer" aria-label={id==='B'?'Comparison':'Comparison '+id}>
      <div className="viewbar">
        <b>{id}</b>
        <button aria-pressed={follow} onClick={()=>patch({s:peer??peers[id].s,follow:!follow})}>
          <Pin/>{follow?'Pin here':'Follow live'}</button>
        <button aria-pressed={linked} onClick={()=>patch({linked:!linked})}>Link subject</button>
        {peer&&<select aria-label={'Perspective '+id} value={peer.view} onChange={e=>peerSend({type:'view',view:e.target.value})}>
          <option value="world">World</option><option value="systems">Systems</option>
          <option value="timeline">Timeline</option>
        </select>}
        <button aria-label={'Close comparison '+id} onClick={()=>close(id)}><X/></button>
      </div>
      {peer?<>
        <div className="standing" tabIndex="0"><strong>{follow?'Following':'Pinned'} · {x.app.name} R{x.app.revision}</strong>
          <span>{runCaption(peer)}</span>
          {pin&&<details className="pin-source">
            <summary>Observation · {pin.question}</summary>
            {captured?<><p>{pin.title} · {runCaption(captured)}</p>
              <p>Source · {pin.app} R{pin.revision} · {pin.event}</p>
              <button onClick={()=>handles[id].current.visit(pin)}>Return to pin</button></>:
              <p>Original reading unavailable</p>}
          </details>}
          {linked&&(!x.unit||x.unit.id!==read(s).unit?.id)&&<span>Subject unavailable in this view</span>}
        </div>
        {peer.view==='timeline'&&<Timeline s={peer} send={peerSend}/>}
        <Board s={peer} peer={id} visible={visible} {...{layouts,setLayouts}} send={peerSend} cancel={()=>{}} tools={handles[id]}
          reader={peerReader} initial={pose} restore={next=>patch({s:next,linked:false,follow:false})}/>
      </>:<p>Application no longer available. Pin the earlier view.</p>}
    </section>
  }
  return <div className="desk">
    <div className="viewbar layout-tools">
      {ids.length>1&&ids.map(id=><button key={id} aria-pressed={id===active}
        aria-label={'Focus pane '+id} title={id==='A'?'A · Editor':id+' · Comparison'} onClick={()=>focus(id)}>{id}</button>)}
      <button disabled={!dest||!views[active]} onClick={()=>split('x')}><Columns2/>Split right</button>
      <button disabled={!dest||!views[active]} onClick={()=>split('y')}><Rows2/>Split below</button>
      {ids.length>1&&<button disabled={active==='A'} title={active==='A'?'A owns the open draft':'Close '+active}
        onClick={()=>close(active)}><X/>Close pane</button>}
      <button onClick={()=>save(true)}><Bookmark/>Save place</button>
    </div>
    {issue&&<div role="status" className="denied">{issue} · Comparison unavailable
      <button aria-label="Dismiss" onClick={()=>report('')}><X/></button></div>}
    <Panes {...{tree,setTree,active,activate}}>{render}</Panes>
    {saving&&<dialog ref={dialog} onCancel={()=>save(false)} aria-label="Save private view">
      <form onSubmit={remember}>
        <h2>Save place</h2><p>Keep this revision and camera privately on this device.</p>
        <label>View name<input name="title" required maxLength={80} defaultValue={read(s).app.name}/></label>
        {ids.length>1&&<label className="check"><input name="both" type="checkbox" defaultChecked/> Save layout with all comparisons</label>}
        <div className="actions"><button type="button" onClick={()=>save(false)}>Cancel</button>
          <button className="primary">Save view</button></div>
      </form>
    </dialog>}
  </div>
}

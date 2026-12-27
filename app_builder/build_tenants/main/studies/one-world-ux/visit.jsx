import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {
  ArrowLeft, Camera, ChartGantt, CircleAlert, CircleCheck, Clock3, Cpu, GitFork, Link2, LockKeyhole,
  Network, Pin, ScanSearch, SlidersHorizontal, Users, X
} from 'lucide-react'
import {projectionToken,acceptProjection} from '../one-world-play/projection.mjs'
import {trials} from '../one-world-play/model.mjs'
import {clock,roles,returnFocus,study,trialOf} from './presentation.mjs'
import {Dialog,Select} from './controls.jsx'
import {Scene} from './scenes.jsx'

function useProjection(pane,refresh){
  const {id,answer,detached}=pane,session=study.layout.session
  const freshness=study.status(id)==='unknown'?'unknown':'confirmed'
  const worker=useRef(null)
  const allowed=study.access&&!!answer
  const token=allowed&&detached?projectionToken(pane,freshness,session):null
  const [reply,setReply]=useState(null)
  // The reader's lease can expire even while the user isn't interacting.
  useEffect(()=>{
    if(!allowed||pane.place.question.position!=='latest'||freshness==='unknown')return
    const timer=setInterval(()=>{if(study.status(id)==='unknown')refresh()},200)
    return ()=>clearInterval(timer)
  },[id,allowed,answer,freshness,refresh])

  useEffect(()=>{
    if(!token){
      worker.current?.terminate()
      worker.current=null
      setReply(null)
      return
    }
    if(document.activeElement?.closest('[data-visit]')?.dataset.visit===id&&document.activeElement.closest('.scene')){
      document.getElementById(id+'-heading')?.focus()
    }
    try{
      if(!worker.current){
        const url=URL.createObjectURL(new Blob([__PROJECTION_WORKER__],{type:'text/javascript'}))
        try{worker.current=new Worker(url)}finally{URL.revokeObjectURL(url)}
      }
      worker.current.onerror=()=>setReply({token,error:'Isolated projection unavailable. Close this visit to return to the local view.'})
      worker.current.onmessage=({data})=>{
        if(data.token===token)setReply(data)
      }
      worker.current.postMessage({token,input:study.projectionInput(id),place:pane.place,freshness,delay:40})
    }catch(error){setReply({token,error:'Isolated projection unavailable. '+error.message})}
  },[token])
  useEffect(()=>()=>worker.current?.terminate(),[])
  // Guard at paint as well as delivery. An old result can still be in React state.
  const accepted=!!token&&reply?.result&&acceptProjection(pane,reply.token,reply.result,freshness,session)
  useLayoutEffect(()=>{returnFocus(id)})
  const shown=!allowed?null:!detached?study.scene(id):accepted?reply.result:null
  return {shown,freshness,error:token&&reply?.token===token?reply.error:null}
}

const modes=[['linked','Linked'],['pinned','Pinned'],['local','Independent']]
const modeName=value=>modes.find(([v])=>v===value)?.[1].toLowerCase()
const perspectives=[['timeline','Journey',ChartGantt],['systems','Systems',Network],['responsibility','Responsibility',Users]]
const cameras=[['top-down','Top-down'],['isometric','Isometric'],['text','Text']]
const zooms=[.8,1,1.25,1.5].map(z=>[z,z*100+'%'])
const policies=[['hard','Receipt by close'],['wait','Wait for both']]

function Settings({pane,letter,choose,close}){
  const {id}=pane,peer=study.layout.panes.find(p=>p.id!==id)
  const setMode=(coordinate,mode,from)=>study.act({type:'mode',pane:id,coordinate,mode,...(from?{from}: {})})
  const run=fn=>()=>{close();choose(fn)}
  return <Dialog title={'Visit '+letter+' settings'} onClose={close}>
    <div className="form-list">
      <h3>Link visits</h3>
      <p>Linked visits move together. Pin a value to keep it when the other visit changes. You can still change it here.</p>
      <div className="setting-fields">
        {['time','subject'].map((key,i)=><Select key={key} caption={i?'Role and trial':'Time'}
          label={(i?'Subject':'Time')+' mode '+letter} options={modes} value={pane[key+'Mode']}
          onChange={e=>choose(()=>setMode(key,e.target.value))}/>)}
      </div>
      {peer&&<>
        <button onClick={run(()=>setMode('time','linked',peer.id))}>Catch up to other time</button>
        <button onClick={run(()=>setMode('subject','linked',peer.id))}>Follow other subject</button>
      </>}
      <hr/>
      <h3>Evidence &amp; projection</h3>
      <p>Detaching uses a separate local worker and makes both settings independent.</p>
      <button onClick={run(()=>study.act({type:'detach',pane:id}))} disabled={pane.detached}><Cpu/>Detach to isolated projection</button>
      <button onClick={run(()=>study.seek(id,'latest'))} disabled={!study.access||pane.place.question.position===null}>Request latest</button>
      <button onClick={run(()=>study.refresh(id))} disabled={!study.access}>Refresh evidence</button>
      <button onClick={run(()=>study.fail(id))} disabled={!study.access}>Try failed refresh</button>
    </div>
  </Dialog>
}

function Reader({pane,choose}){
  const {id}=pane,q=pane.place.question,trial=trialOf(q),isStatic=q.position===null
  return <div className="reader">
    <Select caption="Read as" label="Read as" id={id+'-role'} options={Object.entries(roles)}
      value={q.role} disabled={isStatic} onChange={e=>choose(()=>study.setRole(id,e.target.value),e)}/>
    {q.role==='record'&&<>
      <Select caption="Trial" label="Trial" id={id+'-trial'} value={trial.id} options={[...trials,['builder','Exercise 02 · Builder']]}
        onChange={e=>choose(()=>e.target.value==='builder'?study.builder(id):study.setTrial(id,e.target.value,trial.policy),e)}/>
      <Select caption="Policy" label="Policy" id={id+'-policy'} disabled={isStatic} value={trial.policy} options={policies}
        onChange={e=>choose(()=>study.setTrial(id,trial.id,e.target.value),e)}/>
    </>}
  </div>
}

function ViewTools({pane,choose}){
  const {id,place}=pane
  return <div className="tools">
    <div className="views" role="group" aria-label="Perspective">
      {perspectives.map(([value,name,Icon])=><button key={value} id={id+'-'+value}
        aria-pressed={place.perspective===value} onClick={e=>choose(()=>study.act({type:'perspective',pane:id,perspective:value}),e)}>
        <Icon/>{name}
      </button>)}
    </div>
    <div className="lens">
      <Select icon={Camera} label="Camera" title="Camera" id={id+'-camera'} options={cameras} value={place.camera}
        onChange={e=>choose(()=>study.act({type:'camera',pane:id,camera:e.target.value}),e)}/>
      <Select label="Zoom" title="Zoom" id={id+'-zoom'} options={zooms} value={place.viewport.zoom}
        onChange={e=>choose(()=>study.act({type:'viewport',pane:id,viewport:{...place.viewport,zoom:+e.target.value}}),e)}/>
    </div>
  </div>
}

function Outcome({shown,isStatic,freshness,pane}){
  const state=shown?.scene.state
  const [title,Icon]=isStatic?['Follow the decision',GitFork]:({
    blocked:['The close is blocked',CircleAlert],ready:['The packet can form',CircleCheck],
    waiting:['Waiting for required evidence',Clock3]
  }[state]??['Evidence at this position',Clock3])
  const unknown=freshness==='unknown'
  const status=unknown?'Last confirmation · freshness unknown':isStatic?'Pinned catalogue':
    pane.place.question.position==='latest'?'Latest confirmed':'History through '+clock(shown.position.through)
  return <div className="scene-heading">
    <h3 className={state} aria-live="polite"><Icon/>{title}</h3>
    <span className={unknown?'uncertain':''}>{status}</span>
  </div>
}

export function Visit({pane,letter,action,refresh}){
  const {id,place,timeMode,subjectMode}=pane,q=place.question
  const active=study.layout.active===id,split=study.layout.panes.length>1,isStatic=q.position===null
  const [settings,setSettings]=useState(false)
  const {shown,freshness,error}=useProjection(pane,refresh)
  const choose=(fn,event,back)=>{activate();action(id,fn,event,back)}
  const back=()=>choose(()=>study.act({type:'back',pane:id}),null,true)
  function activate(){
    if(study.layout.active!==id){
      study.act({type:'activate',pane:id})
      refresh()
    }
  }
  function both(mode){
    for(const coordinate of ['time','subject'])study.act({type:'mode',pane:id,coordinate,mode})
    if(mode==='local')study.setRole(id,'record')
  }
  const pinned=timeMode==='pinned'&&subjectMode==='pinned'
  const SyncIcon=pinned?Pin:timeMode==='linked'&&subjectMode==='linked'?Link2:GitFork
  return <section className={'pane'+(active?' active':'')} aria-label={'Visit '+letter} data-visit={id}
    onFocusCapture={activate} onPointerDown={activate}
    onKeyDown={e=>{if(!settings&&e.altKey&&e.key==='ArrowLeft'){e.preventDefault();back()}}}>
    <div className="visit-top">
      <div className="identity">
        <button className="letter" aria-pressed={active} aria-label={'Activate visit '+letter} onClick={activate}>{letter}</button>
        <div>
          <h2 id={id+'-heading'} tabIndex="-1">{!study.access?'Paused visit':isStatic?'The build chain':
            (q.role==='record'?trialOf(q).name:'G7')+' close'}
            {study.access&&!isStatic&&split&&<span> · {q.position==='latest'&&!shown?'Latest':clock(shown?.position.through??q.position)}</span>}
          </h2>
          <div className="sync"><SyncIcon/>Time {modeName(timeMode)} · Role &amp; trial {modeName(subjectMode)}</div>
        </div>
      </div>
      <div className="visit-actions">
        <button id={id+'-back'} disabled={!pane.back.length} onClick={back} title="Back (Alt + ←)"><ArrowLeft/>Back</button>
        <button aria-label="Visit settings" title="Visit settings" className="icon" onClick={()=>setSettings(true)}><SlidersHorizontal/></button>
        {split&&<button aria-label={'Close visit '+letter} title={'Close visit '+letter} className="icon quiet"
          onClick={()=>choose(()=>study.act({type:'close',pane:id}))}><X/></button>}
      </div>
      {study.access&&<Reader pane={pane} choose={choose}/>}
      <div className="quick">
        <button className="quiet" aria-pressed={pinned} onClick={()=>pinned?setSettings(true):choose(()=>both('pinned'))}
          title={pinned?'Change pins in Visit settings':'Keep this time, role and trial when the other visit changes'}>
          <Pin/>{pinned?'Pinned · Edit':'Pin this view'}
        </button>
        <button className="quiet" disabled={!study.access||isStatic} onClick={()=>choose(()=>both('local'))}
          title="Read the full record without moving another visit"><ScanSearch/>Inspect independently</button>
      </div>
    </div>
    {settings&&<Settings {...{pane,letter,choose}} close={()=>setSettings(false)}/>}
    <ViewTools pane={pane} choose={choose}/>
    {pane.detached&&<div className="isolated"><Cpu/>Isolated projection</div>}
    {shown?<div className="scene">
      <div className="map-panel">
        <Outcome {...{shown,isStatic,freshness,pane}}/>
        <Scene.Map {...{shown,pane,choose}}/>
        <p className="reference">{q.subject} · {q.trial??'pinned catalogue'} · {q.branch??'no branch'}</p>
      </div>
      <Scene.Inspector {...{shown,pane,choose,letter}}/>
    </div>:<div className="empty">
      {!pane.answer?<><LockKeyhole/><h3>Evidence is not open</h3><p>Reopen local evidence to continue at this saved place.</p></>:
        <><h3>{error||'Preparing the isolated projection…'}</h3>
          {freshness==='unknown'&&<p>Last confirmation · freshness unknown</p>}</>}
    </div>}
  </section>
}

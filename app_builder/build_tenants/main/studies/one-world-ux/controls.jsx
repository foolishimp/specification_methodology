import {useLayoutEffect,useRef} from 'react'
import {ChevronDown, Columns2, Download, FolderOpen, History, Pause, Play, Save, StepForward, X} from 'lucide-react'
import {buildIdentity,clock,date,dates,study,task} from './presentation.mjs'

export function Dialog({title,onClose,children}){
  const ref=useRef(null)
  useLayoutEffect(()=>{
    const el=ref.current
    el.showModal()
    return ()=>el.close()
  },[])
  return <dialog ref={ref} aria-label={title} onCancel={onClose} onClick={e=>{
    if(e.target===ref.current)onClose()
  }}>
    <div className="dialog-body">
      <div className="dialog-heading">
        <h2>{title}</h2><button className="icon quiet" aria-label="Close dialog" onClick={onClose}><X/></button>
      </div>
      {children}
    </div>
  </dialog>
}

export function Select({label,caption,icon:Icon,options,...props}){
  return <label className="field">
    {caption&&<span>{caption}</span>}
    <span className="select">{Icon&&<Icon/>}
      <select {...props} aria-label={label}>
        {options.map(([value,name])=><option key={value} value={value}>{name}</option>)}
      </select><ChevronDown/>
    </span>
  </label>
}

export function Notes({note,onNote,download}){
  return <div className="form-list">
    <p>{task}</p>
    <section className="record"><h3>{study.prediction.text==='Skipped'?'Prediction skipped':'Your prediction'}</h3>
      {study.prediction.text!=='Skipped'&&<p>{study.prediction.text}</p>}
      <small>{study.prediction.recorded} · {buildIdentity}</small>
    </section>
    <label htmlFor="notes">Private trial note</label>
    <textarea id="notes" placeholder="What caused the result? What would you change? Note any missteps, help and how you returned." rows="5"
      value={note} onChange={e=>onNote(e.target.value)}/>
    <button className="primary" onClick={download}><Download/>Export trial record</button>
  </div>
}

export function Arrangement({save,saved,restore,download,importFile}){
  const file=useRef(null)
  return <div className="form-list">
    <p>Save the visits and their positions in this browser. Reopen them paused, then request fresh local evidence.</p>
    <button className="primary" onClick={save}><Save/>Save arrangement</button>
    <button disabled={!saved} onClick={restore}><History/>Reopen saved, paused</button>
    <hr/>
    <p>The downloaded file includes your prediction and private note. It carries no evidence or permissions.</p>
    <button onClick={download}><Download/>Download arrangement</button>
    <button onClick={()=>file.current.click()}><FolderOpen/>Open arrangement</button>
    <input type="file" hidden ref={file} accept="application/json,.json" onChange={importFile}/>
  </div>
}

export function Transport({playing,setPlaying,action}){
  const active=study.pane(),time=active.place.question.position
  const at=typeof time==='number'?time:active.answer?.confirmed?.through
  const isStatic=time===null,disabled=isStatic||!study.access
  const split=study.layout.panes.length>1
  const letter=study.layout.panes[0].id===active.id?'A':'B'
  function seek(t){
    setPlaying(false)
    action(active.id,()=>study.seek(active.id,t))
  }
  const status=!study.access?'Paused':isStatic?'Static':playing?'Playing':time==='latest'?'Latest requested':'Paused'
  return <section className="transport" aria-label="Time and visits">
    <div className="readout">
      <div className="target"><b>{letter}</b>{status}</div>
      {isStatic?<div><strong>Builder</strong><small>No simulated clock</small></div>:
        ['New York','Sydney'].map((city,i)=><div key={city} className="city">
          <strong>{at==null?'—':clock(at,i)}</strong><span>{city}</span><small>{date(at,i)}</small>
        </div>)}
    </div>
    <div className="scrub">
      <div className="play-buttons">
        <button className="play icon" disabled={disabled} aria-label={playing?'Pause':'Play history'}
          title={playing?'Pause':'Play history'} onClick={()=>setPlaying(!playing)}>
          {playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}
        </button>
        <button className="quiet step" disabled={disabled} title="Step +1 min" aria-label="Step +1 min"
          onClick={()=>action(active.id,()=>study.seek(active.id,Math.min(1360,(Number(time)||1320)+1)))}>
          <StepForward/>+1 min
        </button>
      </div>
      <div className="slider">
        <input type="range" aria-label="Active visit time in UTC minutes" aria-valuetext={dates(at)}
          min="1280" max="1360" value={at??1320} disabled={disabled}
          style={{'--amount':((at??1320)-1280)*1.25+'%'}} onChange={e=>seek(+e.target.value)}/>
        <div aria-hidden="true"><span>16:20</span><span>17:00</span><span>17:40</span></div>
      </div>
      <div className="stops" role="group" aria-label="Jump to New York time">
        {[1320,1328,1352].map(t=><button key={t} disabled={disabled} aria-pressed={at===t}
          onClick={()=>seek(t)}>{clock(t)}</button>)}
      </div>
    </div>
    <button className="primary split" disabled={split} onClick={()=>action(active.id,()=>{
      study.act({type:'split',pane:active.id,id:'pane-'+(study.layout.usedPanes.length+1)})
    })}><Columns2/>Split view</button>
  </section>
}

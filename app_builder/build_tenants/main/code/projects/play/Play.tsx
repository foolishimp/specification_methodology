import {useId,useLayoutEffect,useMemo,useReducer,useRef,type ReactNode} from 'react'
import {ArrowRight,ChevronLeft,ChevronRight,GitBranch,Layers3,List,Map as MapIcon,Pause,
  Play as PlayIcon,RotateCcw,Route,Search,TriangleAlert,X} from 'lucide-react'
import {Compare} from '../compare/Compare.tsx'
import {compare} from '../compare/compare.ts'
import type {Active,Panel} from '../host.ts'
import type {Model} from '../model.ts'
import type {Project} from '../state.ts'
import {begin,choices,readVisits,step,type Action,type Replay} from './route.ts'

// T-006 · Only local playback messages enter this controller. No host navigation.
type Message=Action|{type:'open',project:Project}|{type:'close'}|{type:'timeline'}|{type:'visit',index:number}|{type:'trial'}
type Player={replay:Replay|null,focus:'open'|'launcher'|'stop'|'timeline'|null,trial?:boolean}
const initial:Player={replay:null,focus:null}
function update(state:Player,msg:Message,catalog:readonly Model[]):Player{
  if(msg.type==='open')return {replay:begin(msg.project),focus:'open'}
  if(!state.replay)return state
  if(msg.type==='close')return {replay:null,focus:'launcher'}
  if(msg.type==='trial')return {replay:step(state.replay,{type:'pause'},catalog),trial:!state.trial,focus:null}
  if(msg.type==='timeline')return {replay:step(state.replay,{type:'pause'},catalog),focus:'timeline'}
  const replay=step(state.replay,msg.type==='visit'?{type:'seek',index:msg.index}:msg,catalog)
  if(replay===state.replay)return state
  return {replay,focus:msg.type==='visit'||msg.type==='choose'?'stop':null}
}

function usePlayer(s:Active){
  const [state,send]=useReducer((p:Player,msg:Message)=>update(p,msg,s.shelf.catalog),initial)
  const launcher=useRef<HTMLButtonElement>(null),dialog=useRef<HTMLDialogElement>(null)
  const transport=useRef<HTMLButtonElement>(null),stop=useRef<HTMLHeadingElement>(null)
  const selected=useRef<HTMLButtonElement>(null)
  const {replay}=state
  useLayoutEffect(()=>{
    if(state.focus==='launcher')launcher.current?.focus({preventScroll:true})
    if(state.focus==='open'){
      dialog.current?.showModal()
      if(transport.current?.disabled)stop.current?.focus()
      else transport.current?.focus()
    }
    if(state.focus==='stop')stop.current?.focus()
    if(state.focus==='timeline')selected.current?.focus()
  },[state])
  useLayoutEffect(()=>{
    if(!replay?.playing)return
    const pause=()=>send({type:'pause'})
    const visibility=()=>{if(document.hidden)pause()}
    if(document.hidden){pause();return}
    // Cleanup invalidates a queued callback even across two sessions at the same generation.
    let live=true
    const id=window.setTimeout(()=>{
      if(live&&!document.hidden)send({type:'tick',generation:replay.generation})
    },1800)
    document.addEventListener('visibilitychange',visibility)
    window.addEventListener('pagehide',pause)
    return ()=>{
      live=false
      window.clearTimeout(id)
      document.removeEventListener('visibilitychange',visibility)
      window.removeEventListener('pagehide',pause)
    }
  },[replay])
  return {launcher,dialog,transport,stop,selected,replay,send,trial:state.trial}
}

type Controls=ReturnType<typeof usePlayer> & {replay:Replay}
function Transport({replay:r,send,transport}:Controls){
  const last=r[r.track]!.trail.length
  const position='Step '+(r.index+1)+' of '+(last+1)
  return <div className="pv-play-controls">
    <div className="pv-play-buttons">
      <button className="icon" aria-label="Restart" title="Restart" onClick={()=>send({type:'restart'})}><RotateCcw/></button>
      <button className="icon" aria-label="Previous step" title="Previous step" aria-disabled={!r.index}
        onClick={()=>r.index&&send({type:'previous'})}><ChevronLeft/></button>
      <button ref={transport} className="btn primary" disabled={!last}
        onClick={()=>send({type:r.playing?'pause':'play'})}>
        {r.playing?<><Pause fill="currentColor"/>Pause</>:<><PlayIcon fill="currentColor"/>Play</>}
      </button>
      <button className="icon" aria-label="Next step" title="Next step" aria-disabled={r.index===last}
        onClick={()=>r.index<last&&send({type:'next'})}><ChevronRight/></button>
    </div>
    <div className="pv-play-seek">
      <input type="range" min="1" max={last+1} value={r.index+1} disabled={!last}
        aria-label="Seek step" aria-valuetext={position}
        onChange={e=>send({type:'seek',index:e.currentTarget.valueAsNumber-1})}/>
      <span>{position}</span>
    </div>
    {r.branch&&<div className="pv-play-tracks" role="group" aria-label="Route">
      <button aria-pressed={r.track==='original'} onClick={()=>send({type:'switch',track:'original'})}>Original</button>
      <button aria-pressed={r.track==='branch'} onClick={()=>send({type:'switch',track:'branch'})}><GitBranch/>Branch</button>
    </div>}
  </div>
}

function Stage({s,replay:r,stop,send,selected}:Controls & {s:Active}){
  const {catalog}=s.shelf
  const project=r[r.track]!
  const visits=useMemo(()=>readVisits(project,catalog),[project,catalog])
  const fork=useMemo(()=>{
    const result=r.branch&&compare(r.original,r.branch,catalog)
    return result?.kind==='different'?result.index-1:null
  },[r.original,r.branch,catalog])
  const active=visits[r.index],{view,item}=active
  const options=choices(r,catalog)
  const Icon=view.query?Search:!view.active?Layers3:view.layer==='list'?List:MapIcon
  const body=useRef<HTMLDivElement>(null),detail=useRef<HTMLElement>(null)
  useLayoutEffect(()=>{
    // One scroll surface on phones, two independent columns on wide screens.
    if(detail.current)detail.current.scrollTop=0
    if(body.current)body.current.scrollTop=0
    const row=selected.current
    if(row&&body.current&&getComputedStyle(body.current).display==='grid'){
      row.scrollIntoView({block:'nearest'})
    }
  },[r.index,project,selected])
  const review=<Compare s={s} replay={r} pause={()=>send({type:'pause'})}/>
  return <div className="pv-play-body" ref={body}>
    <section className="pv-play-detail" aria-label="Current step" ref={detail}>
      <div className="pv-play-stop">
        <div role="status" aria-atomic="true">
          <div className="pv-play-eyebrow"><Icon/>{view.layer==='list'?'List':'Map'} · Step {r.index+1}
            {r.index===visits.length-1&&<span>{r.track==='branch'?'Latest step':'End of route'}</span>}</div>
          <h3 ref={stop} tabIndex={-1}>{active.title}</h3>
          <p>{active.detail}{item&&<> · {item.basis}</>}</p>
          {view.query&&<p>Search “{view.query}”</p>}
          {item&&<p className="pv-play-reading">{item.summary}</p>}
          {active.problem&&<p className="pv-play-gap"><TriangleAlert/>{active.problem}</p>}
        </div>
        {!!item?.evidence.length&&<details key={r.track+r.index} className="pv-play-sources">
          <summary onClick={()=>send({type:'pause'})}>Sources ({item.evidence.length})</summary>
          {item.evidence.map((e,i)=><div key={i}>
            <h4>{e.title}</h4><p>{e.detail}</p><small>{e.source}</small>
          </div>)}
        </details>}
      </div>
      {r.branch&&review}
      <section className="pv-play-options" aria-label="Route choices">
        <h3><GitBranch/>{r.track==='branch'?'Continue your branch':'Try another route'}</h3>
        {!!options.length&&r.track==='original'&&<p>{r.branch?'A new choice replaces your branch.':
          'Choose a destination to start a branch. Your project stays unchanged.'}</p>}
        {!options.length&&<p>{active.problem?'This visit has no available choices.':'No connections from this step.'} Try an earlier step.</p>}
        <div className="pv-play-cards">
          {options.map(c=><button key={c.key} disabled={!!c.problem} onClick={()=>send({type:'choose',key:c.key})}>
            <span className="pv-play-label">{c.label}{c.recorded&&<b>Next in original</b>}</span>
            <strong>{c.title}</strong><small>{c.detail}</small>
            {c.problem?<small className="pv-play-gap"><TriangleAlert/>{c.problem}</small>:<ArrowRight/>}
          </button>)}
        </div>
      </section>
      {!r.branch&&review}
    </section>
    <section className="pv-play-history" aria-label="Timeline">
      <h3><Route/>{r.track==='branch'?'Your branch':'Original route'}</h3>
      <ol role="list" aria-label="Route steps">
        {visits.map((v,i)=><li key={i}>
          <button ref={i===r.index?selected:undefined} aria-current={i===r.index?'step':undefined}
            onClick={()=>send({type:'visit',index:i})}>
            <span className="pv-play-number"><span className="pv-sr">Step </span>{i+1}</span>
            <span>
              <strong>{v.title}</strong>
              <small>{v.detail}</small>
              {v.view.query&&<small>Search “{v.view.query}”</small>}
              {v.problem&&<small className="pv-play-issue"><TriangleAlert/>Check source</small>}
              {i===fork&&<small className="pv-play-fork"><GitBranch/>Branch point</small>}
            </span>
          </button>
        </li>)}
      </ol>
    </section>
  </div>
}

export function Play({s,scenario,onVisit}:Panel & {scenario?:{trial?:ReactNode},onVisit?:(open:boolean)=>void}){
  const player=usePlayer(s)
  const {launcher,dialog,replay,send,trial}=player
  const showing=useRef(false)
  useLayoutEffect(()=>{
    if(showing.current===!!replay)return
    showing.current=!!replay
    onVisit?.(showing.current)
  },[replay,onVisit])
  const titleId=useId()
  const title=scenario?'Simulation record · '+s.project.name:'Play and replay'
  const label=scenario?'Scenario':'Play'
  const close=()=>send({type:'close'})
  return <>
    <button className={'pv-play'+(scenario?' pv-scenario':'')} ref={launcher} aria-label={label} aria-haspopup="dialog"
      title={scenario?'Inspect a supplied scenario':title} onClick={()=>send({type:'open',project:s.project})}>
      {scenario?<Layers3/>:<PlayIcon fill="currentColor"/>}{label}
    </button>
    {replay&&<dialog ref={dialog} className="pv-play-dialog" aria-labelledby={titleId}
      onCancel={e=>{if(e.target===e.currentTarget){e.preventDefault();close()}}}
      onKeyDown={e=>{
        if((e.ctrlKey||e.metaKey)&&['s','k'].includes(e.key.toLowerCase()))e.preventDefault()
        e.stopPropagation()
      }}>
      <div className={'pv-play-head'+(scenario?' pv-record-head':'')}>
        <h2 id={titleId}>{scenario?<Layers3/>:<PlayIcon fill="currentColor"/>}{title}</h2>
        {!scenario&&<span title={s.project.name}>{s.project.name}</span>}
        {scenario?.trial&&<button className="btn primary" onClick={()=>send({type:'trial'})}>
          {trial?'View record':'Try inputs'}</button>}
        {!trial&&<button className="pv-play-jump" onClick={()=>send({type:'timeline'})}><List/>Steps</button>}
        <button className="icon" aria-label="Close" title="Close" onClick={close}><X/></button>
      </div>
      {trial&&scenario?.trial?scenario.trial:<>
        <Transport {...player} replay={replay}/>
        <Stage {...player} replay={replay} s={s}/>
      </>}
      <p className="pv-play-foot">{trial?'Trial only. Returning to the record clears your changes.':
        scenario?'Supplied example · read-only. Close to return to your design.':
        'Closing Play discards the branch and leaves your project unchanged.'}</p>
    </dialog>}
  </>
}

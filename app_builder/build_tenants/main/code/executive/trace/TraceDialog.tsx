// Local inspection only. The reducer owns every visit and replayable change.
// Opening the dialog captures the launching control and leaves Review mounted.
import {useLayoutEffect,useMemo,useRef,useState,type MouseEvent,type ReactNode} from 'react'
import {ArrowLeft,ArrowUpRight,Bookmark,BookmarkCheck,BookOpen,ChevronRight,Clapperboard,
  Compass,Copy,GitCompareArrows,History,List,ListOrdered,Orbit,Route,Save,X} from 'lucide-react'
import {key,type Ref} from '../../projects/model.ts'
import type {Review} from '../review.ts'
import {begin,choices,openPlace,savePlace,update,type Action,type Choice,type Trace,type Display,type Visit} from './trace.ts'
import {Comparison,describe,Evidence,identity,LinkList,relation} from './Records.tsx'
import {TraceScene} from './TraceScene.tsx'
import {LogButton,type NavigationLog} from './NavigationLog.tsx'

export type TraceAccessory=React.ComponentType<{trace:Trace,locked:boolean}>
export type PersonalSave=(visit:Visit|null)=>ReactNode
type Props={review:Review,step:string|null,source?:Ref,button:HTMLButtonElement|React.RefObject<HTMLButtonElement>,close:()=>void,log:NavigationLog,
  accessory?:TraceAccessory,personal?:PersonalSave,resume?:Visit}
type Panel=Display['panel']|'save'|'inspect'
type Flight={target:string,title:string,action:Action,from:string}
const duration=610
const reason=(e:unknown)=>e instanceof Error?e.message:'Cannot read this place.'

function initial({review,step,source}:Props){
  const t=begin(review,step)
  if(!source)return t
  const c=choices(t).find(c=>c.direction==='out'&&c.kind==='evidence'&&key(source)===key(c.ref))
  return c?update(t,{type:'visit',key:c.key,fromFocus:'list-'+c.key,via:'control'}):
    {...t,error:'The exact source is unavailable in this step.'}
}

function Replay({t,send}:{t:Trace,send:(action:Action)=>void}){
  const {cursor,events,branch}=t
  return <>
    <h3>{branch?'Alternate route':'Inspection history'}</h3>
    <p>Action {cursor} of {events.length} · {cursor?events[cursor-1].title:'At launch'}</p>
    <div className="trace-row">
      <button disabled={!cursor} onClick={()=>send({type:'seek',cursor:0})}>Start</button>
      <button disabled={!cursor} onClick={()=>send({type:'seek',cursor:cursor-1})}>Previous action</button>
      <button disabled={cursor===events.length} onClick={()=>send({type:'seek',cursor:cursor+1})}>Next action</button>
    </div>
    <div className="trace-row">
      {branch?<button onClick={()=>send({type:'discard'})}>Discard branch</button>:
        <button className="trace-primary" onClick={()=>send({type:'fork'})}>Try another route</button>}
      <button disabled={cursor===events.length} onClick={()=>send({type:'resume'})}>Resume</button>
    </div>
    <p>{branch?'Discard this branch to recover your original route.':'Go back to any action, then try another route or resume at the latest action.'}</p>
    <ol className="trace-history">
      {events.map((e,i)=><li key={i}>
        <button aria-current={cursor===i+1?'step':undefined} onClick={()=>send({type:'seek',cursor:i+1})}>
          <small>{i+1} · {e.type}</small>{e.title}
        </button>
      </li>)}
    </ol>
  </>
}

function Queue({t,locked,send}:{t:Trace,locked:boolean,send:(action:Action)=>void}){
  return <>
    <h3>Inspection queue · {t.queue.length}</h3>
    <p>{t.queue.length?'Check each destination before continuing. Cancel drops the remaining visits.':
      'Use Add to queue or Shift-click a destination to line up inspections from one origin.'}</p>
    {t.queue.length>0&&<>
      <div className="trace-row">
        <button className="trace-primary" data-focus="next" disabled={locked}
          onClick={()=>send({type:'next',fromFocus:'next'})}>Next in queue<ChevronRight/></button>
        <button disabled={locked} onClick={()=>send({type:'cancel'})}>Cancel queue</button>
      </div>
      <ol className="trace-history">
        {t.queue.map((c,i)=><li key={i}>
          <small>From {c.origin?identity(c.origin):'application overview'}</small>
          <strong>{i+1} · {c.title}</strong>
          <small>{identity(c.ref)}</small><small>{relation(c)}</small>
        </li>)}
      </ol>
    </>}
  </>
}

export function TraceDialog(props:Props){
  const {button,review,step,close,log,accessory:Accessory}=props
  const restored=props.resume?.display
  const opened=useRef(false)
  const {brief}=review
  const dialog=useRef<HTMLDialogElement>(null),reader=useRef<HTMLElement>(null)
  const [t,set]=useState(()=>props.resume?.trace??initial(props))
  const [panel,setPanel]=useState<Panel>(restored?.panel??'sources')
  const [reading,read]=useState(restored?.reading??false)
  const [display,capture]=useState<Display|null>(null)
  const [lastTarget,rememberTarget]=useState(restored?.focus??'location')
  const [motion,cinematic]=useState(false)
  const [flight,fly]=useState<Flight|null>(null)
  const [arriving,arrive]=useState(false)
  const [context,inspect]=useState<(Choice & {from:string})|null>(null)
  const [raw,text]=useState('')
  const [warning,warn]=useState('')
  const [notice,say]=useState('')
  const [focus,aim]=useState({name:restored?.focus??'location',scroll:restored?.scroll??0})
  const {project:{view,trail,kept},queue}=t
  const selected=view.selection
  const here=describe(review,selected)
  const origin=brief.steps.find(s=>s.id===step)
  const pinned=selected&&kept.some(r=>key(r)===key(selected))
  const paused=t.cursor<t.events.length
  const locked=paused||!!flight
  // Draw cited evidence first, then descriptive routes and their backlinks.
  const links=useMemo(()=>{
    const priority=(c:Choice)=>c.direction==='in'?2:c.kind==='relation'?1:0
    return choices(t).sort((a,b)=>priority(a)-priority(b))
  },[review,selected,t.project.members])
  useLayoutEffect(()=>{
    const el=dialog.current!
    el.showModal()
    const details=reader.current?.querySelector('details')
    if(restored&&details)details.open=restored.expanded
    if(!opened.current){
      log.trace(t,'open',!!t.error,props.source)
      opened.current=true
    }
    return ()=>{
      el.close()
      const launcher='current' in button?button.current:button
      launcher?.focus({preventScroll:true})
    }
  },[button])
  useLayoutEffect(()=>{
    const el=dialog.current!
    const target=Array.from(el.querySelectorAll<HTMLElement>('[data-focus]'))
      .find(n=>n.dataset.focus===focus.name&&!n.matches(':disabled'))??el.querySelector<HTMLElement>('[data-focus="location"]')
    if(reader.current)reader.current.scrollTop=focus.scroll
    target?.focus({preventScroll:true})
    if(target&&reader.current?.contains(target)&&focus.name!=='location')
      target.scrollIntoView({block:'nearest',inline:'nearest'})
  },[focus])

  function show(next:Panel,expand=true){
    if(next==='save'&&props.personal){
      capture(panel==='inspect'||panel==='save'?null:{panel,reading,focus:lastTarget,
        expanded:!!reader.current?.querySelector('details')?.open,scroll:reader.current?.scrollTop??0})
    }
    warn('');say('')
    setPanel(next);read(expand)
    if(reader.current)reader.current.scrollTop=0
    if(next==='save'){
      try{text(savePlace(t));log.trace(t,'save')}
      catch(e){text('');warn(reason(e));log.trace({...t,error:reason(e)},'save',true)}
    }else if(next!=='inspect')log.trace(t,next==='sources'&&!selected?'steps':next)
  }
  function toggle(next:Panel){show(panel===next?'sources':next,panel!==next)}
  function recover(next:Trace){
    const {focus,scrollY}=next.project.view
    setPanel(focus.startsWith('step-')?'steps':focus==='next'&&next.queue.length?'queue':'sources')
    read(focus.startsWith('step-')||focus==='next'&&!!next.queue.length)
    aim({name:focus,scroll:scrollY})
  }
  function restore(){
    if(flight)return
    try{
      const next=openPlace(review,step,raw)
      log.trace(next,'restore')
      set(next);warn('');say('Place restored.');recover(next)
    }catch(e){log.trace({...t,error:reason(e)},'restore',true);warn(reason(e))}
  }
  function destination(action:Action){
    switch(action.type){
      case 'visit':case 'append':return links.find(c=>c.key===action.key)?.ref
      case 'step':return {model:review.models[0].id,revision:brief.revision,item:action.step}
      case 'keep':return action.ref
      case 'next':return queue[0]?.ref
      case 'back':return trail.at(-1)?.selection??undefined
    }
  }
  function send(action:Action,animated=false,via?:'pointer'|'keyboard'){
    if(flight&&!animated)return
    warn('');say('');arrive(animated)
    const movement=['visit','step','overview','next'].includes(action.type)
    const scrollY=reader.current?.scrollTop??0
    const start=movement&&scrollY!==view.scrollY?update(t,{type:'view',patch:{scrollY}}):t
    const next=update(start,action)
    // The camera's input device is diagnostic only. Keep replay and places unchanged.
    const observation=action.type==='view'?{...action,via}:action
    if(next.error){log.trace({...t,error:next.error},observation,true,destination(action));warn(next.error);return}
    log.trace(next,observation)
    set(next)
    if(movement||action.type==='back'){
      recover(next)
    }else if(action.type==='append'){
      say('Added to queue · '+next.queue.at(-1)?.title)
    }else if(action.type==='cancel'){
      say('Pending inspections cancelled.');setPanel('sources');read(false)
    }else if(action.type==='keep'){
      say((next.project.kept.length>kept.length?'Kept · ':'Removed · ')+describe(review,action.ref).title)
    }else if(action.type==='fork'||action.type==='resume'){
      recover(next)
    }
  }
  function travel(action:Action,target:string,title:string,from:string){
    if(locked)return
    if(!motion||window.matchMedia('(prefers-reduced-motion: reduce)').matches){send(action);return}
    fly({target,title,action,from});arrive(false);read(false)
    aim({name:'stop',scroll:reader.current?.scrollTop??0})
  }
  // Commit once, after the camera reaches the chosen target. An interrupted
  // flight has no reducer event and closing the dialog clears its timer.
  useLayoutEffect(()=>{
    if(!flight)return
    const timer=window.setTimeout(()=>{fly(null);send(flight.action,true)},duration)
    return ()=>window.clearTimeout(timer)
  },[flight])
  function stop(){
    if(flight){
      log.trace(t,'stop',false,destination(flight.action))
      aim({name:flight.from,scroll:reader.current?.scrollTop??0})
    }
    fly(null);say('Movement stopped. You are still at '+here.title+'.')
  }
  function dismiss(){
    if(flight)log.trace(t,'stop',false,destination(flight.action))
    log.trace(t,'close')
    close()
  }
  function append(c:Choice){send({type:'append',key:c.key})}
  function keep(ref:Ref){send({type:'keep',ref})}
  function activate(c:Choice,from:string,e:MouseEvent){
    if(e.shiftKey){append(c);return}
    if(e.metaKey||e.ctrlKey){keep(c.ref);return}
    travel({type:'visit',key:c.key,fromFocus:from,via:e.detail?'pointer':'keyboard'},c.key,c.title,from)
  }
  function examine(c:Choice,from='map-'+c.key){
    log.trace(t,'context',false,c.ref)
    inspect({...c,from});show('inspect');aim({name:'inspect',scroll:0})
  }
  const back=trail.at(-1)
  const backName=back?describe(review,back.selection).title:''
  const tools=[
    {name:'Queue',id:'queue',Icon:ListOrdered,count:queue.length},
    {name:'Compare',id:'compare',Icon:GitCompareArrows,count:kept.length},
    {name:'Replay',id:'replay',Icon:History,count:0},
    {name:'Save place',id:'save',Icon:Save,count:0}
  ] as const
  return <dialog ref={dialog} aria-label="Trace evidence" className="trace-dialog"
    onFocusCapture={e=>{if(props.personal&&e.target.dataset.focus)rememberTarget(e.target.dataset.focus)}}
    data-review={review.id} data-step={step??''} data-model={selected?.model??''}
    data-revision={selected?.revision??''} data-item={selected?.item??''}
    data-x={view.x} data-y={view.y} data-zoom={view.zoom}
    data-kept={kept.length} data-queued={queue.length} data-cursor={t.cursor}
    data-branch={t.branch} data-moving={!!flight}
    onCancel={e=>{e.preventDefault();if(flight)stop();else dismiss()}}>
    <header className="trace-bar">
      <div className="trace-brand"><Orbit/>Trace</div>
      <div className="trace-origin">
        <strong title={brief.title}>{brief.title}</strong>
        <small title={origin?.title??'Overview'}>Read only · Rev {brief.revision} · {origin?
          <><span>From {origin.title}</span><span>Step {brief.steps.indexOf(origin)+1}</span></>:'Overview'}</small>
      </div>
      <div className="trace-tools">
        {tools.map(({name,id,Icon,count})=>
          <button key={id} aria-label={name} title={name} aria-pressed={panel===id} disabled={!!flight}
            onClick={()=>toggle(id)}><Icon/>{name}{count>0&&<span>{count}</span>}</button>)}
        <LogButton log={log} disabled={!!flight}/>
      </div>
      <button className="trace-close" aria-label="Close trace" title="Close trace (Esc)" onClick={dismiss}><X/></button>
    </header>
    <div className="trace-path">
      <button aria-label="Back" title={back?'Back to '+backName:'Start of your route'}
        disabled={!back||locked} onClick={()=>send({type:'back'})}><ArrowLeft/>Back</button>
      <button data-focus="overview" disabled={!selected||locked}
        onClick={()=>send({type:'overview',fromFocus:'overview'})}>Overview</button>
      <button className="trace-trail" aria-label="Visit path" title="Review your path and feedback destination"
        aria-pressed={panel==='trail'} disabled={!!flight} onClick={()=>toggle('trail')}>
        <Route/><span>{back?backName:'Origin'}</span><ChevronRight/><strong>{here.title}</strong>
      </button>
      <div className="trace-mode">
        <button aria-pressed={!motion} disabled={!!flight} onClick={()=>{log.trace(t,'direct');cinematic(false)}}><List/>Direct</button>
        <button aria-pressed={motion} disabled={!!flight} onClick={()=>{log.trace(t,'cinematic');cinematic(true)}}><Clapperboard/>Cinematic</button>
      </div>
    </div>
    {Accessory&&<Accessory trace={t} locked={!!flight}/>}
    <div className="trace-work" data-reading={reading}>
      <TraceScene t={t} links={links} flight={flight?.target??null} arriving={arriving}
        move={(patch,via)=>send({type:'view',patch},false,via)} locked={locked} activate={activate} inspect={examine}
        show={()=>{if(!flight){show('sources');aim({name:'location',scroll:0})}}}/>
      <section className="trace-desk" aria-label="Trace inspector">
        <div className="trace-selected">
          <div className="trace-row">
            <span className="trace-kicker"><here.Icon/>{here.level}{here.item?' · '+here.item.basis:''}</span>
            {selected&&<button aria-label="Keep" aria-pressed={!!pinned} disabled={locked} onClick={()=>keep(selected)}>
              {pinned?<BookmarkCheck/>:<Bookmark/>}{pinned?'Kept':'Keep'}
            </button>}
          </div>
          <h2 tabIndex={-1} data-focus="location">{here.title}</h2>
          <small>{selected?identity(selected):brief.id+' · Rev '+brief.revision}</small>
        </div>
        <div className="trace-tabs">
          <button data-focus="sources" aria-pressed={panel==='sources'&&!!selected} disabled={!selected||!!flight}
            onClick={()=>show('sources')}><BookOpen/>Sources</button>
          <button data-focus="steps" aria-pressed={panel==='steps'||(!selected&&panel==='sources')} disabled={!!flight}
            onClick={()=>show(selected?'steps':'sources')}><ListOrdered/>Steps</button>
          <button data-focus="trail" aria-pressed={panel==='trail'} disabled={!!flight} onClick={()=>show('trail')}><Compass/>Path</button>
          <button className="trace-toggle" disabled={!!flight}
            onClick={()=>{log.trace(t,reading?'show canvas':'hide canvas');read(!reading)}}>
            {reading?'Show canvas':'Hide canvas'}
          </button>
        </div>
        {flight?<div className="trace-alert" role="status">Moving to {flight.title}
          <button data-focus="stop" onClick={stop}>Stop movement</button>
        </div>:<>
          {(warning||t.error)&&<div className="trace-alert trace-warn" role="alert">{warning||t.error}</div>}
          <div role="status" className="trace-status">{notice}</div>
          {(paused||t.branch)&&panel!=='replay'&&<div className="trace-alert">
            {paused?'Rewound to action '+t.cursor:'Alternate route'}
            <button onClick={()=>show('replay')}>View history</button>
          </div>}
        </>}
        <section className="trace-reader" ref={reader} aria-label="Inspection details">
          <fieldset disabled={!!flight}>
          {panel==='sources'&&<>
            {here.model&&<small>{here.model.title} · {here.model.owner}</small>}
            <p>{here.summary}</p>
            {here.item&&<details open={here.level==='Source'}>
              <summary onClick={e=>log.trace(t,e.currentTarget.closest('details')?.open?'hide evidence':'show evidence')}>
                Evidence · {here.item.evidence.length}
              </summary>
              <Evidence item={here.item}/>
            </details>}
            <h3>{selected?'Connected records':'Proposed steps'} · {links.length}</h3>
            <LinkList t={t} links={links} locked={locked} activate={activate} append={append} keep={keep} inspect={examine}/>
          </>}
          {panel==='steps'&&<>
            <h3>Jump to a step</h3>
            <ol className="trace-list">{brief.steps.map((s,i)=>{
              const ref={model:review.models[0].id,revision:brief.revision,item:s.id}
              const from='step-'+s.id
              return <li key={s.id} data-item={s.id} data-revision={ref.revision} data-model={ref.model}>
                <button className="trace-target" data-focus={from} aria-label={s.title} disabled={locked}
                  aria-description={identity(ref)}
                  onClick={e=>travel({type:'step',step:s.id,fromFocus:from,via:e.detail?'pointer':'keyboard'},
                    links.find(c=>key(c.ref)===key(ref))?.key??from,s.title,from)}>
                  <small>Step {i+1} · {s.owner}</small><strong>{s.title}</strong><small>{identity(ref)}</small>
                </button>
              </li>
            })}</ol>
          </>}
          {panel==='trail'&&<>
            <h3>Visit path</h3>
            <p>{props.resume?'Close Trace to return to the review you left. Its feedback stays in that review.':
              <>Close Trace to return to {origin?.title??'the proposal'}. Feedback stays with {origin?'step '+origin.id:'the proposal'}.</>}</p>
            <ol className="trace-history">
              {[...trail,view].map(({selection},i)=><li key={i}>
                <strong>{i+1} · {describe(review,selection).title}</strong>
                <small>{selection?identity(selection):'Application overview'}</small>
              </li>)}
            </ol>
            <h3>Review identity</h3><small>{review.id}</small>
            <p>Drag or use the arrow keys to pan. Press + or − to zoom and 0 to fit. Shift-click to queue. ⌘-click on Mac or Ctrl-click elsewhere to keep. Right-click a destination to preview its actions.</p>
          </>}
          {panel==='inspect'&&context&&<>
            <h3>{context.title}</h3>
            <small>{identity(context.ref)}</small><small>{relation(context)}</small>
            <p>{describe(review,context.ref).summary}</p>
            <div className="trace-row">
              <button className="trace-primary" data-focus="inspect" disabled={locked}
                onClick={e=>activate(context,context.from,e)}>Inspect<ArrowUpRight/></button>
              <button disabled={locked} onClick={()=>append(context)}>Add to queue</button>
              <button disabled={locked} onClick={()=>keep(context.ref)}>Keep for comparison</button>
            </div>
          </>}
          {panel==='compare'&&<Comparison t={t} keep={keep} locked={locked}/>}
          {panel==='queue'&&<Queue t={t} send={send} locked={locked}/>}
          {panel==='replay'&&<Replay t={t} send={send}/>}
          {panel==='save'&&<>
            {props.personal?.(display?{trace:t,display}:null)}
            <h3>{props.personal?'Optional manual copy':'Save or restore a place'}</h3>
            <p>{props.personal?'To keep a separate copy, select the text below.':'Copy this text before closing.'} Restore it here in the same review from {origin?.title??'the proposal'}.</p>
            <textarea aria-label="Saved place" spellCheck={false} rows={7} value={raw}
              onChange={e=>{text(e.target.value);warn('')}}/>
            <div className="trace-row">
              <button onClick={()=>reader.current?.querySelector('textarea')?.select()}><Copy/>Select text</button>
              <button className="trace-primary" onClick={restore} disabled={!raw}>Restore place</button>
            </div>
            <p>Places include your route, queue, kept records and branch. Closing clears unsaved visits. Nothing is sent.</p>
          </>}
          </fieldset>
        </section>
      </section>
    </div>
  </dialog>
}

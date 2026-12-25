// The host supplies a verified Packet. The review never mounts a Projects session.
import {useId,useLayoutEffect,useMemo,useReducer,useRef,useState,type ReactNode} from 'react'
import {ArrowRight,ArrowUpRight,BookOpen,CircleHelp,ClipboardList,
  CodeXml,Download,GitCompareArrows,Layers3,MessageCircle,Orbit,UserRound,UsersRound} from 'lucide-react'
import type {Active} from '../../projects/host.ts'
import {findItem,findModel,key,type Ref} from '../../projects/model.ts'
import {Play} from '../../projects/play/Play.tsx'
import type {Embedding} from './handback.ts'
import {compareReviews,proposalText,type Brief,type Packet,type Review} from '../review.ts'
import {ReviewMap} from '../map/ReviewMap.tsx'
import {TraceDialog,type TraceAccessory,type PersonalSave} from '../trace/TraceDialog.tsx'
import {LogButton,useNavigationLog,type NavigationLog} from '../trace/NavigationLog.tsx'
import {ReviewNote} from './ReviewNote.tsx'
import {FlowChanges} from './FlowChanges.tsx'

type Step=Brief['steps'][number]
type Section='Overview'|'Flow and sources'|'Changes'|'Builder proposal'
type Command={kind:'focus'}|{kind:'download',packet:Packet}
type State={section:Section,step:number,cmd?:Command,notice?:string}
type Message={type:'section',section:Section}|{type:'step',step:number}
  |{type:'download',packet:Packet}|{type:'result',ok:boolean}
type Send=(m:Message)=>void
type Data=Pick<Review,'project'|'models'>
type Props={packet:Packet,simulation?:ReactNode,example?:boolean,scenario?:{data:Data,trial?:ReactNode},embedding?:Embedding,
  sidecar?:{step:string|null,accessory:TraceAccessory,close:()=>void,personal:PersonalSave}}

function update(s:State,m:Message):State{
  switch(m.type){
    case 'section':return {...s,section:m.section,cmd:undefined}
    case 'step':return {section:'Flow and sources',step:m.step,cmd:{kind:'focus'}}
    case 'download':return {...s,cmd:{kind:'download',packet:m.packet}}
    case 'result':return {...s,cmd:undefined,notice:m.ok?'Download requested.':'Download unavailable. Check this browser’s file permissions.'}
  }
}

// A read-only playback surface has no starter registry or persistence host.
function panel({project,models}:Data):Active{
  return {project,views:[],confirmedViews:[],confirmed:project,shelf:{catalog:models,projects:[],issues:[]},
    name:'',chosen:[],place:project.view.focus,dialog:null,notice:null,commands:[],pending:null,
    uncertain:null,sequence:0,reading:false,size:{width:0,height:0}}
}
const icons={human:UserRound,program:CodeXml,mixed:UsersRound}
const roles={human:'Human',program:'Program',mixed:'Human + program'}
function Steps({steps,selected,send}:{steps:Step[],selected?:number,send:Send}){
  if(!steps.length)return <p>No steps proposed yet. Review the request before deciding how to proceed.</p>
  return <ol className="mv-steps">
    {steps.map(({id,kind,title},i)=>{
      const Icon=icons[kind]
      return <li key={id}>
        <button onClick={()=>send({type:'step',step:i})} aria-current={selected===i?'step':undefined}>
          <span className={'mv-badge mv-'+kind}><Icon/></span>
          <span><small>{i+1} · {roles[kind]}</small><strong>{title}</strong></span>
        </button>
        {i>0&&<ArrowRight aria-hidden="true"/>}
      </li>
    })}
  </ol>
}
function Lines({values}:{values:string[]}){
  return <ul className="mv-lines">{values.map((text,i)=><li key={i}>{text}</li>)}</ul>
}
function Summary({review,previous,send}:{review:Review,previous:Review|null,send:Send}){
  const {brief:b}=review
  return <>
    <div className="mv-grid">
      <section className="mv-card mv-understanding">
        <h2><MessageCircle/>Your request</h2>
        <blockquote>{b.request}</blockquote>
        <h2><Layers3/>Executive interpretation</h2>
        <p>{b.interpretation}</p>
        {!!b.assumptions?.length&&<details>
          <summary>Assumptions ({b.assumptions.length})</summary>
          <Lines values={b.assumptions}/>
        </details>}
      </section>
      <section className="mv-card mv-question">
        <h2><CircleHelp/>{b.questions.length?'Open questions':'Your next step'}</h2>
        {b.questions.length?<Lines values={b.questions}/>:<p>No questions raised. Check that the interpretation matches your intent.</p>}
        <p>Use <strong>Give feedback</strong> to take your answer back to the conversation.</p>
        {previous&&<div className="mv-changed">
          <button onClick={()=>send({type:'section',section:'Changes'})}>
            <GitCompareArrows/>Since revision {previous.brief.revision}<ArrowUpRight/>
          </button>
          <p>{b.feedback}</p>
        </div>}
      </section>
    </div>
    <section className="mv-plan">
      <h2>Proposed flow</h2>
      <Steps steps={b.steps} send={send}/>
    </section>
  </>
}
type Launch={button:HTMLButtonElement,source?:Ref}
function Flow({review,selected,send,trace,log}:{review:Review,selected:number,send:Send,
    trace:(launch:Launch)=>void,log:NavigationLog}){
  const {brief,models}=review
  const step=brief.steps[selected]
  return <div className="mv-flow">
    <section><h2>Proposed flow</h2><Steps steps={brief.steps} selected={selected} send={send}/></section>
    {step&&<section className="mv-card mv-detail" aria-label="Step detail" key={step.id}>
      <small>Step {selected+1} · {roles[step.kind]} · {step.owner}</small>
      <h2 tabIndex={-1}>{step.title}</h2>
      <p>{step.action}</p>
      <h3><BookOpen/>Sources</h3>
      {!step.sources.length&&<p>No sources cited. This step comes from the conversation.</p>}
      {step.sources.map(ref=>{
        const model=findModel(models,ref)!
        const item=findItem(models,ref)!
        return <div key={key(ref)} className="mv-source"><details
          onToggle={e=>log.review({type:'source',target:ref,open:e.currentTarget.open})}>
          <summary><strong>{item.title}</strong><small>{model.title} · Rev {ref.revision} · {item.basis}</small></summary>
          <p>{item.summary}</p>
          <small>{ref.model} · Rev {ref.revision} · {ref.item}</small>
          {item.evidence.map(({title,source,detail},i)=><div key={i} className="mv-evidence">
            <h4>{title}</h4><p>{detail}</p><small>{source}</small>
          </div>)}
          {!item.evidence.length&&<p>No evidence recorded for this item.</p>}
        </details>
          <button className="mv-trace" aria-label={'Trace '+item.title} aria-haspopup="dialog"
            aria-description={ref.model+' · Rev '+ref.revision+' · '+ref.item}
            onClick={e=>trace({button:e.currentTarget,source:ref})}><Orbit/>Trace</button>
        </div>
      })}
    </section>}
  </div>
}
function Changes({review,previous}:{review:Review,previous:Review}){
  const changes=compareReviews(previous,review)
  return <section className="mv-compare">
    <div className="mv-card">
      <h2><GitCompareArrows/>Revision {previous.brief.revision} → {review.brief.revision}</h2>
      <p>{review.brief.feedback}</p>
      {changes.length?<details><summary>Change summary</summary><Lines values={changes}/></details>:<p>No change to the proposal.</p>}
      <FlowChanges previous={previous.brief} proposed={review.brief} roles={roles}/>
      {previous.brief.proposal!==review.brief.proposal&&<section className="mv-wording">
        <h3>Whole proposal</h3>
        <div className="mv-grid">
          <div><strong>Previous wording</strong><p>{previous.brief.proposal}</p></div>
          <div><strong>Proposed wording</strong><p>{review.brief.proposal}</p></div>
        </div>
      </section>}
    </div>
    <div className="mv-grid">
      {[previous,review].map(r=><section className="mv-card" key={r.id}>
        <h2>Revision {r.brief.revision}</h2>
        <h3>{r.brief.title}</h3>
        <p>{r.brief.outcome}</p>
        <p>{r.brief.proposal}</p>
        <details><summary>Full proposal</summary><pre>{proposalText(r)}</pre></details>
      </section>)}
    </div>
  </section>
}
function Proposal({review}:{review:Review}){
  const {brief:b}=review
  return <section className="mv-card mv-proposal">
    <h2><ClipboardList/>Proposal for STDO Builder</h2>
    <p>{b.proposal}</p>
    <p className="mv-limit">For backlog consideration only. Filing a ticket needs a separate decision.
      This review cannot start work, approve or release a build.</p>
    <div className="mv-grid">
      <div><h3>Constraints</h3>{b.constraints.length?<Lines values={b.constraints}/>:<p>None specified.</p>}</div>
      <div><h3>Checks to run</h3>{b.checks.length?<Lines values={b.checks}/>:<p>None specified.</p>}</div>
    </div>
    <details><summary>Exact proposal text</summary><pre>{proposalText(review)}</pre></details>
  </section>
}

export function ReviewView(props:Props){
  return <Review key={props.packet.review.id} {...props}/>
}

function Record({embedding,review}:{embedding:Embedding,review:Review}){
  const {ticket}=embedding
  return <details className="mv-record">
    <summary>Builder record · {ticket?'In backlog':'No matching backlog record'}</summary>
    {ticket?<><p>Recorded in an isolated STDO Builder backlog. No run, approval or release follows from this entry.</p>
      <dl><dt>Ticket</dt><dd>{ticket.path}</dd>
        <dt>Proposal SHA-256</dt><dd>{ticket.sha256}</dd>
        <dt>Review · Rev {review.brief.revision}</dt><dd>{review.id}</dd></dl></>:
      <p>The host supplied no matching evidence for this revision. The actual status is unknown.</p>}
  </details>
}

function Review({packet,simulation,example,scenario,embedding,sidecar}:Props){
  const {review,previous}=packet,{brief:b}=review
  const selected=b.steps.findIndex(t=>t.id===(sidecar?.step??embedding?.step))
  const [s,dispatch]=useReducer(update,{section:previous&&embedding?.compare?'Changes':
    selected>=0?'Flow and sources':'Overview',step:Math.max(0,selected)})
  const scopeOf=(state:State)=>state.section==='Flow and sources'&&b.steps.length?state.step:
    state.section==='Changes'?selected:-1
  const scope=scopeOf(s)
  const log=useNavigationLog(review,scope,s.section,!!embedding)
  function send(m:Message){
    if(m.type==='section'||m.type==='step')log.review(m.type==='step'?'step':m.section,scopeOf(update(s,m)))
    dispatch(m)
  }
  useLayoutEffect(()=>{embedding?.select?.(b.steps[scope]?.id??null)},[embedding,scope,b])
  const root=useRef<HTMLElement>(null),region=useId()
  const [launch,trace]=useState<Launch|null>(null)
  const active=useMemo(()=>panel(review),[review])
  const {cmd}=s
  useLayoutEffect(()=>{
    if(cmd?.kind==='focus')root.current?.querySelector<HTMLElement>('.mv-detail h2')?.focus()
    if(cmd?.kind==='download'){
      try{
        const url=URL.createObjectURL(new Blob([JSON.stringify(cmd.packet,null,2)+'\n'],{type:'application/json'}))
        const a=document.createElement('a')
        a.href=url
        a.download='review.json'
        a.click()
        setTimeout(()=>URL.revokeObjectURL(url),0)
        send({type:'result',ok:true})
      }catch{send({type:'result',ok:false})}
    }
  },[cmd])
  const sections:Section[]=['Overview','Flow and sources']
  if(previous)sections.push('Changes')
  sections.push('Builder proposal')
  return <main ref={root} className={embedding?"pv mv-review mv-embedded":"pv mv-review"}>
    <div className="mv-body">
      <div className="mv-intro">
        <div>
          <div className="mv-kicker"><span>{example?'Example proposal':'Proposal'}</span>Revision {b.revision}</div>
          <h1>{b.title}</h1>
          <p>{b.outcome}</p>
        </div>
        <div className="mv-actions">
          <ReviewNote review={review} embedding={embedding} step={scope}/>
          {!embedding&&<button className="btn" aria-label="Download review" title="Download review.json" onClick={()=>send({type:'download',packet})}><Download/></button>}
        </div>
      </div>
      {embedding&&<Record embedding={embedding} review={review}/>}
      <div className="mv-nav">
        <nav aria-label="Review sections">
          {sections.map(section=><button key={section} aria-controls={region}
            aria-current={s.section===section?'page':undefined} onClick={()=>send({type:'section',section})}>{section}</button>)}
        </nav>
        <div className="mv-play">
          {simulation}
          <button className="mv-trace" aria-haspopup="dialog" title="Trace the steps and their evidence"
            onClick={e=>trace({button:e.currentTarget})}><Orbit/>Trace</button>
          <ReviewMap review={review} step={scope} log={log}/>
          <Play s={active} send={()=>{}} onVisit={open=>log.review(open?'open play':'close play')}/>
          {scenario?.data&&<Play s={panel(scenario.data)} send={()=>{}} scenario={scenario}
            onVisit={open=>log.review(open?'open scenario':'close scenario')}/>}
          <LogButton log={log}/>
        </div>
      </div>
      <div id={region} className="mv-section" key={s.section}>
        {s.section==='Overview'&&<Summary review={review} previous={previous} send={send}/>}
        {s.section==='Flow and sources'&&<Flow review={review} selected={s.step} send={send} trace={trace} log={log}/>}
        {s.section==='Changes'&&previous&&<Changes review={review} previous={previous}/>}
        {s.section==='Builder proposal'&&<Proposal review={review}/>}
      </div>
      <div className="mv-foot">
        <details><summary>Review identity</summary>
          <p>{b.id} · Revision {b.revision}</p>
          <p>SHA-256 · {review.id}</p>
          {previous&&<p>Previous · {previous.id}</p>}
          <p>The identity checks the supplied content. It cannot establish who approved it.</p>
        </details>
        <span role="status">{s.notice}</span>
      </div>
    </div>
    {launch&&<TraceDialog review={review} step={b.steps[scope]?.id??null} log={log} {...launch}
      accessory={sidecar?.accessory} personal={sidecar?.personal} close={()=>{sidecar?.close();trace(null)}}/>}
  </main>
}

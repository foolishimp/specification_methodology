import {temporary} from './workspace-store.ts'
import { ArrowLeft, ArrowRight, BookOpen, Boxes, Braces, CalendarDays, ChartNoAxesCombined, Check,
  CheckCircle2, ChevronRight, CircleHelp, Coins, Compass, Cpu, FileCheck2, FilePenLine, Files,
  FolderOpen, FolderPen, GitCompareArrows, GitFork, Layers3, LockKeyhole, Maximize2,
  Menu, Network, PanelTop, Pencil, Plus, Search, Shapes, Target, UserRoundCheck, Waypoints } from 'lucide-react'
import { productName } from './brand.ts'
import { ThemeToggle } from './theme.tsx'
import type { Key, Pin, Plan, Publication } from './contracts.ts'
import { pinFor } from './contracts.ts'
import { allKeys, dependsOn, get, groups, publication, versions } from './catalogue.ts'
import { current, inspectedPlan, previewPin, sections, type Props, type State } from './state.ts'
import { evaluate, fixingEvidence, money, noteFor, pricingInput } from './trade.ts'

const icons={delivery:FileCheck2,fixing:ChartNoAxesCombined,calendar:CalendarDays,amount:Coins,
  compute:Cpu,review:UserRoundCheck,lock:LockKeyhole,case:Boxes}
export function Glyph({id,plain=false}:{id:Key;plain?:boolean}) {
  const Icon=icons[id]
  return plain?<Icon size={18}/>:<span className={'glyph '+id}><Icon/></span>
}
export function Brand(){
  return <div className="brand"><svg width="32" height="32" viewBox="0 0 36 36" aria-hidden="true">
      <path fill="#5236d3" d="M2 22 18 30 34 22 34 27 18 35 2 27Z"/>
      <path fill="#866df4" d="M2 14 18 22 34 14 34 19 18 27 2 19Z"/>
      <path fill="#6145e7" d="M2 10 18 2 34 10 18 18Z"/>
    </svg>{productName}</div>
}
export function Header({s,send}:Props){
  return <header className="masthead">
    <a className="skip" href="#heading">Skip to content</a>
    <button id="mobile-menu" className="icon mobile" aria-label="Open model library" onClick={()=>send({type:'open',modal:'library',trigger:'mobile-menu'})}><Menu/></button>
    <Brand/>
    <nav className="surfaces" aria-label="Workspace">
      <button aria-current={s.page==='models'?'page':undefined} onClick={()=>send({type:'manager'})}><Shapes/>World Builder</button>
      <button aria-current={s.page==='builder'?'page':undefined} onClick={()=>send({type:'builder'})}><PanelTop/>App Builder</button>
    </nav>
    <div className="head-end"><span className="local"><i/>{temporary?'Session only':'Local preview'}</span>
    <button id="explore-open" className="explore-open" type="button" aria-label="Explore world model" title="Explore world model" onClick={()=>send({type:'explore'})}>
      <Compass aria-hidden="true"/><span>Explore</span>
    </button>
    <button id="stack-open" type="button" aria-label="3D stack" onClick={()=>send({type:'stack'})}>
      <Layers3 aria-hidden="true"/><span>3D<span className="stack-label"> stack</span></span>
    </button>
    <ThemeToggle/>
    <button className="icon" id="help" aria-label="Preview information" onClick={()=>send({type:'open',modal:'help',trigger:'help'})}><CircleHelp/></button></div>
  </header>
}
function matches(s:State,key:Key):Pin|undefined{
  const pinned=pinFor(inspectedPlan(s),key)
  const pins=[pinned,...versions(key).filter(rev=>rev!==pinned.rev).map(rev=>({key,rev}))]
  return pins.find(pin=>{
    const m=publication(pin)
    return [m.group,m.title,m.owner,m.id,m.operation,m.purpose,m.entities,m.inputs,m.claim,m.evidence].join(' ').toLowerCase().includes(s.query.trim().toLowerCase())
  })
}
export function Sidebar({s,send,compact=false}:Props & {compact?:boolean}){
  const id=compact?'search-mobile':'search'
  const drafts=s.library.drafts.filter(d=>d.fields.title.toLowerCase().includes(s.query.trim().toLowerCase()))
  const found=allKeys.map(k=>matches(s,k)).filter((pin):pin is Pin=>!!pin)
  return <nav className="rail" aria-label="World models">
    <div className="rail-top">
      <div className="row"><h2>Model library</h2>
        <button className="icon" id={compact?'new-mobile':'new-model'} onClick={()=>send({type:'derive',fresh:true,trigger:compact?'mobile-menu':'new-model'})} title="New model" aria-label="New model"><Plus/></button></div>
      <div className="search"><Search size={17}/><input id={id} type="search" autoComplete="off" aria-label="Search models" placeholder="Search models" value={s.query}
        onKeyDown={e=>{if(e.key==='Enter'&&found.length)send({type:'view',pin:found[0],from:s.page==='builder'?'heading':undefined})}}
        onChange={e=>send({type:'search',value:e.target.value})}/>{!s.query&&!compact&&<kbd>⌘ K</kbd>}</div>
    </div>
    <div className="rail-body">
      {!s.draftSearch&&groups.map(group=>{
        const list=found.filter(pin=>get(pin.key).group===group)
        return !!list.length&&<section key={group}><h3>{group}</h3>
          {list.map(({key,rev})=><button key={key} className="nav-item" aria-current={s.pin.key===key&&s.page==='models'?'true':undefined}
            onClick={()=>send({type:'view',pin:{key,rev},from:s.page==='builder'?'heading':undefined})}>
            <Glyph id={key} plain/>{get(key).title}{rev!==current(s,key).rev&&<small>Rev {rev}</small>}</button>)}</section>
      })}
      {!s.draftSearch&&!found.length&&!drafts.length&&<p>No matching models.</p>}
      {(s.draftSearch||s.query&&drafts.length>0)&&<section><h3>Local drafts</h3>
        {drafts.map(d=><button id={'d-'+d.id+(compact?'-small':'')} key={d.id} className="nav-item" onClick={()=>send({type:'derive',trigger:compact?'mobile-menu':'d-'+d.id,id:d.id})}>
          <FilePenLine/>{d.fields.title}</button>)}
        {!drafts.length&&<p>Use New model or New revision to start your first draft.</p>}
        <button className="text" onClick={()=>send({type:'filter',drafts:false})}><ArrowLeft/>All models</button></section>}
    </div>
    <div className="rail-foot">
      <button id={compact?'drafts-mobile':'drafts-button'} className="nav-item" aria-pressed={s.draftSearch} onClick={()=>send({type:'filter',drafts:!s.draftSearch})}><FolderPen/>Local drafts<span className="count">{s.library.drafts.length}</span></button>
      <button className="btn fill" id={compact?'create-mobile':'create'} onClick={()=>send({type:'derive',fresh:true,trigger:compact?'mobile-menu':'create'})}><Plus/>New model</button>
    </div>
  </nav>
}

export function Source({s,send,k,id,plan=inspectedPlan(s),label}:Props&{k:Key;id:string;plan?:Plan;label?:string}){
  const pin=pinFor(plan,k)
  return <button className="source" id={id} onClick={()=>send({type:'view',pin,from:s.page==='builder'?id:undefined})}>
    <Glyph id={k} plain/>{label||get(k).title} <small>Rev {pin.rev}</small><ChevronRight size={15}/></button>
}
export function Cutoff({s,send}:Props){
  return <div className="row cutoff"><span>Cutoff <small>UTC</small></span><div className="switch" role="group" aria-label="Knowledge cutoff">
    {(['16:00','16:10'] as const).map(t=><button key={t} aria-pressed={s.plan.cutoff===t} onClick={()=>send({type:'plan',patch:{cutoff:t}})}>{t}</button>)}
  </div></div>
}
function Example({s,send}:Props) {
  const p=inspectedPlan(s)
  const r=evaluate(p)
  const change=previewPin(s)
  return <section className="card example">
    <div className="row"><h2><span className="dot"/>Live example</h2><span className="mono">G7 · SIMULATED</span></div>
    <Cutoff s={s} send={send}/>
    <div className="example-list">
      <div className="row"><span>Eligible price</span><strong>{r.quotation}</strong></div>
      <div className="row"><span>Delivery</span><strong>1,250 MMBtu</strong></div>
      <div className="row"><span>Due date</span><strong>{r.due||'Unknown'}</strong></div>
    </div>
    <div className="total row"><span>Amount <small>USD</small></span><b>{money(r.amount)}</b></div>
    <p className="attribution">Fixings {p.fixing} · {pricingInput(p)} · Calendar {p.calendar}
      {!r.gap&&<><br/>{r.source}</>}</p>
    {r.gap&&<p className="warning">{r.gap}</p>}
    {!r.due&&<p className="warning">Missing calendar coverage blocks the payable.</p>}
    {change&&<p>Previewing {get(change.key).title} Rev {change.rev}. The application still uses Rev {current(s,change.key).rev}.</p>}
    <button className="text" onClick={()=>change?send({type:'migrate',pin:change}):send({type:'builder'})}>
      {change?'Try revision in a copy':'Open in App Builder'} <ArrowRight/></button>
  </section>
}

function Diagram({s,send,expanded=false}:Props&{expanded?:boolean}){
  const plan=inspectedPlan(s)
  const ops=['compute','review','lock'].includes(s.pin.key)
  const combined=s.pin.key==='case'
  const nodes:Key[]=ops?['amount','compute','lock','review']:combined?['delivery','fixing','calendar','amount','case']:['delivery','fixing','calendar','amount']
  const positions=ops?['left','upper','lower','right']:['left','upper','lower','right','final']
  const names:Record<Key,string>={delivery:'Confirmations',fixing:'Price fixings',calendar:'Settlement calendar',amount:'Obligations',compute:'Batch capacity',review:'Human review',lock:'Case locking',case:'Gas settlement'}
  const paths:(readonly [Key,Key,string])[]=ops?[
    ['amount','compute','M 28 50 C 34 50 34 25 40 25'],
    ['amount','review','M 28 50 H 72'],
    ['compute','lock','M 50 25 V 75'],
    ['lock','review','M 60 75 C 66 75 66 50 72 50']
  ]:[
    ['delivery','fixing','M 28 50 C 34 50 34 25 40 25'],
    ['delivery','calendar','M 28 50 C 34 50 34 75 40 75'],
    ['fixing','amount','M 60 25 C 66 25 66 50 72 50'],
    ['calendar','amount','M 60 75 C 66 75 66 50 72 50'],
    ['delivery','amount','M 28 50 H 72']
  ]
  return <section className={'diagram'+(expanded?' expanded':'')+(combined?' combined':'')} aria-label="Connected models">
    <div className="row diagram-top"><h2><WorkflowIcon/>{ops?'Handover path':combined?'Settlement inputs':'Model relationships'}</h2>
      {!expanded&&<button id="enlarge" className="icon" aria-label="Expand model relationships" onClick={()=>send({type:'open',modal:'map',trigger:'enlarge'})}><Maximize2/></button>}
    </div>
    <div className="canvas">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {paths.map(([a,b,d])=><path key={d} d={d} fill="none" vectorEffect="non-scaling-stroke"
          className={(a===s.pin.key||b===s.pin.key?'hot ':'')+(d.includes('H')?'shared':'')}/>)}
      </svg>
      {nodes.map((key,i)=><button key={key} className={'node '+positions[i]} aria-current={key===s.pin.key?'true':undefined}
        onClick={()=>send({type:'view',pin:pinFor(plan,key)})}>
        <Glyph id={key}/><span><b>{names[key]}</b><small>{noteFor(key,plan,plan===s.plan?s.cursor:0)}</small></span>
      </button>)}
    </div>
    <div className="legend"><span><i/>Selected path</span><span><i/>Shared input</span><span className="mono">G7 · {plan.cutoff} UTC</span></div>
    {expanded&&<div className="details"><h3>Connections</h3>{nodes.map(k=><p key={k}><strong>{get(k).title} · Rev {pinFor(plan,k).rev}</strong> {get(k).inputsFrom.length?'uses '+get(k).inputsFrom.map(x=>get(x).title).join(', '):'supplies one shared delivery'}</p>)}</div>}
  </section>
}
function WorkflowIcon(){return <Waypoints size={18}/>}
export { Diagram }

export function Definition({s,send,m}:Props&{m:Publication}){
  const evidence=m.facts.map(f=>f.label).join(', ')
  const lines=[
    {name:'Teleology',hint:'Purpose',value:m.purpose,Icon:Target,tab:'Algorithm' as const},
    {name:'Epistemology',hint:'Evidence',value:evidence,Icon:BookOpen,tab:'Evidence' as const},
    {name:'Ontology',hint:'Entities',value:m.entities.split('\n').map(line=>line.split(' → ')[2]).filter(Boolean).join(' · '),Icon:Network,tab:'Ontology' as const}
  ]
  return <section className="card definition"><h2>Model definition</h2>
    {lines.map(({name,hint,value,Icon,tab})=><button key={name} className="definition-row" onClick={()=>send({type:'tab',focus:true,section:tab})}>
      <span className="dim-icon"><Icon size={19}/></span>
      <span><b>{name} <span>{hint}</span></b><span className="sub">{value}</span></span><ChevronRight/>
    </button>)}
    {current(s,m.key).rev!==m.rev&&<small>Inspecting Rev {m.rev} · example only</small>}
  </section>
}

export function Fields({pairs}:{pairs:[string,string][]}){
  return <dl className="fields">{pairs.map(([name,value])=><div key={name}><dt>{name}</dt><dd>{value||'Unknown'}</dd></div>)}</dl>
}
function ContractView({m,s,send}:Props&{m:Publication}){
  const p=inspectedPlan(s), r=evaluate(p)
  const isPricing=m.key==='fixing'
  return <section className="card details">
    {s.section==='Algorithm'&&<>
      <h2><Target/>Teleology</h2>
      <Fields pairs={[[ 'Intended use',m.purpose],['Proposed use','Reconstruct the G7 payable at '+p.cutoff+' UTC and test independent review.'],['Fitness',isPricing&&r.gap?r.gap:'Inspect source coverage and limits before reuse.']]}/>
      <h2><Braces/>{m.operation}</h2>
      <Fields pairs={[['Inputs',m.inputs],['Precondition',m.condition],['Procedure',m.law],['Output',m.output],['Effects',m.effects],['Failure',m.failure],['G7 example',noteFor(m.key,p,previewPin(s)?0:s.cursor)]]}/>
      {m.inputsFrom.length>0&&<h3>Input models</h3>}{m.inputsFrom.map(k=><Source s={s} send={send} key={k} k={k} id={'input-'+k} plan={p}/>)}
    </>}
    {s.section==='Evidence'&&<>
      <h2><BookOpen/>Epistemology</h2>
      <p><b>Catalogue claim</b> · {m.claim}</p>
      {isPricing&&m.rev==='B'&&<p className="warning">Current quote only. Market data has no earlier publication history in Rev B. Use Rev A to reconstruct the 16:00 decision.</p>}
      <Fields pairs={[[ 'Source',m.id+' / '+m.rev+' · '+m.owner],['Validity',m.valid],
        ['Scenario',(previewPin(s)?'Revision preview':s.runId?'Run '+s.runId:'Working copy')+' · G7 · '+p.cutoff+' UTC · synthetic inputs']]}/>
      {isPricing&&<p><b>Scenario input</b> · {pricingInput(p)}. {r.gap||r.source+' supplies '+r.quotation+'.'}</p>}
      {m.facts.map(f=><article className="fact" key={f.id}>
        <div className="row"><h3>{f.label}</h3><span className="pill">{f.kind}</span></div>
        <span className="caption">{f.id} · {f.time}</span><p><b>Catalogue</b> · {f.body}</p>
        {isPricing&&<strong>G7 · {fixingEvidence(p,f.id,r.selected)}</strong>}
      </article>)}
      <h3>What could invalidate this?</h3><p>{m.failure}</p>
      <button className="text" onClick={()=>send({type:'tab',focus:true,section:'Ontology'})}>Trace the entities <ArrowRight/></button>
    </>}
    {s.section==='Ontology'&&<>
      <h2><Network/>Ontology</h2><p>Follow an entity back to the claim it supports in {m.id} / {m.rev}.</p>
      {m.entities.split('\n').map(line=><button key={line} className="entity" onClick={()=>send({type:'tab',focus:true,section:'Evidence'})}>
        {line.split(' → ').map((v,i)=><span key={i}>{i===1?'→ '+v+' →':v}</span>)}<ChevronRight/></button>)}
      <h3>Decision supported</h3><p>{m.purpose}</p>
      <button className="text" onClick={()=>send({type:'tab',focus:true,section:'Consumers'})}>See affected decisions <ArrowRight/></button>
    </>}
    {s.section==='Consumers'&&<Consumers s={s} send={send} pin={m}/>}
    {s.section==='Revisions'&&<Revisions s={s} send={send} pin={m}/>}
  </section>
}
export function affected(s:State,pin:Pin){
  return s.library.runs.filter(r=>pinFor(r.plan,pin.key).rev===pin.rev)
}
function Consumers({s,send,pin}:Props&{pin:Pin}){
  const direct=get(pin.key).usedBy
  const nested=allKeys.filter(k=>!direct.includes(k)&&dependsOn(k,pin.key))
  const saved=affected(s,pin)
  return <>
    <h2><GitFork/>Consumers of Rev {pin.rev}</h2>
    <p>The G7 working copy uses Rev {current(s,pin.key).rev}. Saved experiments keep their original selections.</p>
    {current(s,pin.key).rev!==pin.rev&&<p>These dependency paths would be affected if G7 adopted Rev {pin.rev}.</p>}
    <button className="text" onClick={()=>send({type:'builder'})}>Inspect the application <ArrowRight/></button>
    {[[direct,'Direct inputs to'],[nested,'Through other models']].map(([keys,title])=>
      (keys as Key[]).length>0&&<div key={String(title)}><h3>{String(title)}</h3>{(keys as Key[]).map(k=><Source key={k} k={k} s={s} send={send} id={'consumer-'+k}/>)}</div>)}
    <h3>Saved runs with this pin ({saved.length})</h3>
    {saved.map(r=><button key={r.id} className="source" onClick={()=>send({type:'restore',id:r.id})}>Run {r.id} · {r.plan.cutoff} UTC <ChevronRight/></button>)}
    <p>Consumers outside the sample workspace are unknown.</p>
  </>
}
function Revisions({s,send,pin}:Props&{pin:Pin}){
  const drafts=s.library.drafts.filter(d=>d.base?.key===pin.key)
  return <>
    <h2><Files/>Sample publications</h2>
    {versions(pin.key).map(rev=>{
      const m=publication({key:pin.key,rev})
      const selected=pin.rev===rev, pinned=current(s,pin.key).rev===rev
      return <article key={rev} className="fact"><div className="row"><h3>Revision {rev}</h3>{pinned&&<span className="pill"><Check/>G7 pin</span>}</div>
        <p>{m.claim}</p><div className="actions">
        <button className="btn" disabled={selected} onClick={()=>send({type:'view',pin:{key:m.key,rev}})}>{selected?'Inspecting':'Inspect'}</button>
        {!pinned&&<button className="btn" onClick={()=>send({type:'migrate',pin:{key:m.key,rev}})}>Try in a copy</button>}</div>
      </article>
    })}
    <h3>Local drafts</h3>
    {drafts.length===0&&<p>No proposed revisions yet.</p>}
    {drafts.map(d=><button key={d.id} className="source" id={'proposed-'+d.id} onClick={()=>send({type:'derive',trigger:'proposed-'+d.id,id:d.id})}>
      <FilePenLine/>{d.fields.title} · D{d.id}<ChevronRight/></button>)}
    <p>Only the source owner can confirm a publication. That workflow is disconnected.</p>
  </>
}

export function Manager({s,send}:Props){
  const m=publication(s.pin)
  const preview=previewPin(s)
  const d=s.library.drafts.find(x=>x.base?.key===m.key&&x.base.rev===m.rev)
  const canCompare=!!d||versions(m.key).length>1
  return <>
    {s.returnId&&<button className="text back" onClick={()=>send({type:'builder'})}><ArrowLeft/>Return to G7 · {s.projection}</button>}
    <div className="world-manager-row">
      <div className="crumb"><Layers3/>Model library <ChevronRight/> {m.group} <ChevronRight/><span>{m.id}</span></div>
      <div className="actions">
        <a id="projects-open" href="#projects"><FolderOpen/>Projects</a>
        <a id="world-manager" href="#world"><Network/>Open world editor<ArrowRight/></a>
      </div>
    </div>
    <div className="heading-row">
      <div className="subject"><Glyph id={m.key}/><div>
        <div className="title-line"><h1 id="heading" tabIndex={-1}>{m.title}</h1><span className="published" title="Published in the synthetic sample catalogue"><CheckCircle2/>Published</span></div>
        <div className="meta"><span>{m.owner}</span><i/>Revision {m.rev}<i/>{m.id}</div>
      </div></div>
      <div className="actions">
        <button id="compare" className="btn" onClick={()=>send({type:'open',modal:'compare',trigger:'compare',id:d?.id})} title={canCompare?'Compare revisions':'How to compare a new revision'}><GitCompareArrows/>Compare</button>
        <button id="derive" className="btn primary" onClick={()=>send({type:'derive',trigger:'derive'})}><Pencil/>New revision</button>
      </div>
    </div>
    <nav className="tabs" aria-label="Model details">{sections.map(name=><button key={name} id={'section-'+name} aria-current={name===s.section?'page':undefined}
      onClick={()=>send({type:'tab',section:name})}>{name}{name==='Evidence'&&<span className="count">{m.facts.length}</span>}</button>)}</nav>
    {preview&&<div className="comparison-path">
      <span>Preview · {get(preview.key).title} Rev {preview.rev} · G7 pinned to Rev {current(s,preview.key).rev}</span>
      <button className="text" onClick={()=>send({type:'view',pin:current(s,preview.key)})}>Return to pinned revision</button>
    </div>}
    {s.section==='Overview'&&<Diagram s={s} send={send}/>}
    <div className="columns">
      {s.section==='Overview'?<Definition m={m} s={s} send={send}/>:<ContractView s={s} send={send} m={m}/>}
      <Example s={s} send={send}/>
    </div>
  </>
}

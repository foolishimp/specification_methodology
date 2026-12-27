import {useState} from 'react'
import {ArrowRight,BookOpen,Box,Boxes,Clock3,GitBranch,Play,Search} from 'lucide-react'
import {projects,openCatalogue,itemId,runTrade} from './session.mjs'

function Cover({trade}) {
  const lines=trade?
    ['M-5 40 H108 Q125 40 138 53 L172 87 Q185 100 202 100 H430',
     'M-5 100 H75 Q98 100 116 118 L132 134 Q148 150 168 150 H430',
     'M-5 150 H55 Q70 150 88 132 L160 60 Q180 40 200 40 H430']:
    ['M36 95 H130 V42 H290 V95 H384','M130 95 V148 H290 V95','M130 95 H290']
  const nodes=trade?[[72,40],[205,40],[324,40],[54,100],[224,100],[351,100],[179,150],[275,150]]:
    [[36,95],[130,42],[130,148],[290,42],[290,95],[290,148],[384,95]]
  return <svg className="cover" viewBox="0 0 420 190" aria-hidden="true">
    {lines.map((d,i)=><path key={d} d={d} fill="none" stroke="currentColor" strokeWidth="2.6" opacity={1-i*.21}/>)}
    {nodes.map(([x,y],i)=>trade?
      <g key={i}><circle cx={x} cy={y} r={i===4?18:8} className="tile"/>
        <circle cx={x} cy={y} r={i===4?8:3.5} fill="currentColor"/></g>:
      <rect key={i} x={x-9} y={y-9} width="18" height="18" rx="5" className="tile"/>)}
    {!trade&&<g transform="translate(130 95)"><rect x="-26" y="-26" width="52" height="52" rx="13" className="tile"/>
      <Boxes x="-15" y="-15" width="30" height="30" strokeWidth="1.7"/></g>}
    {trade&&<path d="M275 18V173" stroke="currentColor" strokeDasharray="4 4"/>}
  </svg>
}

export function Projects({choose}) {
  return <section className="projects">
    <h1 tabIndex="-1">Choose a project</h1>
    <p>Open a working model or explore the evidence behind it.</p>
    <div className="cards">
      {[['trade','G7 trade','Track P&L and risk from valuation to the New York close.','Simulation',Clock3],
        ['library',projects.name,'Follow a requirement through STDO, Builder and Multiverse.','Model library',BookOpen]]
        .map(([key,title,summary,kind,Icon])=>
          <button key={key} className={'card '+key} aria-label={title} onClick={()=>choose(key)}>
            <span className="art"><Cover trade={key==='trade'}/></span>
            <span className="copy">
              <span className="tag"><Icon/>{kind}</span>
              <strong>{title}<ArrowRight/></strong><span>{summary}</span>
            </span>
          </button>)}
    </div>
  </section>
}

export function Trade({open}) {
  const {trade,inputs}=projects
  return <section className="setup">
    <div className="tag"><Clock3/>Simulation · 6 March 2026</div>
    <h1 tabIndex="-1">G7 trade</h1>
    <p>Both P&amp;L and risk must reach the controller by 17:00 New York time. Follow one trade through the close, then compare what each team could see.</p>
    <div className="sheet">
      <dl>
        <div><dt>Application</dt><dd>{trade.id}</dd></div>
        <div><dt>Stack</dt><dd>{trade.stack}</dd></div>
        <div><dt>Model revisions</dt><dd>{inputs.map(p=>p.id).join(' · ')}</dd></div>
        <div><dt>Application weights</dt><dd>Latency {trade.weights.latency} · Cost {trade.weights.cost}</dd></div>
      </dl>
      <div className="run"><span>Opens the original run at 17:32 as a record inspector.</span>
        <button className="primary" onClick={()=>open(runTrade())}><Play/>Run simulation</button></div>
    </div>
  </section>
}

export function Library({open}) {
  const [search,setSearch]=useState('')
  const models=projects.models.map(m=>({...m,items:m.items.filter(i=>
    [m.title,i.title,i.kind,itemId(m,i)].join(' ').toLowerCase().includes(search.trim().toLowerCase()))}))
    .filter(m=>m.items.length)
  return <section className="library-page">
    <div className="tag"><BookOpen/>Model library</div>
    <h1 tabIndex="-1">{projects.name}</h1>
    <p>Start with a published item. Every link stays on the revision named by its source.</p>
    <label className="search"><Search/><input type="search" aria-label="Find an item" placeholder="Search models and items"
      value={search} onChange={e=>setSearch(e.target.value)}/></label>
    {!models.length&&<p role="status">No matches. Try another item or model name.</p>}
    <div className="library-grid">{models.map(model=>
      <div className="sheet" key={model.id}>
        <div className="model-title"><Box/><h2>{model.title}</h2><small>R{model.revision}</small></div>
        {model.items.map(item=>
          <button className="row" key={item.id} aria-label={item.title}
            onClick={()=>open(openCatalogue(itemId(model,item)))}>{item.title}<ArrowRight/></button>)}
      </div>)}</div>
  </section>
}

export function Crumb({label,go}) {
  return <button className="crumb" onClick={go}><GitBranch/>{label}</button>
}

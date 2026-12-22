import {ArrowRight,ArrowUpRight,BookOpenCheck,Flag,FolderOpen,Layers3,UsersRound,Workflow} from 'lucide-react'
import type {Dispatch} from '../host.ts'
import {starters, type Starter} from './catalogue.ts'

function BuildChain({starter}:{starter:Starter}){
  const {title,question,data}=starter
  return <>
    <span className="pv-chain-copy">
      <strong>{title}<ArrowUpRight aria-hidden="true"/></strong>
      <small id="pv-question-chain">{question}</small>
      {data&&<span className="pv-chain-size">{data.models.length} models · {data.project.trail.length+1} steps</span>}
    </span>
    <span className="pv-chain-path" id="pv-chain-path">
      <span><BookOpenCheck aria-hidden="true"/><span><span className="pv-chain-prefix">STDO </span>Method</span></span>
      <ArrowRight aria-hidden="true"/>
      <span><Workflow aria-hidden="true"/><span><span className="pv-chain-prefix">STDO </span>Builder</span></span>
      <ArrowRight aria-hidden="true"/>
      <span><Layers3 aria-hidden="true"/><span>Multiverse</span></span>
    </span>
  </>
}

// Each miniature is decorative. The same question and action are available in text.
const symbols={stdo:BookOpenCheck,recovery:FolderOpen,roadmap:Flag,workstreams:UsersRound}
function Illustration({kind}:{kind:keyof typeof symbols}){
  const Symbol=symbols[kind]
  return <span className="pv-starter-art" aria-hidden="true">
    <svg viewBox="0 0 230 100" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {kind==='stdo'&&<>
        <circle cx="115" cy="50" r="40" strokeDasharray="1 6" opacity=".52"/>
        <path d="M20 50H210M50 50 76 24h21M133 76h21l26-26"/>
        <circle cx="50" cy="50" r="7"/><circle cx="180" cy="50" r="7"/>
        <path d="m72 12 8 8-8 8-8-8Z" transform="translate(4 4)"/>
        <path d="m154 68 8 8-8 8-8-8Z"/>
      </>}
      {kind==='recovery'&&<>
        <path d="M29 28H75v44H29ZM39 39h23M39 49h16M155 28h46v44h-46ZM165 39h23M165 49h16"/>
        <path d="M52 72c18 20 108 20 126 0m-11 1 11-1-1 10M178 28C160 8 70 8 52 28m11-1-11 1 1-10" strokeDasharray="4 4"/>
        <path d="M75 50h80"/>
      </>}
      {kind==='roadmap'&&<>
        <path d="M18 79 44 53 70 75 133 12 209 79H18Z" opacity=".28"/>
        <path d="M22 78C58 24 71 90 115 50S164 65 204 20" strokeDasharray="4 5"/>
        <circle cx="27" cy="72" r="6"/><circle cx="71" cy="65" r="5"/>
        <circle cx="158" cy="37" r="5"/><circle cx="201" cy="23" r="7"/>
      </>}
      {kind==='workstreams'&&<>
        <path d="M40 24h22c18 0 16 26 36 26h34c20 0 18-26 36-26h22M40 76h22c18 0 16-26 36-26h34c20 0 18 26 36 26h22M23 50h184"/>
        {[24,76].map(y=><g key={y}><circle cx="40" cy={y} r="6"/><circle cx="190" cy={y} r="6"/></g>)}
      </>}
    </svg>
    <span><Symbol/></span>
  </span>
}
export function Starters({send,disabled}:{send:Dispatch,disabled:boolean}){
  return <section className="pv-starters" aria-labelledby="pv-start-heading">
    <div><h2 id="pv-start-heading">Start with an example</h2><p>Each opens a fresh copy. Save to keep it.</p></div>
    <div className="pv-starter-grid">
      {starters.map(starter=>{
        const {key,title,question}=starter
        return <button key={key} className={'pv-starter pv-starter-'+key} disabled={disabled}
          aria-label={'Start '+title} aria-describedby={key==='chain'?'pv-question-chain pv-chain-path':'pv-question-'+key}
          onClick={()=>send({type:'start',starter:key})}>
          {key==='chain'?<BuildChain starter={starter}/>:<>
            <Illustration kind={key}/>
            <strong>{title}<ArrowUpRight aria-hidden="true"/></strong>
            <small id={'pv-question-'+key}>{question}</small>
          </>}
        </button>
      })}
    </div>
  </section>
}

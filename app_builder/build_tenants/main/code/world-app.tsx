import {lifetime} from './workspace-store.ts'
import {useEffect,useLayoutEffect,useState} from 'react'
import {ArrowUpRight,Boxes,ChevronRight,Globe2,Play,ShieldAlert} from 'lucide-react'
import {same} from './contracts.ts'
import {ThemeToggle} from './theme.tsx'
import {layoutOnly,load,replay,sameDefinition,worldKey,type Draft,type Library} from './world-storage.ts'
import {describe,type WorldTrace,type WorldStep} from './world.ts'

export function result(step:WorldStep|undefined){
  if(!step)return 'Unavailable'
  return step.status==='ok'?step.value:[step.status,step.value].filter(Boolean).join(' · ')
}
export const countLabel=(count:number,noun:string)=>count+' '+noun+(count===1?'':'s')

export function LibraryIssues({library}:{library:Library}){
  if(!library.error)return null
  return <div className="world-issues" role="alert">
    <b><ShieldAlert/>{library.error}</b>
    {library.issues.map(({id,name,reason})=><p key={id}><strong>{name?name+' · ':''}{id||'Missing key'}</strong> — {reason}</p>)}
    {library.issues.length>0&&<p>Keep these records. Try the version that saved them or restore a verified copy before editing.</p>}
  </div>
}

function Results({draft,trace}:{draft:Draft,trace:WorldTrace}){
  return <div className="world-app-results">
    {draft.outputs.map(id=>{
      const step=trace.steps.find(x=>x.id===id)
      const model=step&&describe(step.kind)
      return <div key={id}>
        <span>{step?.name||id} · Simulation</span>
        <strong>{result(step)}</strong>
        {model&&<small>{model.model} · Rev {model.revision}</small>}
        {step&&<span>{step.detail}</span>}
      </div>
    })}
  </div>
}

function WorldApp({draft,library,refresh}:{draft:Draft,library:Library,refresh:(library:Library)=>void}){
  const [last,setLast]=useState<WorldTrace>()
  const {source,trace}=draft
  const node=(id:string)=>source.world.nodes.find(n=>n.id===id)
  const newer=library.revisions.filter(r=>r.world.id===source.world.id&&r.number>source.number)
  const laterModel=newer.some(r=>!sameDefinition(r.world,source.world))
  const laterLayout=newer.some(r=>layoutOnly(r.world,source.world))
  function current(){
    const now=load()
    if(same(now.apps.find(app=>app.id===draft.id),draft))return true
    refresh(now)
    return false
  }
  return <article className="world-app" tabIndex={-1} id={'world-app-'+draft.id}>
    <div className="world-app-head">
      <div><h3>{draft.name}</h3><small>{source.world.name} · Pinned R{source.number}
        {laterModel?' · Newer model revision available':laterLayout?' · Later revision changes layout only':''}</small></div>
      <button className="btn primary world-app-run" onClick={()=>{if(current())setLast(replay(draft))}}><Play/>Rerun</button>
    </div>
    <Results draft={draft} trace={trace}/>
    {!trace.ok&&<p>Unresolved simulation · {trace.issues[0]}</p>}
    <div role="status">{last&&(same(last,trace)?<>Rerun matches the saved simulation · {countLabel(trace.steps.length,'step')}</>:
      <>The explanation changed. The saved result is unchanged.<Results draft={draft} trace={last}/></>)}</div>
    <details>
      <summary>Inputs and operations · {trace.steps.length}</summary>
      <p>{source.world.purpose}</p>
      <ol>{(last??trace).steps.map(step=>{
        const op=describe(step.kind)
        return <li key={step.id}>
          <b>{step.name||step.id} · {result(step)}</b>
          <small>{op.model} · Rev {op.revision} · {op.label}{step.at&&' · '+step.at}
            {step.inputs.length>0&&' · Uses '+step.inputs.map(id=>node(id)?.name||id||'unbound input').join(', ')}</small>
          <span>{step.detail}</span>
        </li>
      })}</ol>
    </details>
    <a href={'#world/'+source.id} className="world-app-source" onClick={e=>{if(!current())e.preventDefault()}}>Open source R{source.number}<ArrowUpRight/></a>
  </article>
}

export function WorldApps(){
  const [library,setLibrary]=useState(load)
  const [notice,setNotice]=useState('')
  const refresh=(next:Library)=>{
    setLibrary(next)
    setNotice('Local records changed. Review the current drafts before continuing.')
  }
  useLayoutEffect(()=>{document.getElementById('world-apps-heading')?.focus()},[])
  useEffect(()=>{
    const changed=(e:StorageEvent)=>{if(!e.key||e.key.startsWith(worldKey))refresh(load())}
    window.addEventListener('storage',changed)
    return ()=>window.removeEventListener('storage',changed)
  },[])
  return <div className="world-app-page">
    <header>
      <div><Boxes/>App Builder</div>
      <ThemeToggle/>
      <a className="btn" id="world-app-home" href="#world"><Globe2/>World editor</a>
    </header>
    <main className="world-apps" aria-labelledby="world-apps-heading">
      <div className="world-app-head">
        <h1 tabIndex={-1} id="world-apps-heading">World drafts</h1>
        <small>Local only · {countLabel(library.apps.length,'draft')}</small>
      </div>
      <p>Each draft runs on its saved inputs and model revisions. Results stay in {lifetime}.</p>
      {notice&&<p role="status">{notice}</p>}
      <LibraryIssues library={library}/>
      {!library.apps.length&&!library.error&&<article className="world-app">
        <h3>Your first draft</h3>
        <p>Save a world with at least one output, then choose Use in App Builder.</p>
        <a href="#world">Open world editor<ChevronRight/></a>
      </article>}
      {library.apps.map(draft=><WorldApp key={draft.id} draft={draft} library={library} refresh={refresh}/>)}
      <a href="#">Return to workspace<ChevronRight/></a>
    </main>
  </div>
}

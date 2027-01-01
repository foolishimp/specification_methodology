import {temporary,lifetime} from './workspace-store.ts'
import {useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import {ArrowRight,Boxes,ChevronRight,FilePlus2,FlaskConical,FolderOpen,GitCompareArrows,Save,X} from 'lucide-react'
import {same} from './contracts.ts'
import {WorldView} from './world-view.tsx'
import {comparisonIssue,describe,emptyWorld,examples,exampleWorld,evaluateWorld,nodeUnit,type World,type WorldNode} from './world.ts'
import {appDraft,commit,layoutOnly,load,revision,type Draft,type Revision} from './world-storage.ts'
import {countLabel,LibraryIssues,result} from './world-app.tsx'

const uid=()=>crypto.randomUUID()
const title=(r:Revision)=>(r.world.name||'Untitled')+' · R'+r.number
const date=(r:Revision)=>new Date(r.saved).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})
function Dialog({label,children,close}:{label:string,children:ReactNode,close:()=>void}){
  const ref=useRef<HTMLDialogElement>(null)
  useLayoutEffect(()=>{
    const node=ref.current!
    node.showModal()
    node.querySelector<HTMLInputElement>('#world-app-name')?.select()
    return ()=>node.close()
  },[])
  return <dialog ref={ref} className="world-host-dialog" aria-labelledby="world-dialog-title"
    onCancel={event=>{event.preventDefault();close()}}>
    <div className="dialog-head"><h2 id="world-dialog-title">{label}</h2>
      <button className="icon" aria-label="Close" onClick={close}><X/></button></div>
    <div className="dialog-body">{children}</div>
  </dialog>
}

function changes(before?:WorldNode,after?:WorldNode){
  if(!before)return 'Added'
  if(!after)return 'Removed'
  const labels={kind:'Operation',name:'Name',inputs:'Inputs',basis:'Basis',claim:'Claim',source:'Source',at:'Evidence date'}
  const fields=(Object.keys(labels) as (keyof typeof labels)[]).filter(k=>!same(before[k],after[k])).map(k=>labels[k])
  const parameters=describe(after.kind).fields.filter(f=>before.params[f.key]!==after.params[f.key]).map(f=>f.label)
  return [...fields,...parameters].join(', ')
}
function sampleChoice(id:string){
  const example=exampleWorld(id)
  const models=new Set(example.nodes.map(node=>describe(node.kind).model))
  return <small>{[...models].join(' · ')} · {countLabel(example.nodes.length,'item')}</small>
}
function Compare({choices,base,current,label}:{choices:Revision[],base?:string|null,current:World,label:string}){
  const [selected,choose]=useState(base)
  const r=choices.find(r=>r.id===selected)??choices[0]
  const left=r.world
  const onlyLayout=layoutOnly(left,current)
  const a=evaluateWorld(left),b=evaluateWorld(current)
  const ids=new Set([...current.nodes,...left.nodes].map(n=>n.id))
  const rows=[...ids].map(id=>{
    const x=left.nodes.find(n=>n.id===id),y=current.nodes.find(n=>n.id===id)
    const old=a.steps.find(n=>n.id===id),now=b.steps.find(n=>n.id===id)
    const delta=changes(x,y)
    if(!delta&&same(old,now)&&![...left.outputs,...current.outputs].includes(id))return null
    const issue=x&&y&&old&&now?comparisonIssue(left,id,current,id):undefined
    const model=describe((y??x)!.kind)
    return <div className="world-delta" key={id}>
      <b>{y?.name||x?.name||id}<small>{model.model} · Rev {model.revision}</small><small>{delta||'Result'}</small></b>
      {issue?<span className="world-delta-issue">Cannot compare · {issue}
        <small>{nodeUnit(x!)||'Unknown unit'} / {nodeUnit(y!)||'Unknown unit'}</small></span>:
        <><span>{old?result(old):'—'}</span><ArrowRight/><strong>{now?result(now):'—'}</strong></>}
    </div>
  })
  return <>
    <label>Compare with<select value={r.id} onChange={e=>choose(e.target.value)}>
      {choices.map(c=><option key={c.id} value={c.id}>{title(c)} · {date(c)}</option>)}
    </select></label>
    {onlyLayout&&<p><b>Layout only.</b> Card positions changed. The model and results are unchanged.</p>}
    <div className="world-delta world-delta-head"><b>Simulation</b><span>{title(r)}</span><ArrowRight/><span>{label}</span></div>
    {!same(left.purpose,current.purpose)&&<div className="world-delta"><b>Purpose</b><span>{left.purpose||'—'}</span><ArrowRight/><span>{current.purpose||'—'}</span></div>}
    {!same(left.links,current.links)&&<p>Relationships changed · {left.links.length} → {current.links.length}</p>}
    {!same(left.outputs,current.outputs)&&<p>Selected outputs changed · {left.outputs.length} → {current.outputs.length}</p>}
    {!onlyLayout&&rows}
    {!onlyLayout&&rows.every(r=>!r)&&<p>No item changes or selected results.</p>}
    {!onlyLayout&&<p>Local simulation · A dash means the item was outside that run.</p>}
  </>
}

type Intent={kind:'sample'|'open'|'compare'|'compose'}|{kind:'discard',proceed:()=>void}
type Props={sourceId?:string,onExit:(app?:string)=>void,onDirty:(dirty:boolean)=>void,onRevision:(id?:string)=>void}
export function WorldHost({sourceId,onExit,onDirty,onRevision}:Props){
  const [library,setLibrary]=useState(load)
  const [saved,setSaved]=useState(()=>library.revisions.find(r=>r.id===sourceId))
  const [world,setWorld]=useState(()=>saved?.world??emptyWorld(uid()))
  const [baseline,setBaseline]=useState<World|undefined>(world)
  const [message,announce]=useState(sourceId&&!saved?'Local revision unavailable. Open a saved revision or start a new world.':'')
  const [dialog,show]=useState<Intent>()
  const [serial,reset]=useState(0)
  const [name,setName]=useState('')
  const [selected,select]=useState<string[]>([])
  const [uncertain,checkAgain]=useState(false)
  const dirty=!same(world,baseline)
  const positionChange=baseline&&layoutOnly(baseline,world)
  const choices=library.revisions.filter(r=>r.world.id===world.id&&(dirty||r.id!==saved?.id))
  const outputs=[...new Set(world.outputs)].filter(id=>world.nodes.some(n=>n.id===id))
  const unavailable=!!library.error||uncertain
  const status=(saved?'R'+saved.number+' · ':'')+(unavailable?'Read only':positionChange?'Layout only · Unsaved':dirty?'Unsaved':saved?'Saved':'Local only')
  const notice=uncertain?'Save unconfirmed. Open local records before retrying.':library.error||message
  useLayoutEffect(()=>{onDirty(dirty)},[dirty,onDirty])
  useLayoutEffect(()=>{document.getElementById('world-heading')?.focus()},[serial])
  const close=()=>show(undefined)
  function guard(proceed:()=>void){
    if(dirty)show({kind:'discard',proceed})
    else proceed()
  }
  function replace(next:World,opened?:Revision,edited=false){
    guard(()=>{
      close()
      setWorld(next)
      setSaved(opened)
      setBaseline(edited?undefined:next)
      onRevision(opened?.id)
      announce('')
      reset(n=>n+1)
    })
  }
  const sample=examples.length?()=>show({kind:'sample'}):undefined
  const open=()=>{setLibrary(load());checkAgain(false);announce('');show({kind:'open'})}
  function write(request:ReturnType<typeof revision>){
    const receipt=commit(request)
    const refreshed=load()
    setLibrary(refreshed)
    if(receipt.status!=='completed'){checkAgain(receipt.status==='completion_unknown');announce(receipt.message);return}
    const {entry}=request
    const records:(Draft|Revision)[]=entry.kind==='app'?refreshed.apps:refreshed.revisions
    if(!records.some(r=>same(r,entry))){checkAgain(true);return}
    if(entry.kind==='app'){onExit(entry.id);return}
    setSaved(entry)
    setBaseline(world)
    onRevision(entry.id)
    announce('')
  }
  function save(){
    try{write(revision(world,saved??null,library,uid(),Date.now()))}
    catch{announce('Could not save. Check item identities, field lengths and revision history. Your edits are still here.')}
  }
  function compose(){
    setName(world.name.slice(0,120))
    select(outputs)
    announce('')
    show({kind:'compose'})
  }
  function create(){
    if(!saved||dirty)return
    try{write(appDraft(saved,name,selected,uid(),Date.now()))}
    catch{announce('Check the draft name, selection and source revision.')}
  }
  const reason=dirty||!saved?'Save a revision first':!outputs.length?'Select a result and save the revision':'Use in App Builder'
  const actions=<div className="world-host-actions">
    <button id="world-new" aria-label="New world" title="New world" onClick={()=>replace(emptyWorld(uid()))}><FilePlus2/><span>New</span></button>
    {sample&&<button id="world-sample" title="Load editable sample" aria-label="Sample" onClick={sample}><FlaskConical/><span>Sample</span></button>}
    <button id="world-open" title="Open local revision" aria-label="Open local revision" onClick={open}><FolderOpen/><span>Open</span></button>
    <button id="world-compare" title={choices.length?'Compare revisions':'Save a revision, then make changes'} aria-label="Compare revisions"
      disabled={!choices.length} onClick={()=>show({kind:'compare'})}><GitCompareArrows/><span>Compare</span></button>
    <button id="world-save" className="btn" title={'Save revision in '+lifetime} aria-label="Save revision" disabled={unavailable||(!dirty&&!!saved)}
      onClick={save}><Save/><span>Save</span></button>
    <button id="world-compose" className="btn primary" title={reason} aria-label="Use in App Builder"
      disabled={unavailable||dirty||!saved||!outputs.length} onClick={compose}><Boxes/><span>Use in App Builder</span></button>
  </div>
  return <>
    <WorldView key={serial} world={world} onChange={w=>{setWorld(w);announce('')}} onSample={sample}
      onExit={()=>guard(()=>onExit())} actions={actions} status={<div className="world-host-status">
        <small role="status">{temporary&&'Session only · '}{status}</small>
        <button id="world-apps" aria-label="World drafts" onClick={()=>guard(()=>onExit(''))}>Drafts<ChevronRight/></button>
      </div>}/>
    {notice&&!dialog&&<div role="alert" className="world-host-alert">{notice}
      {!unavailable&&<button aria-label="Dismiss" onClick={()=>announce('')}><X/></button>}</div>}
    {dialog?.kind==='sample'&&<Dialog label="Choose an example" close={close}>
      <p>Open a new editable copy. Saved work stays in {lifetime}.</p>
      {examples.map(item=><button key={item.id} id={'world-sample-'+item.id} className="world-host-row"
        onClick={()=>replace(exampleWorld(item.id,uid()),undefined,true)}>
        <span><b>{item.label}</b>{sampleChoice(item.id)}</span><ChevronRight/>
      </button>)}
    </Dialog>}
    {dialog?.kind==='discard'&&<Dialog label="Discard unsaved changes?" close={close}>
      <p>Changes to {world.name||'this world'} will be lost. Saved revisions stay in {lifetime}.</p>
      <div className="dialog-actions"><button id="world-keep" className="btn" onClick={close}>Keep editing</button>
        <button id="world-discard" className="btn danger" onClick={dialog.proceed}>Discard changes</button></div>
    </Dialog>}
    {dialog?.kind==='open'&&<Dialog label="Open a revision" close={close}>
      <p>Local to this browser. Editing a revision keeps the original.</p>
      <LibraryIssues library={library}/>
      {!library.revisions.length&&<p>No saved worlds yet.</p>}
      {library.revisions.map(r=>{
        const parent=library.revisions.find(p=>p.id===r.parent)
        const moved=parent&&layoutOnly(parent.world,r.world)
        return <button key={r.id} className="world-host-row" onClick={()=>replace(r.world,r)}>
          <span><b>{title(r)}{moved?' · Layout only':''}</b>
            <small>{date(r)} · {countLabel(r.world.nodes.length,'item')} · {countLabel(r.world.outputs.length,'result')}</small></span><ChevronRight/>
        </button>
      })}
    </Dialog>}
    {dialog?.kind==='compare'&&<Dialog label="Compare revisions" close={close}>
      <Compare choices={choices} base={dirty?saved?.id:saved?.parent} current={world}
        label={(world.name||'Untitled')+(dirty?' · Unsaved':' · R'+saved?.number)}/>
    </Dialog>}
    {dialog?.kind==='compose'&&saved&&<Dialog label="Use in App Builder" close={close}>
      <form onSubmit={e=>{e.preventDefault();create()}}>
        <label>Application draft name<input id="world-app-name" required maxLength={120} value={name} onChange={e=>setName(e.target.value)}/></label>
        <p>Pin results from <b>{title(saved)}</b> with their inputs and operations. Shared inputs run once.</p>
        <fieldset><legend>Results to include</legend>
          {outputs.map(id=>{
            const step=evaluateWorld(world,[id]).steps.find(x=>x.id===id)
            return <label key={id} className="world-host-row">
              <input type="checkbox" checked={selected.includes(id)} onChange={e=>select(e.target.checked?[...selected,id]:selected.filter(k=>k!==id))}/>
              <span><b>{step?.name||id}</b><small>{result(step)}</small></span>
            </label>
          })}
        </fieldset>
        {selected.length>0&&!evaluateWorld(world,selected).ok&&<p>Some inputs are unresolved. The draft will keep those issues.</p>}
        <p>Local simulation only. No publication or build request.</p>
        {notice&&<p role="alert">{notice}</p>}
        <div className="dialog-actions"><button className="btn" type="button" onClick={close}>Cancel</button>
          <button id="world-create" className="btn primary" disabled={unavailable||!selected.length||!name.trim()}>Create draft<ArrowRight/></button>
        </div>
      </form>
    </Dialog>}
  </>
}

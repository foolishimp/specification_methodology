import {useLayoutEffect,useReducer,useRef} from 'react'
import {ArrowRight,BookmarkPlus,Check,Download,Users} from 'lucide-react'
import {findItem} from './model.ts'
import {preview,unavailableView,type NamedView} from './views.ts'
import {importing,type Panel} from './host.ts'

type Draft={name:string,previous?:NamedView,remove?:boolean}
type Change={type:'edit',draft:Draft}|{type:'name',name:string}|{type:'cancel'}
function edit(draft:Draft|null,m:Change):Draft|null{
  if(m.type==='edit')return m.draft
  if(m.type==='name'&&draft)return {...draft,name:m.name}
  return null
}

export function SharedViews({s,send}:Panel){
  const [draft,change]=useReducer(edit,null)
  const share=useRef<HTMLButtonElement>(null)
  const editor=useRef<HTMLDivElement>(null)
  const returnTo=useRef<HTMLElement|null>(null)
  const {project,views,incoming,shelf:{catalog}}=s
  const busy=!!s.uncertain||importing(s)||!!s.pending
  const point=preview(project,'Preview')
  const issue=point?unavailableView(project,catalog,point):'Select an item on the canvas to share a view.'
  function start(button:HTMLElement,previous?:NamedView,remove=false){
    returnTo.current=button
    change({type:'edit',draft:{name:previous?.name??'',previous,remove}})
  }
  useLayoutEffect(()=>{
    if(draft){
      const el=editor.current
      const target=el?.querySelector('input')??el?.querySelector('button')
      target?.focus()
    }else if(returnTo.current){
      const button=returnTo.current
      if(button.isConnected)button.focus()
      else share.current?.focus()
      returnTo.current=null
    }
  },[!!draft])
  function description(v:NamedView){
    const block=unavailableView(project,catalog,v)
    const r=v.selection
    return <div className="pv-view-target">
      <strong>{block?'Unavailable item':findItem(catalog,r)?.title}</strong>
      <span>{r.model} · Rev {r.revision} · {r.item}</span>
      <span>{v.layer==='map'?'Map':'List'} · {Math.round(100*v.zoom)}% · Pan {v.x}, {v.y}</span>
      {block&&<span>{block}</span>}
    </div>
  }
  function list(entries:NamedView[],fromFile=false){
    if(!entries.length)return null
    return <section className="pv-views">
      <h3>{fromFile?'Views from the file':'Views in this copy'}</h3>
      {entries.map(v=><div key={v.name} className="pv-view-row">
        <div><b>{v.name}</b>{description(v)}</div>
        <div className="actions">
          <button className="btn" aria-label={'Visit '+v.name+(fromFile&&views.some(x=>x.name===v.name)?' from file':'')} disabled={busy||!!unavailableView(project,catalog,v)}
            onClick={()=>send({type:'visitView',view:v,incoming:fromFile})}>Visit<ArrowRight/></button>
          {!fromFile&&<>
            <button className="text" aria-label={'Update '+v.name} disabled={busy||!!issue}
              onClick={e=>start(e.currentTarget,v)}>Update</button>
            <button className="text" aria-label={'Retire '+v.name} disabled={busy}
              onClick={e=>start(e.currentTarget,v,true)}>Retire</button>
          </>}
        </div>
      </div>)}
    </section>
  }
  if(draft){
    const {name,previous,remove}=draft
    const next=preview(project,name)
    const duplicate=!previous&&views.some(v=>v.name===name.trim())
    const cancel=()=>change({type:'cancel'})
    function confirm(){
      if(remove&&previous)send({type:'retire',view:previous})
      else if(next&&!duplicate)send({type:'publish',view:next,previous})
      cancel()
    }
    return <div ref={editor} className="pv-view-editor">
      <h3>{remove?'Retire this view?':previous?'Update this view?':'Preview shared view'}</h3>
      {previous?<strong>{name}</strong>:<label>View name
        <input autoComplete="off" maxLength={64} placeholder="Name this view" value={name}
          onChange={e=>change({type:'name',name:e.target.value})}/></label>}
      {duplicate&&<p role="alert">This name is already in use. Choose another name or update that view.</p>}
      {remove&&previous?<>{description(previous)}<p>This removes the view from this copy. Files already sent stay unchanged.</p></>:
        <>{previous&&<><small>Previous view</small>{description(previous)}<small>Replace with</small></>}
          {point&&description(point)}
          <p>Anyone who receives the project file and has the matching models can visit this view.
            Your search, trail, bookmarks and focus stay private. Nothing is sent to the assistant.</p></>}
      <div className="actions">
        <button className="btn" onClick={cancel}>Cancel</button>
        <button className="btn primary" disabled={busy||(!remove&&(!next||!!issue||duplicate))}
          onClick={confirm}><Check/>{remove?'Confirm retirement':previous?'Confirm update':'Add to project'}</button>
      </div>
    </div>
  }
  return <>
    <p>Export the project name, ID, model references and any named views. Your private place stays here.
      Take the models too if the reader needs them.</p>
    <div className="actions">
      <button className="btn primary" onClick={()=>send({type:'export',models:false})}><Download/>Export project</button>
      <button className="btn" disabled={!project.members.length} onClick={()=>send({type:'export',models:true})}><Download/>Export models</button>
    </div>
    <div className="pv-view-header"><Users/><b>Shared views</b>
      <button className="btn" ref={share} disabled={busy||!!issue} onClick={e=>start(e.currentTarget)}><BookmarkPlus/>Share view</button>
    </div>
    <small>{issue??'Choose one place for project readers. Export the project to pass on the views you choose.'}</small>
    {incoming&&list(incoming,true)}
    {list(views)}
  </>
}

import {useLayoutEffect,useMemo,useRef,useState} from 'react'
import {Bookmark,BookMarked,Mountain,Trash2,X} from 'lucide-react'
import type {Visit} from '../trace/trace.ts'
import type {Verified} from './launcher.ts'
import {owner,useLocalRecord} from './privateStorage.ts'
import {NameAction} from './NameAction.tsx'
import {addBookmark,appearanceKey,bookKey,openBookmark,plainBackground,readBookmarks,removeBookmark} from './bookmarks.ts'

type Local=ReturnType<typeof useLocalRecord>
type List={project:Verified,books:Local,names:string[],problem?:string,damaged?:boolean}

function Check({record}:{record:Local}){
  return <>
    <span role="status">{record.notice}</span>
    {record.raw===undefined&&!record.busy&&<button onClick={()=>record.request({type:'check'})}>Check storage</button>}
  </>
}

function Add({list:{project,books,problem},visit}:{list:List,visit:Visit}){
  const [name,edit]=useState('')
  const [warning,warn]=useState('')
  const [sent,attempt]=useState(false)
  const result=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    if(!books.busy&&(sent||warning))result.current?.scrollIntoView({block:'nearest'})
  },[books.busy,sent,warning])
  function add(){
    if(books.raw===undefined)return
    warn('');attempt(true)
    try{
      const cmd=addBookmark(project,books.raw,name,visit)
      books.request(cmd,'Bookmark saved in '+owner+'.',()=>edit(''))
    }catch(e){
      attempt(false)
      warn(e instanceof Error&&/name|single line/.test(e.message)?e.message:'This visit cannot be saved as a bookmark.')
    }
  }
  return <section className="sc-personal sc-add" aria-label="New private bookmark">
    <h3><Bookmark/>Private bookmark</h3>
    <p>Keep another route in {owner}. Close Trace and choose Bookmarks to reopen it. Resume stays as it is.</p>
    {problem?<p>{problem} Close Trace to manage bookmarks.</p>:books.raw!==undefined&&
      <NameAction label="Bookmark name" name={name} action="Add bookmark" busy={books.busy} run={add}
        edit={value=>{edit(value);warn('');attempt(false)}}/>}
    {(warning||sent||books.raw===undefined)&&<div ref={result} className="sc-result">
      {warning?<span role="alert">{warning}</span>:<Check record={books}/>}
    </div>}
  </section>
}

function Appearance({record:r}:{record:Local}){
  const plain=r.raw===plainBackground
  return <section aria-label="Trace appearance">
    <h3><Mountain/>Trace background</h3>
    <p>Applies to every application project in {owner}.</p>
    {r.raw!==undefined&&(r.raw===null?
      <button disabled={r.busy} onClick={()=>r.request({type:'remember',expected:null,value:plainBackground},
        'Plain background saved.')}>Use plain background</button>:<>
      <p>{plain?'Plain background selected.':'Unrecognised preference. Showing terrain.'}</p>
      <button disabled={r.busy} onClick={()=>r.request({type:'forget',expected:r.raw!},
        'Appearance reset to terrain.')}>Reset appearance</button>
    </>)}
    <Check record={r}/>
  </section>
}

function Library({list,appearance,button,close,open}:{list:List,appearance:Local,
  button:React.RefObject<HTMLButtonElement>,close:()=>void,open:(visit:Visit)=>void}){
  const {project,books,names,problem,damaged}=list
  const dialog=useRef<HTMLDialogElement>(null)
  const [target,confirm]=useState<string|null>()
  const [error,warn]=useState('')
  useLayoutEffect(()=>{
    const el=dialog.current!
    el.showModal()
    return ()=>{el.close();button.current?.focus({preventScroll:true})}
  },[button])
  function resume(name:string){
    if(!books.raw)return
    warn('')
    books.request({type:'resume',expected:books.raw},undefined,raw=>{
      if(!dialog.current?.open||!raw)return
      try{
        const visit=openBookmark(project,raw,name)
        close()
        open(visit)
      }catch{warn('This visit cannot be verified. Keep it for recovery or remove it.')}
    })
  }
  function remove(){
    if(books.raw==null||target===undefined)return
    const cmd=target===null?{type:'forget' as const,expected:books.raw}:removeBookmark(project,books.raw,target)
    books.request(cmd,target===null?'Damaged list removed.':'Bookmark removed.')
    confirm(undefined)
    warn('')
  }
  return <dialog className="sc-library" aria-label="My bookmarks" ref={dialog}
    onCancel={e=>{e.preventDefault();close()}}>
    <header><h2><BookMarked/>My bookmarks</h2><button aria-label="Close bookmarks" onClick={close}><X/></button></header>
    <section aria-label="Private routes">
      <h3>{project.workspace.name}</h3>
      <p>Private to {owner}. Identical project files use the same list. No bookmark goes to the project or assistant.</p>
      {problem&&<p role="alert">{problem}</p>}
      {error&&<p role="alert">{error}</p>}
      <Check record={books}/>
      {target!==undefined?<div className="sc-remove">
        <p>{target===null?'Remove the entire damaged bookmark list for this project?':
          <>Remove the bookmark <strong>{target}</strong>?</>} Resume, appearance and the project file stay intact.</p>
        <button onClick={()=>confirm(undefined)}>Cancel</button>
        <button disabled={books.busy} onClick={remove}>Confirm removal</button>
      </div>:<>
        {!names.length&&!problem&&books.raw!==undefined&&<p>Open Trace and choose Save place to add a bookmark.</p>}
        {names.map(name=><div className="sc-mark" key={name}>
          <button disabled={books.busy} aria-label={'Open '+name} onClick={()=>resume(name)}><Bookmark/>{name}</button>
          <button disabled={books.busy} aria-label={'Remove '+name} onClick={()=>confirm(name)}><Trash2/>Remove</button>
        </div>)}
        {damaged&&<button disabled={books.busy} onClick={()=>confirm(null)}>Remove damaged list</button>}
      </>}
    </section>
    <Appearance record={appearance}/>
  </dialog>
}

export function usePrivateLibrary(project:Verified,open:(visit:Visit)=>void){
  const button=useRef<HTMLButtonElement>(null)
  const [visible,show]=useState(false)
  const appearance=useLocalRecord(appearanceKey)
  const books=useLocalRecord(bookKey(project))
  const entries=useMemo(()=>{
    try{return {names:books.raw===undefined?[]:readBookmarks(project,books.raw)}}
    catch(e){
      const mismatch=e instanceof Error&&e.message==='different file'
      return {names:[],damaged:!mismatch,problem:mismatch?
        'These bookmarks belong to different file contents. Reopen the original file.':
        'The bookmark list is damaged. Save place and Resume remain separate.'}
    }
  },[books.raw,project])
  const list={books,project,...entries}
  const menu=<><button className="sc-end" ref={button} aria-haspopup="dialog"
    onClick={()=>show(true)}><BookMarked/>Bookmarks</button>
    {visible&&<Library list={list} appearance={appearance} button={button} open={open} close={()=>show(false)}/>}
  </>
  return {menu,button,add:(visit:Visit)=><Add list={list} visit={visit}/>,plain:appearance.raw===plainBackground}
}

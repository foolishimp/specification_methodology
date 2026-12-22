// One bounded journal per mounted Review. No browser event listeners or storage.
import {useLayoutEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {Check,Copy,FileClock,ListTree,LockKeyhole,TextSelect,Trash2,X} from 'lucide-react'
import type {Ref} from '../../projects/model.ts'
import type {Review} from '../review.ts'
import type {Trace} from './trace.ts'
import {clearJournal,formatJournal,logReview,logTrace,startJournal,
  type ReviewAction,type TraceAction} from './journal.ts'

export function useNavigationLog(review:Review,scope:number,section:Parameters<typeof startJournal>[3],embedded:boolean){
  // Mutating the local log must never re-render the proposal or notify its host.
  const [initial]=useState(()=>startJournal(review,scope,performance.now(),section))
  const journal=useRef(initial)
  return {
    review(action:ReviewAction,step=scope){
      journal.current=logReview(journal.current,review,step,action,performance.now())
    },
    trace(t:Trace,action:TraceAction,refused=false,target?:Ref){
      journal.current=logTrace(journal.current,t,action,performance.now(),refused,target)
    },
    latest(){return journal.current.entries.at(-1)?.summary},
    preview(){
      return formatJournal(journal.current,{surface:embedded?'embedded':'standalone',
        build:document.querySelector('meta[name="multiverse-build"]')?.getAttribute('content'),
        width:window.innerWidth,height:window.innerHeight})
    },
    clear(){journal.current=clearJournal(journal.current,performance.now())}
  }
}
export type NavigationLog=ReturnType<typeof useNavigationLog>

export function LogButton({log,disabled}:{log:NavigationLog,disabled?:boolean}){
  const launcher=useRef<HTMLButtonElement>(null)
  const [open,setOpen]=useState(false)
  return <>
    <button ref={launcher} className="mv-log-open" aria-label="Navigation log" aria-haspopup="dialog"
      title="View and copy your navigation log" disabled={disabled} onClick={()=>setOpen(true)}>
      <FileClock/>Log
    </button>
    {open&&createPortal(<LogDialog log={log} button={launcher.current!} close={()=>setOpen(false)}/>,document.body)}
  </>
}

function LogDialog({log,button,close}:{log:NavigationLog,button:HTMLButtonElement,close:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null),text=useRef<HTMLTextAreaElement>(null)
  const [preview,show]=useState(log.preview)
  const [status,announce]=useState('')
  const attempt=useRef(0)
  useLayoutEffect(()=>{
    const el=dialog.current!
    el.showModal()
    return ()=>{
      attempt.current++
      el.close()
      button.focus({preventScroll:true})
    }
  },[button])
  function select(){
    const el=text.current!
    try{
      el.focus({preventScroll:true})
      el.select()
      el.setSelectionRange(0,el.value.length)
    }catch{return false}
    return el.selectionStart===0&&el.selectionEnd===el.value.length
  }
  async function copy(){
    const id=++attempt.current
    announce('Copying…')
    try{
      await navigator.clipboard.writeText(preview)
      if(id===attempt.current)announce('Navigation log copied.')
    }catch{
      if(id!==attempt.current)return
      const selected=select()
      announce(selected?'Copy blocked. The text is selected. Use your device’s Copy command.':
        'Copy blocked. Select the log text and use your device’s Copy command.')
    }
  }
  function clear(){
    attempt.current++
    log.clear()
    show(log.preview())
    announce('Earlier visits cleared.')
  }
  return <dialog ref={dialog} aria-label="Navigation log" className="mv-log"
    onKeyDown={e=>e.stopPropagation()} onCancel={e=>{e.preventDefault();e.stopPropagation();close()}}>
    <header>
      <div><ListTree/></div>
      <h2>Navigation log</h2>
      <button aria-label="Close log" title="Close log (Esc)" onClick={close}><X/></button>
    </header>
    <div>
      <p><LockKeyhole/>Check names and IDs before sharing. The log clears when you switch reviews or reload.</p>
      {log.latest()&&<div className="mv-log-latest"><strong>Latest</strong><span title={log.latest()}>{log.latest()}</span></div>}
    </div>
    <textarea ref={text} aria-label="Log text" spellCheck={false} readOnly value={preview}/>
    <div className="mv-log-controls">
      <button onClick={copy}>{status==='Navigation log copied.'?<Check/>:<Copy/>}Copy log</button>
      <button onClick={()=>{attempt.current++;announce(select()?'Log text selected.':'Select the text by hand.')}}>
        <TextSelect/>Select text
      </button>
      <button onClick={clear}><Trash2/>Clear log</button>
    </div>
    <div role="status">{status||'Paste the log into the conversation and add what you expected to happen.'}</div>
  </dialog>
}

import {useLayoutEffect,useReducer,useRef,useSyncExternalStore} from 'react'
import {Check,Copy,MessageSquareText,TextSelect,X} from 'lucide-react'
import type {Host} from '../host.ts'
import {context,empty,preview,update,type Draft,type ReplayNote} from './note.ts'

// Both launchers share one draft in this tab. Only the open dialog edits it.
let retained:Draft|null=null
const subscribers=new Set<()=>void>()
function subscribe(notify:()=>void){
  subscribers.add(notify)
  return ()=>{subscribers.delete(notify)}
}
const read=()=>retained

function useNote(){
  const [state,send]=useReducer(update,empty)
  const saved=useSyncExternalStore(subscribe,read)
  const button=useRef<HTMLButtonElement>(null)
  const dialog=useRef<HTMLDialogElement>(null)
  const note=useRef<HTMLTextAreaElement>(null)
  const text=useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(()=>{
    if(!state.here)return
    retained=state.draft?.note?state.draft:null
    subscribers.forEach(notify=>notify())
  },[state.here,state.draft])
  useLayoutEffect(()=>{
    const cmd=state.cmd
    if(!cmd)return
    switch(cmd.kind){
      case 'open':dialog.current?.showModal();note.current?.focus();break
      case 'focus':note.current?.focus();break
      case 'restore':button.current?.focus({preventScroll:true});break
      case 'select':text.current?.focus();text.current?.select();break
      case 'copy':{
        const receipt=(ok:boolean)=>send({type:'receipt',id:cmd.id,ok})
        try{navigator.clipboard.writeText(cmd.text).then(()=>receipt(true),()=>receipt(false))}
        catch{receipt(false)}
      }
    }
  },[state.cmd])
  function open(s:Host,replay?:ReplayNote){
    const build=document.querySelector('meta[name="multiverse-build"]')?.getAttribute('content')??null
    send({type:'open',here:context(s,build,replay),resume:saved})
  }
  return {state,send,button,dialog,note,text,open,saved}
}

const status={
  idle:'',pending:'Copying…',copied:'Copied. Paste into your chat when ready.',
  manual:'Copy manually from the selected preview.',selected:'Text selected. Use your device’s Copy command.'
}

export function Feedback({s,replay,pause}:{s:Host,replay?:ReplayNote,pause?:()=>void}){
  const {state:{draft,here,outcome},send,button,dialog,note,text,open,saved}=useNote()
  const close=()=>send({type:'close'})
  return <>
    <button ref={button} className="pv-feedback" aria-label="Feedback" aria-haspopup="dialog"
      title={saved?'Feedback · Resume draft':'Feedback'} onClick={()=>{pause?.();open(s,replay)}}>
      <MessageSquareText aria-hidden="true"/><span>Feedback</span>
      {saved&&<i aria-hidden="true"/>}
    </button>
    {here&&draft&&<dialog ref={dialog} className="pv-feedback-dialog" aria-labelledby="pv-feedback-title"
      onCancel={e=>{e.preventDefault();e.stopPropagation();close()}}
      onKeyDown={e=>{
        if((e.ctrlKey||e.metaKey)&&['s','k'].includes(e.key.toLowerCase()))e.preventDefault()
        e.stopPropagation()
      }}>
      <div className="dialog-head">
        <h2 id="pv-feedback-title"><MessageSquareText aria-hidden="true"/>Feedback</h2>
        <button className="icon" aria-label="Close" onClick={close}><X aria-hidden="true"/></button>
      </div>
      <div className="pv-note">
        <p id="pv-feedback-privacy">Your draft stays in this tab until cleared or reloaded. Nothing is sent automatically.</p>
        {here!==draft.context&&<p className="pv-note-pinned" role="status">This note refers to an earlier view. Clear the draft to start here.</p>}
        <label htmlFor="pv-note-edit">Your note</label>
        <textarea id="pv-note-edit" ref={note} value={draft.note} rows={4} aria-describedby="pv-feedback-privacy"
          placeholder="What worked, what was confusing or what would you change?"
          onChange={e=>send({type:'edit',note:e.target.value})}/>
        <div className="pv-note-row">
          <label htmlFor="pv-note-preview">Feedback preview</label>
          <button className="pv-note-action" onClick={()=>send({type:'select'})}>
            <TextSelect aria-hidden="true"/>Select text
          </button>
        </div>
        <textarea id="pv-note-preview" readOnly spellCheck={false} ref={text} rows={7} value={preview(draft)}/>
        <p role="status" className="pv-note-status">{status[outcome]||'Review the text before copying it to your clipboard.'}</p>
        <div className="pv-note-row">
          <button className="pv-note-action" disabled={!draft.note&&here===draft.context}
            onClick={()=>send({type:'clear'})}>Clear draft</button>
          <button className="btn primary" disabled={!draft.note.trim()||outcome==='pending'}
            onClick={()=>send({type:'copy'})}>
            {outcome==='copied'?<Check aria-hidden="true"/>:<Copy aria-hidden="true"/>}Copy feedback
          </button>
        </div>
      </div>
    </dialog>}
  </>
}

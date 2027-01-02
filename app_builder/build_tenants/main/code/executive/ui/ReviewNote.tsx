import {useId,useLayoutEffect,useReducer,useRef} from 'react'
import {Copy,MessageSquareText,X} from 'lucide-react'
import {handback,type Correction,type Embedding} from './handback.ts'
import type {Review} from '../review.ts'

type Share={kind:'share',text:string,context:Correction}
type Command=Share|{kind:'open'|'restore'|'select'}|{kind:'copy',text:string}
type State={scope?:number,drafts:Map<number,string>,cmd?:Command,status?:string}
type Message={type:'open',scope:number}|{type:'close'}|{type:'write',text:string}
  |{type:'share',text:string,context:Correction}|{type:'copy',text:string}|{type:'receipt',cmd:Command,ok:boolean}
function update(s:State,m:Message):State{
  switch(m.type){
    case 'open':return {drafts:s.drafts,scope:m.scope,cmd:{kind:'open'}}
    case 'close':return {drafts:s.drafts,cmd:{kind:'restore'}}
    case 'write':return {...s,drafts:new Map(s.drafts).set(s.scope!,m.text),cmd:undefined,status:''}
    case 'copy':return {...s,cmd:{kind:'copy',text:m.text},status:'Copying…'}
    case 'share':return {...s,cmd:{kind:'share',context:m.context,text:m.text},status:'Sharing…'}
    case 'receipt':return s.cmd!==m.cmd?s:m.cmd.kind==='share'?{...s,cmd:undefined,
      status:m.ok?'Shared with host. The note is available for a future turn.':
        'Sharing could not be confirmed. Check the host before copying the note.'}:{...s,cmd:m.ok?undefined:{kind:'select'},
      status:m.ok?'Copied. Paste the note into your conversation.':'Copy manually from the selected note.'}
  }
}

export function ReviewNote({review,step,embedding}:{review:Review,step:number,embedding?:Embedding}){
  const [s,send]=useReducer(update,{drafts:new Map<number,string>()})
  const dialog=useRef<HTMLDialogElement>(null),button=useRef<HTMLButtonElement>(null)
  const input=useRef<HTMLTextAreaElement>(null),preview=useRef<HTMLTextAreaElement>(null)
  const title=useId()
  const {cmd,scope,drafts}=s
  useLayoutEffect(()=>{
    if(!cmd)return
    switch(cmd.kind){
      case 'open':dialog.current?.showModal();input.current?.focus();break
      case 'restore':button.current?.focus();break
      case 'select':preview.current?.focus();preview.current?.select();break
      case 'share':{
        const receipt=(ok:boolean)=>send({type:'receipt',cmd,ok})
        try{embedding!.share!(cmd.context,cmd.text).then(()=>receipt(true),()=>receipt(false))}
        catch{receipt(false)}
        break
      }
      case 'copy':{
        const receipt=(ok:boolean)=>send({type:'receipt',cmd,ok})
        try{navigator.clipboard.writeText(cmd.text).then(()=>receipt(true),()=>receipt(false))}
        catch{receipt(false)}
      }
    }
  },[cmd])

  const {brief:b}=review
  const selection=scope??step
  const text=drafts.get(selection)??''
  const {context,scope:label,note}=handback(review,selection,text)
  const pending=cmd?.kind==='copy'||cmd?.kind==='share'
  return <>
    <button className="btn primary" ref={button} aria-haspopup="dialog" onClick={()=>send({type:'open',scope:step})}>
      <MessageSquareText/>Give feedback
    </button>
    {scope!==undefined&&<dialog className="mv-note" aria-labelledby={title} ref={dialog}
      onCancel={e=>{e.preventDefault();send({type:'close'})}}>
      <div className="dialog-head"><h2 id={title}>Give feedback</h2>
        <button className="icon" aria-label="Close" onClick={()=>send({type:'close'})}><X/></button>
      </div>
      <div className="mv-note-body">
        <strong>Revision {b.revision} · {label}</strong>
        <p>{embedding?.share?'Share this note as context for a future turn. It does not send a chat message or submit work.':
          embedding?'This host does not accept shared context. Copy the note into your conversation.':
          'Copy this note into your conversation with the Executive. Only you can send it.'} Drafts clear when you leave this review.</p>
        <label>Your feedback
          <textarea rows={4} ref={input} value={text} placeholder="What would you like to change?"
            onChange={e=>send({type:'write',text:e.currentTarget.value})}/>
        </label>
        <label>Note for the conversation<textarea rows={5} ref={preview} value={note} readOnly/></label>
        {embedding?.share&&<button className="btn primary" disabled={!text.trim()||pending}
          onClick={()=>send({type:'share',text:note,context})}><MessageSquareText/>Share with host</button>}
        <button className={embedding?.share?'btn':'btn primary'} disabled={!text.trim()||pending}
          onClick={()=>send({type:'copy',text:note})}><Copy/>Copy note</button>
        <p role="status">{s.status}</p>
      </div>
    </dialog>}
  </>
}

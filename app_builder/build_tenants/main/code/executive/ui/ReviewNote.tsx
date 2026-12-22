import {useId,useLayoutEffect,useReducer,useRef} from 'react'
import {Copy,MessageSquareText,X} from 'lucide-react'
import type {Review} from '../review.ts'

type Command={kind:'open'|'restore'|'select'}|{kind:'copy',text:string}
type State={scope?:number,drafts:Map<number,string>,cmd?:Command,status?:string}
type Message={type:'open',scope:number}|{type:'close'}|{type:'write',text:string}
  |{type:'copy',text:string}|{type:'receipt',cmd:Command,ok:boolean}
function update(s:State,m:Message):State{
  switch(m.type){
    case 'open':return {drafts:s.drafts,scope:m.scope,cmd:{kind:'open'}}
    case 'close':return {drafts:s.drafts,cmd:{kind:'restore'}}
    case 'write':return {...s,drafts:new Map(s.drafts).set(s.scope!,m.text),cmd:undefined,status:''}
    case 'copy':return {...s,cmd:{kind:'copy',text:m.text},status:'Copying…'}
    case 'receipt':return s.cmd!==m.cmd?s:{...s,cmd:m.ok?undefined:{kind:'select'},
      status:m.ok?'Copied. Paste the note into your conversation.':'Copy manually from the selected note.'}
  }
}

export function ReviewNote({review,step}:{review:Review,step:number}){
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
      case 'copy':{
        const receipt=(ok:boolean)=>send({type:'receipt',cmd,ok})
        try{navigator.clipboard.writeText(cmd.text).then(()=>receipt(true),()=>receipt(false))}
        catch{receipt(false)}
      }
    }
  },[cmd])

  const {brief:b}=review
  const selection=scope??step,current=b.steps[selection]
  const text=drafts.get(selection)??''
  const context=current?'Step '+(selection+1)+' · '+current.title+' ('+current.id+')':'Whole proposal'
  const note=['Feedback on '+b.title+' · Revision '+b.revision+' ('+b.id+')',context,'Review '+review.id,'',text].join('\n')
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
        <strong>Revision {b.revision} · {context}</strong>
        <p>Copy this note into your conversation with the Executive. Only you can send it. Drafts clear when you leave this review.</p>
        <label>Your feedback
          <textarea rows={4} ref={input} value={text} placeholder="What would you like to change?"
            onChange={e=>send({type:'write',text:e.currentTarget.value})}/>
        </label>
        <label>Note for the conversation<textarea rows={5} ref={preview} value={note} readOnly/></label>
        <button className="btn primary" disabled={!text.trim()||cmd?.kind==='copy'}
          onClick={()=>send({type:'copy',text:note})}><Copy/>Copy note</button>
        <p role="status">{s.status}</p>
      </div>
    </dialog>}
  </>
}

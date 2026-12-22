// T-014 · Keep one immutable review tree per open file or example.
// A single pending correction stays with its target even while browsing.
import {clearFeedback,currentPacket,draftFeedback,selectReview,startHistory,verifyHistory,type History} from '../history.ts'
import {verifyPacket,type Packet} from '../review.ts'
import type {Correction} from '../ui/handback.ts'

type Book={history:History,packet?:never}|{history?:never,packet:Packet}
type Command={kind:'read',file:File}|{kind:'download'|'correct',history:History}
type View='resume'|'compare'
export type State={books:Book[],index:number,view:View,panel:boolean,command?:Command,
  error?:string,status?:string}
type Response={type:'loaded',book:Book}|{type:'revised'|'downloaded',history:History}|{type:'failed',reason:string}
export type Message={type:'book',index:number}|{type:'visit',id:string,step?:string|null}
  |{type:'panel',open:boolean}|{type:'read',file:File}|{type:'received',note:Correction}
  |{type:'discard'|'create'|'download'}|{type:'draft',field:'revision'|'action',text:string}
  |{type:'notice',reason:string}|{type:'receipt',command:Command,result:Response}
export type Send=(m:Message)=>void

export function packet(book:Book):Packet{
  return book.packet??currentPacket(book.history)
}
export async function openBook(value:unknown):Promise<Book>{
  if(value&&typeof value==='object'&&'format' in value)return {history:await verifyHistory(value)}
  const packet=await verifyPacket(value)
  // A single predecessor allows comparison, even if the older tree is missing.
  return packet.previous?.previous?{packet}:{history:await startHistory(packet)}
}
function suggest(h:History){
  const names=new Set(h.reviews.map(r=>r.brief.revision))
  let n=h.reviews.length+1
  while(names.has(String(n)))n++
  return String(n)
}
export function accepts(s:State,note:Correction){
  const h=s.books[s.index].history,p=h?.pending
  return h&&!s.command&&note.review===h.current&&
    (!p||p.expected===h.current&&p.step===note.step&&(!p.feedback||p.feedback===note.feedback))
}

export function update(s:State,m:Message):State{
  if(m.type==='panel')return {...s,panel:m.open}
  if(m.type==='notice')return {...s,error:m.reason,status:undefined}
  const replace=(history:History)=>({...s,books:s.books.map((b,i)=>i===s.index?{history}:b),command:undefined,
    error:undefined,status:undefined})
  if(m.type==='receipt'){
    if(m.command!==s.command)return s
    const r=m.result
    switch(r.type){
      case 'failed':return {...s,command:undefined,error:r.reason}
      case 'loaded':return {books:[...s.books,r.book],index:s.books.length,view:'resume',panel:false,
        status:r.book.history?'Opened in this tab.':'Read only. Open the complete history to continue this review.'}
      case 'revised':return {...replace(r.history),panel:false,view:'compare',
        status:'Created a local revision. Download history to keep it.'}
      case 'downloaded':return {...replace(r.history),status:'Download requested. Keep history.json or attach it in your conversation.'}
    }
  }
  if(s.command)return s
  if(m.type==='book')return {books:s.books,index:m.index,panel:false,view:'resume'}
  if(m.type==='read')return {...s,command:{kind:'read',file:m.file},error:undefined,status:'Checking file…'}
  const h=s.books[s.index].history
  if(!h)return s
  const draft=h.pending
  switch(m.type){
    case 'visit':return {...replace(selectReview(h,m.id,m.step??null)),panel:false,view:'resume'}
    case 'received':
      if(!accepts(s,m.note))return s
      return replace(draftFeedback(h,m.note.step,m.note.feedback,draft?.action,draft?.revision??suggest(h)))
    case 'draft':
      if(!draft||h.current!==draft.expected)return s
      return replace(draftFeedback(h,draft.step,draft.feedback,m.field==='action'?m.text:draft.action,
        m.field==='revision'?m.text:draft.revision))
    case 'discard':return replace(clearFeedback(h))
    case 'create':return draft&&h.current===draft.expected?
      {...s,command:{kind:'correct',history:h},status:'Checking revision…',error:undefined}:s
    case 'download':return {...s,command:{kind:'download',history:h},status:'Preparing history…',error:undefined}
  }
}

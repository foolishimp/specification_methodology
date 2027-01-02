// A tab can hold independent open files and projects. Only the active
// application's packet and explicitly requested cursor cross the app boundary.
import {clearFeedback,currentPacket,draftFeedback,selectReview,startHistory,verifyHistory,type History} from '../history.ts'
import {activeHistory,createWorkspace,focusApplication,renameWorkspace,selectApp,type Workspace} from '../project.ts'
import {verifyPacket,type Packet} from '../review.ts'
import type {Correction} from '../ui/handback.ts'

type Book={history:History,packet?:never}|{history?:never,packet:Packet}
type Command={kind:'read',file:File,project?:Workspace,add?:'application'|'models'}
  |{kind:'add',history:History,project:Workspace}
  |{kind:'correct',history:History,project?:Workspace}
  |{kind:'download',history:History}
  |{kind:'export',project:Workspace,history?:History}
  |{kind:'leave',history:History,app?:string}
type Hub='projects'|'applications'|'models'
export type State={books:Book[],index:number,view:'resume'|'compare',panel:boolean,command?:Command,
  projects:Workspace[],active?:number,hub?:Hub,error?:string,status?:string}
type Response={type:'loaded',book:Book}|{type:'opened',project:Workspace}
  |{type:'added',project:Workspace,tab:Hub}|{type:'exported',project:Workspace}
  |{type:'left'|'downloaded',history:History}|{type:'revised',history:History,project?:Workspace}
  |{type:'failed',reason:string}
export type Message={type:'book',index:number}|{type:'visit',id:string,step?:string|null}
  |{type:'panel',open:boolean}|{type:'read',file:File,add?:'application'|'models'}|{type:'received',note:Correction}
  |{type:'discard'|'create'|'download'|'export'|'projects'|'reviews'}|{type:'draft',field:'revision'|'action',text:string}
  |{type:'new',id:string,name:string}|{type:'rename',name:string}|{type:'example',project:Workspace}
  |{type:'project',index:number}|{type:'tab',tab:Hub}|{type:'add',history:History}
  |{type:'app',id:string,review?:string,step?:string}
  |{type:'notice',reason:string}|{type:'receipt',command:Command,result:Response}
export type Send=(m:Message)=>void

export function workspace(s:State){
  return s.active===undefined?undefined:s.projects[s.active]
}
// A citation may refer to an older title, so compare across every revision.
export function appLabel(w:Workspace,b:{id:string,title:string}){
  const clash=w.applications.some(h=>h.reviews.some(r=>r.brief.id!==b.id&&r.brief.title===b.title))
  return clash?b.title+' · '+b.id:b.title
}
export function currentBook(s:State):Book{
  const w=workspace(s)
  return w?.active?{history:activeHistory(w)!}:s.books[s.index]
}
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
  const h=currentBook(s).history,p=h?.pending
  return h&&!s.command&&!s.hub&&note.review===h.current&&
    (!p||p.expected===h.current&&p.step===note.step&&(!p.feedback||p.feedback===note.feedback))
}

function store(s:State,w:Workspace):State{
  return {...s,projects:s.projects.map((p,i)=>i===s.active?w:p)}
}
function edited(s:State,h:History):State{
  const w=workspace(s)
  return w?store(s,focusApplication(w,h)):{...s,books:s.books.map((b,i)=>i===s.index?{history:h}:b)}
}
function openProject(s:State,w:Workspace):State{
  return {...s,projects:[...s.projects,w],active:s.projects.length,hub:w.applications.length||!w.models.length?'applications':'models',
    panel:false,view:'resume'}
}
function enter(s:State,id:string,review?:string,step?:string):State{
  let w=selectApp(workspace(s)!,id)
  if(review)w=focusApplication(w,selectReview(activeHistory(w)!,review,step))
  return {...store(s,w),hub:undefined,panel:false,view:'resume'}
}
function overview(s:State):State{
  return {...s,hub:workspace(s)?'applications':'projects',panel:false,view:'resume'}
}

export function update(s:State,m:Message):State{
  if(m.type==='panel')return {...s,panel:m.open}
  if(m.type==='notice')return {...s,error:m.reason,status:undefined}
  const w=workspace(s),clean:State={...s,command:undefined,error:undefined,status:undefined}
  if(m.type==='receipt'){
    if(m.command!==s.command)return s
    const r=m.result
    switch(r.type){
      case 'failed':return {...clean,error:r.reason}
      case 'loaded':return {...clean,books:[...s.books,r.book],index:s.books.length,active:undefined,hub:undefined,view:'resume',panel:false,
        status:r.book.history?'Opened in this tab.':'Read only. Open the complete history to continue this review.'}
      case 'opened':return openProject(clean,r.project)
      case 'added':return {...store(clean,r.project),hub:r.tab,status:r.tab==='models'?'Models added.':'Application added.'}
      case 'revised':return {...(r.project?store(clean,r.project):edited(clean,r.history)),panel:false,view:'compare',
        status:w?'Created a local revision. Download project to keep it.':'Created a local revision. Download history to keep it.'}
      case 'downloaded':return {...edited(clean,r.history),status:'Download requested. Keep history.json or attach it in your conversation.'}
      case 'exported':return {...store(clean,r.project),status:'Download requested. Open project.json to resume all applications.'}
      case 'left':{
        const next=edited(clean,r.history)
        return m.command.kind==='leave'&&m.command.app?enter(next,m.command.app):overview(next)
      }
    }
  }
  if(s.command)return s
  const h=currentBook(s).history
  switch(m.type){
    case 'book':return {...clean,index:m.index,panel:false,view:'resume'}
    case 'read':return {...clean,command:{kind:'read',file:m.file,project:w,add:m.add},status:'Checking file…'}
    case 'reviews':return {...clean,active:undefined,hub:undefined}
    case 'projects':return !s.hub&&h?{...clean,command:{kind:'leave',history:h}}:overview(clean)
    case 'project':return {...clean,active:m.index,hub:'applications'}
    case 'example':return openProject(clean,m.project)
    case 'new':return openProject(clean,createWorkspace(m.id,m.name.trim()))
    case 'rename':return store(clean,renameWorkspace(w!,m.name.trim()))
    case 'tab':return {...clean,hub:m.tab}
    case 'app':return s.hub?enter(clean,m.id,m.review,m.step):{...clean,command:{kind:'leave',history:h!,app:m.id}}
    case 'add':return {...clean,command:{kind:'add',project:w!,history:m.history},status:'Checking application…'}
    case 'export':return {...clean,command:{kind:'export',project:w!,history:s.hub?undefined:h},status:'Preparing project…'}
  }
  if(!h||s.hub)return s
  const draft=h.pending
  switch(m.type){
    case 'visit':return {...edited(clean,selectReview(h,m.id,m.step??null)),panel:false,view:'resume'}
    case 'received':
      if(!accepts(s,m.note))return s
      return edited(clean,draftFeedback(h,m.note.step,m.note.feedback,draft?.action,draft?.revision??suggest(h)))
    case 'draft':
      if(!draft||h.current!==draft.expected)return s
      return edited(clean,draftFeedback(h,draft.step,draft.feedback,m.field==='action'?m.text:draft.action,
        m.field==='revision'?m.text:draft.revision))
    case 'discard':return edited(clean,clearFeedback(h))
    case 'create':return draft&&h.current===draft.expected?
      {...clean,command:{kind:'correct',history:h,project:w},status:'Checking revision…'}:s
    case 'download':return {...clean,command:{kind:'download',history:h},status:'Preparing history…'}
  }
}

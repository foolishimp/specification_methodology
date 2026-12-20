import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { Builder } from './builder.tsx'
import { Dialog, Notice } from './dialogs.tsx'
import { Header, Manager, Sidebar } from './library.tsx'
import { initial, update, type Cmd, type Props, type Send } from './state.ts'
import { observe, storageKey } from './storage.ts'

function Workspace({s,send}:Props){
  return <>
    <Header s={s} send={send}/>
    <div className="workspace">
      <aside><Sidebar s={s} send={send}/></aside>
      <main><div className="content">
        {!s.modal&&<Notice s={s} send={send}/>}
        {s.page==='models'?<Manager s={s} send={send}/>:<Builder s={s} send={send}/>}
      </div></main>
    </div>
    <Dialog s={s} send={send}/>
  </>
}

const root=createRoot(document.getElementById('root')!)
let state=initial()
const send:Send=msg=>{
  const [next,commands]=update(state,msg)
  state=next
  flushSync(()=>root.render(<Workspace s={state} send={send}/>))
  const dialog=document.querySelector('dialog')
  if(dialog&&!dialog.open)dialog.showModal()
  for(const cmd of commands)interpret(cmd)
}
function interpret(cmd:Cmd){
  if(cmd.kind==='focus'){
    const el=document.getElementById(cmd.target)
    const fallback=cmd.target==='drafts-button'?'mobile-menu':'heading'
    const target=el?.getClientRects().length?el:document.getElementById(fallback)
    if(cmd.target==='heading')window.scrollTo(0,0)
    target?.focus({preventScroll:true})
    target?.scrollIntoView({block:'nearest',inline:'nearest'})
    if(target instanceof HTMLInputElement)target.select()
    return
  }
  let storage:Storage
  try{storage=window.localStorage}catch{
    send(cmd.kind==='read'?{type:'loaded'}:{type:'result',id:cmd.request.id,outcome:'not_effected',reason:'Storage is not available.'})
    return
  }
  send(observe(cmd,storage))
}
window.addEventListener('storage',e=>{if(!e.key||e.key===storageKey)send({type:'changed'})})
window.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!state.modal){
    e.preventDefault()
    if(window.matchMedia('(max-width: 940px)').matches)send({type:'open',modal:'library',trigger:'mobile-menu'})
    else send({type:'focusSearch'})
  }
})
send({type:'start'})

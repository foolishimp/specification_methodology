import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { Stack } from './stack.tsx'
import { Builder } from './builder.tsx'
import { Dialog, Notice } from './dialogs.tsx'
import { Header, Manager, Sidebar } from './library.tsx'
import { initial, update, type Cmd, type Props, type Send } from './state.ts'
import { observe, read, storageKey } from './storage.ts'
import { same } from './contracts.ts'
import { Receipt } from './handoff.ts'
import type { ReviewCmd } from './review.ts'

function Workspace({s,send}:Props){
  if(s.stack)return <><Stack s={s} send={send}/><Dialog s={s} send={send}/></>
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
const sandbox=location.protocol==='http:'&&location.hostname==='127.0.0.1'&&
  !!document.querySelector('meta[name="stdo-handoff"][content="sandbox"]')
let state=initial(sandbox)
const send:Send=msg=>{
  const [next,commands]=update(state,msg)
  state=next
  flushSync(()=>root.render(<Workspace s={state} send={send}/>))
  const dialog=document.querySelector('dialog')
  if(dialog&&!dialog.open)dialog.showModal()
  for(const cmd of commands)interpret(cmd)
}
async function handoff({id,request}:ReviewCmd){
  const reply=(receipt:Receipt)=>send({type:'ticketReceipt',id,receipt})
  if(!sandbox)return reply({state:'disabled',message:'No local test target is connected.'})
  if(request.action==='submit'){
    let saved
    try{saved=read(localStorage)?.runs.find(r=>r.id===request.run.id)}catch{saved=undefined}
    if(!same(saved,request.run))return reply({state:'blocked',message:'The saved run has changed or is unavailable. Reopen it before reviewing again.'})
  }
  let receipt:Receipt
  try{
    const response=await fetch('/api/handoff',{
      method:'POST',mode:'same-origin',redirect:'error',cache:'no-store',
      headers:{'Content-Type':'application/json'},body:JSON.stringify(request),signal:AbortSignal.timeout(20000)
    })
    receipt=Receipt.parse(await response.json())
    if(!response.ok&&['ready','available','submitted'].includes(receipt.state))throw Error('Invalid status')
  }catch{
    receipt={state:'unknown',message:'No verified reply from Builder. Check the sandbox for an existing ticket before continuing.'}
  }
  reply(receipt)
}
function interpret(cmd:Cmd){
  if(cmd.kind==='handoff'){void handoff(cmd);return}
  if(cmd.kind==='focus'){
    const el=document.getElementById(cmd.target.replace(/^stack-layer-/, 'scene-layer-'))
    const fallback=cmd.target==='drafts-button'?'mobile-menu':'heading'
    const target=el?.getClientRects().length?el:document.getElementById(fallback)
    if(cmd.target==='heading'||cmd.target.startsWith('stack-layer-'))window.scrollTo(0,0)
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
  if(state.stack&&!state.modal){
    if(e.key==='Escape'){
      e.preventDefault()
      send({type:state.stack.flat?'stackBack':'stackExit'})
    }
    return
  }
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!state.modal){
    e.preventDefault()
    if(window.matchMedia('(max-width: 940px)').matches)send({type:'open',modal:'library',trigger:'mobile-menu'})
    else send({type:'focusSearch'})
  }
})
send({type:'start'})
if(location.hash==='#stack')send({type:'stack'})

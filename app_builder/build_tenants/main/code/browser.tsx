import {workspaceStore} from './workspace-store.ts'
import {tradeAvailable} from './projects/starters/files.mjs'
import { useLayoutEffect } from 'react'
import { pageTitle } from './brand.ts'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { Canvas } from './canvas-view.tsx'
import { WorldHost } from './world-host.tsx'
import { WorldApps } from './world-app.tsx'
import { ReviewPage } from './executive/ui/ReviewPage.tsx'
import { Projects } from './projects/Projects.tsx'
import { PairedProjects } from './executive/sidecar/view.tsx'
import { surface } from './executive/sidecar/interchange.ts'
import { Explorer } from './explorer.tsx'
import { Stack } from './stack.tsx'
import { Builder } from './builder.tsx'
import { Dialog, Notice } from './dialogs.tsx'
import { Header, Manager, Sidebar } from './library.tsx'
import { initial, update, type Cmd, type Props, type Send } from './state.ts'
import { observe, read, storageKey } from './storage.ts'
import { same } from './contracts.ts'
import { Receipt } from './handoff.ts'
import type { ReviewCmd } from './review.ts'

let worldRoute:{hash:string,back:string,focus:string,visit:number}|undefined
let visits=0
let worldDirty=false
const changedWorld=(dirty:boolean)=>{worldDirty=dirty}
function Workspace({s,send}:Props){
  const assembly=!worldRoute&&!s.canvas&&!s.explore&&!s.stack&&s.page==='builder'
  const title=pageTitle(worldRoute?.hash==='#review'?'Review':worldRoute?.hash==='#projects'?'Projects · World Builder':
    worldRoute?.hash==='#apps'?'World drafts · App Builder':assembly?'App Builder':'World Builder')
  useLayoutEffect(()=>{document.title=title},[title])
  if(worldRoute?.hash==='#review')return <ReviewPage/>
  if(worldRoute?.hash==='#projects'&&surface)return <PairedProjects onExit={leaveWorld} onDirty={changedWorld}/>
  if(worldRoute?.hash==='#projects')return <Projects onExit={leaveWorld} onDirty={changedWorld}/>
  if(worldRoute?.hash==='#apps')return <WorldApps/>
  if(worldRoute)return <WorldHost key={worldRoute.visit} sourceId={worldRoute.hash.split('/')[1]}
    onExit={leaveWorld} onDirty={changedWorld} onRevision={showRevision}/>
  if(s.canvas)return <Canvas s={s} send={send}/>
  if(s.explore)return <Explorer s={s} send={send}/>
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
  const startWorkspace=state.explore&&!next.explore&&next.storage==='reading'
  state=next
  flushSync(()=>root.render(<Workspace s={state} send={send}/>))
  const dialog=document.querySelector('dialog')
  if(dialog&&!dialog.open)dialog.showModal()
  for(const cmd of commands)interpret(cmd)
  if(startWorkspace)send({type:'start'})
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
    receipt={state:'unknown',message:'No verified reply from STDO Builder. Check the sandbox for an existing ticket before continuing.'}
  }
  reply(receipt)
}
let playback:number|undefined
function interpret(cmd:Cmd){
  if(cmd.kind==='canvasTimer'||cmd.kind==='canvasStop'){
    window.clearTimeout(playback)
    playback=cmd.kind==='canvasTimer'?window.setTimeout(()=>send({type:'canvasTick',token:cmd.token}),cmd.delay):undefined
    return
  }
  if(cmd.kind==='handoff'){void handoff(cmd);return}
  if(cmd.kind==='focus'){
    const el=document.getElementById(cmd.target.replace(/^stack-layer-/, 'scene-layer-'))
    const fallback=cmd.target==='drafts-button'?'mobile-menu':'heading'
    const target=el?.getClientRects().length?el:document.getElementById(fallback)
    if(cmd.target==='heading'||cmd.target==='canvas-heading'||cmd.target.startsWith('stack-layer-'))window.scrollTo(0,0)
    target?.focus({preventScroll:true})
    target?.scrollIntoView({block:'nearest',inline:'nearest'})
    if(target instanceof HTMLInputElement)target.select()
    return
  }
  let storage:ReturnType<typeof workspaceStore>
  try{storage=workspaceStore()}catch{
    send(cmd.kind==='read'?{type:'loaded'}:{type:'result',id:cmd.request.id,outcome:'not_effected',reason:'Storage is not available.'})
    return
  }
  send(observe(cmd,storage))
}
window.addEventListener('storage',e=>{if(!e.key||e.key===storageKey)send({type:'changed'})})
window.addEventListener('beforeunload',e=>{
  if(worldDirty){e.preventDefault();e.returnValue=true}
})
window.addEventListener('keydown',e=>{
  if(worldRoute)return
  if(state.canvas){
    if(e.defaultPrevented)return
    if(e.key==='Escape'){
      e.preventDefault()
      send(state.canvas.compose?{type:'canvasComposer',open:false}:{type:'canvasExit'})
    }else if(!state.canvas.compose&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
      e.preventDefault()
      send({type:'canvasSearch'})
    }
    return
  }
  if(state.explore){
    if(e.key==='Escape'){
      e.preventDefault()
      send({type:'exploreExit'})
    }else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
      e.preventDefault()
      send({type:'exploreSearch'})
    }
    return
  }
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
function replaceRoute(hash:string){
  if(surface!=='app')history.replaceState(null,'',hash)
}
function showRevision(id?:string){
  if(!worldRoute)return
  worldRoute.hash=id?'#world/'+id:'#world'
  replaceRoute(worldRoute.hash)
}
function displayWorld(hash:string,fromApps=false){
  if(state.canvas?.playing)send({type:'canvasPause'})
  const back=fromApps||hash.startsWith('#world/')?'#apps':state.canvas?'#canvas':
    tradeAvailable?'':hash==='#projects'?'#world':'#projects'
  const focus=hash==='#projects'?'projects-open':document.activeElement?.closest('.world-app')?.id||
    (back==='#apps'?'world-apps-heading':state.canvas?'world-canvas':'world-manager')
  worldRoute={hash,back,focus,visit:++visits}
  flushSync(()=>root.render(<Workspace s={state} send={send}/>))
  window.scrollTo(0,0)
}
function leaveWorld(app?:string){
  if(!worldRoute)return
  const hash=app!==undefined?'#apps':worldRoute.back
  const focus=app?'world-app-'+app:worldRoute.focus
  replaceRoute(hash||'#')
  worldDirty=false
  worldRoute=undefined
  if(hash==='#apps'||hash==='#world'||hash==='#projects')displayWorld(hash)
  else{
    if(!state.canvas&&!state.explore&&state.storage==='reading')send({type:'start'})
    else flushSync(()=>root.render(<Workspace s={state} send={send}/>))
  }
  document.getElementById(focus)?.focus()
}

// Keep the active workspace intact. The draft library has no dependency on a demo scenario.
function route(hash=location.hash){
  if(!tradeAvailable&&!/^#(world(\/.*)?|apps|projects|review)$/.test(hash))hash='#projects'
  const leavingWorld=!!worldRoute
  const fromApps=worldRoute?.hash==='#apps'
  if(worldRoute){
    if(hash===worldRoute.hash)return
    if((worldDirty||document.querySelector('dialog[open]'))&&!window.confirm('Leave World Builder and discard unsaved changes?')){
      replaceRoute(worldRoute.hash)
      return
    }
    worldDirty=false
    worldRoute=undefined
  }
  if(hash==='#world'||hash.startsWith('#world/')||hash==='#apps'||hash==='#projects'||hash==='#review'){
    displayWorld(hash,fromApps)
    return
  }
  if(leavingWorld&&!hash&&state.canvas){
    replaceRoute('#canvas')
    flushSync(()=>root.render(<Workspace s={state} send={send}/>))
    return
  }
  if(leavingWorld)flushSync(()=>root.render(<Workspace s={state} send={send}/>))
  if(state.canvas&&hash!=='#canvas')send({type:'canvasExit'})
  if(hash==='#canvas'||hash==='#explore'){
    if(!state.explore)send({type:'explore'})
    if(hash==='#canvas'&&state.explore)send({type:'canvas'})
  }else{
    if(state.explore)send({type:'exploreExit'})
    if(state.storage==='reading')send({type:'start'})
  }
}
if(!location.hash&&document.getElementById('mv-review')?.textContent)replaceRoute('#review')
route(surface&&!location.hash?'#projects':location.hash)
if(tradeAvailable&&location.hash==='#stack')send({type:'stack'})
window.addEventListener('hashchange',()=>route())
if(surface==='app'){
  // A srcdoc fragment otherwise resolves against the host's base URL.
  document.addEventListener('click',e=>{
    const href=e.target instanceof Element&&e.target.closest('a')?.getAttribute('href')
    if(!e.defaultPrevented&&href&&/^#(projects|world|apps|review|canvas|explore|stack|$)/.test(href)){
      e.preventDefault()
      route(href)
    }
  })
}

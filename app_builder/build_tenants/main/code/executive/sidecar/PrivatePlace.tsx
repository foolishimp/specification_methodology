import {useEffect,useReducer,useRef} from 'react'
import {Bookmark,RotateCcw} from 'lucide-react'
import {TraceDialog,type PersonalSave,type TraceAccessory} from '../trace/TraceDialog.tsx'
import {useNavigationLog} from '../trace/NavigationLog.tsx'
import {describe} from '../trace/Records.tsx'
import {incoming,type Visit} from '../trace/trace.ts'
import {access,initial,reduce,type Memory,type Message,type Store} from './memory.ts'
import type {Verified} from './launcher.ts'
import {surface} from './interchange.ts'

const persistent=surface==='browser'&&location.protocol==='http:'&&location.hostname==='127.0.0.1'&&
  !!document.querySelector('meta[name="mv-profile"][content="dedicated"]')
const local=new Map<string,string>()
const temporary:Store={getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)}
const owner=persistent?'this browser profile':'this page until you close or reload it'

function label({trace:t}:Visit){
  const item=describe(t.review,t.project.view.selection)
  const origin=incoming(t)?.origin
  return t.review.brief.title+' · Rev '+t.review.brief.revision+' · '+item.title+
    (origin?' via '+describe(t.review,origin).title:'')
}

function Resumed({visit,...props}:{visit:Visit,accessory:TraceAccessory,personal:PersonalSave,
  button:React.RefObject<HTMLButtonElement>,close:()=>void}){
  const {review,step}=visit.trace
  const index=review.brief.steps.findIndex(s=>s.id===step)
  const log=useNavigationLog(review,index,index<0?'Overview':'Flow and sources',surface==='app')
  return <TraceDialog {...props} review={review} step={step} resume={visit} log={log}/>
}

export function usePrivatePlace(project:Verified,accessory:TraceAccessory,withdraw:()=>void){
  const [s,send]=useReducer((state:Memory,m:Message)=>reduce(project,state,m),initial)
  const resume=useRef<HTMLButtonElement>(null)
  const key='multiverse.private-trace/1:'+project.workspace.id
  const {cmd,saved,problem,confirming}=s
  useEffect(()=>{
    if(!cmd)return
    let live=true
    const observe=(result:ReturnType<typeof access>)=>{
      if(live)send({type:'observed',cmd,result})
    }
    if(!persistent)observe(access(temporary,key,cmd))
    else if(!navigator.locks)observe({status:'unknown'})
    else void navigator.locks.request(key,{ifAvailable:true},lock=>{
      if(live)observe(lock?access(window.localStorage,key,cmd):{status:'unknown'})
    }).catch(()=>observe({status:'unknown'}))
    return ()=>{live=false}
  },[key,cmd])
  const notice=cmd?'Checking private place…':s.notice
  const savedLabel=saved&&label(saved)
  const check=s.raw===undefined&&!cmd&&<button onClick={()=>send({type:'check'})}>Check place</button>
  const personal:PersonalSave=visit=><section className="sc-personal" aria-label="My place">
    <h3><Bookmark/>My place</h3>
    <p>Keep one private Trace in {owner}. Identical file copies use the same place. Nothing goes to the project or conversation.</p>
    {!persistent&&<small>To keep a place across restarts, use the private browser link with a dedicated server port.</small>}
    {savedLabel&&<small>Saved · {savedLabel}</small>}
    {problem?<p>{problem} Close Trace to manage it.</p>:!visit?<p>Return to a stable inspection before saving.</p>:
      confirming?<p>Close Trace to finish or cancel forgetting the previous place.</p>:
      s.raw!==undefined&&<button className="trace-primary" disabled={!!cmd}
        onClick={()=>send({type:'remember',visit})}>{saved?'Replace my place':'Remember here'}</button>}
    {check}
    <span role="status">{notice??(s.remembered?'Place saved in '+owner+'.':'')}</span>
  </section>
  const bar=<>
    {(s.raw!=null||notice)&&<section className="sc-place" aria-label="My place">
      <div><strong>{savedLabel??problem}</strong>
        {s.raw!=null&&<span>Private to {owner}. Identical copies use this place.</span>}
        {confirming&&<span>Forget the place for {project.workspace.name} ({project.workspace.id})? The file, current view and file shortcut stay intact.</span>}
        <span role="status">{notice}</span>
      </div>
      {check}
      {confirming?<><button onClick={()=>send({type:'cancel'})}>Cancel</button>
        <button onClick={()=>send({type:'confirm'})}>Confirm forget</button></>:
        <>{saved&&<button aria-haspopup="dialog" ref={resume} disabled={!!cmd} onClick={()=>send({type:'resume'})}><RotateCcw/>Resume</button>}
          {s.raw!=null&&<button disabled={!!cmd} onClick={()=>send({type:'forget'})}>Forget place</button>}</>}
    </section>}
    {s.open&&<Resumed visit={s.open} accessory={accessory} personal={personal}
      button={resume} close={()=>{withdraw();send({type:'close'})}}/>}
  </>
  return {personal,bar}
}

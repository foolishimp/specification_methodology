import {useReducer,useRef,useState} from 'react'
import {Bookmark,RotateCcw} from 'lucide-react'
import {TraceDialog,type PersonalSave,type TraceAccessory} from '../trace/TraceDialog.tsx'
import {useNavigationLog} from '../trace/NavigationLog.tsx'
import {describe} from '../trace/Records.tsx'
import {incoming,type Visit} from '../trace/trace.ts'
import {initial,reduce,type Memory,type Message} from './memory.ts'
import type {Verified} from './launcher.ts'
import {surface} from './interchange.ts'
import {owner,persistent,useStoredCommand} from './privateStorage.ts'
import {usePrivateLibrary} from './PrivateLibrary.tsx'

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
  useStoredCommand(key,cmd,send)
  const [bookmark,openBookmark]=useState<Visit>()
  const library=usePrivateLibrary(project,openBookmark)
  const notice=cmd?'Checking private place…':s.notice
  const savedLabel=saved&&label(saved)
  const check=s.raw===undefined&&!cmd&&<button onClick={()=>send({type:'check'})}>Check place</button>
  const personal:PersonalSave=visit=><>
    <section className="sc-personal" aria-label="My place">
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
    {visit&&library.add(visit)}
  </>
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
  const bookmarked=bookmark&&<Resumed visit={bookmark} accessory={accessory} personal={personal}
    button={library.button} close={()=>{withdraw();openBookmark(undefined)}}/>
  return {personal,bar:<>{bar}{bookmarked}</>,bookmarks:library.menu,plain:library.plain}
}

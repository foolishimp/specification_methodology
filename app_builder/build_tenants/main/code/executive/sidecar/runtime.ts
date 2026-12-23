// One tab, one active file choice and one session. Never persist a capability.
import {Session,pair} from './connection.ts'
import {fileAction} from './files.ts'
import {launch,type Desk,type Intent,type Job,type Result} from './launcher.ts'
import {digest} from './protocol.ts'

function invitation(){
  const fragment=location.hash.slice(1)
  if(fragment)history.replaceState(null,'',location.pathname)
  return location.protocol==='http:'&&location.hostname==='127.0.0.1'&&digest.safeParse(fragment).success?
    fragment:undefined
}
let desk:Desk={key:invitation()}
let session=new Session()
const listeners=new Set<()=>void>()
function send(m:Intent|(Result & {job:Job})){
  const next=launch(desk,m)
  if(next.state===desk)return
  if(next.session){
    session.disconnect()
    session=new Session(next.session.token)
  }
  desk=next.state
  const job=desk.job
  for(const f of listeners)f()
  if(job){
    const result=job.kind==='pair'?pair(job):fileAction(job)
    void result.then(r=>send({...r,job}))
  }
}
window.addEventListener('hashchange',()=>{
  const key=invitation()
  if(key&&!session.snapshot().connected)send({type:'invite',key})
})

export const runtime={
  snapshot:()=>desk,session:()=>session,
  subscribe:(f:()=>void)=>{listeners.add(f);return ()=>{listeners.delete(f)}},
  send:(m:Intent)=>send(m)
}

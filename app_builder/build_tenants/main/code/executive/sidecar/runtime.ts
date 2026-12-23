// One tab, one active file choice and one session. Never persist a capability.
import {Session,pair} from './connection.ts'
import {fileAction} from './files.ts'
import {launch,type Desk,type Intent,type Job,type Result} from './launcher.ts'
import {invitation,listen} from './interchange.ts'

let desk:Desk={key:invitation()}
let session=new Session()
const listeners=new Set<()=>void>()
function send(m:Intent|(Result & {job:Job})){
  if(m.type==='paired'&&m.job!==desk.job){
    new Session(m.token).disconnect()
    return
  }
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
    const result=job.kind==='bind'?pair({key:job.key,project:{sha:job.sha}}):
      job.kind==='pair'?pair(job):fileAction(job)
    void result.then(r=>send({...r,job}))
  }
}
function invite(key?:string){
  if(key&&!session.snapshot().connected)send({type:'invite',key})
}
listen(invite,reason=>send({type:'reset',reason}))
window.addEventListener('hashchange',event=>{
  const key=invitation()
  if(key){
    event.stopImmediatePropagation()
    invite(key)
  }
})

export const runtime={
  snapshot:()=>desk,session:()=>session,
  subscribe:(f:()=>void)=>{listeners.add(f);return ()=>{listeners.delete(f)}},
  send:(m:Intent)=>send(m)
}

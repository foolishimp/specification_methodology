import {digest,initial,Observation,transition,type Command,type Message} from './protocol.ts'
import type {Job,Result} from './launcher.ts'

class Refusal extends Error{
  readonly status:number
  constructor(status:number){
    super('Session unavailable')
    this.status=status
  }
}

async function post(path:string,data:unknown,token?:string){
  const response=await fetch(path,{method:'POST',credentials:'omit',redirect:'error',
    headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
    body:JSON.stringify(data),keepalive:(data as Command).type==='disconnect',
    signal:AbortSignal.timeout(5000)})
  if(!response.ok)throw new Refusal(response.status)
  return response.json()
}

export async function pair(job:Extract<Job,{kind:'pair'}>):Promise<Result>{
  try{
    const {token}=await post('/pair',{project:job.project.sha,key:job.key})
    return {type:'paired',token:digest.parse(token)}
  }catch(error){
    const status=error instanceof Refusal?error.status:undefined
    if(status===412)return {type:'failure',mismatch:true,
      reason:'This link expects a different project. Choose the matching file or explore locally.'}
    return {type:'failure',reason:status===409?'This link is no longer available. Ask Max for a fresh link.':
      'Connection unconfirmed. Continue locally or ask Max for a fresh link.'}
  }
}

// The browser owns the capability. Only this adapter can put a projection
// on the wire. A late result cannot revive a withdrawn or superseded share.
export class Session{
  private readonly token:string
  private state=initial
  private listeners=new Set<()=>void>()
  private timer?:number
  private sending=false
  constructor(token=''){
    this.token=token
    if(!token){
      this.state={...initial,connected:false,notice:'Local review'}
      return
    }
    window.addEventListener('pagehide',this.disconnect)
    void this.poll()
  }
  subscribe=(f:()=>void)=>{
    this.listeners.add(f)
    return ()=>{this.listeners.delete(f)}
  }
  snapshot=()=>this.state
  disconnect=()=>this.send({type:'disconnect'})
  withdraw=()=>this.send({type:'withdraw'})
  send=(m:Message)=>{
    const {state,command}=transition(this.state,m)
    if(state!==this.state){
      this.state=state
      if(!state.connected){
        window.clearTimeout(this.timer)
        window.removeEventListener('pagehide',this.disconnect)
      }
      for(const f of this.listeners)f()
    }
    if(command)void this.issue(command)
  }
  private async poll(){
    await this.issue({type:'poll'})
    if(this.state.connected)this.timer=window.setTimeout(()=>void this.poll(),this.state.active?250:1000)
  }
  private async issue(command:Command){
    if(command.type==='follow'&&this.sending)return
    if(command.type==='follow')this.sending=true
    const seq=this.state.seq
    try{
      const result=await post('/session',command,this.token)
      if(command.type==='disconnect')this.send({type:'disconnected'})
      if(seq!==this.state.seq||!this.state.connected)return
      if(command.type==='share')this.send({type:'shared',id:command.id})
      if(command.type==='withdraw')this.send({type:'withdrawn'})
      if(result.observation)this.send(Observation.parse(result.observation))
      if(result.request)this.send({type:'confirm',id:result.id,request:result.request})
    }catch{
      if(seq===this.state.seq)this.send({type:command.type==='disconnect'?'unknown':'lost'})
    }finally{
      if(command.type==='follow')this.sending=false
    }
  }
}

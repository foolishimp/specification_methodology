import { baseline, same } from './contracts.ts'
import { BaselineRun, requestBody, type Receipt, type Request } from './handoff.ts'
import type { State, Transition } from './state.ts'
import { initialTrace } from './trade.ts'

export type ReviewState={id:number;request?:Request;receipt?:Receipt}
export type ReviewCmd={kind:'handoff';id:number;request:Request}
export type ReviewMsg={type:'inspectTicket'}|{type:'confirmTicket'}|{type:'ticketReceipt';id:number;receipt:Receipt}

function eligible(s:State){
  const run=s.library.runs.find(r=>r.id===s.runId)
  if(s.storage!=='ok'||s.pending||!run||s.cursor!==run.steps.length||!same(s.plan,run.plan))return
  return BaselineRun.safeParse(run).success?run:undefined
}

export function confirmation(s:State):Request|undefined {
  const receipt=s.handoff?.receipt
  if(s.modal!=='build'||s.handoff?.request||receipt?.state!=='ready'||!receipt.target||!receipt.token)return
  const run=eligible(s)
  if(run&&receipt.runId===run.id&&receipt.body===requestBody(run)){
    return {action:'submit',run,token:receipt.token}
  }
}

export function review(s:State,m:ReviewMsg):Transition {
  const h=s.handoff
  if(!h||s.modal!=='build')return [s,[]]
  const send=(request:Request,receipt?:Receipt):Transition=>{
    const id=h.id+1
    return [{...s,error:'',handoff:{id,request,receipt}},[{kind:'handoff',id,request}]]
  }
  const show=(receipt:Receipt):Transition=>[{...s,error:'',handoff:{id:h.id,receipt}},[]]
  const unknown=():Transition=>show({state:'unknown',message:'Cannot verify this reply. Check the sandbox for the original ticket.'})
  if(m.type==='inspectTicket')return h.request?[s,[]]:send({action:'inspect'})
  if(m.type==='confirmTicket'){
    const request=confirmation(s)
    return request?send(request,h.receipt):[s,[]]
  }
  if(m.id!==h.id||!h.request)return [s,[]]
  const {receipt:r}=m
  const previous=h.receipt
  if(previous?.target&&r.target&&previous.target!==r.target)return unknown()
  switch(r.state){
    case 'available':{
      if(h.request.action!=='inspect')return unknown()
      const run=eligible(s)
      return run?send({action:'prepare',run},r):show(r)
    }
    case 'ready':{
      const run=eligible(s)
      if(h.request.action!=='prepare'||!run||!same(h.request.run,run)||!r.target||!r.token||
        r.runId!==run.id||r.body!==requestBody(run))return unknown()
      return show(r)
    }
    case 'submitted':
      if(!r.target||!r.ticket||!r.runId||r.body!==requestBody({id:r.runId,plan:baseline,steps:initialTrace}))return unknown()
      if(h.request.action==='submit'&&r.runId!==h.request.run.id)return unknown()
      return show(r)
    default:return show(r)
  }
}

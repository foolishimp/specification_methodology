import {createStudy,trials} from '../one-world-play/model.mjs'

export const study=createStudy()
export const buildIdentity=document.getElementById('app').dataset.build
export const rule='For the original packet, the controller needs both P&L and risk receipts by the New York close.'
export const task=rule+' Investigate G7 at the 17:00 New York close on 6 March 2026. Predict what the controller can use, then compare evidence from the desk and controller and choose a change. Return to the original position.'
export const roles={controller:'Controller',desk:'Risk desk',record:'Record inspector',observer:'P&L observer'}

export function trialOf(q){
  const name=trials.find(([name])=>q.trial?.startsWith(study.world.trial(name,'hard').split('/')[0]+'/'))
  return {id:name?.[0]??'builder',name:name?.[1]??'Builder',policy:q.trial?.endsWith('/wait@1')?'wait':'hard'}
}
const names={start:'Valuation begins',calculated:'Risk calculated',recorded:'Written to ledger',desk:'Visible to risk desk',
  seal:'Inbox sealed',decision:'Close decision',consume:'Inputs used',packet:'Packet assembled',correction:'Record amended'}
const systems={'R@3':'Risk result · R3','valuation@3':'Valuation · R3','calculation@1':'Calculation · R1',
  'desk@1':'Risk desk','trade@2':'Trade · R2','mark@3':'Market mark · R3','entry@1':'Ledger entry','ledger@1':'Risk ledger',
  'D@1':'Close decision · R1','controller@1':'Controller','check-P@1':'P&L requirement','check-R@1':'Risk requirement'}
export const human=id=>systems[id]??id
export const inputName=role=>role==='P'?'P&L':role==='R'?'Risk':role
export function label(n){
  if(n.kind==='receipt'||n.kind==='admission'){
    return (inputName(n.role)??'Input')+(n.kind==='receipt'?' received':' admitted')
  }
  return names[n.kind]??n.kind
}

const zones=['America/New_York','Australia/Sydney'].map(timeZone=>({
  time:new Intl.DateTimeFormat('en-GB',{timeZone,hour:'2-digit',minute:'2-digit'}),
  date:new Intl.DateTimeFormat('en-AU',{timeZone,day:'numeric',month:'short',year:'numeric'})
}))
const instant=t=>Date.UTC(2026,2,6,0,t)
export const clock=(t,zone=0)=>t==null?'No time axis':zones[zone].time.format(instant(t))
export const date=(t,zone=0)=>t==null?'':zones[zone].date.format(instant(t))
export function dates(t){
  return t==null?'Static inspection · no simulated clock':
    `${date(t)} ${clock(t)} New York · ${date(t,1)} ${clock(t,1)} Sydney`
}

// Keep Back and late worker focus scoped to the initiating visit.
const pending=new Map()
export function requestFocus(id,override){
  const pane=study.pane(id)
  if(!pane)return
  pending.set(id,{focus:override??pane.place.focus,generation:pane.generation,session:study.layout.session})
}
export function returnFocus(id){
  const request=pending.get(id),pane=study.pane(id)
  if(!request)return
  if(!pane||request.session!==study.layout.session||request.generation!==pane.generation||study.layout.active!==id){
    pending.delete(id)
    return
  }
  // Older saved places used one select for all three perspectives.
  const focus=request.focus===id+'-perspective'?id+'-'+pane.place.perspective:request.focus
  const target=document.getElementById(focus)
  if(target?.closest('[data-visit]')?.dataset.visit===id){
    target.focus()
    pending.delete(id)
  }else{
    document.getElementById(id+'-heading')?.focus()
    if(!pane.detached)pending.delete(id)
  }
}

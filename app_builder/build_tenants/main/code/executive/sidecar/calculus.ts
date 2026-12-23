// Analysis of isolated PoC observations only. Never wired to a user's session.
// The input is a finite trace of the pure update, not a new command channel.
import {initial,transition,type State,type Message,type Command,type Point} from './protocol.ts'

export type Step={message:Message,state:State,command?:Command}
type Outcome='show'|'follow'|'withdraw'|'loss'|'refused'
type Run={subject:string,outcome:Outcome,steps:Step[]}
type Binding={subject:string,outcome:Outcome,form:number,points:Point[],ids:string[]}
type Family={forms:string[],cases:Binding[]}

export function replay(messages:Message[]){
  const result:Step[]=[]
  let state=initial
  for(const message of messages){
    const next=transition(state,message)
    state=next.state
    result.push({message,...next})
  }
  return result
}

// Abstract only whole records and opaque IDs. Repeated uses share a slot.
// Never traverse record text as a template, or abstract an action, evidence
// index, sequence, permission, acknowledgement relationship or outcome.
function slot<T>(list:T[],value:T){
  const i=list.findIndex(v=>JSON.stringify(v)===JSON.stringify(value))
  if(i!==-1)return i
  return list.push(value)-1
}
export function compress(runs:Run[]):Family{
  // The trial name and expected result cannot decide which behaviours match.
  const forms:string[]=[]
  const cases=runs.map(({subject,outcome,steps})=>{
    const ids:string[]=[],points:Point[]=[]
    const form=JSON.stringify(steps,(key,v)=>{
      if(key==='point')return slot(points,v)
      if(key==='id'||key==='request')return slot(ids,v)
      return v
    })
    return {subject,outcome,form:slot(forms,form),points,ids}
  })
  return {forms,cases}
}

export function expand(family:Family):Run[]{
  return family.cases.map(({subject,outcome,form,points,ids})=>{
    const steps=JSON.parse(family.forms[form],(key,v)=>{
      if(key==='point')return points[v]
      if(key==='id'||key==='request')return ids[v]
      return v
    })
    return {subject,outcome,steps}
  })
}

// A finite witness for each proposed match, with an explicit counterexample
// surface. Validating replay alone would accept the wrong authorisation route.
export function match({steps,outcome}:Run){
  const same=JSON.stringify(replay(steps.map(s=>s.message)))===JSON.stringify(steps)
  const sent=steps.flatMap(s=>s.command?[s.command]:[])
  const authority=sent.map(c=>c.type).join(' ')
  const order:Record<Outcome,string>={
    show:'share ack ack ack withdraw disconnect',
    follow:'share ack ack follow withdraw disconnect',
    withdraw:'share ack withdraw disconnect',
    loss:'share ack',
    refused:'share ack ack withdraw disconnect'
  }
  const requests=sent.flatMap(c=>c.type==='ack'?[c.request]:[])
  const share=sent[0]
  const identity=share?.type==='share'&&sent.every(c=>!('id' in c)||c.id===share.id)
  const guided=outcome==='show'||outcome==='follow'
  const views=steps.filter(s=>s.message.type==='observe'&&s.message.show&&s.state.active?.phase==='viewing')
  const returns=steps.filter(s=>s.message.type==='back')
  const viewed=views[0]?.state.active
  const returned=returns[0]?.state.active
  const last=steps.at(-1)?.state
  const rules={
    replay:same,
    consent:identity&&authority===order[outcome]&&new Set(requests).size===requests.length,
    return:guided?views.length===1&&returns.length===1&&viewed?.phase==='viewing'&&
      returned?.phase==='returned'&&viewed.id===returned.id&&viewed.index===returned.index&&
      !returns[0].command:!steps.some(s=>s.state.active?.phase==='viewing')&&!returns.length,
    terminal:last?.connected===false&&!last.active&&last.notice===(outcome==='loss'?'Connection lost':'Disconnected')
  }
  return {rules,unmatched:Object.entries(rules).filter(([,ok])=>!ok).map(([name])=>name)}
}

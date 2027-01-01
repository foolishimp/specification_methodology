import {fork} from 'node:child_process'
import {once} from 'node:events'
import {setTimeout as sleep} from 'node:timers/promises'
import {isDeepStrictEqual as same} from 'node:util'
import assert from 'node:assert/strict'
import {fresh,step} from '../workspace.mjs'
import {harbour} from '../examples.mjs'
import {digest} from './grid.mjs'
import {check} from './verdict.mjs'

const camera={x:-1,y:-1,w:3,h:3}
const pending=(id,position='latest',x=-1)=>({id,position,window:{...camera,x}})

async function observe(url,input) {
  const response=await fetch(url+'read?'+encodeURIComponent(JSON.stringify(input)),{signal:AbortSignal.timeout(5000)})
  assert.equal(response.status,200)
  const wire=await response.text()
  assert.ok(Buffer.byteLength(wire)<=12288)
  const {reply}=JSON.parse(wire)
  assert.equal(reply.request.id,input.id)
  assert.equal(reply.answer.question.position,input.position)
  assert.deepEqual(reply.answer.question.window,input.window)
  return {input,answer:reply.answer}
}

// No messages from a reader drive the schedule. No timer in the test calls
// Run. The private IPC audit arrives after nine independent owner pulses.
async function exercise(readers=0,subscriber='none') {
  const child=fork(new URL('./probe-owner.mjs',import.meta.url),[subscriber],{stdio:['ignore','ignore','inherit','ipc']})
  const audit=Promise.withResolvers(),ready=Promise.withResolvers()
  child.on('message',m=>(m.url?ready:audit).resolve(m))
  child.on('error',err=>{ready.reject(err);audit.reject(err)})
  const bail=setTimeout(()=>{const error=Error('Missing private owner report');ready.reject(error);audit.reject(error)},15000)
  const visits=[],replies=[]
  try {
    const {url}=await ready.promise
    child.send('start')
    let done=false
    const finished=audit.promise.then(report=>{done=true;return report})
    async function observePane(mode) {
      let i=0,pinned=null,last=0
      while(!done) {
        const x=mode==='pan'?[2,1,-1][i%3]:-1
        const input=pending(mode+'-'+i++,pinned??'latest',x)
        const result=await observe(url,input)
        const position=result.answer.confirmed.through
        replies.push(result)
        if(input.position==='latest')assert.ok(position>=last)
        else assert.equal(position,input.position)
        // Select the first saved position explicitly. A delayed first poll may
        // already see a later commit, especially with the extra Run in control 2.
        if(mode==='pin'&&position>=1)pinned=1
        visits.push({mode,position,x,requested:input.position})
        last=position
        // Detach and reattach the moving reader between commits.
        if(mode==='pan'&&i===4)await sleep(75)
        else await sleep(16)
      }
    }
    const modes=readers===3?['follow','pin','pan']:readers?['follow']:[]
    const [report]=await Promise.all([finished,...modes.map(observePane)])
    if(readers) {
      const before=report.commits
      replies.push(await observe(url,pending('reconnect')))
      child.send('audit')
      const [after]=await once(child,'message')
      assert.deepEqual(after.commits,before)
      assert.equal(after.calls,report.calls)
      assert.equal(after.allRecorded,true)
    }
    return {...report,replies,visits}
  } finally {
    clearTimeout(bail)
    if(child.exitCode===null && !child.signalCode) {
      const closed=once(child,'exit')
      child.kill()
      await closed
    }
  }
}

const totals=r=>({commands:r.commits.length,evaluations:r.calls,
  operations:r.operations,digest:digest(r.commits),runs:r.commits.flatMap(c=>c.result?[c.result]:[])})
const equivalent=(r,ref)=>JSON.stringify(r.commits)===JSON.stringify(ref.commits)&&
  r.allRecorded && r.calls===ref.calls && r.evaluations===ref.evaluations && r.operations===ref.operations

// Replay the actual command prefix through the original canvas. Compare a direct
// enumeration with the indexed answer, independently of the owner's grid and cut.
function replay(commits) {
  let state=fresh(harbour())
  const states=[state]
  for(const entry of commits){
    state=step(state,entry.command)
    states.push(state)
    assert.equal(digest(state.project),entry.project)
    if(entry.result)assert.deepEqual(state.project.runs.at(-1).trace,entry.trace)
  }
  return states
}
function correct({input,answer},states,commits) {
  const n=answer.confirmed.through,w=input.window
  if(!states[n]||(!Number.isInteger(n))||(input.position!=='latest'&&input.position!==n))return false
  const {project,active}=states[n],runs=project.runs
  const last=runs.at(-1), value=kind=>last.trace.steps.find(s=>s.kind===kind).value
  const status={active,total:commits.length,evaluations:runs.length,operations:runs.reduce((v,r)=>v+r.trace.steps.length,0),
    last:last?{app:last.app.id,revision:last.app.revision,charge:value('oil@1/charge'),
      pnl:value('oil@1/pnl'),wind:value('energy@1/power')}:null}
  const all=project.apps.flatMap(a=>a.units.map(u=>({
    id:u.id,title:u.name,group:a.name,skin:u.model.skin,label:a.name,
    x:Math.floor((u.x+128)/256),y:Math.floor((u.y+96)/192),appRevision:a.revision
  })))
  const items=all.filter(p=>p.x>=w.x&&p.x<w.x+w.w&&p.y>=w.y&&p.y<w.y+w.h)
    .sort((a,b)=>a.y-b.y||a.x-b.x)
  const events=commits.slice(0,n).map((commit,i)=>({
    id:'c'+(i+1),kind:commit.command.type,subject:'harbour',branch:'main',order:i+1,
    clock:'schedule',actor:'operator',source:'Harbour Works',at:i+1,effective:i+1,
    causes:[],visible:['record'],target:commit.app
  }))
  return same(answer.status,status)&&same(answer.facts,events)&&same(answer.view,{kind:'detail',items})&&
    answer.revision===digest(all)&&answer.question.known===n&&answer.question.effective===n&&
    answer.confirmed.complete===(n===6)
}

export async function scheduleChecks(only) {
  const zero=await exercise()
  const info=totals(zero)
  check(1,zero.reads===0 && zero.allRecorded && info.commands===6 && info.evaluations===3 && info.operations===54 &&
    same(zero.commits.map(c=>c.command.type),['run','input','run','duplicate','input','run']) &&
    same(info.runs.map(r=>r.pnl),['$15,894.00','$15,891.00','$15,897.00']) &&
    same(info.runs.map(r=>r.charge),['$6.00','$9.00','$3.00']),{...info,reads:zero.reads,pulses:zero.pulses})
  if(!only||only===2||only===5) {
    const one=await exercise(1),three=await exercise(3)
    for(const run of [one,three]) {
      const during=run.visits.filter(v=>v.position>0&&v.position<6)
      assert.ok(new Set(during.filter(v=>v.mode==='follow').map(v=>v.position)).size>=3,'Insufficient overlapping reads')
    }
    assert.ok(three.visits.some(v=>v.mode==='pin'&&v.requested===1&&v.position===1))
    assert.ok(new Set(three.visits.filter(v=>v.mode==='pan').map(v=>v.x)).size===3)
    check(2,equivalent(one,zero)&&equivalent(three,zero),{
      readers:[0,1,3],digests:[zero,one,three].map(r=>digest(r.commits)),
      evaluations:[zero.calls,one.calls,three.calls],operations:[zero.operations,one.operations,three.operations]})
    const states=replay(zero.commits)
    const positions=[...new Set(three.replies.map(r=>r.answer.confirmed.through))].sort()
    const all=[...one.replies,...three.replies]
    const mixed=all.find(r=>!correct(r,states,zero.commits))
    assert.ok(positions.includes(6),'Final position missing')
    check(5,!mixed,{positions,checked:all.length,firstMismatch:mixed?.answer.confirmed.through??null})
  }
  if(!only||only===3) {
    const stalled=await exercise(0,'stall')
    assert.equal(stalled.deliveries,1)
    assert.equal(stalled.held,true)
    check(3,equivalent(stalled,zero)&&stalled.coalesced===5&&stalled.pending===1,
      {pulses:stalled.pulses,commits:stalled.commits.length,pending:stalled.pending,
       coalesced:stalled.coalesced,evaluations:stalled.evaluations})
  }
  if(!only||only===4) {
    const corrupt=await exercise(0,'mutate')
    assert.equal(corrupt.deliveries,6)
    check(4,equivalent(corrupt,zero) && corrupt.intact===6,
      {attempts:corrupt.deliveries,intact:corrupt.intact,digest:digest(corrupt.commits),expected:info.digest})
  }
}

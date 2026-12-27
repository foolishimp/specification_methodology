// Test process only. The private audit never passes through a pane or HTTP.
import {runtime} from '../../../code/world-models/index.ts'
import {bind} from './read.mjs'
import {serve} from './server.mjs'

// Count calls at the evaluator export before world.ts binds it. This catches
// work even if a viewer discards the return and never issues a logged command.
const evaluate=runtime.evaluateWorld
const traces=[]
runtime.evaluateWorld=(...args)=>{
  const result=evaluate(...args)
  traces.push(JSON.stringify(result))
  return result
}
const {owner}=await import('./owner.mjs')
const project=owner()
const session=bind(project.source)
const service=await serve(project.source,session)
let pulses=0,deliveries=0,intact=0,subscription
const subscriber=process.argv[2]
const request=id=>({id,position:'latest',window:{x:-1,y:-1,w:3,h:3}})
function poison(obj){
  for(const key of Object.keys(obj)) {
    if(obj[key] && typeof obj[key]==='object')poison(obj[key])
    else obj[key]='corrupt'
  }
}
const blocked=Promise.withResolvers()
let held
if(subscriber==='stall')subscription=project.subscribe(()=>{
  deliveries++
  // A receiver has not accepted its outstanding read or the notice.
  held=session.observe(request('never-taken'))
  return blocked.promise
})
if(subscriber==='mutate')subscription=project.subscribe(()=>{
  deliveries++
  const first=session.observe(request('attack-'+deliveries))
  const before=JSON.stringify(first.reply.answer)
  poison(first)
  const again=session.observe(request('verify-'+deliveries))
  if(JSON.stringify(again.reply.answer)===before)intact++
})

function audit() {
  const report=project.audit()
  const recorded=report.commits.filter(c=>c.result).map(c=>JSON.stringify(c.trace))
  process.send({...report,pulses,deliveries,intact,...subscription?.stats(),
    held:!!held,calls:traces.length,allRecorded:JSON.stringify(recorded)===JSON.stringify(traces)})
}
process.once('disconnect',()=>process.exit())
process.on('message',op=>{
  if(op==='audit')return audit()
  if(op!=='start'||pulses)return
  // Finite clock. Its independent pulses keep arriving even when a faulty
  // command owner stalls. A missing report is a harness fault, never a pass.
  const timer=setInterval(()=>{
    pulses++
    if(pulses<=6)void project.tick()
    if(pulses===9){clearInterval(timer);audit()}
  },250)
})
process.send({url:service.url})

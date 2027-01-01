import {fresh,step} from '../workspace.mjs'
import {harbour} from '../examples.mjs'
import {grid,digest} from './grid.mjs'

const wind=(id,value)=>({type:'input',id,node:'power',key:'value',value})
const initial=[
  {type:'run'},wind('wind','15'),{type:'run'},
  {type:'duplicate',id:'east',name:'East terminal'},wind('east-u1','5'),{type:'run'}
]

export function buildings(project) {
  return project.apps.flatMap(app=>app.units.map(u=>({
    id:u.id,title:u.name,group:app.name,skin:u.model.skin,label:app.name,
    x:Math.floor(u.x/256+.5),y:Math.floor(u.y/192+.5),appRevision:app.revision
  })))
}

function measure(run){
  const value=kind=>run.trace.steps.find(s=>s.kind===kind).value
  return {app:run.app.id,revision:run.app.revision,charge:value('oil@1/charge'),
    pnl:value('oil@1/pnl'),wind:value('energy@1/power')}
}

// A single in-flight notice and one dirty bit per subscriber. A blocked receiver
// has no reference to the project or its clock. Reconnect reads the latest cut.
function mailbox(deliver) {
  let active=true,inFlight=null,dirty=false,coalesced=0
  function offer(){
    if(!active)return
    if(inFlight){dirty=true;coalesced++;return inFlight}
    inFlight=Promise.resolve().then(()=>deliver({type:'uncertain'})).catch(()=>{active=false}).finally(()=>{
      inFlight=null
      if(active && dirty){dirty=false;offer()}
    })
    return inFlight
  }
  return {offer,close(){active=false},stats:()=>({pending:Number(!!inFlight),coalesced})}
}

export function owner(tail=[]){
  const commands=[...initial,...structuredClone(tail)]
  const root={subject:'harbour',trial:'wind',branch:'main'}
  let state=fresh(harbour()),reads=0,evaluations=0,operations=0,last=null
  const commits=[],cuts=[],events=[],subscribers=new Set()
  function publish(){
    const through=commits.length
    const history={...root,protocol:{type:'observed/1'},clocks:{schedule:'command'},
      roles:['record'],inputs:[],through,complete:through===commands.length}
    const status={active:state.active,evaluations,operations,last,total:commands.length}
    const index=grid(buildings(state.project))
    // This local schedule has no inter-event dependencies. Native validation
    // uses page-local order. Bind global order to the saved offset on return.
    function page(before=through){
      if(!Number.isSafeInteger(before)||before<0||before>through)throw Error('Uncommitted offset')
      const start=Math.max(0,before-8)
      const block=events.slice(start,before).map((e,i)=>({...e,order:i+1}))
      return {events:block,start,end:before}
    }
    cuts.push({history,status,index,page})
  }
  publish()
  function commit(command) {
    state=step(state,command)
    const n=commits.length+1
    const entry={position:n,command,app:state.active,project:digest(state.project)}
    if(command.type==='run') {
      const run=state.project.runs.at(-1)
      evaluations++
      operations+=run.trace.steps.length
      last=measure(run)
      entry.result=last
      entry.trace=run.trace
    }
    events.push({id:'c'+n,kind:command.type,subject:root.subject,branch:root.branch,order:n,
      clock:'schedule',actor:'operator',source:state.project.name,at:n,effective:n,
      causes:[],visible:['record'],target:state.active})
    commits.push(entry)
    publish()
  }
  let scheduled=0,busy=false
  async function tick(){
    if(busy || scheduled===commands.length)return
    busy=true
    try {
      commit(commands[scheduled++])
      for(const box of subscribers)box.offer()
    } finally {busy=false}
  }
  // Hold control and audit on the owner side. Only this narrow source goes to HTTP.
  const source={root,at(position){
    reads++
    const n=position==='latest'?cuts.length-1:position
    if(!Number.isSafeInteger(n)||!cuts[n])throw Error('Uncommitted position')
    return cuts[n]
  }}
  return {tick,source,subscribe(deliver){
    const box=mailbox(deliver)
    subscribers.add(box)
    return {stats:box.stats,close(){box.close();subscribers.delete(box)}}
  },audit:()=>structuredClone({commits,reads,evaluations,operations})}
}

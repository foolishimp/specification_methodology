import {answer,missing} from './observation.mjs'
const cutoff=300, rateCents=20, power=10, hours=3
const schedule={original:[360,0],fast:[120,0],queue:[120,240]}
export const scenarios = {original:'Original',fast:'Faster',queue:'Queued'}
export const roles = ['Receiver','Supplier','Reviewer']
export const times = [300,301,360,420]
export function caseContext(v) {
  const original=v.scenario==='original'
  return {
    kind:'simulated',origin:'simulation',
    label:original?'Simulated · synthetic timing':'Hypothetical · '+(v.scenario==='fast'?'Faster':'Queued'),
    source:original?'R7 simulated handover · assumed timing':'R7 simulated handover',
    cutoff, time:v.time, role:v.role, scenario:v.scenario, complete:v.complete,
    ...(!v.complete?{gap:'Incomplete inbox'}:{})
  }
}

export const clock=sec=>'12:'+String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')
export const receiptAtClose=arrival=>Number.isInteger(arrival)&&arrival>=0&&arrival<=cutoff
export function readings(d, placements, visible, confirmed=Infinity, r7Arrival=0) {
  const accepted=new Map()
  for (const p of placements) {
    const reading=d.nodes[p.ref].reading
    if (reading?.eligible && visible && (p.ref==='r7'?r7Arrival:reading.receipt)<=confirmed) accepted.set(p.ref,reading.kWh)
  }
  return {references:placements.length, distinct:accepted.size,
    kWh:accepted.size?[...accepted.values()].reduce((x,y)=>x+y,0):null}
}
// Each branch is a simulation. The case authors supply the service and wait.
export function observe(d,v) {
  const context=caseContext(v), original=v.scenario==='original'
  const [service,wait]=schedule[v.scenario]
  const arrival=service+wait, qualifies=receiptAtClose(arrival)
  const supplier=v.role==='Supplier'
  const received=!supplier && v.time>=arrival
  const value=supplier||received?d.nodes.r7.reading.kWh:null
  const amount=qualifies&&received?value*rateCents/100:null
  const unknown=supplier||(!received&&!v.complete)
  const held=unknown?null:!qualifies
  const decision=unknown?missing('Decision unknown',context.source,context,supplier?'Receiver decision unavailable':'Missing receipt'):
    answer(held?'Held at close':'Eligible · $'+amount.toFixed(2),context,context.source)
  const reason=supplier?'Receiver decision unavailable from this standpoint.':
    received?(qualifies?'Received by close':'Late receipt')+' · '+clock(arrival)+'. '+
      (qualifies?'No payment issued.':original?'Original hold preserved.':'This trial misses close.'):
    v.complete?'Complete inbox through '+clock(v.time)+'. No qualifying receipt.':
    'Incomplete inbox. Receipt at close remains unresolved.'
  const regional=readings(d,d.nodes.regional.children,!supplier,v.time,arrival)
  const source='R7 simulated handover and independent R9 schedule'
  const total=regional.distinct===0?
    missing('No confirmed total',source,context,supplier?'Receiver unknown':'Missing receipts'):
    answer(regional.kWh+' kWh',context,source,regional.distinct<2?'Partial total':'')
  return {context,decision,answer:decision.value,reason,amount,held,value,receipt:received?arrival:null,service,wait,
    regional:{...regional,total},original}
}

const terminal=n=>['harbour','terminal','cost'].includes(n.id)
function evidence(v,n,m) {
  if(terminal(n))return m.decision
  if(n.id==='regional')return m.regional.total
  if(['m2','r8'].includes(n.id))return answer('Excluded',{kind:'formal',label:'Formal · catalogue'},n.source)
  if(n.id==='r9'){
    const basis={kind:'simulated',origin:'simulation',label:'Simulated · fixed R9 timing',
      time:v.time,role:v.role,complete:v.complete,gap:v.complete?'':'Incomplete inbox'}
    const source='R9 independent synthetic schedule'
    return v.role!=='Supplier'&&v.time>=n.reading.receipt?
      answer(n.reading.kWh+' kWh',basis,source):missing('Value unknown',source,basis)
  }
  if(['r7','m1','port','source','audit'].includes(n.id)){
    const {value,context}=m
    return value===null?missing('Value unknown',context.source,context):answer(value+' kWh',context,context.source)
  }
  return missing('No case evidence',n.source)
}

export const harbour={
  key:'handover@1', revision:'1',
  prepare(nodes){
    nodes.r7.reading={eligible:true,kWh:power*hours}
    nodes.r8.reading={eligible:false,kWh:30}
    nodes.r9.reading={eligible:true,kWh:30,receipt:360}
  },
  subjects:['harbour','terminal','audit','supply','regional','cost-model','cost','port','source',
    'substation','m1','m2','r7','r8','r9','price-code','service','capacity'],
  controls:[
    {key:'role',label:'Standpoint',initial:roles[0],options:roles.map(x=>[x,x])},
    {key:'time',label:'Knowledge time',initial:300,options:times.map(t=>[t,clock(t)])},
    {key:'complete',label:'Complete receiver inbox',initial:true,toggle:true},
    {key:'scenario',label:'Compare R7 handovers',initial:'original',branch:true,buttons:true,options:Object.entries(scenarios)}
  ],
  available(d){
    const ns=d.nodes
    return ['r7','r8','r9','regional'].every(id=>ns[id]?.machine===this.key&&ns[id].revision===this.revision)&&
      ['r7','r8','r9'].every(id=>Number.isFinite(ns[id].reading?.kWh))&&
      Number.isInteger(ns.r9.reading.receipt)&&Array.isArray(ns.regional?.children)&&
      ns.regional.children.every(p=>ns[p.ref]?.machine===this.key&&ns[p.ref].reading)
  },
  read(d,v,n){
    const m=observe(d,v), {context:c,held,amount,regional}=m
    const answers={Evidence:evidence(v,n,m)}
    if(terminal(n)){
      const gap=v.role==='Supplier'?'Receiver decision unavailable':'Missing receipt'
      answers.Cost=held===null?missing('Charge unknown',c.source,c,gap):
        answer(held?'No eligible charge':'$'+amount.toFixed(2)+' eligible',c,c.source)
      answers.Risk=held===null?missing('Settlement unknown',c.source,c,gap):
        answer(held?'Settlement held':'Approval open',c,c.source)
    }
    const summary=['Harbour R7',c.label,v.role,clock(v.time)+' UTC',v.complete?'Complete inbox':'Incomplete inbox'].join(' · ')
    const rows=[['Harbour R7',scenarios[v.scenario]],['Standpoint',v.role],['Time','6 Mar 2026 · '+clock(v.time)+' UTC'],
      ['Cutoff',clock(c.cutoff)+' UTC · inclusive'],['Inbox',v.complete?'Complete':'Incomplete'],['Case source',c.source]]
    const notes=[],related=[]
    if(n.id==='r7')related.push(['Energy terminal · effect on charge',m.decision])
    if(terminal(n)||n.id==='r7'){
      notes.push('Terminal cutoff '+clock(c.cutoff)+' · viewed at '+clock(v.time),c.label+' · R7 · '+m.reason)
      if(m.value!==null){
        const formula=m.value===power*hours?power+' kW × '+hours+' h = ':''
        notes.push(c.label+' · R7 · '+formula+m.value+' kWh. Formal rate $'+(rateCents/100).toFixed(2)+'/kWh.')
      }
    }
    if(['regional','r7','r8','r9'].includes(n.id))notes.push('R7 occurs twice, R8 is excluded, R9 is independent. Count each eligible ID once after its own receipt.')
    const count=regional.distinct
    const primary=n.id==='regional'&&count?{...regional.total,value:regional.total.value+' · '+count+(count===1?' reading':' readings')}:answers.Evidence
    const foot='R7 · '+(m.original?'Assumed synthetic schedule':'Hypothetical schedule')+' · '+m.service/60+' min service'+(m.wait?' + '+m.wait/60+' min wait':'')
    return {answers,context:{...c,summary,rows},panel:{id:'meter',title:'6 Mar 2026 · UTC',primary,related,notes,foot}}
  }
}

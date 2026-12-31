// A local comparison over the existing single-lane scheduler. One row of
// application input consumes one tick of an available lane at two credits.
import assert from 'node:assert/strict'
import {schedule} from '../../code/simulation/schedule.ts'

export const cargo={id:'Cargo',revision:'manifest.1',arrive:0,deadline:3,kg:[120,80,50]}
export const fees={id:'Fees',revision:'invoices.1',arrive:1,deadline:4,cents:[[2,100],[3,25]]}
function operations(spec){
  if(spec.id==='Cargo'&&spec.revision==='manifest.1')return spec.kg
  if(spec.id==='Fees'&&spec.revision==='invoices.1')return spec.cents.map(([n,c])=>n*c)
  throw Error('No declared workload')
}

export function run({jobs=[cargo,fees],pool='common',workers=1,offline=[],cancel=[]}={}){
  assert.ok(['common','cargo-office','fees-office'].includes(pool))
  assert.ok([1,2].includes(workers)&&[1,2].includes(jobs.length))
  assert.equal(new Set(jobs.map(j=>j.id)).size,jobs.length)
  const lanes=Array.from({length:workers},(_,i)=>'worker'+i)
  const tick=n=>Number.isInteger(n)&&n>=0&&n<40
  assert.ok(offline.every(([l,t])=>lanes.includes(l)&&tick(t)))
  assert.ok(cancel.every(([id,t])=>jobs.some(j=>j.id===id)&&tick(t)))
  const states=jobs.map(j=>{
    const todo=operations(j)
    assert.ok(tick(j.arrive)&&tick(j.deadline)&&todo.length>=1&&todo.length<=8)
    assert.ok(todo.every(x=>Number.isSafeInteger(x)&&x>0&&x<1e6))
    return {id:j.id,arrival:j.arrive,deadline:j.deadline,todo,lane:null,work:[],wait:[],release:null}
  }).sort((a,b)=>a.arrival-b.arrival)
  const reservations=[]
  for(let time=0;states.some(s=>s.release===null);time++){
    if(time>=100)throw Error('No silent completion')
    // Half-open ticks. A cancellation takes effect before dispatch. Earlier
    // consumed rows remain charged. A paused owner retains its reservation.
    for(const job of states){
      if(job.release===null&&cancel.some(([id,t])=>t===time&&id===job.id)){
        job.release=time;job.lane=null;job.cancelled=true
      }
    }
    const active=states.filter(s=>s.arrival<=time&&s.release===null)
    const available=lane=>!offline.some(([l,t])=>lane===l&&t===time)
    const running=new Set()
    for(const lane of lanes){
      const current=active.find(j=>j.lane===lane)
      const waiting=active.filter(j=>j.lane===null)
      const tasks=waiting.map(j=>({id:j.id,state:'waiting',wait:{kind:'resource',key:lane}}))
      if(current)tasks.unshift({id:current.id,state:available(lane)?'running':'interrupted',holds:[lane]})
      if(!tasks.length)continue
      if(!current&&!available(lane))continue
      const decision=schedule({resources:[lane],tasks})
      if(!decision.next)continue
      const job=active.find(j=>j.id===decision.next)
      assert.ok(job&&!running.has(job.id)&&available(lane))
      running.add(job.id)
      job.lane=lane
      const row=job.work.length
      job.work.push([time,lane,row,job.todo[row]])
      if(job.work.length===job.todo.length)job.release=time+1
    }
    const occupied=lanes.map(lane=>[lane,active.find(j=>j.lane===lane)?.id??null,available(lane)])
    reservations.push(occupied)
    for(const job of active){
      if(!running.has(job.id))job.wait.push(time)
      if(job.release!==null)job.lane=null
    }
  }
  const records=states.map(({id,work,wait,release,deadline,cancelled})=>({
    id,work,wait,release,status:cancelled?'cancelled':release>deadline?'late':'on time',
    value:cancelled?null:work.reduce((s,row)=>s+row[3],0),credits:work.length*2}))
  return {pool,records,reservations,credits:records.reduce((n,r)=>n+r.credits,0)}
}

// A viewer ranks completed schedules. It cannot request or allocate lanes.
export function view(outcome,selected,weight){
  assert.ok(Number.isInteger(weight)&&weight>=0&&weight<=100)
  const record=outcome.records.find(j=>j.id===selected)
  assert.ok(record)
  return {id:selected,release:record.release,score:weight*record.release+(100-weight)*record.credits}
}

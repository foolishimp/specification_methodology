import {z} from 'zod'
import {schedule,type Task} from '../schedule.ts'

// Rechecked against the G7 source at build time. Its example answer is excluded.
export const example={
  id:'G7',revision:'A',cutoff:'16:00',fixing:'FX-01',amount:425000,due:'Tue, 10 Mar',
  estimates:{4:{time:850,memory:12},3:{time:1102,memory:10}},
  budgetMs:1000,waitLimit:3,reviewer:'Independent reviewer'
} as const
export const Plan=z.strictObject({
  workers:z.union([z.literal(4),z.literal(3)]),retain:z.boolean(),available:z.boolean(),
  lost:z.boolean(),record:z.enum(['matching','restricted','wrong'])
})
export type Plan=z.infer<typeof Plan>
export const normal:Plan={workers:4,retain:false,available:true,lost:false,record:'matching'}
const Choice=z.enum(['step','approve','refuse','reconcile'])
export type Choice=z.infer<typeof Choice>
export const Event=z.strictObject({
  tick:z.int().positive(),cause:z.int().nonnegative(),choice:Choice,actor:z.string(),text:z.string()
})
type Event=z.infer<typeof Event>
type Decision='approve'|'refuse'
type Stage='ready'|'running'|'prepared'|'deadline'|'queued'|'decision'|'sending'|'completed'|'interrupted'|'recovered'|'escalate'
const Receipt=z.strictObject({
  id:z.literal(example.id),revision:z.literal(example.revision),reviewer:z.literal(example.reviewer),
  answer:z.enum(['approve','refuse'])
})
type State={stage:Stage,elapsed:number,answer:Decision|null,record:unknown}

function snapshot({stage,elapsed,answer}:State,p:Plan){
  const tasks:Task[]=[]
  const calc='Calculation',review='Review'
  const lock=[example.id]
  function person(key:string):Task{
    return {id:review,state:'waiting',wait:{kind:'person',key,elapsed,limit:example.waitLimit}}
  }
  switch(stage){
    case 'ready':tasks.push({id:calc,state:'ready'});break
    case 'running':case 'prepared':
      tasks.push({id:calc,state:'running',holds:lock});break
    case 'queued':case 'decision':case 'sending':
      tasks.push({id:calc,state:'waiting',holds:p.retain?lock:[],wait:{kind:'reply',key:review}})
      if(stage==='sending')tasks.push({id:review,state:'ready'})
      else if(stage==='decision')tasks.push({...person('decision'),holds:lock})
      else if(!p.available)tasks.push(person('availability'))
      else tasks.push({id:review,state:'waiting',wait:{kind:'resource',key:example.id}})
      break
    case 'deadline':tasks.push({id:calc,state:'interrupted'});break
    case 'interrupted':case 'escalate':
      tasks.push({id:calc,state:'interrupted'},{id:review,state:'completed'});break
    case 'completed':case 'recovered':
      tasks.push({id:calc,state:'completed'},{id:review,state:'completed'});break
  }
  const report=schedule({resources:lock,tasks})
  const holder=tasks.find(task=>task.holds?.includes(example.id))?.id??null
  const status=report.cycles.length?'cycle' as const:report.timeouts.length?'timeout' as const:
    stage==='queued'&&!report.next?'waiting' as const:stage
  const choices:Choice[]=[]
  if(status==='decision')choices.push('approve','refuse')
  else if(status==='interrupted')choices.push('reconcile')
  else if(report.next||status==='waiting')choices.push('step')
  const outcome=stage==='completed'||stage==='recovered'?answer:null
  const estimate=stage==='ready'||stage==='running'?null:example.estimates[p.workers]
  return {status,holder,report,choices,outcome,tasks,elapsed,ms:estimate?.time??null,memory:estimate?.memory??null}
}

// The record is purely simulated. Losing a reply never calls the reviewer again.
export function reconcile(record:unknown){
  if(record===null)return {answer:null,text:'ACL-1 denies access to the evidence APR-1 requires. Escalate to the control office.'}
  const receipt=Receipt.safeParse(record)
  if(!receipt.success)return {answer:null,text:'The record does not match this case, revision and reviewer. Escalate without repeating review.'}
  return {answer:receipt.data.answer,text:'Recovered one recorded decision for G7 · revision A. No repeat review.'}
}

export function execute(input:Plan,commands:Choice[]){
  const p=Plan.parse(input)
  // The longest possible path is delivery, loss and one record check.
  if(commands.length>7)throw Error('Handover event limit exceeded')
  const state:State={stage:'ready',elapsed:0,answer:null,record:null}
  const events:Event[]=[]
  for(const command of commands){
    const choice=Choice.parse(command)
    const before=snapshot(state,p)
    if(!before.choices.includes(choice))throw Error('Unavailable action at '+before.status)
    function emit(stage:Stage,actor:string,text:string){
      events.push({tick:events.length+1,cause:events.length,choice,actor,text})
      state.stage=stage
    }
    switch(before.status){
      case 'ready':emit('running','Calculation','Take the exclusive G7 lock.');break
      case 'running':{
        const estimate=example.estimates[p.workers]
        const late=estimate.time-example.budgetMs
        emit(late>0?'deadline':'prepared','Calculation',p.workers+' workers · '+estimate.time+' ms · '+estimate.memory+
          ' MiB. '+(late>0?'Missed by '+late+' ms. Release G7 and stop.':'Within the machine budget.'))
        break
      }
      case 'prepared':
        emit('queued','Calculation',(p.retain?'Hold G7 until the reply.':'Release G7 before waiting.')+
          ' Queue the case.'+(p.available?'':' Reviewer away.'));break
      case 'queued':emit('decision','Review','Take G7 and inspect the original evidence.');break
      case 'waiting':
        state.elapsed++
        emit('queued','Clock','Wait for the reviewer · '+state.elapsed+' of '+example.waitLimit+' intervals.');break
      case 'decision':
        if(choice!=='approve'&&choice!=='refuse')throw Error('A decision is required')
        state.answer=choice
        state.record=p.record==='restricted'?null:{
          id:example.id,revision:p.record==='wrong'?'B':example.revision,reviewer:example.reviewer,answer:choice
        }
        emit('sending',example.reviewer,(choice==='approve'?'Approve':'Refuse')+' G7 · A in the simulation. Release the lock.')
        break
      case 'sending':
        if(p.lost){
          state.answer=null
          emit('interrupted','Review','Reply lost. The calculation cannot confirm the outcome.')
        }else emit('completed','Review','Deliver the decision for this revision.')
        break
      case 'interrupted':{
        const result=reconcile(state.record)
        state.answer=result.answer
        emit(result.answer?'recovered':'escalate','Reconciliation',result.text)
        break
      }
      default:throw Error('Handover stopped')
    }
  }
  return {...snapshot(state,p),events}
}

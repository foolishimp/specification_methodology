import {z} from 'zod'

// One event, one local day and one observer. The caller binds the subject and
// supplies only permitted claims. No later report can fill a current gap.
const time=z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/)
const rule=z.enum(['immediate','recording'])
const report=z.strictObject({kind:z.enum(['event','record']),time,known:time,
  source:z.string().max(256).refine(s=>s.trim().length>0)})
const input=z.strictObject({format:z.literal('visibility/1'),now:time,rule,reports:z.array(report).max(64)})
export type VisibilityRule=z.infer<typeof rule>
type Report=z.infer<typeof report>
type Conflict='order'|'event'|'record'|'visibility'
type Comparison=
  |{status:'missing',needs:'event'|'record'}
  |{status:'conflict',reason:Conflict,reports:Report[]}
  |{status:'same',established:string,observed:string,expected:string}
  |{status:'different',established:string,observed:string,expected:string,first:string}

export function compareVisibility(data:unknown):Comparison{
  const result=input.safeParse(data)
  if(!result.success||result.data.reports.some(r=>r.time>result.data.now||r.known>result.data.now))
    throw Error('Invalid or unavailable visibility evidence.')
  const {reports,rule}=result.data
  const events=reports.filter(r=>r.kind==='event'),records=reports.filter(r=>r.kind==='record')
  const event=events[0],record=records[0]
  const conflict=(reason:Conflict):Comparison=>({status:'conflict',reason,reports})
  if(reports.some(r=>r.known<r.time))return conflict('order')
  if(events.some(r=>r.time!==event.time))return conflict('event')
  if(events.some(r=>r.known!==event.known))return conflict('visibility')
  if(records.some(r=>r.time!==record.time))return conflict('record')
  if(!event)return {status:'missing',needs:'event'}
  if(record&&record.time<event.time)return conflict('order')
  if(rule==='recording'&&!record)return {status:'missing',needs:'record'}

  const expected=rule==='immediate'?event.time:record.time
  const observed=event.known
  // The operator can see the transfer before learning of the service record.
  // Identical receipts only need to have been seen once.
  const received=rule==='recording'?records.map(r=>r.known).sort()[0]:observed
  const established=received>observed?received:observed
  return expected===observed?{status:'same',established,expected,observed}:
    {status:'different',first:expected<observed?expected:observed,established,expected,observed}
}

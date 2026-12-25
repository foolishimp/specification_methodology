import {z} from 'zod'

const name=z.string().trim().min(1).max(100)
const digest=z.string().regex(/^[0-9a-f]{64}$/)
const limit=64
export const Plan=z.strictObject({
  format:z.literal('queue/1'),review:digest,clock:z.literal('tick'),bound:z.int().min(1).max(limit),
  capacity:z.strictObject({unit:z.literal('concurrent slots'),value:z.int().min(1).max(32)}),
  active:name,waiting:name,authority:name,checker:name,
  sources:z.strictObject({check:name,standing:name,decide:name,finish:name,select:name})
}).refine(p=>p.active!==p.waiting,'A ticket cannot hold a slot and be queued at once.')
export type Plan=z.infer<typeof Plan>
export const Choice=z.enum(['step','withhold','accept','code','requirements','confirm'])
export type Choice=z.infer<typeof Choice>
const kind=z.enum(['checked','requested','withheld','accepted','completed','released','eligible',
  'code-edited','requirements-edited','confirmed'])
export const Event=z.strictObject({
  tick:z.int().positive(),cause:z.int().nonnegative(),kind,subject:name,actor:name,
  choice:Choice,source:name
})
export type Event=z.infer<typeof Event>
export const Run=z.strictObject({
  format:z.literal('simulation/1'),plan:Plan,
  implementation:z.strictObject({id:name,digest}),
  events:Event.array().max(limit)
})
export type Run=z.infer<typeof Run>
export type Runner={
  implementation:Run['implementation']
  next:(run:Run,choice:Choice)=>Event
  diagnose?:(run:Run)=>{remaining:number}
}

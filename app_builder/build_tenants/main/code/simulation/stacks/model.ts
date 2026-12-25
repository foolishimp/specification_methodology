import {z} from 'zod'
import {allocate} from './capacity.ts'
import sample from './node.json' with {type:'json'}

// Application binding. The two realisations share the same business inputs.
export const application={
  id:'G7.A.1000',operation:'map(calculatePayable)',owner:'Gas settlement',revision:'A',
  role:'Analyst',count:1000,order:'confirmation',clock:'logical',bound:5,
  terms:{cutoff:'16:00 UTC',fixing:'FX-01',calendar:'A',cents:425000,due:'Tue, 10 Mar'},
  limits:{workers:4,elapsed:1000,peak:12},approval:'Independent reviewer'
} as const

const fixed={contract:'g7.stack/1',workload:application.id,units:'ms/MiB/credits'} as const
const metric=z.number().finite().min(0).max(1e6)
const common={
  contract:z.literal(fixed.contract),workload:z.literal(fixed.workload),units:z.literal(fixed.units),
  revision:z.string().regex(/^[a-zA-Z0-9.-]{1,40}$/),credits:metric.nullable()
}
const Theory=z.strictObject({...common,kind:z.literal('theory'),workers:z.int().min(1).max(64),
  perTrade:metric.positive(),overhead:metric,shared:metric,perWorker:metric})
const label=z.string().trim().min(1).max(80).regex(/^[^\p{C}]+$/u)
const capacity=z.int().min(1).max(64)
export const Profile=z.strictObject({
  instanceType:label,instances:capacity,slots:capacity,region:label,software:label,
  revision:z.string().regex(/^[a-zA-Z0-9.-]{1,16}$/),source:label,date:z.iso.date(),
  perTrade:metric.positive(),overhead:metric,shared:metric,perWorker:metric,credits:metric.nullable()
}).refine(p=>p.instances*p.slots<=64,'At most 64 workers in this experiment')
export type Profile=z.infer<typeof Profile>
export function cloud(input:unknown){
  const p=Profile.parse(input)
  return {...fixed,kind:'ec2' as const,profile:p,revision:'EC2.'+p.revision,
    workers:p.instances*p.slots,perTrade:p.perTrade,overhead:p.overhead,
    shared:p.instances*p.shared,perWorker:p.perWorker,credits:p.credits}
}
const EC2=Theory.extend({kind:z.literal('ec2'),profile:Profile}).refine(s=>{
  const expected=cloud(s.profile)
  return s.workers===expected.workers&&s.shared===expected.shared&&s.perTrade===expected.perTrade&&
    s.perWorker===expected.perWorker&&s.revision===expected.revision&&s.overhead===expected.overhead&&s.credits===expected.credits
},'The derived capacity differs from the supplied profile')
const Sample=z.strictObject({...common,kind:z.literal('sample'),workers:z.literal(4),
  runtime:z.string().min(1),location:z.string().min(1),parallelism:z.int().positive(),
  scheduling:z.string().min(1),source:z.string().regex(/^[0-9a-f]{64}$/),
  observed:z.iso.datetime(),elapsed:metric.positive(),peak:metric.nullable(),rssKiB:z.int().positive(),
  durations:z.array(metric.positive()).length(4)
}).refine(p=>p.elapsed>=Math.max(...p.durations),'A worker outlasted the measured batch')
const Stack=z.discriminatedUnion('kind',[Theory,Sample,EC2])
export type Stack=z.infer<typeof Stack>
const base={...fixed,kind:'theory',perTrade:3,shared:4,perWorker:2,workers:4} as const
export const theory=[
  {...base,revision:'A.1',overhead:100,credits:4},
  {...base,revision:'B.1',overhead:200,credits:2}
] as const
export const local=Sample.parse(sample)
export const catalog={a:theory[0],b:theory[1],local}
export type Key=keyof typeof catalog

export function bind(input:unknown){
  const stack=Stack.parse(input)
  return {application,stack,resources:allocate({application,stack})}
}
export type Binding={application:typeof application,stack:Stack}

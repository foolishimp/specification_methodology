import { z } from 'zod'
import { baseline, Run, same } from './contracts.ts'
import { sameTrace } from './trade.ts'

// Only the reviewed original scenario is supported by this local target.
export const BaselineRun=Run.refine(r=>!r.fork&&r.observes===undefined&&same(r.plan,baseline)&&sameTrace(r),
  'Save the original G7 scenario before reviewing a test ticket.')
const token=z.string().trim().min(1).max(512)
export const Request=z.discriminatedUnion('action',[
  z.object({action:z.literal('inspect')}).strict(),
  z.object({action:z.literal('prepare'),run:BaselineRun}).strict(),
  z.object({action:z.literal('submit'),run:BaselineRun,token}).strict()
])
export type Request=z.infer<typeof Request>

export const Receipt=z.object({
  state:z.enum(['disabled','available','ready','blocked','submitted','unknown']),
  message:z.string().min(1).max(4096),target:z.string().min(1).max(4096).optional(),
  token:token.optional(),body:z.string().min(1).max(8192).optional(),
  ticket:z.string().min(1).max(4096).optional(),runId:Run.shape.id.optional()
}).strict()
export type Receipt=z.infer<typeof Receipt>

export function requestBody(run:Run):string {
  const {id}=BaselineRun.parse(run)
  return [
    'Implement the G7 gas settlement example for saved run '+id+' in the test sandbox.',
    'Use revision A of WM-01 through WM-08, including Price fixings A and Settlement calendar A.',
    'For buyer B at Henry Hub on 6 March 2026, share one delivery of 1,250 MMBtu. At 16:00 UTC use FX-01 at USD 3.40 per MMBtu from 15:55. Exclude the 16:05 correction. Propose USD 4,250.00 due Tuesday 10 March 2026.',
    'Use four service workers. For 1,000 cases the estimate is 850 ms and 12 MiB. Verify the 1,000 ms and 12 MiB limits by measurement.',
    'Release the case lock before handover. Require an authorised independent reviewer by 16:30 UTC, restrict queue access and retain the case revision, reviewer and decision.',
    'Recover a lost response by reading that decision once. Escalate denied access without repeating approval. Simulate all business effects. No payments.'
  ].join('\n')
}

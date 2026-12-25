// Explicit scenario inputs. This adapter needs no runner or rendering surface.
import {z} from 'zod'
import {builderPlan,sample} from './builder.ts'
import {Plan} from './contract.ts'

export const Settings=z.strictObject({slots:z.union([z.literal(1),z.literal(2)]),bound:Plan.shape.bound})
export function setupPlan(input:unknown):Plan{
  const {slots,bound}=Settings.parse(input)
  const p=builderPlan(sample)
  return Plan.parse({...p,bound,capacity:{...p.capacity,value:slots}})
}

import {sample} from '../builder.ts'
import {setupPlan} from '../parameters.ts'
import {append,create,restore,type Run} from '../history.ts'
import {current,legacy,inspect} from '../runner.ts'

// Compare only the first selection. Neither a pending result nor a later
// answer on the open track can become a decision in this experiment.
export function selection(source:Run,value:number|null){
  const {plan,implementation}=restore(source,setupPlan({slots:source.plan.capacity.value,bound:source.plan.bound}))
  if(value===null)return {known:false as const,missing:plan.sources.select.split('/')[0]+'/'+sample.capacity.item}
  if(value!==1&&value!==2)throw Error('Only the two recorded slot assumptions are available')
  const runner=implementation.id===legacy.implementation.id?legacy:current
  const trial=append(create({...plan,capacity:{...plan.capacity,value}},runner),'step')
  return {known:true as const,eligible:inspect(trial).eligible,trial}
}

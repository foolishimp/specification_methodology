import {readFileSync} from 'node:fs'
import {identity} from '../identity.mjs'
import {evaluate} from '../../trade.ts'
import {baseline} from '../../contracts.ts'
import {application,bind,local,theory} from './model.ts'
import {run} from './runner.ts'

export const stackPin=identity('G7.comparison@1',[
  'stacks/model.ts','stacks/capacity.ts','stacks/runner.ts','stacks/weights.ts','stacks/trial.ts','stacks/node.json',
  '../catalogue.ts'
])
export function checkStacks(){
  const pin=JSON.parse(readFileSync(new URL('./pin.json',import.meta.url)))
  const software=identity('G7.amount@A',['../contracts.ts','../trade.ts','stacks/observe.mjs'])
  if(software.digest!==local.source||pin.id!==stackPin.id||pin.digest!==stackPin.digest)
    throw Error('Check G7 stack evidence and rule revisions')
  for(const degraded of [false,true]){
    const g7=evaluate({...baseline,degraded})
    const {resources:r}=run(bind({...theory[0],workers:degraded?3:4}))
    const {terms}=application
    if(g7.amount!==terms.cents||g7.due!==terms.due||g7.selected!==terms.fixing||
      baseline.cutoff+' UTC'!==terms.cutoff||r.elapsed!==g7.time||r.peak!==g7.memory)
      throw Error('G7 input, calculation or budget drift')
  }
}

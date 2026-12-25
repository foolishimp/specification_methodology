import {baseline,pinFor} from '../../contracts.ts'
import {evaluate} from '../../trade.ts'
import {identity} from '../identity.mjs'
import {example} from './model.ts'
import pin from './pin.json' with {type:'json'}

export function checkHandover(){
  const digest=identity('handover@1',['schedule.ts','handover/model.ts','handover/player.ts'])
  if(pin.id!==digest.id||pin.digest!==digest.digest)throw Error('Check the exact G7 handover rule revision.')
  for(const degraded of [false,true]){
    const run=evaluate({...baseline,degraded})
    const estimate=example.estimates[run.workers]
    if(!run.ready||!estimate||run.time!==estimate.time||run.memory!==estimate.memory||
      baseline.cutoff!==example.cutoff||run.due!==example.due||run.amount!==example.amount||
      pinFor(baseline,'case').rev!==example.revision||run.selected!==example.fixing)
      throw Error('Check the G7 preparation and capacity assumptions.')
  }
}

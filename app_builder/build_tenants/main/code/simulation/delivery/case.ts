import type {Review} from '../../executive/review.ts'
import {findItem,Model,type Ref} from '../../projects/model.ts'

const item=(model:string,id:string,time:string,evidence:string)=>({model,revision:'1',item:id,time,evidence})
// Only these five facts travel with the stand-alone case. Never infer dates
// from matching titles or substitute another model revision.
export const source={
  finish:item('oil-terminal','finish','17:55','Synthetic jetty log · 42'),
  entry:item('oil-log','entry','18:07','Synthetic entry receipt · 42'),
  accepted:item('oil-log','accepted','18:15','Synthetic review receipt · 42'),
  early:item('oil-log','early','17:57','Synthetic scenario · early entry'),
  cutoff:item('oil-deal','cutoff','18:00','Synthetic deal sheet · 42')
}

export function extract(input:unknown){
  const models=Model.array().parse(input)
  for(const pin of Object.values(source)){
    const record=findItem(models,pin)
    const notes=record?.evidence.filter(row=>row.source===pin.evidence)
    if(record?.basis!=='assumed'||notes?.length!==1||!notes[0].detail.startsWith(pin.time+' · '))
      throw Error('Recheck the Shipment 42 input '+pin.model+'@'+pin.revision+'/'+pin.item)
  }
  return structuredClone(source)
}

// The host has already verified the full review. The proposal supplies roles
// and operations only. The separately checked example supplies the clock.
const reviews=new Set([
  'ad8fda33209e025e372821dd9769f877a74fb10bdcafa705e5678518b5454ae4',
  'fe4ff2d7e746e7eaba12fc52ba7124c55a2539e5d161d1b3aa5bb2f7c86de9db',
  '36f058bb01a06b988b7b5ee18dc60b748649dad3397fe561431458443a8e543f'
])
export function binding(r:Review){
  function has(step:string,kind:string,item:string){
    const matches=(p:Ref)=>p.model==='oil-delivery'&&p.revision==='1'&&p.item===item
    const ref=r.brief.steps.find(s=>s.id===step&&s.kind===kind)?.sources.find(matches)
    return !!ref&&!!findItem(r.models,ref)
  }
  return r.brief.id==='delivery-review'&&reviews.has(r.id)&&has('ship','mixed','acceptance')&&has('observe','human','deadline')
}

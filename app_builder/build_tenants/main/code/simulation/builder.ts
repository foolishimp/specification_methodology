// The enclosing review surface verifies the packet before calling extract.
// Only this adapter knows which evidence supplies the queue's operations.
import type {Review} from '../executive/review.ts'
import {findItem,findModel,key,type Ref} from '../projects/model.ts'
import {Plan} from './contract.ts'

function binding(kind:string,owner:string,model:string,item:string){
  return {kind,owner,source:{model,revision:'1',item}}
}

// Reproducible slice of the inducted review. The limit is an explicit assumption.
export const sample={
  review:'c8f40b2e77c48dff171dfeb48f9ccbd3d169f963f7638643706e4a2f05ed650a',
  bindings:{
    select:binding('program','Builder · ticket selection','builder-observations','capacity'),
    agree:binding('human','Product owner','builder-observations','standing'),
    evaluate:binding('mixed','Evaluator and Builder','builder-observations','progress'),
    accept:binding('human','Product owner','builder-flows','REQ-FLOW-006'),
    merge:binding('program','Builder · integration','builder-flows','REQ-FLOW-008')
  },
  capacity:{item:'first-build',value:1,unit:'concurrent slots'}
}

export function extract(review:Review):typeof sample{
  if(review.id!==sample.review||review.brief.id!=='stdo-builder'||review.brief.revision!=='2')
    throw Error('This scenario needs the original Builder review.')
  function read(id:keyof typeof sample.bindings){
    const step=review.brief.steps.find(s=>s.id===id)
    const source=step?.sources.find(r=>key(r)===key(sample.bindings[id].source))
    const item=source&&findItem(review.models,source)
    if(!step||!source||!item||item.basis==='unknown')throw Error('Missing evidence for '+id)
    return {kind:step.kind,owner:step.owner,source}
  }
  const select=read('select'),model=findModel(review.models,select.source)
  const capacity=model?.links.find(l=>l.from===select.source.item&&l.kind==='input'&&l.input==='test-limit')?.to
  if(!capacity||key(capacity)!==key({...select.source,item:sample.capacity.item})||
    findItem(review.models,capacity)?.basis!=='assumed')throw Error('Missing capacity assumption')
  return {review:review.id,bindings:{select,agree:read('agree'),evaluate:read('evaluate'),
    accept:read('accept'),merge:read('merge')},capacity:{...sample.capacity,item:capacity.item}}
}

const reference=(r:Ref)=>r.model+'@'+r.revision+'/'+r.item
export function builderPlan(input:typeof sample):Plan{
  const {review,bindings:b,capacity}=input
  if(review!==sample.review)throw Error('Unrecognised review revision')
  for(const id of Object.keys(sample.bindings) as (keyof typeof b)[]){
    const expected=sample.bindings[id],given=b[id]
    if(!given||expected.kind!==given.kind||expected.owner!==given.owner||key(expected.source)!==key(given.source))
      throw Error('Incompatible binding for '+id)
  }
  if(capacity?.item!==sample.capacity.item||capacity.value!==sample.capacity.value||capacity.unit!==sample.capacity.unit)
    throw Error('Missing or incompatible capacity. Bind a number of concurrent slots.')
  return Plan.parse({format:'queue/1',review,clock:'tick',bound:24,
    capacity:{value:capacity.value,unit:capacity.unit},active:'A',waiting:'B',
    authority:b.accept.owner,checker:b.evaluate.owner,sources:{
      select:reference(b.select.source),standing:reference(b.agree.source),check:reference(b.evaluate.source),
      decide:reference(b.accept.source),finish:reference(b.merge.source)
    }})
}

import {z} from 'zod'
import {pathToFileURL} from 'node:url'
import {join} from 'node:path'
import {stage} from '../../one-world/stage.mjs'

// Load the checked T-032 implementation with its original imports. The staged
// files are needed only for module loading. No writes into the frozen study.
const staged=await stage()
const base=pathToFileURL(join(staged.tenant,'code/simulation/continuous/platform/'))
async function platform() {
  try {
    const {FORMAT,read}=await import(new URL('index.ts',base))
    const {validateReply}=await import(new URL('reader.ts',base))
    return {FORMAT,read,validateReply}
  } finally {await staged.close()}
}
const native=await platform()
const coord=z.int().min(-1e6).max(1e6), extent=z.int().min(1).max(8)
export const intent=z.strictObject({
  id:z.string().regex(/^[a-zA-Z0-9_-]{1,48}$/),
  position:z.union([z.null(),z.literal('latest'),z.int().min(0)]),
  before:z.int().min(1).optional(),
  window:z.strictObject({x:coord,y:coord,w:extent,h:extent,offset:z.int().min(0).optional(),
    target:z.string().min(1).max(160).optional(),revision:z.string().regex(/^[a-f0-9]{64}$/).optional()}),
  budget:z.strictObject({items:z.int().min(1).max(16),bytes:z.int().min(1024).max(12288)})
    .default({items:16,bytes:12288})
})

// Window and budget are local additions. The v3 procedure receives its own
// exact question. The saved position, clock and index come from one commit.
export function read({format,history,question,request,grant}) {
  const {window,budget,before,...q}=question
  const {history:prefix,index,status}=history
  if(before!==undefined&&(!history.page||!Number.isSafeInteger(q.position)))throw Error('Pin a position first')
  const page=history.page?.(before)
  const block=page?{...prefix,events:page.events}:prefix
  const out=native.read({format,history:block,question:q,request,grant})
  const answer=native.validateReply(out,{question:q,request},grant)
  answer.question={...q,window,budget}
  if(page){
    if(before!==undefined)answer.question.before=before
    for(const e of answer.facts)e.order+=page.start
    answer.page={start:page.start,end:page.end,earlier:page.start||null,
      complete:page.start===0&&page.end===prefix.through}
  }
  answer.revision=index.revision
  if(status)answer.status=structuredClone(status)
  answer.view=structuredClone(index.query(window,budget))
  const message={format,reply:{request:out.reply.request,answer}}
  const fits=()=>Buffer.byteLength(JSON.stringify(message))<=budget.bytes
  // Trim the oldest events before sacrificing the requested spatial detail.
  while(page && !fits() && answer.facts.length>1){
    answer.facts.shift()
    answer.page.earlier=++answer.page.start
    answer.page.complete=false
  }
  if(!fits() && !window.target && window.offset===undefined && answer.view.items.length>1){
    const {x,y,w,h}=window
    const count=answer.view.items.reduce((sum,p)=>sum+(answer.view.kind==='summary'?p.count:1),0)
    answer.view={kind:'summary',crowded:true,items:[{x,y,w,h,count}]}
  }
  if(!fits())throw Error('Reply exceeds budget')
  return message
}

export function bind(source) {
  let epoch=0
  const make=active=>({...source.root,role:'record',caller:'local',active,id:'local-'+epoch})
  let grant=make(true)
  function observe(input) {
    if(!grant.active)throw Error('Inactive grant')
    const {id,position,window,budget,before}=intent.parse(input)
    const history=source.at(position)
    const minute=history.history.through??null
    const question={...source.root,role:'record',position,effective:minute,known:minute,window,budget,before}
    const request={id,caller:grant.caller,grant:grant.id}
    return read({format:native.FORMAT,history,question,request,grant})
  }
  return {
    // The reader never supplies or changes its grant.
    observe,
    async deliver(input,wait) {
      const issued=grant
      if(!issued.active)throw Error('Inactive grant')
      if(wait)await wait
      if(issued!==grant)throw Error('Grant changed')
      return observe(input)
    },
    replace(active){epoch++;grant=make(active)}
  }
}

import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {readHistory,readJson,readPacket} from '../files.mjs'
import {verifyIntake} from '../builder.mjs'
import {correct,currentPacket,selectReview,startHistory} from '../history.ts'
import {makeReview,verifyPacket} from '../review.ts'
import {findItem,findModel} from '../../projects/model.ts'

// The operator chooses the only read paths, before waiting for client messages.
export async function selected({packet,history,expect,receipt,ticket,'expect-history':digest}){
  if(Boolean(packet)===Boolean(history)||digest&&!history||Boolean(receipt)!==Boolean(ticket))
    throw Error('Choose one subject and optionally both intake files.')
  const file=history&&await readHistory(history,digest)
  const input=file?currentPacket(file.history):await readPacket(packet)
  if(expect&&expect!==input.review.id)throw Error('Open the expected revision.')
  let evidence
  if(receipt){
    const record=readJson(receipt)
    const target=file?currentPacket(selectReview(file.history,record.review)):input
    evidence=await verifyIntake(target,record,readFileSync(ticket))
  }
  return open(input,file?.history,evidence)
}

export const sample=dir=>selected({packet:join(dir,'review.json'),
  receipt:join(dir,'receipt.json'),ticket:join(dir,'ticket.md')})

export async function session(input){
  return open(await verifyPacket(input))
}

async function open(initial,loaded,evidence){
  const root=initial.review.id
  const revisions=new Map([[root,initial]])
  const histories=new Map()
  const issued=new Map()
  if(loaded){
    for(const {id} of loaded.reviews)revisions.set(id,currentPacket(selectReview(loaded,id)))
    histories.set(initial.review.brief.id,loaded)
  }else if(!initial.previous?.previous){
    histories.set(initial.review.brief.id,await startHistory(initial))
  }

  function read(expected=root){
    const packet=revisions.get(expected)
    if(!packet)throw Error('Unknown review ID in this session. Read the selected review first.')
    const {id,brief}=packet.review
    const identity={review:id,revision:brief.revision}
    const intake=evidence?.review===id?{...identity,status:'observed',ticket:evidence.ticket}:{...identity,status:'unavailable'}
    return {id,packet,intake}
  }
  function step({expected,step}){
    const {packet,id}=read(expected)
    const {models,brief}=packet.review
    const current=brief.steps.find(s=>s.id===step)
    if(!current)throw Error('No such step in this review.')
    const sourceDetails=current.sources.map(ref=>{
      const item=findItem(models,ref),{owner}=findModel(models,ref)
      return {ref,owner,title:item.title,summary:item.summary,basis:item.basis,evidence:item.evidence}
    })
    return {id,revision:brief.revision,step:current,sourceDetails}
  }
  function history({expected,step}){
    const h=histories.get(read(expected).packet.review.brief.id)
    if(!h)throw Error('Earlier ancestors missing. Open the full history to continue.')
    const id=expected??h.current
    return selectReview(h,id,step===undefined&&id===h.current?h.step:step)
  }
  function retain(h){
    const packet=currentPacket(h)
    histories.set(packet.review.brief.id,h)
    revisions.set(h.current,packet)
    return read(h.current)
  }
  async function propose(change){
    const {expected,step,revision,feedback,action}=change
    const key=JSON.stringify([expected,step,revision,feedback,action])
    if(issued.has(key))return read(issued.get(key))
    const id=read(expected).packet.review.brief.id
    const before=histories.get(id)
    const result=await correct(history({expected,step}),change)
    // Another call may have published a sibling while the digests were checked.
    if(histories.get(id)!==before)throw Error('History changed. Read it again.')
    issued.set(key,result.current)
    return retain(result)
  }
  async function create({brief}){
    const review=await makeReview(brief,initial.review.models.slice(1))
    const h=await startHistory({review,previous:null})
    if(histories.has(brief.id)||brief.id===initial.review.brief.id)
      throw Error('Use a new proposal ID or correct the existing proposal.')
    return retain(h)
  }
  const complete=id=>histories.has(read(id).packet.review.brief.id)
  return {read,step,propose,create,history,complete}
}

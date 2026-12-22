import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {readJson,readPacket} from '../files.mjs'
import {verifyIntake} from '../builder.mjs'
import {makeReview,verifyPacket} from '../review.ts'
import {findItem,findModel} from '../../projects/model.ts'

// The operator chooses the only read paths, before waiting for client messages.
export async function selected({packet,expect,receipt,ticket}){
  if(!packet||Boolean(receipt)!==Boolean(ticket))throw Error('Expected a packet and optionally both intake files.')
  const input=await readPacket(packet,expect)
  const evidence=receipt?await verifyIntake(input,readJson(receipt),readFileSync(ticket)):null
  return session(input,evidence?.ticket)
}

export const sample=dir=>selected({packet:join(dir,'review.json'),
  receipt:join(dir,'receipt.json'),ticket:join(dir,'ticket.md')})

export async function session(input,ticket){
  const initial=await verifyPacket(input)
  const root=initial.review.id
  const revisions=new Map([[root,initial]])
  function read(expected=root){
    const packet=revisions.get(expected)
    if(!packet)throw Error('Unknown review ID in this session. Read the selected review first.')
    const {id,brief}=packet.review
    const identity={review:id,revision:brief.revision}
    const intake=ticket&&id===root?{...identity,status:'observed',ticket}:{...identity,status:'unavailable'}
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
  function retain(review,previous){
    for(const {review:prior} of revisions.values()){
      if(prior.id===review.id)return read(review.id)
      if(prior.project.id===review.project.id)throw Error('That revision already has different content.')
    }
    revisions.set(review.id,{review,previous})
    return read(review.id)
  }
  async function propose({expected,step:target,feedback,revision,action}){
    const previous=read(expected).packet.review
    const current=step({expected,step:target}).step
    if(current.action===action)throw Error('The replacement action has not changed.')
    const steps=previous.brief.steps.map(s=>s===current?{...s,action}:s)
    const next=await makeReview({...previous.brief,steps,revision,feedback},previous.models.slice(1),previous,initial.previous?[initial.previous]:[])
    return retain(next,previous)
  }
  async function create({brief}){
    if([...revisions.values()].some(p=>p.review.brief.id===brief.id))
      throw Error('Use a new proposal ID or correct a named step.')
    return retain(await makeReview(brief,initial.review.models.slice(1)),null)
  }
  return {read,step,propose,create}
}

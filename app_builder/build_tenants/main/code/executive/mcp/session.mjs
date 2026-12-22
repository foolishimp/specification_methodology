import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {readHistory,readJson,readPacket,readProject} from '../files.mjs'
import {verifyIntake} from '../builder.mjs'
import {correct,currentPacket,selectReview,startHistory} from '../history.ts'
import {refine} from '../refine.ts'
import {activeHistory,addApplication,focusApplication,projectIndex,replaceApplication,selectApp,sources} from '../project.ts'
import {makeReview,verifyPacket} from '../review.ts'
import {findItem,findModel} from '../../projects/model.ts'
import {begin,choices,openPlace,savePlace,update} from '../trace/trace.ts'

// The operator chooses the only read paths, before waiting for client messages.
export async function selected({packet,history,project,app,expect,receipt,ticket,
    'expect-history':historyDigest,'expect-project':projectDigest}){
  if([packet,history,project].filter(Boolean).length!==1||historyDigest&&!history||
    (app||projectDigest)&&!project||Boolean(receipt)!==Boolean(ticket))
    throw Error('Choose one subject and optionally both intake files.')
  let workspace=project&&(await readProject(project,projectDigest)).workspace
  if(app)workspace=selectApp(workspace,app)
  const loaded=workspace?activeHistory(workspace):history&&(await readHistory(history,historyDigest)).history
  const input=packet?await readPacket(packet):loaded&&currentPacket(loaded)
  if(expect&&expect!==input?.review.id)throw Error('Open the expected revision.')
  let evidence
  if(receipt){
    const record=readJson(receipt)
    const h=workspace?workspace.applications.find(a=>a.reviews.some(r=>r.id===record.review)):loaded
    if(!packet&&!h)throw Error('Missing receipt subject.')
    const target=h?currentPacket(selectReview(h,record.review)):input
    evidence=await verifyIntake(target,record,readFileSync(ticket))
  }
  return open(input,loaded,evidence,workspace)
}

export const sample=dir=>selected({packet:join(dir,'review.json'),
  receipt:join(dir,'receipt.json'),ticket:join(dir,'ticket.md')})

export async function session(input){
  return open(await verifyPacket(input))
}

async function open(initial,loaded,evidence,workspace){
  const revisions=new Map(),histories=new Map(),issued=new Map()
  function remember(h){
    const packet=currentPacket(h)
    histories.set(packet.review.brief.id,h)
    revisions.set(h.current,packet)
  }
  if(workspace||loaded){
    for(const h of workspace?.applications??[loaded]){
      remember(h)
      for(const {id} of h.reviews)revisions.set(id,currentPacket(selectReview(h,id)))
    }
  }else{
    revisions.set(initial.review.id,initial)
    if(!initial.previous?.previous)remember(await startHistory(initial))
  }

  function read(expected,app){
    const selected=workspace?activeHistory(app?selectApp(workspace,app):workspace)?.current:initial.review.id
    const packet=revisions.get(expected??selected)
    if(!packet||app&&packet.review.brief.id!==app)throw Error('Unknown review in this selection.')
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
  // Each call has a fresh, isolated context. No trace action publishes workspace state.
  function trace({app,expected,step=null,place,route=[],queue=[],action}){
    const {packet:{review}}=read(expected,app)
    let t=place===undefined?begin(review,step):openPlace(review,step,place)
    function inspect(a){
      t=update(t,{...a,via:'assistant'})
      if(t.error)throw Error(t.error)
    }
    if(action)inspect({type:action})
    for(const key of route)inspect({type:'visit',key})
    for(const key of queue)inspect({type:'append',key})
    const {selection}=t.project.view
    const item=selection&&findItem(review.models,selection)
    return {id:review.id,app,revision:review.brief.revision,step,selection,item,
      choices:choices(t),queue:t.queue,place:savePlace(t)}
  }
  function history({expected,app,step}){
    const h=histories.get(read(expected,app).packet.review.brief.id)
    if(!h)throw Error('Earlier ancestors missing. Open the full history to continue.')
    const id=expected??h.current
    return selectReview(h,id,step===undefined&&id===h.current?h.step:step)
  }
  function exportProject(args){
    if(!Object.keys(args).length)return workspace
    const h=history(args)
    return focusApplication(selectApp(workspace,h.reviews[0].brief.id),h)
  }

  // An asynchronous verification may finish after another tool call. Publish
  // all retained state together, or keep the newer work and request readback.
  async function publish(h,before,parent){
    const id=h.reviews[0].brief.id
    const next=before&&(parent?await replaceApplication(selectApp(before,id),h):await addApplication(before,h))
    if(before!==workspace||histories.get(id)!==parent)throw Error('History changed. Read it again.')
    workspace=next
    remember(workspace?activeHistory(workspace):h)
    return read(h.current)
  }
  async function propose(change){
    const {expected,step,revision,feedback,action}=change
    const key=JSON.stringify([expected,step,revision,feedback,action])
    if(issued.has(key))return read(issued.get(key))
    const before=workspace,parent=histories.get(read(expected).packet.review.brief.id)
    const h=await correct(history({expected,step}),change)
    const result=await publish(h,before,parent)
    issued.set(key,result.id)
    return result
  }
  async function create({brief}){
    if(histories.has(brief.id)||brief.id===initial?.review.brief.id)
      throw Error('Use a new proposal ID or correct the existing proposal.')
    const before=workspace
    const models=before?sources(before).map(s=>s.model):initial.review.models.slice(1)
    const review=await makeReview(brief,models)
    return publish(await startHistory({review,previous:null}),before)
  }
  async function revise({expected,brief}){
    const id=read(expected).packet.review.brief.id
    const before=workspace,parent=histories.get(id)
    const h=await refine(selectApp(before,id),expected,brief)
    return publish(h,before,parent)
  }
  const complete=id=>histories.has(read(id).packet.review.brief.id)
  return {read,step,propose,create,history,complete,
    ...workspace?{project:()=>projectIndex(workspace),exportProject,revise,trace}:{}}
}

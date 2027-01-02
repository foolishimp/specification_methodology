import assert from 'node:assert/strict'
import {test} from 'node:test'
import {compareReviews, makeReview, proposalText, verifyPacket, verifyReview, type Brief} from '../code/executive/review.ts'
import {Model, findItem, key, pin} from '../code/projects/model.ts'
import {connections, gaps, Project, search} from '../code/projects/state.ts'
import {choices,begin} from '../code/projects/play/route.ts'

const input={model:'claims',revision:'A',item:'permit'}
const backing={model:'gallery',revision:'8',item:'permit'}
function model(id:string,revision:string):Model{
  return {format:'multiverse.model/1',id,revision,title:'Permission',owner:'Curator',summary:'One source',
    items:[{id:'permit',title:'Permission',kind:'Record',basis:'observed',summary:'Check custody.',evidence:[]}],links:[]}
}
const supporting=model('gallery','8')
const rule=model('claims','A')
rule.items[0].basis='derived'
rule.items[0].requires=['loan']
rule.links.push({from:'permit',kind:'input',label:'checks',input:'loan',to:backing})
const models=[rule,supporting,model('gallery','9')]
const brief:Brief={
  id:'gallery',revision:'1',title:'Show a loan',request:'  Which vase?\nKeep the label.  ',
  interpretation:'Confirm permission before display.',outcome:'A documented choice.',
  questions:['Who checks the light?'],assumptions:['The label is intact.'],
  constraints:['Do not move it.'],checks:['Trace both custodians.'],proposal:'Show a case beside the vase.',
  steps:[
    {id:'read',title:'Read the label',kind:'human',owner:'Curator',action:'Inspect it.',sources:[input]},
    {id:'match',title:'Match the ID',kind:'program',owner:'Registry',action:'Find the ID.',sources:[backing]},
    {id:'check',title:'Review',kind:'mixed',owner:'Keeper',action:'Ask for evidence.',sources:[]}
  ]
}
const next={...brief,revision:'2',feedback:'Keep both claims.',constraints:['Keep each claim visible.']}
test('One exact reading route with native source references and independent copies', async()=>{
  const snapshot=structuredClone({models,brief})
  const review=await makeReview(brief,models)
  assert.deepEqual({models,brief},snapshot)
  assert.deepEqual(await makeReview(brief,models.toReversed()),review)
  assert.equal(review.previous,null)
  assert.match(review.id,/^[a-f0-9]{64}$/)
  const {project,models:all}=review
  Project.parse(project)
  Model.array().parse(all)
  assert.equal(all.length,3)
  assert.deepEqual(all.slice(1).map(pin),[pin(rule),pin(supporting)])
  assert.deepEqual(project.trail.map(v=>v.selection?.item),['read','match','check'])
  assert.equal(project.view.selection?.item,'outcome')
  const origin=project.trail[0].selection!
  assert.equal(findItem(all,origin)?.basis,'interpreted')
  assert.equal(connections(project,all,origin).some(c=>key(c.ref)===key(input)),true)
  assert.deepEqual(gaps(project,all,origin),[])
  assert.ok(choices(begin(project),all).some(c=>c.recorded))
  assert.ok(search(project,all,'Keeper').length)
  assert.equal(await verifyReview(review).then(r=>r.id),review.id)
  const text=proposalText(review)
  for(const part of [brief.request,brief.proposal,brief.questions[0],review.id,'backlog','Registry','claims','A','permit'])assert.ok(text.includes(part),part)
  assert.equal(text.trimEnd()+'\n',text)
})
test('A proposed requirement can precede a procedure or publication',async()=>{
  const a=await makeReview({...brief,steps:[],checks:[],constraints:[]},[])
  assert.equal(a.models.length,1)
  assert.equal(a.project.trail.length,0)
  assert.equal(a.project.view.selection!.item,'outcome')
  assert.deepEqual((await verifyPacket({review:a,previous:null})).review,a)
})
test('A revision keeps the request, carries exact feedback and compares against its own parent only',async()=>{
  const first=await makeReview(brief,models)
  const before=structuredClone(first)
  const second=await makeReview(next,models,first)
  assert.deepEqual(first,before)
  assert.equal(second.previous,first.id)
  assert.notEqual(second.id,first.id)
  assert.notEqual(second.project.id,first.project.id)
  assert.match(compareReviews(first,second).join(' '),/constraint/i)
  assert.ok(proposalText(second).includes(next.feedback))
  assert.ok(proposalText(second).includes(first.id))
  assert.deepEqual(await verifyPacket({review:second,previous:first}),{review:second,previous:first})
  const alternate=await makeReview({...brief,proposal:'Try a different route.'},models)
  assert.throws(()=>compareReviews(alternate,second),/parent|previous|predecessor/i)
  for(const previous of [null,alternate,second])await assert.rejects(verifyPacket({review:second,previous}))
  await assert.rejects(verifyPacket({review:first,previous:first}))
  for(const change of [{id:'other'},{revision:'1'},{feedback:undefined},{request:'Reworded'}])
    await assert.rejects(makeReview({...next,...change},models,first))
  await assert.rejects(makeReview(next,models))
})
test('Missing or changed support, name collisions and ambiguous input fail before projection',async()=>{
  const first=await makeReview(brief,models)
  for(const supplied of [[rule],[supporting],[rule,supporting,supporting],[rule,models[2]],[
    rule,{...supporting,items:[]}
  ]])await assert.rejects(makeReview(brief,supplied))
  const drift={...supporting,owner:'Someone else'}
  await assert.rejects(makeReview(next,[rule,drift],first),/changed|revision|conflict/i)
  for(const changes of [{id:'outcome'},{id:'read'},{action:' '},{sources:[input,input]}])
    await assert.rejects(makeReview({...brief,steps:[brief.steps[0],{...brief.steps[1],...changes}]},models))
})
test('Review digest covers exact proposal, generated route, source bytes, limits and parent',async()=>{
  const review=await makeReview(brief,models)
  for(const mutate of [
    (r:typeof review)=>r.brief.checks.push('extra'),
    (r:typeof review)=>r.models[1].owner='New owner',
    (r:typeof review)=>r.project.trail.reverse(),
    (r:typeof review)=>r.id='1'.repeat(64),
    (r:typeof review)=>r.models.pop(),
    (r:typeof review)=>r.models[0].links.splice(0,1),
    (r:typeof review)=>r.previous='0'.repeat(64)
  ]){
    const changed=structuredClone(review)
    mutate(changed)
    await assert.rejects(verifyReview(changed))
  }
  await assert.rejects(verifyReview({...review,approved:true}))
})

test('Retained history rejects reused native identity even if a competing packet verifies in isolation',async()=>{
  const a=await makeReview(brief,models)
  const b=await makeReview(next,models,a)
  const repeat={...next,revision:a.brief.revision,proposal:'A different choice.'}
  const incompatible=await makeReview(repeat,models,b)
  assert.equal(incompatible.project.id,a.project.id)
  assert.notEqual(incompatible.id,a.id)
  await assert.rejects(verifyPacket({review:incompatible,previous:b},[a]),/revision/i)
  await assert.rejects(makeReview(repeat,models,b,[a]),/revision/i)
  assert.deepEqual((await verifyPacket({review:b,previous:a},[a,b])).review,b)
})

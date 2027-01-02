import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {makeReview,verifyPacket} from '../code/executive/review.ts'
import {clearFeedback,correct,currentPacket,draftFeedback,selectReview,startHistory,verifyHistory} from '../code/executive/history.ts'

const sample=JSON.parse(readFileSync(new URL('../../../examples/embedding/review.json',import.meta.url),'utf8'))
const original=sample.review.id
const note={expected:original,revision:'2',step:'embed',feedback:'  Keep it here.\nKeep my words.  ',action:'Show the proposal here.'}
const next={...note,revision:'side',step:null,feedback:'A second proposal.',action:'Offer a second design.'}

test('Restart on a different branch with the first note and its exact target intact',async()=>{
  const start=await startHistory(sample)
  const second=await correct(start,note)
  const old=selectReview(second,original)
  const marked=draftFeedback(old,null,next.feedback,next.action,next.revision)
  const pending=selectReview(marked,second.current,'read')
  const moved=await verifyHistory(JSON.parse(JSON.stringify(pending)))
  assert.deepEqual(moved.pending,next)
  assert.equal(moved.current,second.current)
  assert.equal(moved.step,'read')
  await assert.rejects(correct(moved,{...next,expected:moved.current}))
  const back=selectReview(moved,original)
  await assert.rejects(correct(back,{...next,feedback:'Reworded'}))
  await assert.rejects(correct(back,{...next,step:'embed'}))
  assert.deepEqual(clearFeedback(back),old)
  const third=await correct(back,next)
  const restored=await verifyHistory(third)
  assert.equal(restored.pending,null)
  assert.equal(restored.step,null)
  assert.notEqual(restored.current,second.current)
  assert.equal(restored.reviews.length,3)
  assert.deepEqual(restored.reviews.map(r=>r.previous),[null,original,original])
  assert.deepEqual(currentPacket(restored).review.brief,{...sample.review.brief,revision:'side',feedback:next.feedback,proposal:next.action})
  assert.deepEqual(currentPacket(selectReview(restored,original)),sample)
  const middle=currentPacket(selectReview(restored,second.current))
  assert.equal(middle.review.brief.feedback,note.feedback)
  assert.equal(middle.review.brief.steps.find(s=>s.id===note.step)?.action,note.action)
  assert.deepEqual(middle.previous,sample.review)
  assert.deepEqual(start,await startHistory(sample))
  assert.deepEqual(currentPacket(await startHistory(middle)),middle)
  await assert.rejects(correct(restored,{...note,expected:third.current,action:'Another action.'}))
})

test('Check every branch, parent, source, revision label and pointer before adopting history',async()=>{
  const second=await correct(await startHistory(sample),note)
  const h=await correct(selectReview(second,original),next)
  const other=await makeReview({id:'museum',revision:'1',title:'Map',request:'Which map?',interpretation:'Choose one.',
    outcome:'An exhibit',proposal:'Display a map.',steps:[],checks:[],questions:[],constraints:[]})
  const [first,left,right]=h.reviews
  const conflicting=await makeReview({...left.brief,feedback:'Another note.'},left.models.slice(1),first)
  const later=await correct(second,{...note,expected:left.id,revision:'3',action:'Use a side panel.'})
  const leaf=currentPacket(later)
  assert.deepEqual(await verifyPacket(leaf),leaf)
  await assert.rejects(startHistory(leaf),/ancestor|predecessor|parent/i)
  for(const reviews of [[],[left],[first,other],[first,left,left],[first,leaf.review],[first,left,conflicting],
    [first,{...left,previous:right.id},right],[first,{...left,previous:left.id},right]])
    await assert.rejects(verifyHistory({...h,reviews}))
  for(const bad of [{format:'multiverse.history/2'},{current:'gone'},{step:'missing'},{ticket:{lane:'backlog'}},
    {pending:{...note,expected:other.id}},{pending:{...note,step:'removed'}}])
    await assert.rejects(verifyHistory({...h,...bad}))
  const corrupted=structuredClone(h)
  corrupted.reviews[1].models[1].owner='Unexpected'
  await assert.rejects(verifyHistory(corrupted))
  assert.throws(()=>selectReview(h,other.id))
  assert.throws(()=>draftFeedback(h,'removed','No step'))
  assert.deepEqual(h,await verifyHistory(h))
})

test('Two individually valid siblings cannot supply different content for one source revision',async()=>{
  const brief={id:'garden',revision:'r',title:'Garden',request:'What flowers?',interpretation:'Choose flowers.',
    outcome:'A garden',proposal:'Prepare a choice.',steps:[],checks:[],questions:[],constraints:[]}
  const root=await makeReview(brief)
  const child=(revision:string,owner:string)=>makeReview({...brief,feedback:'Use a source.',revision,steps:[
    {id:'pick',title:'Pick',action:'Choose a packet.',owner,kind:'human',sources:[{model:'seed',revision:'8',item:'offer'}]}
  ]},[{format:'multiverse.model/1',id:'seed',revision:'8',title:'Seed',owner,summary:'Stock',links:[],
    items:[{id:'offer',title:'Offer',kind:'Choice',summary:'Available',basis:'observed',evidence:[]}]}],root)
  const left=await child('l','Anna'), right=await child('r2','Ben')
  const initial=await startHistory({review:left,previous:root})
  await assert.rejects(verifyHistory({...initial,reviews:[root,left,right]}),/source|revision/i)
  const fresh=await startHistory({review:root,previous:null})
  const whole=await correct(fresh,{...next,expected:root.id})
  assert.equal(whole.reviews.length,2)
  assert.equal(currentPacket(whole).review.brief.steps.length,0)
})

test('The reference host can open the proposal that requested continuation in the earlier candidate',async()=>{
  const {examples}=await import('../code/executive/mcp/demo.mjs')
  const results=await examples()
  const data=results[2]?.structuredContent
  assert.equal(data?.id,'5ed3f4e0d91cb871a8dcb824c1bf5f8fa5ac0431a868b7a0faf4326f2fc9c65f')
  assert.equal(data.intake.status,'unavailable')
  assert.equal((await startHistory(data.packet)).current,data.id)
})

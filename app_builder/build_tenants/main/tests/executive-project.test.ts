// T-016. Project identity, evidence and history across independent applications.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {makeReview} from '../code/executive/review.ts'
import {correct,draftFeedback,selectReview,startHistory,type History} from '../code/executive/history.ts'
import {activeHistory,addApplication,addModels,createWorkspace,focusApplication,renameWorkspace,
  replaceApplication,selectApp,sources,verifyWorkspace} from '../code/executive/project.ts'
import {exampleProject} from '../../../examples/one-project/example.mjs'

const empty=()=>createWorkspace('city','Public collection')
const map={format:'multiverse.model/1' as const,id:'atlas',revision:'1',title:'Map',owner:'Library',
  summary:'Paper copy.',links:[],items:[{id:'wall',title:'Wall',kind:'place',basis:'observed' as const,summary:'South',evidence:[]}]}
const changed={...map,owner:'Museum'}
async function app(id:string,model=map){
  const review=await makeReview({id,revision:'1',title:'Exhibit',request:'Can we display it?',interpretation:'Check access.',
    outcome:'A decision',questions:['Who can permit a loan?'],checks:[],constraints:[],proposal:'Confirm permission.',
    steps:[{id:'read',title:'Inspect',kind:'human',action:'Read it.',owner:'Keeper',sources:[
      {model:model.id,revision:model.revision,item:'wall'}]}]},[model])
  return startHistory({review,previous:null})
}
const correction=(h:History)=>({expected:h.current,step:'read',revision:'east',feedback:'  Leave the map here.\n',action:'Check lighting.'})

test('Start empty, add a world before an application, retain an exact pin and distinguish another revision',async()=>{
  const w=empty()
  assert.equal(activeHistory(w),null)
  assert.deepEqual(w,{format:'multiverse.project/2',id:'city',name:'Public collection',applications:[],models:[],active:null})
  assert.deepEqual(await verifyWorkspace(w),w)
  const renamed=renameWorkspace(w,'Collection')
  assert.equal(renamed.id,w.id)
  assert.equal(w.name,'Public collection')
  assert.throws(()=>createWorkspace('',w.name))
  assert.throws(()=>renameWorkspace(w,'  '))
  assert.throws(()=>renameWorkspace(w,'x'.repeat(81)))
  const copy={...changed,revision:'2'}
  const library=await addModels(renamed,[map,copy])
  assert.equal(activeHistory(library),null)
  assert.deepEqual(sources(library),[map,copy].map(model=>({model,explicit:true,consumers:[]})))
  assert.throws(()=>selectApp(library,'no-app'))
  await assert.rejects(addModels(library,map))
  await assert.rejects(addModels(w,[]))
  const garden=await app('hall'),studio=await app('gallery'),other=await app('terrace',copy)
  const project=await addApplication(await addApplication(await addApplication(library,garden),studio),other)
  assert.equal(project.active,'terrace')
  assert.deepEqual(sources(project).map(s=>s.consumers),[
    [{app:'hall',id:garden.current,revision:'1'},{app:'gallery',id:studio.current,revision:'1'}],
    [{app:'terrace',id:other.current,revision:'1'}]])
  assert.deepEqual(await verifyWorkspace(JSON.parse(JSON.stringify(project))),project)
})

test('Returning to a second application keeps its selected branch, pending note, questions and evidence',async()=>{
  const first=await app('one'),second=await app('two')
  let w=await addApplication(await addApplication(empty(),first),second)
  const original=activeHistory(w)!
  const b=await correct(original,correction(original))
  w=await replaceApplication(w,b)
  const current=activeHistory(w)!
  const pending=draftFeedback(selectReview(current,original.current),'read','A different option.','Leave it here.','C')
  const updated=focusApplication(w,selectReview(pending,b.current,'read'))
  assert.equal(updated.applications[1].reviews,current.reviews)
  assert.throws(()=>focusApplication(updated,structuredClone(pending)))
  assert.throws(()=>focusApplication(updated,first))
  await assert.rejects(replaceApplication(updated,second))
  const switched=selectApp(updated,'one')
  const edited=await replaceApplication(switched,await correct(activeHistory(switched)!,correction(first)))
  assert.deepEqual(edited.applications[1],updated.applications[1])
  assert.deepEqual(activeHistory(selectApp(edited,'two'))!.pending,pending.pending)
  assert.equal(activeHistory(edited)!.reviews.length,2)
  const [shared]=sources(edited)
  assert.equal(shared.explicit,false)
  assert.equal(shared.consumers.length,4)
  assert.equal(sources(await addModels(edited,map))[0].explicit,true)
  assert.deepEqual(w.applications[0],first)
})

test('Refuse damaged imports, conflicts between members and a stale or ambiguous application',async()=>{
  const one=await app('one'),other=await app('two',changed)
  const w=await addApplication(empty(),one),before=JSON.stringify(w)
  await assert.rejects(addApplication(w,other),/conflict/i)
  await assert.rejects(addApplication(w,one))
  await assert.rejects(addModels(w,changed))
  await assert.rejects(addModels(w,{...one.reviews[0].models[0],owner:'Fake'}))
  const copied=structuredClone(w)
  copied.applications[0].reviews[0].brief.request='Change it'
  for(const bad of [copied,{...w,active:null},{...w,active:'missing'},{...w,format:'multiverse.project/1'},
    {...w,ticket:'authorised'},{...w,applications:[one,one]},{...w,applications:[one,other]},
    {...w,models:[map,map]},{...w,models:[changed]},{...w,applications:[{...one,current:'0'.repeat(64)}]}])
    await assert.rejects(verifyWorkspace(bad))
  assert.equal(JSON.stringify(w),before)
})

test('The supplied project connects two real proposals and retains both oil alternatives',async()=>{
  const w=await verifyWorkspace(await exampleProject())
  assert.equal(w.active,'one-project')
  assert.equal(w.applications.length,3)
  assert.ok(w.models.length>0)
  const oil=w.applications[2]
  assert.deepEqual(oil.reviews.map(r=>r.brief.revision),['1','A','B'])
  assert.equal(oil.current,oil.reviews[2].id)
  assert.equal(oil.step,'adjust')
  assert.ok(sources(w).some(s=>s.consumers.some(c=>c.app==='one-project')&&s.consumers.some(c=>c.app==='embed-review')))
})

test('A requirement can become a flow while questions, earlier obligations and other members survive',async()=>{
  const {refine}=await import('../code/executive/refine.ts')
  const request={id:'access',revision:'1',title:'Permission',request:'Can the map go on loan?\n',
    interpretation:'Decide whether to lend it.',outcome:'A decision',proposal:'Identify who decides.',
    steps:[],constraints:['Keep the map in storage.'],checks:['Check current policy.'],questions:['Who may consent?']}
  const root=await makeReview(request),h=await startHistory({review:root,previous:null})
  const w=await addApplication(await addApplication(empty(),await app('exhibit')),h)
  const read={id:'check',title:'Permission',kind:'program',owner:'Register',action:'Locate the record.',
    sources:[{model:'atlas',revision:'1',item:'wall'}]}
  const ask={...read,id:'ask',kind:'human',owner:'Curator',action:'Weigh the evidence.',sources:[]}
  const flow={...request,revision:'2',feedback:'Separate checking from consent.',steps:[read,ask],
    constraints:['Move only after consent.'],checks:[],questions:[...request.questions,'When should it return?']}
  const updated=await refine(w,h.current,flow)
  const w2=await replaceApplication(w,updated)
  assert.deepEqual(updated.reviews[0].brief,request)
  assert.deepEqual(updated.reviews[1].brief,flow)
  assert.deepEqual(w2.applications[0],w.applications[0])
  assert.equal(updated.step,null)
  assert.deepEqual(updated.reviews[1].models.slice(1),[map])
  const move={...flow,revision:'3',feedback:'Start with the curator.',steps:[ask,{...read,kind:'mixed',owner:'Trust'}]}
  assert.equal((await refine(w2,updated.current,move)).reviews[2].previous,updated.current)
  for(const bad of [{id:'another'},{request:request.request.trim()},{questions:['Answered.']},
    {revision:'1'},{feedback:''},{steps:[{...read,sources:[{...read.sources[0],revision:'2'}]}]}])
    await assert.rejects(refine(w,h.current,{...flow,...bad}))
  await assert.rejects(refine(w2,h.current,move),/stale|current/i)
  await assert.rejects(refine(focusApplication(w,draftFeedback(activeHistory(w)!,null,'Wait.')),h.current,flow),/pending/i)
  await assert.rejects(refine(w2,updated.current,{...move,questions:request.questions}))
  assert.deepEqual(activeHistory(w),h)
})

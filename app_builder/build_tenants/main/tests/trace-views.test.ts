import {test} from 'node:test'
import assert from 'node:assert/strict'
import raw from '../../../examples/self-evolution/challenge-project.json' with {type:'json'}
import {verifyWorkspace} from '../code/executive/project.ts'
import {begin,choices,incoming,update} from '../code/executive/trace/trace.ts'
import {previewTrace,readTraceView,visitTraceView} from '../code/executive/sidecar/traceViews.ts'

const project={workspace:await verifyWorkspace(raw),sha:'a'.repeat(64)}
const history=project.workspace.applications.find(h=>h.reviews[0].brief.id==='delivery-review')!
const review=history.reviews.find(r=>r.id===history.current)!
const start=begin(review,history.step)
const key=choices(start).find(c=>c.ref.item==='credit')!.key
const path=update(update(start,{type:'append',key}),{type:'visit',key})
const kept=update(path,{type:'keep',ref:path.project.view.selection!})
const source=update(kept,{type:'view',patch:{x:36,y:-18,zoom:1.2,focus:'private-focus'}})

test('T-025 · one Trace perspective has no incoming route, private fields or bound authority',()=>{
  const original=JSON.stringify({project,source})
  const file=previewTrace(project,source,'  Credit  ')
  const {selection}=source.project.view
  assert.deepEqual(file,{format:'multiverse.trace-view/1',project:project.workspace.id,sha:project.sha,
    application:review.brief.id,review:review.id,view:{name:'Credit',selection,layer:'list',x:36,y:-18,zoom:1.2}})
  assert.ok(incoming(source))
  assert.equal(source.queue.length,1)
  assert.equal(source.project.kept.length,1)
  const copy=readTraceView(project,review,JSON.stringify(file))
  const visit=visitTraceView(project,review,copy)
  assert.equal(visit.review,review)
  assert.equal(visit.step,null)
  assert.equal(incoming(visit),null)
  assert.deepEqual(visit.project.view,{...source.project.view,focus:'location',scrollY:0,query:''})
  assert.deepEqual([visit.project.kept,visit.project.trail,visit.queue,visit.events],[[],[],[],[]])
  assert.equal(JSON.stringify({project,source}),original)
})

test('T-025 · application view requires a stable selection and a matching project and review',()=>{
  assert.throws(()=>previewTrace(project,begin(review,null),'Empty'))
  for(const name of [' ','a'.repeat(65),'a\nb','a\u202eb'])assert.throws(()=>previewTrace(project,source,name))
  const file=previewTrace(project,source,'Credit')
  const raw=JSON.stringify(file)
  assert.throws(()=>readTraceView(project,review,'{'))
  assert.throws(()=>readTraceView(project,review,raw+' '.repeat(65536)))
  assert.throws(()=>readTraceView({...project,sha:'b'.repeat(64)},review,raw))
  assert.throws(()=>readTraceView(project,project.workspace.applications[0].reviews[0],raw))
  assert.throws(()=>visitTraceView({...project,workspace:{...project.workspace,applications:[]}},review,file))
  for(const patch of [{format:'multiverse.project/2'},{place:'private'},{application:'wrong'},{review:'wrong'},
    {project:'wrong'},{sha:'b'.repeat(64)}]){
    assert.throws(()=>readTraceView(project,review,JSON.stringify({...file,...patch})))
  }
  for(const patch of [{name:' '},{layer:'unknown'},{trail:[]},{zoom:2.1},{y:-1000001},
    {selection:{...file.view.selection,revision:'missing'}},{selection:{...file.view.selection,item:'missing'}},
    {selection:{...file.view.selection,via:'forged'}}]){
    assert.throws(()=>readTraceView(project,review,JSON.stringify({...file,view:{...file.view,...patch}})))
  }
})

test('T-025 · recheck availability at Visit even when the file already passed preview',()=>{
  const local=structuredClone(project)
  const selected=local.workspace.applications.find(h=>h.current===review.id)!.reviews.find(r=>r.id===review.id)!
  const file=readTraceView(local,selected,JSON.stringify(previewTrace(project,source,'Credit')))
  const {model,item}=file.view.selection
  const records=selected.models.find(m=>m.id===model)!
  records.items.find(i=>i.id===item)!.basis='unknown'
  assert.throws(()=>visitTraceView(local,selected,file))
  selected.models=selected.models.filter(m=>m!==records)
  assert.throws(()=>visitTraceView(local,selected,file))
  assert.doesNotThrow(()=>visitTraceView(project,review,file))
})

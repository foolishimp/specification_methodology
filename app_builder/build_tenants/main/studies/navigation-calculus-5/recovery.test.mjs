import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Model,pin,key,findModel,stamp} from '../../code/projects/model.ts'
import {Project,update,recovery,gaps,connectionPlace} from '../../code/projects/state.ts'
import {investigate,projectRecovery as machine,inspectTrace} from './recovery.mjs'
import {catalogue,sha} from './catalogue.mjs'
import {importedGraph} from './prior.mjs'
import {machineView} from './runtime.mjs'
import {initial,transition,subject,save,restore,projection} from './navigation.mjs'

const d=catalogue(), input=d.inputs[machine.key], before=JSON.stringify(d)
const read=path=>readFileSync(new URL('../../../../'+path,import.meta.url),'utf8')
const act=(s,type,props={})=>transition(d,s,{type,...props})
const find=id=>act(initial(d),'find',{id})
const selected=s=>subject(d,s.visit)
const follow=(s,to)=>act(s,'follow',{id:selected(s).links.find(l=>l.to===to).id})
const reopen=s=>restore(d,save(d,s))
const panel=s=>machineView(d,s.visit,selected(s)).panel
const detail=(s,name)=>JSON.parse(panel(s).details.find(([k])=>k===name)[1])
const entry=d.nodes[d.start].shortcut.to

test('same seven worlds, Stage 3 graph byte pin, exact project inputs and source excerpts',()=>{
  assert.equal(entry,'replay/decision')
  const graph=importedGraph(d).map(n=>[n.id,n.children,n.links])
  assert.equal(sha(JSON.stringify(graph)),'ef81c75e350b47fccf0a0e2882928654797786c5651e1a22d57d7b1c8dbf7326')
  assert.equal(d.nodes[d.root].children.length,7)
  assert.deepEqual(input.project,JSON.parse(read('examples/project-recovery/project.json')))
  assert.deepEqual(input.models,JSON.parse(read('examples/project-recovery/models.json')))
  for(const {source,line,code} of Object.values(input.snippets)){
    assert.equal(sha(read(source)),d.sources[source])
    assert.ok(read(source).split('\n').slice(line-1).join('\n').startsWith(code))
  }
  for(const id of machine.subjects){
    assert.ok(d.nodes[id].generated)
    assert.ok(!d.nodes[id].record&&!d.nodes[id].model&&!d.nodes[id].original)
  }
})

test('12 local executions match direct Product calls, including actual focus, support, conflicts and refused Follow',()=>{
  const original=Project.parse(input.project), links=input.models.find(m=>m.id==='recovery').links
  const use=links.find(l=>l.input==='rule'), reads=links.find(l=>l.input==='target')
  const revisions=new Set()
  for(const [library,expected] of [['original',null],['missing','import'],['newer','import'],['changed','conflict']]){
    const models=structuredClone(input.models)
    const index=models.findIndex(m=>m.id==='transfer')
    if(library==='missing')models.splice(index,1)
    if(library==='newer')models[index].revision='2'
    if(library==='changed')models[index].summary+=' (edited copy)'
    const request=link=>({type:'follow',link,fromFocus:connectionPlace(link.to,'out',link)})
    const first=update(original,models,request(use))
    const next=update(first.project,models,request(reads))
    const back=update(next.project,models,{type:'back'})
    assert.equal(first.project.view.selection.item,'match')
    assert.equal(recovery(original,models,reads.to),expected)
    assert.equal(gaps(original,models,original.view.selection).length,expected?1:0)
    if(expected)assert.equal(next.project,first.project)
    else assert.deepEqual(next.project.view.selection,reads.to)
    assert.equal(back.project.view.selection.item,expected?'gap':'match')
    for(const [action,result] of [['rule',first],['target',next],['back',back]]){
      const s=act(find(entry),'branch',{library,action})
      const trial=investigate(input,{library,action})
      assert.deepEqual(trial.models,models)
      assert.deepEqual(trial.after,result.project)
      assert.deepEqual(trial.after.kept,original.kept)
      assert.equal(trial.status,expected)
      assert.deepEqual(trial.issues,gaps(original,models,original.view.selection))
      assert.equal(trial.steps.at(-1).error,result.error)
      assert.deepEqual(detail(s,'Returned project'),result.project)
      assert.deepEqual(detail(s,'Original project'),original)
      assert.equal(panel(s).primary.kind,expected?'simulated':'observed')
      const model=Model.parse(detail(s,'Generated Model')), project=Project.parse(detail(s,'Generated Project'))
      assert.equal(findModel([model],project.members[0]),model)
      assert.equal(project.view.selection.item,'decision')
      assert.ok(model.items.every(i=>i.basis===(expected?'assumed':'observed')))
      const returned=JSON.parse(model.items.find(i=>i.id==='result').evidence[1].detail)
      assert.deepEqual(returned.view,result.project.view)
      assert.equal(returned.trail,result.project.trail.length)
      revisions.add(key(pin(model)))
      console.log('Replay',library,action,'→',result.project.view.selection.item,'trail',result.project.trail.length,'recovery',expected??'clear')
    }
  }
  assert.equal(revisions.size,12)
  assert.equal(JSON.stringify(d),before)
})
test('Product connections govern every generated edge, reject invented hops and keep original record boundaries',()=>{
  let count=0
  for(const id of machine.subjects){
    for(const l of d.nodes[id].links.filter(l=>l.guarded)){
      count++
      for(const library of ['original','missing']){
        const s=act(find(id),'branch',{library})
        const next=follow(s,l.to), project=detail(next,'Generated Project')
        const model=detail(next,'Generated Model')
        assert.equal(project.view.selection.item,selected(next).traceItem)
        assert.equal(project.trail.at(-1).selection.item,selected(s).traceItem)
        assert.equal(project.trail.at(-1).focus,connectionPlace(project.view.selection,'out',
          model.links.find(link=>link.from===selected(s).traceItem&&link.to.item===selected(next).traceItem)))
        assert.deepEqual(act(reopen(next),'back'),s)
      }
    }
  }
  assert.equal(count,10)
  const model=detail(find(entry),'Generated Model')
  assert.throws(()=>inspectTrace(model,'reader','input'),/Unavailable trace/)
  const copy=structuredClone(d)
  const edge=copy.nodes[entry].links.find(l=>l.guarded)
  edge.to='replay/reader'
  assert.throws(()=>transition(copy,find(entry),{type:'follow',id:edge.id}),/does not match/)
  const branch=act(find('replay/input'),'branch',{library:'missing'})
  const record=follow(branch,'project-recovery/transfer@1/place')
  assert.equal(selected(record).provenance.origin,'source-report')
  assert.equal(machineView(d,record.visit,selected(record)),null)
  assert.deepEqual(act(record,'back'),branch)
  assert.equal(detail(branch,'Returned project').view.selection.item,'match')
})
test('real altered state and links affect the computation, stale or missing supplied inputs refuse',()=>{
  const copy=structuredClone(input), revise=m=>{
    copy.project.members.find(p=>key(p)===key(pin(m))).stamp=stamp(m)
  }
  copy.project.trail=[]
  copy.project.kept=[]
  const model=copy.models.find(m=>m.id==='recovery')
  const link=model.links.find(l=>l.input==='target')
  link.label='different input'
  const values={library:'original',action:'target'}
  assert.throws(()=>investigate(copy,values),/Unavailable supplied member/)
  revise(model)
  const run=investigate(copy,values)
  assert.equal(run.steps[1].message.link.label,link.label)
  assert.equal(run.after.trail.length,2)
  assert.equal(run.after.kept.length,0)
  const transfer=copy.models.find(m=>m.id==='transfer')
  transfer.items=transfer.items.filter(i=>i.id!=='place')
  transfer.links=transfer.links.filter(l=>l.from!=='place')
  revise(transfer)
  const absent=investigate(copy,values)
  assert.equal(absent.status,'mapping')
  assert.equal(absent.after.view.selection.item,'match')
  assert.match(absent.issues.join(),/Missing item place/)
  link.to.item='resume'
  revise(model)
  assert.throws(()=>investigate(copy,values),/Required project connection absent/)
})
test('branch, inspect the inspection, reopen, return to exact routed execution, isolated from Harbour and G7',()=>{
  const base=act(act(find('terminal'),'branch',{scenario:'fast'}),'find',{id:'payable'})
  const other=act(base,'branch',{scenario:'later'})
  const origin=act(other,'find',{id:'project-recovery/recovery@1/gap'})
  const start=follow(origin,entry)
  const view=act(act(follow(start,'replay/result'),'pivot',{view:'list'}),'overlay',{value:'Evidence'})
  const at=act(act(view,'pan',{x:12,y:-32}),'zoom',{z:1.4})
  const alt=act(at,'branch',{library:'missing'})
  const check=follow(alt,'replay/update')
  const twice=act(act(check,'inspect'),'inspect')
  const saved=reopen(twice)
  assert.deepEqual(saved,twice)
  const captured=saved.visit.mirror.prior[0]
  assert.equal(captured.id,'replay/update')
  assert.match(captured.context.summary,/Hypothetical.*refused/)
  assert.match(JSON.stringify(captured.context),/Follow result → update/)
  let back=saved
  for(const expected of [twice.back.at(-1),check.visit,alt.visit,at.visit]){
    back=act(back,'back')
    assert.deepEqual(back.visit,expected)
  }
  assert.deepEqual(back,at)
  const kept=act(alt,'keep')
  assert.deepEqual(act(reopen(act(kept,'back')),'find',{kept:0}).visit,alt.visit)
  for(const id of ['payable','r7'])assert.deepEqual(projection(d,alt.visit,d.nodes[id]),projection(d,at.visit,d.nodes[id]))
  assert.throws(()=>act(at,'branch',{library:'untrusted'}),/Invalid machine settings/)
  assert.equal(JSON.stringify(d),before)
})

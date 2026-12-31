#!/usr/bin/env node
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {isDeepStrictEqual as same} from 'node:util'
import {Model,findItem,findModel,stamp,pin} from '../../../code/projects/model.ts'
import {Project} from '../../../code/projects/state.ts'
import {reading,forward,prior} from './reading.mjs'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=p=>readFileSync(p,'utf8'), json=p=>JSON.parse(read(p))
const sha=b=>createHash('sha256').update(b).digest('hex')
const digest=p=>sha(readFileSync(p))
const sources=Object.fromEntries(read('inputs.sha256').trim().split('\n').map(line=>{
  const [hash,path]=line.split('  ')
  assert.equal(digest(path),hash,path)
  return [path,hash]
}))
assert.equal(digest('../01-baseline/BASELINE.tar.gz'),'78b86c2baf8506acca287ee1cd7c3a8041f335dc595d01812f3ac106f9a28241')
const main=process.argv[2]&&!process.argv[2].startsWith('--')?process.argv[2]:'../../..'
const draft=json('../02-model/evidence.json')
const native=Model.parse(json('current.json'))
const catalog=[...json('../02-model/models.json').map(m=>Model.parse(m)),native]
const origins=draft.model.map(({subject,predecessor,stamp:expected})=>{
  assert.equal(stamp(findModel(catalog,subject)),expected)
  assert.equal(predecessor,null)
  return {subject,original:predecessor,status:'unknown',reason:'Null supplies no evidence of origin.'}
})
origins.push({subject:pin(native),status:'unknown',reason:'First local revision here. No predecessor attested.'})
const route=[prior('apps','return'),prior('computation','pop'),prior('software','update'),
  prior('implementation','slice'),prior('implementation','test')]
const chain=route.slice(1).map((to,i)=>{
  const from=route[i]
  const edge=findModel(catalog,from).links.find(l=>l.from===from.item&&same(l.to,to))
  assert.ok(edge&&findItem(catalog,to))
  return {...edge,from}
})
function resolve(model){
  assert.equal(findItem(catalog,forward)?.basis,'observed')
  assert.deepEqual(pin(model),{model:'return-observation',revision:'1'})
  assert.equal(model.items[0].id,forward.item)
  const targets=[prior('observation','route'),prior('observation','count'),prior('observation','effort'),
    prior('evolution','shortcut'),route[0]]
  assert.deepEqual(model.links.map(l=>l.to),targets,'wrong subject')
  for(const [i,l] of model.links.entries()){
    assert.equal(l.from,'forward')
    assert.equal(l.kind,i?'relation':'evidence')
    assert.equal(findItem(catalog,l.to)?.basis,['observed','derived','unknown','assumed','observed'][i])
  }
}
resolve(native)
for(const ref of route){
  const o=draft.evidenceAndClaims.observations.find(o=>same(o.subject,ref))
  const path=main+'/../../'+o.source.path
  const line=read(path).split('\n')[o.locator.line-1]
  assert.equal(digest(path),o.source.sha256,path)
  assert.ok(line.includes(o.locator.anchor))
  assert.equal(sha(line),o.locator.lineSha256)
  if(ref.item==='test'){
    assert.equal(o.locator.line,172)
    assert.equal(digest('package/'+o.source.path),o.source.sha256)
    assert.equal(sha(JSON.stringify(o.source)),json('../02-model/snapshot.json').files[o.source.path])
    assert.equal(json('../01-baseline/manifest.json').files['app_builder/'+o.source.path].sha256,o.source.sha256)
    console.error('implementation/test L172',o.source.sha256,line.trim())
  }
}
if(process.argv[3])assert.equal(json(process.argv[3]).observations['implementation/test'],'available')

const dir=main+'/dist/multiverse-lab/self-build/world/'
const file=digest(dir+'dataset.json'),page=digest(dir+'index.html')
const {revision,...body}=json(dir+'dataset.json')
assert.equal(file,'3e11d404ecaeda4a3d09c479997eceaef50c286116c51e32abbc4fdefad39422')
assert.equal(revision,sha(JSON.stringify(body)))
assert.equal(revision,'81c5c3825fb7908b3ef40b1aa5994fff8d580cceb4325aa9d8812e7a09060649')
assert.ok(read('../02-canvas/README.md').includes('| index.html | '+page+' |'))
assert.ok(read('../02-canvas/README.md').includes('| dataset.json | '+file+' |'))
assert.ok(read('../02-integration/check.log').includes('Page '+page+' \nDataset '+revision+' '))
assert.ok(read(dir+'index.html').includes(revision))
console.error('dataset file',file,'internal revision',revision,'page',page)

const old=read('../../../../../scripts/t001-transfer/README.md').split('\n')
assert.ok(old[36].includes('ca07ef92'))
assert.match(old[45],/^\| Tab only \| 5,.*\| 78 \|/)
assert.match(old[46],/^\| Shift\+Tab only \| 19,.*\| 149 \|/)
const base='../01-observation/results/', replay='../01-reconciliation/replay/'
const paths=[base+'observations.json',base+'replay/observations.json',replay+'observations.json']
const traces=paths.map(json)
const comparison=read('../01-reconciliation/check.log')
for(const width of [1344,390]){
  for(const suffix of ['storage.json','back.png','reopened.png']){
    const name=width+'-'+suffix,hash=digest(base+name)
    assert.equal(hash,digest(replay+name))
    assert.ok(comparison.includes(name+' original '+hash+' replay '+hash))
  }
}
function measure(records){
  const sessions=[]
  assert.equal(records.length,3,'coverage')
  for(const [i,record] of records.entries()){
    assert.equal(record.build,'ed2828d2afb4','wrong build')
    assert.equal(record.htmlSHA256,'9e98e7d284afcceb66416f5989803502b08d198bbbebb0dff17f734f554322e3')
    for(const width of [1344,390]){
      const saved=Project.parse(JSON.parse(json(base+width+'-storage.json').origins[0].localStorage[0].value))
      const prep=records[0].runs.find(r=>r.width===width&&r.phase==='prepare')
      assert.ok(prep?.writes.length===3&&prep.mutations.length===3,'positive control')
      for(const phase of ['Tab','Shift+Tab']){
        const index=record.runs.findIndex(r=>r.width===width&&r.phase===phase)
        const run=record.runs[index]
        assert.ok(run&&run.visits.length===9,'coverage')
        assert.deepEqual(run.writes,[],'write coverage')
        assert.deepEqual(run.mutations,[],'mutation coverage')
        assert.deepEqual(run.errors,[])
        assert.deepEqual(run.reopened.project,saved)
        assert.equal(run.reopened.focus,'evidence')
        const v=run.visits[0],before=prep.prior
        assert.equal(v.stops.length,phase==='Tab'?6:20,'stop count')
        if(phase==='Tab')assert.deepEqual(v.stops,['Projects','Feedback','Files','Save','Dark mode','Back'])
        assert.equal(v.stops.at(-1),'Back')
        assert.equal(v.count,v.stops.length)
        assert.deepEqual(v.atButton,{trail:9,selection:{model:'stdo-builder',revision:'2',item:'probe'},place:'Back'})
        assert.equal(v.activation,'Enter')
        assert.equal(v.trail,8)
        assert.deepEqual(v.view,saved.trail[8],'saved target')
        assert.equal(v.view.selection.item,'take-up')
        assert.equal(v.focus,before.focus)
        assert.equal(v.focus,v.view.focus)
        assert.ok(v.centerVisible&&v.text.includes('tested by  Recorded checks'))
        assert.equal(v.scroll.list,before.scroll.list)
        assert.deepEqual([v.view.x,v.view.y,v.view.zoom,v.scroll.list],[0,0,1,0])
        const surface=width===390?'window':'inspector'
        const offsets=[before.scroll[surface],run.reopened.scroll[surface],v.scroll[surface]]
        assert.deepEqual(offsets,width===390?[1014,815,810]:[610,337,349])
        assert.ok(v.focusBox.top>before.focusBox.top)
        sessions.push({source:paths[i],pointer:'/runs/'+index,width,phase,started:run.started,finished:run.finished,
          steps:v.stops.length,surface,offsets,writes:run.writes.length,mutations:run.mutations.length})
      }
    }
  }
  return sessions
}
const sessions=measure(traces)
for(const [i,path] of [[0,paths[0]],[1,paths[2]]]){
  const first=sessions.find(s=>s.source===path&&s.phase==='Tab')
  assert.equal(native.items[0].evidence[i].source,'build_tenants/main/studies/self-build/'+path.slice(3)+'#'+first.pointer+'/visits/0')
}
const expected=reading({sessions,origins,links:native.links,sources,chain})
if(process.argv[2]==='--emit')console.log(JSON.stringify(expected,null,2))
else {
  const candidate=json('v2.json')
  function validate(data){
    for(const [index,row] of expected.identityAndBehaviour.entries()){
      const actual=data.identityAndBehaviour[index]
      assert.deepEqual(actual.subject,row.subject,'wrong subject')
      for(const [aspect,required] of Object.entries(row.aspects))
        assert.deepEqual(actual.aspects[aspect],required,row.subject.item+' / '+aspect)
    }
    assert.deepEqual(data,expected,'coverage, links or ancestry drift')
  }
  validate(candidate)
  function reject(input,check,change,reason){
    const copy=structuredClone(input)
    change(copy)
    assert.throws(()=>check(copy),reason)
  }
  reject(traces,measure,x=>x.pop(),/coverage/)
  reject(traces,measure,x=>delete x[0].runs[1].writes,/write coverage/)
  reject(traces,measure,x=>x[2].runs[0].mutations.push({}),/mutation coverage/)
  reject(traces,measure,x=>x[0].runs[0].writes=[],/positive control/)
  reject(traces,measure,x=>x[2].runs[0].visits[0].view.x=17,/saved target/)
  reject(traces,measure,x=>x[0].runs[1].visits[0].stops.shift(),/stop count/)
  reject(native,resolve,x=>x.links[0].to.revision='study-2',/wrong subject/)
  reject(native,resolve,x=>x.links[1].to.item='reverse',/wrong subject/)
  reject(candidate,validate,x=>x.evidenceAndClaims.sessions=[],/coverage/)
  reject(candidate,validate,x=>delete x.identityAndBehaviour[0].aspects.boundary,/forward \/ boundary/)
  reject(candidate,validate,x=>x.identityAndBehaviour[1].aspects.identity=x.identityAndBehaviour[0].aspects.identity,/count \/ identity/)
  reject(candidate,validate,x=>x.identityAndBehaviour[2].aspects.state.status='formal',/effort \/ state/)
  reject(candidate,validate,x=>x.identityAndBehaviour[3].aspects.state.detail.actualActivationTime=0,/shortcut \/ state/)
  reject(candidate,validate,x=>x.model.predecessor[0].status='absent',/ancestry drift/)
  console.log('7 families, 4 × 8 aspects, 12 restart sessions, 14 rejected controls. Native pins and sources resolved. Human benefit indeterminate. No grant.')
}

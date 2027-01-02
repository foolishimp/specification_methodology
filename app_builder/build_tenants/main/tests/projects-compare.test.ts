// T-007 · compare only the destinations actually visited on each route.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {compare,observation} from '../code/projects/compare/compare.ts'
import {context,empty,preview,update} from '../code/projects/feedback/note.ts'
import {initial} from '../code/projects/host.ts'
import {createProject,type View} from '../code/projects/state.ts'
import {pin,ref,stamp,type Model} from '../code/projects/model.ts'

const a:Model={format:'multiverse.model/1',id:'site',revision:'A',title:'Same name',owner:'Secret',summary:'Private',links:[],
  items:['x','y'].map(id=>({id,title:'Same name',kind:'Place',summary:'Private',basis:'observed',evidence:[]}))}
const b={...a,revision:'B'}, c={...a,id:'room'}
const catalog=[a,b,c]
const base=createProject('demo','Private project')
const root=base.view
function visit(model:Model,item?:string):View{
  const active=pin(model)
  return {...root,active,selection:item?ref(active,item):null}
}
function route(...views:View[]){
  return {...base,members:catalog.map(m=>({...pin(m),stamp:stamp(m)})),trail:views.slice(0,-1),view:views.at(-1)!}
}
const x=visit(a,'x'), y=visit(a,'y')
const original=route(root,visit(a),x,y,x)

test('Step identity distinguishes repeated items, equal titles, revisions, models and each overview',()=>{
  const before=JSON.stringify(original)
  for(const destination of [x,visit(b,'y'),visit(c,'y'),visit(a),root]){
    const result=compare(original,route(root,visit(a),x,destination,x),catalog)
    assert.equal(result.kind,'different')
    assert.equal(result.index,3)
  }
  assert.equal(compare(route(root),route(visit(a)),catalog).index,0)
  assert.equal(JSON.stringify(original),before)
})

test('Viewport, display and search changes leave destinations equal. An unmatched end is not a new visit',()=>{
  const changed={...x,x:50,y:-40,zoom:1.5,layer:'list' as const,focus:'evidence',query:'Secret',scrollY:40}
  assert.equal(compare(original,route(root,visit(a),changed,y,changed),catalog).kind,'same')
  const short=route(root,visit(a),x)
  for(const [l,r] of [[original,short],[short,original]]){
    const result=compare(l,r,catalog)
    assert.equal(result.kind,'end')
    assert.equal(result.index,3)
  }
})

test('Stop at a missing or conflicting source before a later difference. Never borrow a newer title',()=>{
  const alternative=route(root,visit(a),y)
  for(const missing of [[b,c],[{...a,title:'Replacement'},b,c],[a,a]]){
    const result=compare(original,alternative,missing)
    assert.equal(result.kind,'unavailable')
    assert.equal(result.index,1)
    assert.doesNotMatch(JSON.stringify(result),/Replacement/)
  }
  const absent=compare(original,route(root,visit(a),visit(a,'deleted')),catalog)
  assert.equal(absent.kind,'unavailable')
  const later=compare(original,route(root,visit(a),y,visit(b)),[a])
  assert.equal(later.kind,'different')
  assert.equal(later.index,2)
})

test('A replay note identifies its route, selected step and both destinations without copying private content',()=>{
  const branch=route(root,visit(a),x,visit(b,'y'))
  const result=compare(original,branch,catalog)
  const host={...initial,project:branch,shelf:{...initial.shelf,catalog}}
  const here=context(host,'abc123def456',observation('branch',3,result))
  for(const id of ['Build abc123def456','Replay · Branch · step 4','First difference at step 4',
    'Original · Model "site" · revision "A" · Item "y"','Branch · Model "site" · revision "B" · Item "y"'])assert.ok(here.includes(id),id)
  assert.doesNotMatch(here,/Private|Secret|Same name/)
  const text=context({...host,project:original},null,observation('original',4,null))
  assert.match(text,/Replay · Original · step 5/)
  assert.doesNotMatch(text,/First difference|Branch/)
  const unresolved=compare(original,branch,[a])
  assert.doesNotMatch(context(host,null,observation('original',1,unresolved)),/First difference/)
})

test('Two launchers replay one retained draft and respect a clear in the other view',()=>{
  const draft={context:'Original · step 2',note:'A note.'}
  const outer=update(empty,{type:'open',here:'Project',resume:draft})
  assert.equal(preview(outer.draft!),preview(draft))
  const cleared=update(outer,{type:'clear'})
  assert.equal(cleared.draft?.context,'Project')
  const inner=update({...empty,draft},{type:'open',here:'Branch · step 4',resume:null})
  assert.deepEqual(inner.draft,{context:'Branch · step 4',note:''})
})

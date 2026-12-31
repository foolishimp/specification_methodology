/** A lossless local envelope is an explicit pairing. A Projects card alone
 * carries a locator, never the portable evidence, mandate or assessment. */
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {isDeepStrictEqual as equal} from 'node:util'
import {Model,stamp,pin,findModel} from '../../code/projects/model.ts'
import {Portable,overview,visit} from '../../code/projects/views.ts'
import {recovery} from '../../code/projects/state.ts'
import {sha} from './project.mjs'

const [mode,folder]=process.argv.slice(2)
const checked={
  multiverse:'67a2b877a855b0e37e6bdd715124aeb196c7b5a555ddfb437c025641a447f807',
  trading:'5ba625df35985c647e0aac1e81435b7da841d2dec2bec40489b4ebea8c0f4b1a'
}
const names=Object.keys(checked)
const file=name=>join(folder,name+'.json')
function project(raw){
  const {scope:s,purpose,payload:p}=JSON.parse(raw)
  const [claim]=p.claims
  const [observation]=p.observations
  return Model.parse({format:'multiverse.model/1',id:JSON.stringify([s.owner,s.context,s.subject]),
    revision:s.revision,owner:s.owner,title:s.subject,summary:purpose.outcome,links:[],
    items:[{id:claim.id,title:claim.statement,kind:'Unassessed draft',basis:'unknown',
      summary:claim.uncertainty,evidence:[{title:'Retained draft',source:'sha256:'+sha(raw),
        detail:observation.source+'#'+observation.pointer}]}]})
}
function roundTrip(box,name){
  const raw=box.originals[name]
  if(!Object.hasOwn(checked,name)||typeof raw!=='string'||sha(raw)!==checked[name])return 'unresolved'
  const m=project(raw)
  const catalog=box.cards.map(c=>Model.parse(c))
  const member={...pin(m),stamp:stamp(m)}
  const parsed=Portable.safeParse(box.publication)
  if(!parsed.success)return 'conflict'
  const doc=parsed.data
  const views=doc.views.filter(v=>v.selection.model===m.id)
  const [view]=views
  if(!equal(findModel(catalog,member),m)||views.length!==1||
    !equal(view.selection,{...pin(m),item:m.items[0].id}))return 'conflict'
  const initial=overview(doc)
  if(recovery(initial,catalog,view.selection))return 'conflict'
  const open=visit(initial,view,initial.view.focus)
  assert.deepEqual(open.view.selection,view.selection)
  // Follow the actual local source pointer. No dynamic path from an import.
  const w=JSON.parse(raw),o=w.payload.observations[0]
  const data=readFileSync(file(name==='multiverse'?'map':'rows'))
  if(sha(data)!==o.revision||o.pointer!=='/value')return 'unresolved'
  assert.deepEqual(JSON.parse(data).value,o.value)
  assert.equal(w.payload.claims[0].kind,'hypothetical')
  assert.equal(o.value.reading,'simulation')
  if(name==='trading'){
    assert.equal(w.scope.revision,o.value.revision)
    assert.equal(w.scope.subject,o.value.question.subject)
    assert.notEqual(w.scope.revision,o.value.question.trial)
  }
  return {structure:'valid',resolution:'pinned local draft',support:'unknown',permission:'none',
    aspectCount:Object.keys(w.payload.entities[0].surfaces).length,
    predecessor:w.scope.predecessor,revision:w.scope.revision,owner:w.scope.owner,
    sourceOwner:o.value.owner,trial:o.value.question.trial}
}
if(mode==='write'){
  const originals=Object.fromEntries(names.map(n=>[n,readFileSync(file(n),'utf8')]))
  for(const name of names)assert.equal(sha(originals[name]),checked[name])
  const cards=Object.values(originals).map(project)
  const publication=Portable.parse({format:'multiverse.model-project/1',name:'Investigate the receipt',
    id:'receipt-exchange',members:cards.map(m=>({...pin(m),stamp:stamp(m)})),
    views:cards.map(m=>({name:m.title,selection:{...pin(m),item:m.items[0].id},layer:'list',x:0,y:0,zoom:1}))})
  writeFileSync(file('envelope'),JSON.stringify({cards,publication,originals}),{flag:'wx'})
}else if(mode==='read'){
  const box=JSON.parse(readFileSync(file('envelope')))
  for(const name of names){
    assert.equal(box.originals[name],readFileSync(file(name),'utf8'))
    const status=roundTrip(box,name)
    assert.equal(status.aspectCount,8)
    console.log(name,JSON.stringify(status))
  }
  const original=structuredClone(box)
  for(const damage of [
    b=>delete b.originals.trading,
    b=>{b.cards[1].owner='Another owner'},
    b=>b.cards.push({...b.cards[1],owner:'A colliding owner'}),
    b=>{b.cards[1].items[0].basis='observed'},
    b=>{b.cards[1].revision='fork.2'},
    b=>{b.publication.views[1].selection.item='substitution'},
    b=>{const w=JSON.parse(b.originals.trading); w.payload.claims=[]; b.originals.trading=JSON.stringify(w)}
  ]){
    const copy=structuredClone(box)
    damage(copy)
    assert.ok(['unresolved','conflict'].includes(roundTrip(copy,'trading')))
    assert.deepEqual(roundTrip(copy,'multiverse'),roundTrip(box,'multiverse'))
  }
  // A missing revision referenced by the public document invalidates the
  // document itself. This is different from a missing private sidecar.
  const fork=structuredClone(box)
  fork.publication.views[1].selection.revision='fork.2'
  for(const name of names)assert.equal(roundTrip(fork,name),'conflict')
  assert.deepEqual(box,original)
  console.log('Seven subject controls and one invalid publication. Original unchanged. No semantic or execution grant.')
}else throw Error('Use write or read with the exchange workspace')

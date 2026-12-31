// Read the original and the later session through their existing frozen assembly.
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {writeFile} from 'node:fs/promises'
import {assembled} from '../../studies/project-play/stage.mjs'

const out=process.argv[2]
const requests=[], decisions=[], evidence=[]
const save=(name,x)=>writeFile(join(out,name+'.json'),JSON.stringify(x)+'\n')
// Read identity comes from actual offers. Give fresh session UUIDs stable,
// distinct names in order of observation. An empty identity means no offer.
const ids=new Map()
function decode(key,source){
  if(!key)return null
  const [read,event,choice,kind,label]=JSON.parse(key)
  const [uuid,pane,generation]=JSON.parse(read)
  assert.ok(uuid)
  assert.deepEqual([pane,generation,event,kind,label],
    [source.id,source.generation,source.place.selection,'inspection','Follow producer'])
  if(!ids.has(uuid))ids.set(uuid,'session-'+(ids.size+1))
  return {session:ids.get(uuid),pane,generation,event,choice}
}
const scope=q=>({project:q.subject,revision:q.trial,branch:q.branch,role:q.role,position:q.position})
const cut=(p,token)=>({scope:scope(p.place.question),session:token?.session??'',pane:p.id,generation:p.generation})
function record(before,from,submitted,options,moved,at,after) {
  const {place,answer}=before
  const current=decode(options[0]?.key,before), prior=decode(submitted,from)
  const available=!!answer&&!before.pending&&before.freshness==='confirmed'
  const rows=(answer?.relations??[]).map(r=>({event:r.event,kind:r.type,producer:r.from}))
  // With no answer the scope is a placeholder. No rows survive and available is false.
  requests.push({current:cut(before,current),disclosed:scope(answer?.question??place.question),
    offered:cut(from,prior),offeredEvent:prior?.event??place.selection,available,
    place:{selected:place.selection,snapshot:JSON.stringify(place)},rows,choice:prior?.choice??null})
  decisions.push({targets:options.map(o=>o.link.to),moved,selected:at,returned:after.place.selection})
}
await assembled([],async folder=>{
  const {createStudy,makeWorld}=await import(join(folder,'../one-world-play/model.mjs'))
  const {runTrade,simulations}=await import(join(folder,'session.mjs'))
  const world=makeWorld()
  const now=runTrade()
  for(const role of ['record','controller','desk','observer']){
    now.reader('a',role)
    for(const at of [1352,1320,1321,1328,1360]){
      const old=createStudy({world})
      old.predict('Skip');old.setRole('a',role);old.seek('a',at);now.seek('a',at)
      const answer=old.pane().answer
      assert.deepEqual(now.pane('a').answer,answer)
      for(const {id} of answer.facts){
        const expected=answer.relations.filter(r=>r.event===id&&r.type==='producer').map(r=>r.from)
        assert.ok(expected.length<=1,'this G7 fixture requires an explicit new check for multiple targets')
        old.act({type:'select',pane:'a',selection:id,focus:'a-producer'})
        assert.equal(old.pane().place.selection,id)
        const previous=old.producer('a')?old.pane().place.selection:null
        if(previous) old.act({type:'back',pane:'a'})
        const priorBack=old.pane().place.selection
        assert.ok(now.select('a',id))
        const before=now.pane('a')
        const {options}=now.menu('a')
        const moved=now.follow('a',options[0]?.key)
        const selected=now.pane('a').place.selection
        if(moved) now.back('a')
        const after=now.pane('a')
        record(before,before,options[0]?.key,options,moved,selected,after)
        assert.deepEqual(options.map(o=>o.link.to),expected)
        assert.equal(moved,expected.length===1)
        assert.equal(selected,expected[0]??id)
        assert.deepEqual(after.place,before.place)
        assert.deepEqual(after.back,before.back)
        if(!moved) assert.deepEqual(after,before)
        assert.deepEqual(after.answer,answer)
        evidence.push({role,at,id,expected,previous,priorBack,selected,moved,returned:after.place.selection})
      }
      assert.deepEqual(old.commandLog,[])
    }
  }
  assert.equal(simulations(),1)
  assert.deepEqual(now.commands,[])
  assert.equal(evidence.length,67)
  const corrected=evidence.filter(r=>r.previous!==(r.expected[0]??null)||r.priorBack!==r.id)
  assert.equal(corrected.length,32)
  const receipt=corrected.find(r=>r.id==='P.in'&&r.at===1352&&r.role==='record')
  assert.equal(receipt.previous,'R@3')
  assert.equal(receipt.priorBack,'start')
  const legal=evidence.filter(r=>r.moved)
  assert.equal(legal.length,5)
  const s=runTrade()
  s.select('a','start')
  const source=s.pane('a')
  const key=s.menu('a').options[0].key
  const peer=s.split()
  function reject(which,requested,source) {
    const before=s.pane(which),opts=s.menu(which).options
    const moved=s.follow(which,requested),after=s.pane(which)
    assert.equal(moved,false)
    assert.deepEqual(after,before)
    record(before,source,requested,opts,moved,after.place.selection,after)
  }
  const other=runTrade()
  other.select('a','start')
  assert.equal(s.pane('a').generation,other.pane('a').generation)
  reject('a',other.menu('a').options[0].key,other.pane('a'))
  reject(peer,key,source)
  s.select('a','P.in')
  reject('a',key,source)
  s.select('a','start')
  const former=s.pane('a'),expired=s.menu('a').options[0].key
  s.seek('a',1352)
  // A re-read must change the concrete key even when its subject stays the same.
  if(s.pane('a').generation===former.generation){s.seek('a',1360);s.seek('a',1352)}
  assert.notEqual(s.pane('a').generation,former.generation)
  reject('a',expired,former)
  const current=s.menu('a').options[0].key
  const beforeClose=s.pane('a')
  s.close()
  const closed=s.pane('a')
  assert.equal(s.follow('a',current),false)
  assert.deepEqual(s.pane('a'),closed)
  assert.deepEqual(s.menu('a').options,[])
  assert.equal(closed.place.selection,beforeClose.place.selection)
  record(closed,beforeClose,current,s.menu('a').options,false,closed.place.selection,closed)
  const [foreign,cross,event,expiredKey,denied]=requests.slice(67)
  assert.notEqual(foreign.current.session,foreign.offered.session)
  assert.deepEqual({...foreign.current,session:foreign.offered.session},foreign.offered)
  assert.notEqual(cross.current.pane,cross.offered.pane)
  assert.notEqual(event.place.selected,event.offeredEvent)
  assert.notEqual(expiredKey.current.generation,expiredKey.offered.generation)
  assert.deepEqual({...expiredKey.current,generation:expiredKey.offered.generation},expiredKey.offered)
  assert.ok(!denied.available&&!denied.rows.length)
  assert.equal(ids.size,3)
  assert.deepEqual(s.commands,[])
  const control=runTrade()
  control.select('a','start')
  const second=control.split(),untouched=control.pane(second)
  const frames=[]
  for(const id of ['R@3','valuation@3','calculation@1']){
    frames.push(control.pane('a'))
    const option=control.menu('a').options.find(o=>o.link.to===id)
    assert.ok(control.follow('a',option.key))
    assert.equal(control.pane('a').place.selection,id)
  }
  for(const frame of frames.reverse()){
    control.back('a')
    assert.deepEqual(control.pane('a').place,frame.place)
    assert.deepEqual(control.pane('a').back,frame.back)
  }
  assert.deepEqual(control.commands,[])
  assert.deepEqual(control.pane(second),untouched)
  await save('cases',evidence)
  await save('requests',requests)
  await save('actual',decisions)
  console.log('67 selected events, 32 previous mismatches, 5 valid moves, 62 unavailable. Five extra refusals and nested Back checked.')
})

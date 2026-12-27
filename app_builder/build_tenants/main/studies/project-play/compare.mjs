import assert from 'node:assert/strict'
import {readFile,writeFile} from 'node:fs/promises'
import {assembled,here,digest} from './stage.mjs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'

async function compare(folder) {
  const {createStudy,makeWorld}=await import(pathToFileURL(join(folder,'../one-world-play/model.mjs')))
  const {runTrade,openCatalogue,simulations,projects,itemId}=await import(pathToFileURL(join(folder,'session.mjs')))
  const world=makeWorld()
  const current=runTrade()
  const counts={preserved:0,corrected:0,unavailable:0}
  const reads=[]
  for (const role of ['record','controller','desk','observer']) {
    current.reader('a',role)
    for (const at of [1320,1321,1328,1352,1360]) {
      const base=createStudy({world})
      base.predict('Skip')
      base.setRole('a',role)
      base.seek('a',at)
      current.seek('a',at)
      const answer=base.pane().answer
      assert.deepEqual(current.pane('a').answer,answer)
      const outcomes={}
      for (const {id} of answer.facts) {
        // Expected result comes from the raw permitted relation, outside the candidate.
        const matches=answer.relations.filter(r=>r.event===id && r.type==='producer')
        assert.ok(matches.length<=1,'multiple roots need an explicit choice')
        const expected=matches[0]?.from??null
        base.act({type:'select',pane:'a',selection:id,focus:'a-producer'})
        const was=base.producer('a')?base.pane().place.selection:null
        if (was) base.act({type:'back',pane:'a'})
        assert.ok(current.select('a',id))
        const before=current.pane('a')
        const options=current.menu('a').options
        assert.equal(options.length,matches.length)
        const moved=current.follow('a',options[0]?.key)
        const now=moved?current.pane('a').place.selection:null
        assert.equal(now,expected)
        if (moved) current.back('a')
        else assert.deepEqual(current.pane('a'),before)
        const after=current.pane('a')
        assert.deepEqual(after.place,before.place)
        assert.deepEqual(after.back,before.back)
        assert.deepEqual(after.answer,answer)
        const outcome=now!==was?'corrected':moved?'preserved':'unavailable'
        if (outcome==='corrected') {
          assert.equal(was,'R@3')
          assert.equal(base.pane().place.selection,'start')
          assert.equal(now,null)
        } else assert.equal(base.pane().place.selection,id)
        counts[outcome]++
        outcomes[id]=outcome
      }
      assert.deepEqual(base.commandLog,[])
      assert.ok(base.invariant())
      reads.push({role,at,answer:digest(JSON.stringify(answer)),outcomes})
    }
  }
  assert.deepEqual(current.commands,[])
  const library={models:projects.models.length,items:0,links:0}
  for(const model of projects.models) for(const item of model.items) {
    const from=itemId(model,item)
    const session=openCatalogue(from)
    library.items++
    const expected=model.links.filter(link=>link.from===item.id)
    const options=session.menu('a').options
    assert.equal(options.length,expected.length)
    for(const {label,to} of expected) {
      const target=to.model+'@'+to.revision+'/'+to.item
      const choice=session.menu('a').options.find(o=>o.link.to===target&&o.link.label===label)
      assert.ok(choice,from+' to '+target)
      const before=session.pane('a')
      assert.ok(session.follow('a',choice.key))
      assert.equal(session.pane('a').place.selection,target)
      session.back('a')
      assert.deepEqual(session.pane('a').place,before.place)
      assert.deepEqual(session.pane('a').back,before.back)
      assert.deepEqual(session.commands,[])
      library.links++
    }
    session.close()
  }
  assert.equal(simulations(),1)
  const files=['candidate/selection.ts','visits.mjs','session.mjs']
  const sources=Object.fromEntries(await Promise.all(files.map(async file=>[file,digest(await readFile(join(folder,file)))])))
  return {baseline:'play-6f94fb0420d5fde3',sources,counts,library,simulations:simulations(),commands:current.commands,reads}
}

const result=await assembled([],compare)
const record=join(here,'comparison.json')
if(process.argv.includes('--record')) await writeFile(record,JSON.stringify(result,null,2)+'\n',{flag:'wx'})
assert.deepEqual(result,JSON.parse(await readFile(record,'utf8')))
console.log('Reproduced',result.reads.length,'permitted answers',result.counts,result.library)

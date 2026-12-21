// B-001-F5. A wording mismatch invalidates a trace, independently of draft validity.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {baseline,blank,empty} from '../code/contracts.ts'
import {initial,update} from '../code/state.ts'
import {observe,read,storageKey,type Store} from '../code/storage.ts'
import {initialTrace} from '../code/trade.ts'

const draft={id:1,fields:{...blank(),title:'Keep me',purpose:'Check a price'},note:'Original',base:null}
const valid={id:2,plan:baseline,steps:initialTrace}
const damaged=structuredClone({...valid,id:3})
damaged.steps[1].detail+=' '
const raw=JSON.stringify({...empty(),serial:3,drafts:[draft],runs:[damaged,valid]})

for(const mode of ['success','archive refused','active refused','lost reply','changed']){
  test('B-001-F5 preserves the original library on '+mode,()=>{
    const data=new Map([[storageKey,raw]])
    let miss=false
    const store:Store={
      getItem:k=>{
        if(miss){miss=false;throw Error('Unavailable')}
        return data.get(k)??null
      },
      setItem:(k,value)=>{
        if(mode===(k===storageKey?'active refused':'archive refused'))throw Error('Full')
        data.set(k,value)
        if(k===storageKey&&mode==='lost reply')miss=true
      }
    }
    const load=()=>observe({kind:'read'},store)
    const [limited,boot]=update(initial(true),load())
    assert.deepEqual(boot,[])
    assert.equal(limited.storage,'limited')
    assert.deepEqual(limited.library.drafts,[draft])
    assert.deepEqual(limited.library.runs,[valid])
    assert.deepEqual(limited.recovery?.ids,[3])
    assert.equal(read(store),undefined)
    assert.deepEqual(update(limited,{type:'restore',id:3})[1],[])
    assert.deepEqual(update(limited,{type:'run'})[1],[])
    const [pending,commands]=update(limited,{type:'restoreLibrary'})
    const [cmd]=commands
    assert.equal(commands.length,1)
    assert.ok(cmd.kind==='save')
    if(mode==='changed')data.set(storageKey,raw+' ')
    const [observed]=update(pending,observe(cmd,store))
    if(mode==='changed'){
      assert.equal(observed.storage,'changed')
      assert.deepEqual([...data.values()],[raw+' '])
      return
    }
    if(mode.endsWith('refused')){
      assert.equal(observed.storage,'limited')
      assert.equal(data.get(storageKey),raw)
      assert.deepEqual(observed.library.drafts,[draft])
      return
    }
    let restored=observed
    if(mode==='lost reply'){
      assert.equal(observed.storage,'uncertain')
      assert.deepEqual(update(observed,{type:'restoreLibrary'})[1],[])
      restored=update(observed,load())[0]
    }
    assert.equal(restored.storage,'ok')
    assert.equal(data.get(storageKey+'.archive.4'),raw)
    assert.deepEqual(read(store),{...empty(),serial:4,drafts:[draft],runs:[valid]})
  })
}

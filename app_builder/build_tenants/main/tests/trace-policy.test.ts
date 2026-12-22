// T-022. Check the generated table against the inspection contract, without a Lean dependency.
import {strict as assert} from 'node:assert'
import {test} from 'node:test'
import {allows} from '../code/executive/trace/policy.ts'

test('The Trace gate matches every input in the inspection contract',()=>{
  const bit=[false,true]
  const modes=['tip','past'] as const
  const operations=['replay','navigate','append','view','live','retry'] as const
  let checked=0,accepted=0
  for(const isolated of bit)for(const mode of modes)for(const hasSpace of bit)
    for(const queueSpace of bit)for(const merge of bit){
      const tip=isolated&&mode==='tip'
      const expected={
        replay:isolated,
        navigate:tip&&hasSpace,
        append:tip&&hasSpace&&queueSpace,
        view:tip&&(hasSpace||merge),
        live:false,
        retry:false
      }
      for(const operation of operations){
        const input=[isolated,mode,operation,hasSpace,queueSpace,merge] as const
        const result=allows(...input)
        assert.equal(result,expected[operation],JSON.stringify(input))
        checked++
        if(result)accepted++
      }
    }
  assert.equal(checked,192)
  assert.equal(accepted,28)
})

test('Refuse malformed input even in positions replay would otherwise ignore',()=>{
  const call=allows as (...args:unknown[])=>boolean
  const valid=[true,'tip','replay',true,true,true]
  const replace=(index:number,value:unknown)=>valid.map((v,i)=>i===index?value:v)
  const coercible={toString(){throw Error('must not coerce input')}}
  for(const [i,value] of valid.entries()){
    for(const invalid of [undefined,null,0,1,'true','false','',Object(value),[value],coercible,Symbol()]){
      assert.equal(call(...replace(i,invalid)),false)
    }
  }
  for(const mode of ['Tip','past ','play','constructor','__proto__'])
    assert.equal(call(...replace(1,mode)),false)
  for(const op of ['Replay','replay ','submit','retryQ7','constructor','__proto__'])
    assert.equal(call(...replace(2,op)),false)
  assert.equal(call(...valid.slice(0,5)),false)
  assert.equal(call(...valid,'retry'),false)
})

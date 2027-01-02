import assert from 'node:assert/strict'
import {test} from 'node:test'
import {exampleWorld} from '../code/world.ts'
import {scenario} from '../code/projects/play/scenario-run.ts'

test('Reprice on demand without changing the supplied world or the earlier trial',()=>{
  const original=exampleWorld('oil'),run=scenario('oil')!
  const index=run.fields.find(f=>f.name==='Index X')!
  assert.equal(index.unit,'USD/bbl')
  assert.equal(index.value,'78')
  assert.equal(run.baseline.results[0].value,'$15,897.00')
  const trial=run.calculate({[index.id]:'79'})
  assert.deepEqual(trial.results.map(r=>r.value),['$16,097.00','200 bbl','Within limit'])
  assert.equal(trial.steps.find(s=>s.id==='physical')?.value,'$81,000.00')
  assert.ok(trial.steps.every(s=>!original.outputs.includes(s.id)))
  assert.deepEqual(run.calculate({}),run.baseline)
  assert.equal(trial.results[0].value,'$16,097.00')
  assert.deepEqual(exampleWorld('oil'),original)
})

test('Blank or invalid inputs block dependent outputs. Zero remains a supplied value',()=>{
  const run=scenario('oil')!
  const index=run.fields.find(f=>f.name==='Index X')!
  for(const value of ['','invalid','-2','1.001']){
    const trial=run.calculate({[index.id]:value})
    assert.ok(trial.issues[0].includes(index.name))
    assert.equal(trial.results[0].status,'blocked')
    assert.equal(trial.results[1].value,'200 bbl')
  }
  const zero=run.calculate({[index.id]:'0'})
  assert.deepEqual(zero.issues,[])
  assert.equal(zero.results[0].value,'$297.00')
})

test('Model fields, rate units and outputs also work for unrelated samples',()=>{
  assert.equal(scenario('unregistered'),null)
  const run=scenario('oil')!
  assert.equal(run.fields.find(f=>f.name==='Hedge limit')?.unit,'Maximum cover (%)')
  const price=run.fields.find(f=>f.name==='Cash hedge H42')!
  assert.equal(price.unit,'Fixed price (USD/bbl)')
  for(const [id,label,unit,value,expected] of [
    ['energy','Power','kW','4','12 kWh'],
    ['manufacturing','Accepted pieces','pieces','75','50 pieces/h']
  ]){
    const other=scenario(id)!
    const field=other.fields.find(f=>f.name===label)!
    assert.equal(field.unit,unit)
    assert.equal(other.calculate({[field.id]:value}).results[0].value,expected)
  }
})

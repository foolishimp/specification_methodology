// T-001 · REQ-MODEL-001, REQ-MODEL-003, REQ-MODEL-005, REQ-UX-001.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { examples } from '../code/projects/examples.ts'
import { Model, findItem, stamp } from '../code/projects/model.ts'

const method = examples.find(m => m.id === 'stdo-method')!
const builder = examples.find(m => m.id === 'stdo-builder')!

function step(model: Model, from: string, label: string) {
  const link = model.links.find(l => l.from === from && l.label === label)
  assert.ok(link, `Missing link from ${from} via ${label}`)
  const target = findItem(examples, link.to)
  assert.ok(target, `Unresolved target ${JSON.stringify(link.to)}`)
  return target
}

test('Each example link has a real origin and one exact destination', () => {
  assert.equal(examples.length, 2)
  assert.equal(method.revision, '2')
  assert.equal(builder.revision, '2')
  for (const model of examples) {
    assert.deepEqual(Model.parse(JSON.parse(JSON.stringify(model))), model)
    const ids = new Set(model.items.map(i => i.id))
    assert.equal(ids.size, model.items.length)
    for (const link of model.links) {
      assert.ok(ids.has(link.from))
      assert.ok(findItem([builder, method], link.to))
      assert.equal(findItem(examples, {...link.to, revision: 'unavailable'}), undefined)
    }
  }
})

test('Trace a rule through intake and a person to a distinct application policy', () => {
  const obligation = method.items.find(i => i.id === 'work-authority')!
  assert.ok(obligation.evidence.some(e => e.source.includes('Execution contract admission')))
  const intake = step(method, obligation.id, 'applies to')
  const person = step(method, intake.id, 'asks for')
  assert.equal(person.kind, 'Human decision')
  const policy = step(method, person.id, 'informs')
  assert.equal(policy, builder.items.find(i => i.id === 'selection'))
  assert.equal(method.links.find(l => l.from === person.id && l.to.model === builder.id)?.kind, 'relation')
  const operation = step(builder, policy.id, 'uses')
  assert.equal(step(builder, operation.id, 'checks rules with').id, 'priority')
  assert.equal(step(builder, operation.id, 'compares names with').id, 'by-name')
  const back = builder.links.find(l => l.to.model === method.id && l.to.item === 'lane')
  assert.equal(back?.kind, 'relation', 'A comparison between two vocabularies cannot bind an input')
})

test('Changing the assumed limit changes a recorded result while the actual limit stays unknown', () => {
  const missing = step(builder, 'take-up', 'needs')
  assert.equal(missing.basis, 'unknown')
  assert.equal(missing.id, 'limit')
  const checks = step(builder, 'take-up', 'tested by')
  assert.equal(checks.basis, 'observed')
  assert.ok(checks.evidence.some(e => e.source.startsWith('stdo-builder-') && e.detail.includes('induct-ticket')))
  assert.ok(checks.evidence.some(e => /limit of one/i.test(e.detail) && /none\/limit/.test(e.detail)))
  assert.ok(checks.evidence.some(e => /limit of two/i.test(e.detail) && /T-001/.test(e.detail)))
  const input = builder.links.find(l => l.to.item === missing.id)
  assert.equal(input?.kind, 'input')
  assert.equal(input?.input, 'active-limit')
  assert.deepEqual(builder.items.find(i => i.id === input?.from)?.requires, ['active-limit'])
  assert.equal(builder.links.find(l => l.to.item === checks.id)?.kind, 'evidence')
})

test('An unconfirmed effect and assessment of the work have distinct evidence', () => {
  const assessment = step(method, 'owner', 'assessed in')
  const uncertain = step(method, assessment.id, 'checks for')
  assert.equal(uncertain.basis, 'unknown')
  assert.ok(uncertain.evidence.some(e => e.source.includes('Effects') && e.detail.includes('completion_unknown')))
  assert.ok(assessment.evidence.some(e => e.source.includes('Condition-based closure and reuse')))
})

test('Reordering preserves the example while deleting the input link leaves an identifiable gap', () => {
  const copy = Model.parse(builder)
  copy.items.reverse()
  copy.links.reverse()
  assert.equal(stamp(copy), stamp(builder))
  copy.links = copy.links.filter(link => link.input !== 'active-limit')
  assert.notEqual(stamp(copy), stamp(builder))
  assert.deepEqual(copy.items.find(i => i.id === 'take-up')?.requires, ['active-limit'])
  assert.equal(copy.links.some(link => link.to.item === 'limit'), false)
  assert.deepEqual(copy.items.find(i => i.id === 'probe'), builder.items.find(i => i.id === 'probe'))
})

test('The 3.3.5 startup instructions distinguish direct work, coordination and permission to write',()=>{
  const roles=step(method,'work-authority','coordinates through')
  assert.equal(roles.id,'coordination')
  assert.deepEqual(roles.evidence.map(e=>e.source),['AGENTS','CLAUDE'].map(client=>
    'stdo://releases/v3.3.5/standards/templates/'+client+'_TEMPLATE.md · STDO Bootstrap'))
  assert.match(roles.summary,/separately authorised Writer/)
  assert.equal(step(method,roles.id,'preserves independent').id,'assessment')
  assert.ok(builder.items.some(item=>item.evidence.some(e=>e.source.includes('3.3.3-dev.w52b.g771c83dda8'))))
})

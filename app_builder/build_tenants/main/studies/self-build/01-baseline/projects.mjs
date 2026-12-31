// Run via stdin in the extracted main tenant. Use the seed's own readers.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Model} from './code/projects/model.ts'
import {Project, recovery, update} from './code/projects/state.ts'
import {verifyWorkspace} from './code/executive/project.ts'

const load = path => JSON.parse(readFileSync('../../' + path, 'utf8'))
const models = load('examples/project-recovery/models.json').map(m => Model.parse(m))
const saved = Project.parse(load('examples/project-recovery/project.json'))
assert.equal(saved.view.selection.item, 'gap')
assert.equal(saved.trail.length, 6)
for (const pin of saved.members) {
  assert.equal(recovery(saved, models, pin), null)
  assert.equal(recovery(saved, [], pin), 'import')
  const changed = models.map(m => ({...m, title: m.title + '!'}))
  assert.equal(recovery(saved, changed, pin), 'conflict')
}
let p = saved
while (p.trail.length) {
  const result = update(p, models, {type: 'back'})
  assert.equal(result.error, undefined)
  assert.deepEqual(result.project.view, p.trail.at(-1))
  assert.deepEqual(result.project.trail, p.trail.slice(0, -1))
  p = result.project
}
const empty = update(p, models, {type: 'back'})
assert.equal(empty.error, 'No previous visit.')
assert.deepEqual(empty.project, p)
const proposal = '.ai-workspace/comments/codex/20261228T224807-multiverse-product-definition/build-multiverse/'
const file = load(proposal + 'application-project.json')
const portable = load(proposal + 'review.json')
const workspace = await verifyWorkspace(file)
const chain = workspace.applications[0].reviews
assert.deepEqual(chain, [portable.previous, portable.review])
assert.deepEqual(chain.map(r => r.brief.revision), ['1', '2'])
for (const review of chain) {
  for (const model of models) assert.deepEqual(review.models.find(m => m.id === model.id), model)
}
assert.equal(Project.safeParse(file).success, false)
await assert.rejects(verifyWorkspace(saved))
await verifyWorkspace(load('examples/self-evolution/challenge-project.json'))
console.log('Verified recovery, missing and changed sources, six Back steps and empty refusal')
console.log('Verified application histories, portable parent and current review, pinned models and format separation')

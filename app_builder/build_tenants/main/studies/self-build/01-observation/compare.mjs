// Check the retained repetition or a new --replay results directory.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'

const seed = join(import.meta.dirname,'results')
const other = process.argv[2] ?? join(seed,'replay')
const read = (base,file) => JSON.parse(readFileSync(join(base,file)))
const hash = path => createHash('sha256').update(readFileSync(path)).digest('hex')
const first=read(seed,'observations.json'),second=read(other,'observations.json')
const a=read(seed,'build.json'),b=read(other,'build.json')
assert.equal(a.mode,'fresh')
assert.equal(b.mode,'replay')
assert.equal(hash(join(import.meta.dirname,'observe.mjs')),a.probeSHA256)
assert.equal(hash(join(import.meta.dirname,'run.mjs')),a.runnerSHA256)
assert.equal(hash(join(seed,'sources.sha256')),a.sourcesSHA256)
assert.equal(first.htmlSHA256,a.htmlSHA256)
assert.equal(second.htmlSHA256,b.htmlSHA256)
for(const field of ['runnerSHA256','probeSHA256','dependencyTreeSHA256','node','playwright'])
  assert.equal(b[field],a[field],field)
console.log('Source manifest identical',b.sourcesSHA256===a.sourcesSHA256,
  'HTML identical',b.htmlSHA256===a.htmlSHA256)
assert.equal(first.runs.length,6)
assert.equal(second.runs.length,4)
const omitTime=({started,finished,...run})=>run
for(const width of [1344,390]){
  const file=width+'-storage.json'
  const storage=read(seed,file)
  if(process.argv[2]) assert.equal(hash(join(seed,file)),hash(join(other,file)))
  const project=JSON.parse(storage.origins[0].localStorage[0].value)
  const prep=first.runs.find(r=>r.width===width && r.phase==='prepare')
  assert.deepEqual(prep.saved.project,project)
  for(const phase of ['Tab','Shift+Tab']){
    const match=r=>r.width===width && r.phase===phase
    const expected=first.runs.find(match)
    const run=second.runs.find(match)
    assert.deepEqual(run.reopened.project,project)
    assert.deepEqual(run.writes,[])
    assert.deepEqual(run.mutations,[])
    assert.deepEqual(run.errors,[])
    assert.deepEqual(run.requests,['GET '+first.url])
    assert.deepEqual(run.visits.map(v=>v.trail),[8,7,6,5,4,3,2,1,0])
    assert.deepEqual(run.visits.map(v=>v.stops.length),run.counts)
    assert.equal(run.total,run.counts.reduce((x,y)=>x+y))
    const back=run.visits[0]
    assert.deepEqual(back.view,project.trail.at(-1))
    assert.equal(back.focus,prep.prior.focus)
    assert.equal(back.current,prep.prior.current)
    console.log(width,phase,run.counts.join(','),'total',run.total,
      'first return scroll',JSON.stringify(back.scroll))
    assert.deepEqual(omitTime(run),omitTime(expected))
  }
}
console.log('Matched four reopened routes, 36 visits. Build identity reported separately.')

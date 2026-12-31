import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'

const read = path => readFileSync(new URL(path, import.meta.url))
const sha = data => createHash('sha256').update(data).digest('hex')
const records = new Map()
for (const line of read('RAW.sha256').toString().trim().split('\n')) {
  const [hash, path] = line.split('  ')
  const raw = path.endsWith('manifest.json') ? read(path) : gunzipSync(read(path+'.gz'))
  assert.equal(sha(raw), hash, path)
  records.set(path, JSON.parse(raw))
}
assert.equal(records.size, 8)
const pair = records.get('pair/report.json')
assert.equal(pair.status, 'compared')
assert.equal(pair.inputs.receipt, sha(read('../05-intake/proof/receipt.json')))
assert.equal(pair.inputs.review, sha(read('../04-spec/packet/review.json')))
assert.deepEqual(pair.runs.map(r => r.revision), ['1','2','2','1'])
const [a,b,b2,a2] = pair.runs.map(r => r.output)
assert.deepEqual(a,a2)
assert.deepEqual(b,b2)
assert.notEqual(a.page,b.page)
const builds = {}
for (const [id,dir,out] of [['A','seed',a],['B','successor',b]]) {
  const path = 'pair/'+dir+'/manifest.json'
  assert.equal(sha(read(path)), out.manifest)
  const manifest = records.get(path)
  assert.equal(manifest.files['index.html'], out.page)
  assert.equal(manifest.build, out.build)
  builds[id] = {sha256:out.page, tag:out.build}
}
const A = records.get('diags/A-button.json')
const B = records.get('diags/B-button.json')
const failure = {
  step:'B/1344/native-button/open', label:'same reopened host',
  actualSHA256:sha(JSON.stringify(B.host)), expectedSHA256:sha(JSON.stringify(A.host))
}
assert.notEqual(failure.actualSHA256, failure.expectedSHA256)
const source = read('../04r-browser/journey.mjs').toString().split('\n')
const additions = read('diags/journey.diff').toString().split('\n')
  .filter(line => line.startsWith('+') && !line.startsWith('+++')).map(line => line.slice(1))
assert.equal(additions.length,5)
const insertion = source.indexOf('        t.sample.reopened = summary(t,start)')
assert.equal(insertion,230)
source.splice(insertion+1,0,...additions)
const inputs = records.get('browserProof/report.json').inputs
assert.equal(inputs['journey.mjs'],sha(read('../04r-browser/journey.mjs')))
for (const dir of ['browserProof','browser2','diags/observed']) {
  const report = records.get(dir+'/report.json')
  assert.deepEqual(report.builds,builds)
  assert.equal(report.result,'falsified')
  assert.deepEqual(report.failures,[failure])
  assert.deepEqual(report.inputs,dir==='diags/observed' ?
    {...inputs,'journey.mjs':sha(source.join('\n'))} : inputs)
}
console.log('Three falsifications verified',failure)
// Attribute the difference only after proving the original inequality.
assert.equal(A.names.length,14)
assert.deepEqual(A.names,B.names)
assert.deepEqual(A.host.size,{width:967.6875,height:654})
assert.deepEqual(B.host.size,{width:967.6875,height:652.8125})
assert.equal(JSON.stringify({...A,host:{...A.host,size:B.host.size}}), JSON.stringify(B))
console.log('Only host.size.height differs, A 654 and B 652.8125. Storage key order identical.')
assert.deepEqual(pair.before,pair.after)
assert.equal(Object.keys(pair.before.proof).length,4)
for (const [dir,pins] of [['05-intake/proof',pair.before.proof],['04r-assembly',pair.before.assembly]]) {
  for (const [name,hash] of Object.entries(pins)) assert.equal(sha(read('../'+dir+'/'+name)),hash,name)
}
for (const name of ['probe.mjs','compare.mjs']) assert.equal(sha(read('../04r-browser/'+name)),inputs[name])

// Check retained evidence offline or replay against a fresh run directory.
// No page inputs or outputs are rewritten. A failure of the browser contract
// is an expected observation in specific rows, never a successful comparison.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {gunzipSync,gzipSync} from 'node:zlib'

const [tmp,mission,flag] = process.argv.slice(2)
const sha = bytes=>createHash('sha256').update(bytes).digest('hex')
const digest = obj=>sha(JSON.stringify(obj))
const eq = assert.deepStrictEqual
const runs = ['operator','native','observe-1344','observe-1051','observe-1050',
  'forward-1344','reverse-1344','forward-1050','reverse-1050','split-1344']
const data = tmp ? {} : JSON.parse(gunzipSync(readFileSync(join(import.meta.dirname,'evidence.json.gz'))))
const read = path=>readFileSync(path,'utf8')
const results = []
let original
for (const run of runs) {
  const split = run==='split-1344'
  const [mode,w] = run.split('-')
  const width = Number(w??1344)
  const dir = tmp && join(tmp,run)
  if (tmp) {
    const file = run==='operator'?join(mission,'browserProof/report.json'):
      join(dir,w?'proof/report.json':'report.json')
    data[run] = {report:read(file),captures:{}}
  }
  const {report,captures} = data[run]
  const r = JSON.parse(report)
  if (run==='operator') {
    eq(sha(report),'c2c025a4ce2ca3e9b8d4f37a35ea8760a3c3348c3ffb762c4a2ade0e25a01a86')
    original = r
  }
  eq(r.builds.A,original.builds.A)
  eq(r.builds.B,original.builds[split?'A':'B'])
  for (const [k,v] of Object.entries(original.inputs))
    if (!w || !['compare.mjs','journey.mjs'].includes(k)) eq(r.inputs[k],v)
  const success = width===1050
  eq(r.result,success?'satisfied':'falsified')
  const cases = r.sessions.flatMap(s=>s.cases).length
  eq([r.sessions.length,cases],success?[30,166]:split?[28,163]:[29,164])
  if (success) eq(r.failures,[])
  else {
    eq(r.failures.slice(0,-1).map(f=>f.step),split?
      ['B/1344/exact-key/key','B/1344/camera-key/key','B/390/exact-key/key','B/390/camera-key/key']:[])
    eq(r.failures.at(-1).step,(split?'A/1344/native-key':'B/'+width+'/native-button')+'/open')
    eq(r.failures.at(-1).label,'same reopened host')
  }
  const imported = original.sessions[0].finalStorage
  const hosts = [], stores = []
  const samples = r.sessions.filter(s=>s.phase.startsWith('native-'))
  for (const s of r.sessions) {
    eq(s.requests,1)
    eq(s.faults,[])
    eq(s.htmlSHA256,r.builds[s.id].sha256)
    if (s.phase==='import') eq([s.width,s.finalStorage],[width,imported])
    else eq([s.writes,s.mutations,s.finalStorage],[0,[],s.initialStorage])
  }
  for (const s of samples) {
    eq([s.width,s.initialStorage,s.reopened.project],[width,imported,original.sessions.at(-1).reopened.project])
    if (!w) continue
    const name = s.id+'-'+s.phase+'.json'
    if (tmp) captures[name] = read(join(dir,name))
    const {storage,host} = JSON.parse(captures[name])
    hosts.push(host)
    stores.push(storage)
    eq(digest(host),s.reopened.state)
    // Reproduce only 04r's storage fingerprint, using a separate copy of
    // the browser records. Keep the observed sequences and hosts intact.
    const copy = structuredClone(storage)
    const local = copy.origins[0].localStorage
    local.sort((a,b)=>a.name.localeCompare(b.name))
    eq(digest(copy),imported)
    const names = storage.origins[0].localStorage.map(k=>k.name)
    if (s.order!=='observe') {
      names.sort()
      if (s.order==='reverse') names.reverse()
    }
    eq(s.order,split?(s.phase==='native-key'?'reverse':'forward'):mode)
    eq(s.keys,names)
    const ids = names.filter(k=>k.startsWith('multiverse.v1.model.')).map(k=>JSON.parse(k.slice(20))[0])
    eq(s.catalog,['stdo-method','stdo-builder',...ids])
    eq(s.catalog,host.shelf.catalog.map(m=>m.id))
    eq(s.cards,host.shelf.catalog.map(m=>m.owner+' · '+m.id))
    const boxes = s.layout.boxes, map = boxes['#project-map']
    eq([s.layout.width,s.layout.height],[width,826])
    eq(host.size,{width:map.width,height:map.height})
    const expanded = s.id==='B' && width>1050
    eq(boxes['[aria-label=Back]'].height,expanded?39.1875:38)
    eq(boxes['.pv-bar'].height,success?59:expanded?62.1875:61)
    eq(map.height,success?660:expanded?652.8125:654)
    if (expanded) eq(boxes['[aria-label=Back]'].gridTemplateRows,'18.1875px 12px')
    if (s.id==='B') eq(boxes['.pv-key'].height,12)
  }
  if (!success) {
    eq(r.failures.at(-1).expectedSHA256,samples[0].reopened.state)
    eq(r.failures.at(-1).actualSHA256,samples.at(-1).reopened.state)
  }
  if (!w || run==='observe-1344') eq(r.failures,original.failures)
  if (split) {
    const [a,b] = hosts
    // Diagnostic copy only. The full host assertion already failed before keydown.
    assert.notDeepEqual(a.shelf.catalog,b.shelf.catalog)
    eq(b,{...a,shelf:{...a.shelf,catalog:[...a.shelf.catalog.slice(0,2),...a.shelf.catalog.slice(2).reverse()]}})
  } else if (w) {
    const [a,key,b] = hosts
    eq(a,key)
    for (const storage of stores) eq(storage,stores[0])
    if (success) {
      for (const host of hosts) eq(host,a)
      const after = samples.map(s=>s.cases[0].after.state)
      eq(after,[after[0],digest(a),after[0],after[0]])
      assert.notEqual(after[0],digest(a))
    } else {
      // Offline counterfactual predictions in both directions. Never fed
      // back to Playwright or to any comparison in the browser suite.
      const predict = (host,height)=>({...host,size:{...host.size,height}})
      eq(predict(a,652.8125),b)
      eq(JSON.stringify(predict(a,652.8125)),JSON.stringify(b))
      eq(digest(predict(a,652.8125)),r.failures[0].actualSHA256)
      eq(digest(predict(b,654)),r.failures[0].expectedSHA256)
      eq(samples[0].keys,samples[2].keys)
      eq(samples[0].cards,samples[2].cards)
    }
  }
  results.push({run,result:r.result,started:r.started,finished:r.finished,
    ms:Date.parse(r.finished)-Date.parse(r.started),sessions:r.sessions.length,cases,
    sha256:sha(report),reopened:samples.map(s=>s.reopened.state),failures:r.failures})
}
if (flag==='--pack' && tmp) process.stdout.write(gzipSync(JSON.stringify(data),{level:9}))
else console.log(JSON.stringify(results,null,2))

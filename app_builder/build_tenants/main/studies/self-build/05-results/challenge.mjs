// Deliberately bypass outer report hashes in memory to exercise the predicates.
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {json,read} from '../04s-assembly/files.mjs'
import {browser} from './browser.mjs'
import {audit} from './assembly.mjs'

const file=n=>join(import.meta.dirname,'raw',n+'.json')
const pair=json(file('pair')), sample=json(file('browser')), raw=json(file('reopened'))
const manifests=['seed','successor'].map(n=>read(file(n)))
const {rule}=await audit(pair,manifests)
browser(sample,pair,raw,rule)
for (const mutate of [
  p=>{p.runs[3].output.page=p.runs[1].output.page},
  p=>{p.runs[1].trace.bindings[0].key='ArrowUp'},
  p=>{p.commands[13].argv[9]='1'},
  p=>{p.commands[13].stdout=p.commands[5].stdout},
  p=>{p.commands[1].exit=2}
]) {
  const p=structuredClone(pair)
  mutate(p)
  await assert.rejects(audit(p,manifests),assert.AssertionError)
}
const faults=[
  s=>{s[0].mutations.pop()},
  s=>{s[1].cases[0].messages=['navigate/back']},
  s=>{s[2].cases.pop()},
  s=>{s[3].cases[0].after.trail=1},
  s=>{s[4].cases[11].keys.at(-1).prevented=true},
  s=>{s[6].stops.shift()},
  s=>{s[7].cases[0].messages=['navigate/back']},
  s=>{s[8].cases[0].clicks=0},
  s=>{s[9].cases[0].keydown.counts[0]=2},
  s=>{s[13].cases[0].after.camera[0]=0},
  s=>{s[21].cases[0].commands=[]},
  s=>{s[25].cases[0].after.dirty=false},
  s=>{s[26].writes=1},
  s=>{s[27].failed=true},
  s=>{s[28].reopened.state='wrong'},
  s=>{s[29].htmlSHA256=s[0].htmlSHA256}
]
for (const mutate of faults) {
  const b=structuredClone(sample)
  mutate(b.sessions)
  assert.throws(()=>browser(b,pair,raw,rule),assert.AssertionError)
}
const shorter=structuredClone(raw)
shorter.host.size.height=652.8125
assert.throws(()=>browser(sample,pair,shorter,rule),assert.AssertionError)
console.log('Clean controls passed. Rejected five assembly changes,',faults.length,'session changes and shortened host.')

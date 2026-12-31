// Run only in the restored tenant. Adapted from 03-calculus/project-checks.mjs.
// Exercise the real button expression against the two saved shelves and a camera control.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import React from 'react'
import {transformSync} from 'esbuild'
import {examples} from './code/projects/examples.ts'
import {Project,problem} from './code/projects/state.ts'
import {dirty,initial,transition} from './code/projects/host.ts'
import {load} from './code/projects/storage.ts'

const read = file => readFileSync(file,'utf8')
const json = file => JSON.parse(read(join(process.argv[2],file)))
const buttons = read('code/projects/Projects.tsx').match(/<button [^>]*aria-label="Back"[\s\S]*?<\/button>/g)
assert.equal(buttons?.length,1)
const {code} = transformSync('export function button(project,send,React,ArrowLeft){return ('+buttons[0]+')}',
  {loader:'tsx',format:'esm'})
const {button} = await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
const back = {type:'navigate',msg:{type:'back'}}
function probe(label,project,catalog,expected) {
  const original = structuredClone(project)
  const shelf = {catalog,projects:[project],issues:[]}
  for (const member of project.members) assert.equal(problem(project,catalog,member),null)
  const before = transition({...initial,shelf},{type:'resume',project})
  assert.equal(dirty(before),false)
  const messages = []
  const render = p => button(p,m=>messages.push(m),React,'span').props
  const control = render(project)
  assert.equal(control.disabled,false)
  control.onClick()
  assert.deepEqual(messages,[back])
  const target = original.trail.at(-1)
  assert.equal(target.selection.item,expected)
  const after = transition(before,messages[0])
  assert.deepEqual(after.project,{...original,view:target,trail:original.trail.slice(0,-1)})
  assert.deepEqual(after.commands,[{kind:'focus',place:target.focus,scrollY:target.scrollY}])
  assert.deepEqual(after.confirmed,original)
  assert.equal(dirty(after),true)
  const empty = {...project,trail:[]}
  assert.equal(render(empty).disabled,true)
  const forced = transition({...before,project:empty},back)
  assert.deepEqual(forced.project,empty)
  assert.deepEqual(forced.commands,[])
  assert.equal(forced.notice.text,'No previous visit.')
  console.log(JSON.stringify({label,from:original.trail.length,to:after.project.trail.length,
    target,messages,commands:after.commands,dirty:dirty(after),forced:forced.notice.text}))
}
for (const width of [1344,390]) {
  const {localStorage:rows} = json('01-observation/results/'+width+'-storage.json').origins[0]
  const shelf = load(examples,{length:rows.length,key:i=>rows[i].name,
    getItem:k=>rows.find(r=>r.name===k)?.value??null})
  assert.deepEqual(shelf.issues,[])
  assert.equal(shelf.projects.length,1)
  const [p] = shelf.projects
  assert.equal(p.trail.length,9)
  assert.equal(p.view.focus,'evidence')
  assert.deepEqual(p.view.selection,{model:'stdo-builder',revision:'2',item:'probe'})
  probe(width,p,shelf.catalog,'take-up')
}
const p = Project.parse(json('02-model/project.json'))
// Change the target in memory only. The stored example has default zoom on the trail.
Object.assign(p.trail.at(-1),{x:41,y:-7,zoom:1.25})
probe('constructed camera',p,json('02-model/models.json'),'whole')

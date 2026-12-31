import {transfer} from './transfer.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {catalogue,sha} from '../../navigation-calculus-5/catalogue.mjs'
import {execute,replay} from './calculus.ts'
import {bind} from './recipes.ts'
import {raw} from './witnesses.mjs'
import {projects} from './project-checks.mjs'

const data=catalogue()
assert.equal(data.revision,'10627c7985ca1faf22d71c54e2569987241ef2d41d9da43ef466d78091f72ee7')
// Keep the count attached to its build and table cell. No observations of
// personal effort, a shortest path or a current page are encoded here.
function forwardCount(text,build){
  const record=text.split('## Keyboard observations')[1]?.split('## Record of copies')[0]
  if(!record?.includes('`'+build+'`'))return null
  const match=record.match(/^\| Tab only \| (\d+),/m)
  return match?Number(match[1]):null
}
const source=readFileSync(new URL('../../../../../scripts/t001-transfer/README.md',import.meta.url),'utf8')
assert.equal(forwardCount(source,'ca07ef92'),5)
assert.equal(forwardCount(source,'ed2828d2afb4'),null)
assert.equal(forwardCount(source.replace('| Tab only |',''),'ca07ef92'),null)
const cases={}
const [mode,name]=process.argv.slice(2)
let example
const digest=x=>sha(JSON.stringify(x))

function run(label,input,sequence,override={},expected='complete',tape=[]){
  const {recipe,grant}=bind(input,sequence)
  const trace=execute(input,recipe,{...grant,...override},tape)
  assert.equal(trace.end,expected,label+' ended with '+trace.end)
  raw(input,trace)
  replay(input,JSON.parse(JSON.stringify(trace)))
  assert(!Object.hasOwn(cases,label))
  const keep=['button','handover','recovery','settlement','completion_unknown','revoked save']
  cases[label]={...(keep.includes(label)?{recipe}:{}),end:trace.end,steps:trace.steps.length,
    readings:trace.steps.flatMap(s=>s.view?.observation?.answer.value??[]),
    effects:trace.effects.map(e=>e.kind??e.type),sha256:digest(trace)}
  if(mode==='--trace'&&label===name){
    example={input:input.receiver==='projects'?input:input.data.revision,trace}
  }
  return trace
}

projects(data,run)
transfer(data,run)

assert.equal(sha(JSON.stringify(data)),sha(JSON.stringify(catalogue())))
const report={revision:data.revision,sources:Object.keys(data.sources).length,
  subjects:Object.keys(data.nodes).length,traces:Object.keys(cases).length,
  steps:Object.values(cases).reduce((n,c)=>n+c.steps,0),cases}
if(mode==='--report')console.log(JSON.stringify(report,null,2))
else{
  assert(mode===undefined||mode==='--trace')
  assert.deepEqual(report,JSON.parse(readFileSync(new URL('summary.json',import.meta.url))))
  if(mode==='--trace'){
    assert(example,'unknown trace')
    console.log(JSON.stringify(example,null,2))
  }else console.log(report.traces+' traces matched, '+report.steps+' steps')
}

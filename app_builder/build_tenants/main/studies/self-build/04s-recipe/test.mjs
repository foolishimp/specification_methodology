import assert from 'node:assert/strict'
import {execFileSync, spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {cpSync, linkSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, unlinkSync, writeFileSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {makeReview,verifyPacket} from '../../../code/executive/review.ts'
import {selectMapping} from './mapping.mjs'
import {compile} from './compile.mjs'
import {exercise} from './exercise.mjs'

const here = import.meta.dirname
const local = resolve(here,'../../..')
const base = join(here,'../01-baseline')
const sha = value => createHash('sha256').update(value).digest('hex')
const subject = readdirSync(base).sort().map(name => sha(readFileSync(join(base,name)))+'  '+name+'\n').join('')
assert.equal(sha(subject),'0444e2ed7e55ce6c5d19f4b8f81972f143746ab961d3b5f6f7d01475b9823c9f')
const work = mkdtempSync('/private/tmp/mv-detached-')
const source = join(work,'synthetic.json')
const back = {type:'navigate',msg:{type:'back'}}
const search = {type:'focus',place:'search'}
const left = {key:'ArrowLeft',alt:true,shift:true,ctrl:false,meta:false,message:back}
const encode = bindings => JSON.stringify({format:'multiverse.keys/1',bindings})
const json = value => JSON.stringify(value,null,2)+'\n'

// Independent native fixture. Different purpose, owner, steps and words.
// No real proposal, predecessor, packed kit, browser or Builder input.
async function fixture(first=[],second=[left],mutate=()=>{}) {
  const models = [first,second].map((bindings,i) => ({
    format:'multiverse.model/1',id:'project-keys',revision:String(i+1),title:'Unit fixture',
    owner:'Synthetic author',summary:'Exercise the detached compiler.',links:[],
    items:[{id:'bindings',kind:'Keyboard mapping',title:'Test input',summary:'Test only',basis:'assumed',
      evidence:[{title:'Mapping',source:'multiverse.keys/1',detail:encode(bindings)}]}]
  }))
  const steps = models.map(m => ({id:'fixture-'+m.revision,title:'Read',kind:'program',
    owner:'Test',action:'Inspect input',sources:[{model:m.id,revision:m.revision,item:'bindings'}]}))
  mutate(models,steps)
  const review = await makeReview({id:'detached',revision:'A',title:'Detached probe',request:'Vary a key',
    interpretation:'Unit control',outcome:'Message only',proposal:'Local fixture',questions:[],constraints:[],checks:[],steps},models)
  return verifyPacket({review,previous:null})
}

async function negatives() {
  const unsafe = [
    {...left,key:'k',ctrl:true},{...left,key:'K',meta:true},{...left,key:'s',meta:true},
    {...left,key:'S',ctrl:true},{...left,meta:true},{...left,ctrl:true},{...left,alt:false},
    {...left,shift:false},{...left,shift:1},{...left,key:'ArrowDown'},
    {...left,selector:'body'},{...left,key:'");throw Error();//'},
    {...left,message:{type:'save'}},{...left,message:{type:'exit'}},
    {...left,message:{type:'focus',place:'files'}},{...left,message:{...back,origin:'search'}},
    {...left,message:{type:'navigate',msg:{type:'retrace',steps:1}}}
  ]
  for (const bindings of [...unsafe.map(b=>[b]),[left,left],[left,{...left,message:search}]]) {
    const {review} = await fixture([],bindings)
    assert.throws(()=>selectMapping(review,'2'),/noncanonical/)
    assert.throws(()=>selectMapping(review,'1'),/noncanonical/)
  }
  for (const mutate of [
    e=>{e.detail='{'},e=>{e.detail+=' '}, e=>{e.detail='{"bindings":[],"format":"multiverse.keys/1"}'},
    e=>{e.detail='{"format":"multiverse.keys/1","bindings":[],"bindings":[]}'},
    e=>{e.title='Other'},e=>{e.source='multiverse.keys/2'}
  ]) {
    const {review} = await fixture([],[],models=>mutate(models[0].items[0].evidence[0]))
    assert.throws(()=>selectMapping(review,'2'),/noncanonical/)
  }
  for (const mutate of [
    i=>{i.kind='Script'},i=>{i.basis='observed'},i=>{i.evidence.push({...i.evidence[0]})}
  ]) {
    const {review} = await fixture([],[],models=>mutate(models[1].items[0]))
    assert.throws(()=>selectMapping(review,'2'),/assumed/)
  }
  // Whole model present through a different item. A verified packet alone is insufficient.
  const indirect = await fixture([], [left], (models,steps)=>{
    models[1].items.push({...models[1].items[0],id:'decoy'})
    steps[1].sources[0].item='decoy'
  })
  assert.throws(()=>selectMapping(indirect.review,'2'),/directly cited/)
  const missing = await fixture([],[],(_,steps)=>steps.pop())
  assert.throws(()=>selectMapping(missing.review,'1'),/exactly two/)
  assert.throws(()=>compile([left],'',''),/anchor/)
  console.log('Rejected', unsafe.length+2, 'unsafe or multiple programs, 9 malformed records, indirect citation, missing member and absent anchor')
  return indirect
}

function restore(label) {
  const root = join(work,label)
  execFileSync('python3.13',['-IB',join(base,'baseline.py'),'restore',root])
  return join(root,'app_builder/build_tenants/main')
}

function apply(main, packet, revision, refusal, expected=sha(json(packet))) {
  writeFileSync(source,json(packet))
  const result = spawnSync(process.execPath,[join(here,'apply.mjs'),'--main',main,'--review',source,
    '--expected',expected,'--revision',revision],{encoding:'utf8'})
  if (refusal) {
    assert.equal(result.status,1,result.stdout)
    assert.match(result.stderr,refusal)
    return
  }
  assert.equal(result.status,0,result.stderr)
  const report = JSON.parse(result.stdout)
  assert.equal(report.packet,expected)
  assert.equal(report.review,packet.review.id)
  assert.deepEqual(report.source,{model:'project-keys',revision,item:'bindings'})
  assert.deepEqual(report.citedBy,['fixture-'+revision])
  for (const {file,after} of report.changes) assert.equal(after,sha(readFileSync(join(main,file))))
  return report
}

async function active(label, packet, revision, binding, typecheck=false) {
  const main = restore(label)
  const report = apply(main,packet,revision)
  assert.deepEqual(report.bindings,[binding])
  assert.deepEqual(report.changes.map(c=>c.file),['code/projects/keys.ts','code/projects/Projects.tsx','code/projects/projects.css'])
  console.log(label, JSON.stringify(report))
  apply(main,packet,revision,/Unexpected path|SHA-256 mismatch/)
  if (typecheck) {
    cpSync(join(local,'node_modules'),join(main,'node_modules'),{recursive:true,verbatimSymlinks:true})
    // Compile-time negative controls in a test-only copy of the generated module.
    const generated = readFileSync(join(main,'code/projects/keys.ts'),'utf8')
    writeFileSync(join(main,'code/projects/type-test.ts'),generated + `
export const valid: Binding = {...binding,key:'ArrowRight',message:{type:'focus',place:'search'}}
// @ts-expect-error Save is outside the local language.
export const save: Binding = {...binding,message:{type:'save'}}
// @ts-expect-error Ctrl cannot be enabled.
export const ctrl: Binding = {...binding,ctrl:true}
// @ts-expect-error No bare text key.
export const text: Binding = {...binding,key:'k'}
`)
    execFileSync(process.execPath,['node_modules/typescript/bin/tsc','--noEmit'],{cwd:main,stdio:'inherit'})
    console.log('Tenant TypeScript --noEmit passed including alternate binding and three expected errors')
  } else {
    cpSync(join(local,'node_modules/zod'),join(main,'node_modules/zod'),{recursive:true})
  }
  const keys = await import(pathToFileURL(join(main,'code/projects/keys.ts')))
  await exercise(keys,binding,main,typecheck)
  return report.changes
}

async function test() {
  console.log('Detached only',new Date().toISOString(),process.version,process.platform,process.arch)
  const packet = await fixture()
  const indirect = await negatives()
  const main = restore('pristine')
  const original = readFileSync(join(main,'code/projects/Projects.tsx'),'utf8')
  assert.throws(()=>compile([left],original + original,''),/anchor/)
  apply(local,packet,'2',/private temporary/)
  apply(main,packet,'3',/revision/)
  apply(main,packet,'1',/SHA-256 mismatch/,'0'.repeat(64))
  apply(main,indirect,'2',/directly cited/)
  const edited = structuredClone(packet)
  edited.review.brief.proposal = 'Changed after creation'
  apply(main,edited,'2',/content or identity changed/)
  const path = join(main,'code/projects/Projects.tsx')
  const bytes = readFileSync(path)
  writeFileSync(path,Buffer.concat([bytes,Buffer.from(' ')]))
  apply(main,packet,'2',/SHA-256 mismatch/)
  writeFileSync(path,bytes)
  const alias = join(work,'alias')
  symlinkSync(main,alias)
  apply(alias,packet,'2',/private temporary/)
  linkSync(path,join(work,'hard'))
  apply(main,packet,'2',/Unsafe file/)
  unlinkSync(join(work,'hard'))
  const linked = join(main,'code/projects/keys.ts')
  symlinkSync(path,linked)
  apply(main,packet,'2',/Unexpected path/)
  unlinkSync(linked)
  const empty = apply(main,packet,'1')
  assert.deepEqual(empty.changes,[])
  execFileSync('python3.13',['-IB',join(base,'baseline.py'),'check',resolve(main,'../../..')])
  console.log('CLI refusals and full 1376-file empty comparison passed', JSON.stringify(empty))
  const changes = await active('left',packet,'2',left,true)
  const swapped = await active('swapped',await fixture([left],[]),'1',left)
  assert.deepEqual(changes,swapped)
  for (const variant of [{...left,key:'ArrowUp'},{...left,message:search}]) {
    const output = await active(variant.key+'-'+variant.message.type,await fixture([],[variant]),'2',variant)
    assert.notEqual(output[0].after,changes[0].after)
    assert.deepEqual(output.slice(1),changes.slice(1))
  }
  console.log('Identical data moved across pins produced identical files. Key and action mutations changed only keys.ts.')
  console.log('PASS',new Date().toISOString())
}
try { await test() } finally { rmSync(work,{recursive:true,force:true}) }

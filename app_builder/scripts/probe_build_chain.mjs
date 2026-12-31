// T-008 · Optional local observations. Verify both installations and all
// source bytes before loading pure functions. Never start a Builder session.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'

process.chdir(fileURLToPath(new URL('../',import.meta.url)))
execFileSync('python3.13',['-IB','scripts/check_build_chain.py'],{stdio:'inherit'})

const read=file=>JSON.parse(readFileSync(file,'utf8'))
const sha=data=>createHash('sha256').update(data).digest('hex')
const definition=resolve('stdo_app_builder.json')
const basis=read(definition).constitution.stdo.basis
const graph=read('.stdo-builder/graph.json')
const registry=read('.stdo-builder/registry.json')
const builder=read('.stdo-builder/settings.json').builder
const root=join(process.env.STDO_BUILDER_PREFIX,'lib/stdo-builder','stdo-builder-'+builder.version)
const load=name=>import(pathToFileURL(join(root,'src/algorithms/'+name+'.js')).href)
const {methodOf}=await load('brief')
const {take_up}=await load('take_up')
const cut=new URL(basis.uri).pathname.split('/')[1]
const release={path:join(process.env.STDO_STORE,'releases',cut),manager:join(process.env.STDO_PREFIX,'bin/stdo'),store:process.env.STDO_STORE}
release.reader=join(release.path,'plugins/spec/scripts/read_basis.py')
const packet=(frame,source=release)=>methodOf({frame,basis:{places:{definition},release:source}})
const ux=reply=>reply.sections.filter(m=>m.file==='standards/UX.md').map(m=>m.section)

let call, headings
for(const step of ['design','build','tests','code']){
  for(const role of ['work','evaluation']){
    const frame=graph.vectors.find(v=>v.name==='write-'+step).frames[role]
    const reply=packet(frame)
    call??=reply.call
    assert.deepEqual(reply.call,call)
    headings??=ux(reply)
    assert.deepEqual(ux(reply),headings)
    assert.equal(new Set(headings).size,13)
    assert.equal(headings.length,13)
    assert.deepEqual(packet(frame,{...release,path:undefined}).sections,[])
    const reduced=packet({...frame,method:frame.method.filter(m=>m.section!=='Effect membrane')})
    assert.deepEqual(ux(reduced),headings.filter(h=>h!=='Effect membrane'))
  }
}
for(const term of ['Effect membrane','State transitions','Continuation and replay'])assert.ok(headings.includes(term))
assert.deepEqual(call,['python3','-B',release.reader,'read','--stdo',release.manager,'--store',release.store,'--definition',definition])
console.log('Eight methodOf projections and both omissions verified')

// Both trials use the same synthetic board. Only the assumed limit changes.
const input={
  graph:{graph,registry},
  board:{active:[{name:'A-example'}],backlog:[{name:'T-001'}],done:[]},
  held:['A-example'],named:'T-001',mainDone:false
}
assert.deepEqual(take_up({...input,limit:1}),{take:'none',why:'limit'})
assert.deepEqual(take_up({...input,limit:2}),{take:'ticket',name:'T-001',lane:'backlog'})
console.log('take_up returned none/limit at 1 and T-001/backlog at 2')

// Run each distinct projected UX heading once, plus the nested replay proof
// and the library references for admission, closure, effects and coordination.
for(const [member,terms] of Object.entries({
  'UX.md':[...headings,'Msg-replay proof'],
  'TICKETS.md':['Execution contract admission','Execution contracts','Lanes','Condition-based closure and reuse'],
  'ACTIVATION.md':['Admission','Effects'],
  'templates/AGENTS_TEMPLATE.md':['STDO Bootstrap'],
  'templates/CLAUDE_TEMPLATE.md':['STDO Bootstrap']
})){
  const file='standards/'+member
  const digest=sha(readFileSync(join(release.path,file)))
  for(const h of terms){
    const r=JSON.parse(execFileSync(call[0],[...call.slice(1),'--member',file,'--heading',h],{encoding:'utf8'}))
    assert.equal(r.valid,true)
    assert.equal(r.definition_sha256,sha(readFileSync(definition)))
    assert.equal(r.basis_uri,basis.uri)
    assert.equal(r.manifest_sha256,basis.manifest_sha256)
    assert.equal(r.member_uri,basis.uri+file)
    assert.equal(r.member_sha256,digest)
    assert.equal(r.sections.length,1)
    const [section]=r.sections
    assert.equal(section.heading,h)
    assert.ok(section.text.trim().length)
    assert.equal(sha(section.text),section.sha256)
  }
  console.log(member,terms.length,'exact reader responses')
}

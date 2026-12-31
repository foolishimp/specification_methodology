// Offline authoring and verification. All generated output stays in fresh private scratch.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {execFileSync,spawnSync} from 'node:child_process'
import {copyFileSync,lstatSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'

process.umask(0o077)
const here = import.meta.dirname
const study = resolve(here,'..')
const base = join(study,'01-baseline')
const temp = mkdtempSync('/private/tmp/mv-t039-spec.')
const tenant = join(temp,'seed/app_builder/build_tenants/main')
const kit = join(temp,'kit')
const output = join(temp,'retained')
const packet = join(output,'packet')
const read = p => readFileSync(p,'utf8')
const json = p => JSON.parse(read(p))
const writeJSON = (p,data) => writeFileSync(p,JSON.stringify(data,null,2)+'\n',{flag:'wx'})
const digest = bytes => createHash('sha256').update(bytes).digest('hex')
const hash = p => digest(readFileSync(p))
const node = process.execPath
const run = (cwd,cmd,...args) => execFileSync(cmd,args,{cwd,encoding:'utf8',maxBuffer:8*1024*1024})
const proxy = (...args) => JSON.parse(run(kit,node,'proxy.mjs',...args))
const refuse = (reason,...args) => {
  const r = spawnSync(node,['proxy.mjs',...args],{cwd:kit,encoding:'utf8'})
  assert.equal(r.status,1)
  const err = JSON.parse(r.stderr)
  assert.equal(err.status,'refused')
  assert.match(err.reason,reason)
  console.log('Refused',err.reason)
}
assert.ok(process.argv.length===2 || (process.argv.length===3 && process.argv[2]==='--prepare'))
console.log('Private scratch',temp)
const files = readdirSync(base).sort()
assert.equal(files.length,9)
const fingerprint = files.map(name=>{
  const path = join(base,name)
  assert.ok(lstatSync(path).isFile())
  return hash(path)+'  '+name+'\n'
}).join('')
assert.equal(digest(fingerprint),'0444e2ed7e55ce6c5d19f4b8f81972f143746ab961d3b5f6f7d01475b9823c9f')
run(here,'shasum','-a','256','-c','inputs.sha256')
run(resolve(here,'../../../../..'),'shasum','-a','256','-c',join(study,'01-observation/results/sources.sha256'))
for (const dir of ['02-model','03-evidence']) run(join(study,dir),'shasum','-a','256','-c','SHA256SUMS')
console.log(run(here,'python3.13','-IB','../03-history/check.py').trim())
console.log(run(here,'python3.13','-IB',join(base,'baseline.py'),'restore',join(temp,'seed')).trim())
run(here,'cp','-R','../../../node_modules',tenant)
const packed = JSON.parse(run(tenant,node,'code/executive/proxy.mjs','pack','--out',kit))
assert.equal(packed.build,'ed2828d2afb4')
assert.equal(packed.manifest,'dc80ed0cf7c789c27c72a11319e8dc391cc8bc1b9d1369bcf29dc887d49787ab')
assert.equal(hash(join(kit,'manifest.json')),packed.manifest)
console.log('Seed',packed.build,packed.manifest)
const restored = join(tenant,'studies/self-build')
mkdirSync(restored)
run(here,'cp','-R','../02-model',restored)
run(restored,node,'02-model/generate.mjs')
const support = JSON.parse(run(restored,node,'02-model/check.mjs'))
assert.equal(support.structure,'satisfied')
assert.equal(support.references,'satisfied')
assert.deepEqual(support.sources,[])
writeJSON(join(temp,'support.json'),support)
// This earlier reader also checks existing local dist canvas bytes. No page build here.
console.log(run(here,node,'../03-evidence/check.mjs','../../..',join(temp,'support.json')).trim())
copyFileSync(join(here,'button.mjs'),join(tenant,'button.mjs'))
console.log(run(tenant,node,'button.mjs',study).trim())

const document = join(here,'APP_SPECIFICATION.md')
const spec = hash(document)
const ref = (model,item,revision='study-1') => ({model,revision,item})
const step = (id,title,kind,owner,action,...sources) => ({id,title,kind,owner,action,sources})
const brief = {
  id:'projects-back-study',revision:'1',title:'Projects Back from reopened evidence',
  request:'the goal is to formalise our current tool set as foundational building blocks',
  interpretation:'Study Writer interpretation for T-039. Test one reusable operation in a synthetic investigation. Jim has not requested or chosen this shortcut.',
  outcome:'A falsifiable comparison with the real Projects Back button. Human benefit remains unknown.',
  proposal:'After independent inspection, vary only the selected mapping revision in isolated copies. Test whether Option+Shift+Left sends the same one Back message, restores the same visit and starts no other work.',
  constraints:[
    'APP_SPECIFICATION.md SHA-256 '+spec,
    'Use the frozen ed2828d2afb4 seed. Keep all saved originals intact. No disclosure, ticket, live handoff, publication or execution authority follows.',
    'Only the focused non-editable Projects work area with a trail may handle the chord. Exclude conflicts, text selections, overlays, composition, repeats and handled keys.',
    'Keep the accessible button. Derive its hint and aria-keyshortcuts from the binding. No browser navigation or automatic save.'
  ],
  assumptions:['The mapping pair is study data. The seed treats the mapping as evidence text. A separately reviewed local reader must validate and interpret it.'],
  questions:['Does this help a modeller in use?','Which conflicts remain on real devices and assistive technology?','Should the owner retain anything?'],
  checks:[
    'Compare 1, 2, 2, 1 within revisions first. Reject drift, missing pins, hard-coded selection and unexplained differences.',
    'From both saved widths compare nine visits to eight, the last view, focus and ordered commands. Also vary the map camera.',
    'On empty or conflicting input expect no shortcut command. On success expect one focus and a dirty project. Reopen the untouched save after rollback.'
  ],
  steps:[
    step('observe','Recover the observation','mixed','Study Writer',
      'Read the current six-Tab route and the older five-Tab comparator separately. Neither measures effort.',
      ref('return-observation','forward','1'),ref('observation','count')),
    step('trace','Locate the actual operation','program','Projects',
      'Follow the visit through the toolbar, pop, host, focus and test. Save is a separate action.',
      ref('multiverse','back'),ref('navigation','visit'),ref('apps','return'),ref('computation','pop'),
      ref('software','update'),ref('implementation','slice'),ref('implementation','test'),
      ref('software','host'),ref('software','focus'),ref('software','save')),
    step('inspect','Challenge both alternatives','human','Independent reviewer',
      'Inspect the frozen mapping and recipe before connection. Refuse a revision switch that supplies the shortcut.',
      ref('evolution','shortcut'),ref('project-keys','bindings','1'),ref('project-keys','bindings','2')),
    step('compare','Compare private copies after review','mixed','Separately assigned comparison Writer',
      'Trace the selected data to keyboard handling and presentation. Keep the camera, occurrence and saved copy distinct.',
      ref('multiverse','build'),ref('modelling','pin'),ref('representation','camera'),ref('workspace','private'),
      ref('runtime','replay'),ref('evolution','compare')),
    step('return','Return the evidence','human','Executive',
      'Keep adverse results and gaps. Return any retention decision to Jim. Do not infer permission to share.',
      ref('agency','owner'),ref('agency','hold'))
  ]
}
const mapping = (revision,bindings) => ({
  format:'multiverse.model/1',id:'project-keys',revision,title:'Projects keyboard mapping',
  summary:'A proposed local comparison input for Projects Back.',owner:'Multiverse study',
  items:[{id:'bindings',title:'Projects Back bindings',kind:'Keyboard mapping',
    summary:'Study hypothesis only. Read the complete evidence value under the pinned specification.',
    basis:'assumed',evidence:[{title:'Mapping',source:'multiverse.keys/1',
      detail:JSON.stringify({format:'multiverse.keys/1',bindings})}]}],links:[]
})
const pair = [mapping('1',[]),mapping('2',[{key:'ArrowLeft',alt:true,shift:true,ctrl:false,meta:false,
  message:{type:'navigate',msg:{type:'back'}}}])]
// A valid review alone cannot check the mapping vocabulary or the document.
const examples = read(document).matchAll(/^```json\n([^\n]+)\n```$/gm)
assert.deepEqual(Array.from(examples,m=>m[1]),pair.map(m=>m.items[0].evidence[0].detail))
const sources = [...json(join(study,'02-model/models.json')),json(join(study,'03-evidence/current.json')),...pair]
const models = join(temp,'sources.json')
const input = join(temp,'brief.json')
writeJSON(models,sources)
writeJSON(input,brief)
const full = join(temp,'native')
const {id,build,historySha256} = proxy('create','--models',models,'--brief',input,'--out',full)
assert.equal(build,packed.build)
const history = join(full,'history.json')
const review = join(full,'review.json')
const {review:r,previous} = json(review)
assert.deepEqual(r.brief,brief)
assert.equal(previous,null)
assert.equal(r.previous,null)
assert.equal(r.id,id)
assert.equal(r.models.length,sources.length+1)
for (const source of sources) {
  const matches = r.models.filter(m=>m.id===source.id && m.revision===source.revision)
  assert.deepEqual(matches,[source])
}
for (const m of pair) assert.deepEqual(r.brief.steps.flatMap(s=>s.sources).filter(x=>
  x.model===m.id && x.revision===m.revision),[ref(m.id,'bindings',m.revision)])
assert.equal(proxy('verify','--packet',full,'--models',models,'--expect',id).status,'verified')
const preview = JSON.parse(run(kit,node,'builder.mjs','preview',review))
assert.equal(preview.status,'preview')
assert.equal(preview.review,id)
assert.deepEqual(Buffer.from(preview.words),readFileSync(join(full,'proposal.txt')))
assert.equal(preview.sha256,hash(join(full,'proposal.txt')))
const project = join(temp,'composed')
const {projectSha256} = proxy('compose','--name','Return to evidence','--id','t039-back',
  '--history',history,'--active',brief.id,'--out',project)
const file = join(project,'project.json')
assert.equal(json(file).format,'multiverse.project/2')
assert.deepEqual(json(file).applications,[json(history)])
for (const target of [['--packet',review],['--history',history,'--expect-history',historySha256],
    ['--project',file,'--expect-project',projectSha256,'--app',brief.id]]) {
  const args = [...target,'--expect',id]
  assert.equal(proxy('verify',...args).status,'verified')
  const opened = proxy('resume',...args)
  assert.equal(opened.id,id)
  assert.equal(opened.request,brief.request)
  assert.deepEqual(opened.steps,brief.steps)
}

const overclaim = structuredClone(brief)
overclaim.steps[0].sources.push(ref('observation','effort'))
const unsupported = join(temp,'unsupported.json')
writeJSON(unsupported,overclaim)
refuse(/Unsupported source .*effort.*unknown/,'create','--brief',unsupported,'--models',models,'--out',join(temp,'overclaim'))
const bad = join(temp,'changed.json')
writeJSON(bad,sources.map(m=>m.id==='software'?{...m,title:'Substitute'}:m))
refuse(/Missing or changed source/,'verify','--packet',review,'--models',bad)
const missing = join(temp,'missing.json')
writeJSON(missing,sources.slice(0,-1))
refuse(/Missing source/,'create','--brief',input,'--models',missing,'--out',join(temp,'invalid'))
const changed = join(temp,'tampered.json')
const altered = json(review)
altered.review.models.find(m=>m.id==='project-keys' && m.revision==='2').items[0].evidence[0].detail =
  pair[0].items[0].evidence[0].detail
writeJSON(changed,altered)
refuse(/changed/,'verify','--packet',changed,'--expect',id)
refuse(/changed/,'resume','--project',file,'--expect-project','0'.repeat(64))
refuse(/changed/,'resume','--history',history,'--expect-history','0'.repeat(64))

mkdirSync(packet,{recursive:true})
for (const name of ['review.json','proposal.txt','history.json']) copyFileSync(join(full,name),join(packet,name))
writeFileSync(join(packet,'proposal.sha256'),preview.sha256+'  proposal.txt\n')
copyFileSync(file,join(output,'project.json'))
console.log({spec,id,packet:hash(review),proposal:preview.sha256,historySha256,projectSha256})
if (process.argv.length===2) {
  assert.deepEqual(readdirSync(join(here,'packet')).sort(),readdirSync(packet).sort())
  for (const path of ['project.json',...readdirSync(packet).map(name=>'packet/'+name)]) {
    assert.deepEqual(readFileSync(join(output,path)),readFileSync(join(here,path)),path+' differs')
  }
  console.log('All five retained outputs matched byte for byte.')
}

import assert from 'node:assert/strict'
import {test} from 'node:test'
import {spawnSync} from 'node:child_process'
import {existsSync,mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {createHash} from 'node:crypto'

const cli=resolve('code/executive/proxy.mjs')
const read=p=>readFileSync(p,'utf8')
const json=p=>JSON.parse(read(p))
const sha=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
function folder(t){
  const path=mkdtempSync(join(tmpdir(),'mv-executive-'))
  t.after(()=>rmSync(path,{recursive:true,force:true}))
  return path
}
function run(cwd,script,...args){
  const {status,stderr,stdout}=spawnSync(process.execPath,[script,...args],{cwd,encoding:'utf8',env:{}})
  assert.equal(status,0,stderr)
  return JSON.parse(stdout)
}
function refuse(cwd,script,...args){
  const {status,stderr,stdout}=spawnSync(process.execPath,[script,...args],{cwd,encoding:'utf8',env:{}})
  assert.notEqual(status,0,args.join(' '))
  assert.equal(stdout,'')
  assert.equal(JSON.parse(stderr).status,'refused')
}
const sample={format:'multiverse.model/1',id:'maps',revision:'A',title:'Survey',owner:'Museum',summary:'Provenance',
  items:[{id:'wall',title:'Map',summary:'Held in archive',kind:'Evidence',basis:'observed',evidence:[]}],links:[]}
const first={id:'exhibit',revision:'1',title:'展覧会',request:'  Show the map </script><script>bad()</script>\n',interpretation:'Visitors need a route.',
  checks:['Check permission.'],questions:['Which room?'],constraints:['Local only.'],proposal:'Review the loan.',outcome:'A plan',
  steps:[{id:'read',title:'Choose',owner:'Keeper',action:'Read it.',kind:'human',sources:[{model:'maps',revision:'A',item:'wall'}]}]}

test('An assistant can discover, create, resume, compare, inspect and regenerate a new subject offline',t=>{
  const cwd=folder(t),call=(...args)=>run(cwd,cli,...args),no=(...args)=>refuse(cwd,cli,...args)
  const source=['--models','map.json'],brief=['--brief','brief.json']
  const save=(file,value)=>writeFileSync(join(cwd,file),JSON.stringify(value))
  save('map.json',sample)
  save('brief.json',first)
  assert.ok(call('catalog').starters.length>1)
  assert.equal(call('catalog',...source).models[0].id,'maps')
  assert.deepEqual(call('search',...source,'--query','archive').matches[0].ref,first.steps[0].sources[0])
  assert.equal(call('inspect',...source,'--model','maps','--revision','A','--item','wall').item.title,'Map')
  no('inspect',...source,'--model','maps','--revision','B','--item','wall')
  no('create',...brief,'--out','invalid')
  no('create',...brief,...source,'--starter','chain','--out','invalid')
  assert.ok(!existsSync(join(cwd,'invalid')))
  const result=call('create',...brief,...source,'--out','one')
  const files=join(cwd,'one'),packet=json(join(files,'review.json'))
  const before=readdirSync(files).map(p=>sha(join(files,p)))
  assert.equal(packet.review.id,result.id)
  assert.equal(packet.previous,null)
  assert.deepEqual(json(join(files,'models.json')),packet.review.models)
  assert.deepEqual(json(join(files,'project.json')),packet.review.project)
  const page=read(join(files,'index.html'))
  assert.ok(!page.includes(first.request))
  const encoded=page.match(/<script id="mv-review" type="application\/octet-stream">([a-zA-Z0-9+/=]+)<\/script>/)[1]
  assert.deepEqual(JSON.parse(Buffer.from(encoded,'base64').toString()),packet)
  assert.equal(call('verify','--packet','one/review.json',...source).id,result.id)
  const resumed=call('resume','--packet','one')
  assert.equal(resumed.request,first.request)
  assert.deepEqual(resumed.questions,first.questions)
  assert.deepEqual(resumed.checks,first.checks)
  assert.ok(resumed.next.length)
  const revision={...first,revision:'B',feedback:'One more check',checks:[...first.checks,'Inspect the seal.']}
  save('brief.json',revision)
  const revise=['revise',...brief,'--from','one/review.json','--out','two']
  no(...revise)
  no(...revise,'--expect','0'.repeat(64))
  save('map.json',{...sample,owner:'Other'})
  no('verify','--packet','one/review.json',...source)
  no(...revise,'--expect',result.id,...source)
  assert.ok(!existsSync(join(cwd,'two')))
  const second=call(...revise,'--expect',result.id)
  const revised=json(join(cwd,'two/review.json'))
  save('brief.json',{...revision,revision:first.revision,proposal:'Conflicting revision'})
  no('revise',...brief,'--from','two','--expect',second.id,'--out','reused')
  assert.ok(!existsSync(join(cwd,'reused')))
  assert.deepEqual(revised.previous,packet.review)
  assert.equal(call('resume','--packet','two','--expect',second.id).previous,result.id)
  assert.match(call('compare','--from','one','--packet','two').changes.join(' '),/checks/i)
  save('changed.json',{...revised,previous:null})
  no('render','--packet','changed.json','--out','invalid')
  no('render','--packet','two','--out','one')
  no('verify','--packet','two','--expect',result.id)
  assert.ok(!existsSync(join(cwd,'invalid')))
  assert.deepEqual(readdirSync(files).map(p=>sha(join(files,p))),before)
  call('render','--packet','one/review.json','--out','restored')
  assert.deepEqual(readdirSync(files).map(p=>sha(join(cwd,'restored',p))),before)
})

test('Trial input pairs are explicit, typed and unique. Missing input affects only dependent results.',t=>{
  const cwd=folder(t),call=(...args)=>run(cwd,cli,...args),no=(...args)=>refuse(cwd,cli,...args)
  const oil=['--starter','oil-app']
  const fields=call('fields',...oil)
  assert.equal(fields.fields.find(f=>f.node==='index').value,'78')
  for(const setting of ['["index","value",79]','["index","unknown","79"]','["wrong","value","1"]','oops'])
    no('trial',...oil,'--set',setting)
  const change=['--set','["index","value","79"]']
  no('trial',...oil,...change,...change)
  no('trial','--starter','chain',...change)
  const result=call('trial',...oil,...change)
  assert.equal(result.baseline.results[0].value,'$15,897.00')
  assert.equal(result.trial.results[0].value,'$16,097.00')
  const paired=call('trial',...oil,...change,'--set','["firm","value","900"]')
  assert.deepEqual(paired.trial.results.map(r=>r.value),['$16,097.00','100 bbl','Review · 80 bbl over'])
  const partial=call('trial',...oil,'--set','["index","value",""]')
  assert.equal(partial.trial.results[0].status,'blocked')
  assert.equal(partial.trial.results[1].value,'200 bbl')
  assert.ok(partial.trial.issues.length)
  assert.equal(call('trial','--sample','energy','--set','["power","value","4"]').trial.results[0].value,'12 kWh')
  assert.deepEqual(readdirSync(cwd),[])
})

test('A frozen seed makes new review pages and previews the same intake away from the checkout',t=>{
  const cwd=folder(t),kit=join(cwd,'kit'),proxy=join(kit,'proxy.mjs')
  const pack=run(cwd,cli,'pack','--out','kit')
  const manifest=json(join(kit,'manifest.json'))
  assert.equal(manifest.build,pack.build)
  for(const [file,digest] of Object.entries(manifest.files))assert.equal(sha(join(kit,file)),digest)
  assert.ok(!existsSync(join(kit,'node_modules')))
  assert.ok(read(join(kit,'SKILL.md')).includes('resume'))
  const create=['create','--starter','chain','--brief','kit/briefs/multiverse.json','--out','one']
  const a=run(cwd,proxy,...create)
  const b=run(cwd,proxy,'revise','--from','one','--expect',a.id,'--brief','kit/briefs/multiverse-revised.json','--out','two')
  assert.equal(run(cwd,proxy,'resume','--packet','two').id,b.id)
  const preview=run(cwd,join(kit,'builder.mjs'),'preview','two/review.json')
  assert.equal(preview.status,'preview')
  assert.equal(preview.words,read(join(cwd,'two/proposal.txt')))
  assert.equal(preview.sha256,sha(join(cwd,'two/proposal.txt')))
  assert.equal(run(cwd,proxy,'trial','--sample','energy','--set','["power","value","4"]').trial.results[0].value,'12 kWh')
  assert.equal(run(cwd,proxy,'render','--packet','two/review.json','--out','restored').id,b.id)
  assert.equal(sha(join(cwd,'two/index.html')),sha(join(cwd,'restored/index.html')))
  writeFileSync(join(kit,'index.html'),'Changed')
  refuse(cwd,proxy,'render','--packet','one','--out','invalid')
  assert.ok(!existsSync(join(cwd,'invalid')))
})

test('Resume the exact file, correct a pending note and render any earlier branch without erasing siblings',t=>{
  const cwd=folder(t),call=(...args)=>run(cwd,cli,...args),no=(...args)=>refuse(cwd,cli,...args)
  const save=(name,value)=>writeFileSync(join(cwd,name),JSON.stringify(value))
  save('first.json',first)
  save('source.json',sample)
  const a=call('create','--brief','first.json','--models','source.json','--out','first')
  const h=json(a.history)
  const c={expected:a.id,step:'read',feedback:'  This was my note.\n',action:'Inspect the frame.',revision:'2'}
  const pending={...h,step:c.step,pending:c}
  save('history.json',pending)
  save('reply.json',c)
  const raw=sha(join(cwd,'history.json'))
  const restored=call('resume','--history','history.json')
  assert.equal(restored.historySha256,raw)
  assert.deepEqual(restored.pending,c)
  assert.equal(restored.step,'read')
  const revise=['correct','--history','history.json','--expect',a.id,'--correction','reply.json','--out','second']
  no(...revise)
  no(...revise,'--expect-history',a.historySha256)
  save('reply.json',{...c,feedback:'Silently changed.'})
  no(...revise,'--expect-history',raw)
  save('reply.json',c)
  assert.ok(!existsSync(join(cwd,'second')))
  const b=call(...revise,'--expect-history',raw)
  assert.equal(sha(b.history),b.historySha256)
  assert.equal(sha(join(cwd,'history.json')),raw)
  const other={...c,step:null,feedback:'Try the whole proposal.',action:'A different plan.',revision:'B'}
  save('reply.json',other)
  const branch=['correct','--history',b.history,'--expect-history',b.historySha256,'--expect',a.id,
    '--correction','reply.json','--out','branch']
  no(...branch)
  const d=call(...branch,'--select',a.id)
  const resumed=call('resume','--history',d.history,'--expect',d.id)
  assert.deepEqual(resumed.revisions.map(r=>r.previous),[null,a.id,a.id])
  assert.equal(resumed.proposal,other.action)
  assert.equal(resumed.pending,null)
  const back=call('render','--history',d.history,'--select',b.id,'--out','back')
  assert.equal(back.id,b.id)
  assert.deepEqual(json(back.packet),json(b.packet))
  assert.equal(json(back.history).reviews.length,3)
  const broken=json(back.history)
  broken.reviews.pop()
  save('edited.json',broken)
  no('verify','--history','edited.json','--expect-history',back.historySha256)
  no('render','--history','edited.json','--packet',b.packet,'--out','none')
  broken.reviews.shift()
  save('edited.json',broken)
  no('render','--history','edited.json','--out','none')
  assert.ok(!existsSync(join(cwd,'none')))
})

test('A known history directory cannot lose a pending note or reuse another branch through revise',t=>{
  const cwd=folder(t),call=(...args)=>run(cwd,cli,...args),no=(...args)=>refuse(cwd,cli,...args)
  const save=(name,value)=>writeFileSync(join(cwd,name),JSON.stringify(value))
  save('first.json',first)
  save('source.json',sample)
  const a=call('create','--brief','first.json','--models','source.json','--out','first')
  const note={expected:a.id,step:'read',feedback:'Keep this.',action:'Check the loan file.',revision:'2'}
  save('first/history.json',{...json(a.history),pending:note})
  save('second.json',{...first,revision:'2',feedback:'Skip the note.'})
  const revise=['revise','--brief','second.json','--expect',a.id,'--out','ignored']
  no(...revise,'--from','first')
  save('answer.json',note)
  const b=call('correct','--history','first','--expect',a.id,'--expect-history',sha(a.history),'--correction','answer.json','--out','second')
  const both=call('render','--history',b.history,'--select',a.id,'--out','both')
  no(...revise,'--from',both.directory)
  assert.ok(!existsSync(join(cwd,'ignored')))
  save('second.json',{...first,revision:'3',feedback:'A branch.',proposal:'A separate alternative.'})
  const branch=call(...revise,'--from',both.directory)
  assert.deepEqual(json(branch.history).reviews.map(r=>r.previous),[null,a.id,a.id])
})

test('A regenerated continuation matches the earlier candidate and its exact cited publications',t=>{
  const cwd=folder(t)
  const brief=resolve('../../examples/continuation/brief.json')
  const out=run(cwd,cli,'create','--starter','chain','--brief',brief,'--out','next')
  assert.equal(out.id,'5ed3f4e0d91cb871a8dcb824c1bf5f8fa5ac0431a868b7a0faf4326f2fc9c65f')
  const fromHistory=run(cwd,cli,'resume','--history',out.history,'--expect-history',out.historySha256)
  const original=json(brief)
  assert.equal(fromHistory.request,original.request)
  assert.deepEqual(fromHistory.steps,original.steps)
  assert.equal(fromHistory.steps.flatMap(s=>s.sources).length,7)
  const files=resolve('../../examples/build-chain/models.json')
  assert.equal(run(cwd,cli,'verify','--history',out.history,'--models',files).id,out.id)
  const changed=json(files)
  changed.find(m=>m.id==='multiverse').owner+='?'
  writeFileSync(join(cwd,'changed.json'),JSON.stringify(changed))
  refuse(cwd,cli,'verify','--history',out.history,'--models','changed.json')
})

// Read-only reconstruction. Never run commands, paths or code from a report or kit.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {dirname, join, resolve} from 'node:path'
import {readdirSync} from 'node:fs'
import {baseline, fingerprint as digest, hash, hashes, json, kit, local, read, sha, study, tenant} from '../04s-assembly/files.mjs'
import {fixed} from '../04s-assembly/build.mjs'

const eq = assert.deepEqual
const formatted = x => JSON.stringify(x,null,2)+'\n'
const spec = join(study,'04-spec')
const proof = join(study,'05-intake/proof')
const assembly = join(study,'04s-assembly')
const packet = 'packet/review.json'
const names = ['preview.json','receipt.json','ticket.md','ticket.sha256']
const targets = ['seed','successor']
const pages = ['embed.html','index.html','play.html','review.html','sidecar.html']

function readOnly(script,args) {
  return execFileSync(process.execPath,[script,...args],{cwd:local,encoding:'utf8'})
}

// Establish the historical evidence before interpreting the rule. No case access.
export function historical(p,folder=proof) {
  eq(readdirSync(folder).sort(),names)
  eq(hashes(folder,names),p.before.proof)
  const {proposal,ticket} = p.subject
  const {receipt,review} = p.inputs
  eq(receipt,p.before.proof['receipt.json'])
  eq(review,hash(join(spec,packet)))
  eq(read(join(study,'05-intake/receipt.sha256')).toString(),receipt+'  proof/receipt.json\n')
  eq(proposal,hash(join(spec,'packet/proposal.txt')))
  eq(proposal,p.before.proof['ticket.md'])
  const r = json(join(folder,'receipt.json'))
  eq([r.replyState,p.subject.reply,r.observed],['acknowledged','acknowledged',p.subject.observed])
  assert(r.reply && r.observed*1000 < Date.parse(p.start))
  const result = readOnly(join(study,'04-intake/verify.mjs'),[join(spec,packet),proposal,folder,receipt])
  eq(result,'Historical match only '+ticket+' '+proposal+'\n')
  return sha(result)
}

function readbacks(p,review) {
  const result=[]
  for (const args of [['--packet',join(spec,packet)],['--project',join(spec,'project.json'),
    '--expect-project',p.before.app['project.json'],'--app',review.brief.id]]) {
    for (const verb of ['verify','resume']) {
      const argv=[verb,...args,'--expect',review.id]
      const raw=readOnly('code/executive/proxy.mjs',argv)
      const reply=JSON.parse(raw)
      eq(reply.id,review.id)
      if (verb==='verify') eq(reply.status,'verified')
      else eq([reply.request,reply.steps],[review.brief.request,review.brief.steps])
      result.push({argv,stdout:sha(raw)})
    }
  }
  return result
}

async function rules(p) {
  const {review,previous}=json(join(spec,packet))
  eq(previous,null)
  eq(review.id,p.subject.id)
  const {brief,models}=review
  eq(brief.constraints.filter(x=>x.includes('APP_SPECIFICATION.md')),
    ['APP_SPECIFICATION.md SHA-256 '+p.before.app['APP_SPECIFICATION.md']])
  const history={format:'multiverse.history/1',reviews:[review],current:review.id,step:null,pending:null}
  eq(read(join(spec,'packet/history.json')).toString(),formatted(history))
  eq(read(join(spec,'project.json')).toString(),formatted({format:'multiverse.project/2',id:'t039-back',
    name:'Return to evidence',applications:[history],models:[],active:brief.id}))
  const originals=[...json(join(study,'02-model/models.json')),json(join(study,'03-evidence/current.json'))]
  eq(models.length,originals.length+3)
  for (const m of originals) eq(models.filter(x=>x.id===m.id && x.revision===m.revision),[m])
  const {selectMapping}=await import('../04s-recipe/mapping.mjs')
  const pair=['1','2'].map(r=>selectMapping(review,r))
  eq(pair,p.subject.pair)
  eq(brief.steps.find(s=>s.id==='inspect').sources.filter(x=>x.model==='project-keys'),pair.map(m=>m.ref))
  const text=read(join(spec,'APP_SPECIFICATION.md')).toString()
  eq(pair.map(m=>m.detail),Array.from(text.matchAll(/^\x60{3}json\n([^\n]+)\n\x60{3}$/gm),m=>m[1]))
  eq(pair.map(m=>m.bindings.length),[0,1])
  return {pair,readback:readbacks(p,review)}
}

function inventory(files,changes=[]) {
  const entries=Object.entries(files).filter(([path])=>!path.startsWith(tenant+'/dist/'))
  const tree=Object.fromEntries(entries.map(([path,f])=>[path,[Number(f.mode),f.sha256]]))
  for (const {file,before,after} of changes) {
    const path=tenant+'/'+file
    eq(tree[path]?.[1]??null,before)
    tree[path]=[0o600,after]
  }
  return digest(Object.fromEntries(Object.keys(tree).sort().map(k=>[k,tree[k]])))
}

function checkCommands(p,count,readback,proofDigest,recreated) {
  const {commands,inputs,before,subject,versions}=p
  const [preview,,version]=commands
  const main=preview.cwd, root=join(main,'studies/self-build'), dir=join(root,'04s-assembly')
  const review=join(root,'04-spec',packet)
  const node=before.tools.node.file, npm=join(dirname(node),'npm'), py='/opt/homebrew/bin/python3.13'
  const work=version.cwd
  assert.match(work,/^\/private\/tmp\/mv-assembly-[\w-]+$/)
  assert.match(main,/^\/.*\/app_builder\/build_tenants\/main$/)
  if (recreated) assert.match(inputs.proof,/^\//)
  else eq(inputs.proof,join(root,'05-intake/proof'))
  eq(p.candidate,join(inputs.out,'candidate',tenant))
  let i=0
  function command(cwd,argv,stdout,output) {
    const row=commands[i++]
    assert(Number.isInteger(row.ms) && row.ms>=0)
    eq(row,{cwd,argv,ms:row.ms,exit:0,stdout,...(output===undefined?{}:{output})},'command '+i)
  }
  command(main,[node,'code/executive/builder.mjs','preview',review],before.proof['preview.json'])
  command(dir,[node,join(root,'04-intake/verify.mjs'),review,subject.proposal,inputs.proof,inputs.receipt],proofDigest)
  command(work,[npm,'--version'],sha(versions.npm+'\n'),versions.npm+'\n')
  command(dir,[py,'--version'],sha(versions.python+'\n'),versions.python+'\n')
  const buildScript=json(join(local,'package.json')).scripts.build
  for (const row of p.runs) {
    const dest=join(work,'restore-'+row.ordinal), app=join(dest,tenant)
    const kitDir=row.ordinal<=2?join(inputs.out,targets[row.ordinal-1]):join(work,'kit-'+row.ordinal)
    const msg='Verified '+count+' files '+before.baseline['BASELINE.tar.gz']+' '+dest+'\n'
    command(dir,[py,'-IB',join(root,'01-baseline/baseline.py'),'restore',dest],sha(msg),msg)
    command(dir,[node,join(root,'04s-recipe/apply.mjs'),'--main',app,'--review',review,
      '--expected',inputs.review,'--revision',row.revision],sha(formatted({...row.trace,changes:row.changes})))
    const output='\n> build\n> '+buildScript+'\n\nBuilt offline application in dist/index.html and simulation in dist/play.html\n'
    command(app,[npm,'run','build'],sha(output),output)
    const {build,manifest}=row.output
    command(app,[node,'code/executive/proxy.mjs','pack','--out',kitDir],sha(formatted({directory:kitDir,build,manifest})))
    for (const {argv,stdout} of readback)
      command(kitDir,[node,'proxy.mjs',...argv.map(x=>x.startsWith(local+'/')?main+x.slice(local.length):x)],stdout)
  }
  eq(i,commands.length)
}

export async function audit(p,manifests,pairDir,recreated=false) {
  eq([p.format,p.status,p.reason],['T-039/assembly/1','compared',undefined])
  eq(p.after,p.before)
  const files=baseline()
  const {app,proof:record,tools,...fixedInputs}=p.before
  eq(Object.keys(record).sort(),names)
  for (const {digest} of Object.values(tools)) assert.match(digest,/^[a-f0-9]{64}$/)
  eq(fixed(files),fixedInputs)
  eq(hashes(spec,Object.keys(app)),app)
  const proofDigest=historical(p)
  const {pair,readback}=await rules(p)
  const {compile}=await import('../04s-recipe/compile.mjs')
  const source=name=>read(join(local,'code/projects',name)).toString()
  const delta=bindings=>Object.entries(compile(bindings,source('Projects.tsx'),source('projects.css')))
    .map(([name,value])=>{
      const file='code/projects/'+name
      return {file,before:files[tenant+'/'+file]?.sha256??null,after:sha(value)}
    })
  eq(p.runs.map(r=>r.revision),['1','2','2','1'])
  const stable=({trace,changes,before,output})=>({trace,changes,before,output})
  const [a,b,b2,a2]=p.runs.map(stable)
  eq(a,a2,'A repeats')
  eq(b,b2,'B repeats')
  const original=inventory(files)
  let last=Date.parse(p.start)
  for (const [i,r] of p.runs.entries()) {
    eq([r.ordinal,r.before,r.distAbsent],[i+1,original,true])
    assert(last<=Date.parse(r.start) && Date.parse(r.start)<Date.parse(r.end))
    last=Date.parse(r.end)
    const {ref,citedBy,detail,bindings}=pair[Number(r.revision)-1]
    eq(r.trace,{manifest:p.before.baseline['manifest.json'],packet:p.inputs.review,review:p.subject.id,
      source:ref,citedBy,detail:sha(detail),bindings})
    eq(r.changes,delta(bindings))
    eq(r.output.delta,digest(r.changes))
    eq(r.output.source,inventory(files,r.changes))
    eq(Object.keys(r.output.pages),pages)
    eq(r.output.page,r.output.pages['index.html'])
  }
  assert(last<=Date.parse(p.end))
  eq(a.changes,[])
  eq(b.changes.map(c=>c.file).sort(),['code/projects/Projects.tsx','code/projects/keys.ts','code/projects/projects.css'])
  for (const k of ['delta','source','build','page','manifest']) assert.notEqual(a.output[k],b.output[k],k)
  checkCommands(p,Object.keys(files).length,readback,proofDigest,recreated)
  const packed=manifests.map((raw,i)=>{
    const m=JSON.parse(raw), out=p.runs[i].output
    eq([m.format,m.build,sha(raw)],['multiverse.seed/1',out.build,out.manifest])
    for (const name of pages) if (name!=='play.html') eq(m.files[name],out.pages[name])
    if (pairDir) {
      const dir=resolve(pairDir,targets[i])
      eq(kit(dir,out.page),{build:m.build,manifest:out.manifest})
      eq(read(join(dir,'index.html')).toString().match(/name="multiverse-build" content="([a-f0-9]{12})"/)?.[1],m.build)
    }
    return m.files
  })
  eq(Object.keys(packed[0]),Object.keys(packed[1]))
  const changed=Object.keys(packed[0]).filter(k=>packed[0][k]!==packed[1][k]).sort()
  eq(changed,pages.filter(k=>k!=='play.html'))
  eq(a.output.pages['play.html'],b.output.pages['play.html'])
  // The two alternative programs come from the detached synthetic trial only.
  const trial=read(join(study,'04s-recipe/trial.txt')).toString()
  for (const label of ['swapped','ArrowUp-navigate','ArrowLeft-focus']) {
    const row=JSON.parse(trial.split('\n').find(l=>l.startsWith(label+' ')).slice(label.length+1))
    eq(row.changes,delta(row.bindings))
    eq(row.changes.slice(1),b.changes.slice(1))
    eq(row.changes[0].after===b.changes[0].after,label==='swapped')
    eq(row.source.revision,label==='swapped'?'1':'2')
  }
  return {changed,commands:p.commands.length,rule:pair[1].bindings[0]}
}

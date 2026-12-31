// T-039. Later local operator only, after independent review and separate intake.
// No ticket, answer, run, server, authoring or installation path.
import {spawnSync} from 'node:child_process'
import {cpSync,lstatSync,mkdirSync,mkdtempSync,readdirSync,realpathSync,renameSync,rmSync,writeFileSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {baseline,check,copyDependencies,dependencies,fingerprint,hash,hashes,json,kit,local,localCode,
  pages,read,same,seedKit,seedPage,sha,source,study,tenant} from './files.mjs'

const here = import.meta.dirname
const base = join(study,'01-baseline')
const spec = join(study,'04-spec')
const packet = join(spec,'packet')
const reviewFile = join(packet,'review.json')
const history = join(packet,'history.json')
const project = join(spec,'project.json')
const proofNames = ['preview.json','receipt.json','ticket.md','ticket.sha256']
const revisions = ['1','2','2','1']
const node = process.execPath
const now = () => new Date().toISOString()
const canonical = value => Buffer.from(JSON.stringify(value,null,2)+'\n')

function options(args) {
  const o = {}
  for (let i=0;i<args.length;i+=2) {
    const flag = args[i]
    check(['--proof','--out','--receipt-sha','--review-sha'].includes(flag) &&
      !(flag in o) && args[i+1],'Invalid or repeated option')
    o[flag] = args[i+1]
  }
  const physical = path => path?.replace(/^\/(tmp|var)\//,'/private/$1/')
  const proof = physical(o['--proof']), out = physical(o['--out'])
  const receipt = o['--receipt-sha'], review = o['--review-sha']
  for (const value of [receipt,review]) check(/^[a-f0-9]{64}$/.test(value),'Expected SHA-256')
  for (const dir of [proof,out])
    check(dir && dir===resolve(dir) && dir!=='/','Expected absolute normalized paths')
  check(realpathSync(dirname(out))===dirname(out),'Linked output parent')
  for (const input of [proof,resolve(local,'../..')])
    check(out!==input && !out.startsWith(input+'/'),'Output overlaps input')
  return {proof,out,receipt,review}
}

export function runner(home,commands) {
  const env = {HOME:home,TMPDIR:home,PATH:dirname(node)+':/opt/homebrew/bin:/usr/bin:/bin',
    LC_ALL:'C',TZ:'UTC',npm_config_offline:'true',npm_config_audit:'false',npm_config_fund:'false',
    npm_config_update_notifier:'false',npm_config_userconfig:'/dev/null',npm_config_globalconfig:join(home,'global.npmrc'),
    npm_config_cache:join(home,'npm-cache'),npm_config_ignore_scripts:'true'}
  return (cwd,cmd,...args)=>{
    const t = performance.now()
    const r = spawnSync(cmd,args,{cwd,env,stdio:['ignore','pipe','pipe'],maxBuffer:8*1024*1024})
    const record = {cwd,argv:[cmd,...args],ms:Math.round(performance.now()-t),exit:r.status}
    commands.push(record)
    if (r.error) throw r.error
    record.stdout = sha(r.stdout)
    if (r.stderr.length) record.stderr = r.stderr.toString().slice(0,800)
    if (cmd!==node || r.status!==0) record.output = r.stdout.toString().slice(0,800)
    check(r.status===0,'Command failed at '+cmd+' '+args[0])
    return r.stdout.toString()
  }
}

export function fixed(files) {
  const pins = hash(join(here,'fixed.sha256'))
  same(pins,'7b2b2f3bb1ef32f7f7d63c9c06763973ed2d2573fbc3fef2f4a70ed75e18350e','Fixed pins')
  const inputs = {}
  for (const line of read(join(here,'fixed.sha256')).toString().trimEnd().split('\n')) {
    const [expected,name] = line.split('  ')
    inputs[name] = hash(resolve(here,name))
    same(inputs[name],expected,name)
  }
  const deps = dependencies(local,files)
  same(deps.digest,'784176d49b1f3ea1d3ab02e4156b1f0d8887598b38d4f52b1b2cd36fce140ef0','Installed dependencies')
  return {inputs,assembly:hashes(here,['build.mjs','files.mjs','fixed.sha256']),
    baseline:hashes(base,['baseline.py','manifest.json','BASELINE.tar.gz']),
    code:localCode(files),deps}
}

function snapshot(o,files,executables) {
  const stat = lstatSync(o.proof)
  check(stat.isDirectory() && stat.uid===process.getuid() && !(stat.mode&0o077) &&
    realpathSync(o.proof)===o.proof,'Expected private proof directory')
  same(readdirSync(o.proof).sort(),proofNames,'Four-file export')
  const proof = hashes(o.proof,proofNames)
  same(proof['receipt.json'],o.receipt,'Receipt pin')
  const app = hashes(spec,['APP_SPECIFICATION.md','project.json','packet/history.json',
    'packet/review.json','packet/proposal.txt','packet/proposal.sha256'])
  same(app['packet/review.json'],o.review,'Review file pin')
  const tools = Object.fromEntries(Object.entries(executables).map(([name,path])=>{
    const file = realpathSync(path)
    return [name,{file,digest:hash(file)}]
  }))
  return {...fixed(files),app,proof,tools}
}

export function acknowledged(receipt,pin,proposal) {
  same(receipt.attempt.packet,pin,'Intake packet')
  same(receipt.attempt.proposal,proposal,'Intake proposal')
  check(receipt.replyState==='acknowledged' && typeof receipt.reply==='string' &&
    receipt.reply.length>0,'Acknowledgment required')
}

export async function nativeReview(file,pin,run) {
  const raw = read(file)
  same(sha(raw),pin,'Packet')
  const {verifyPacket,proposalText} = await import('../../../code/executive/review.ts')
  const verified = await verifyPacket(json(file))
  check(raw.equals(canonical(verified)),'Expected native packet bytes')
  const words = proposalText(verified.review)
  const preview = JSON.parse(run(local,node,'code/executive/builder.mjs','preview',file))
  same(preview,{status:'preview',review:verified.review.id,revision:verified.review.brief.revision,
    sha256:sha(words),words},'Preview')
  return {verified,words:Buffer.from(words)}
}

// Keep the file digest, native review ID and ticket digest distinct.
async function subject(o,run) {
  const {verified,words} = await nativeReview(reviewFile,o.review,run)
  check(!verified.previous,'Expected first review')
  const {review} = verified
  const {brief,id,models} = review
  same(brief.id,'projects-back-study','Application')
  const app = join(spec,'APP_SPECIFICATION.md')
  same(brief.constraints.filter(s=>s.includes('APP_SPECIFICATION.md')),
    ['APP_SPECIFICATION.md SHA-256 '+hash(app)],'Specification binding')
  const h = {format:'multiverse.history/1',reviews:[review],current:id,step:null,pending:null}
  check(read(history).equals(canonical(h)),'History mismatch')
  check(read(project).equals(canonical({format:'multiverse.project/2',id:'t039-back',name:'Return to evidence',
    applications:[h],models:[],active:brief.id})),'Application project mismatch')

  const originals = [...json(join(study,'02-model/models.json')),json(join(study,'03-evidence/current.json'))]
  same(models.length,originals.length+3,'Source count')
  for (const m of originals)
    same(models.filter(s=>s.id===m.id && s.revision===m.revision),[m],'Original source '+m.id)
  const refs = step => brief.steps.find(s=>s.id===step).sources
  same(refs('observe'),[{model:'return-observation',revision:'1',item:'forward'},
    {model:'observation',revision:'study-1',item:'count'}],'Current and earlier observation')

  const proposal = sha(words)
  check(words.equals(read(join(packet,'proposal.txt'))),'Native proposal mismatch')
  check(read(join(packet,'proposal.sha256')).equals(Buffer.from(proposal+'  proposal.txt\n')),'Proposal pin')
  check(read(join(o.proof,'ticket.md')).equals(words),'Original ticket bytes required')
  const receipt = json(join(o.proof,'receipt.json'))
  acknowledged(receipt,o.review,proposal)
  const result = run(here,node,join(study,'04-intake/verify.mjs'),reviewFile,proposal,o.proof,o.receipt)
  const ticket = receipt.path.split('/').at(-1).slice(0,-3)
  same(result,'Historical match only '+ticket+' '+proposal+'\n','Historical verifier')

  const {selectMapping} = await import('../04s-recipe/mapping.mjs')
  const pair = ['1','2'].map(r=>selectMapping(review,r))
  same(refs('inspect').filter(r=>r.model==='project-keys'),pair.map(m=>m.ref),'Mapping citations')
  const examples = Array.from(read(app).toString().matchAll(/^```json\n([^\n]+)\n```$/gm),m=>m[1])
  same(pair.map(m=>m.detail),examples,'Specification mappings')
  check(!pair[0].bindings.length && pair[1].bindings.length===1,'Expected empty and populated mappings')
  return {id,proposal,ticket,reply:receipt.replyState,observed:receipt.observed,pair,brief}
}

export function reopen(run,dir,file,projectFile,review) {
  const {id,brief} = review
  const targets = [['--packet',file],['--project',projectFile,'--expect-project',hash(projectFile),'--app',brief.id]]
  for (const args of targets) {
    for (const verb of ['verify','resume']) {
      const answer = JSON.parse(run(dir,node,'proxy.mjs',verb,...args,'--expect',id))
      same(answer.id,id,verb+' review')
      if (verb==='verify') same(answer.status,'verified','Verification')
      else {
        same(answer.request,brief.request,'Resumed request')
        same(answer.steps,brief.steps,'Resumed steps')
      }
    }
  }
}

export function compare(rows) {
  same(rows.map(r=>r.revision),revisions,'Run order')
  const [a,b,b2,a2] = rows.map(r=>r.output)
  same(a,a2,'A repeats')
  same(b,b2,'B repeats')
  for (const key of ['delta','source','page','manifest','build'])
    check(a[key]!==b[key],'No difference in '+key)
}

function buildOne(o,work,report,files,subject,tools,index) {
  const revision = revisions[index]
  const selected = subject.pair[Number(revision)-1]
  const row = {ordinal:index+1,revision,start:now()}
  report.runs.push(row)
  const root = join(work,'restore-'+row.ordinal)
  const main = join(root,tenant)
  const dist = join(main,'dist')
  const dir = index<2 ? join(o.out,index===0?'seed':'successor') : join(work,'kit-'+row.ordinal)
  const home = mkdtempSync(join(work,'home-'))
  const run = runner(home,report.commands)
  const stable = () => same(snapshot(o,files,tools),report.before,'Authoritative inputs or tools')
  const deps = () => same(dependencies(main,files),report.before.deps,'Tenant dependencies')
  const absent = () => check(!lstatSync(dist,{throwIfNoEntry:false}),'Unexpected dist')
  stable()
  run(here,tools.python,'-IB',join(base,'baseline.py'),'restore',root)
  same(hash(join(dist,'index.html')),seedPage,'Archived page')
  renameSync(dist,join(work,'archived-dist-'+row.ordinal))
  absent()
  row.before = source(root,files)
  copyDependencies(main,files,report.before.deps)
  const applied = JSON.parse(run(here,node,join(study,'04s-recipe/apply.mjs'),
    '--main',main,'--review',reviewFile,'--expected',o.review,'--revision',revision))
  const {changes,...trace} = applied
  same(trace,{manifest:report.before.baseline['manifest.json'],packet:o.review,review:subject.id,
    source:selected.ref,citedBy:selected.citedBy,detail:sha(selected.detail),bindings:selected.bindings},'Recipe selection')
  row.trace = trace
  same(changes.map(c=>c.file).sort(),selected.bindings.length
    ? ['code/projects/Projects.tsx','code/projects/keys.ts','code/projects/projects.css'] : [],'Recipe files')
  row.changes = changes
  const after = source(root,files,changes)
  deps()
  absent()
  row.distAbsent = true
  run(main,tools.npm,'run','build')
  const fresh = pages(main)
  same(source(root,files,changes),after,'Post-build source')
  deps()
  const packed = JSON.parse(run(main,node,'code/executive/proxy.mjs','pack','--out',dir))
  const page = fresh['index.html']
  const result = kit(dir,page)
  same(packed,{directory:dir,...result},'Pack output')
  if (!selected.bindings.length) {
    same(page,seedPage,'Rebuilt seed page')
    same(result.manifest,seedKit,'Rebuilt seed kit')
  }
  reopen(run,dir,reviewFile,project,subject)
  row.output = {...result,page,pages:fresh,source:after,delta:fingerprint(changes)}
  same(kit(dir,page),result,'Kit after readback')
  same(pages(main),fresh,'Pages after pack')
  same(source(root,files,changes),after,'Final source')
  deps()
  stable()
  row.end = now()
  return {dir,root}
}

async function assemble(o,work,report) {
  const tools = {node,npm:join(dirname(node),'npm'),python:'/opt/homebrew/bin/python3.13'}
  const run = runner(work,report.commands)
  const files = baseline()
  report.before = snapshot(o,files,tools)
  const verified = await subject(o,run)
  const {brief,...evidence} = verified
  report.subject = evidence
  report.versions = {platform:process.platform,arch:process.arch,node:process.version,
    npm:run(work,tools.npm,'--version').trim(),python:run(here,tools.python,'--version').trim()}
  const copies = revisions.map((_,i)=>buildOne(o,work,report,files,verified,tools,i))
  compare(report.runs)
  for (const [i,{dir}] of copies.entries()) {
    const {page,manifest,build} = report.runs[i].output
    same(kit(dir,page),{manifest,build},'Final kit '+(i+1))
  }
  const candidate = join(o.out,'candidate')
  if (lstatSync(o.out).dev===lstatSync(work).dev) renameSync(copies[1].root,candidate)
  else cpSync(copies[1].root,candidate,{recursive:true,verbatimSymlinks:true,force:false,errorOnExist:true})
  const main = join(candidate,tenant)
  const b = report.runs[1]
  same(source(candidate,files,b.changes),b.output.source,'Retained source')
  same(pages(main),b.output.pages,'Retained pages')
  same(dependencies(main,files),report.before.deps,'Retained dependencies')
  report.candidate = main
  report.after = snapshot(o,files,tools)
  same(report.after,report.before,'Final input check')
}

async function main() {
  process.umask(0o077)
  const o = options(process.argv.slice(2))
  mkdirSync(o.out,{mode:0o700})
  const report = {format:'T-039/assembly/1',start:now(),inputs:o,runs:[],commands:[],
    scope:'Local comparison only. Historical evidence cannot authorise work.'}
  let work
  try {
    work = mkdtempSync('/private/tmp/mv-assembly-')
    await assemble(o,work,report)
    report.status = 'compared'
  } catch (error) {
    report.status = 'withheld'
    report.reason = error.message
    process.exitCode = 1
  } finally {
    if (work) rmSync(work,{recursive:true,force:true})
    report.end = now()
    const file = join(o.out,'report.json')
    writeFileSync(file,canonical(report),{flag:'wx'})
    console.log(JSON.stringify({status:report.status,reason:report.reason,file,sha256:hash(file)}))
  }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url)
  main().catch(error=>{console.error('Assembly withheld:',error.message);process.exitCode=1})

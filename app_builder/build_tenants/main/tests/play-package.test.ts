import {test} from 'node:test'
import * as stacks from '../code/simulation/stacks/trial.ts'
import {compare} from '../code/simulation/stacks/weights.ts'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {existsSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {openRun as handover,view} from '../code/simulation/handover/player.ts'
import {openRun as oil,project} from '../code/simulation/delivery/run.ts'
import {builderPlan,sample} from '../code/simulation/builder.ts'
import {openRun,save,selected} from '../code/simulation/player.ts'
import {readTrial} from '../code/simulation/setup.ts'

const text=(dir:string,path:string)=>readFileSync(join(dir,path),'utf8')
function pack(out:string,project?:string){
  return JSON.parse(execFileSync(process.execPath,['code/simulation/package.mjs','--out',out,...project?['--induction',project]:[]],
    {encoding:'utf8',stdio:'pipe',env:{...process.env,STDO_G7_SANDBOX:''}}))
}
function check(dir:string){
  const manifest=text(dir,'SHA256SUMS').trimEnd().split('\n')
  for(const row of manifest){
    const [digest,file]=row.split('  ')
    assert.equal(digest,createHash('sha256').update(readFileSync(join(dir,file))).digest('hex'),file)
  }
  // The sole variation in the standalone player is which packaged siblings exist.
  const choices=existsSync(join(dir,'review/index.html'))?'projects-review':'projects'
  const marker='<main id="root" data-companions="'+choices+'">'
  const player=text(dir,'index.html')
  assert.equal(player.split(marker).length,2)
  assert.equal(player.replace(marker,'<main id="root">'),text('dist','play.html'))
  const plan=builderPlan(sample)
  assert.equal(openRun(text(dir,'decision.json'),plan).original.implementation.id,'queue@2')
  assert.equal(openRun(text(dir,'previous.json'),plan).original.implementation.id,'queue@1')
  const original=openRun(text(dir,'decision.json'),plan)
  for(const [file,tick,last] of [['two-slots.json',1,'eligible'],['three-events.json',3,'accepted']] as const){
    const {trial,base}=readTrial(text(dir,file),plan)
    assert.equal(save(base!),save(original))
    assert.equal(trial.cursor,tick)
    assert.equal(trial.playing,false)
    assert.equal(selected(trial).events.at(-1)?.kind,last)
  }
  // Match the two observed downloads, including the exact project digest.
  assert.equal(createHash('sha256').update(text(dir,'ledger-view.json')).digest('hex'),
    'cec12939bdb03c164d06a47a744f7ec23f066e82be558a0a10e70dccdb3174d5')
  assert.equal(createHash('sha256').update(text(dir,'oil-view.json')).digest('hex'),
    '6529ae75af171128fadff7f8c0c8056de79d5c308f4e1bf64c8af555087040fa')
  assert.deepEqual(project(oil(text(dir,'cutoff.json'))).events,[])
  assert.equal(project(oil(text(dir,'early.json'))).facts.acceptance,undefined)
  for(const [name,status] of Object.entries({reduced:'deadline',cycle:'cycle',away:'timeout',
    lost:'interrupted',restricted:'interrupted',other:'interrupted'}))
    assert.equal(view(handover(text(dir,'handover/'+name+'.json'))).status,status)
}

test('T-027 · launch directly into the comparison and reopen every packaged stack example',t=>{
  const tmp=mkdtempSync(join(tmpdir(),'mv-stacks-check-'))
  t.after(()=>rmSync(tmp,{recursive:true,force:true}))
  const out=join(tmp,'new')
  execFileSync(process.execPath,['code/simulation/package.mjs','--out',out,'--stacks-first'])
  assert.ok(text(out,'index.html').includes('<main id="root" data-companions="projects" data-initial="stacks">'))
  for(const [file,choice] of Object.entries({original:'left',cost:'right',reduced:'right',observed:'unknown'})){
    const trial=stacks.restore(text(out,'stacks/'+file+'.json'))
    assert.equal(trial.cursor,5)
    assert.equal(compare(stacks.selected(trial),trial.weight).preferred,choice)
  }
})

test('T-026 · package the standalone examples without a project. Never overwrite a destination or accept a substituted induction',t=>{
  const tmp=mkdtempSync(join(tmpdir(),'mv-player-check-'))
  t.after(()=>rmSync(tmp,{recursive:true,force:true}))
  const out=join(tmp,'new')
  const bad=join(tmp,'wrong.json')
  writeFileSync(bad,'{}')
  assert.throws(()=>pack(out,bad))
  assert.equal(existsSync(out),false)
  assert.equal(pack(out).projectSha256,null)
  assert.equal(existsSync(join(out,'review')),false)
  assert.equal(existsSync(join(out,'project.json')),false)
  const before=text(out,'SHA256SUMS')
  assert.throws(()=>pack(out))
  assert.equal(text(out,'SHA256SUMS'),before)
  check(out)
})

if(process.env.MV_INDUCTION)test('T-026 · the optional project package keeps the induction byte for byte',t=>{
  const tmp=mkdtempSync(join(tmpdir(),'mv-player-bound-'))
  t.after(()=>rmSync(tmp,{recursive:true,force:true}))
  const out=join(tmp,'new')
  const report=pack(out,process.env.MV_INDUCTION)
  assert.equal(report.projectSha256,'74a76bd1e05ab7f4e95ec257e393ab6ea6ac772ad5a1d7cdee6995d02aef91cc')
  assert.deepEqual(readFileSync(join(out,'project.json')),readFileSync(process.env.MV_INDUCTION!))
  assert.ok(existsSync(join(out,'review/index.html')))
  check(out)
})

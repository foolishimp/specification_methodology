// Disconnected controls. Only archived seed HTML and the archived review are exercised.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {appendFileSync,mkdirSync,mkdtempSync,renameSync,rmSync,symlinkSync,unlinkSync,writeFileSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {acknowledged,compare,fixed,nativeReview,reopen,runner} from './build.mjs'
import {baseline,copyDependencies,dependencies,hash,json,kit,pages,read,seedKit,seedPage,source,study,tenant} from './files.mjs'

process.umask(0o077)
const work = mkdtempSync('/private/tmp/mv-preflight-')
const commands = []
const run = runner(work,commands)
const node = process.execPath
const here = import.meta.dirname
const file = join(here,'build.mjs')
const start = performance.now()
console.log('Start',new Date().toISOString())
try {
  const proof = join(work,'empty')
  mkdirSync(proof)
  const out = join(work,'unused')
  const zero = '0'.repeat(64)
  const args = ['--proof',proof,'--receipt-sha',zero,'--review-sha',zero,'--out',out]
  for (const [input,reason] of [
    [[],/Expected SHA/],[args.slice(0,-2).concat('--out','relative'),/absolute/],
    [[...args,'--proof',proof],/repeated/],[args.slice(0,-1).concat(work),/EEXIST/]
  ]) {
    const r = spawnSync(node,[file,...input],{encoding:'utf8'})
    assert.equal(r.status,1)
    assert.match(r.stderr,reason)
  }
  const failure = spawnSync(node,[file,...args],{encoding:'utf8'})
  assert.equal(failure.status,1)
  const report = json(join(out,'report.json'))
  assert.equal(report.status,'withheld')
  assert.match(report.reason,/Four-file export/)
  assert.deepEqual([report.commands,report.runs],[[],[]])
  assert.throws(()=>acknowledged({attempt:{packet:zero,proposal:zero},reply:null,replyState:'unknown'},
    zero,zero),/Acknowledgment/)
  console.log('Refused missing pins, relative output, duplicate option, existing directory, empty proof and unknown reply')
  assert.throws(()=>acknowledged({attempt:{packet:'wrong'}},zero,zero),/Intake packet/)
  assert.throws(()=>acknowledged({attempt:{packet:zero,proposal:'wrong'}},zero,zero),/Intake proposal/)
  console.log('Refused unmatched intake packet and proposal')

  // Abstract counterexamples to comparison only. No packet, recipe or build.
  const rows = ['1','2','2','1'].map(revision=>({revision,output:Object.fromEntries(
    ['delta','source','page','manifest','build'].map(k=>[k,revision]))}))
  compare(rows)
  for (const i of [2,3]) {
    const changed = structuredClone(rows)
    changed[i].output.page = 'drift'
    assert.throws(()=>compare(changed),/repeats/)
  }
  for (const key of Object.keys(rows[0].output)) {
    const same = structuredClone(rows)
    same[1].output[key] = same[2].output[key] = '1'
    assert.throws(()=>compare(same),/No difference/)
  }
  console.log('Comparison refused both repeat drifts and five unchanged dimensions')

  const files = baseline()
  const before = fixed(files)
  console.log('Host',process.platform,process.arch,process.version,'npm',
    run(work,join(dirname(node),'npm'),'--version').trim(),before.deps)
  const root = join(work,'seed')
  console.log(run(here,'/opt/homebrew/bin/python3.13','-IB',join(study,'01-baseline/baseline.py'),
    'restore',root).split(' /private/')[0])
  const main = join(root,tenant)
  const original = source(root,files)
  const modules = join(main,'node_modules')
  symlinkSync(proof,modules)
  assert.throws(()=>dependencies(main,files),/physical directory/)
  unlinkSync(modules)
  copyDependencies(main,files,before.deps)
  const dir = join(work,'kit')
  const packed = JSON.parse(run(main,node,'code/executive/proxy.mjs','pack','--out',dir))
  assert.equal(packed.manifest,seedKit)
  assert.deepEqual(kit(dir,seedPage),{build:'ed2828d2afb4',manifest:seedKit})
  const old = join(root,'app_builder/.ai-workspace/comments/codex/20261228T224807-multiverse-product-definition/build-multiverse')
  const packet = join(old,'review.json')
  const {verified,words} = await nativeReview(packet,hash(packet),run)
  reopen(run,dir,packet,join(old,'application-project.json'),verified.review)
  console.log('Packed archived HTML',seedPage,packed.manifest)
  console.log('Previewed',words.length,'bytes, verified and resumed archived packet and project',verified.review.id)
  await assert.rejects(nativeReview(packet,zero,run),/Packet mismatch/)
  const damaged = join(work,'extra-space.json')
  writeFileSync(damaged,Buffer.concat([read(packet),Buffer.from(' ')]))
  await assert.rejects(nativeReview(damaged,hash(damaged),run),/native packet bytes/)
  console.log('Refused wrong review pin and noncanonical packet with recomputed pin')
  assert.equal(source(root,files),original)
  assert.deepEqual(dependencies(main,files),before.deps)
  renameSync(join(main,'dist'),join(work,'old-dist'))
  assert.throws(()=>pages(main),/ENOENT/)
  appendFileSync(join(dir,'index.html'),' ')
  assert.throws(()=>kit(dir,seedPage),/membership/)
  writeFileSync(join(modules,'unexpected'),'drift')
  assert.notEqual(dependencies(main,files).digest,before.deps.digest)
  appendFileSync(join(main,'package-lock.json'),' ')
  assert.throws(()=>dependencies(main,files),/lock/)
  assert.throws(()=>source(root,files),/delta/)
  assert.deepEqual(fixed(baseline()),before)
  console.log('Detected linked dependency root, missing dist, changed kit, extra dependency, lock and source drift')
  console.log('Inputs stable. No install, npm build, mapping application or intake.')
} catch (error) {
  console.error(commands.at(-1))
  throw error
} finally {
  rmSync(work,{recursive:true,force:true})
  console.log('End',new Date().toISOString(),Math.round(performance.now()-start),'ms')
}

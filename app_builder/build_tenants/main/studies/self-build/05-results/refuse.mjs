// The pinned assembly uses spawnSync. Permit only its two offline readers.
// No output path in a command from the reports is executed.
import assert from 'node:assert/strict'
import cp from 'node:child_process'
import {syncBuiltinESMExports} from 'node:module'
import {mkdtempSync,mkdirSync,writeFileSync,readdirSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {hash,read,json,study} from '../04s-assembly/files.mjs'
import {historical} from './assembly.mjs'

const dir=import.meta.dirname
const cli=join(study,'04s-assembly/build.mjs')
const packet=join(study,'04-spec/packet/review.json')
const verify=join(study,'04-intake/verify.mjs')
const source=join(study,'05-intake/proof')
const raw=join(dir,'raw/pair.json')
assert.equal(hash(raw),'1062bc5fa72a9dc02b98905ec69c41661c85bad64eb9acfe8e99faf9d2af37c6')
const p=json(raw)
assert.equal(hash(cli),p.before.assembly['build.mjs'])
const {review,receipt}=p.inputs
const previewArgs=['code/executive/builder.mjs','preview',packet]
const readerArgs=folder=>[verify,packet,p.subject.proposal,folder,receipt]

if (process.argv[1]===cli) {
  const run=cp.spawnSync
  const allowed=[previewArgs,readerArgs(process.argv[3])]
  cp.spawnSync=(cmd,args,opts)=>{
    assert.equal(cmd,process.execPath)
    assert.deepEqual(args,allowed.shift())
    return run(cmd,args,opts)
  }
  syncBuiltinESMExports()
} else {
  process.umask(0o077)
  const temp=mkdtempSync('/private/tmp/mv-results-')
  const names=readdirSync(source).sort()
  function copy(label,omit,change) {
    const folder=join(temp,label)
    mkdirSync(folder)
    for (const name of names) if (name!==omit) {
      const data=read(join(source,name))
      writeFileSync(join(folder,name),name===change?Buffer.concat([data,Buffer.from(' ')]):data,{mode:0o400,flag:'wx'})
    }
    return folder
  }
  try {
    console.log('Start',new Date().toISOString())
    historical(p,copy('control'))
    for (const name of names) for (const missing of [true,false]) {
      const label=(missing?'missing-':'altered-')+name
      const folder=copy(label,missing?name:null,missing?null:name)
      const out=folder+'-out'
      const r=cp.spawnSync(process.execPath,['--import',import.meta.url,cli,'--proof',folder,
        '--receipt-sha',receipt,'--review-sha',review,'--out',out],{encoding:'utf8'})
      assert.equal(r.status,1,r.stderr)
      assert.deepEqual(readdirSync(out),['report.json'])
      const file=join(out,'report.json'), report=json(file)
      assert.equal(JSON.parse(r.stdout).sha256,hash(file))
      const {status,reason,runs,commands}=report
      const early=missing||name==='receipt.json'
      const expected=missing?'Four-file export mismatch':early?'Receipt pin mismatch':
        name==='ticket.md'?'Original ticket bytes required':'Command failed at '+process.execPath+' '+verify
      assert.deepEqual([status,reason,runs,report.subject,report.candidate],
        ['withheld',expected,[],undefined,undefined])
      const calls=early?[]:[[[process.execPath,...previewArgs],0]]
      if (!early && name!=='ticket.md') calls.push([[process.execPath,...readerArgs(folder)],2])
      assert.deepEqual(commands.map(c=>[c.argv,c.exit]),calls)
      console.log(label,status,reason,'exits',JSON.stringify(commands.map(c=>c.exit)),'runs',runs.length)
    }
    historical(p,source)
    console.log('Clean copy and original export matched. End',new Date().toISOString())
  } finally { rmSync(temp,{recursive:true,force:true}) }
}

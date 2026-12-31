import assert from 'node:assert/strict'
import {parseArgs} from 'node:util'
import {dirname,join,resolve} from 'node:path'
import {hash,read,sha,study} from '../04s-assembly/files.mjs'
import {audit} from './assembly.mjs'
import {browser} from './browser.mjs'

const eq=assert.deepEqual
const root=import.meta.dirname
const raw=name=>read(join(root,'raw',name))
const text=name=>raw(name).toString()
const option={type:'string'}
const {values:{pair,operator}}=parseArgs({options:{pair:option,operator:option}})

function pins(file,base) {
  const entries={}
  for (const line of read(file).toString().trimEnd().split('\n')) {
    const [digest,path]=line.split('  ')
    assert.match(digest,/^[a-f0-9]{64}$/)
    assert(path && !(path in entries))
    entries[path]=digest
    if (base) eq(hash(resolve(base,path)),digest,path)
  }
  return entries
}
// The Product page inventory excludes this study. All links here are local files.
const links=[...read(join(root,'README.md')).toString().matchAll(/\]\(([^)]+)\)/g)]
for (const [,path] of links) {
  assert(!path.startsWith('/') && !path.includes(':'))
  hash(resolve(root,path))
}
console.error(links.length,'local study links resolved')
pins(join(root,'inputs.sha256'),study)
for (const file of ['04-spec/SHA256SUMS','04-spec/inputs.sha256','04r-recipe/SHA256SUMS',
  '04s-recipe/SHA256SUMS','04s-assembly/SHA256SUMS','04s-assembly/fixed.sha256','05-first/SHA256SUMS'])
  pins(join(study,file),dirname(join(study,file)))
const supplied=pins(join(root,'operator.sha256'),operator)
function record(name,path,expected) {
  const bytes=raw(name+'.json')
  eq(sha(bytes),expected,name)
  eq(supplied[path+'/report.json'],expected)
  return JSON.parse(bytes)
}
const p=record('pair','finalPair','1062bc5fa72a9dc02b98905ec69c41661c85bad64eb9acfe8e99faf9d2af37c6')
const b=record('browser','finalBrowser','46ec2b2188a911785d73816a2d704c76f909feea3aad78b02e5531e73e02eae7')
const d=record('diagnostic','diagsFinal/observed','dda4f35392d2337ce70aa82fbbd19b02fb2fd789d517f897e1b9017ff34e5072')
const manifests=['seed.json','successor.json'].map(raw)
const result=await audit(p,manifests,pair)
if (pair) {
  const report=read(resolve(pair,'report.json'))
  const recreated=JSON.parse(report)
  eq(recreated.before,p.before)
  eq(recreated.subject,p.subject)
  eq(recreated.versions,p.versions)
  eq(recreated.runs.map(r=>r.output),p.runs.map(r=>r.output))
  if (sha(report)!==sha(raw('pair.json')))
    eq(await audit(recreated,manifests,pair,true),result)
}

// The diagnostic writer inserted five lines after recording the native host.
// Reconstitute bytes by insertion only. Never execute the diagnostic code.
const diff=text('journey.diff').trimEnd().split('\n')
eq(diff[2],'@@ -229,6 +229,11 @@')
const journey=read(join(study,'04r-browser/journey.mjs')).toString().split('\n')
const context=diff.slice(3).filter(l=>l.startsWith(' ')).map(l=>l.slice(1))
eq(journey.slice(228,234),context)
const added=diff.slice(3).filter(l=>l.startsWith('+')).map(l=>l.slice(1))
eq(added.length,5)
journey.splice(231,0,...added)
const logPin=sha(journey.join('\n'))
eq(logPin,supplied['diagsFinal/main/studies/self-build/04r-browser/journey.mjs'])
eq(d.inputs,{...b.inputs,'journey.mjs':logPin})
for (const id of ['A','B']) for (const route of ['button','key'])
  eq(sha(raw('reopened.json')),supplied['diagsFinal/'+id+'-'+route+'.json'])
const reopened=JSON.parse(raw('reopened.json'))
const observed=browser(b,p,reopened,result.rule)
const {started,finished,inputs,sessions,...other}=d
assert(b.started<started && started<b.finished && finished>b.finished)
const untimed=({started,finished,...s})=>s
eq(sessions.map(untimed),b.sessions.map(untimed))
eq(untimed({...other,sessions:b.sessions,inputs:b.inputs}),untimed(b))
let last=started
for (const s of sessions) {
  assert(last<=s.started && s.started<s.finished)
  last=s.finished
}
assert(last<=finished)

const layout=raw('layout2.txt')
eq(sha(layout),supplied['layout2.log'])
eq(sha(raw('layout.sha')),supplied['layout.sha'])
pins(join(root,'raw/layout.sha'),resolve(study,'../../../..'))
eq(pins(join(root,'raw/layout-context.sha256')),{'LAYOUT.sha256':supplied['layout.sha'],'LAYOUT.txt':supplied['layout.log']})
const rows=layout.toString().trimEnd().split('\n')
eq(rows[2].split(' ')[1],b.sessions[0].chromium)
eq(rows.at(-1).split(' ')[0],'PASS')
const times=[rows[2].split(' ')[0],rows.at(-1).split(' ')[1]]
assert(p.start<times[0] && times[0]<times[1] && times[1]<p.runs[0].end)
eq(rows.slice(3,-1).map(line=>line.match(/^(\d+ (?:light|dark)) .*04r toolbar delta ([\d.]+)$/).slice(1)),
  [320,390,768,1344].flatMap(w=>['light','dark'].map(t=>[w+' '+t,w===1344?'1.1875':'0'])))
// The two logs differ only in the two clock readings. Verify the original pin.
const prior=['2026-12-28T20:02:25.381Z','2026-12-28T20:02:25.483Z']
eq(sha(layout.toString().replace(times[0],prior[0]).replace(times[1],prior[1])),supplied['layout.log'])

if (operator) {
  const context=read(resolve(operator,'qa4s/context.sha256')).toString()
  eq(context.split('\n').filter(l=>l.includes('  LAYOUT.')),text('layout-context.sha256').trimEnd().split('\n'))
  for (const name of ['testseed','testfinal']) {
    const log=read(resolve(operator,name)).toString()
    assert(log.startsWith('\n> test\n> ./tests/run.sh\n'))
    const totals=[...log.matchAll(/^ℹ tests (\d+)\nℹ suites 0\nℹ pass (\d+)\nℹ fail 0\nℹ cancelled 0\nℹ skipped 0\nℹ todo 0\nℹ duration_ms ([.\d]+)$/gm)]
    eq(totals.length,3)
    eq(totals.map(m=>Number(m[1])),[48,351,265])
    for (const m of totals) eq(m[1],m[2])
    assert(log.trimEnd().endsWith(totals.at(-1)[0]))
    console.error(name,totals.map(m=>m[2]+' in '+m[3]+' ms').join(', '))
  }
}
console.log(JSON.stringify({assembly:[p.start,p.end],...result,builds:b.builds,browser:[b.started,b.finished],
  ...observed,diagnostic:[started,finished],nativeHost:sha(JSON.stringify(reopened.host)),size:reopened.host.size,
  layout:[prior,times]},null,2))

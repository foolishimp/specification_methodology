// Run from app_builder with TMPDIR=/private/tmp. Never write into a supplied tree.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,symlinkSync,copyFileSync,mkdirSync,realpathSync} from 'node:fs'
import {join,dirname,resolve} from 'node:path'
import {spawnSync} from 'node:child_process'

const [root,mode,width,target] = process.argv.slice(2)
assert(['observe','forward','reverse','split'].includes(mode))
assert(['1344','1051','1050'].includes(width))
const scratch = resolve(target)
assert.equal(realpathSync(dirname(scratch)).startsWith('/private/tmp/'),true)
mkdirSync(scratch,{mode:0o700})
const here = import.meta.dirname
const source = resolve(here,'../04r-browser')
const sha = b=>createHash('sha256').update(b).digest('hex')
function verify(file,pin) {
  const bytes = readFileSync(file)
  assert.equal(sha(bytes),pin,file)
  return bytes
}
const original = JSON.parse(verify(join(root,'browserProof/report.json'),'c2c025a4ce2ca3e9b8d4f37a35ea8760a3c3348c3ffb762c4a2ade0e25a01a86'))
verify(join(root,'pair/report.json'),'091965f252dbcbcf1de33204a7d9aa4dd3f42c086c32d59b10edcc4201a4c8ed')
const dest = join(scratch,'main/studies/self-build/04r-browser')
mkdirSync(dest,{recursive:true})
for (const lib of ['node_modules','code'])
  symlinkSync(resolve(source,'../../..',lib),join(scratch,'main',lib))
for (const [name,pin] of Object.entries(original.inputs)) {
  const bytes = verify(join(source,name),pin)
  if (name.startsWith('../../../')) continue
  const file = join(dest,name)
  mkdirSync(dirname(file),{recursive:true})
  writeFileSync(file,bytes,{flag:'wx'})
}
for (const [id,name] of [['A','seed'],['B','successor']])
  writeFileSync(join(scratch,id+'.html'),verify(join(root,'pair',name,'index.html'),original.builds[id].sha256))
function before(file,anchor,addition) {
  const path = join(dest,file)
  const old = readFileSync(path,'utf8')
  assert.equal(old.split(anchor).length,2)
  const next = old.replace(anchor,()=>addition+'\n'+anchor)
  assert.equal(next.replace(addition+'\n',''),old)
  writeFileSync(path,next)
}
copyFileSync(join(here,'witness.mjs'),join(dest,'witness.mjs'))
before('compare.mjs','const now =',"import {install} from './witness.mjs'")
if (width!=='1344') before('compare.mjs','  const sample =',
  "  if (phase==='import' || phase.startsWith('native-')) width = "+width)
before('compare.mjs','    await context.addInitScript(observe)','    await install(context,sample)')
before('journey.mjs','const button =',"import {shelf,capture} from './witness.mjs'")
before('journey.mjs','        const start = await open(t,project)',"        if (phase==='native') await shelf(t)")
before('journey.mjs',"        check(start.state,initial,'same reopened host')","        if (phase==='native') await capture(t,start.state)")
const result = spawnSync(process.execPath,[join(dest,'compare.mjs'),'--seed',join(scratch,'A.html'),
  '--candidate',join(scratch,mode==='split'?'A.html':'B.html'),'--out',join(scratch,'proof')],
  {stdio:'inherit',env:{...process.env,MV_MODE:mode,MV_PATH:scratch}})
if (result.error) throw result.error
process.exitCode = result.status ?? 2

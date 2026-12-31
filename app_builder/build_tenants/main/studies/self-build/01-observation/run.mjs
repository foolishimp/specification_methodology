// Usage from app_builder: node build_tenants/main/studies/self-build/01-observation/run.mjs [--replay]
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, lstatSync,
  readlinkSync, writeFileSync, realpathSync} from 'node:fs'
import {join, relative} from 'node:path'
import {tmpdir, platform, arch, release} from 'node:os'
import assert from 'node:assert/strict'

const study = import.meta.dirname
const source = realpathSync('.')
const tenant = 'build_tenants/main'
const inputs = ['examples', ...['code','package.json','package-lock.json','tsconfig.json','node_modules']
  .map(f=>join(tenant,f))]
const replay = process.argv[2]==='--replay'
assert.ok(process.argv.length===(replay?3:2))
const started = new Date().toISOString()
const lab = mkdtempSync(join(tmpdir(),'mv-t039-'))
const cwd = join(lab,tenant)
const out = join(lab,'results')
mkdirSync(out)
console.log('Private replay directory',lab)
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const sha = path => hash(readFileSync(path))
function inventory(root){
  const records = []
  function walk(path){
    const file = join(root,path)
    const stat = lstatSync(file)
    if(stat.isDirectory()){
      for(const name of readdirSync(file).sort()) walk(join(path,name))
    } else if(stat.isSymbolicLink()){
      assert.ok(path.startsWith(tenant+'/node_modules/') &&
        !relative(join(root,tenant,'node_modules'),realpathSync(file)).startsWith('..'))
      records.push('link '+readlinkSync(file)+'  '+path)
    } else {
      assert.ok(stat.isFile())
      records.push(sha(file)+'  '+path)
    }
  }
  inputs.forEach(walk)
  const deps = records.filter(line=>line.includes('  '+tenant+'/node_modules/'))
  return {sources:records.filter(line=>!line.includes('  '+tenant+'/node_modules/')).join('\n')+'\n',
    dependencyEntries:deps.length,dependencyTreeSHA256:hash(deps.join('\n')+'\n')}
}
const initial = inventory(source)
for (const path of inputs) cpSync(join(source,path),join(lab,path),{recursive:true,verbatimSymlinks:true})
assert.deepEqual(inventory(lab),initial)
const {sources,...dependencies}=initial
writeFileSync(join(out,'sources.sha256'),sources)
cpSync(join(study,'observe.mjs'),join(cwd,'observe.mjs'))
if(replay) for(const width of [1344,390]){
  const f=width+'-storage.json'
  cpSync(join(study,'results',f),join(lab,f))
}
const env = {...process.env,TMPDIR:lab,npm_config_cache:join(lab,'npm'),npm_config_offline:'true',
  npm_config_audit:'false',npm_config_update_notifier:'false'}
delete env.STDO_G7_SANDBOX
const options={cwd,env,stdio:'inherit'}
const packageVersion = pkg=>JSON.parse(readFileSync(join(cwd,'node_modules',pkg,'package.json'))).version
const metadata = {started,platform:platform(),release:release(),arch:arch(),node:process.version,
  npm:execFileSync('npm',['--version'],{cwd,env,encoding:'utf8'}).trim(),
  playwright:packageVersion('playwright'),typescript:packageVersion('typescript'),esbuild:packageVersion('esbuild'),
  runnerSHA256:sha(import.meta.filename),probeSHA256:sha(join(cwd,'observe.mjs')),
  sourcesSHA256:hash(sources),...dependencies,mode:replay?'replay':'fresh'}
metadata.buildStarted=new Date().toISOString()
execFileSync('npm',['run','build'],options)
metadata.buildFinished=new Date().toISOString()
metadata.htmlSHA256=sha(join(cwd,'dist/index.html'))
execFileSync(process.execPath,['observe.mjs',...(replay?['--replay']:[])],options)
assert.deepEqual(inventory(lab),initial)
assert.deepEqual(inventory(source),initial)
assert.equal(sha(join(cwd,'dist/index.html')),metadata.htmlSHA256)
metadata.finished=new Date().toISOString()
writeFileSync(join(out,'build.json'),JSON.stringify(metadata,null,2)+'\n')
console.log(metadata)

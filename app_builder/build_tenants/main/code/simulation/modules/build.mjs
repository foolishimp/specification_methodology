// Build a selected capability in a partial checkout, or a complete local comparison.
import {build,version} from 'esbuild'
import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {parseArgs} from 'node:util'

const {values:{out,only}}=parseArgs({options:{out:{type:'string'},only:{type:'string'}}})
const builder=['compose','replay','queue-1','queue-2','view-1','view-2']
const names=[...builder,'visibility-1']
if(!out||only!==undefined&&!names.includes(only)||process.env.STDO_G7_SANDBOX)
  throw Error('Use --out NEW_DIRECTORY and optional --only '+names.join(' | '))
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const root='code/simulation'
const guide=only==='visibility-1'?'VISIBILITY.md':'README.md'
const files={'README.md':readFileSync(root+'/modules/'+guide)},modules={}
const tools={esbuild:version}

// Each exported object uses the same rule files as the application. A legacy
// build neither resolves nor bundles the later diagnostic implementation.
async function entry(name){
  if(name==='visibility-1')return {code:'export {compareVisibility} from "./visibility.ts"'}
  if(name==='compose')return {code:'export {setupPlan} from "./parameters.ts"'}
  if(name==='replay')return {code:'export {create,append,fork,restore,difference} from "./replay.ts"'}
  if(name==='view-1')return {code:'export {project as view} from "./projection.ts"'}
  if(name==='view-2')return {code:'export {withCapacity as view} from "./projection.ts"'}
  const {identity,queueSources}=await import('../identity.mjs')
  const id=name==='queue-1'?'queue@1':'queue@2'
  const rules=queueSources(id),pin=identity(id,rules)
  const matches=JSON.parse(readFileSync(root+'/pins.json','utf8')).filter(p=>p.id===id)
  if(matches.length!==1||matches[0].digest!==pin.digest)throw Error('Changed queue implementation: '+id)
  return {pin,inputs:[...rules,'pins.json'].map(file=>root+'/'+file),
    code:'export const implementation=Object.freeze('+JSON.stringify(pin)+');export {next} from "./queue.ts";'+
      (id==='queue@2'?'export {diagnose} from "./diagnostics.ts"':'')}
}

for(const name of only?[only]:builder){
  const {code,pin,inputs=[]}=await entry(name)
  const result=await build({stdin:{contents:code,resolveDir:join(process.cwd(),root),loader:'ts'},
    bundle:true,write:false,metafile:true,platform:'browser',format:'esm',target:'es2022',
    preserveSymlinks:true,minify:true,legalComments:'inline'})
  const [output]=Object.values(result.metafile.outputs)
  if(result.outputFiles.length!==1||output.imports.length)throw Error('Expected a standalone module.')
  const included=new Set(inputs)
  for(const [file,info] of Object.entries(output.inputs)){
    if(!info.bytesInOutput||file==='<stdin>')continue
    if(file.startsWith('node_modules/zod/')){
      files['ZOD-LICENSE.txt']??=readFileSync('node_modules/zod/LICENSE')
      tools.zod??=JSON.parse(readFileSync('node_modules/zod/package.json','utf8')).version
      continue
    }
    if(!file.startsWith(root+'/')&&file!=='code/projects/model.ts')throw Error('Unexpected dependency '+file)
    included.add(file)
  }
  const bytes=result.outputFiles[0].contents
  files[name+'.mjs']=bytes
  const sources=Object.fromEntries([...included].sort().map(path=>[path,hash(readFileSync(path))]))
  modules[name]={exports:output.exports,digest:hash(bytes),sources,...pin&&{implementation:pin}}
}
if(modules.replay){
  for(const file of ['check.mjs','example.json'])files[file]=readFileSync(root+'/modules/'+file)
}
files['modules.json']=JSON.stringify({format:'multiverse.play-modules/1',tools,modules},null,2)+'\n'
files.SHA256SUMS=Object.keys(files).sort().map(name=>hash(files[name])+'  '+name+'\n').join('')
mkdirSync(out,{mode:0o700})
for(const [name,data] of Object.entries(files)){
  const file=join(out,name)
  writeFileSync(file,data,{flag:'wx',mode:0o600})
  if(hash(readFileSync(file))!==hash(data))throw Error('Readback mismatch at '+name)
}
console.log(JSON.stringify({modules:Object.keys(modules),manifest:hash(files.SHA256SUMS)}))

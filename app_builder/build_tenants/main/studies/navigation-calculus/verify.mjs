import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {deepStrictEqual,equal} from 'node:assert/strict'
import {chromium} from 'playwright'
import {destination} from './build.mjs'
import {sha} from './catalogue.mjs'

const folder=fileURLToPath(new URL('.',import.meta.url))
const run=(cmd,args)=>execFileSync(cmd,args,{cwd:folder,encoding:'utf8'})
const contents=path=>readFileSync(join(folder,path))
const digest=path=>sha(contents(path))
const files=['DESIGN.md','Map.jsx','app.jsx','browser.mjs','build.mjs','cases.mjs','catalogue.mjs','machine.mjs',
  'navigation.mjs','navigation.test.mjs','style.css','verify.mjs']
const runChecks=(...args)=>{
  const result=run(process.execPath,args).replaceAll(destination,'<build>')
  console.log(result.trim())
  return result.trim().split('\n').map(line=>line.replace(/ \([0-9.]+ms\)$/,'')).filter(line=>!line.includes('duration_ms'))
}
const reducer=runChecks('--test','navigation.test.mjs')
const journeys=runChecks('browser.mjs')
const hashes=()=>Object.fromEntries(['index.html','dataset.json'].map(name=>[name,sha(readFileSync(join(destination,name)))]))
const built=hashes()
runChecks('build.mjs')
deepStrictEqual(hashes(),built,'Consecutive builds differ')
const data=JSON.parse(readFileSync(join(destination,'dataset.json')))
const {revision,...body}=data
equal(revision,sha(JSON.stringify(body)))
for(const [path,hash] of Object.entries(data.sources))equal(digest('../../../../'+path),hash,path)
const nodes=Object.values(data.nodes)
const record={
  subject:'MV-NAV-01', scope:'Local Writer evidence only. No external connection or independent acceptance.',
  baseline:run('git',['rev-parse','HEAD']).trim(),method:JSON.parse(contents('../../../../stdo_app_builder.json')).constitution.stdo.basis,
  versions:{node:process.version,chromium:run(chromium.executablePath(),['--version']).trim(),
    ...Object.fromEntries(['playwright','esbuild','react','@axe-core/playwright'].map(name=>[name,JSON.parse(contents('../../node_modules/'+name+'/package.json')).version]))},
  study:Object.fromEntries(files.map(path=>[path,digest(path)])),
  sources:data.sources,dataset:revision,files:built,
  counts:{worlds:data.nodes.atlas.children.length,subjects:nodes.length,places:nodes.flatMap(n=>n.children).length,
    surfaces:nodes.filter(n=>n.children.length).length,relationships:nodes.flatMap(n=>n.links).length,
    models:nodes.filter(n=>n.model).length,modelItems:nodes.filter(n=>n.original).length,reviews:data.reviews.length,
    calculations:data.runs.map(x=>x.order.length)},
  checks:{reducer,journeys,consecutiveBuilds:'identical',sourceReadback:'matched'}
}
const evidence=join(folder,'evidence.json')
if(process.argv.includes('--record')){
  writeFileSync(evidence,JSON.stringify(record,null,2)+'\n',{flag:'wx'})
  deepStrictEqual(JSON.parse(readFileSync(evidence)),record)
} else {
  const previous=JSON.parse(readFileSync(evidence))
  for(const k of ['study','sources','dataset','files','counts'])deepStrictEqual(record[k],previous[k],k)
}
console.log(record.counts)

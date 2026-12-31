import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {deepStrictEqual,equal} from 'node:assert/strict'
import {destination,bundle} from './build.mjs'
import {catalogue,sha} from './catalogue.mjs'

const folder=fileURLToPath(new URL('.',import.meta.url))
const run=(cmd,args)=>execFileSync(cmd,args,{cwd:folder,encoding:'utf8'})
const contents=path=>readFileSync(join(folder,path))
const digest=path=>sha(contents(path))
const files=['HUD.jsx','workspace.mjs','workspace.test.mjs','workspace.browser.mjs','presentation.mjs','renderers.jsx','presentation.test.mjs','presentation.browser.mjs','detail.mjs','panels.jsx','detail.test.mjs','detail.browser.mjs','input.mjs','input.test.mjs','canvas.browser.mjs','geometry.mjs','geometry.test.mjs','prior.mjs','offline.mjs','recovery.mjs','recovery.test.mjs','identity.mjs','identity.test.mjs','machines.test.mjs','settlement.mjs','harbour.mjs','runtime.mjs','domains.mjs','render.test.jsx','observation.mjs','Map.jsx','app.jsx','browser.mjs','build.mjs','cases.mjs','catalogue.mjs','machine.mjs',
  'navigation.mjs','navigation.test.mjs','style.css','verify.mjs']
const runChecks=(...args)=>{
  const result=run(process.execPath,args).replaceAll(destination,'<build>')
  console.log(result.trim())
  return result.trim().split('\n').map(line=>line.replace(/ \([0-9.]+ms\)$/,'')).filter(line=>!line.includes('duration_ms'))
}
const reducer=runChecks('--test','workspace.test.mjs','presentation.test.mjs','detail.test.mjs','input.test.mjs','geometry.test.mjs','recovery.test.mjs','identity.test.mjs','navigation.test.mjs','machines.test.mjs')
const ui=await bundle(catalogue(),'render.test.jsx','node')
const rendered=execFileSync(process.execPath,['--disallow-code-generation-from-strings','--input-type=commonjs'],{
  cwd:folder,encoding:'utf8',input:ui.outputFiles[0].text
}).trim()
console.log(rendered)
const nodeOnly=process.argv.includes('--node-only')
if(nodeOnly)runChecks('build.mjs')
const journeys=nodeOnly?'Not run · Node only':runChecks('browser.mjs')
const hashes=()=>Object.fromEntries(['index.html','dataset.json'].map(name=>[name,sha(readFileSync(join(destination,name)))]))
const built=hashes()
runChecks('build.mjs')
deepStrictEqual(hashes(),built,'Consecutive builds differ')
const data=JSON.parse(readFileSync(join(destination,'dataset.json')))
const {revision,...body}=data
equal(revision,sha(JSON.stringify(body)))
for(const [path,hash] of Object.entries(data.sources))equal(digest('../../../../'+path),hash,path)
const nodes=Object.values(data.nodes)
// Resolve the runner's own core even when the tenant hoists a different version.
const requireHere=createRequire(import.meta.url)
const runner=createRequire(requireHere.resolve('playwright'))
const core=runner.resolve('playwright-core/package.json')
const target=JSON.parse(readFileSync(join(core,'../browsers.json'))).browsers.find(b=>b.name==='chromium')
const record={
  subject:'MV-NAV-05', scope:'Local Writer evidence only. No external connection or independent acceptance.',
  baseline:'26f86e6c2e510811a04b2e603507971c92eb53d8',method:JSON.parse(contents('../../../../stdo_app_builder.json')).constitution.stdo.basis,
  versions:{node:process.version,playwrightChromiumTarget:target.browserVersion,
    'playwright-core':JSON.parse(readFileSync(core)).version,
    ...Object.fromEntries(['playwright','esbuild','react','react-dom','scheduler','lucide-react',
      '@fontsource-variable/geist','zod','@axe-core/playwright','axe-core'].map(name=>[name,JSON.parse(contents('../../node_modules/'+name+'/package.json')).version]))},
  tenant:Object.fromEntries(['tsconfig.json','package.json','package-lock.json'].map(p=>[p,digest('../../'+p)])),
  definition:digest('../../../../stdo_app_builder.json'),
  study:Object.fromEntries(files.map(path=>[path,digest(path)])),
  sources:data.sources,dataset:revision,files:built,
  counts:{worlds:data.nodes.atlas.children.length,subjects:nodes.length,places:nodes.flatMap(n=>n.children).length,
    surfaces:nodes.filter(n=>n.children.length).length,relationships:nodes.flatMap(n=>n.links).length,
    runtimeSubjects:nodes.filter(n=>n.generated).length,runtimeLinks:nodes.flatMap(n=>n.links).filter(l=>l.generated).length,
    pins:data.pins.length,sharedPins:data.pins.filter(g=>g.records.length>1).length,
    appearances:nodes.flatMap(n=>n.appearances??[]).length,identityLinks:nodes.flatMap(n=>n.links).filter(l=>l.kind==='identity').length,
    models:nodes.filter(n=>n.model).length,modelItems:nodes.filter(n=>n.original).length,reviews:data.reviews.length,
    calculations:data.runs.map(x=>x.order.length)},
  checks:{reducer,rendered,journeys,consecutiveBuilds:'identical',sourceReadback:'matched'}
}
const evidence=join(folder,'evidence.json')
if(process.argv.includes('--record')){
  equal(run('git',['rev-parse','HEAD']).trim(),record.baseline)
  writeFileSync(evidence,JSON.stringify(record,null,2)+'\n',{flag:'wx'})
  deepStrictEqual(JSON.parse(readFileSync(evidence)),record)
} else {
  const previous=JSON.parse(readFileSync(evidence))
  for(const k of ['subject','baseline','method','definition','versions','tenant','study','sources','dataset','files','counts'])deepStrictEqual(record[k],previous[k],k)
}
console.log(record.counts)

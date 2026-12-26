import {createHash} from 'node:crypto'
import {writeEvidence} from './evidence-output.mjs'
import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {stage,study} from './stage.mjs'
export async function buildPage(){
 const started=new Date().toISOString(),staged=await stage()
 try{
  const base=join(staged.tenant,'studies/one-world-play')
  const identity=createHash('sha256');for(const f of ['viewer.jsx','model.mjs','projection.mjs','style.css','system-layout.mjs'])identity.update(await readFile(join(base,f)));identity.update(await readFile(join(study,'inputs.json')));const buildId='play-'+identity.digest('hex').slice(0,16)
  const common={bundle:true,write:false,minify:true,legalComments:'inline',format:'iife',target:'es2022',metafile:true}
  const worker=await build({...common,entryPoints:[join(base,'projection-worker.mjs')]})
  const app=await build({...common,entryPoints:[join(base,'viewer.jsx')],jsx:'automatic',define:{'process.env.NODE_ENV':'"production"',__BUILD_ID__:JSON.stringify(buildId),__PROJECTION_WORKER__:JSON.stringify(worker.outputFiles[0].text)}})
  const inputs=[...Object.keys(app.metafile.inputs),...Object.keys(worker.metafile.inputs)]
  if(inputs.some(p=>/parallel\//.test(p)&&!p.endsWith('parallel/g7-v3.json')))throw Error('Reference kit entered the bundle')
  if(inputs.some(p=>/\/host\.mjs$|\/worker\.mjs$|node:/.test(p)))throw Error('Owner transport entered the browser')
  const font=await readFile(join(staged.tenant,'node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2'))
  const css=await readFile(join(base,'style.css'),'utf8')
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; worker-src blob:; connect-src 'none'"><title>G7 · One world, many views</title><style>@font-face{font-family:Geist;font-weight:100 900;src:url(data:font/woff2;base64,${font.toString('base64')})}${css}</style></head><body><div id="app"></div><script>${app.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')}</script></body></html>`
  const dest=resolve(study,'../../dist/multiverse-lab/one-world');await mkdir(dest,{recursive:true});await writeFile(join(dest,'index.html'),html)
  const deps=['react','react-dom','scheduler','@fontsource-variable/geist'];const licenses=await Promise.all(deps.map(async n=>n+'\n'+await readFile(join(staged.tenant,'node_modules',n,'LICENSE'),'utf8')));await writeFile(join(dest,'index.html'),html+'\n<!-- Dependency licences\n'+licenses.join('\n\n').replaceAll('--','—')+'\n-->')
  const info={buildId,started,finished:new Date().toISOString(),bytes:Buffer.byteLength(await readFile(join(dest,'index.html'))),entry:'dist/multiverse-lab/one-world/index.html',modules:[...new Set(inputs.map(p=>p.includes(staged.root)?p.slice(p.indexOf(staged.root)+staged.root.length+1):p.replace(/^.*node_modules\//,'node_modules/')))].sort()}
  await mkdir(join(study,'evidence'),{recursive:true})
  await writeEvidence(join(study,'evidence/build.json'),JSON.stringify(info,null,2)+'\n');console.log(info.entry,info.bytes,'bytes');return join(dest,'index.html')
 }finally{await staged.close()}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)await buildPage()

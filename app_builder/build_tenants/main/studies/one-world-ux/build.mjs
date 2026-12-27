import {createHash} from 'node:crypto'
import {createServer} from 'node:http'
import {mkdir, readFile, writeFile, copyFile} from 'node:fs/promises'
import {join, resolve} from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import {stage, study} from '../one-world-play/stage.mjs'

const here=fileURLToPath(new URL('.',import.meta.url))
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const base='f53cdbaf9696c38f169579990f904ea1890373aa042b1d0dba5e9b9274133c98'

export async function buildPage(){
  const freeze=await readFile(join(study,'FREEZE.json'))
  if(sha(freeze)!==base)throw Error('Unexpected Play baseline')
  const {files}=JSON.parse(freeze)
  for(const file of ['model.mjs','projection.mjs','projection-worker.mjs','system-layout.mjs','stage.mjs','inputs.json']){
    if(sha(await readFile(join(study,file)))!==files[file])throw Error('Changed Play input '+file)
  }
  const staged=await stage()
  try{
    const ui=join(staged.tenant,'studies/one-world-ux')
    await mkdir(ui,{recursive:true})
    for(const file of ['app.jsx','briefing.jsx','controls.jsx','scenes.jsx','visit.jsx','presentation.mjs']){
      await copyFile(join(here,file),join(ui,file))
    }
    await copyFile(join(here,'../../code/theme.tsx'),join(staged.tenant,'code/theme.tsx'))
    const common={bundle:true,write:false,minify:true,legalComments:'inline',format:'iife',target:'es2022',metafile:true}
    const worker=await build({...common,entryPoints:[join(ui,'../one-world-play/projection-worker.mjs')]})
    const app=await build({...common,entryPoints:[join(ui,'app.jsx')],jsx:'automatic',
      define:{'process.env.NODE_ENV':'"production"',__PROJECTION_WORKER__:JSON.stringify(worker.outputFiles[0].text)}})
    const inputs=[...Object.keys(app.metafile.inputs),...Object.keys(worker.metafile.inputs)]
    if(inputs.some(p=>(/parallel\//.test(p)&&!p.endsWith('parallel/g7-v3.json'))||/\/(host|worker)\.mjs$|node:/.test(p))){
      throw Error('Only the local study and permitted data may enter this page')
    }
    const modules=join(staged.tenant,'node_modules')
    const font=await readFile(join(modules,'@fontsource-variable/geist/files/geist-latin-wght-normal.woff2'))
    const deps=['react','react-dom','scheduler','lucide-react','@fontsource-variable/geist']
    const licences=await Promise.all(deps.map(async name=>name+'\n'+await readFile(join(modules,name,'LICENSE'),'utf8')))
    const css=await readFile(join(here,'style.css'),'utf8')
    const script=app.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
    const template=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; worker-src blob:; connect-src 'none'">
<title>The 17:00 close · Multiverse</title>
<style>@font-face{font-family:Geist;font-weight:100 900;src:url(data:font/woff2;base64,${font.toString('base64')})}${css}</style></head>
<body><div id="app" data-build="BUILD_ID"></div><script>${script}</script></body></html>
<!-- Dependency licences
${licences.join('\n\n').replaceAll('--','—')}
-->`
    const id='ux-'+sha(template).slice(0,16),html=template.replace('BUILD_ID',id)
    const out=resolve(here,'../../dist/multiverse-lab/one-world-ux')
    await mkdir(out,{recursive:true})
    const file=join(out,'index.html')
    await writeFile(file,html)
    console.log(id,Buffer.byteLength(html),'bytes',sha(html))
    return file
  }finally{await staged.close()}
}

// Optional browser preview. Serve only the captured page, never the workspace.
async function serve(file){
  const bytes=await readFile(file)
  const server=createServer((req,res)=>{
    if(req.headers.host!==`127.0.0.1:${server.address().port}`||req.url!=='/'||!['GET','HEAD'].includes(req.method)){
      res.writeHead(404).end()
      return
    }
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store',
      'Content-Length':bytes.length,'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'})
    res.end(req.method==='HEAD'?undefined:bytes)
  })
  server.listen(Number(process.env.MV_UX_PORT??56575),'127.0.0.1',()=>{
    console.log(`Open http://127.0.0.1:${server.address().port}/ in a browser. Stops after 12 hours or Ctrl+C.`)
  })
  setTimeout(()=>server.close(),12*60*60*1000).unref()
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const file=await buildPage()
  if(process.argv.includes('--serve'))await serve(file)
  else console.log(file)
}

import {build} from 'esbuild'
import {createHash} from 'node:crypto'
import {createServer} from 'node:http'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {join,resolve} from 'node:path'
import files from '../../code/projects/starters/files.mjs'

const folder=fileURLToPath(new URL('.',import.meta.url))
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const target=resolve(folder,'../../dist/multiverse-lab/world-canvas')
const samples=files.filter(f=>f.scenario?.sample).map(({scenario})=>({scenario:{sample:scenario.sample,inputs:scenario.inputs}}))
export async function buildPage(){
  const css=await readFile(join(folder,'style.css'),'utf8')
  const result=await build({entryPoints:[join(folder,'app.jsx')],bundle:true,write:false,minify:true,metafile:true,
    legalComments:'inline',jsx:'automatic',target:'es2022',define:{'process.env.NODE_ENV':'"production"'},
    plugins:[{name:'examples',setup(b){
      b.onLoad({filter:/projects[\\/]starters[\\/]files\.mjs$/},()=>({loader:'json',contents:JSON.stringify(samples)}))
    }}]})
  const inputs=Object.keys(result.metafile.inputs)
  if(inputs.some(p=>/\/parallel\/|\/executive\/|host\.mjs$|node:/.test(p)))throw Error('Unexpected host dependency')
  const modules=resolve(folder,'../../node_modules')
  const font=await readFile(join(modules,'@fontsource-variable/geist/files/geist-latin-wght-normal.woff2'),'base64')
  const licenses=await Promise.all(['react','react-dom','scheduler','zod','lucide-react','@fontsource-variable/geist']
    .map(async n=>n+'\n'+await readFile(join(modules,n,'LICENSE'),'utf8')))
  const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; connect-src 'none'">
<title>World Builder · Multiverse</title>
<style>@font-face{font-family:Geist;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,${font})}${css}</style></head>
<body><div id="app"></div><script>${result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')}</script></body></html>
<!--${licenses.join('\n').replaceAll('--','—')}-->`
  await mkdir(target,{recursive:true})
  const path=join(target,'index.html')
  await writeFile(path,html)
  console.log('canvas-'+sha(html).slice(0,16),path)
  return path
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url) {
  const page=await buildPage()
  if(process.argv.includes('--serve')){
    const pages=new Map([['/',await readFile(page)]])
    const play=await readFile(resolve(target,'../project-play/index.html')).catch(()=>null)
    if(play&&sha(play)==='38738591567b9819321e8ea4b21967e6d471499c0fd394c57017e945bd6abf0c')pages.set('/play',play)
    const server=createServer((req,res)=>{
      const body=pages.get(req.url)
      if(!body||!['GET','HEAD'].includes(req.method)){res.writeHead(404);res.end('Preview unavailable. Build Project Play first.');return}
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':body.length,
        'Cache-Control':'no-store','X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff'})
      res.end(req.method==='HEAD'?undefined:body)
    })
    server.listen(Number(process.env.MV_CANVAS_PORT??0),'127.0.0.1',()=>{
      console.log('Open http://127.0.0.1:'+server.address().port+'/ · 12-hour local preview')
    })
    setTimeout(()=>server.close(),12*60*60*1000).unref()
  }
}

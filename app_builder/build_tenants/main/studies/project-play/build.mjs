import {build} from 'esbuild'
import {mkdir, readFile, writeFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {assembled,digest,here} from './stage.mjs'

export async function buildPage() {
  return assembled(['app.jsx','projects.jsx','view.jsx','style.css'],async (folder, tenant)=>{
    const result=await build({entryPoints:[join(folder,'app.jsx')],bundle:true,write:false,metafile:true,
      jsx:'automatic',target:'es2022',minify:true,legalComments:'inline',define:{'process.env.NODE_ENV':'"production"'}})
    const sources=Object.keys(result.metafile.inputs)
    if(sources.some(p=>p.includes('one-world-play/')||/\/(?:worker|host)\.mjs$/.test(p)||
      (p.includes('/parallel/')&&!p.endsWith('/parallel/g7-v3.json')))) throw Error('Unexpected runtime input')
    const modules=join(tenant,'node_modules')
    const font=await readFile(join(modules,'@fontsource-variable/geist/files/geist-latin-wght-normal.woff2'))
    const licenses=await Promise.all(['react','react-dom','scheduler','lucide-react','zod','@fontsource-variable/geist']
      .map(async name=>name+'\n'+await readFile(join(modules,name,'LICENSE'),'utf8')))
    const body=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; connect-src 'none'">
<title>Multiverse · Projects</title>
<style>@font-face{font-family:Geist;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,${font.toString('base64')})}${await readFile(join(folder,'style.css'),'utf8')}</style></head>
<body><div id="app"></div><script>${result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')}</script></body>
</html><!--${licenses.join('\n').replaceAll('--','—')}-->`
    const target=resolve(here,'../../dist/multiverse-lab/project-play')
    await mkdir(target,{recursive:true})
    await writeFile(join(target,'index.html'),body)
    console.log('project-play-'+digest(body).slice(0,16),body.length,'characters')
    return join(target,'index.html')
  })
}

if(process.argv[1] && pathToFileURL(resolve(process.argv[1])).href===import.meta.url) {
  const page=await buildPage()
  console.log(page)
  if (process.argv.includes('--serve')) {
    const body=await readFile(page)
    const server=createServer((req,res)=>{
      if (req.url!=='/' || !['HEAD','GET'].includes(req.method)) {
        res.writeHead(404);res.end();return
      }
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store',
        'Content-Length':body.length,'X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff'})
      res.end(req.method==='HEAD'?undefined:body)
    })
    server.listen(Number(process.env.MV_PROJECT_PORT??0),'127.0.0.1',()=>{
      console.log('Open http://127.0.0.1:'+server.address().port+'/ · Local preview for 12 hours')
    })
    setTimeout(()=>server.close(),12*60*60*1000).unref()
  }
}

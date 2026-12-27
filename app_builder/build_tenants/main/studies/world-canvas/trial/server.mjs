import {randomBytes} from 'node:crypto'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {bind} from './read.mjs'

let files
async function bundle() {
  const dir=fileURLToPath(new URL('.',import.meta.url))
  const load=name=>readFile(new URL(name,import.meta.url))
  const result=await build({absWorkingDir:dir,entryPoints:['pane.jsx'],minify:true,write:false,
    bundle:true,jsx:'automatic',target:'es2022',define:{'process.env.NODE_ENV':'"production"'}})
  return new Map([
    ['pane.js',['text/javascript',result.outputFiles[0].contents]],
    ['pane.css',['text/css',(await load('../style.css')).toString().split('header,nav,')[0]+
      '\n'+(await load('pane.css')).toString()]],
    ['geist.woff2',['font/woff2',await load('../../../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')]]
  ])
}

// Only a loopback read capability crosses HTTP. Test control and owner
// diagnostics remain private to the process that created the service.
export async function serve(source,session=bind(source)) {
  const assets=await (files??=bundle())
  const path='/'+randomBytes(20).toString('hex')+'/'
  const page='<!doctype html><html lang="en"><head><meta charset="utf-8">'+
    '<meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<title>Multiverse · Window trial</title><link rel="stylesheet" href="pane.css">'+
    '<script defer src="pane.js"></script></head><body><main id="root" data-project="'+
    (source.root.trial===null?'builder':'harbour')+'"></main></body></html>'
  let origin
  const server=createServer(async (req,res)=>{
    const send=(code,type,body)=>{
      res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store','Referrer-Policy':'no-referrer',
        'X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin',
        'Content-Security-Policy':"default-src 'none'; script-src 'self'; font-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'"})
      res.end(body)
    }
    if(req.method!=='GET'||req.headers.host!==origin.slice(7)||!req.url.startsWith(path)||
       req.headers.origin && req.headers.origin!==origin || req.headers['sec-fetch-site']==='cross-site')
      return send(404,'text/plain','Unavailable')
    const route=req.url.slice(path.length)
    if(!route)return send(200,'text/html; charset=utf-8',page)
    if(assets.has(route))return send(200,...assets.get(route))
    if(!route.startsWith('read?')||route.length>2048)return send(404,'text/plain','Unavailable')
    try{
      const input=JSON.parse(decodeURIComponent(route.slice(5)))
      const result=await session.deliver(input)
      send(200,'application/json',JSON.stringify(result))
    }catch{send(400,'text/plain','Observation unavailable')}
  })
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok))
  origin='http://127.0.0.1:'+server.address().port
  return {url:origin+path,close:()=>new Promise(done=>server.close(done))}
}

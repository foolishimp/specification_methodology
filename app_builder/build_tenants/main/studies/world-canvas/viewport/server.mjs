import {randomBytes} from 'node:crypto'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {build} from 'esbuild'
import {prepare,execute} from './builder.mjs'
import {reader} from './reader.mjs'

async function assets(version){
  const dir=fileURLToPath(new URL('.',import.meta.url))
  const read=file=>readFile(resolve(dir,file),'utf8')
  const bundle=await build({absWorkingDir:dir,entryPoints:['client.jsx'],bundle:true,write:false,minify:true,
    metafile:true,jsx:'automatic',target:'es2022',define:{'process.env.NODE_ENV':'"production"',__METHOD_VERSION__:JSON.stringify(version)}})
  if(Object.keys(bundle.metafile.inputs).some(i=>/builder\.mjs|reader\.mjs|\.json$|node:/.test(i)))
    throw Error('Unexpected source in the browser bundle')
  const base=(await read('../style.css')).split('header,nav,')[0]
  return new Map([
    ['',['text/html',`<!doctype html><html lang="en"><head><meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Multiverse · STDO and Builder</title><link rel="stylesheet" href="view.css">
      <script defer src="client.js"></script></head><body><main id="root"></main></body></html>`]],
    ['view.css',['text/css',base+'\n'+await read('view.css')]],
    ['geist.woff2',['font/woff2',await readFile(resolve(dir,'../../../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2'))]],
    ['client.js',['text/javascript',bundle.outputFiles[0].contents]]
  ])
}

export async function serve(){
  const source=await prepare()
  const resources=await assets(source.pins.uri.split('/').at(-2).slice(1))
  const data=reader(['original','omission'].map(name=>execute(source,name)))
  const path='/'+randomBytes(20).toString('hex')+'/'
  let origin
  const server=createServer((req,res)=>{
    const send=(status,type,body)=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store',
      'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self'; frame-ancestors 'none'",
      'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'})
      res.end(body)}
    const reject=()=>send(404,'text/plain','Unavailable')
    if(req.method!=='GET'||req.headers.host!==origin.slice(7)||!req.url.startsWith(path)
      ||(req.headers.origin&&req.headers.origin!==origin)||req.headers['sec-fetch-site']==='cross-site')return reject()
    const route=req.url.slice(path.length)
    if(resources.has(route))return send(200,...resources.get(route))
    if(!route.startsWith('read?')||route.length>2048)return reject()
    try {
      const question=JSON.parse(decodeURIComponent(route.slice(5)))
      send(200,'application/json',JSON.stringify(data.read(question)))
    }catch{send(400,'text/plain','Invalid observation')}
  })
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok))
  origin='http://127.0.0.1:'+server.address().port
  server.once('close',()=>data.close())
  return {url:origin+path,calls:()=>source.calls,close:()=>new Promise(ok=>server.close(ok))}
}

if(pathToFileURL(resolve(process.argv[1]??'')).href===import.meta.url){
  const service=await serve()
  console.log('Multiverse · STDO / Builder · private local preview (12 hours)\n'+service.url)
  setTimeout(()=>service.close(),12*60*60*1000).unref()
}

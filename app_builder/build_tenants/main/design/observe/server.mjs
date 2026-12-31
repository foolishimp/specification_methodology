// Local, single-operator experiment with two simulated observers. This process
// owns both grant controls. It is not a multi-user authentication service.
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {inputs} from './project.mjs'
import {makeOwner,lines} from './reader.mjs'

const pages=new Map([['/',['index.html','text/html']],['/panel.js',['panel.js','text/javascript']],['/view.css',['view.css','text/css']]])
export async function start(port=0,files=inputs(),delay){
  const authority=makeOwner(files)
  const readers=new Map()
  for(const name of ['first','second']){
    // A restarted owner has no grant, even for a known saved address.
    readers.set(name,{client:authority.connect(name),allowed:false})
  }
  const server=createServer(async(req,res)=>{
    const reply=(code,data,type='application/json')=>{
      res.writeHead(code,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store',
        'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; frame-ancestors 'none'; base-uri 'none'"})
      res.end(typeof data==='string'?data:JSON.stringify(data))
    }
    if(req.headers.host!==new URL(origin).host)return reply(403,{})
    if(req.method==='GET'&&pages.has(req.url)){
      const [name,type]=pages.get(req.url)
      return reply(200,readFileSync(new URL(name,import.meta.url),'utf8'),type)
    }
    if(req.url!=='/observe'||req.method!=='POST')return reply(404,{})
    if(req.headers.origin!==origin||req.headers['content-type']!=='application/json')return reply(403,{})
    try{
      let input=''
      for await(const chunk of req){
        if(input.length+chunk.length>1024)return reply(413,{})
        input+=chunk
      }
      const {name,address,action}=JSON.parse(input)
      if(!readers.has(name))return reply(400,{})
      const reader=readers.get(name)
      const {client}=reader
      let next=address
      if(action==='reset'||(action==='open'&&address===null))next=client.initial
      else if(action==='withdraw'||action==='allow'){
        reader.allowed=action==='allow'
        authority.grant(name,reader.allowed)
      }else if(action!=='open')next=client.move(address,action)
      const state=await client.read(next,delay)
      if(state.status==='obsolete')return reply(409,{})
      if(state.status==='invalid')return reply(422,{})
      // Whitelist each returned field. In particular do not echo arbitrary
      // input keys or the private project and incoming edge of either pane.
      return reply(200,{step:state.step,status:state.status,allowed:reader.allowed,
        address:{identity:next.identity,step:next.step},lines:lines(state),
        zoom:state.place.zoom,layer:state.place.layer,focus:state.place.focus})
    }catch{return reply(400,{})}
  })
  await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
  const origin='http://127.0.0.1:'+server.address().port
  return {origin,close:()=>new Promise(ok=>{server.close(ok);server.closeAllConnections()})}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const {origin}=await start(Number(process.argv[2]??4186))
  console.log('Open '+origin+'/  ·  Ctrl+C to stop')
}

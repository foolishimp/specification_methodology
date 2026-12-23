// The MCP App runs in a sandbox. The other live surface is the same-origin
// loopback page. Never fall back from one transport to another on error.
import {App,PostMessageTransport} from '@modelcontextprotocol/ext-apps'
import {digest,type Command} from './protocol.ts'

export const surface=document.querySelector<HTMLMetaElement>('meta[name="mv-surface"]')?.content
let app:App|undefined
export class Refusal extends Error{
  readonly status:number
  constructor(status:number){
    super('Session unavailable')
    this.status=status
  }
}

export function listen(receive:(key:string)=>void,stop:(reason:string)=>void){
  if(surface!=='app')return
  const fail=()=>stop('Host unavailable. Explore locally or ask for a private browser link.')
  if(window.parent===window)return fail()
  const bridge=new App({name:'Multiverse',version:'1.0.0'},{},{autoResize:false})
  app=bridge
  bridge.ontoolresult=result=>{
    const url=result.structuredContent?.url
    const match=typeof url==='string'&&/^http:\/\/127\.0\.0\.1:\d+\/#([a-f0-9]{64})$/.exec(url)
    if(!result.isError&&match&&bridge.getHostCapabilities()?.serverTools)receive(match[1])
    else fail()
  }
  bridge.ontoolcancelled=fail
  bridge.onteardown=async()=>{stop('Host closed.');app=undefined;return {}}
  void bridge.connect(new PostMessageTransport(window.parent,window.parent),{timeout:8000}).catch(fail)
}

export async function post(path:'/pair'|'/session',input:unknown,token?:string){
  if(surface==='app'){
    if(!app)throw new Refusal(409)
    const reply=await app.callServerTool({name:'multiverse_sidecar_exchange',
      arguments:{input,...token?{token}:{}}},{timeout:5000})
    if(reply.isError||!reply.structuredContent)throw new Refusal(reply._meta?.status===412?412:409)
    return reply.structuredContent
  }
  if(surface!=='browser'||location.protocol!=='http:'||location.hostname!=='127.0.0.1')throw new Refusal(409)
  const response=await fetch(path,{method:'POST',credentials:'omit',redirect:'error',
    headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
    body:JSON.stringify(input),keepalive:(input as Command).type==='disconnect',
    signal:AbortSignal.timeout(5000)})
  if(!response.ok)throw new Refusal(response.status)
  return response.json()
}

export function invitation(){
  const fragment=location.hash.slice(1)
  if(surface!=='browser'||!digest.safeParse(fragment).success)return
  history.replaceState(null,'',location.pathname)
  if(location.protocol==='http:'&&location.hostname==='127.0.0.1')return fragment
}

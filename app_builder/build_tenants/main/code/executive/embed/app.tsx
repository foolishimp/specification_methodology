// T-013. The MCP App has no catalogue, file picker, storage adapter or Builder connection.
import {App,PostMessageTransport} from '@modelcontextprotocol/ext-apps'
import {createRoot} from 'react-dom/client'
import {z} from 'zod'
import {proposalText,verifyPacket,type Review} from '../review.ts'
import {BuilderSimulation} from '../../simulation/ui/Simulation.tsx'
import {ReviewView} from '../ui/ReviewView.tsx'
import {cursorKey,cursorRequest,type Embedding} from '../ui/handback.ts'

const observed=z.strictObject({status:z.literal('observed'),review:z.string(),revision:z.string(),
  ticket:z.strictObject({lane:z.literal('backlog'),sha256:z.string().regex(/^[0-9a-f]{64}$/),
    path:z.string().regex(/^\.ai-workspace\/tickets\/backlog\/[a-zA-Z0-9_-]+\.md$/)})})

// The server observes intake. The view checks that the receipt still names the
// words being displayed. Missing evidence cannot turn into a negative decision.
async function matchingTicket(review:Review,observation:unknown){
  const check=observed.safeParse(observation)
  if(!check.success||check.data.review!==review.id||check.data.revision!==review.brief.revision)return
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(proposalText(review)))
  const hex=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
  if(hex===check.data.ticket.sha256)return check.data.ticket
}

const root=createRoot(document.getElementById('root')!)
const app=new App({name:'Multiverse review',version:'1.0.0'},{},{autoResize:false})
let generation=0
let selection:{id:string,step:string|null}|undefined
window.addEventListener('message',event=>{
  if(event.source!==window.parent||event.data?.type!==cursorRequest||!event.ports[0]||
    !app.getHostCapabilities()?.experimental?.[cursorRequest])return
  // A download requested while the new frame is mounting waits for readiness.
  if(selection)event.ports[0].postMessage(selection.id===event.data.id?selection:null)
})
function status(text:string,failed=false){
  selection=undefined
  generation++
  root.render(<p className="mv-reading" role={failed?'alert':'status'}>{text}</p>)
}
function theme(){
  document.documentElement.dataset.theme=app.getHostContext()?.theme??(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')
}
async function show(data?:Record<string,unknown>,meta?:unknown){
  status('Checking review…')
  const request=generation
  try{
    const packet=await verifyPacket(data?.packet)
    if(packet.review.id!==data?.id)throw Error('Different review')
    const ticket=await matchingTicket(packet.review,data.intake)
    if(request!==generation)return
    const cursor=z.strictObject({step:z.string().nullable(),compare:z.boolean()}).safeParse(meta)
    const embedding:Embedding={ticket,step:cursor.data?.step,compare:cursor.data?.compare,
      select:step=>{
        if(request!==generation)return
        const first=!selection
        selection={id:packet.review.id,step}
        if(first&&app.getHostCapabilities()?.experimental?.[cursorRequest])
          window.parent.postMessage({type:cursorRequest+'/ready'},'*')
      }}
    if(app.getHostCapabilities()?.updateModelContext?.text){
      embedding.share=async(context,text)=>{
        if(request!==generation)throw Error('Review changed')
        await app.updateModelContext({content:[{type:'text',text}],structuredContent:context},{timeout:8000})
      }
    }
    root.render(<ReviewView simulation={<BuilderSimulation review={packet.review}/>} packet={packet} embedding={embedding}/>)
  }catch{
    if(request===generation)status('Review unavailable. Ask the host for a complete, matching review.',true)
  }
}

app.ontoolinput=()=>status('Waiting for the review…')
app.ontoolresult=result=>void show(result.isError?undefined:result.structuredContent,result._meta?.[cursorKey])
app.ontoolcancelled=()=>status('The host cancelled this review.',true)
app.onhostcontextchanged=theme
app.onteardown=async()=>{generation++;root.unmount();return {}}
if(window.parent===window)status('Open this view in an MCP Apps host or use the standalone review.',true)
else{
  status('Connecting to the host…')
  app.connect(new PostMessageTransport(window.parent,window.parent),{timeout:10000})
    .then(theme,()=>status('Could not connect. Reopen the review from the host.',true))
}

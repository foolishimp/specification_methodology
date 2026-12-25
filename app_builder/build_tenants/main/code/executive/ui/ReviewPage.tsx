// Shell only. A review is built from a registered example or verified as a whole.
// Never look up an imported review in the user's Projects library.
import {useEffect,useReducer,useRef} from 'react'
import {ArrowLeft,ChevronDown,FolderOpen,TriangleAlert} from 'lucide-react'
import {Brand} from '../../library.tsx'
import {ThemeToggle} from '../../theme.tsx'
import {ScenarioRun} from '../../projects/play/ScenarioRun.tsx'
import {starters} from '../../projects/starters/catalogue.ts'
import {makeReview,verifyPacket,type Brief,type Packet} from '../review.ts'
import {LocalSimulation} from '../../simulation/ui/LocalSimulation.tsx'
import {ReviewView} from './ReviewView.tsx'

declare const __REVIEW_EXAMPLES__: {starter:string,brief:Brief,previous?:Brief}[]
const examples=__REVIEW_EXAMPLES__
type Source={type:'file',file:File}|{type:'embedded',data:string}|{type:'example',index:number}
type State={pending?:Source,packet?:Packet,index?:number,error?:string}
type Message={type:'ready',packet:Packet,source:Source}|{type:'refused',source:Source}|Source

function update(s:State,m:Message):State{
  switch(m.type){
    case 'ready':return m.source===s.pending?
      {packet:m.packet,index:m.source.type==='example'?m.source.index:undefined}:s
    case 'refused':return m.source===s.pending?
      {...s,pending:undefined,error:'Could not verify this review. Check the original review.json and its previous revision.'}:s
    default:return {...s,pending:m,error:undefined}
  }
}
async function load(source:Source):Promise<Packet>{
  if(source.type==='file')return verifyPacket(JSON.parse(await source.file.text()))
  if(source.type==='embedded'){
    const bytes=Uint8Array.from(atob(source.data),c=>c.charCodeAt(0))
    return verifyPacket(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)))
  }
  const {starter,brief,previous}=examples[source.index]
  const data=starters.find(s=>s.key===starter)?.data
  if(!data)throw Error('Example unavailable')
  const parent=previous?await makeReview(previous,data.models):undefined
  return {review:await makeReview(brief,data.models,parent),previous:parent??null}
}

export function ReviewPage(){
  const [s,send]=useReducer(update,null,():State=>{
    const data=document.getElementById('mv-review')?.textContent
    return {pending:data?{type:'embedded',data}:{type:'example',index:0}}
  })
  const file=useRef<HTMLInputElement>(null)
  const example=s.index===undefined?undefined:examples[s.index]
  const starter=example&&starters.find(row=>row.key===example.starter)
  const scenario=starter?.scenario
  const {pending}=s
  useEffect(()=>{
    if(!pending)return
    let active=true
    load(pending).then(packet=>active&&send({type:'ready',packet,source:pending}),
      ()=>active&&send({type:'refused',source:pending}))
    return ()=>{active=false}
  },[pending])
  return <>
    <header className="mv-review-head">
      <Brand/>
      <a href="#projects"><ArrowLeft/>Projects</a>
      <strong>Review</strong>
      <label className="mv-examples">
        <span>Examples</span>
        <select aria-label="Example reviews" value={s.index??''} disabled={!!pending}
          onChange={e=>send({type:'example',index:Number(e.currentTarget.value)})}>
          <option value="" disabled>Choose example</option>
          {examples.map(({brief},i)=><option key={i} value={i}>{brief.title}</option>)}
        </select>
        <ChevronDown aria-hidden="true"/>
      </label>
      <input hidden type="file" ref={file} accept=".json,application/json" aria-label="Review JSON"
        onChange={e=>{
          const selected=e.currentTarget.files?.[0]
          e.currentTarget.value=''
          if(selected)send({type:'file',file:selected})
        }}/>
      <button className="btn" aria-label="Open review" title="Open review.json" disabled={!!pending}
        onClick={()=>file.current?.click()}><FolderOpen/><span>Open review</span></button>
      <ThemeToggle/>
    </header>
    {pending&&<p className="mv-reading" role="status">Checking review…</p>}
    {s.error&&<p className="mv-reading" role="alert"><TriangleAlert/> {s.error}</p>}
    {s.packet?<ReviewView simulation={<LocalSimulation review={s.packet.review}/>} packet={s.packet} example={!!example} scenario={scenario?{data:scenario.data,trial:scenario.sample&&<ScenarioRun sample={scenario.sample}/>}:undefined}/>
      :<main>{s.error&&<h1 className="mv-reading">Open a review file or choose an example</h1>}</main>}
  </>
}

import {createRoot} from 'react-dom/client'
import {useRef} from 'react'
import {ArrowUpRight,PanelsTopLeft} from 'lucide-react'
import {Lab} from './Lab.tsx'

const root=document.getElementById('root')!
const {companions}=root.dataset
function Projects({pause}:{pause:()=>void}){
  const panel=useRef<HTMLDialogElement>(null)
  return <>
    <button aria-haspopup="dialog" className="sy-open-projects" onClick={()=>{
      pause()
      panel.current?.showModal()
    }}><PanelsTopLeft/>Projects</button>
    <dialog ref={panel} className="sy-projects" aria-labelledby="sy-project-heading" aria-describedby="sy-tab-info">
      <h2 id="sy-project-heading">Projects</h2>
      <p id="sy-tab-info">Your game stays paused in this tab. Each link opens a new tab.</p>
      <a href="kit/sidecar.html" target="_blank" rel="noopener noreferrer"
        aria-label="Project workspace" aria-describedby="sy-workspace-info">
        <strong>Project workspace <ArrowUpRight/></strong>
        <div id="sy-workspace-info">Open a project file, trace its evidence or return to a private bookmark.</div>
      </a>
      {companions==='projects-review'&&
        <a href="review/index.html" target="_blank" rel="noopener noreferrer"
          aria-label="STDO Builder review" aria-describedby="sy-review-info">
          <strong>STDO Builder review <ArrowUpRight/></strong>
          <div id="sy-review-info">Inspect the proposal. <b>Play</b> follows saved visits. <b>Play simulation</b> starts a fresh trial.</div>
        </a>}
      <button onClick={()=>panel.current?.close()}>Back to Play</button>
    </dialog>
  </>
}
const camera=location.hash.endsWith('top-down')?'top-down':'isometric'
const scenario=location.hash.startsWith('#stacks')||(!location.hash&&root.dataset.initial==='stacks')?'stacks':
  location.hash.startsWith('#handover')?'handover':location.hash.startsWith('#oil')?'shipment':'queue'
const menu=companions==='projects'||companions==='projects-review'?Projects:undefined
createRoot(root).render(<Lab camera={camera} initial={scenario} menu={menu}/>)

import {useLayoutEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ChevronRight,Columns2,Layers,LayoutGrid} from 'lucide-react'
import {ThemeToggle} from '../../code/theme.tsx'
import {Projects,Trade,Library,Crumb} from './projects.jsx'
import {View} from './view.jsx'
import {projects} from './session.mjs'

function App() {
  const [project,choose]=useState(null)
  const [session,open]=useState(null)
  const [split,setSplit]=useState(false)
  const title=project==='trade'?'G7 trade':projects.name
  function leave(target) {
    session?.close()
    open(null)
    setSplit(false)
    choose(target)
  }
  useLayoutEffect(()=>{document.querySelector('main h1')?.focus()},[project,session])
  return <>
    <header><div className="bar">
      <div className="brand"><Layers/>Multiverse</div>
      <nav aria-label="Navigation">
        <button className="crumb" onClick={()=>leave(null)} aria-current={!project?'page':undefined}>
          <LayoutGrid/>Projects</button>
        {project&&<><ChevronRight/><Crumb label={title} go={()=>leave(project)}/></>}
      </nav>
      <ThemeToggle/>
    </div></header>
    <main>{!project?<Projects choose={choose}/>:!session?
      (project==='trade'?<Trade open={open}/>:<Library open={open}/>):
      <div className="workspace">
        <div className="workspace-heading">
          <h1 tabIndex="-1">{title}</h1>
          {!split?<button className="control" onClick={()=>setSplit(session.split())}>
            <Columns2/>Split view</button>:<div className="compare">
              <span>Independent views</span>
              <button className="control" onClick={()=>{if(session.unsplit(split))setSplit(false)}}>Close View B</button>
            </div>}
        </div>
        <div className={split?'panes split':'panes'}>
          <View session={session} id="a"/>
          {split&&<View key={split} session={session} id={split}/>}
        </div>
      </div>}
    </main>
  </>
}

createRoot(document.getElementById('app')).render(<App/>)

import {useEffect,useReducer,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {BookOpen, ChevronDown, HardDrive, LayoutDashboard, LockKeyhole, X} from 'lucide-react'
import {ThemeToggle} from '../../code/theme'
import {Briefing} from './briefing.jsx'
import {Arrangement, Dialog, Notes, Transport} from './controls.jsx'
import {Visit} from './visit.jsx'
import {buildIdentity,requestFocus,study,task} from './presentation.mjs'

const layoutKey='one-world-play-layout'
function readSaved(){
  try{return JSON.parse(localStorage.getItem(layoutKey))}catch{return null}
}
function Header({open}){
  return <header>
    <div className="bar">
      <a href="#main" className="brand">
        <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
          <path fill="#694be6" d="M17 15 33 24 17 33 1 24Z"/>
          <path fill="#9984ff" d="M17 8 33 17 17 26 1 17Z"/>
          <path fill="#6347da" d="M17 1 33 10 17 19 1 10Z"/>
          <path fill="#d8cdfc" d="m17 6 7 4-7 4-7-4Z"/>
        </svg>Multiverse <span>Play</span>
      </a>
      <div className="bar-tools">
        <span className="local"><HardDrive/>Local simulation</span>
        {study.prediction&&<>
          <button aria-label="Task & notes" title="Task & notes" className="quiet" onClick={()=>open('Task & notes')}>
            <BookOpen/><span>Task &amp; notes</span></button>
          <button aria-label="Arrangement" title="Arrangement" className="quiet" onClick={()=>open('Arrangement')}>
            <LayoutDashboard/><span>Arrangement</span><ChevronDown className="down"/></button>
        </>}
        <ThemeToggle/>
      </div>
    </div>
  </header>
}
function action(id,fn,event,back=false){
  const target=event?.currentTarget
  const transient=study.pane(id).detached&&target?.closest('.scene')
  if(target?.id&&!back)study.act({type:'focus',pane:id,focus:target.id})
  fn()
  if(!back&&target?.id===id+'-producer')requestFocus(id,id+'-route')
  else if(back||transient)requestFocus(id)
}

function App(){
  const [,refresh]=useReducer(n=>n+1,0)
  const [dialog,setDialog]=useState(null),[message,setMessage]=useState('')
  const [saved,setSaved]=useState(readSaved),[playing,setPlaying]=useState(false)
  const [trialNote,setTrialNote]=useState('')

  function run(...args){
    try{action(...args);setMessage('')}catch(error){setMessage(error.message)}
    refresh()
  }
  useEffect(()=>{
    if(!playing)return
    const timer=setInterval(()=>{
      const p=study.pane(),time=p.place.question.position
      if(time===null||time>=1360||!study.access){setPlaying(false);return}
      run(p.id,()=>study.seek(p.id,Number(time)+1))
    },800)
    return ()=>clearInterval(timer)
  },[playing])
  useEffect(()=>{
    if(!message)return
    const timer=setTimeout(()=>setMessage(''),6500)
    return ()=>clearTimeout(timer)
  },[message])

  function save(){
    const value=study.save()
    setSaved(value)
    setDialog(null)
    try{
      localStorage.setItem(layoutKey,JSON.stringify(value))
      setMessage('Arrangement saved in this browser. No evidence or permissions saved.')
    }catch{setMessage('Arrangement kept for this page. Download it to reopen later.')}
  }
  function restore(value){
    setDialog(null)
    try{
      study.restore(value)
      setSaved(value)
      setPlaying(false)
      setMessage('')
      requestAnimationFrame(()=>document.getElementById('reopen')?.focus())
    }catch(error){setMessage('Could not open this arrangement. '+error.message)}
  }
  async function importFile(e){
    const file=e.target.files[0]
    e.target.value=''
    if(!file)return
    try{
      const data=JSON.parse(await file.text())
      restore(data.layout??data)
    }catch(error){
      setDialog(null)
      setMessage('Could not open this arrangement. '+error.message)
    }
  }
  function download(){
    const record={build:buildIdentity,case:'G7.trade@2 / run-51/hard@1',task,
      layout:study.save(),prediction:study.prediction,trialNote,exported:new Date().toISOString()}
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}))
    a.download='one-world-play-layout.json'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const split=study.layout.panes.length===2
  return <>
    <Header open={setDialog}/>
    {!study.prediction?<Briefing refresh={refresh}/>:<main className="workspace" id="main">
      <div className="title-line">
        <h1 id="case-title" tabIndex="-1">The 17:00 close</h1><span>Trade G7</span><small>6 March 2026</small>
      </div>
      <Transport playing={playing} setPlaying={setPlaying} action={run}/>
      {!study.access&&<section className="reopen">
        <LockKeyhole/><p>Arrangement paused. Evidence and permissions were not restored.</p>
        <button id="reopen" className="primary" onClick={()=>{
          try{study.reopen();refresh();setMessage('Fresh local evidence opened. History remains paused.')}
          catch(error){setMessage(error.message)}
        }}>Reopen local evidence</button>
      </section>}
      <div className={'panes'+(split?' dual':'')}>
        {study.layout.panes.map((pane,i)=><Visit key={pane.id} pane={pane} letter={i?'B':'A'} action={run} refresh={refresh}/>)}
      </div>
      <footer><span><LockKeyhole/>Private simulation · No live effects</span><span>{buildIdentity}</span></footer>
      <div role="status" className="notice">{message&&<div>{message}<button className="icon quiet" aria-label="Dismiss" onClick={()=>setMessage('')}><X/></button></div>}</div>
      {dialog&&<Dialog title={dialog} onClose={()=>setDialog(null)}>
        {dialog==='Arrangement'?<Arrangement {...{saved,save,download,importFile}} restore={()=>restore(saved)}/>:
          <Notes note={trialNote} onNote={setTrialNote} download={download}/>}
      </Dialog>}
    </main>}
  </>
}

createRoot(document.getElementById('app')).render(<App/>)

import { useLayoutEffect, useSyncExternalStore } from 'react'
import { Moon, Sun } from 'lucide-react'

// Display preference only. No model, draft, run or target owns it.
const key='stdo.preview.theme'
type Mode='light'|'dark'
type Theme={system:Mode;choice?:Mode;temporary?:boolean}
type Command={kind:'paint'|'remember';mode:Mode}
type Message={type:'system';mode:Mode}|{type:'preference';choice?:Mode}
  |{type:'toggle'}|{type:'remembered';verified:boolean}
const modeOf=(s:Theme)=>s.choice??s.system
const parse=(value:string|null):Mode|undefined=>value==='light'||value==='dark'?value:undefined

function update(s:Theme,m:Message):[Theme,Command[]]{
  switch(m.type){
    case 'system':
      return [{...s,system:m.mode},[{kind:'paint',mode:s.choice??m.mode}]]
    case 'preference':
      return [{system:s.system,choice:m.choice},[{kind:'paint',mode:m.choice??s.system}]]
    case 'toggle':{
      const mode=modeOf(s)==='dark'?'light':'dark'
      return [{system:s.system,choice:mode},[{kind:'paint',mode},{kind:'remember',mode}]]
    }
    case 'remembered':
      return [{...s,temporary:!m.verified},[]]
  }
}

// One runtime per tab. Keep a session-only choice when the stack replaces the header.
let theme:Theme={system:'light'}
const snapshot=()=>theme
const listeners=new Set<()=>void>()
function subscribe(fn:()=>void){
  listeners.add(fn)
  return ()=>{listeners.delete(fn)}
}
function send(m:Message){
  const [next,commands]=update(theme,m)
  theme=next
  for(const cmd of commands)interpret(cmd)
  for(const fn of listeners)fn()
}
function interpret(cmd:Command){
  if(cmd.kind==='paint'){
    document.documentElement.dataset.theme=cmd.mode
    return
  }
  let verified=false
  try{
    localStorage.setItem(key,cmd.mode)
    verified=localStorage.getItem(key)===cmd.mode
  }catch{/* A denied write leaves the selected palette available in this tab. */}
  send({type:'remembered',verified})
}
function observe(){
  const media=window.matchMedia('(prefers-color-scheme: dark)')
  const system=()=>send({type:'system',mode:media.matches?'dark':'light'})
  const changed=(e:StorageEvent)=>{
    if(e.key===key||e.key===null)send({type:'preference',choice:parse(e.newValue)})
  }
  system()
  if(!theme.temporary){
    try{send({type:'preference',choice:parse(localStorage.getItem(key))})}
    catch{/* Continue with the current session or system setting. */}
  }
  media.addEventListener('change',system)
  window.addEventListener('storage',changed)
  return ()=>{
    media.removeEventListener('change',system)
    window.removeEventListener('storage',changed)
  }
}

export function ThemeToggle(){
  const s=useSyncExternalStore(subscribe,snapshot)
  useLayoutEffect(observe,[])
  const dark=modeOf(s)==='dark'
  const title=(dark?'Switch to light mode':'Switch to dark mode')+(s.temporary?' · This tab only':'')
  return <button id="theme-toggle" type="button" aria-label="Dark mode" aria-pressed={dark}
    title={title} onClick={()=>send({type:'toggle'})}>
    <Sun aria-hidden="true"/><Moon aria-hidden="true"/>
  </button>
}

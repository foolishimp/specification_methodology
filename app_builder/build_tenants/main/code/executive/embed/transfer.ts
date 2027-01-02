import {correct,selectReview} from '../history.ts'
import {addApplication,addModels,focusApplication,replaceApplication,verifyWorkspace} from '../project.ts'
import {openBook,type Send,type State} from './workspace.ts'

import {cursorRequest} from '../ui/handback.ts'

// Ask only on export or departure, through a one-use reply port to the selected
// sandbox. Never ask for unshared text or reach into the frame's document.
function readStep(target:Window,id:string):Promise<string|null>{
  return new Promise((resolve,reject)=>{
    let reply:MessagePort
    function finish(){
      clearTimeout(timer)
      window.removeEventListener('message',ready)
      reply.close()
    }
    function ask(){
      const {port1,port2}=new MessageChannel()
      reply?.close()
      reply=port1
      reply.onmessage=({data})=>{
        finish()
        if(data?.id===id&&(data.step===null||typeof data.step==='string'))resolve(data.step)
        else reject(Error('Selection changed'))
      }
      target.postMessage({type:cursorRequest,id},'*',[port2])
    }
    // During navigation the first request can precede the new frame's listener.
    // Read its cursor when ready. A late reply cannot issue a second download.
    function ready(e:MessageEvent){
      if(e.source===target&&e.data?.type===cursorRequest+'/ready')ask()
    }
    const timer=setTimeout(()=>{finish();reject(Error('Review unavailable'))},4000)
    window.addEventListener('message',ready)
    ask()
  })
}

function download(value:unknown,name:string){
  const blob=new Blob([JSON.stringify(value,null,2)+'\n'],{type:'application/json'})
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob)
  a.download=name
  try{a.click()}finally{setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
}

export async function run(command:NonNullable<State['command']>,frame:Window|null,send:Send){
  const done=(result:Extract<Parameters<Send>[0],{type:'receipt'}>['result'])=>send({type:'receipt',command,result})
  try{
    if(command.kind==='read'){
      const text=new TextDecoder('utf-8',{fatal:true}).decode(await command.file.arrayBuffer())
      const value=JSON.parse(text)
      if(command.add==='models')done({type:'added',tab:'models',project:await addModels(command.project!,value)})
      else if(command.add==='application'){
        const {history}=await openBook(value)
        if(!history)throw Error('Missing history')
        done({type:'added',tab:'applications',project:await addApplication(command.project!,history)})
      }else if(value?.format==='multiverse.project/2')done({type:'opened',project:await verifyWorkspace(value)})
      else done({type:'loaded',book:await openBook(value)})
      return
    }
    if(command.kind==='add'){
      done({type:'added',tab:'applications',project:await addApplication(command.project,command.history)})
      return
    }
    if(command.kind==='correct'){
      const history=await correct(command.history,command.history.pending!)
      done({type:'revised',history,project:command.project&&await replaceApplication(command.project,history)})
      return
    }
    const h=command.history
    const history=h&&selectReview(h,h.current,await readStep(frame!,h.current))
    if(command.kind==='export'){
      const project=history?focusApplication(command.project,history):command.project
      download(project,'project.json')
      done({type:'exported',project})
    }else if(command.kind==='leave')done({type:'left',history:history!})
    else{
      download(history,'history.json')
      done({type:'downloaded',history:history!})
    }
  }catch{
    const reason=command.kind==='add'||command.kind==='read'&&command.add==='application'?
      'Could not add this application. Choose a complete history or review with a distinct application ID and compatible sources.':
      command.kind==='read'&&command.add==='models'?'Could not add models. Check the model JSON for duplicate or conflicting revisions.':
      command.kind==='read'?'Could not verify this file. Choose a complete project.json, history.json or review.json. Your work is unchanged.':
      command.kind==='correct'?'Could not create this revision. Check the proposed wording and choose a fresh revision name.':
      'Could not capture this selection. Check the connected view and try again.'
    done({type:'failed',reason})
  }
}

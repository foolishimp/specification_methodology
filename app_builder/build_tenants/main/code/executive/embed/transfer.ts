import {correct,selectReview} from '../history.ts'
import {openBook,type Send,type State} from './workspace.ts'

import {cursorRequest} from '../ui/handback.ts'

// Ask only on explicit export, through a one-use reply port to the selected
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

export async function run(command:NonNullable<State['command']>,frame:Window|null,send:Send){
  const done=(result:Extract<Parameters<Send>[0],{type:'receipt'}>['result'])=>send({type:'receipt',command,result})
  try{
    if(command.kind==='read'){
      const text=new TextDecoder('utf-8',{fatal:true}).decode(await command.file.arrayBuffer())
      done({type:'loaded',book:await openBook(JSON.parse(text))})
      return
    }
    const {history:h}=command
    if(command.kind==='correct'){
      done({type:'revised',history:await correct(h,h.pending!)})
      return
    }
    const step=await readStep(frame!,h.current)
    const history=selectReview(h,h.current,step)
    const blob=new Blob([JSON.stringify(history,null,2)+'\n'],{type:'application/json'})
    const a=document.createElement('a')
    a.href=URL.createObjectURL(blob)
    a.download='history.json'
    try{a.click()}finally{setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
    done({type:'downloaded',history})
  }catch{
    const reason=command.kind==='read'?'Could not verify this file. Choose a complete history.json or review.json. Your work is unchanged.':
      command.kind==='correct'?'Could not create this revision. Check the proposed wording and choose a fresh revision name.':
      'Could not capture this review. Check the connected view and download again.'
    done({type:'failed',reason})
  }
}

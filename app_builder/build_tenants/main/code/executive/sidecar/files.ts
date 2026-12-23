import {verifyWorkspace} from '../project.ts'
import type {Job,Result,Source} from './launcher.ts'

type Picker=(options:{id:string,startIn?:FileSystemFileHandle,
  types:{description:string,accept:Record<string,string[]>}[]})=>Promise<FileSystemFileHandle[]>
const picker=(window as Window & {showOpenFilePicker?:Picker}).showOpenFilePicker
export const supportsFolders=window.parent===window&&typeof picker==='function'

async function bytes(s:Source){
  if(s.kind==='example'){
    const text=document.getElementById('mv-challenge')!.textContent!
    return Uint8Array.from(atob(text),c=>c.charCodeAt(0)).buffer
  }
  const file=s.kind==='file'?s.file:await s.handle.getFile()
  return file.arrayBuffer()
}

export async function fileAction(job:Exclude<Job,{kind:'pair'|'bind'}>):Promise<Result>{
  if(job.kind==='pick'){
    try{
      const [handle]=await picker!.call(window,{id:'multiverse-project',startIn:job.startIn,
        types:[{description:'Multiverse project',accept:{'application/json':['.json']}}]})
      return {type:'picked',source:handle?{kind:'handle',handle}:undefined}
    }catch(e){
      if(e instanceof DOMException&&e.name==='AbortError')return {type:'picked'}
      return {type:'failure',reason:'Folder recall is unavailable. Choose Open project again for the standard picker.'}
    }
  }
  let data:ArrayBuffer
  try{data=await bytes(job.source)}
  catch{return {type:'failure',reason:'Cannot read this file. Use Open project to locate it again.'}}
  try{
    const workspace=await verifyWorkspace(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data)))
    if(!workspace.active)return {type:'failure',reason:'This project has no application to inspect. Choose one with a review or try the example.'}
    const hash=await crypto.subtle.digest('SHA-256',data)
    const sha=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')
    return {type:'verified',project:{source:job.source,workspace,sha}}
  }catch{return {type:'failure',reason:'Cannot verify this project JSON. Choose a saved Multiverse project with its review history.'}}
}

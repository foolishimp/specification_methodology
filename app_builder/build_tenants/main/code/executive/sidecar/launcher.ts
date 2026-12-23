// Project access is local. Only an explicit connection may send a verified digest.
import type {Workspace} from '../project.ts'

export type Source={kind:'file',file:File}|{kind:'handle',handle:FileSystemFileHandle}|{kind:'example'}
export type Verified={source:Source,workspace:Workspace,sha:string}
type Recent=Pick<Verified,'source'|'sha'>
export type Job={kind:'bind',key:string,sha:string}|{kind:'pick',startIn?:FileSystemFileHandle}
  |{kind:'read',source:Source,expected?:string}
  |{kind:'pair',key:string,project:Verified}
export type Desk={current?:Verified,recent?:Recent,key?:string,job?:Job,candidate?:Verified,forgetting?:boolean,forgotten?:boolean,
  managing?:boolean,error?:string,basic?:boolean}
export type Result={type:'picked',source?:Source}|{type:'verified',project:Verified}
  |{type:'paired',token:string}|{type:'failure',reason:string,mismatch?:boolean}
export type Intent={type:'browse'|'reopen'|'requestForget'|'forget'|'manage'|'cancel'|'accept'|'close'|'connect'}
  |{type:'open',source:Source}|{type:'invite',key:string}|{type:'bind',sha:string}|{type:'reset',reason?:string}
type Change={state:Desk,session?:{token?:string}}

export function filename(s:Source){
  return s.kind==='handle'?s.handle.name:s.kind==='file'?s.file.name:'Multiverse and oil'
}

function enter(s:Desk,current:Verified,token?:string):Change{
  const {source,sha}=current
  return {state:{current,recent:source.kind==='example'?s.recent:{source,sha},basic:s.basic},
    session:token?{token}:{}}
}

export function launch(s:Desk,m:Intent|(Result & {job:Job})):Change{
  const same={state:s}
  if(m.type==='reset')return {state:{basic:s.basic,recent:s.recent,error:m.reason,
    key:m.reason||s.job?.kind==='bind'||s.job?.kind==='pair'?undefined:s.key},session:{}}
  if('job' in m ? m.job!==s.job : !!s.job)return same
  const {job,candidate,error,managing,forgetting,forgotten,...base}=s
  const clean={...base,managing}
  const run=(next:Job)=>({state:{...clean,job:next}})
  switch(m.type){
    case 'bind':return s.key&&!s.current?run({kind:'bind',sha:m.sha,key:s.key}):same
    case 'invite':return {state:{...s,key:m.key,error:undefined}}
    case 'manage':return s.current?{state:{...base,managing:true}}:same
    case 'cancel':return {state:forgetting?{...s,forgetting:false}:base}
    case 'close':return managing?{state:{recent:s.recent,basic:s.basic},session:{}}:same
    case 'requestForget':return !s.current&&s.recent?{state:{...s,forgetting:true}}:same
    case 'forget':return !s.current&&s.recent&&forgetting?
      {state:{...base,recent:undefined,forgotten:true}}:same
    case 'browse':{
      if(s.current&&!managing)return same
      const last=s.recent?.source
      return run({kind:'pick',startIn:last?.kind==='handle'?last.handle:undefined})
    }
    case 'picked':
      if(job?.kind!=='pick')return same
      return m.source?run({kind:'read',source:m.source}):{state:{...clean,candidate,error}}
    case 'open':return s.current&&!managing?same:run({kind:'read',source:m.source})
    case 'reopen':return !s.current&&s.recent?run({kind:'read',source:s.recent.source,expected:s.recent.sha}):same
    case 'connect':return s.current&&s.key&&!managing?
      run({kind:'read',source:s.current.source,expected:s.current.sha}):same
    case 'verified':{
      if(job?.kind!=='read')return same
      if(job.expected&&job.expected!==m.project.sha)
        return {state:{...clean,error:'The file changed. Use Open project to inspect the new version.'}}
      if(managing){
        if(s.current?.sha===m.project.sha)return {state:{...clean,
          error:'This project version is already open. Cancel to return or choose another file.'}}
        return {state:{...clean,candidate:m.project}}
      }
      // Reconnecting the same bytes leaves the mounted review alone.
      if(s.key)return run({kind:'pair',key:s.key,project:s.current??m.project})
      return enter(clean,m.project)
    }
    case 'paired':
      if(job?.kind==='bind')return {state:{basic:s.basic,recent:s.recent},session:{token:m.token}}
      return job?.kind==='pair'?enter(s,job.project,m.token):same
    case 'failure':
      if(job?.kind==='bind')return {state:{...clean,key:m.mismatch?s.key:undefined,error:m.reason}}
      if(job?.kind==='pick')return {state:{...clean,basic:true,error:m.reason}}
      if(job?.kind==='pair')return {state:{...clean,key:m.mismatch?s.key:undefined,
        candidate:s.current?undefined:job.project,error:m.reason}}
      return {state:{...clean,error:m.reason}}
    case 'accept':return candidate?enter(clean,candidate):same
  }
}

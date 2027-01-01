import {directory,recordingsFor} from '../../code/observation/editor.mjs'
import {empty,instantiate,wire,unwire,run,owner,revise,remove,rename,modelFrom,duplicate,custom} from './candidate/machine.ts'

export const uid=()=> 'i'+crypto.randomUUID().replaceAll('-','')
export const blank=()=>({name:'Untitled world',apps:[empty(uid(),'Application 1')],runs:[],
  library:[]})
const end=(project,app)=>{
  const run=recordingsFor(project,app)?.latest.get(app.revision)??-1
  return run<0?null:{run,index:project.runs[run].trace.steps.length-1}
}
export function fresh(project) {
  return {project,active:project.apps[0].id,view:'world',plan:false,playing:false,
    cursors:Object.fromEntries(project.apps.map(a=>[a.id,end(project,a)])),
    selected:Object.fromEntries(project.apps.map(a=>[a.id,a.units.at(-1)?.id])),
    issued:{},past:[],future:[]}
}
export function read(s) {
  const live=directory(s.project.apps).app(s.active)
  const cursor=s.cursors[s.active]
  const record=s.project.runs[cursor?.run]
  const historic=!!record&&record.app.revision!==live.revision
  const app=historic?record.app:live
  const unit=app.units.find(u=>u.id===s.selected[s.active])
  return {app,live,record,cursor,historic,unit,event:record?.trace.steps[cursor.index]}
}

// An undo restores the selection and content. Already issued revision
// numbers stay reserved even after the redo stack is discarded.
const snapshot=({project,active,selected,cursors})=>({project,active,selected,cursors})
function commit(s,patch) {
  return {...s,...patch,past:[...s.past.slice(-49),snapshot(s)],future:[],playing:false}
}
function activate(s,active,id) {
  return {...s,active,selected:{...s.selected,[active]:id??s.selected[active]},playing:false}
}
function seek(s,run,index) {
  const record=s.project.runs[run]
  if (!record||record.app.id!==s.active) throw Error('Run belongs to another application')
  const current=record.trace.steps[index]
  if (!current) throw Error('Choose a recorded step')
  return {...s,cursors:{...s.cursors,[s.active]:{run,index}},
    selected:{...s.selected,[s.active]:owner(record,current.id)?.id}}
}
export function step(s,m) {
  const {app,live,cursor,record,historic}=read(s)
  const project=s.project,a=s.active
  const replace=next=>({...project,apps:project.apps.map(x=>x.id===a?next:x)})
  function edit(next,id) {
    const previous=Object.hasOwn(s.issued,a)?s.issued[a]:0
    const revision=Math.max(app.revision,previous)+1
    if(!Number.isSafeInteger(revision))throw Error('No further revision number available')
    return commit(s,{project:replace({...next,revision}),issued:{...s.issued,[a]:revision},cursors:{...s.cursors,[a]:null},
      selected:{...s.selected,[a]:id??s.selected[a]}})
  }
  switch (m.type) {
    case 'view': return {...s,view:m.view,playing:false}
    case 'plan': return {...s,plan:!s.plan}
    case 'expand': return {...s,expanded:!s.expanded}
    case 'activate': return activate(s,m.id,m.unit)
    case 'seek': return {...seek(s,cursor.run,m.index),playing:false}
    case 'play': {
      if (!record) return s
      if (s.playing) return {...s,playing:false}
      const next=cursor.index===record.trace.steps.length-1?seek(s,cursor.run,0):s
      return {...next,playing:true}
    }
    case 'tick': {
      if (!s.playing||!record) return s
      const next=cursor.index+1
      if (next>=record.trace.steps.length) return {...s,playing:false}
      return {...seek(s,cursor.run,next),playing:next<record.trace.steps.length-1}
    }
    case 'history': {
      if (m.index<0) return {...s,playing:false,cursors:{...s.cursors,[a]:end(project,live)},
        selected:{...s.selected,[a]:live.units.at(-1)?.id}}
      return {...seek(s,m.index,project.runs[m.index].trace.steps.length-1),playing:false}
    }
    case 'undo': case 'redo': {
      const [from,to]=m.type==='undo'?['past','future']:['future','past']
      if (!s[from].length) return s
      return {...s,...s[from].at(-1),playing:false,[from]:s[from].slice(0,-1),[to]:[...s[to],snapshot(s)]}
    }
    case 'name':return commit(s,{project:{...project,name:m.name}})
    case 'new': case 'duplicate': {
      const edge=project.apps.reduce((n,a)=>a.units.reduce((m,u)=>Math.max(m,u.x),n),0)
      const dx=edge+340-Math.min(0,...app.units.map(u=>u.x))
      const next=m.type==='new'?empty(m.id,m.name):duplicate(app,m.id,m.name,dx,0)
      return commit(s,{active:next.id,project:{...project,apps:[...project.apps,next]},
        selected:{...s.selected,[next.id]:next.units.at(-1)?.id}})
    }
  }
  if (historic) throw Error('Return to the current revision to edit or run')
  switch (m.type) {
    case 'place':return {...edit(instantiate(app,m.model,m.id,m.x,m.y),m.id),view:'world'}
    case 'move':return commit(s,{project:replace({...app,units:app.units.map(u=>u.id===m.id?{...u,x:m.x,y:m.y}:u)})})
    case 'input':return edit(revise(app,m.id,m.node,m.key,m.value))
    case 'rename':return edit(rename(app,m.name,m.id))
    case 'remove': {
      const next=remove(app,m.id)
      return edit(next,next.units.at(-1)?.id??null)
    }
    case 'wire':return edit(wire(app,m.wire))
    case 'unwire':return edit(unwire(app,m.id,m.node,m.port))
    case 'addModels': {
      const library=[...project.library]
      for(const model of m.models){
        if(library.some(existing=>existing.id===model.id))throw Error('Model already present')
        library.push(model)
      }
      return commit(s,{project:{...project,library}})
    }
    case 'custom':case 'saveModel': {
      const model=m.type==='custom'?custom(m.id,m.name,m.purpose,m.operation,m.unit):modelFrom(app,m.id,m.name)
      return commit(s,{project:{...project,library:[...project.library,model]}})
    }
    case 'run': {
      const result=run(app)
      // Undo edits inside a draft. A completed run establishes a new history boundary.
      const next={...s,project:{...project,runs:[...project.runs,result]},past:[],future:[],playing:false}
      return seek(next,project.runs.length,result.trace.steps.length-1)
    }
    default: throw Error('Unsupported canvas action')
  }
}

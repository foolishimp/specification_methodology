// The host schedules browser effects. Project navigation never issues a write.
import {findItem, findModel, key, pin, type Model, type Pin} from './model.ts'
import {createProject, problem, update, type Msg, type Project} from './state.ts'
import {NamedView,Portable,modelProjectFormat,preview,publication,sameEdition,unavailableView,visit,type Sharing} from './views.ts'
import type {Receipt, Shelf} from './storage.ts'
import {forProject, importConflict, startCopy} from './starters/catalogue.ts'

export type Dialog='files'|'models'|'trail'|'leave'
type Save={kind:'save',id:number,project:Project,previous:Project|null,sharing?:Sharing}
type Import={kind:'import',id:number,text:string}
export type Command=Save|Import|{kind:'load',restore?:boolean}|{kind:'identity'|'pick'|'modal'|'exit'}
  |{kind:'starter',starter:string}
  |{kind:'focus',place:string,scrollY?:number}
  |{kind:'read',id:number,file:File}
  |{kind:'download',data:Model[]|Project|Portable,name:string}
  |{kind:'capture',pointer:number}
export type Message=
  |{type:'loaded',shelf:Shelf,restore?:boolean}
  |{type:'start',starter:string}|{type:'started',starter:string,id:string,shelf:Shelf}
  |{type:'name',name:string}|{type:'created',id:string}|{type:'resume',project:Project}
  |{type:'dialog',dialog:Dialog}|{type:'close'|'exit'|'create'|'shelf'|'discard'|'refresh'|'save'|'clear'|'pick'}
  |{type:'file',file:File}|{type:'read',id:number,text:string}|{type:'error',id?:number,error:string}
  |{type:'receipt',command:Save|Import,receipt:Receipt}
  |{type:'publish',view:NamedView,previous?:NamedView}|{type:'retire',view:NamedView}
  |{type:'visitView',view:NamedView,incoming?:boolean}|{type:'privateCopy'}
  |{type:'export',models:boolean}|{type:'downloaded',name:string}
  |{type:'choose',pin:Pin}|{type:'chooseAll'}|{type:'add',pins:Pin[]}
  |{type:'navigate',msg:Msg,origin?:string}|{type:'focus',place:string}|{type:'focused',place:string}
  |{type:'track',pointer:number,x:number,y:number}|{type:'release',pointer:number}
  |{type:'drag',pointer:number,x:number,y:number}
  |{type:'size',width:number,height:number}

type Notice={text:string,error?:boolean}
export type Host={
  views:NamedView[],confirmedViews:NamedView[],incoming?:NamedView[]
  shelf:Shelf,project:Project|null,confirmed:Project|null,name:string,chosen:Pin[],place:string,
  dialog:Dialog|null,notice:Notice|null,commands:Command[],pending:Save|Import|null,
  uncertain:Save|Import|null,sequence:number,reading:boolean,drag?:{pointer:number,x:number,y:number},
  size:{width:number,height:number}
}
export type Dispatch=(m:Message)=>void
export type Active=Host & {project:Project}
export type Panel={s:Active,send:Dispatch}
const load:Command={kind:'load'}
export const initial:Host={
  views:[],confirmedViews:[],shelf:{projects:[],catalog:[],issues:[]},project:null,confirmed:null,name:'',chosen:[],place:'location',
  dialog:null,notice:null,commands:[load],pending:null,uncertain:null,sequence:0,reading:false,
  size:{width:880,height:670}
}
export function dirty(s:Host){
  return !!s.project && (s.project!==s.confirmed||!same(s.views,s.confirmedViews))
}
export function importing(s:Host){
  return s.reading||s.pending?.kind==='import'
}
export function available(s:Host){
  return s.shelf.catalog.filter(model=>!s.project?.members.some(member=>key(member)===key(pin(model))))
}
export function projectForSave(s:Active):Project{
  return {...s.project,view:{...s.project.view,focus:s.place}}
}
function focus(place='location',scrollY?:number):Command{return scrollY===undefined?{kind:'focus',place}:{kind:'focus',place,scrollY}}
function error(s:Host,text:string):Host{return {...s,notice:{text,error:true},commands:[]}}
function viewsOf(shelf:Shelf,id:string){
  return shelf.shared?.find(file=>file.id===id)?.views??[]
}
function unavailable(project:Project|null,shelf:Shelf){
  const target=project?.view.selection??project?.view.active
  return project&&target?problem(project,shelf.catalog,target):null
}
function resume(s:Host,project:Project,confirmed:Project|null):Host{
  const {view}=project
  const gap=unavailable(project,s.shelf)
  return {...s,project,confirmed,reading:false,name:'',chosen:[],place:view.focus,notice:gap?{text:gap,error:true}:null,
    commands:[focus(gap?'location':view.focus,view.scrollY)]}
}
function show(s:Host,dialog:Dialog):Host{
  return {...s,dialog,chosen:[],commands:[{kind:'modal'}]}
}
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b)

function navigate(s:Host,msg:Msg,origin?:string):Host{
  if(!s.project)return s
  const before=s.project
  const {catalog}=s.shelf
  const change=msg.type==='open'||msg.type==='select'||msg.type==='follow'||msg.type==='overview'
    ?{...msg,fromFocus:unavailable(before,s.shelf)?s.place:origin??s.place}:msg
  const result=update(before,catalog,change)
  if(result.error)return error(s,result.error)
  const {project}=result
  if(msg.type==='view'){
    return {...s,project,notice:s.notice?.error?s.notice:null}
  }
  if(msg.type==='keep'||msg.type==='unkeep'){
    const title=findItem(catalog,msg.ref)?.title??msg.ref.item
    return {...s,project,notice:{text:title+(msg.type==='keep'?' kept in view.':' removed from view.')},
      commands:[focus(s.place.startsWith('remove-')?'location':s.place)]}
  }
  // Back from a shared visit can restore the exact confirmed private place.
  const restored=(msg.type==='back'||msg.type==='retrace')&&s.confirmed&&same(project,s.confirmed)
  return resume(s,restored?s.confirmed!:project,s.confirmed)
}

export function transition(state:Host,m:Message):Host{
  const s={...state,commands:[] as Command[]}
  const {project,shelf}=s
  switch(m.type){
    case 'loaded': {
      const next={...s,shelf:project?forProject(m.shelf,project):m.shelf}
      // The new inspector must be mounted before the browser tries to focus it.
      const gap=unavailable(project,next.shelf)
      if(!s.dialog&&(m.restore||state===initial||gap!==unavailable(project,shelf)))
        next.commands=[focus(gap?'location':s.place,project?.view.scrollY)]
      if(!s.uncertain)return next
      if(m.shelf.issues.length)return error(next,'The stored records could not all be checked. Resolve the library issues and refresh.')
      const pending=s.uncertain
      if(pending.kind==='import')return {...next,uncertain:null,notice:{text:'Library refreshed. Check the imported records before trying again.'}}
      const current=m.shelf.projects.find(p=>p.id===pending.project.id)??null
      const saved=viewsOf(m.shelf,pending.project.id)
      if(same(current,pending.project)&&same(saved,pending.sharing?.views??[]))return {...next,uncertain:null,confirmed:current,confirmedViews:saved,
        project:same(project,pending.project)?current:project,notice:{text:'Saved project verified.'}}
      return error({...next,uncertain:null},same(current,pending.previous)&&same(saved,pending.sharing?.previous??[])
        ?'The new save was absent. Your changes are still open.':'The saved project differs. Export your open copy before reopening.')
    }
    case 'name':return {...s,name:m.name}
    case 'create':
      if(importing(s))return s
      return s.name.trim()?{...s,commands:[{kind:'identity'}]}:error(s,'Enter a project name.')
    case 'created':return resume(s,createProject(m.id,s.name.trim()),null)
    case 'start':
      if(project||importing(s)||s.uncertain)return s
      return {...s,commands:[{kind:'starter',starter:m.starter}]}
    case 'started':{
      if(project||importing(s)||s.uncertain)return s
      const copy=startCopy(m.starter,m.id,m.shelf)
      if(!copy.project)return error({...s,shelf:m.shelf},copy.error)
      return resume({...s,shelf:forProject(m.shelf,copy.project)},copy.project,null)
    }
    case 'resume':{
      const views=viewsOf(shelf,m.project.id)
      return importing(s)?s:resume({...s,views,confirmedViews:views,incoming:undefined,shelf:forProject(shelf,m.project)},m.project,m.project)
    }
    case 'dialog':return show(s,m.dialog)
    case 'close':return {...s,incoming:undefined,chosen:[],dialog:null,reading:false,notice:s.reading?null:s.notice,
      commands:[focus(s.place,project?.view.scrollY)]}
    case 'exit':return {...s,reading:false,commands:[{kind:'exit'}]}
    case 'shelf':
      if(dirty(s))return show(s,'leave')
      return transition(s,{type:'discard'})
    case 'discard':return {...initial,shelf,sequence:s.sequence,commands:[load,focus()]}
    case 'clear':return {...s,notice:null}
    case 'refresh':return {...s,commands:[load],notice:{text:'Stored records refreshed.'}}
    case 'choose':return {...s,chosen:s.chosen.some(p=>key(p)===key(m.pin))
      ?s.chosen.filter(p=>key(p)!==key(m.pin)):[...s.chosen,m.pin]}
    case 'chooseAll':{
      const options=available(s).map(pin)
      return {...s,chosen:options.length===s.chosen.length?[]:options}
    }
    case 'add':{
      if(!project)return s
      let next=project
      for(const pin of m.pins){
        const result=update(next,shelf.catalog,{type:'add',pin})
        if(result.error)return error(s,result.error)
        next=result.project
      }
      return {...s,project:next,chosen:[],dialog:null,notice:{text:m.pins.length===1?
        (findModel(shelf.catalog,m.pins[0])?.title??'Model')+' added.':m.pins.length+' models added.'},
        commands:[focus()]}
    }
    // A temporary fallback must never replace the unresolved visit's return point.
    case 'focused':return unavailable(project,shelf)?s:{...s,place:m.place}
    case 'focus':return {...s,commands:[focus(m.place)]}
    case 'navigate':return navigate(s,m.msg,m.origin)
    case 'size':return {...s,size:{width:m.width,height:m.height}}
    case 'track':return {...s,drag:{pointer:m.pointer,x:m.x,y:m.y},commands:[{kind:'capture',pointer:m.pointer}]}
    case 'drag':{
      if(!project||s.drag?.pointer!==m.pointer)return s
      const {x,y}=project.view
      return navigate({...s,drag:m},{type:'view',patch:{x:x+m.x-s.drag.x,y:y+m.y-s.drag.y}})
    }
    case 'release':return s.drag?.pointer===m.pointer?{...s,drag:undefined}:s
    case 'pick':return s.uncertain||importing(s)?s:{...s,commands:[{kind:'pick'}]}
    case 'file':return {...s,incoming:undefined,reading:true,sequence:s.sequence+1,notice:{text:'Reading '+m.file.name+'…'},
      commands:[{kind:'read',id:s.sequence+1,file:m.file}]}
    case 'save':
    case 'read':{
      if(m.type==='read'&&(!s.reading||m.id!==s.sequence))return s
      if(s.uncertain||s.pending)return error(s,'Refresh stored records before another write.')
      if(m.type==='save'&&(!project||s.reading))return s
      if(m.type==='read'&&project){
        // An already open project can inspect another reader's file. It
        // cannot acquire their cursor or overwrite either confirmed copy.
        let file
        try{file=JSON.parse(m.text)}catch{/* Storage reports invalid JSON. */}
        if(file?.format===modelProjectFormat){
          if(file.id!==project.id)return error({...s,reading:false},'This is another project. Import it from the Projects shelf.')
          const result=Portable.safeParse(file)
          const next={...s,reading:false}
          if(!result.success||!sameEdition(project,result.data))
            return error(next,'This file does not match the project revisions. Check its sources.')
          const incoming=result.data.views
          return {...next,incoming,notice:{text:incoming.length?'Choose a view from the file. Your own views stay unchanged.':'This file has no shared views.'}}
        }
        const issue=importConflict(project,m.text)
        if(issue)return error({...s,reading:false},issue)
      }
      const command:Save|Import=m.type==='read'?{kind:'import',id:m.id,text:m.text}
        :{kind:'save',id:s.sequence+1,project:projectForSave({...s,project:project!}),previous:s.confirmed,
          ...(s.views.length||s.confirmedViews.length?{sharing:{views:s.views,previous:s.confirmedViews}}:{})}
      return {...s,sequence:command.id,reading:false,pending:command,commands:[command]}
    }
    case 'receipt':{
      if(!same(s.pending,m.command))return s
      const {command,receipt}=m
      const next={...s,pending:null,notice:{text:receipt.message,error:receipt.status!=='completed'}}
      if(receipt.status==='completion_unknown')return {...next,uncertain:command}
      if(receipt.status==='not_effected')return next
      if(command.kind==='import')return {...next,dialog:null,commands:[project?{kind:'load',restore:true}:load]}
      return {...next,confirmed:command.project,confirmedViews:command.sharing?.views??[],project:command.project,commands:[load]}
    }
    case 'error':return m.id!==undefined&&(!s.reading||m.id!==s.sequence)?s:error({...s,reading:false},m.error)
    case 'visitView':
    case 'publish':
    case 'retire':{
      if(!project||s.dialog!=='files'||s.uncertain||s.pending||s.reading)return s
      const view=NamedView.safeParse(m.view)
      if(!view.success)return error(s,'Enter a name and choose a visible item.')
      const v=view.data
      const stale=()=>error(s,'This view changed. Check the current version before continuing.')
      if(m.type==='retire'){
        if(!s.views.some(existing=>same(existing,v)))return stale()
        return {...s,views:s.views.filter(existing=>existing.name!==v.name),
          notice:{text:'Removed from this copy. Earlier files keep the view.'}}
      }
      const issue=unavailableView(project,shelf.catalog,v)
      if(issue)return error(s,issue)
      if(m.type==='visitView'){
        const list=m.incoming?s.incoming:s.views
        if(!list?.some(existing=>same(existing,v)))return stale()
        return resume({...s,dialog:null,incoming:undefined},visit(project,v,s.place),s.confirmed)
      }
      if(!same(preview(project,v.name),v))return stale()
      const existing=s.views.find(item=>item.name===v.name)
      if(existing&&!m.previous)return error(s,'That name is in use. Choose a different name or update the view.')
      if(!same(existing,m.previous))return stale()
      const views=existing?s.views.map(item=>item===existing?v:item):[...s.views,v]
      return {...s,views,notice:{text:(existing?'View updated.':'View added to this copy.')+' Export project to take it with you.'}}
    }
    case 'privateCopy':return project?{...s,commands:[{kind:'download',name:'private-project.json',
      data:projectForSave({...s,project})}]}:s
    case 'export':{
      if(!project)return s
      const models=project.members.flatMap(member=>findModel(shelf.catalog,member)??[])
      if(m.models&&models.length!==project.members.length)return error(s,'Restore missing revisions before exporting all models.')
      return {...s,commands:[{kind:'download',name:m.models?'models.json':'project.json',
        data:m.models?models:publication(project,s.views)}]}
    }
    case 'downloaded':return {...s,notice:{text:'Requested '+m.name+'. Check your downloads.'}}
  }
}

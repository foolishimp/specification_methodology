import { Draft, Library, Plan, empty, baseline, blank, pinFor, isPin, same, unlinkedCheck, type Pin, type Key, type Field, type Run } from './contracts.ts'
import { details, publication } from './catalogue.ts'
import { evaluate } from './trade.ts'
import { review, type ReviewCmd, type ReviewMsg, type ReviewState } from './review.ts'

export const sections=['Overview','Algorithm','Evidence','Ontology','Revisions','Consumers'] as const
export type Section=typeof sections[number]
export type Modal='library'|'edit'|'discard'|'compare'|'help'|'map'|'delete'|'build'|'history'|'runs'
export type Outcome='completed'|'not_effected'|'completion_unknown'
export type Recovery={raw:string;ids:number[]}
type Pending={id:string; before:Library; next:Library; action:'save'|'delete'|'run'|'restore';archive?:string}
export type Cmd=ReviewCmd|{kind:'focus';target:string}|{kind:'save';request:Pending}|{kind:'read'}
export type State={
  handoff?:ReviewState
  library:Library; storage:'reading'|'ok'|'changed'|'uncertain'|'off'|'limited';pending?:Pending;recovery?:Recovery
  page:'models'|'builder';pin:Pin;section:Section;query:string;returnId?:string;preview?:Pin
  modal?:Modal;trigger?:string;draft?:Draft;draftStage:0|1|2;compareId?:number;draftChanged:boolean
  plan:Plan; projection:'Outcome'|'Responsibility';cursor:number;runId?:number;compareRun?:number
  notice:string;error:string;trial:number;draftSearch:boolean
}
export const initial=(sandbox=false):State=>({
  ...(sandbox?{handoff:{id:0}}:{}),
  page:'models',pin:{key:'fixing',rev:'A'},query:'',section:'Overview',plan:baseline,projection:'Outcome',
  library:empty(),storage:'reading',draftStage:0,draftChanged:false,cursor:0,notice:'',error:'',trial:340,draftSearch:false
})
export type Msg=ReviewMsg
  | {type:'start'}|{type:'loaded';data?:Library;recovery?:Recovery}|{type:'restoreLibrary'}|{type:'changed'}
  | {type:'result';id:string;outcome:Outcome;reason?:string;conflict?:boolean}
  | {type:'view';pin:Pin;section?:Section;from?:string}
  | {type:'tab';section:Section;focus?:boolean}|{type:'builder'}|{type:'manager'}
  | {type:'search';value:string}|{type:'filter';drafts:boolean}
  | {type:'open';modal:Modal;trigger:string;id?:number}|{type:'close'}|{type:'focusSearch'}
  | {type:'derive';trigger:string;fresh?:boolean;id?:number}
  | {type:'field';name:Field|'note';value:string}|{type:'stage';index:0|1|2}|{type:'trial';value:number}
  | {type:'save'}|{type:'delete'}|{type:'discard'}|{type:'compareWith';id?:number}
  | {type:'plan';patch:Partial<Plan>}|{type:'migrate';pin:Pin}
  | {type:'projection';value:State['projection']}|{type:'step'}|{type:'run'}|{type:'recover'}
  | {type:'reset'}|{type:'restore';id:number}|{type:'compareRun';id?:number}
export type Send=(m:Msg)=>void
export type Props={s:State;send:Send}
export type Transition=[State,Cmd[]]
const focus=(target:string):Cmd=>({kind:'focus',target})
export const runById=(s:State,id?:number)=>s.library.runs.find(r=>r.id===id)
export const draftById=(s:State,id?:number)=>s.library.drafts.find(d=>d.id===id)
export const current=(s:State,key:Key)=>pinFor(s.plan,key)
export function previewPin(s:State):Pin|undefined {
  const pin=s.preview??s.pin
  return s.page==='models' && current(s,pin.key).rev!==pin.rev ? pin : undefined
}
// Compare and migrate against the same working inputs, independently of navigation.
export function experimentPlan(plan:Plan,pin:Pin):Plan {
  const copy=pin.key==='fixing'||pin.key==='calendar'?{...plan,[pin.key]:pin.rev}:plan
  return {...copy,response:'pending'}
}
export function inspectedPlan(s:State):Plan {
  const pin=previewPin(s)
  return pin?experimentPlan(s.plan,pin):s.plan
}
const withPlan=(s:State,plan:Plan):State=>({...s,plan,cursor:0,runId:undefined,compareRun:s.runId??s.compareRun,notice:'Working copy changed. Previous runs are unchanged.'})
export function update(state:State,m:Msg):Transition {
  const s={...state,error:'',notice:''}
  const done=(changes:Partial<State>,target?:string):Transition=>[{...s,...changes},target?[focus(target)]:[]]
  const fail=(error:string):Transition=>[{...state,error,notice:''},[]]
  const close=(changes:Partial<State>={}):Transition=>done({modal:undefined,trigger:undefined,draft:undefined,draftChanged:false,...changes},s.trigger||'heading')
  const modal=(kind:Modal,trigger:string,changes:Partial<State>={}):Transition=>
    done({modal:kind,trigger,...changes},kind==='library'?'search-mobile':'dialog-title')
  const record=(next:Library,action:Pending['action']):Transition=>{
    if((action==='restore'?s.storage!=='limited'||!s.recovery:s.storage!=='ok')||s.pending)return fail('Saved records are unavailable. Check local storage before saving.')
    const parsed=Library.safeParse(next)
    if(!parsed.success)return fail('Local library limit reached. Keep this tab open to inspect the working copy.')
    if(parsed.data.runs.some(r=>r.id>s.library.serial&&unlinkedCheck(r)))return fail('A decision check requires its original run.')
    const pending={id:action+'-'+next.serial,action,before:s.library,next:parsed.data,...(action==='restore'?{archive:s.recovery!.raw}:{})}
    return [{...s,pending},[{kind:'save',request:pending}]]
  }
  const saveRun=(checkDecision=false):Transition=>{
    if(s.storage!=='ok')return fail('Read the library before recording this run.')
    // A stepped loss and its first check share one write and one readback.
    const {plan,library}=s
    const firstId=library.serial+1
    const original=runById(s,s.runId)??{id:firstId,plan,steps:evaluate(plan).steps}
    const runs=s.runId?library.runs:[original,...library.runs]
    if(!checkDecision)return record({...library,serial:firstId,runs},'run')
    const observed:Plan={...original.plan,response:'observed'}
    const check:Run={id:s.runId?firstId:firstId+1,observes:original.id,plan:observed,steps:evaluate(observed).steps}
    return record({...library,serial:check.id,runs:[check,...runs]},'run')
  }
  if(s.pending && !['result','loaded','start','changed'].includes(m.type))return fail('Awaiting readback of '+s.pending.id+'.')
  switch(m.type){
    case 'start':return [{...s,storage:'reading'},[{kind:'read'}]]
    case 'restoreLibrary':return record({...s.library,serial:s.library.serial+1},'restore')
    case 'changed':return done({storage:'changed',error:'The library changed in another tab. Read it again before saving.'})
    case 'loaded':{
      if(!m.data)return done({storage:'off',error:'Cannot verify local records. Storage is unavailable or incompatible. Local writes are disabled.'})
      const library=m.data
      if(s.pending){
        if(!m.recovery&&same(library,s.pending.next))return update(s,{type:'result',id:s.pending.id,outcome:'completed'})
        if(m.recovery?.raw===s.pending.archive&&same(library,s.pending.before))return update(s,{type:'result',id:s.pending.id,outcome:'not_effected',reason:'The original library is intact. No change was saved.'})
        return done({storage:'uncertain',error:'Cannot confirm '+s.pending.id+' from this library. Keep this tab open and check the original records.'})
      }
      const changed=!same(s.library,library)
      const d=s.draft
      const prior=draftById(s,d?.id), incoming=library.drafts.find(x=>x.id===d?.id)
      const fork=d && changed && (!prior||!same(prior,incoming))
      const runChanged=s.runId && !same(runById(s,s.runId),library.runs.find(x=>x.id===s.runId))
      return done({library,storage:m.recovery?'limited':'ok',recovery:m.recovery,pending:undefined,
        ...(fork?{draft:{...d,id:library.serial+1},draftChanged:true,modal:'edit' as const}:{}),
        ...(runChanged?{runId:undefined,compareRun:undefined,cursor:0}:{}),
        notice:fork?'Library reopened. Your edits are in a new unsaved copy. Check them before saving.':
          changed&&s.library.serial?'Library reopened. Check the saved records before continuing.':''},d?'dialog-title':undefined)
    }
    case 'result':{
      const req=s.pending
      if(!req||m.id!==req.id)return [state,[]]
      if(m.outcome==='completion_unknown')return done({storage:'uncertain',error:'Completion of '+m.id+' is unknown. Read the library before continuing.'})
      if(m.outcome==='not_effected')return done({pending:undefined,storage:m.conflict?'changed':req.action==='restore'?'limited':'ok',error:m.reason||'Nothing saved. Check storage space and try again.'})
      const next={library:req.next,pending:undefined,storage:'ok' as const}
      if(req.action==='restore')return done({...next,recovery:undefined,notice:'Writing restored. The original library is archived in this browser.'},s.modal?'dialog-title':'heading')
      if(req.action==='run'){
        const r=req.next.runs[0]
        return done({...next,plan:r.plan,cursor:r.steps.length,runId:r.id,compareRun:r.observes??s.runId??s.compareRun,
          notice:'Run '+r.id+' saved locally. No live action.'},'trace')
      }
      const saved=req.action==='save'
      return done({...next,modal:undefined,trigger:undefined,draft:undefined,draftChanged:false,query:'',draftSearch:true,
        notice:saved?'Draft saved in this browser. Published models are unchanged.':'Local draft deleted.'},'drafts-button')
    }
    case 'focusSearch':return done({query:'',draftSearch:false},'search')
    case 'search':return done({query:m.value,draftSearch:false})
    case 'filter':return done({draftSearch:m.drafts,query:''})
    case 'view':{
      if(!isPin(m.pin))return fail('This model revision is unavailable.')
      const branch=previewPin(s)
      const preview=branch?.key!==m.pin.key&&current(s,m.pin.key).rev===m.pin.rev?branch:undefined
      return done({page:'models',pin:m.pin,preview,section:m.section||'Overview',modal:undefined,returnId:m.from??s.returnId,query:'',draftSearch:false},'heading')
    }
    case 'tab':return done({section:m.section},m.focus?'section-'+m.section:undefined)
    case 'builder':return done({page:'builder',preview:undefined,modal:undefined,returnId:undefined},s.returnId||'heading')
    case 'manager':return done({page:'models',returnId:undefined},'heading')
    case 'inspectTicket':
    case 'confirmTicket':
    case 'ticketReceipt':return review(state,m)
    case 'open':{
      const [opened,commands]=modal(m.modal,m.trigger,{compareId:m.id})
      if(m.modal!=='build'||!s.handoff)return [opened,commands]
      const [checking,inspect]=review(opened,{type:'inspectTicket'})
      return [checking,[...commands,...inspect]]
    }
    case 'close':
      if(s.modal==='build'&&s.handoff){
        if(s.handoff.request?.action==='submit')return fail('Checking whether Builder created the ticket. Please wait for the result.')
        return close({handoff:{id:s.handoff.id}})
      }
      if(s.modal==='edit'&&s.draftChanged)return done({modal:'discard'},'dialog-title')
      if(s.modal==='delete'||s.modal==='discard')return done({modal:'edit'},'dialog-title')
      return close()
    case 'discard':return close()
    case 'derive':{
      const found=draftById(s,m.id)
      if(m.id&&!found)return fail('That draft is no longer available.')
      const d=found??{base:m.fresh?null:s.pin,id:s.library.serial+1,fields:m.fresh?blank():details(publication(s.pin)),note:''}
      return modal('edit',m.trigger,{draft:d,draftStage:0,draftChanged:false,trial:340})
    }
    case 'stage':return done({draftStage:m.index},'editor-section')
    case 'trial':return Number.isInteger(m.value)&&m.value>=1&&m.value<=10000?done({trial:m.value}):fail('Enter a price between 1 and 10,000 cents.')
    case 'field':{
      const d=s.draft
      if(!d)return fail('Open a draft first.')
      const draft=m.name==='note'?{...d,note:m.value}:{...d,fields:{...d.fields,[m.name]:m.value}}
      return done({draft,draftChanged:true})
    }
    case 'save':{
      const parsed=Draft.safeParse(s.draft)
      if(!parsed.success)return done({draftStage:0,error:'Enter a name and purpose and keep each field within its limit.'},s.draft?.fields.title.trim()?'edit-purpose':'edit-title')
      const d=parsed.data
      return record({...s.library,serial:s.library.serial+1,drafts:[d,...s.library.drafts.filter(x=>x.id!==d.id)]},'save')
    }
    case 'delete':
      if(!s.draft||s.modal!=='delete'||!draftById(s,s.draft.id))return fail('Confirm the saved draft first.')
      return record({...s.library,serial:s.library.serial+1,drafts:s.library.drafts.filter(d=>d.id!==s.draft!.id)},'delete')
    case 'compareWith':return done({compareId:m.id})
    case 'projection':return done({projection:m.value})
    case 'plan':{
      const parsed=Plan.safeParse({...s.plan,...m.patch,response:'pending'})
      if(!parsed.success)return fail('Check this input against the limits of the exercise.')
      return same(parsed.data,{...s.plan,response:'pending'})?[state,[]]:done(withPlan(s,parsed.data))
    }
    case 'migrate':{
      if(!isPin(m.pin))return fail('That revision is unavailable.')
      const plan=experimentPlan(s.plan,m.pin)
      return done({...withPlan(s,plan),page:'builder',preview:undefined,returnId:undefined,modal:undefined,notice:'Experiment opened with '+publication(m.pin).title+' · Rev '+m.pin.rev+'. Check the new result before review.'},'heading')
    }
    case 'step':return done({cursor:Math.min(s.cursor+1,evaluate(s.plan).steps.length)},'trace')
    case 'run':return s.runId?fail('This run is already saved. Change an input to run another experiment.'):saveRun()
    case 'recover':{
      if(!s.cursor||s.cursor<evaluate(s.plan).steps.length||evaluate(s.plan).last.value!=='Response lost')return fail('There is no unresolved response to observe.')
      const previous=s.runId&&s.library.runs.find(r=>r.observes===s.runId)
      if(previous)return update(s,{type:'restore',id:previous.id})
      return saveRun(true)
    }
    case 'reset':return done({...withPlan(s,baseline),notice:'Original scenario restored. Saved runs are retained.'})
    case 'restore':{
      const r=runById(s,m.id)
      return r?done({page:'builder',preview:undefined,returnId:undefined,plan:r.plan,cursor:r.steps.length,runId:r.id,modal:undefined,compareRun:s.runId===r.id?undefined:s.runId,notice:'Reopened run '+r.id+'. No action repeated.'},'trace'):fail('That run is unavailable.')
    }
    case 'compareRun':return done({compareRun:m.id})
  }
}

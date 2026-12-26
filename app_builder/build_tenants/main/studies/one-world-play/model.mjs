import data from '../../parallel/g7-v3.json' with {type:'json'}
import catalogue from '../../../../examples/build-chain/models.json' with {type:'json'}
import {compile} from '../../code/simulation/continuous/models/index.ts'
import {simulate} from '../../code/simulation/continuous/simulation/index.ts'
import {read} from '../../code/simulation/continuous/platform/index.ts'
import {createReader} from '../../code/simulation/continuous/platform/reader.ts'
import {createPlace,createLayout,updateVisits,beginRead,acceptReply,failRead,revokeReads,saveLayout,restoreLayout} from '../../code/simulation/continuous/interaction/index.ts'
import {inspectSystems} from '../../code/simulation/continuous/visualisation/index.ts'
import {projectionInput,projectView} from './projection.mjs'
export const format='multiverse.g7-flow/3'
export const trials=[['baseline','Original'],['slow','Slower calculation'],['immediate','Faster delivery'],['early','Earlier start'],['withheld','Withheld delivery'],['restore','Earlier queue recovery']]
const origin={project:'one-world-play',revision:'G7@1',visit:'morning-study'}
let session=0
export function makeWorld(){
 const histories=new Map();let simulationCalls=0
 for(const row of data.trials)for(const rule of ['hard','wait']){
  const {plan}=compile({format,publications:data.publications,application:{...data.application,rule},inputs:{...data.inputs,...row}})
  const {history}=simulate({format,plan,commands:data.commands});histories.set(history.trial,history);simulationCalls++
 }
 const {plan}=compile({format,publications:catalogue,application:null,inputs:null})
 const staticHistory=subject=>({subject,trial:null,branch:null,roles:['record'],publications:plan.publications})
 return {history:q=>q.trial===null?staticHistory(q.subject):histories.get(q.trial),trial:(name,rule)=>`${data.trials.find(t=>t.trial===name).run}/${rule}@1`,audit:()=>JSON.stringify({simulationCalls,histories:[...histories.values()]})}
}
export function createStudy({world=makeWorld(),now=()=>performance.now()}={}){
 let sequence=0,grants=new Map(),readers=new Map(),layout,access=true
 const commandLog=[]; const originalAudit=world.audit()
 let prediction=null
 const question={subject:'G7.trade@2',trial:world.trial('baseline','hard'),branch:'main',role:'controller',position:1320,effective:1320,known:1320}
 const place=createPlace({question,selection:'close',focus:'a-heading',camera:'top-down',perspective:'timeline',viewport:{x:0,y:0,zoom:1},path:[],panels:[],scroll:0,kept:[],layer:'business'})
 layout=createLayout({session:'study-'+(++session),origin,pane:'a',place})
 const pane=id=>layout.panes.find(p=>p.id===(id??layout.active))
 const grantFor=p=>({id:`${layout.session}-${p.id}-${JSON.stringify([p.place.question.subject,p.place.question.trial,p.place.question.role])}`,caller:p.id,active:true,...Object.fromEntries(['subject','trial','branch','role'].map(k=>[k,p.place.question[k]]))})
 function begin(id){
  if(!access)throw Error('Reopen local evidence to request fresh access')
  const p=pane(id),grant=grantFor(p),request={id:`request-${++sequence}`,caller:id,grant:grant.id}
  grants.set(id,grant)
  let reader=readers.get(id);if(!reader){reader=createReader({leaseMs:1200});readers.set(id,reader)}
  reader.setGrant(grant);reader.begin(p.place.question,request,now())
  layout=beginRead(layout,id,request,grant)
  return {token:structuredClone(pane(id).pending),input:{format,history:world.history(p.place.question),question:p.place.question,request,grant}}
 }
 function receive(id,operation,output){
  const current=pane(id),grant=grants.get(id)
  if(!current||!grant||!current.pending||JSON.stringify(current.pending)!==JSON.stringify(operation.token))return false
  if(!readers.get(id).accept(output,now()))return false
  const result=acceptReply(layout,id,operation.token,output.reply,grant)
  if(result.accepted)layout=result.state
  return result.accepted
 }
 function refresh(id=pane().id){
  const op=begin(id)
  try{const output=read(op.input);if(!receive(id,op,output))throw Error('Answer did not match this visit')}
  catch(error){layout=failRead(layout,id,op.token);readers.get(id).fail(op.input.request);throw error}
 }
 function refreshAll(){if(access)for(const p of layout.panes)if(!p.answer)refresh(p.id)}
 function act(action){
  const r=updateVisits(layout,action);layout=r.state;commandLog.push(...r.commands)
  // A copied logical focus token must resolve within the new DOM visit.
  if(action.type==='split'){const focused=updateVisits(layout,{type:'focus',pane:action.id,focus:action.id+'-heading'});layout=focused.state;commandLog.push(...focused.commands)}
  refreshAll()
 }
 function seek(id,time){act({type:'seek',pane:id,time:{position:time,effective:time==='latest'?1360:time,known:time==='latest'?1360:time}})}
 function subject(id,patch){act({type:'subject',pane:id,subject:{...pane(id).place.question,...patch}})}
 function scene(id=pane().id){const p=pane(id),input=projectionInput(p);return input?projectView(input,p.place,status(id)==='unknown'?'unknown':'confirmed'):null}
 function status(id=pane().id){return readers.get(id)?.view(now()).freshness??'unavailable'}
 function setTrial(id,name,rule='hard'){
  if(pane(id).place.question.position===null){replaceExercise(id,{subject:'G7.trade@2',trial:world.trial(name,rule),branch:'main',role:'record',position:1320,effective:1320,known:1320},'close','timeline');return}
  subject(id,{subject:'G7.trade@2',trial:world.trial(name,rule),branch:'main'})
 }
 function setRole(id,role){if(!prediction&&role!=='controller')throw Error('Record or skip your prediction first');subject(id,{role})}
 function follow(id,edge){act({type:'follow',pane:id,edge,focus:`${id}-detail`,perspective:'systems'})}
 function producer(id){
  const p=pane(id),facts=p.answer?.facts??[]
  const anchor=facts.find(f=>f.id===p.place.selection&&p.answer.relations?.some(r=>r.event===f.id&&r.type==='producer'))??facts.find(f=>p.answer.relations?.some(r=>r.event===f.id&&r.type==='producer'))
  if(!anchor)return false
  act({type:'select',pane:id,selection:anchor.id,focus:`${id}-producer`})
  const systems=inspectSystems(pane(id).answer,anchor.id),root=systems.path[0];if(!root)return false
  follow(id,{id:'producer-entry',from:anchor.id,to:root,type:'inspection'});return true
 }
 function replaceExercise(id,question,selection,perspective){
  const p=pane(id),saved=saveLayout(layout),x=saved.panes.find(x=>x.id===id)
  x.back.push(x.place);x.place=createPlace({...p.place,question,selection,path:[],perspective,focus:`${id}-detail`})
  // Static catalogue time cannot be linked to a run clock. This deliberate
  // exercise switch becomes local; the other visit keeps its exact place.
  x.subjectMode='local';x.timeMode='local'
  layout=restoreLayout(saved,{session:'study-'+(++session),origin});grants.clear();readers.clear();refreshAll()
 }
 function builder(id){replaceExercise(id,{subject:'builder@2/require',trial:null,branch:null,role:'record',position:null,effective:null,known:null},'builder@2/require','systems')}
 function save(){return saveLayout(layout)}
 function restore(saved){layout=restoreLayout(saved,{session:'study-'+(++session),origin});access=false;grants.clear();readers.clear()}
 function reopen(){access=true;refreshAll()}
 function revoke(){layout=revokeReads(layout);access=false;grants.clear();readers.clear()}
 function fail(id){const op=begin(id);layout=failRead(layout,id,op.token);readers.get(id).fail(op.input.request)}
 refreshAll()
 return {get layout(){return layout},pane,act,seek,subject,scene,status,setTrial,setRole,producer,follow,builder,save,restore,reopen,revoke,refresh,begin,receive,fail,commandLog,
  get access(){return access},get prediction(){return prediction},predict:text=>{prediction={text,recorded:new Date().toISOString()};return prediction},
  invariant:()=>world.audit()===originalAudit,world,read,grants,projectionInput:id=>projectionInput(pane(id))}
}

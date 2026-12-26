import {diagnose} from '../../code/simulation/continuous/analysis/index.ts'
import {navigate} from '../../code/simulation/continuous/interaction/index.ts'
import {project,buildPresentation,renderText} from '../../code/simulation/continuous/visualisation/index.ts'
export function projectionInput(pane){
 if(!pane.answer || JSON.stringify(pane.answer.question)!==JSON.stringify(pane.place.question))return null
 const {place,answer}=pane
 const visit={question:place.question,focus:place.path[0]?.from??place.selection,camera:place.camera,perspective:place.perspective,pinned:pane.timeMode==='pinned'||typeof place.question.position==='number'}
 const {nextVisit}=navigate({format:'multiverse.g7-flow/3',visit,command:{question:place.question,type:'camera',value:place.camera}})
 return {format:'multiverse.g7-flow/3',answer,diagnosis:diagnose({format:'multiverse.g7-flow/3',answer}).diagnosis,nextVisit}
}
export function projectView(input,place,freshness='confirmed'){
 const facts=input.answer.facts??[]
 const specs=[['work','Risk calculation','batch',['start','calculated']],['ledger','Risk ledger','events',['recorded','desk']],['inbox','Controller inbox','streaming',['receipt','admission']],['close','Close decision','batch',['seal','decision','consume','packet']]].map(([id,label,mode,kinds])=>({id,label,mode,eventIds:facts.filter(f=>kinds.includes(f.kind)).map(f=>f.id)}))
 const path=input.answer.publications?[place.path[0]?.from??place.selection,...place.path.map(e=>e.to)]:place.path.map(e=>e.to)
 // A visit edge from the event to the permitted producer root is the entry bridge.
 const options={freshness,lanes:specs,...(place.perspective==='systems'?{systems:{anchor:place.path[0]?.from??place.selection,path}}:{})}
 const presentation=buildPresentation(input,options)
 return {exact:project(input).scene,...presentation,nodes:presentation.nodes.map(n=>({...n,role:facts.find(f=>f.id===n.id)?.role??null})),diagnosis:input.diagnosis,text:renderText(presentation)}
}
export function projectionToken(pane,freshness=pane.freshness,session=null){return JSON.stringify([session,pane.id,pane.generation,pane.place,pane.answer,freshness])}
export function acceptProjection(pane,token,result,freshness=pane.freshness,session=null){return !!pane.answer&&token===projectionToken(pane,freshness,session)&&JSON.stringify(result.scene.question)===JSON.stringify(pane.place.question)}
